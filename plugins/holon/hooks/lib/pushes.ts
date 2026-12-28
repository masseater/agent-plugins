import { launchesIn } from "@r_masseater/agent-effect-plugins-kit/shell";
import { Array as Arr, Option, String as Str, pipe } from "effect";

/** @hime5 holon-plugin.hooks.lib.pushes.options-with-value */
const OPTIONS_WITH_VALUE: ReadonlySet<string> = new Set([
  "-C",
  "-c",
  "--git-dir",
  "--work-tree",
  "--namespace",
  "--super-prefix",
  "--config-env",
]);

/** @hime5 holon-plugin.hooks.lib.pushes.one-back */
const ONE_BACK = 1;

const isSubcommand = (arg: string, index: number, args: readonly string[]): boolean =>
  !pipe(arg, Str.startsWith("-")) &&
  !pipe(
    args,
    Arr.get(index - ONE_BACK),
    Option.exists((before) => OPTIONS_WITH_VALUE.has(before)),
  );

/** @internal */
export const pushes = (command: string): boolean =>
  pipe(
    launchesIn(command),
    Arr.some(
      ({ program, args }) =>
        program === "git" &&
        pipe(
          args,
          Arr.findFirst((arg, index) => isSubcommand(arg, index, args)),
          Option.contains("push"),
        ),
    ),
  );
