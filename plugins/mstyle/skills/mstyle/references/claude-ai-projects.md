---
description: Claude Projects のコーディネーターやスレッドで動くフック、プラグイン、定期タスク、プロジェクト間の送信を作るとき、その挙動を確かめるときに読む。
---

# Claude Projects の挙動

公式ドキュメントにない挙動が多く、変わりやすい。設計の前提にする項目は、作る前に実物で確かめ直す。

「実測」は実験用のプロジェクトで確かめたことで、Claude Code の版はスレッドが 2.1.358、コーディネーターが 2.1.359-ccs である。使った設計は [masseater.dev #2570](https://github.com/masseater/masseater.dev/issues/2570) にある。「公式」は [Projects のドキュメント](https://code.claude.com/docs/en/projects) に書かれていることを指す。

## フックが動く順番と読めるもの

すべて実測である。

| 場面                             | 動くフックと読めるもの                                                                                                                                                                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 新しいスレッド                   | SessionStart、UserPromptSubmit、Stop の順に動く。SessionStart ではトランスクリプトが 0 行で、プロジェクトの ID も名前も指示も読めない。最初の UserPromptSubmit では、`prompt` に ID があり、トランスクリプトに ID、名前、説明、指示の全文がある |
| 間が空いて起きたコーディネーター | SessionStart（`resume`）と UserPromptSubmit がほぼ同時に動き、順番は入れ替わる                                                                                                                                                                  |
| 続けて起きたコーディネーター     | UserPromptSubmit だけが動く                                                                                                                                                                                                                     |
| compact の直後                   | 最新の指示が会話に入る。SessionStart（`compact`）の時点ではまだ入っていない                                                                                                                                                                     |

- プロジェクトを見分ける ID（`chan_` で始まる）は、UserPromptSubmit の `prompt` から読む。環境変数にもほかのフックの入力にもない。
- ほかの Claude からの伝言で動いた UserPromptSubmit の `prompt` には、プロジェクトの ID もスレッドの ID もない。
- スレッドの環境変数には、アカウントを見分ける `CLAUDE_CODE_ACCOUNT_UUID` がある。
- コーディネーターのフックからは、トランスクリプトのファイルが見えない（[フックのハーネス](hook-harness.md)）。
- `/mnt/project-files` はコーディネーターとスレッドのどちらの SessionStart フックからも読み書きできる。置いた画像には来歴の情報が足されて約 6 KB 増え、ハッシュが手元のファイルと変わる。
- コーディネーターとスレッドのどちらの環境変数にも `CLAUDE_CODE_PROJECTS_SESSION=1` がある。`CLAUDE_CODE_TERMINAL_MCP_TOOLS` に `mcp__hearthbot__start_thread` があれば、コーディネーターである。
- PATH の先頭にある Node.js は、[セットアップスクリプト](cloud-session.md)が Node 26 を入れた環境では 26、入れていない環境では 22 である。
- プロジェクトの作成で動くフックは、公式のフック一覧にない。
- スレッドの PostToolUse には、`memory_read`、`memory_str_replace`、`read_thread` の入力と返り値が切られずに届く。
- スレッドの resolve は、Claude が `set_thread_resolved` を呼んだときだけ、そのツールの PostToolUse で受け取れる。resolve 専用のフックは公式の一覧にない。
- サブエージェントの記録は、スレッドのトランスクリプトと同じ場所の `<session_id>/subagents/agent-<id>.jsonl` に入る。長い返り値は冒頭だけが入り、全文は `Full output saved to:` に続くパスのファイルにある。スレッドの Stop のフックからどちらも読める。
- `model: haiku` のサブエージェントからも `mcp__hearthbot__read_thread` を呼べる。スレッドの最初のメッセージの ID は、スレッドの ID と同じである。
- `memory_read` と `memory_write` が返す版は、本文の SHA-256 の先頭 12 桁である。書き換えの前後の版から、記録の順番と中身が正しいかを計算で確かめられる。
- スレッドの Stop のフックから、付いているリポジトリへ `git push --dry-run` が通る。Stop の入力に `last_assistant_message` は無かった。持ち主への返事は `post_message` の PostToolUse から取る。
- 利用上限の 429 を返す偽のサーバーに手元の Claude Code をつなぐと、StopFailure が動く。`error` はどの上限でも `rate_limit` である。
- 上限の種類と枠の戻る時刻は `last_assistant_message` に入る。例は「You've hit your weekly limit · resets 1:45pm (UTC)」で、5 時間の上限なら「5-hour limit」になる。
- 入力を開いたままの `--input-format stream-json` なら、StopFailure の 20 秒のフックも HTTP の送信も終わりまで動く。1 回で終わる `claude -p` は、フックを待たずに終わる。

## 名前や説明、指示を変えたとき

- 実測: 持ち主が画面で変えると、コーディネーターが `settings-changed` で起き、UserPromptSubmit が動く。名前と説明は新しい値の全文が入り、指示は途中で切れて「re-read with get_project_settings」と付く。変更前の値は入らない。
- 実測: コーディネーターが `update_project_settings` で変えたときは、`settings-changed` は来ない。気づくには、このツールの PostToolUse フックを使う。
- 実測: 動いているスレッドには届かない。次に立つスレッドには最初から入る。
- ツールの説明: `update_project_settings` は自分のプロジェクトの指示欄だけを全文置き換えで書き、名前と説明は書けない。指示は持ち主が頼んだときだけ変えると定めている。フックの文は、持ち主の依頼にならない。

## `mcp_tool` 型のフック

モデルを使わずに MCP のツールを呼べる。断りのない項目は実測である。

- 公式: 起動時と再開時の SessionStart では、MCP サーバーの準備が済んでいないので飛ばされる。`/clear` と compact の後の SessionStart では動く（[フックのドキュメント](https://code.claude.com/docs/en/hooks)）。
- スレッドの UserPromptSubmit と PostToolUse から、`hearthbot` の `list_threads` を呼べた。結果は UserPromptSubmit では会話に入り、PostToolUse では入らない。
- スレッドから、持ち主のカスタムコネクターの読み取りツールを呼べた。コーディネーターからは試していない。
- `memory_write` は「not available to a hook in this session」で拒否される。
- スレッドの PostToolUse から、`memory` の `memory_list` と `memory_read` を呼べた。`input` の `path` に `${tool_input.path}` と書くと、書いた直後のファイルを読み直せる。全文はトランスクリプトに残り、会話には入らない。
- `get_project_settings` と `list_projects` は、スレッドから呼ぶと「only the project's channel session can call this tool」で拒否される。
- フックの `input` に `${tool_response}` と書くと、直前の結果の全文が入る。確かめたのは手元の `claude -p` だけである。

## コーディネーターのツール

- 実測: `list_projects` には自分のプロジェクトとアーカイブ済みのプロジェクトが出ない。`resolve_project_session` を引数なしで呼ぶと、`list_projects` に出ないプロジェクトも返ることがある。
- 実測: `get_project_settings` は自分の ID を渡しても名前、説明、指示の全文を返す。アーカイブ済みなら「that project is paused」を返す。版と更新時刻は返さない。
- 実測: プロジェクトを作るツールは、コーディネーターとスレッドのどちらにもない。
- 実測: Bash から外へ `curl` を送れるかは、クラウド環境のネットワーク設定で変わる。`example.com` と `workers.dev` への送信は、実験用のプロジェクトでは 403 で止まり、別のプロジェクトのスレッドでは通った。

- 実測: コーディネーターの Bash から、付いていないリポジトリへの push は 403 で断られる。公開リポジトリの読み取りは通る。`add_repo` ツールは無く、`update_project_settings` の `add_repo` で持ち主に足してもらう。スレッドには `list_repos` と `add_repo` があり、`save_to_project: true` を渡すとプロジェクトにも付く。

## プロジェクト間の送信

- 公式: 初めて送る相手には、持ち主の許可が要る。「Always allow」を選ぶと、以後はその 2 つのプロジェクトが互いに送れる。一時停止中のプロジェクトは、メッセージ、新しいスレッド、定期タスクを受け付けない。
- 許可のカードの出し方は <skill:mstyle#project-operations> の「別のプロジェクトへ送る」に従う。
- 実測: コーディネーターの `session_id` は、持ち主が何もしなくても入れ替わる。最後の動作から約 10 分後に起きたとき、古いセッションがアーカイブされて新しい ID になっていた。約 11 分空いても替わらなかった回があり、替わる条件は分かっていない。公開 issue の [#120742](https://github.com/anthropics/claude-code/issues/120742) と [#100714](https://github.com/anthropics/claude-code/issues/100714) でも、同じ現象が報告されている。
- 拒否文: 「only within ten minutes of a message that they sent you from their app」で拒否されることがある。この時間の条件は、公式のドキュメントと公開 issue では見つからなかった。一方で、持ち主の最後の発言から約 40 分後に別のプロジェクトへ届いた例もある。
- 推測: 10 分の条件で拒否されるのは、入れ替わる前の `session_id` を渡したときである。拒否された直後に持ち主が発言してから同じ ID で送ると、宛先の情報が古いという別の文で拒否され、取り直した ID では届いた。
- 実測: Claude Duet への送信は「limited to the user's trusted devices」で拒否された。原因は分かっていない。

## 待機中のセッションを起こす

- 公式: 定期タスク、見張っている PR の CI の失敗とレビューのコメント、利用上限の解除で起きる。
- 実測: 待機中のスレッドは、背景で動かしたコマンドが終わると起きる。外からの通知を待つコマンドを背景で動かし、約 25 分後に通知で終わらせると、5 秒以内に起きた。背景のコマンドは最長 2 時間で止まる。
- 外の API から定期タスクを起こす条件は [クラウドのセッション](cloud-session.md#外からセッションを動かす) に書く。

## 確かめていないこと

- コーディネーターのフックから、カスタムコネクターのツールを呼べるか。
- リポジトリをプロジェクトに付けた後、動いているコーディネーターから push できるか。
- 本物の利用上限で止まったクラウドのスレッドで、StopFailure のフックが終わりまで動くか。
- 指示欄に書いた許可を、auto mode の自動判定が持ち主の許可として扱うか。[公式の説明](https://code.claude.com/docs/en/auto-mode-config) では、`CLAUDE.md` に書いた許可も数えられないことがある。
- Claude Duet でプラグインのフックが動くか。公式のヘルプ「Get started with Claude Duet」には、プラグインに対応するとだけ書かれている。
- 持ち主の最後の発言から 10 分を過ぎた状態で、取り直した `session_id` なら必ず届くか。
- プロジェクトを削除したときの `get_project_settings` の返り値。
