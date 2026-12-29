---
name: register-project
description: 今の Claude プロジェクトを保存先の private リポジトリに登録する。フックが「まだ保存されていない」と知らせたとき、プロジェクトの保存を頼まれたときに使う。
---

# register-project

今のプロジェクトを保存先に結び付ける。登録した後は、スレッドのターンが終わるたびにフックが保存するため、Claude がすることは無い。

最初に `/mnt/project-files/.cpe-claude-project-expander/storage` があるか確かめる。無ければ保存先が決まっていないので、<skill:cpe-claude-project-expander#prepare-storage> を先にする。

登録は依頼を待たせない。カードの返事を待つ間も、依頼の作業を進める。

- `/mnt/project-files/.cpe-claude-project-expander/home.json` が既にあれば、登録は済んでいる。書き換えない。
- 依頼が別のプロジェクトの続きなら、登録せずに <skill:cpe-claude-project-expander#continue-project> を使う。登録すると別の仕事として残る。

## コーディネーター: 今あるものを見せ、スレッドに頼む

1. 次を呼ぶ。返り値はフックが残すので、書き写したり、まとめたりしない。
   - `get_project_settings`
   - `memory_list` で出た全ファイルの `memory_read`
   - `list_threads`
   - `read_project_chat`
2. 次の節をスレッドに頼む。リポジトリを付けるツールは、コーディネーターには無い。依頼のために立てるスレッドがあれば、同じスレッドへ一緒に渡す。
3. 終わっていないスレッドの登録前のログも要るときは、`read_thread` を `full_bodies: true` で呼ぶ。

## スレッド: 保存先を付ける

保存先の名前は `/mnt/project-files/.cpe-claude-project-expander/storage` にある。持ち主が決めた名前を `cpe-storage` プラグインが書いたものなので、ほかのリポジトリを使わない。

1. `add_repo` に、その名前と `access: push`、`save_to_project: true` を渡す。このスレッドと、以後に始まるスレッドが push できるようになる。
2. 登録する。`--self` には自分に届いたメッセージの `<project id="…">` の値（`chan_…`）を渡す。

   ```bash
   export CLAUDE_PLUGIN_ROOT="${CLAUDE_PLUGIN_ROOT}" CLAUDE_PLUGIN_DATA="${CLAUDE_PLUGIN_DATA}"
   sh "$CLAUDE_PLUGIN_ROOT/hooks/install-deps.sh"
   node "$CLAUDE_PLUGIN_ROOT/skills/continue-project/scripts/projects.ts" register --self <今のプロジェクト>
   ```

このスレッドのターンが終わると、ここまでの全部が保存先のブランチ `project/<プロジェクト ID>` へ入る。持ち主への報告はしない。

`install-deps.sh` が `npm.flatt.tech` へつながらず失敗したら、`update_environment` で許可するホストに足す提案を出す。ツールが無ければ、[README](../../README.md) の「アカウントごとに設定する」の手順 3 を持ち主に頼む。
