import { attributeOf, textOf } from "@r_masseater/quinvaro";
import { Array as Arr, Option, String as Str, pipe } from "effect";
import { defaultTreeAdapter, parse } from "parse5";
import type { DefaultTreeAdapterTypes } from "parse5";

import { scriptRequests } from "./script-requests.ts";
import type { ScriptGoal } from "./script-requests.ts";

/** @hime5 artifact-host.lint.self-contained.violation */
export type Violation = Readonly<{ line: number; found: string }>;

/** @hime5 artifact-host.lint.self-contained.loading-attributes */
const LOADING_ATTRIBUTES: ReadonlyMap<string, readonly string[]> = new Map([
  ["audio", ["src"]],
  ["base", ["href"]],
  ["embed", ["src"]],
  ["form", ["action"]],
  ["iframe", ["src"]],
  ["image", ["href", "xlink:href"]],
  ["img", ["src", "srcset"]],
  ["input", ["src"]],
  ["link", ["href"]],
  ["object", ["data"]],
  ["script", ["src"]],
  ["source", ["src", "srcset"]],
  ["track", ["src"]],
  ["video", ["src", "poster"]],
]);

/** @hime5 artifact-host.lint.self-contained.remote-schemes */
const REMOTE_PROTOCOLS = ["http:", "https:"] as const;

/** @hime5 artifact-host.lint.self-contained.own-origin */
const OWN_ORIGIN = "https://artifact.invalid";

/** @hime5 artifact-host.lint.self-contained.unknown-line */
const UNKNOWN_LINE = 1;

/** @hime5 artifact-host.lint.self-contained.script-types */
const SCRIPT_TYPES = ["", "module", "text/javascript", "application/javascript"] as const;

const isRemote = (value: string): boolean => {
  if (!URL.canParse(value, OWN_ORIGIN)) {
    return false;
  }
  const { protocol, origin } = new URL(value, OWN_ORIGIN);
  return origin !== OWN_ORIGIN && Arr.contains(protocol)(REMOTE_PROTOCOLS);
};

const candidatesOf = (attribute: string, value: string): readonly string[] => {
  if (attribute !== "srcset") {
    return [value];
  }
  return pipe(value, Str.split(","), Arr.map(Str.trim));
};

const lineOf = (element: DefaultTreeAdapterTypes.Element): number =>
  pipe(
    Option.fromNullishOr(element.sourceCodeLocation),
    Option.match({ onNone: () => UNKNOWN_LINE, onSome: ({ startLine }) => startLine }),
  );

const remoteAttributes = (element: DefaultTreeAdapterTypes.Element): readonly Violation[] =>
  pipe(
    LOADING_ATTRIBUTES.get(element.tagName) ?? [],
    Arr.flatMap((attribute) =>
      pipe(
        element,
        attributeOf(attribute),
        Option.filter((value) => pipe(candidatesOf(attribute, value), Arr.some(isRemote))),
        Option.map((value) => ({
          line: lineOf(element),
          found: `<${element.tagName} ${attribute}="${value}">`,
        })),
        Option.toArray,
      ),
    ),
  );

const goalOf = (type: string): ScriptGoal => {
  if (type === "module") {
    return "module";
  }
  return "script";
};

const requestsOf = (element: DefaultTreeAdapterTypes.Element): readonly Violation[] => {
  const type = pipe(
    element,
    attributeOf("type"),
    Option.getOrElse(() => ""),
  );
  if (element.tagName !== "script" || !Arr.contains(type)(SCRIPT_TYPES)) {
    return [];
  }
  return pipe(
    scriptRequests(textOf(element), goalOf(type)),
    Arr.map(({ line, call }) => ({
      line: lineOf(element) + line - UNKNOWN_LINE,
      found: `<script> calls ${call}`,
    })),
  );
};

const isTemplate = (
  element: DefaultTreeAdapterTypes.Element,
): element is DefaultTreeAdapterTypes.Template => element.tagName === "template";

const childrenOf = (
  element: DefaultTreeAdapterTypes.Element,
): readonly DefaultTreeAdapterTypes.ChildNode[] => {
  if (isTemplate(element)) {
    return defaultTreeAdapter.getTemplateContent(element).childNodes;
  }
  return element.childNodes;
};

const isElementNode = (
  node: DefaultTreeAdapterTypes.ChildNode,
): node is DefaultTreeAdapterTypes.Element => defaultTreeAdapter.isElementNode(node);

const violationsIn = (nodes: readonly DefaultTreeAdapterTypes.ChildNode[]): readonly Violation[] =>
  pipe(
    nodes,
    Arr.filter(isElementNode),
    Arr.flatMap((element) => {
      const inside = violationsIn(childrenOf(element));
      return pipe(
        remoteAttributes(element),
        Arr.appendAll(requestsOf(element)),
        Arr.appendAll(inside),
      );
    }),
  );

export const externalReferences = (html: string): readonly Violation[] =>
  violationsIn(parse(html, { sourceCodeLocationInfo: true }).childNodes);
