import { parse } from "acorn";
import type { Node, Options } from "acorn";
import {
  Array as Arr,
  Option,
  Predicate,
  Record,
  Result,
  Schema,
  String as Str,
  pipe,
} from "effect";

/** @hime5 artifact-host.lint.script-requests.request */
export type ScriptRequest = Readonly<{ line: number; call: string }>;

export type ScriptGoal = NonNullable<Options["sourceType"]>;

/** @hime5 artifact-host.lint.script-requests.requests */
const REQUESTS = [
  { name: "EventSource", type: "NewExpression" },
  { name: "WebSocket", type: "NewExpression" },
  { name: "WebTransport", type: "NewExpression" },
  { name: "XMLHttpRequest", type: "NewExpression" },
  { name: "fetch", type: "CallExpression" },
  { name: "importScripts", type: "CallExpression" },
  { name: "sendBeacon", type: "CallExpression" },
] as const;

/** @hime5 artifact-host.lint.script-requests.inline-schemes */
const INLINE_SCHEMES = ["data:", "blob:"] as const;

/** @hime5 artifact-host.lint.script-requests.identifier */
const Identifier = Schema.Struct({ type: Schema.Literal("Identifier"), name: Schema.String });

/** @hime5 artifact-host.lint.script-requests.named-callee */
const NamedCallee = Schema.Union([
  Identifier,
  Schema.Struct({ type: Schema.Literal("MemberExpression"), property: Identifier }),
]);

/** @hime5 artifact-host.lint.script-requests.position */
const Position = Schema.Struct({
  loc: Schema.Struct({ start: Schema.Struct({ line: Schema.Finite }) }),
});

/** @hime5 artifact-host.lint.script-requests.call */
const Call = Schema.Struct({
  type: Schema.Literals(["CallExpression", "NewExpression"]),
  callee: NamedCallee,
  arguments: Schema.Array(Schema.Unknown),
  ...Position.fields,
});

/** @hime5 artifact-host.lint.script-requests.module-import */
const ModuleImport = Schema.Struct({
  type: Schema.Literals([
    "ImportDeclaration",
    "ImportExpression",
    "ExportAllDeclaration",
    "ExportNamedDeclaration",
  ]),
  source: Schema.Struct({ value: Schema.String }),
  ...Position.fields,
});

/** @hime5 artifact-host.lint.script-requests.text-literal */
const TextLiteral = Schema.Struct({ type: Schema.Literal("Literal"), value: Schema.String });

const isCall = Schema.is(Call);

const isModuleImport = Schema.is(ModuleImport);

const isInline = (value: string): boolean =>
  pipe(
    INLINE_SCHEMES,
    Arr.some((scheme) => pipe(value, Str.startsWith(scheme))),
  );

const nameOf = (callee: typeof NamedCallee.Type): string => {
  if (callee.type === "Identifier") {
    return callee.name;
  }
  return callee.property.name;
};

const readsInline = (values: readonly unknown[]): boolean =>
  pipe(
    Arr.head(values),
    Option.filter(Schema.is(TextLiteral)),
    Option.exists(({ value }) => isInline(value)),
  );

const requests = (name: string, type: (typeof Call.Type)["type"]): boolean =>
  pipe(
    REQUESTS,
    Arr.some((request) => request.name === name && request.type === type),
  );

const requestAt = (node: unknown): readonly ScriptRequest[] => {
  if (isCall(node)) {
    const name = nameOf(node.callee);
    if (requests(name, node.type) && !readsInline(node.arguments)) {
      return [{ line: node.loc.start.line, call: name }];
    }
  }
  if (isModuleImport(node) && !isInline(node.source.value)) {
    return [{ line: node.loc.start.line, call: `import "${node.source.value}"` }];
  }
  return [];
};

const requestsIn = (node: unknown): readonly ScriptRequest[] => {
  if (Arr.isArray(node)) {
    return pipe(node, Arr.flatMap(requestsIn));
  }
  if (!Predicate.isObject(node)) {
    return [];
  }
  return [...requestAt(node), ...pipe(Record.values({ ...node }), Arr.flatMap(requestsIn))];
};

const parsed = (code: string, sourceType: ScriptGoal): Option.Option<Node> =>
  Result.try(() => parse(code, { ecmaVersion: "latest", sourceType, locations: true })).pipe(
    Result.getSuccess,
  );

export const scriptRequests = (code: string, sourceType: ScriptGoal): readonly ScriptRequest[] =>
  Option.match(parsed(code, sourceType), { onNone: () => [], onSome: requestsIn });
