import { launchesIn } from "@r_masseater/agent-effect-plugins-kit/shell";
import { Array as Arr, Option, Predicate, Record as Rec, String as Str, pipe } from "effect";

/** @hime5 sarashina-equipment.hooks.lib.publish-extract.extracted-publish */
export interface ExtractedPublish {
  readonly target: string;
  readonly text: string;
}

/** @hime5 sarashina-equipment.hooks.lib.publish-extract.gh-subcommands */
const GH_PUBLISH_SUBCOMMANDS: ReadonlySet<string> = new Set(["pr", "issue", "release"]);
/** @hime5 sarashina-equipment.hooks.lib.publish-extract.value-flags */
const GH_TEXT_FLAGS: ReadonlySet<string> = new Set([
  "-t",
  "--title",
  "-b",
  "--body",
  "-n",
  "--notes",
]);
/** @hime5 sarashina-equipment.hooks.lib.publish-extract.mcp-fields */
const MCP_TEXT_FIELDS: readonly string[] = ["title", "body", "text", "content"];
/** @hime5 sarashina-equipment.hooks.lib.publish-extract.mcp-exact-tools */
const MCP_EXACT_TOOLS: ReadonlySet<string> = new Set([
  "mcp__hearthbot__post_message",
  "mcp__hearthbot__edit_message",
]);
/** @hime5 sarashina-equipment.hooks.lib.publish-extract.github-suffixes */
const GITHUB_CREATE_SUFFIXES: readonly string[] = [
  "__create_pull_request",
  "__create_issue",
  "__create_release",
];
/** @hime5 sarashina-equipment.hooks.lib.publish-extract.start-offset */
const START_OFFSET = 0;

/** @hime5 sarashina-equipment.hooks.lib.publish-extract.head-index */
const HEAD_INDEX = 0;
/** @hime5 sarashina-equipment.hooks.lib.publish-extract.adjacent-offset */
const ADJACENT_OFFSET = 1;

/** @hime5 sarashina-equipment.hooks.lib.publish-extract.number-base */
const NUMBER_BASE = 1;

/** @hime5 sarashina-equipment.hooks.lib.publish-extract.unit-amount */
const UNIT_AMOUNT = 1;

/** @hime5 sarashina-equipment.hooks.lib.publish-extract.successor-index */
const SUCCESSOR_INDEX = 1;
/** @hime5 sarashina-equipment.hooks.lib.publish-extract.flag-and-value */
const FLAG_AND_VALUE = 2;

/** @hime5 sarashina-equipment.hooks.lib.publish-extract.subcommand-size */
const SUBCOMMAND_SIZE = 2;

const splitJoinedFlag = (arg: string): Option.Option<string> => {
  const eqOpt = Str.indexOf("=")(arg);
  if (Option.isNone(eqOpt) || eqOpt.value <= START_OFFSET) {
    return Option.none();
  }
  const flag = pipe(arg, Str.slice(START_OFFSET, eqOpt.value));
  if (!GH_TEXT_FLAGS.has(flag)) {
    return Option.none();
  }
  const value = Str.trim(pipe(arg, Str.slice(eqOpt.value + ADJACENT_OFFSET)));
  if (Str.isNonEmpty(value)) {
    return Option.some(value);
  }
  return Option.none();
};

const readFlagStep = (
  rest: readonly string[],
  index: number,
): { readonly value: Option.Option<string>; readonly step: number } => {
  const arg = Option.getOrElse(Arr.get(rest, index), () => "");
  if (GH_TEXT_FLAGS.has(arg)) {
    const value = Option.flatMap(Arr.get(rest, index + NUMBER_BASE), (raw) => {
      const trimmed = Str.trim(raw);
      if (Str.isNonEmpty(trimmed)) {
        return Option.some(trimmed);
      }
      return Option.none();
    });
    return { value, step: FLAG_AND_VALUE };
  }
  return { value: splitJoinedFlag(arg), step: UNIT_AMOUNT };
};

