import { Array, Cause, Duration, Effect, Option, Schema } from "../../../effect/dist/index.js";
export declare const reasonOf: (failure: unknown) => string;
export declare const logCause: (event: string) => <Failure>(cause: Cause.Cause<Failure>) => Effect.Effect<void>;
export declare const isIsoDate: (text: string) => boolean;
declare const GunzipFailed_base: Schema.Class<GunzipFailed, Schema.TaggedStruct<"GunzipFailed", {
  readonly message: Schema.String;
}>, import("../../../effect/dist/Cause.js").YieldableError & {
  readonly brand: unique symbol;
}>;
declare class GunzipFailed extends GunzipFailed_base {}

type DigestInput = string | Uint8Array | readonly Uint8Array[];
export declare const sha256Of: (input: DigestInput) => Effect.Effect<string>;
export declare const gunzip: (bytes: Uint8Array) => Effect.Effect<Uint8Array, GunzipFailed>;
export declare const escapeAttribute: (value: string) => string;

interface Attribute {
  readonly name: string;
  readonly value: string;
}

interface ParentNode {
  readonly childNodes: readonly object[];
}

interface Element extends ParentNode {
  readonly tagName: string;
  readonly attrs: readonly Attribute[];
}
export declare const isElement: <Node extends object>(node: Node) => node is Node & Element;
export declare const textOf: (node: ParentNode) => string;
export declare const attributeOf: (name: string) => (element: Element) => Option.Option<string>;
interface Answered<TextError> {
  readonly status: number;
  readonly text: Effect.Effect<string, TextError>;
}

interface ServingOptions {
  readonly timeout: Duration.Input;
  readonly poll?: Duration.Input;
}

interface StatusReply {
  readonly status: number;
}
export declare const okOr: <Failure>(toError: (status: number, body: string) => Failure) => <TextError, Response extends Answered<TextError>>(response: Response) => Effect.Effect<Response, Failure>;
export declare const isServing: <ProbeError, Requirements>(probe: Effect.Effect<StatusReply, ProbeError, Requirements>, { timeout, poll }: ServingOptions) => Effect.Effect<boolean, never, Requirements>;
export declare const bearerToken: (request: Request) => Option.Option<string>;
export declare const sseData: (text: string) => readonly string[];
export declare const toJson: (value: unknown) => string;
export declare const stringsIn: (value: unknown) => readonly string[];
export declare const groupsOf: (pattern: RegExp) => (text: string) => Option.Option<Readonly<Partial<Record<string, string>>>>;
export declare const groupOf: (name: string) => (match: RegExpMatchArray | null | undefined) => Option.Option<string>;
export declare const finiteOrZero: (value: number) => number;
export declare const mean: (values: readonly number[]) => Option.Option<number>;
export declare const once: <Value>(make: () => Value) => (() => Value);

interface SlashSides {
  readonly leading?: boolean;
  readonly trailing?: boolean;
}

interface TestFileOptions {
  readonly suffixes: readonly string[];
}
export declare const toPosix: (self: string) => string;
export declare const segments: (path: string) => Array.NonEmptyReadonlyArray<string>;
export declare const joinAll: (parts: readonly string[]) => string;
export declare const join: (directory: string) => (name: string) => string;
export declare const parent: (path: string) => string;
export declare const ancestors: (path: string) => readonly string[];
export declare const baseName: (path: string) => string;
export declare const stem: (name: string) => string;
export declare const extensionOf: (path: string) => Option.Option<string>;
export declare const withoutExtension: (path: string) => string;
export declare const hasExtension: (extensions: Iterable<string>) => (path: string) => boolean;
export declare const afterPrefix: (prefix: string) => (text: string) => Option.Option<string>;
export declare const isInside: (directory: string) => ((path: string) => boolean);
export declare const isWithin: (directory: string) => ((path: string) => boolean);
export declare const below: (directory: string) => ((path: string) => Option.Option<string>);
export declare const relativeTo: (root: string) => (file: string) => Option.Option<string>;
export declare const withoutPrefix: (prefix: string) => (text: string) => string;
export declare const withoutSuffix: (suffix: string) => (text: string) => string;
export declare const trimSlashes: ({ leading, trailing }: SlashSides) => (path: string) => string;
export declare const afterFirstSegment: (path: string) => string;
export declare const withinAny: (directories: readonly string[]) => (path: string) => boolean;
export declare const startsWithAny: (prefixes: readonly string[]) => (text: string) => boolean;
export declare const endsWithAny: (suffixes: readonly string[]) => (text: string) => boolean;
export declare const includesAny: (parts: readonly string[]) => (text: string) => boolean;
export declare const isTestFile: (path: string, { suffixes }?: Partial<TestFileOptions>) => boolean;
export declare const isRelativeSpecifier: (specifier: string) => boolean;
export declare const lehmer: (seed: number) => (() => number);

interface Span {
  readonly start: number;
  readonly end: number;
}
export declare const overlap: (left: Span, right: Span) => Option.Option<Span>;
export declare const overlapLength: (left: Span, right: Span) => number;

type Row = Readonly<Record<string, string | number>>;
export declare const markdownTable: (columns: readonly string[]) => (rows: readonly Row[]) => string;

interface ExcerptOptions {
  readonly max: number;
  readonly firstLineOnly?: boolean;
}
export declare const lineStartAt: (text: string, offset: number) => number;
export declare const withoutLeadingNewline: (text: string) => string;
export declare const excerpt: ({ max, firstLineOnly }: ExcerptOptions) => (text: string) => string;
export declare const textBlocksOf: (content: unknown) => string;
export declare const japaneseLetterCount: (text: string) => number;
export declare const clock: (seconds: number) => string;
export declare const preciseClock: (seconds: number) => string;
interface TreeShape<Node> {
  readonly children: (node: Node) => readonly Node[];
  readonly span: (node: Node) => Span;
}
export declare const pathAt: <Node>({ children, span }: TreeShape<Node>) => (root: Node, offset: number) => readonly Node[];
export declare const hostOf: (url: string) => Option.Option<string>;
export declare const dot: {
  (right: readonly number[]): (left: readonly number[]) => number;
  (left: readonly number[], right: readonly number[]): number;
};
export declare const normalize: (vector: readonly number[]) => readonly number[];
export {};