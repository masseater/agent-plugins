import { describe, expect, it } from "@effect/vitest";
import { Option } from "effect";

import { extractPublishContent } from "./publish-extract.ts";

describe("publish-extract bash commands", () => {
  it("extracts title and body from gh pr/issue/release create commands", () => {
    const pr = extractPublishContent("Bash", {
      command: 'gh pr create --title "Add feature" --body "Details here"',
    });
    const issue = extractPublishContent("Bash", {
      command: 'gh issue create -t "Bug report" -b="Crash on start"',
    });
    const release = extractPublishContent("Bash", {
      command: 'gh release create v1.0.0 --title="v1" --notes "Release notes"',
    });

    expect(pr).toStrictEqual(
      Option.some({ target: "gh pr create", text: "Add feature\n\nDetails here" }),
    );
    expect(issue).toStrictEqual(
      Option.some({ target: "gh issue create", text: "Bug report\n\nCrash on start" }),
    );
    expect(release).toStrictEqual(
      Option.some({ target: "gh release create", text: "v1\n\nRelease notes" }),
    );
  });

  it("extracts from chained commands and ignores non-publishing commands", () => {
    const piped = extractPublishContent("Bash", {
      command: 'echo ok && gh pr create --title "Ship it" --body "Ready"',
    });

    expect(piped).toStrictEqual(Option.some({ target: "gh pr create", text: "Ship it\n\nReady" }));
    expect(Option.isNone(extractPublishContent("Bash", { command: "gh pr list" }))).toBe(true);
    expect(Option.isNone(extractPublishContent("Bash", { command: "gh pr view 12" }))).toBe(true);
    expect(Option.isNone(extractPublishContent("Bash", { command: "ls -la" }))).toBe(true);
    expect(
      Option.isNone(extractPublishContent("Bash", { command: 'echo "gh pr create --title x"' })),
    ).toBe(true);
  });
});

describe("publish-extract MCP tools", () => {
  it("extracts text from hearthbot and github create MCP tools", () => {
    const msg = extractPublishContent("mcp__hearthbot__post_message", { text: "Hello team" });
    const ghPr = extractPublishContent("mcp__github__create_pull_request", {
      title: "Fix",
      body: "Body",
    });
    const readTool = extractPublishContent("mcp__github__get_pull_request", { title: "Ignored" });

    expect(msg).toStrictEqual(
      Option.some({ target: "mcp__hearthbot__post_message", text: "Hello team" }),
    );
    expect(ghPr).toStrictEqual(
      Option.some({ target: "mcp__github__create_pull_request", text: "Fix\n\nBody" }),
    );
    expect(Option.isNone(readTool)).toBe(true);
  });
});
