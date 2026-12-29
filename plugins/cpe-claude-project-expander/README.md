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

何も無い状態からは 1、2、3 の順に進める。保存先がもうあって別のアカウントを足すときは、2 から始める。

### 1. 保存先を作る

全アカウント、全プロジェクトで 1 回だけする。先に [GitHub を接続し](https://claude.ai/connect-github)、Claude Code か Claude Projects で次のように頼む。`<名前>` は好きに決める。

```text
https://github.com/masseater/agent-plugins/blob/main/plugins/cpe-claude-project-expander/skills/prepare-storage/SKILL.md のとおりに、Claude Projects の保存先 <名前> を作って
```

自分の GitHub に private リポジトリができ、保存先の名前だけを持つ小さなプラグイン `cpe-storage` がそこに入る。保存先はこの名前だけで決まり、Claude が探したり選んだりすることは無い。

### 2. アカウントごとに設定する

1. [GitHub を接続する](https://claude.ai/connect-github)。どの Claude アカウントでも、保存先を作った GitHub アカウントを使う。Claude GitHub App を選んだリポジトリだけに入れているなら、保存先も選ぶ。
2. [プラグインの画面](https://claude.ai/customize/plugins)の「Add」の「Add marketplace」で、次の 2 つを足し、それぞれのプラグインを有効にする。

   | マーケットプレイス        | プラグイン                    |
   | ------------------------- | ----------------------------- |
   | `<持ち主>/<名前>`         | `cpe-storage`                 |
   | `masseater/agent-plugins` | `cpe-claude-project-expander` |

3. プロジェクトで使うクラウド環境の「Network access」を確かめる。最初の設定の「Limited」なら、「Allowed domains」に `npm.flatt.tech` を足す。プラグインが使うパッケージをここから取る。「Full」なら何もしなくてよい。

### 3. プロジェクトで話しかける

プロジェクトを作り、いつもどおり依頼を書く。最初の依頼のときに Claude が保存先を付けて登録するので、許可を求めるカードが出たら押す。以後はスレッドのターンが終わるたびにフックが保存する。

保存先の `main` の README にプロジェクトが載っていれば、保存できている。2 より前からあるプロジェクトには、次のように頼む。

```text
新しいスレッドで、cpe-claude-project-expander:register-project のとおりにこのプロジェクトを登録して
```

保存が 3 回続けて失敗すると、フックが Claude に理由を渡し、Claude が原因を直す。

## 続きを始める

別のアカウントで「[アカウントごとに設定する](#2-アカウントごとに設定する)」を済ませ、新しいプロジェクトを作ってチャットに書く。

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
