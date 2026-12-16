import { String as Str } from "effect";

import { choose } from "#hooks/index.ts";

export const joined = (directory: string, name: string): string =>
  choose(Str.isEmpty(directory), name, `${directory}/${name}`);
