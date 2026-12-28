---
description: 各リポジトリの役割とコードの置き場所を確認するときに読む。
---

# リポジトリの役割と置き場所

公開している masseater のリポジトリについて、何をどこに置くかはこの一覧だけで決める。各リポジトリの `AGENTS.md` にはこの一覧を言い換えず、そのリポジトリ固有の決まりだけを書く。

## 基盤の 4 リポジトリ

| リポジトリ                    | 置くもの                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | 置かないもの（置き先）                                                                                                                                                                                                    |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `masseater.dev`               | 持ち主の基盤と、切り出していないソフトウェア。Cloudflare のアカウントとゾーンのスタック（`infra/cloudflare-account`）、GitHub のリポジトリ設定・資格情報ブローカー・マージキュー（`infra/repositories`）、MCP とホロン、CI と費用の計測・日次の点検（`tools/`）、切り出していない Worker とサイト。持ち主のサービスの CLI やクライアントで、サービスと一緒に変わるもの（Claude Code プラグインを含む。例 `watashi`）。持ち主の issue                                                                                                                                                                                                                                                                                           | ほかのリポジトリが npm で使う道具とライブラリ（ecosystems と、切り出した各リポジトリ）。どのリポジトリでも使う Claude のスキルやフック（agent-plugins）。独立したリポジトリを持つアプリとサイト（切り出し先）             |
| `ecosystems`                  | ほかのリポジトリが npm で使う `@r_masseater/*` のうち、独立したリポジトリを持たない共有ライブラリ。コマンドの起動・子プロセス・手元の保存先（`node-repo`）、`package.json` と pnpm のファイルの読み書き（`pnpm-files`）、手元の常駐サーバー（`local-rpc-server`）、独自形式のファイルを型付きの TypeScript として読み込むしくみ（`content-modules`）、実行環境を選ばない小さな処理（`quinvaro`）、Git から見たリポジトリの読み取り（`repo-kit`）、Workers の OpenTelemetry（`workers-otel`、`workers-tracing`、`web-vitals-flow`）、移行中の React の UI（`react-ui`。全リポジトリが Effect UI へ移ったら消す）、デスクトップアプリの共通部品（`desktop-shell`）など。全リポジトリが呼ぶ composite action と再利用ワークフロー | Cloudflare のリソースとデプロイ（masseater.dev）。Claude のフック、スキル、原則と、AI エージェント向けのライブラリ（agent-plugins）。独立したリポジトリを持つ検査・リンター・アプリ（切り出し先）。masseater.dev への依存 |
| `agent-plugins`               | Claude Code のプラグインのすべて（`plugins/`）。スキル、フック、Mod、エージェント、原則（`mstyle-principles`）、落とし穴（`lessons`）。どのリポジトリ向けでもここに置く。AI エージェント向けの `@r_masseater/*`（`libs/`）。プラグインの定義（`agent-effect-plugins`）とプラグインを書くための便利機能（`agent-effect-plugins-kit`）、スキルと AGENTS.md の Markdown の規則（`agent-md-rules`）、AI が書いた短いファイルから人が読むページや図を作る道具（`agent-visualize`）、TypeScript の一部だけで書く小さな言語の定義（`schema-dsl`）                                                                                                                                                                                     | AI エージェントに限らず使うライブラリ（ecosystems）。1 つのリポジトリ固有の検査（そのリポジトリ）。持ち主のサービスやアカウントに依存する手順（サービスと一緒に masseater.dev）                                           |
| `awesome-effect-ts-libraries` | Effect 4 のモジュールとパッケージを用途別にまとめた一覧（`catalog.json`）、その整合チェック、一覧から描き出す README とプラグイン、Claude が毎週一覧を直すワークフロー。スキルを一覧の隣に置くのは持ち主が選んだ例外である                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | 一覧と関係のない Claude のスキルやフック（agent-plugins）。共有ライブラリ（ecosystems）                                                                                                                                   |

## 切り出したリポジトリ

1 つのアプリ、サービス、ツール、公開先を、masseater.dev や ecosystems から独立させたものである。切り出すのは <skill:mstyle-principles#principle-split-on-facts> の「独立リポジトリへの分割」の事実を満たすときだけで、共有できる部分が残っておらず、実測でモノレポが負担になっていることの両方が要る。どのリポジトリも、共有ライブラリ（ecosystems）と検査（msch）を npm から受け取る。ディレクトリ名と npm の名前は一致させる（`libs/<名前>` が `@r_masseater/<名前>`）。

