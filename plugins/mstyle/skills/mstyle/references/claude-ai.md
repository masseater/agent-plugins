---
description: claude.ai のメモリやプロジェクト機能、クラウドへのプラグイン同期の仕様を確認するときに読む。
---

# claude.ai

出典は https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context と https://support.claude.com/en/articles/9519177-how-can-i-create-and-manage-projects、およびプロジェクトセッションのメモリ指示である。

## メモリ

各プロジェクトは固有のメモリとアカウント全体のメモリを読み込み、他プロジェクトのメモリは読み込まない。プロジェクトを削除するとそのメモリも消える。メモリは設定の「Your Claude」の「Manage」から編集し、リセットするとプロジェクトのメモリも消える。

ファイルベースのメモリでは、1 件につき `name`・`description`・`metadata.type` のフロントマターを付けた 1 ファイルを作り、`MEMORY.md` を索引にする。参照時には先頭 4KB しか表示されないため、各ファイルはフロントマター込みで 4KB 未満、`description` は 1 行に収める。プロジェクトメモリとプロジェクト指示のサイズ上限はヘルプセンターに記載がない。

プロジェクトの全メンバー、コーディネーター、各スレッドが 1 つのストアを共有して並行して書き込むため、秘密情報を書かず、編集の直前にファイルを読み直す。

## 指示と強制

プロジェクト指示はプロジェクトページの入力欄に設定する。元原稿はリポジトリ内のファイルで管理してコマンドで出力し、生成結果を人間が貼り付ける。

メモリと指示はコンテキストにすぎず、claude.ai 側にルールを強制する仕組みはない。必ず守らせたいルールはリポジトリの検査や Git フック、CI で縛る。

コーディネーターとスレッドでのフックやツールの挙動は [Claude Projects の挙動](claude-ai-projects.md) に書く。

## プラグインの同期

masseater/agent-plugins のプラグインは、claude.ai のアカウントのマーケットプレイス同期でクラウドのセッションに配られる（`/root/.claude/plugins/synced/<組織>/`）。クラウドのセッションは同期されたプラグインしか読まない。

- 配る変更は PR で入れる。実測では、PR のマージは 3〜7 秒で claude.ai に取り込まれ、`plugin.json` の版上げは要らなかった。main への直接の push は、自動同期がオンでも 3 回とも取り込まれなかった。そのうち 1 回は約 13 分待った。組織向けの同期のドキュメントは既定ブランチへの push のたびに同期すると書いていて、この実測と食い違う。個人アカウントとの違いかどうかは分かっていない。claude.ai のプラグインの画面で「Check for updates」を押すと入る。
- 実測では、取り込みの後に立てたスレッドには最初から新しい版が入った。動いているコーディネーターには約 10 分では届かず、約 30 分の間が空いて次に起きたときに届いた。きっかけは分かっていない。
- private リポジトリのプラグインも、コーディネーターとスレッドの両方に届く。スキルを持たず、フックと Markdown だけのプラグインで確かめた。
- マーケットプレイスのリポジトリを改名すると同期が止まる。改名後の名前で登録し直すと再開する。
- 最上位に `bin/` を持つプラグインは同期で弾かれるため、プラグインの `bin/` は使えない（[org-sync](https://web.archive.org/web/20261030105229/https://claude.com/docs/plugins/org-sync#keep-executables-out-of-the-top-level-bin-directory)）。
- 同期されていないプラグインを依存に書くと、クラウドではそのプラグインが「unmet dependency」で丸ごと読み込まれない。`cloudflare@cloudflare` を mstyle-principles の依存にしたところ、mstyle と mstyle-principles が読み込まれなくなった（[#783](https://github.com/masseater/agent-plugins/pull/783) で依存を外した）。
- 持ち主の決定: Cloudflare 公式プラグインはコピーや取り込みをせず依存で使いたいが、claude.ai には入れない。依存にするのは同期の仕組みが変わってからにする。Effect-TS/skills はプラグインになっていないので依存にせず、外部リポジトリを指す項目をマーケットプレイスに足すこともしない。
