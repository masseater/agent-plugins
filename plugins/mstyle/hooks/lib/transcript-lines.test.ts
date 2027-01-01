import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";

import { decodeLine, decodeTextBlock, decodeToolUse } from "./transcript-lines.ts";

describe("decodeLine", () => {
  it.each([
    '{"type":"assistant","message":{"content":[]}}',
    '{"type":"user","isMeta":true,"uuid":"u","sourceToolUseID":"t","message":{"content":"x"}}',
    '{"type":"system","subtype":"compact_boundary"}',
    '{"type":"attachment","uuid":"u","attachment":{"type":"invoked_skills","skills":[]}}',
    '{"type":"attachment","uuid":"u","attachment":{"type":"hook_additional_context","content":[]}}',
  ])("reads %s", (line) => {
    expect(Option.isSome(decodeLine(line))).toBe(true);
  });

  it.each(["not json", '{"type":"user","uuid":"u","message":{"content":"typed by a person"}}'])(
    "leaves %s out",
    (line) => {
      expect(Option.isNone(decodeLine(line))).toBe(true);
    },
  );
});

describe("the blocks of a message", () => {
  it("tells a Skill call and a text apart from the rest", () => {
    const call = { type: "tool_use", id: "a", name: "Skill", input: { skill: "mstyle" } };

    expect(decodeToolUse(call)).toStrictEqual(Option.some(call));
    expect(decodeToolUse({ ...call, name: "Read" })).toStrictEqual(Option.none());
    expect(decodeTextBlock({ type: "text", text: "x" })).toStrictEqual(
      Option.some({ type: "text", text: "x" }),
    );
  });
});