```text
検査とツールチェーン
├─ msch                    リポジトリ検査。ほかの検査を有効にして、共有の Oxlint プリセットを配る
├─ vpa                     vite.config.ts に commitlint・textlint・fallow・attw・git フック・スキルを入れる土台と、リンターが共有するフレーム
├─ hime5                   TypeScript の定数と型の概念検査
├─ y8                      Markdown のリンター
├─ fu4                     GitHub Actions のリンター
├─ wism                    ファイルの置き場所と依存の構造リンター
├─ h56m                    秘密のスキャナー
├─ oxlint-typed-rules      型情報を読む oxlint ルール（TanStack・React・Drizzle の ESLint ルールを含む）
└─ oxlint-plugin-decision  平易な英語の問いに判断モデルが答える oxlint ルール

基盤とアプリ
├─ plover                  Effect UI のフルスタック基盤（Cloudflare Workers）と、それを使うアプリの共有ライブラリ（cloudflare-site・d1-test・like-pattern・og-card）、Worker のログ読み取り
├─ portfolio               masseater.dev のサイト本体（blog・Slog・プロジェクト一覧）と、同じドメインの Nikogori・Holons
├─ schema-bindings         Effect Schema から Rust と C# の型を生成する
├─ fumx                    .fumx の曲の形式。読み取り、MIDI と Ableton Live Set の変換、言語サーバー、音楽リンター
├─ rpp-kit                 REAPER のプロジェクトファイルを TypeScript で読む
├─ fushi                   曲のコード進行とミックスの癖を調べるデスクトップアプリ
├─ aredoko                 見た目と自然言語でアセットを探す Unity エディタ拡張
├─ mirucord                Discord を読み取り専用で検索する MCP サーバー
├─ sts2                    Slay the Spire 2 の Mod と MCP サーバー
├─ pod-rattle              VST3 と CLAP のシンセ
└─ zenn                    Zenn の記事

サイトと実験
├─ sashi                   欲しいものの代わりに指し示す参考例の棚
├─ labs                    React を使わない小さな実験ページ
├─ mosaic                  動画のサムネイルで描くモザイクアート
├─ decision-bench          日本語の判断モデルの比較
├─ ocr-decide              請求書と領収書の OCR と判断モデルによる読み取り
├─ med-db                  ニコニコのメドレーと合作の曲・動画の DB
├─ seikin-dance            セイキンダンスで表現技術を作り直して見せる図鑑のサイトと、その動画とポーズデータの作成ツール
├─ fallow-wind             ブラウザだけで動く WebGPU の狩猟ゲーム
├─ orvelka                 ブラウザだけで動く WebGPU の 2 対 2 のロボット対戦アクション
├─ garvendo                ブラウザだけで動く、影にも当たり判定がある 1 対 1 の格闘ゲーム
├─ ilvanter                ブラウザだけで動く、石化の潮から持ち帰るものを選ぶターン制の戦術ゲーム
└─ ai-produced             ボカロ P の工程で AI が曲を作れるかの実験

アーカイブ済み（本番とデータは消してあり、書き込まない）
└─ konomi・yohaku・yogoto・yakusu・shirushi・kikite・ai-produced-site
```

切り出したリポジトリに置くのはそのアプリやツールだけである。共有ライブラリは ecosystems、Claude のスキルやフックと AI エージェント向けのライブラリは agent-plugins、ほかのリポジトリにも共通する検査は msch に置く。

## 迷いやすい境目

Claude のスキル、フック、Mod、エージェント、ルールは、特定のリポジトリのためのものでも agent-plugins のプラグインに置き、リポジトリでプラグインを有効にする。リポジトリの `.claude/` に置いてよいのは、プラグインを有効にする `settings.json` だけである。

全リポジトリに共通する原則は `mstyle-principles` に置き、特定のディレクトリに閉じる原則はそのディレクトリの `PRINCIPLE.md` に書く。全リポジトリの原則と異なる決まりを設ける場合も、対象ディレクトリの `PRINCIPLE.md` に書き、`AGENTS.md` には書かない。読ませて守らせる仕組みは agent-plugins のプラグインに置く。

公開ライブラリは、AI エージェント向けのものを agent-plugins の `libs/` に、それ以外を ecosystems に置く。パッケージ境界は次の 3 段階の優先順位で決める（詳細は [`published-packages`](published-packages.md) を参照）。2 つ以上のプラグインで共有するコードのうち、Claude Code、Antigravity、Agent Plugins の仕様に則る部分は `agent-effect-plugins` に置く。会話の履歴、シェルコマンドの読み取り、依存の導入のような便利機能は `agent-effect-plugins-kit` に、それ以外はその処理の領域を持つライブラリに置く。

1. 実行環境と必須 peer 依存の集合で分ける。Node.js・Cloudflare Workers・Tauri・`bin` CLI・リンターのエンジンとプリセットは、パッケージ数が増えても必ず別パッケージに分ける。
2. 凝集度と更新周期で分ける。実行環境と peer 依存が同じでも、目的と更新タイミングが異なれば分ける。一部のサブパス専用の重い依存は `optional: true` の peer 依存と動的 `import()` に分離する。
3. 1 と 2 をともに満たすモジュール群だけを単一パッケージの `exports` サブパスにまとめる。

複数のリポジトリに共通する検査は msch に置く。1 つのリポジトリ固有の検査はそのリポジトリに置いて `verify` から回し、msch には入れない。どちらも Claude のフックには書かない。検査の理由が形式やツールの振る舞いなら、その形式のエンジン（fu4、y8、wism など）に置き、msch はそれを有効にする。

新しいリポジトリの作り方と、設定や公開、アーカイブの管理は [リポジトリを作る](../usecases/create-repo.md) に従う。

公開リポジトリには、非公開リポジトリの名前（リポジトリ ID で指す）、持ち主のメールアドレス、歌や元映像のような他人の著作物を置かない。著作物は、他人の作品を引用するために存在すると自分の `AGENTS.md` に書いたワークスペースだけが例外である。

依存の向きは、masseater.dev と切り出したアプリから ecosystems と切り出したツールへの片方向である。ecosystems とツールのリポジトリは masseater.dev に依存しない。agent-plugins の `libs/` は ecosystems に依存し、ecosystems は agent-plugins に依存しない。masseater.dev のものをそれらから使いたくなったら、ecosystems か使う側のツールへ移す。

## 名前を付ける

製品と概念の名前は <skill:mstyle-principles#principle-naming> に従う。製品の名前を機能に結びつけると、機能が変わったときに名前が嘘になる。
