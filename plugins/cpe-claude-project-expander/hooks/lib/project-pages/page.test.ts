import { describe, expect, it } from "@effect/vitest";
import { Array as Arr, Boolean as Bool, Effect, Order, Schema, String as Str, pipe } from "effect";

import type { ToolEvent } from "#hooks/lib/recording/index.ts";

import { changeOf } from "./memory.ts";
import { NEW_PAGE, applied, versionOf } from "./page.ts";
import type { Page } from "./page.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.path */
const PATH = "/channel_private/a.md";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.tools */
const TOOLS = "mcp__memory__memory_";
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.property */
const PROPERTY = { runs: 1000, seed: 20_261_228 };
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.digits */
const DIGITS = 4;
/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.number-base */
const NUMBER_BASE = 1;

const timeOf = (step: number): string =>
  `2026-12-28T00:00:00.${Str.padStart(DIGITS, "0")(String(step))}Z`;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.memory-operations */
const MEMORY_OPERATIONS = ["read", "write", "append", "str_replace", "delete"] as const;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.step-schema */
const StepSchema = Schema.Struct({
  kind: Schema.Literals(MEMORY_OPERATIONS),
  text: Schema.Literals(["一", "二", "三", "四\n"]),
  order: Schema.Finite,
  thread: Schema.Literals(["a", "b", "c"]),
});
type Step = typeof StepSchema.Type;

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.server */
interface Server {
  readonly there: boolean;
  readonly text: string;
}

const EMPTY: Server = { there: false, text: "" };

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.call */
interface Call {
  readonly name: string;
  readonly input: Readonly<Record<string, string>>;
  readonly result: string;
}

const callOf = (at: string, { name, input, result }: Call): ToolEvent => ({
  _tag: "Tool",
  at,
  name: `${TOOLS}${name}`,
  input: { path: PATH, ...input },
  result: [{ type: "text", text: result }],
  failed: false,
});

const joined = (text: string, added: string): string =>
  Bool.match(Str.isEmpty(text) || Str.endsWith("\n")(text), {
    onTrue: () => `${text}${added}`,
    onFalse: () => `${text}\n${added}`,
  });

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.page-test.said */
interface Said {
  readonly at: string;
  readonly after: string;
  readonly text: string;
}

const changedBy = (server: Server, { kind, text }: Step): Server => {
  const [first = ""] = Arr.fromIterable(server.text);
  const texts = {
    read: server.text,
    write: text,
    append: joined(server.text, text),
    str_replace: Str.replace(first, text)(server.text),
    delete: "",
  };
  return { there: kind !== "delete", text: texts[kind] };
};

const inputOf = (server: Server, { kind, text }: Step): Call["input"] => {
  const [first = ""] = Arr.fromIterable(server.text);
  const inputs = {
    read: {},
    write: { content: text },
    append: { content: text },
    str_replace: { old_str: first, new_str: text },
    delete: {},
  };
  return inputs[kind];
};

const resultOf = (kind: Step["kind"], server: Server, said: Said): string => {
  const results = {
    read: `[updated: ${said.at}] [version: ${said.after}] (pass)\n${server.text}`,
    write: said.text,
    append: said.text,
    str_replace: said.text,
    delete: "Deleted.",
  };
  return results[kind];
};

const possible = ({ there }: Server, step: Step): Step =>
  Bool.match(there, { onTrue: () => step, onFalse: () => ({ ...step, kind: "write" }) });

const played = Effect.fn(function* played(before: Server, asked: Step, at: string) {
  const step = possible(before, asked);
  const server = changedBy(before, step);
  const from = yield* versionOf(before.text);
  const after = yield* versionOf(server.text);
  const text = `Done. [version: ${after}] (ok)`;
  const input = { ...inputOf(before, step), if_version: from };
  const result = resultOf(step.kind, server, { at, after, text });
  return { server, call: callOf(at, { name: step.kind, input, result }) };
});

const replay = Effect.fn(function* replay(calls: readonly ToolEvent[]) {
  const changes = pipe(
    calls,
    Arr.map((call) => changeOf(call)),
    Arr.getSomes,
  );
  let page: Page = NEW_PAGE;
  for (const change of changes) {
    page = yield* applied(page, change);
  }
  return page;
});

const byOrder = Order.mapInput(Order.Number, ([step]: readonly [Step, ToolEvent]) => step.order);

describe("a stored page", () => {
  it.effect.prop(
    "ends as the server has it, whatever order the calls of the threads arrive in",
    [Schema.Array(StepSchema)],
    ([steps]) =>
      Effect.gen(function* converges() {
        let server = EMPTY;
        const calls: (readonly [Step, ToolEvent])[] = [];
        for (const [index, step] of steps.entries()) {
          const next = yield* played(server, step, timeOf(index + NUMBER_BASE));
          ({ server } = next);
          calls.push([step, next.call]);
        }
        const arrived = pipe(
          calls,
          Arr.sortBy(byOrder),
          Arr.map(([, call]) => call),
        );
        const page = yield* replay([...arrived, ...arrived]);

        expect({ there: !page.gone, text: page.text, waiting: page.waiting }).toStrictEqual({
          ...server,
          waiting: [],
        });
      }),
    { arbitrary: PROPERTY },
  );
});
