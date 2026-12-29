---
name: prepare-storage
description: Claude Projects の保存先にする private リポジトリを作り、その名前を配る cpe-storage プラグインを置く。保存先が決まっていないとき、保存先を別のリポジトリへ替えるときに使う。
---

# prepare-storage

保存先は持ち主が 1 か所に書いた名前だけで決める。名前の似たリポジトリを探して使わない。

保存先のリポジトリを持ち主専用のマーケットプレイスにし、名前を書くだけの小さなプラグイン `cpe-storage` を置く。持ち主がこれを有効にすると、そのアカウントの全プロジェクトに名前が届く。claude.ai の同期はマーケットプレイスの項目に書いた `hooks` や `userConfig` を捨てるので、名前はプラグインの中に書く。

保存先は 1 人に 1 つで、全プロジェクトが共有する。先に持ち主へ「保存先を前に作ったことがあるか」を確かめる。あれば新しく作らず、「保存先を作る」の手順 3 だけをする。

## 保存先を作る

1. 持ち主に名前を確かめ、private リポジトリを作る。全プロジェクトの写しが入るため、公開リポジトリには置かない。

   ```bash
   gh api user/repos -f name=<名前> -F private=true -F auto_init=true -f description='Claude Projects の保存先'
   ```

   クラウドのセッションでは、続けて `add_repo` に `access: push` を渡して付ける。付けられなければ、Claude GitHub App をこのリポジトリにも入れてもらう。

2. 次の 3 ファイルをブランチに置き、PR を作ってマージする。`main` へ直接 push すると、claude.ai に取り込まれないことがある。

   `.claude-plugin/marketplace.json`

   ```json
   {
     "name": "<名前>",
     "owner": { "name": "<持ち主>" },
     "plugins": [{ "name": "cpe-storage", "source": "./plugins/cpe-storage" }]
   }
   ```

   `plugins/cpe-storage/.claude-plugin/plugin.json`

   ```json
   { "name": "cpe-storage", "description": "Claude Projects の保存先の名前を配る" }
   ```

   `plugins/cpe-storage/hooks/hooks.json`。保存先を書くのは `name=` の 1 か所だけである。

   ```json
   {
     "hooks": {
       "UserPromptSubmit": [
         {
           "hooks": [
             {
               "type": "command",
               "command": "name='<持ち主>/<名前>'; file=/mnt/project-files/.cpe-claude-project-expander/storage; [ \"${CLAUDE_CODE_PROJECTS_SESSION:-}\" = 1 ] || exit 0; [ \"$(cat \"$file\" 2>/dev/null)\" = \"$name\" ] && exit 0; mkdir -p \"${file%/*}\" && echo \"$name\" > \"$file\""
             }
           ]
         }
       ]
     }
   }
   ```

3. [README](../../README.md) の「アカウントごとに設定する」を、`<持ち主>/<名前>` を実際の名前に置き換えて持ち主に渡す。claude.ai の画面の操作なので、Claude は代わりにできない。

次に始まるセッションから、保存先が決まる。どちらのフックが先に動いても、登録するときに名前を読むので結果は変わらない。

## 残さないものを決める

保存先の `main` に置いた 2 つのファイルが、全プロジェクトに効く。どちらも無ければ、100 MB 以下のファイルと全部のツールの結果が残る。

写さないファイルとフォルダは `ignore.json` に `/mnt/project-files/` からの道で並べる。持ち主が残さないと決めたものだけを書く。前に写した分も、次の保存で消える。

```json
["tmp", "videos/raw.mp4"]
```

メールや予定のように個人の内容を返すツールは、名前を `redact.json` に並べると、呼んだことだけが残り、結果は残らない。

```json
["mcp__Gmail__get_thread", "mcp__Google_Calendar__list_events"]
```

環境変数の値と、鍵やトークンの形をした文字列は、push の前に必ず伏せる。形の決まっていない秘密は見つけられない。漏れに気づいたら、履歴に残るため、ファイルを消す前にその鍵を無効にする。

## 保存先を替える

Git ではファイルを消しても履歴が残り、リポジトリは小さくならない。`size` が 5,000,000（KB）を超えたら、新しい保存先を作る。

```bash
gh api repos/<持ち主>/<名前> -q .size
```

新しい保存先でも「保存先を作る」の手順をし、前のマーケットプレイスを外してもらう。プロジェクトごとに新しい保存先を `add_repo` で付けると、次に終わったスレッドが、ファイルの今の姿を写す。自動メモリは<skill:cpe-claude-project-expander#register-project> のコーディネーターの手順をもう一度すると写る。古い保存先を消すかどうかは持ち主が決める。
