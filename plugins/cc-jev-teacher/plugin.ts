import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import {
  codeReview,
  configRelax,
  documentReview,
  scriptEdit,
  scriptReview,
  searchBeforeBuild,
  stopReportCheck,
  stopSessionCheck,
} from "./hooks/index.ts";

/** @hime5 cc-jev-teacher.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 cc-jev-teacher.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  hooks: [
    scriptEdit,
    searchBeforeBuild,
    configRelax,
    documentReview,
    scriptReview,
    codeReview,
    stopReportCheck,
    stopSessionCheck,
  ],
  manifest: {
    author: {
      name: "masseater",
      url: "https://github.com/masseater",
    },
    repository: "https://github.com/masseater/agent-plugins",
    license: "MIT",
    keywords: ["hooks", "stop-hook", "guardrails", "jev", "cloudflare"],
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
        default: "default",
        required: false,
      },
    },
  },
});
