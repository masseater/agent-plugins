import { isPagePublish } from "./artifact-publish.js";
import { commandNames, pluginName, readAtom, updateAtom } from "./engine.js";
import type { CogloadState, Engine } from "./engine.js";
import { fieldsOf } from "./tool-input.js";
import { Array as Arr, Effect, Option, String as Str, pipe } from "./vendor/effect.js";
import { parseFragment } from "./vendor/parse5.js";

/** @hime5 cogload.hooks.skill-first.figure-keywords */
const FIGURE_KEYWORDS: readonly string[] = [
  "インフォグラフィック",
  "図示",
  "図解",
  "図にし",
  "図で",
  "図を作",
  "図を描",
  "図を書",
  "図を出",
  "構成図",
  "概念図",
  "フロー図",
  "関係図",
  "ダイアグラム",
  "infographic",
  "diagram",
  "flowchart",
];

/** @hime5 cogload.hooks.skill-first.lp-phrases */
const LP_PHRASES: readonly string[] = ["ランディングページ", "landing page", "landing-page"];
/** @hime5 cogload.hooks.skill-first.lp-word */
const LP_WORD = "lp";
/** @hime5 cogload.hooks.skill-first.word-segmenter */
const WORD_SEGMENTER = new Intl.Segmenter("ja", { granularity: "word" });

/** @hime5 cogload.hooks.skill-first.ui-extensions */
const UI_EXTENSIONS: ReadonlySet<string> = new Set([
  ".tsx",
  ".jsx",
  ".vue",
  ".svelte",
  ".html",
  ".css",
]);
/** @hime5 cogload.hooks.skill-first.svg-extensions */
const SVG_EXTENSIONS: ReadonlySet<string> = new Set([".svg"]);
/** @hime5 cogload.hooks.skill-first.figure-extensions */
const FIGURE_EXTENSIONS: ReadonlySet<string> = new Set([
  ".html",
  ".svg",
  ".tsx",
  ".jsx",
  ".vue",
  ".svelte",
]);
/** @hime5 cogload.hooks.skill-first.slides-build */
const SLIDES_BUILD = "gitbook-slides/scripts/build.ts";
/** @hime5 cogload.hooks.skill-first.lp-check */
const LP_CHECK = "landing-page/scripts/check-lp.ts";
/** @hime5 cogload.hooks.skill-first.first-index */
const FIRST_INDEX = 0;

const extensionOf = (filePath: string): string => {
  const base = pipe(filePath, Str.replaceAll("\\", "/"), Str.split("/"), Arr.lastNonEmpty);
  return pipe(
    Str.lastIndexOf(".")(base),
    Option.filter((index) => index > FIRST_INDEX),
    Option.map((index) => Str.slice(index)(base)),
    Option.getOrElse(() => ""),
  );
};

const hasExtension =
  (extensions: ReadonlySet<string>) =>
  (filePath: string): boolean =>
    extensions.has(extensionOf(filePath));

const isUiFile = hasExtension(UI_EXTENSIONS);
const isSvgFile = hasExtension(SVG_EXTENSIONS);
const isFigureFile = hasExtension(FIGURE_EXTENSIONS);

const isSlidesBuildCommand = (command: string): boolean => Str.includes(SLIDES_BUILD)(command);
const isLpCheckCommand = (command: string): boolean => Str.includes(LP_CHECK)(command);

const isTaggedNode = (
  child: unknown,
): child is { readonly tagName: unknown; readonly childNodes?: unknown } =>
  typeof child === "object" && child !== null && "tagName" in child;

const isLabelTag = (tag: string): boolean => tag === "text" || tag === "marker";

const nodeHasSvgLabel = (
  child: unknown,
  insideSvg: boolean,
  recurse: (nodes: readonly unknown[], inSvg: boolean) => boolean,
): boolean => {
  if (!isTaggedNode(child)) {
    return false;
  }
  const tag = Str.toLowerCase(String(child.tagName));
  if (insideSvg && isLabelTag(tag)) {
    return true;
  }
  return Arr.isArray(child.childNodes) && recurse(child.childNodes, insideSvg || tag === "svg");
};

const hasSvgLabel = (nodes: readonly unknown[], insideSvg: boolean): boolean =>
  pipe(
    nodes,
    Arr.some((child) => nodeHasSvgLabel(child, insideSvg, hasSvgLabel)),
  );

