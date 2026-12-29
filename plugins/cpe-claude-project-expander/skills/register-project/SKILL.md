---
name: register-project
description: 今の Claude プロジェクトを保存先の private リポジトリに登録する。フックが「まだ保存されていない」と知らせたとき、プロジェクトの保存を頼まれたときに使う。
---

# register-project

今のプロジェクトを保存先に結び付ける。プロジェクトごとに 1 回、保存先のリポジトリを足す許可を持ち主に求める。登録した後は、スレッドのターンが終わるたびにフックが保存するため、Claude がすることは無い。

- `/mnt/project-files/.cpe-claude-project-expander/home.json` が既にあれば、登録は済んでいる。書き換えない。
- 同じフォルダの `storage` に保存先の名前がある。持ち主が決めた名前を `cpe-storage` プラグインが書いたものなので、新しい保存先を作らず、ほかのリポジトリも使わない。`storage` が無いときだけ、<skill:cpe-claude-project-expander#prepare-storage> を先にする。
- 依頼が別のプロジェクトの続きなら、登録せずに <skill:cpe-claude-project-expander#continue-project> を使う。登録すると別の仕事として残る。

## コーディネーター: 許可が要ることを伝え、スレッドに頼む

1. 許可のカードが出る前に、持ち主へ次の文を送る。`<名前>` は `storage` の中身に置き換える。

   ```text
   このプロジェクトのメモリ、ファイル、会話を残すため、保存先の private リポジトリ <名前> をこのプロジェクトに足す。スレッドに許可のカードが出たら押してほしい。プロジェクトごとに 1 回だけで済む。
   ```

2. `get_project_settings` を呼ぶ。スレッドには無いツールで、返り値はフックが残す。
3. 次の節をスレッドに頼む。リポジトリを足すツールは、コーディネーターには無い。依頼のために立てるスレッドがあれば、同じスレッドへ一緒に渡す。

## スレッド: 保存先を足して登録する

`add_repo` は許可が出るまで返らない。ほかの依頼も受けているなら、その作業を先に済ませる。

1. `add_repo` に、`storage` にある名前と `access: push`、`save_to_project: true` を渡す。このスレッドと、以後に始まるスレッドが push できるようになる。返事が clone や `register_repo_root` を求めても、登録には要らない。
2. 登録する。`--self` には自分に届いたメッセージの `<project id="…">` の値（`chan_…`）を渡す。

   ```bash
   export CLAUDE_PLUGIN_ROOT="${CLAUDE_PLUGIN_ROOT}" CLAUDE_PLUGIN_DATA="${CLAUDE_PLUGIN_DATA}"
   sh "$CLAUDE_PLUGIN_ROOT/hooks/install-deps.sh"
   node "$CLAUDE_PLUGIN_ROOT/skills/continue-project/scripts/projects.ts" register --self <今のプロジェクト>
   ```

   `install-deps.sh` が `npm.flatt.tech` へつながらず失敗したら、`update_environment` で許可するホストに足す提案を出す。ツールが無ければ、[README](../../README.md) の「アカウントごとに設定する」の手順 3 を持ち主に頼む。

3. 登録より前からあるものを読む。フックが返り値を残すので、書き写したり、まとめたりしない。長い結果は冒頭だけが返り、全体はファイルに置かれるが、フックは全体を残すので、ファイルを開いて読み直さない。
   - `memory_list` で出た全ファイルの `memory_read`
   - `list_threads`
   - `limit: 100` の `read_project_chat`
   - 終わっていないスレッドごとに `limit: 100` の `read_thread`

   `has_more` が `true` なら、`cursor` を渡して続きも読む。どちらも結果の末尾にあるので、ファイルに置かれたときは `tail -c 300 <ファイル>` で見る。

終わったスレッドの会話は、持ち主が頼んだときだけ同じように読む。読まなかったスレッドの、登録より前の会話は残らない。

このスレッドのターンが終わってから保存が始まる。このターンでは、保存先にブランチ `project/<プロジェクト ID>` が無くても正しい。確かめるよう頼まれたときだけ、次のターンで `git ls-remote https://github.com/<名前> 'refs/heads/project/*'` を実行する。登録できたことは持ち主に報告しない。

## 登録より前から動いているスレッド

どちらも対応は要らない。

保存先を足す前に始まったスレッドは push できない。記録は共有フォルダにたまり、足した後に始まったスレッドのターンの終わりにまとめて入る。

プラグインを入れる前から動いているスレッドには、動き続けている間はフックが無く、そのターンは残らない。いったん止まって次に起きたターンの終わりに、最初からの会話とツールコールが全部入る。起きないまま終わると、手順 3 で読んだ会話だけが残る。
