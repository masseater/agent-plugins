---
name: continue-project
description: 保存先の private リポジトリから、別のアカウントや前のプロジェクトの仕事を今の Claude プロジェクトで続ける。「〇〇の続き」と頼まれたとき、移った仕事を元のプロジェクトへ戻すときに使う。
---

# continue-project

別のプロジェクトで止まった仕事を、メモリ、ファイル、終わっていないスレッドごと、今のプロジェクトへ戻す。戻した時点で元のプロジェクトは止まり、枠が戻って再開しても進まない。

## コーディネーター: 戻すスレッドを立てる

スレッドを 1 本立て、次の節を、持ち主の言葉とあわせて頼む。リポジトリを付けるツールは、コーディネーターには無い。

## スレッド: 仕事を戻す

1. `/mnt/project-files/.cpe-claude-project-expander/storage` にある名前を、`access: push`、`save_to_project: true` とあわせて `add_repo` に渡す。許可のカードが出るので、保存先をこのプロジェクトに足すためだと先に 1 行で伝える。ファイルが無ければ <skill:cpe-claude-project-expander#prepare-storage> で保存先を決める。
2. 一覧から仕事を選ぶ。1 つに決まらないときだけ持ち主に聞く。

   ```bash
   export CLAUDE_PLUGIN_ROOT="${CLAUDE_PLUGIN_ROOT}" CLAUDE_PLUGIN_DATA="${CLAUDE_PLUGIN_DATA}"
   sh "$CLAUDE_PLUGIN_ROOT/hooks/install-deps.sh"
   node "${CLAUDE_SKILL_DIR}/scripts/projects.ts" list
   ```

3. 仕事を引き受ける。`--project` には一覧の ID を、`--self` には、自分に届いたメッセージの `<project id="…">` の値を渡す。

   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/projects.ts" continue --project <プロジェクト ID> --self <今のプロジェクト>
   ```

   `files/` は `/mnt/project-files/` に戻っている。同じ名前で中身が違ったファイルは `/mnt/project-files/.cpe-claude-project-expander/replaced/` に残る。そのほかは、出力の `folder` に入っている。

4. 出力の `memory` にあるファイルを 1 つずつ読み、`memory` より後ろ（`/channel_private/…`）をパスにして `memory_write` で書く。既にあると断られたら、返ってきた版を渡して書き直す。元の持ち主の言葉や決定を要約しない。
5. `message_coordinator` で、出力の `folder`、`unfinished`、`skipped` をそのまま渡す。

## コーディネーター: 続きを始める

1. `folder` の `settings.md` に指示欄があれば、今の指示欄に足す文をカードで見せ、持ち主が選んだら `update_project_settings` で書く。
2. `unfinished` のうち、持ち主が続けたいものごとにスレッドを立て、`files` のパスを渡して、`log.md` を読んで止まった所から続けるよう頼む。`changes/` に差分があれば、名前のリポジトリに `git apply` で当てる。指定が無ければ全部を立てる。
3. 戻したことと、`skipped` にある写していない大きいファイルを持ち主に伝える。
