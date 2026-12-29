# cpe-claude-project-expander

[Claude Projects](https://code.claude.com/docs/en/claude-projects) のメモリ、ファイル、ログは、作ったアカウントの中にしか無い。利用上限で止まると、続きを別のアカウントへ渡すことも、クラウドのスレッドで何が起きたかを後から調べることもできない。

`cpe-claude-project-expander` はスレッドのターンが終わるたびに次のものを自分の private リポジトリへ残し、別のアカウントのプロジェクトで続きから始められるようにする。

- 自動メモリ
- `/mnt/project-files/` のファイル（10 MB を超えるものは名前と大きさだけ）
- 会話（コーディネーターの分も含む）
- ツールコールの引数と結果
- push していないコードの差分
- プロジェクトの設定

保存はフックがする。モデルは呼ばない。環境変数の値と、鍵やトークンの形をした文字列は、push の前に伏せる。

## 使い始める

1. Claude Code か Claude Projects で、次のように頼む。`<名前>` は好きに決める。

   ```text
   https://github.com/masseater/agent-plugins/blob/main/plugins/cpe-claude-project-expander/skills/prepare-storage/SKILL.md のとおりに、Claude Projects の保存先 <名前> を作って
   ```

   自分の GitHub に private リポジトリができ、保存先の名前だけを持つ小さなプラグイン `cpe-storage` がそこに入る。保存先が決まるのはこの名前だけで、Claude が探したり選んだりすることは無い。

2. アカウントごとに 1 回、[プラグインの画面](https://claude.ai/customize/plugins)で GitHub を接続し、作ったリポジトリと `masseater/agent-plugins` をマーケットプレイスとして足す。前者の `cpe-storage` と、後者の `cpe-claude-project-expander` を有効にする。

保存にはクラウド環境の Node.js が 26 以上である必要がある。古いと保存せず、コーディネーターが理由を知らせる。

新しいプロジェクトでは、最初の依頼のときに Claude が保存先を付けて登録する。許可を求めるカードが出たら押す。

## 続きを始める

別のアカウントで新しいプロジェクトを作り、チャットに書く。

```text
〇〇の続き
```

メモリとファイルが戻り、終わっていないスレッドが止まった所から続く。元のプロジェクトは、枠が戻って再開しても「移った」とだけ返して止まる。元のプロジェクトで同じように頼むと、増えた分ごと戻る。

## 保存先の中身

プロジェクトごとに 1 本のブランチ `project/<プロジェクト ID>` があり、`main` の README が全プロジェクトの一覧になる。

| 場所                               | 中身                                               |
| ---------------------------------- | -------------------------------------------------- |
| `README.md`                        | スレッドの一覧と、写していない大きいファイル       |
| `settings.md`                      | 名前、説明、指示欄                                 |
| `memory/`、`files/`                | 自動メモリとファイル                               |
| `threads/<スレッド>/log.md`        | 会話。コーディネーターの分は `threads/chat/`       |
| `threads/<スレッド>/turns/`        | ターンごとの全記録。ツールコールの引数と結果を含む |
| `threads/<スレッド>/history.jsonl` | 登録より前の会話                                   |
| `threads/<スレッド>/changes/`      | push していないコードの差分                        |
| `state.json`                       | 今この仕事を進めているプロジェクト                 |

形の決まっていない秘密は伏せられない。保存先は private のまま使う。個人の内容を返すツールは、`main` の `redact.json` に名前を並べると結果が残らない。

## スキル

<!-- skills:generated -->

| 呼び出し                                        | 使う場面                                                                                                    | 本体のスキル |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------ |
| `/cpe-claude-project-expander:continue-project` | 保存先の private リポジトリから、別のアカウントや前のプロジェクトの仕事を今の Claude プロジェクトで続ける。 |              |
| `/cpe-claude-project-expander:prepare-storage`  | Claude Projects の保存先にする private リポジトリを作り、その名前を配る cpe-storage プラグインを置く。      |              |
| `/cpe-claude-project-expander:register-project` | 今の Claude プロジェクトを保存先の private リポジトリに登録する。                                           |              |

<!-- /skills:generated -->
