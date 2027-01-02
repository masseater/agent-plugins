import {
  Array as Arr,
  Effect,
  Option,
  Predicate,
  Record as Rec,
  String as Str,
  pipe,
} from "effect";

/** @hime5 sarashina-equipment.hooks.lib.tool-input.translated-fields */
export const TRANSLATED_FIELDS: Readonly<Record<string, readonly string[]>> = {
  AskUserQuestion: [
    "questions[].question",
    "questions[].options[].label",
    "questions[].options[].description",
  ],
  mcp__hearthbot__post_message: ["text"],
  mcp__hearthbot__edit_message: ["text"],
  mcp__hearthbot__update_progress_checklist: ["text"],
};

/** @hime5 sarashina-equipment.hooks.lib.tool-input.array-suffix */
const ARRAY_SUFFIX = "[]";
/** @hime5 sarashina-equipment.hooks.lib.tool-input.start-offset */
const START_OFFSET = 0;
/** @hime5 sarashina-equipment.hooks.lib.tool-input.passed-count */
const PASSED_COUNT = 1;

/** @hime5 sarashina-equipment.hooks.lib.tool-input.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 sarashina-equipment.hooks.lib.tool-input.sequential */
const SEQUENTIAL = 1;

const parsePath = (path: string): readonly string[] => Str.split(path, ".");

const stripArraySuffix = (segment: string): string =>
  pipe(segment, Str.slice(START_OFFSET, segment.length - ARRAY_SUFFIX.length));

const objectEntries = (target: unknown): Option.Option<Readonly<Record<string, unknown>>> => {
  if (Predicate.isReadonlyObject(target) && !Arr.isArray(target)) {
    return Option.some(target);
  }
  return Option.none();
};

const collectLeaf = (value: unknown): readonly string[] => {
  if (Predicate.isString(value)) {
    return [value];
  }
  return [];
};

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.tool-input.collect-fn */
type CollectFn = (target: unknown, segments: readonly string[]) => readonly string[];

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.tool-input.array-field-query */
interface ArrayFieldQuery {
  readonly record: Readonly<Record<string, unknown>>;
  readonly head: string;
  readonly tail: readonly string[];
}

const collectArrayField = (query: ArrayFieldQuery, collect: CollectFn): readonly string[] => {
  const items = Rec.get(query.record, stripArraySuffix(query.head));
  if (Option.isNone(items) || !Arr.isArray(items.value)) {
    return [];
  }
  return pipe(
    items.value,
    Arr.flatMap((item) => collect(item, query.tail)),
  );
};

const collectAt = (target: unknown, segments: readonly string[]): readonly string[] => {
  const recordOpt = objectEntries(target);
  const headOpt = Arr.head(segments);
  if (Option.isNone(recordOpt) || Option.isNone(headOpt)) {
    return [];
  }
  const head = headOpt.value;
  const tail = Arr.drop(segments, PASSED_COUNT);
  if (Str.endsWith(ARRAY_SUFFIX)(head)) {
    return collectArrayField({ record: recordOpt.value, head, tail }, collectAt);
  }
  return Option.match(Rec.get(recordOpt.value, head), {
    onNone: (): readonly string[] => [],
    onSome: (value) => {
      if (Arr.isReadonlyArrayNonEmpty(tail)) {
        return collectAt(value, tail);
      }
      return collectLeaf(value);
    },
  });
};

