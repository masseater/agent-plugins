# kogane

プロンプトで頼まれたことを、今の pnpm モノレポにあるワークスペースや導入済みの依存で済ませられないかを、エージェントに知らせる Claude Code プラグインである。

プロンプトが届くたびに、`description` の内容が近いワークスペースと、`node_modules` にある直接の依存を探し、次のような一覧をコンテキストに加える。

```text
kogane: these existing workspaces and installed dependencies may already do what this prompt needs. Read their AGENTS.md, README or bundled skills before building something new or saying it does not exist.
- protocol-codegen (workspace, <repository>/tools/protocol-codegen): Generates the C# types of sts2 from Effect Schema types.
- @r_masseater/workers-otel (dependency, <repository>/node_modules/@r_masseater/workers-otel): OpenTelemetry for Cloudflare Workers and their tests: Effect spans in Workers traces, a Vitest plugin that receives and asserts OTLP, Vitest spans sent over OTLP, security headers for sites, and naming checks for Alchemy stacks.
```

プロンプトと `description` は、版を固定した [EmbeddingGemma 2](https://huggingface.co/onnx-community/embeddinggemma-2-ONNX)（q4）を使って手元の CPU でベクトルに変換する。どちらも外部には送らない。

## 入れ方

```sh
claude plugin marketplace add masseater/agent-plugins
claude plugin install kogane@masseater
```

## ライセンス

MIT

## スキル

<!-- skills:generated -->

| 呼び出し                     | 使う場面                                                                                                                                                                                                                                                      | 本体のスキル |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `/kogane:suggest-workspaces` | Use when the kogane Claude Code plugin adds a "kogane:" list of existing workspaces and installed dependencies to a prompt, when installing or troubleshooting that plugin, or when writing the package.json description that kogane matches prompts against. |              |

<!-- /skills:generated -->
