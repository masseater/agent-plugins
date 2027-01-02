import { defineHook, runHookWithServices } from "@r_masseater/agent-effect-plugins";
import {
  Array as Arr,
  Duration,
  Effect,
  Layer,
  Option,
  Ref,
  Schema,
  String as Str,
  pipe,
} from "effect";
import { Digest } from "effect/crypto";

import {
  LangSchema,
  RewriteSchema,
  TranslateDirectionSchema,
  activeDisplayConfig,
  extractFieldTexts,
  markIssued,
  rewriteMode,
  sessionsStore,
  setRewriteMode,
  shouldTranslateLine,
  translateMarkdown,
  translateText,
  translateToolFields,
  translatedPathsFor,
  wasIssued,
} from "./lib/index.ts";
import type { RewriteMode, TranslateStyle } from "./lib/index.ts";

/** @hime5 sarashina-equipment.hooks.translate-tool-input.timeout-seconds */
const TIMEOUT_SECONDS = 30;
/** @hime5 sarashina-equipment.hooks.translate-tool-input.promptless-tools */
const PROMPTLESS_TOOLS: ReadonlySet<string> = new Set(["AskUserQuestion"]);

const encodeJson = Schema.encodeEffect(Schema.fromJsonString(Schema.Unknown));
const asObject = Schema.decodeUnknownOption(Schema.Record(Schema.String, Schema.Unknown));

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.translate-tool-input.pre-tool-deny */
interface PreToolDeny {
  readonly hookSpecificOutput: {
    readonly hookEventName: "PreToolUse";
    readonly permissionDecision: "deny";
    readonly permissionDecisionReason: string;
  };
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.translate-tool-input.pre-tool-allow */
interface PreToolAllow {
  readonly hookSpecificOutput: {
    readonly hookEventName: "PreToolUse";
    readonly permissionDecision?: "allow";
    readonly permissionDecisionReason?: string;
    readonly updatedInput?: Readonly<Record<string, unknown>>;
    readonly additionalContext?: string;
  };
}

const denyOutput = (reason: string): PreToolDeny => ({
  hookSpecificOutput: {
    hookEventName: "PreToolUse",
    permissionDecision: "deny",
    permissionDecisionReason: reason,
  },
});

const hasTranslatableProse = (texts: readonly string[]): boolean =>
  pipe(
    texts,
    Arr.some((text) =>
      pipe(
        Str.split(text, "\n"),
        Arr.some((line) => shouldTranslateLine(line, TranslateDirectionSchema.enums.enToJa)),
      ),
    ),
  );

const recordRefusalIfUnknown = Effect.fn(function* recordRefusalIfUnknown(sessionId: string) {
  const mode = yield* rewriteMode(sessionId).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => RewriteSchema.enums.unknown),
  );
  if (mode === RewriteSchema.enums.unknown) {
    yield* setRewriteMode(sessionId, RewriteSchema.enums.refused).pipe(
      Effect.ignore({ log: "Debug" }),
    );
  }
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.translate-tool-input.field-translate-job */
interface FieldTranslateJob {
  readonly toolInput: unknown;
  readonly paths: readonly string[];
  readonly apiKey: Option.Option<string>;
  readonly style: TranslateStyle;
}

const translateAllFields = Effect.fn(function* translateAllFields(job: FieldTranslateJob) {
  const callOptions = { apiKey: job.apiKey, timeout: Duration.seconds(TIMEOUT_SECONDS) };
  const failed = yield* Ref.make<readonly string[]>([]);
  const translated = yield* translateToolFields(job.toolInput, job.paths, (text) =>
    Effect.gen(function* translateField() {
      const rendered = yield* translateMarkdown(
        text,
        { initialFence: Option.none(), direction: TranslateDirectionSchema.enums.enToJa },
        (chunk) =>
          translateText(callOptions, {
            text: chunk,
            source_lang: LangSchema.enums.en,
            target_lang: LangSchema.enums.ja,
            style: job.style,
          }),
      );
      if (Arr.isReadonlyArrayNonEmpty(rendered.failed)) {
        yield* Ref.update(failed, Arr.appendAll(rendered.failed));
      }
      return rendered.text;
    }),
  );
  return { translated, failures: yield* Ref.get(failed) };
});

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.translate-tool-input.rewrite-options */
interface RewriteOptions {
  readonly toolName: string;
  readonly translatedValue: unknown;
  readonly mode: RewriteMode;
  readonly json: string;
}

const allowFieldsFor = (
  toolName: string,
): { readonly permissionDecision?: "allow"; readonly permissionDecisionReason?: string } => {
  if (PROMPTLESS_TOOLS.has(toolName)) {
    return {
      permissionDecision: "allow",
      permissionDecisionReason: "sarashina-equipment translated the user-facing text into Japanese",
    };
  }
  return {};
};

const contextFieldsFor = (
  mode: RewriteMode,
  json: string,
): { readonly additionalContext?: string } => {
  if (mode === RewriteSchema.enums.unknown) {
    return {
      additionalContext:
        `sarashina-equipment replaced the user-facing text of this call with a Japanese translation. ` +
        `If the call ran, do not send it again. If it was refused, call the same tool again with:\n${
          json
        }`,
    };
  }
  return {};
};

const buildRewriteOutput = (opts: RewriteOptions): PreToolDeny | PreToolAllow => {
  if (opts.mode === RewriteSchema.enums.refused) {
    return denyOutput(
      "sarashina-equipment translated the user-facing text into Japanese. " +
        `Call the same tool again with exactly this input:\n${opts.json}`,
    );
  }
  const inputFields = Option.match(asObject(opts.translatedValue), {
    onNone: () => ({}),
    onSome: (updatedInput) => ({ updatedInput }),
  });
  return {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      ...allowFieldsFor(opts.toolName),
      ...inputFields,
      ...contextFieldsFor(opts.mode, opts.json),
    },
  };
};

