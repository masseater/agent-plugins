---
name: join-project
description: 保存先の private リポジトリにある仕事に今の Claude プロジェクトをつなぎ、別のアカウントのプロジェクトと双方向に同期する。「〇〇の続き」「〇〇とつないで」と頼まれたとき、同じ仕事のプロジェクトが保存先に別の ID であるときに使う。
---

# join-project

同じ仕事を 2 つのアカウントで進めると、メモリ、ファイル、指示欄、会話がアカウントごとに分かれ、片方で済んだことをもう片方がやり直す。

今のプロジェクトを保存先の同じ記録につなぎ、どちらの側も読み書きできるようにする。つないでも元のプロジェクトは止まらない。片方で進めた分は、もう片方のスレッドが次に動いたときに届く。

## コーディネーター: スレッドに頼む

1. `get_project_settings` と `list_projects` を 1 回ずつ呼ぶ。スレッドには無いツールで、返り値はフックが残す。
2. 次の節をスレッドに頼む。リポジトリを足すツールは、コーディネーターには無い。

## スレッド: 保存先につなぐ

1. `/mnt/project-files/.cpe-claude-project-expander/storage` にある名前を、`access: push`、`save_to_project: true` とあわせて `add_repo` に渡す。許可のカードが出るので、保存先をこのプロジェクトに足すためだと先に 1 行で伝える。ファイルが無ければ <skill:cpe-claude-project-expander#prepare-storage> で保存先を決める。
2. 一覧から同じ仕事の ID を選ぶ。1 つに決まらないときだけ持ち主に聞く。

   ```bash
   export CLAUDE_PLUGIN_ROOT="${CLAUDE_PLUGIN_ROOT}" CLAUDE_PLUGIN_DATA="${CLAUDE_PLUGIN_DATA}"
   sh "$CLAUDE_PLUGIN_ROOT/hooks/install-deps.sh"
   node "${CLAUDE_SKILL_DIR}/scripts/projects.ts" list
   ```

3. つなぐ。`--project` にはブランチ名の `project/` より後ろを、`--self` には自分に届いたメッセージの `<project id="…">` の値を渡す。今のプロジェクトが別の記録として登録済みでも同じコマンドを使う。スレッドの記録は、つないだ先に移る。

   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/projects.ts" join --project <プロジェクト ID> --self <今のプロジェクト>
   ```

4. 今のプロジェクトに前からあるメモリと会話を、<skill:cpe-claude-project-expander#register-project> の「スレッド: 保存先を足して登録する」の手順 3 と同じ文でサブエージェントに読ませる。登録済みだったプロジェクトでは要らない。
5. このターンを終える。次のターンの始めに、取り込むメモリと、両方で変わったファイルをフックが伝えるので、そのとおりに合わせる。指示欄はコーディネーターに伝わる。

つないだことは、`name` を添えて 1 行で伝える。

## 止まっているスレッドを続ける

同じスレッドを両側で進めると、同じ作業が 2 回行われる。続けるのは、持ち主が頼んだものと、元のアカウントが利用上限などで止まっているものだけにする。

1. `/mnt/project-files/.cpe-claude-project-expander/others/README.md` で、続けるスレッドの ID と会話の場所を見る。
2. 続けるスレッドを決めたら、作業の前に残す。`--by` には続ける側のスレッドの ID を渡す。元のスレッドは、次に動いたときに続きの会話を読み、済んでいないことだけを進める。

   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/projects.ts" take --thread <元のスレッド> --by <続けるスレッド>
   ```

3. `log.md` を読み、止まった所から続ける。隣の `changes/` に差分があれば、名前のリポジトリに `git apply` で当てる。

## アーカイブしたプロジェクトを記録する

続いているかどうかは、コーディネーターが `list_projects` を呼んだときに、その返り値からフックが見分けて一覧に残す。今の一覧に出ないアカウントのプロジェクトを、持ち主がアーカイブしたと言ったときだけ自分で残す。

```bash
node "${CLAUDE_SKILL_DIR}/scripts/projects.ts" archived --project <プロジェクト ID>
```
