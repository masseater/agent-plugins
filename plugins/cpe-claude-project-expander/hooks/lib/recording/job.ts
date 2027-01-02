import type { Option } from "effect";

import type { Home } from "#hooks/lib/place.ts";

import type { Event } from "./event.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.job.job */
export interface Job {
  readonly home: Home;
  readonly thread: string;
  readonly name: Option.Option<string>;
  readonly events: readonly Event[];
  readonly directories: readonly string[];
  readonly withheld: readonly string[];
  readonly ignored: readonly string[];
}
