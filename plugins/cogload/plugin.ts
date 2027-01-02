import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import { relatedSkillsHook } from "./related-skills/index.ts";

/** @hime5 cogload.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 cogload.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  hooks: [relatedSkillsHook],
  modules: ["./register.tsx"],
  manifest: {
    types: "./hooks/plugin-state.d.ts",
    author: {
      name: "masseater",
      url: "https://github.com/masseater",
    },
    homepage: "https://github.com/masseater/agent-plugins#cogload",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
    userConfig: {
      cloudflare_account_id: {
        type: "string",
        title: "Cloudflare account ID",
        description:
          "Cloudflare のアカウント ID。出典が公式かの判定に Workers AI の Clef Flash を AI Gateway 経由で使う",
        required: false,
      },
      cloudflare_api_token: {
        type: "string",
        title: "Cloudflare API token",
        description: "Workers AI Read と AI Gateway Run の権限を持つ Cloudflare の API トークン",
        sensitive: true,
        required: false,
      },
      cloudflare_ai_gateway: {
        type: "string",
        title: "AI Gateway ID",
        description: "使う AI Gateway の名前",
        default: "default",
        required: false,
      },
    },
  },
});
