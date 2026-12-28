import { definePlugin } from "@r_masseater/agent-effect-plugins";

import { inboxNotify } from "./hooks/index.ts";

/** @hime5 artifact-share.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  hooks: [inboxNotify],
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#artifact-share",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
    keywords: ["artifacts", "review", "mcp", "cloudflare"],
    userConfig: {
      server_url: {
        type: "string",
        title: "Artifact host URL",
        description:
          "Address of your @r_masseater/artifact-host, such as https://artifacts.example.com. Falls back to the environment variable ARTIFACT_SHARE_URL",
        required: false,
      },
      access_token: {
        type: "string",
        title: "Access key",
        description:
          "Key with the agent scope from the page /keys of the host. Falls back to the environment variable ARTIFACT_SHARE_TOKEN",
        sensitive: true,
        required: false,
      },
    },
  },
});
