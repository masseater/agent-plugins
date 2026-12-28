import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import {
  recordToolInput,
  sessionStart,
  translateDisplay,
  translateToolInputHook,
} from "./hooks/index.ts";

/** @hime5 plamo-ja.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 plamo-ja.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  hooks: [sessionStart, translateDisplay, translateToolInputHook, recordToolInput],
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#plamo-ja",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
  },
});
