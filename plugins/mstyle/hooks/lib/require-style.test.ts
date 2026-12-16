import { Option } from "effect";
import { describe, expect, it } from "vite-plus/test";

import { STYLE_REASON, readsStyleNow, styleRequirement } from "./require-style.ts";

describe("readsStyleNow", () => {
  it("sees the Skill call that reads the entry skill, without a transcript", () => {
    expect(readsStyleNow("Skill", { skill: "mstyle" })).toBe(true);
    expect(readsStyleNow("Skill", { skill: "mstyle:mstyle" })).toBe(true);
  });

  it("sees Antigravity single and multi-skill lookup calls", () => {
    expect(readsStyleNow("Skill", { skill_name: "mstyle" })).toBe(true);
    expect(readsStyleNow("Skill", { skill_name: "mstyle:mstyle" })).toBe(true);
    expect(readsStyleNow("Skill", { skill_names: ["cognitive-load", "mstyle"] })).toBe(true);
    expect(
      readsStyleNow("Skill", { skill_names: ["cogload:cognitive-load", "mstyle:mstyle"] }),
    ).toBe(true);
    expect(readsStyleNow("Skill", { skills: ["cognitive-load", "mstyle"] })).toBe(true);
    expect(
      readsStyleNow("Skill", {
        skill: "cognitive-load",
        skill_names: ["cognitive-load", "mstyle"],
      }),
    ).toBe(true);
    expect(readsStyleNow("lookup_skill", { skill_name: "mstyle" })).toBe(true);
    expect(readsStyleNow("lookup_skills", { skill_names: ["cognitive-load", "mstyle"] })).toBe(
      true,
    );
  });

  it("ignores other skills and other tools", () => {
    expect(readsStyleNow("Skill", { skill: "mstyle:writing" })).toBe(false);
    expect(readsStyleNow("Skill", { skill_names: ["cognitive-load", "mstyle:writing"] })).toBe(
      false,
    );
    expect(readsStyleNow("Skill", { skill_names: [] })).toBe(false);
    expect(readsStyleNow("Bash", { skill: "mstyle" })).toBe(false);
    expect(readsStyleNow("Bash", { skill_names: ["mstyle"] })).toBe(false);
    expect(readsStyleNow("Skill", "mstyle")).toBe(false);
  });
});

describe("styleRequirement", () => {
  it("lets skill lookup tools through so the entry skill can be read", () => {
    expect(styleRequirement("Skill", false)).toStrictEqual(Option.none());
    expect(styleRequirement("lookup_skill", false)).toStrictEqual(Option.none());
    expect(styleRequirement("lookup_skills", false)).toStrictEqual(Option.none());
  });

  it("lets the agent reply to the owner before reading", () => {
    expect(styleRequirement("mcp__hearthbot__post_message", false)).toStrictEqual(Option.none());
  });

  it("blocks every other tool until the entry skill is read", () => {
    expect(styleRequirement("Bash", false)).toStrictEqual(Option.some(STYLE_REASON));
    expect(styleRequirement("Read", false)).toStrictEqual(Option.some(STYLE_REASON));
    expect(styleRequirement("Bash", true)).toStrictEqual(Option.none());
  });
});
