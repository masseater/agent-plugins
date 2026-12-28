import type { Option } from "effect";

import type { Variables } from "./expansion.ts";

/** @hime5 agent-effect-plugins-kit.shell.simple */
export interface Simple {
  readonly words: readonly string[];
  readonly redirectTargets: readonly string[];
  readonly variables: Variables;
  readonly stdin: Option.Option<string>;
  readonly repeats: number;
}

/** @hime5 agent-effect-plugins-kit.shell.program */
export interface Program {
  readonly name: string;
  readonly args: readonly string[];
}

/** @hime5 agent-effect-plugins-kit.shell.piped-simple */
export interface PipedSimple extends Simple {
  readonly input: readonly string[];
}

export type Context = Pick<PipedSimple, "variables" | "stdin" | "input" | "repeats">;

/** @hime5 agent-effect-plugins-kit.shell.start */
export interface Start {
  readonly at: number;
  readonly fed: boolean;
  readonly script: Option.Option<string>;
}

/** @hime5 agent-effect-plugins-kit.shell.nested */
export interface Nested {
  readonly text: string;
  readonly variables: Variables;
}
