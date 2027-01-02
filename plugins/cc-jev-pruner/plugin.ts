import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import { DEFAULT_GATEWAY } from "./hooks/index.ts";

/** @hime5 cc-jev-pruner.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 cc-jev-pruner.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  modules: ["./register.ts"],
  manifest: {
    author: {
      name: "masseater",
      url: "https://github.com/masseater",
    },
    repository: "https://github.com/masseater/agent-plugins",
    license: "MIT",
    keywords: ["hooks", "jev", "cloudflare", "compaction", "context", "search"],
    userConfig: {
      cloudflare_account_id: {
        type: "string",
        title: "Cloudflare account ID",
        description:
          "Cloudflare のアカウント ID。判定はすべて Workers AI の Clef Flash を AI Gateway 経由で使う",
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
        default: DEFAULT_GATEWAY,
        required: false,
      },
    },
    mcpServers: {
      jevgrep: {
        command: "sh",
        args: [`\${CLAUDE_PLUGIN_ROOT}/hooks/install-deps.sh`, "../jevgrep/server.ts"],
        env: {
          CLAUDE_PLUGIN_OPTION_CLOUDFLARE_ACCOUNT_ID: `\${user_config.cloudflare_account_id}`,
          CLAUDE_PLUGIN_OPTION_CLOUDFLARE_API_TOKEN: `\${user_config.cloudflare_api_token}`,
          CLAUDE_PLUGIN_OPTION_CLOUDFLARE_AI_GATEWAY: `\${user_config.cloudflare_ai_gateway}`,
          CLAUDE_PROJECT_DIR: `\${CLAUDE_PROJECT_DIR}`,
        },
      },
    },
  },
});
