import type { Place } from "./test-world.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test-lines.memory */
const MEMORY = "/channel_private/a.md";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test-lines.wake */
interface Wake {
  readonly at: string;
  readonly thread: string;
  readonly text: string;
}

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test-lines.call */
interface Call {
  readonly at: string;
  readonly name: string;
  readonly input: Readonly<Record<string, string>>;
  readonly result: string;
}

export const wakeOf = (
  { project }: Place,
  { thread, text }: Pick<Wake, "thread" | "text">,
): string =>
  `<wake reason="mention"><project id="${project}" name="曲作り"><thread ts="${thread}"><message trigger="true" from="human" author="dana">${text}</message></thread></project></wake>`;

export const chatWakeOf = ({ project }: Place, text: string): string =>
  `<wake reason="mention"><project id="${project}"><message trigger="true" from="human" author="dana">${text}</message></project></wake>`;

export const heard = (place: Place, wake: Wake): readonly unknown[] => [
  { type: "user", timestamp: wake.at, message: { content: wakeOf(place, wake) } },
];

export const called = ({ at, name, input, result }: Call): readonly unknown[] => [
  {
    type: "assistant",
    timestamp: at,
    message: { content: [{ type: "tool_use", id: `${name}${at}`, name, input }] },
  },
  {
    type: "user",
    timestamp: at,
    message: { content: [{ type: "tool_result", tool_use_id: `${name}${at}`, content: result }] },
  },
];

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.test-lines.shortened */
interface Shortened {
  readonly at: string;
  readonly name: string;
  readonly whole: string;
}

export const shortened = ({ at, name, whole }: Shortened): readonly unknown[] => [
  {
    type: "assistant",
    timestamp: at,
    message: { content: [{ type: "tool_use", id: name, name, input: {} }] },
  },
  {
    type: "user",
    timestamp: at,
    message: {
      content: [
        {
          type: "tool_result",
          tool_use_id: name,
          content: `<persisted-output>\nOutput too large.\n</persisted-output>`,
        },
      ],
    },
    toolUseResult: [{ type: "text", text: whole }],
  },
];

export const remembered = (at: string, text: string): readonly unknown[] =>
  called({
    at,
    name: "mcp__memory__memory_write",
    input: { path: MEMORY, content: text },
    result: `Wrote. [version: ${text}] (ok)`,
  });
