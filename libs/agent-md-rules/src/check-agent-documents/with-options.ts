import type { Rules } from "#/check-agent-documents/y8-types.ts";

/** @internal */
export const withOptions =
  (plugin: string) =>
  (name: string, options: Readonly<Record<string, unknown>>): Rules => ({
    [`${plugin}/${name}`]: ["error", options],
  });