const hasSvgFigureElement = (content: string): boolean => {
  if (!Str.includes("<svg")(Str.toLowerCase(content))) {
    return false;
  }
  const fragment = parseFragment(content);
  return Arr.isArray(fragment.childNodes) && hasSvgLabel(fragment.childNodes, false);
};

/** @hime5 cogload.hooks.skill-first.rules */
export const RULES = [
  { skill: "stop-describing-ui", matches: isUiFile },
  { skill: "cognitive-load", matches: isUiFile },
  { skill: "infographic", matches: isSvgFile },
  { skill: "cognitive-load", matches: isSvgFile },
] as const;

/** @hime5 cogload.hooks.skill-first.figure-skill */
export const FIGURE_SKILL = "infographic";
/** @hime5 cogload.hooks.skill-first.lp-skill */
export const LP_SKILL = "landing-page";

/** @hime5 cogload.hooks.skill-first.command-rules */
export const COMMAND_RULES = [
  { skill: "slide-content", matches: isSlidesBuildCommand },
  { skill: "infographic", matches: isSlidesBuildCommand },
  { skill: "gitbook-slides", matches: isSlidesBuildCommand },
  { skill: "cognitive-load", matches: isSlidesBuildCommand },
  { skill: LP_SKILL, matches: isLpCheckCommand },
  { skill: "cognitive-load", matches: isLpCheckCommand },
] as const;

/** @hime5 cogload.hooks.skill-first.target */
interface Target {
  readonly filePath?: string | undefined;
  readonly command?: string | undefined;
  readonly content?: string | undefined;
  readonly publish?: boolean | undefined;
}

/** @hime5 cogload.hooks.skill-first.flag-key */
type FlagKey = {
  readonly [Key in keyof CogloadState]: CogloadState[Key] extends boolean ? Key : never;
}[keyof CogloadState];

/** @hime5 cogload.hooks.skill-first.prompt-gate */
interface PromptGate {
  readonly atom: FlagKey;
  readonly skill: string;
  readonly subject: string;
  readonly matchesPrompt: (text: string) => boolean;
  readonly matchesFile: (filePath: string) => boolean;
}

const isFigureRequest = (text: string): boolean => {
  const lower = Str.toLowerCase(text);
  return pipe(
    FIGURE_KEYWORDS,
    Arr.some((keyword) => Str.includes(keyword)(lower)),
  );
};

const hasLpWord = (lower: string): boolean => {
  for (const part of WORD_SEGMENTER.segment(lower)) {
    if (part.isWordLike === true && part.segment === LP_WORD) {
      return true;
    }
  }
  return false;
};

const isLpRequest = (text: string): boolean => {
  const lower = Str.toLowerCase(text);
  return (
    hasLpWord(lower) ||
    pipe(
      LP_PHRASES,
      Arr.some((phrase) => Str.includes(phrase)(lower)),
    )
  );
};

/** @hime5 cogload.hooks.skill-first.prompt-gates */
const PROMPT_GATES: readonly PromptGate[] = [
  {
    atom: "figureAsked",
    skill: FIGURE_SKILL,
    subject: "a figure",
    matchesPrompt: isFigureRequest,
    matchesFile: isFigureFile,
  },
  {
    atom: "lpAsked",
    skill: LP_SKILL,
    subject: "a landing page",
    matchesPrompt: isLpRequest,
    matchesFile: isUiFile,
  },
];

const matching = (value: string | undefined, predicate: (text: string) => boolean): boolean =>
  pipe(Option.fromNullishOr(value), Option.exists(predicate));

const isGateTarget = (target: Target, gate: PromptGate): boolean =>
  target.publish === true || matching(target.filePath, gate.matchesFile);

const readGateSkill = Effect.fn("readGateSkill")(function* readGateSkill(
  target: Target,
  gate: PromptGate,
) {
  const asked = yield* readAtom(gate.atom);
  return Option.liftPredicate(gate.skill, () => asked && isGateTarget(target, gate));
});

const activeGateSkills = Effect.fn("activeGateSkills")(function* activeGateSkills(target: Target) {
  const checks = pipe(
    PROMPT_GATES,
    Arr.map((gate) => readGateSkill(target, gate)),
  );
  const active = yield* Effect.all(checks, { concurrency: 1 });
  return Arr.getSomes(active);
});

