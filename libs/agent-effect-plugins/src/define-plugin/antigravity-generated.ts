import { Array as Arr, Equal, Option, Record, String as Str, pipe } from "effect";

import type { AgentPluginsManifest } from "#/agent-plugins/index.ts";
import type {
  AntigravityHandler,
  AntigravityHookGroup,
  AntigravityManifest,
} from "#/antigravity/index.ts";

import { AGENT_PLUGINS_MANIFEST_FILE, agentPluginsManifestIn } from "./agent-plugins-files.ts";
import {
  HERE,
  antigravityHooksJson,
  antigravityManifestJson,
  groupNameOf,
  withoutAnswer,
} from "./antigravity-files.ts";
import { fromHooksDir, isLaunch } from "./hook-commands.ts";
import type { PluginFile } from "./plugin-file.ts";

const isNamedLaunch =
  (name: string) =>
  ({ command, timeout }: AntigravityHandler): boolean => {
    const words = pipe(command, withoutAnswer, Str.split(" "));
    const names = [`${HERE}/${name}`, fromHooksDir(name)];
    const limit = pipe(
      Option.fromUndefinedOr(timeout),
      Option.filter(() => Option.contains(Arr.head(words), "node")),
    );
    return (
      isLaunch(HERE, words, limit) &&
      pipe(
        words,
        Arr.some((word) => Arr.contains(names, groupNameOf(word))),
      )
    );
  };

const handlersIn = (group: AntigravityHookGroup): readonly AntigravityHandler[] => {
  const { SessionStart = [], PreInvocation = [], PostInvocation = [], Stop = [] } = group;
  const { PreToolUse = [], PostToolUse = [] } = group;
  const matched = pipe(
    [...PreToolUse, ...PostToolUse],
    Arr.flatMap(({ hooks }) => hooks),
  );
  return [...SessionStart, ...matched, ...PreInvocation, ...PostInvocation, ...Stop];
};

const isGeneratedGroup = ([name, group]: readonly [string, AntigravityHookGroup]): boolean => {
  const handlers = handlersIn(group);
  return Arr.isReadonlyArrayNonEmpty(handlers) && pipe(handlers, Arr.every(isNamedLaunch(name)));
};

export const isGeneratedAntigravityHooks = (text: string): boolean =>
  pipe(
    antigravityHooksJson.generatedIn(text),
    Option.map(Record.toEntries),
    Option.filter((groups) => Arr.isReadonlyArrayNonEmpty(groups)),
    Option.exists(Arr.every(isGeneratedGroup)),
  );

/** @hime5 agent-effect-plugins.antigravity-generated.manifest */
type Manifest = AntigravityManifest | AgentPluginsManifest;

/** @hime5 agent-effect-plugins.antigravity-generated.lasting-fields */
type LastingFields = {
  readonly [
    Field in "name" | "author" | "homepage" | "repository" | "license" | "keywords"
  ]: Manifest[Field];
};

const lastingFields = ({
  name,
  author,
  homepage,
  repository,
  license,
  keywords,
}: Manifest): LastingFields => ({
  name,
  author,
  homepage,
  repository,
  license,
  keywords,
});

export const isGeneratedAntigravityManifest = (
  files: readonly PluginFile[],
): ((text: string) => boolean) => {
  const described = pipe(
    files,
    Arr.findFirst(({ path }) => path === AGENT_PLUGINS_MANIFEST_FILE),
    Option.flatMap(({ text }) => agentPluginsManifestIn(text)),
    Option.map(lastingFields),
  );
  return (text) =>
    pipe(
      antigravityManifestJson.generatedIn(text),
      Option.map(lastingFields),
      Option.exists((found) => Option.exists(described, Equal.equals(found))),
    );
};