/** @internal */
export const extractFieldTexts = (input: unknown, paths: readonly string[]): readonly string[] =>
  pipe(
    paths,
    Arr.flatMap((path) => collectAt(input, parsePath(path))),
  );

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.tool-input.replacement-state */
interface ReplacementState {
  readonly value: unknown;
  readonly cursor: number;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.tool-input.apply-step */
interface ApplyStep {
  readonly nextTexts: readonly string[];
  readonly cursor: number;
}

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.tool-input.apply-fn */
type ApplyFn = (target: unknown, segments: readonly string[], step: ApplyStep) => ReplacementState;

/** @hime5 agent-plugins.plugins.sarashina-equipment.hooks.lib.tool-input.apply-context */
interface ApplyContext {
  readonly record: Readonly<Record<string, unknown>>;
  readonly key: string;
  readonly tail: readonly string[];
  readonly nextTexts: readonly string[];
  readonly cursor: number;
}

const applyLeafValue = (ctx: ApplyContext): ReplacementState => {
  const leafOpt = Rec.get(ctx.record, ctx.key);
  const replacementOpt = Arr.get(ctx.nextTexts, ctx.cursor);
  if (
    Option.isNone(leafOpt) ||
    !Predicate.isString(leafOpt.value) ||
    Option.isNone(replacementOpt)
  ) {
    return { value: ctx.record, cursor: ctx.cursor };
  }
  return {
    value: Rec.set(ctx.record, ctx.key, replacementOpt.value),
    cursor: ctx.cursor + ADJACENT_OFFSET,
  };
};

const applyArrayItems = (
  items: readonly unknown[],
  ctx: ApplyContext,
  apply: ApplyFn,
): { readonly items: readonly unknown[]; readonly cursor: number } => {
  let pos = ctx.cursor;
  const updated: unknown[] = [];
  for (const item of items) {
    const next = apply(item, ctx.tail, { nextTexts: ctx.nextTexts, cursor: pos });
    updated.push(next.value);
    pos = next.cursor;
  }
  return { items: updated, cursor: pos };
};

const applyArrayField = (ctx: ApplyContext, apply: ApplyFn): ReplacementState => {
  const key = stripArraySuffix(ctx.key);
  const itemsOpt = Rec.get(ctx.record, key);
  if (Option.isNone(itemsOpt) || !Arr.isArray(itemsOpt.value)) {
    return { value: ctx.record, cursor: ctx.cursor };
  }
  const applied = applyArrayItems(itemsOpt.value, ctx, apply);
  return { value: Rec.set(ctx.record, key, applied.items), cursor: applied.cursor };
};

const applyNestedField = (ctx: ApplyContext, apply: ApplyFn): ReplacementState => {
  const fieldOpt = Rec.get(ctx.record, ctx.key);
  if (Option.isNone(fieldOpt)) {
    return { value: ctx.record, cursor: ctx.cursor };
  }
  const nested = apply(fieldOpt.value, ctx.tail, {
    nextTexts: ctx.nextTexts,
    cursor: ctx.cursor,
  });
  return { value: Rec.set(ctx.record, ctx.key, nested.value), cursor: nested.cursor };
};

const dispatchApply = (ctx: ApplyContext, apply: ApplyFn): ReplacementState => {
  if (Str.endsWith(ARRAY_SUFFIX)(ctx.key)) {
    return applyArrayField(ctx, apply);
  }
  if (Arr.isReadonlyArrayNonEmpty(ctx.tail)) {
    return applyNestedField(ctx, apply);
  }
  return applyLeafValue(ctx);
};

const applyAt = (
  target: unknown,
  segments: readonly string[],
  step: ApplyStep,
): ReplacementState => {
  const recordOpt = objectEntries(target);
  const headOpt = Arr.head(segments);
  if (Option.isNone(recordOpt) || Option.isNone(headOpt)) {
    return { value: target, cursor: step.cursor };
  }
  return dispatchApply(
    {
      record: recordOpt.value,
      key: headOpt.value,
      tail: Arr.drop(segments, PASSED_COUNT),
      nextTexts: step.nextTexts,
      cursor: step.cursor,
    },
    applyAt,
  );
};

/** @internal */
export const replaceFieldTexts = (
  input: unknown,
  paths: readonly string[],
  nextTexts: readonly string[],
): unknown => {
  let state: ReplacementState = { value: input, cursor: START_OFFSET };
  for (const path of paths) {
    state = applyAt(state.value, parsePath(path), { nextTexts, cursor: state.cursor });
  }
  return state.value;
};

/** @hime5 sarashina-equipment.hooks.lib.tool-input.translated-tool-fields */
export interface TranslatedToolFields {
  readonly value: unknown;
  readonly changed: boolean;
}

/** @internal */
export const translateToolFields = <Failure, Needs>(
  input: unknown,
  paths: readonly string[],
  translate: (text: string) => Effect.Effect<string, Failure, Needs>,
): Effect.Effect<TranslatedToolFields, Failure, Needs> => {
  const originals = extractFieldTexts(input, paths);
  return Effect.forEach(originals, translate, { concurrency: SEQUENTIAL }).pipe(
    Effect.map((translated) => ({
      value: replaceFieldTexts(input, paths, translated),
      changed: pipe(
        Arr.zip(originals, translated),
        Arr.some(([before, after]) => before !== after),
      ),
    })),
  );
};

/** @internal */
export const translatedPathsFor = (toolName: string): readonly string[] =>
  Option.getOrElse(Rec.get(TRANSLATED_FIELDS, toolName), (): readonly string[] => []);