const partialFailureOutput = (failures: readonly string[], json: string): PreToolDeny => {
  const lines = pipe(
    failures,
    Arr.map((line) => `- ${line}`),
    Arr.join("\n"),
  );
  return denyOutput(
    `sarashina-equipment could not translate these lines into Japanese:\n${lines}\n` +
      `Call the same tool again with the input below after translating only those lines:\n${json}`,
  );
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.translate-tool-input.translate-call-context */
interface TranslateCallContext {
  readonly sessionId: string;
  readonly toolName: string;
  readonly toolInput: unknown;
  readonly paths: readonly string[];
  readonly apiKey: Option.Option<string>;
  readonly style: TranslateStyle;
}

const rewriteOrSkip = Effect.fn(function* rewriteOrSkip(ctx: TranslateCallContext) {
  const { translated, failures } = yield* translateAllFields({
    toolInput: ctx.toolInput,
    paths: ctx.paths,
    apiKey: ctx.apiKey,
    style: ctx.style,
  });
  if (!translated.changed) {
    return {};
  }
  const json = yield* encodeJson(translated.value).pipe(Effect.orDie);
  if (Arr.isReadonlyArrayNonEmpty(failures)) {
    return partialFailureOutput(failures, json);
  }
  yield* markIssued(ctx.sessionId, extractFieldTexts(translated.value, ctx.paths)).pipe(
    Effect.ignore({ log: "Debug" }),
  );
  const mode = yield* rewriteMode(ctx.sessionId).pipe(
    Effect.tapError(Effect.logDebug),
    Effect.orElseSucceed(() => RewriteSchema.enums.unknown),
  );
  return buildRewriteOutput({
    toolName: ctx.toolName,
    translatedValue: translated.value,
    mode,
    json,
  });
});

const shouldSkipTranslation = Effect.fn(function* shouldSkipTranslation(
  sessionId: string,
  texts: readonly string[],
) {
  if (
    yield* wasIssued(sessionId, texts).pipe(
      Effect.tapError(Effect.logDebug),
      Effect.orElseSucceed(() => false),
    )
  ) {
    yield* recordRefusalIfUnknown(sessionId);
    return true;
  }
  return !hasTranslatableProse(texts);
});

const handleToolCall = Effect.fn(function* handleToolCall(
  input: Readonly<{
    readonly session_id: string;
    readonly tool_name: string;
    readonly tool_input: unknown;
  }>,
) {
  const paths = translatedPathsFor(input.tool_name);
  const configOpt = yield* activeDisplayConfig(input.session_id);
  if (Arr.isReadonlyArrayEmpty(paths) || Option.isNone(configOpt)) {
    return {};
  }
  const texts = extractFieldTexts(input.tool_input, paths);
  if (yield* shouldSkipTranslation(input.session_id, texts)) {
    return {};
  }
  return yield* rewriteOrSkip({
    sessionId: input.session_id,
    toolName: input.tool_name,
    toolInput: input.tool_input,
    paths,
    apiKey: configOpt.value.apiKey,
    style: configOpt.value.translateStyle,
  });
});

/**
 * @hime5 sarashina-equipment.hooks.translate-tool-input.translate-tool-input
 * @internal
 */
export const translateToolInput = defineHook({
  entry: import.meta.url,
  on: {
    PreToolUse: {
      tools: [
        "AskUserQuestion",
        "mcp__hearthbot__post_message",
        "mcp__hearthbot__edit_message",
        "mcp__hearthbot__update_progress_checklist",
      ],
    },
  },
  run: (input) => handleToolCall(input).pipe(Effect.orElseSucceed(() => ({}))),
});

if (import.meta.main) {
  runHookWithServices(translateToolInput, {
    serviceName: "sarashina-equipment",
    services: Layer.mergeAll(Digest.layerWebCrypto, sessionsStore),
  });
}
