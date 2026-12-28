---
name: prepare-storage
description: Claude Projects の保存先にする private リポジトリを作り、その場所を渡してこのプラグインを取り込む。保存先が渡されていないとフックが知らせたとき、保存先を別のリポジトリへ替えるときに使う。
---

# prepare-storage

保存先は、持ち主が 1 か所に書いた名前だけで決める。名前の似たリポジトリを探して使わない。

保存先のリポジトリを持ち主専用のマーケットプレイスにし、そこからこのプラグインを取り込む。取り込む項目に、保存先の名前を引数として書く。

## 保存先を作る

1. 持ち主に名前を確かめ、private リポジトリを作る。全プロジェクトの写しが入るため、公開リポジトリには置かない。

   ```bash
   gh api user/repos -f name=<名前> -F private=true -F auto_init=true -f description='Claude Projects の保存先'
   ```

2. `main` に `.claude-plugin/marketplace.json` を置く。`UserPromptSubmit` の最後の引数が保存先になる。

   ```json
   {
     "name": "<名前>",
     "owner": { "name": "<持ち主>" },
     "plugins": [
       {
         "name": "cpe-claude-project-expander",
         "source": {
           "source": "git-subdir",
           "url": "masseater/agent-plugins",
           "path": "plugins/cpe-claude-project-expander"
         },
         "hooks": {
           "UserPromptSubmit": [
             {
               "hooks": [
                 {
                   "type": "command",
                   "command": "node",
                   "args": ["${CLAUDE_PLUGIN_ROOT}/hooks/generated/session.js", "<持ち主>/<名前>"]
                 }
               ]
             }
           ]
         }
       }
     ]
   }
   ```

3. 持ち主に、アカウントごとの操作を頼む。claude.ai の「Customize」の「Plugins」で、マーケットプレイス `<持ち主>/<名前>` を足し、そこにある `cpe-claude-project-expander` を有効にする。`masseater/agent-plugins` の側の同じプラグインは、有効ならオフにする。

次に始まるセッションから、保存先が決まる。

## 結果を残さないツールを決める

メールや予定のように個人の内容を返すツールは、名前を `main` の `redact.json` に並べると、呼んだことだけが残り、結果は残らない。

```json
["mcp__Gmail__get_thread", "mcp__Google_Calendar__list_events"]
```

環境変数の値と、鍵やトークンの形をした文字列は、push の前に必ず伏せる。形の決まっていない秘密は見つけられない。漏れに気づいたら、履歴に残るため、ファイルを消す前にその鍵を無効にする。

## 保存先を替える

Git ではファイルを消しても履歴が残り、リポジトリは小さくならない。`size` が 5,000,000（KB）を超えたら、新しい保存先を作る。

```bash
gh api repos/<持ち主>/<名前> -q .size
```

新しい保存先でも「保存先を作る」の手順をし、前のマーケットプレイスを外してもらう。プロジェクトごとに新しい保存先を `add_repo` で付けると、次に終わったスレッドが、ファイルの今の姿を写す。自動メモリは、<skill:cpe-claude-project-expander#register-project> のコーディネーターの手順をもう一度すると写る。古い保存先を消すかどうかは持ち主が決める。
