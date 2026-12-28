import { Array as Arr, Option, String as Str, pipe } from "effect";
import { defaultTreeAdapter, parse } from "parse5";

/** @hime5 artifact-host.delivery.injected-page.doctype-reach */
const DOCTYPE_REACH = 1024;

/** @hime5 artifact-host.delivery.injected-page.start */
const START = 0;

const afterDoctype = (html: string): number => {
  const head = pipe(html, Str.takeLeft(DOCTYPE_REACH));
  return pipe(
    parse(head, { sourceCodeLocationInfo: true }).childNodes,
    Arr.findFirst((node) => defaultTreeAdapter.isDocumentTypeNode(node)),
    Option.flatMap(({ sourceCodeLocation }) => Option.fromNullishOr(sourceCodeLocation)),
    Option.match({ onNone: () => START, onSome: ({ endOffset }) => endOffset }),
  );
};

const dataScript = (json: string): string =>
  `<script>window.ARTIFACT_DATA=${pipe(json, Str.replaceAll("<", String.raw`\u003c`))}</script>`;

export const injectedPage = (
  html: string,
  bridgeUrl: string,
  data: Option.Option<string>,
): string => {
  const offset = afterDoctype(html);
  const scripts = pipe(
    [Option.some(`<script src="${bridgeUrl}"></script>`), pipe(data, Option.map(dataScript))],
    Arr.getSomes,
    Arr.join(""),
  );
  return `${pipe(html, Str.takeLeft(offset))}${scripts}${pipe(html, Str.slice(offset))}`;
};