const requiredSkills = Effect.fn("requiredSkills")(function* requiredSkills(target: Target) {
  const byPath = pipe(
    RULES,
    Arr.filter((rule) => matching(target.filePath, rule.matches)),
  );
  const byCommand = pipe(
    COMMAND_RULES,
    Arr.filter((rule) => matching(target.command, rule.matches)),
  );
  const hasSvg = matching(target.content, hasSvgFigureElement);
  const svgSkill = Option.toArray(Option.liftPredicate(FIGURE_SKILL, () => hasSvg));
  const gated = yield* activeGateSkills(target);
  return pipe(
    [...byPath, ...byCommand],
    Arr.map((rule): string => rule.skill),
    Arr.appendAll(svgSkill),
    Arr.appendAll(gated),
    Arr.dedupe,
  );
});

const nameOf = (skill: string): string => pipe(Str.split(skill, ":"), Arr.lastNonEmpty);

export const recordSkill = (skill: string): Effect.Effect<void, never, Engine> =>
  Effect.asVoid(updateAtom("skills", (list) => [...Arr.dedupe(Arr.append(list, nameOf(skill)))]));

const loadRequest = (name: string, missing: readonly string[], action: string): string => {
  const skills = pipe(
    missing,
    Arr.map((skill) => `\`${skill}\``),
    Arr.join(" and "),
  );
  return `${name}: load ${skills} with the Skill tool, follow them, then ${action} again.`;
};

const denial = Effect.fn("denial")(function* denial(target: Target, action: string) {
  const done = yield* readAtom("skills");
  const allRequired = yield* requiredSkills(target);
  const required = pipe(
    allRequired,
    Arr.filter((skill) => !Arr.contains(done, skill)),
  );
  if (Arr.isReadonlyArrayEmpty(required)) {
    return Option.none<string>();
  }
  const names = yield* commandNames();
  const installed = pipe(
    names,
    Arr.map((name) => nameOf(name)),
  );
  const missing = pipe(
    required,
    Arr.filter((skill) => Arr.contains(installed, skill)),
  );
  const name = yield* pluginName();
  return pipe(
    Option.liftPredicate(missing, (skills) => Arr.isReadonlyArrayNonEmpty(skills)),
    Option.map((skills) => loadRequest(name, skills, action)),
  );
});

const gateContext = (name: string, gate: PromptGate): string =>
  `${name}: the person asked for ${gate.subject}. Load \`${gate.skill}\` with the Skill tool before you design or write it. Writes and publishes are refused until you have.`;

/** @hime5 cogload.hooks.skill-first.prompt-context */
interface PromptContext {
  readonly text: string;
  readonly done: readonly string[];
  readonly name: string;
}

const noticeForGate = Effect.fn("noticeForGate")(function* noticeForGate(
  ctx: PromptContext,
  gate: PromptGate,
) {
  if (!gate.matchesPrompt(ctx.text)) {
    return Option.none<string>();
  }
  yield* updateAtom(gate.atom, () => true);
  if (Arr.contains(ctx.done, gate.skill)) {
    return Option.none<string>();
  }
  return Option.some(gateContext(ctx.name, gate));
});

export const promptNotices = Effect.fn("promptNotices")(function* promptNotices(text: string) {
  const done = yield* readAtom("skills");
  const name = yield* pluginName();
  const runs = pipe(
    PROMPT_GATES,
    Arr.map((gate) => noticeForGate({ text, done, name }, gate)),
  );
  const notices = yield* Effect.all(runs, { concurrency: 1 });
  return Arr.getSomes(notices);
});

const fileAction = (verb: string, filePath: string | undefined): string =>
  `${verb} ${filePath ?? "the file"}`;

export const toolDenial = (
  tool: string,
  input: unknown,
): Effect.Effect<Option.Option<string>, never, Engine> => {
  const { file_path: filePath, new_string: edited, content, command } = fieldsOf(input);
  if (tool === "Artifact" && isPagePublish(input)) {
    return denial({ publish: true }, "publish");
  }
  if (tool === "Edit") {
    return denial({ filePath, content: edited }, fileAction("make this edit to", filePath));
  }
  if (tool === "Write") {
    return denial({ filePath, content }, fileAction("write", filePath));
  }
  if (tool === "Bash") {
    return denial({ command }, "run this command");
  }
  return Effect.succeedNone;
};
