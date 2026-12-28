import { Array as Arr, Effect, Option, Schema, pipe } from "effect";

import type { PutInput } from "#/contract/index.ts";
import type { FileChanges } from "#/git/index.server.ts";
import { rejected } from "#/host/index.server.ts";
import type { HostError } from "#/host/index.server.ts";
import { externalReferences, markdownPage, pageTitle } from "#/lint/index.ts";

import { DATA_FILE, INDEX_FILE } from "./artifact-files.server.ts";

/** @hime5 artifact-host.artifact.page-content.markdown-file */
const MARKDOWN_FILE = "index.md";

/** @hime5 artifact-host.artifact.page-content.shown-violations */
const SHOWN_VIOLATIONS = 20;

/** @hime5 artifact-host.artifact.page-content.json-text */
const JsonText = Schema.fromJsonString(Schema.Unknown);

/** @hime5 artifact-host.artifact.page-content.page-content */
type PageContent = Readonly<{ html: string; title: Option.Option<string>; files: FileChanges }>;

const bytesOf = (text: string): Option.Option<Uint8Array> =>
  Option.some(new TextEncoder().encode(text));

export const pageOf = ({
  content,
  format = "html",
  title = "",
}: Pick<typeof PutInput.Type, "content" | "format" | "title">): PageContent => {
  if (format === "markdown") {
    const html = markdownPage(content, title);
    return {
      html,
      title: Option.none(),
      files: { [INDEX_FILE]: bytesOf(html), [MARKDOWN_FILE]: bytesOf(content) },
    };
  }
  return {
    html: content,
    title: pageTitle(content),
    files: { [INDEX_FILE]: bytesOf(content), [MARKDOWN_FILE]: Option.none() },
  };
};

export const requireSelfContained = (html: string): Effect.Effect<void, HostError> => {
  const violations = externalReferences(html);
  if (!Arr.isReadonlyArrayNonEmpty(violations)) {
    return Effect.void;
  }
  const lines = pipe(
    violations,
    Arr.take(SHOWN_VIOLATIONS),
    Arr.map(({ line, found }) => `line ${line}: ${found}`),
    Arr.join("\n"),
  );
  return Effect.fail(
    rejected(
      `The page loads from the network, which cspMode "strict" blocks. Inline these, or publish with cspMode "landing" or "custom":\n${lines}`,
    ),
  );
};

export const dataFile = (data: unknown): Effect.Effect<FileChanges, HostError> =>
  Schema.encodeUnknownEffect(JsonText)(data).pipe(
    Effect.mapBoth({
      onFailure: () => rejected("data is not JSON."),
      onSuccess: (text) => ({ [DATA_FILE]: bytesOf(text) }),
    }),
  );
