import { Schema } from "effect";

/** @hime5 worker-runtime.git-server.call.scope */
const Scope = Schema.Literals(["read", "write"]);

/** @hime5 worker-runtime.git-server.call.grant */
export type Grant = Readonly<{ name: string; scope: typeof Scope.Type }>;

const callOf = <Method extends string, const Args extends Schema.Tuple.Elements>(
  method: Method,
  args: Args,
): Schema.Struct<{
  method: Schema.Literal<Method>;
  name: Schema.String;
  args: Schema.Tuple<Args>;
}> =>
  Schema.Struct({
    method: Schema.Literal(method),
    name: Schema.String,
    args: Schema.Tuple(args),
  });

/** @hime5 worker-runtime.git-server.call.tree-lookup */
const TreeLookup = Schema.Struct({ ref: Schema.String, recursive: Schema.Literal(true) });

/** @hime5 worker-runtime.git-server.call.call */
export const Call = Schema.Union([
  callOf("create", [Schema.Struct({ setDefaultBranch: Schema.String })]),
  callOf("exists", []),
  callOf("info", []),
  callOf("createToken", [Scope, Schema.Finite]),
  callOf("listRefs", [Schema.Struct({ prefix: Schema.String })]),
  callOf("readTree", [Schema.Union([Schema.String, TreeLookup])]),
  callOf("readCommit", [Schema.String]),
  callOf("readFile", [Schema.Struct({ ref: Schema.String, path: Schema.String })]),
  callOf("fork", [Schema.String]),
]);

/** @hime5 worker-runtime.git-server.call.methods */
export const METHODS = [
  "info",
  "createToken",
  "listRefs",
  "readTree",
  "readCommit",
  "readFile",
  "fork",
] as const;