const collectFlagValues = (rest: readonly string[]): readonly string[] => {
  const parts: string[] = [];
  let index = START_OFFSET;
  while (index < rest.length) {
    const current = readFlagStep(rest, index);
    if (Option.isSome(current.value)) {
      parts.push(current.value.value);
    }
    index += current.step;
  }
  return parts;
};

const extractGhLaunchText = (args: readonly string[]): Option.Option<ExtractedPublish> => {
  const subOpt = Arr.get(args, HEAD_INDEX);
  const actionOpt = Arr.get(args, SUCCESSOR_INDEX);
  if (
    Option.isNone(subOpt) ||
    !GH_PUBLISH_SUBCOMMANDS.has(subOpt.value) ||
    Option.getOrElse(actionOpt, () => "") !== "create"
  ) {
    return Option.none();
  }
  const parts = collectFlagValues(Arr.drop(args, SUBCOMMAND_SIZE));
  if (Arr.isReadonlyArrayEmpty(parts)) {
    return Option.none();
  }
  return Option.some({
    target: `gh ${subOpt.value} create`,
    text: Arr.join(parts, "\n\n"),
  });
};

const isPublishMcpTool = (toolName: string): boolean => {
  if (MCP_EXACT_TOOLS.has(toolName)) {
    return true;
  }
  return (
    Str.startsWith("mcp__")(toolName) &&
    Str.includes("github")(toolName) &&
    pipe(
      GITHUB_CREATE_SUFFIXES,
      Arr.some((suffix) => Str.endsWith(suffix)(toolName)),
    )
  );
};

const extractBashPublish = (
  toolInput: Readonly<Record<string, unknown>>,
): Option.Option<ExtractedPublish> => {
  const commandOpt = Rec.get(toolInput, "command");
  if (Option.isNone(commandOpt) || !Predicate.isString(commandOpt.value)) {
    return Option.none();
  }
  const extracted = pipe(
    launchesIn(commandOpt.value),
    Arr.filter((launch) => launch.program === "gh"),
    Arr.flatMap((launch) => Option.toArray(extractGhLaunchText(launch.args))),
  );
  if (Arr.isReadonlyArrayEmpty(extracted)) {
    return Option.none();
  }
  return Option.some({
    target: pipe(
      extracted,
      Arr.map((item) => item.target),
      Arr.dedupe,
      Arr.join(", "),
    ),
    text: pipe(
      extracted,
      Arr.map((item) => item.text),
      Arr.join("\n\n---\n\n"),
    ),
  });
};

const extractMcpField = (
  toolInput: Readonly<Record<string, unknown>>,
  field: string,
): readonly string[] => {
  const valueOpt = Rec.get(toolInput, field);
  if (Option.isSome(valueOpt) && Predicate.isString(valueOpt.value)) {
    const trimmed = Str.trim(valueOpt.value);
    if (Str.isNonEmpty(trimmed)) {
      return [trimmed];
    }
  }
  return [];
};

const extractMcpPublish = (
  toolName: string,
  toolInput: Readonly<Record<string, unknown>>,
): Option.Option<ExtractedPublish> => {
  const parts = pipe(
    MCP_TEXT_FIELDS,
    Arr.flatMap((field) => extractMcpField(toolInput, field)),
  );
  if (Arr.isReadonlyArrayEmpty(parts)) {
    return Option.none();
  }
  return Option.some({ target: toolName, text: Arr.join(parts, "\n\n") });
};

/** @internal */
export const extractPublishContent = (
  toolName: string,
  toolInput: unknown,
): Option.Option<ExtractedPublish> => {
  if (!Predicate.isReadonlyObject(toolInput) || Arr.isArray(toolInput)) {
    return Option.none();
  }
  const record = toolInput as Readonly<Record<string, unknown>>;
  if (toolName === "Bash") {
    return extractBashPublish(record);
  }
  if (isPublishMcpTool(toolName)) {
    return extractMcpPublish(toolName, record);
  }
  return Option.none();
};
