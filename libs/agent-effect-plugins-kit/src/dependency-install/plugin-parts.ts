import type { definePlugin } from "@r_masseater/agent-effect-plugins";

type PluginDefinition = Required<Parameters<typeof definePlugin>[0]>;

export type Launcher = PluginDefinition["launcher"];

export type PluginFiles = PluginDefinition["files"];
