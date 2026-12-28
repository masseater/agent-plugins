---
description: Claude のクラウドセッション環境の仕様と制約を確認するときに読む。
---

# クラウドのセッション

環境は変わるため、7 日以上前の情報は確かめ直してから使う。

## 環境のセットアップスクリプト

セットアップスクリプトは Vite+、環境変数、otelcol といった固定の内容と、クローンの直後に `vp install` を走らせる git フック（git のテンプレートの `post-checkout`）を入れる。フックが動くのは、`masseater/` のリポジトリで `vite-plus` を使うものだけである。最初から入っているリポジトリはフックより先にクローンされるため、スクリプトの最後に同じフックを 1 回動かす。プラグインはスクリプトで入れず、claude.ai の設定で有効にする（[プラグインの同期](claude-ai.md#プラグインの同期)）。リポジトリ固有の準備は `vp install` の prepare（`msch --prepare`）が受け持ち、`.github/linux-packages.txt` の apt パッケージと `tools`、スキル、git フックを入れる。リポジトリには SessionStart フックもセットアップ用のスクリプトも置かない。プロジェクトを作り直すと消えるため `/mnt/project-files` にはツールを置かず、スクリプトにはコメントを書かない。

- クラウド環境の秘密情報は Claude から設定しない（ドキュメントで禁じられている）。スレッドが古いプラグインのスナップショットで動いているときはスレッドを立て直す。
- 実行結果はコンテナのスナップショットになり、スクリプトを書き換えるまでキャッシュされる。
- スクリプトが失敗で終わるとセッションが始まらず、`|| echo warn` で握りつぶすと失敗に気づけない。失敗したコマンドを `~/.claude/setup-failed.log` に残して正常終了し、SessionStart フックで Claude に知らせる。
- Claude が起動する Bash は `~/.bashrc` と `/etc/profile.d` を読まない。ツールを優先させるには `/opt/node22/bin` より前にある `~/.local/bin` へ symlink を置く。

## verify を回す

verify は Mac に頼らずクラウドで回す。

- `vp`、Node 26、pnpm 12 は環境のセットアップスクリプトが入れ、`~/.local/bin` の symlink で優先させる。`vp` が無いか `node --version` が 22 なら、セッションの中で入れ直さずにセットアップスクリプトを直す。システムの Node 22 と pnpm 10 では lockfile が書き換わる。
- `/opt/node22/bin/vp` は同梱の oxlint binding を読み、lint が `Unknown plugin: 'effecttsgo'` で落ちる。リポジトリの `node_modules/.bin/vp` を使う。
- コンテナは 4 コア、メモリ約 14 GB（cgroup）、書き込み可能ディスク約 40 GB である。`vp check --deny-warnings` が 13 GB を超えると、コードの不備でなくても「lint failed, Error running tsgolint … SIGKILL」で落ちる。`GOMEMLIMIT=4GiB` を付けて `vp run --concurrency-limit 1 verify` で回す。oxlint の JS プラグインが 134 で落ちるときは `NODE_OPTIONS=--max-old-space-size=6144` を足す。
- Rust の成果物は 12〜19 GB に膨らみ `No space left on device` で終わり、`vp` はタスクに `CARGO_*` を渡さない。リポジトリではなくコンテナの `~/.cargo/config.toml` に次を書くと `target/debug` が約 3 GB に収まる。空きが足りなければ `target/debug/incremental`、重複したテストバイナリ、`target/release`、`~/.cache/pnpm` を消す。

```toml
[build]
incremental = false
[profile.dev]
debug = 0
[profile.test]
debug = 0
```

- 自動モードの分類器は `curl | bash`、weaver の実行、`--no-verify` つきの push、`minimumReleaseAge` を緩める操作を弾く。公開から 1 日未満のパッケージで `vp install` が止まったら、期限が過ぎるまで待つ。
- main の commitlint は 1 行 100 文字を超えると落ちるため、squash のコミットメッセージは 1 行 100 文字以内にする。統合で履歴を持ち込んだ PR は squash ではなく merge でマージする。
- コミットメッセージの検査は `origin/main..HEAD` を対象にする。浅い clone では過去の squash コミットまで検査して落ちるので、push の前に `git fetch origin main` を実行する。

### `github:` 依存を足さない

外向きプロキシは `codeload.github.com` に 403 を返し、pnpm は `github:owner/repo#sha` をその tarball で解決するため、1 つでもあると `vp install` と全フックが壊れる。プロキシの制限を回避しようとせず、再試行もしない。公開リポジトリの匿名の `git clone` は通る。

### agent-plugins

- typst（`agent-visualize` の図）はプロキシの CA を見ない。描画テストは `TYPST_CERT=/root/.ccr/ca-bundle.crt vp test run <ファイル>` で通す。または次のコマンドで先にパッケージを置く。

  ```sh
  curl https://packages.typst.org/preview/<名前>-<バージョン>.tar.gz | tar -xz -C ~/.cache/typst/packages/preview/<名前>/<バージョン>
  ```

## 外からセッションを動かす

観測した挙動と制限である。

- `claude --cloud "<依頼>"` でセッションを起動できる（OAuth が要る）。`claude -p "<メッセージ>" --cloud <id>` は既存のセッションにメッセージを送って終了する。個人アカウントでは対話接続はできない。
- routine は `POST https://api.anthropic.com/v1/claude_code/routines/{trigger}/fire` で発火する。呼べるのは routine ごとに 1 時間 30 回までで、毎回新しいセッションが立つ。本文 `{"text"}` は 65,536 文字まで、トークンは routine の画面でしか作れない。Agent SDK はクラウドのセッションに触れない。
- セッションを読む公開 API は無いが、クラウドセッション内の `claude-code-remote` MCP でほかのセッションを一覧して読める。
- プロジェクトのスレッドで作った routine はそのプロジェクトに属し、発火のたびに新しいスレッドとして動く。この routine を公開の fire API で発火すると、本文なしか `{}` なら起動する。空でない `text` を付けると `403 this project is paused` で弾かれる。これは masseater.dev の slog「start-project-task-from-outside」で実測し、[anthropics/claude-code#102874](https://github.com/anthropics/claude-code/issues/102874) にも報告がある。`text` が通ったプロジェクトの報告もあり、条件は分かっていない。このため、外部 API から指示文つきでプロジェクトのスレッドを立てる手段には頼らない。外部から依頼を渡すときは holon の `send_to_claude` でキューに積み、常設の受付スレッドに取り出させる（<skill:mstyle#project-operations> の `take-external-requests`）。
