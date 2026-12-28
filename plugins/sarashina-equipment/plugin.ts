import { definePlugin } from "@r_masseater/agent-effect-plugins";
import { dependencyInstall } from "@r_masseater/agent-effect-plugins-kit/dependency-install";

import {
  guardPublish,
  indexWarmup,
  promptContext,
  recordToolInput,
  rerankSearch,
  sessionStart,
  translateDisplay,
  translateToolInput,
} from "./hooks/index.ts";

/** @hime5 sarashina-equipment.plugin.install */
const install = await dependencyInstall(import.meta.url);

/** @hime5 sarashina-equipment.plugin.plugin */
export const plugin = definePlugin({
  entry: import.meta.url,
  ...install,
  hooks: [
    sessionStart,
    indexWarmup,
    promptContext,
    translateDisplay,
    translateToolInput,
    recordToolInput,
    rerankSearch,
    guardPublish,
  ],
  manifest: {
    author: { name: "masseater", url: "https://github.com/masseater" },
    homepage: "https://github.com/masseater/agent-plugins#sarashina-equipment",
    repository: "https://github.com/masseater/agent-plugins",
    license: "AGPL-3.0-only",
    userConfig: {
      sarashina_api_key: {
        type: "string",
        title: "Sarashina API key",
        description:
          "https://sarashina.ai の API Keys 画面で発行した Secret Key（管理用の Tracking ID ではない）。未設定時は環境変数 SARASHINA_API_KEY を参照する",
        sensitive: true,
        required: true,
      },
      enable_display_translate: {
        type: "boolean",
        title: "日本語表示モードを既定で有効にする",
        description: "有効にするとセッション開始時から英語出力＋Sarashina 翻訳表示を行う",
        default: false,
      },
      translate_style: {
        type: "string",
        title: "翻訳の文体",
        description: "英日翻訳時の style パラメータ（auto / plain / polite）",
        options: ["auto", "plain", "polite"],
        default: "plain",
      },
      enable_context_inject: {
        type: "boolean",
        title: "プロンプト時の関連コード自動注入",
        description:
          "SessionStart でバックグラウンド索引を構築し、UserPromptSubmit で関連ワークスペースと依存を注入する",
        default: true,
      },
      enable_search_rerank: {
        type: "boolean",
        title: "検索結果の自動リランキング",
        description: "Grep / Glob / WebSearch の出力を sarashina3-rerank で並べ替えて補足する",
        default: true,
      },
      enable_publish_guard: {
        type: "boolean",
        title: "公開前コンテンツの安全性チェック",
        description:
          "PR・Issue・リリース作成や外部投稿の直前に sarashina3-guard で有害・誤情報を検査する",
        default: true,
      },
    },
    mcpServers: {
      sarashina: {
        command: "sh",
        args: [`\${CLAUDE_PLUGIN_ROOT}/hooks/install-deps.sh`, "../mcp/server.ts"],
        env: {
          CLAUDE_PLUGIN_OPTION_SARASHINA_API_KEY: `\${user_config.sarashina_api_key}`,
          CLAUDE_PLUGIN_OPTION_ENABLE_DISPLAY_TRANSLATE: `\${user_config.enable_display_translate}`,
          CLAUDE_PLUGIN_OPTION_TRANSLATE_STYLE: `\${user_config.translate_style}`,
          CLAUDE_PLUGIN_OPTION_ENABLE_CONTEXT_INJECT: `\${user_config.enable_context_inject}`,
          CLAUDE_PLUGIN_OPTION_ENABLE_SEARCH_RERANK: `\${user_config.enable_search_rerank}`,
          CLAUDE_PLUGIN_OPTION_ENABLE_PUBLISH_GUARD: `\${user_config.enable_publish_guard}`,
          CLAUDE_PROJECT_DIR: `\${CLAUDE_PROJECT_DIR}`,
        },
      },
    },
  },
});
