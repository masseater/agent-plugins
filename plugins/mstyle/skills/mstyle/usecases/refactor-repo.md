---
description: リポジトリ全体を監査し、リファクタリングを最後までやり切るときに読む。
metadata:
  keywords: リファクタ, リファクタリング, リファクタ用のプロンプト, リファクタの依頼文, playbook, プレイブック, 監査とリファクタ, パッケージ分割, モジュール境界, 語彙の収束, msch の導入
---

# リポジトリ全体を監査してリファクタする

依頼で指定されたリポジトリを対象にし、指定がなければ今いるリポジトリを対象にする。監査とリファクタリングは段階ごとに止めず、このセッションで最後までやり切る。

## 前提

次を先に読んでから作業を始める。

- <skill:mstyle#mstyle>（[`tech-stack`](../references/tech-stack.md)・[`repositories`](../references/repositories.md)・[`now`](../references/now.md) を含む）
- <skill:lessons#lessons-msch>
- <skill:lessons#lessons-pnpm>
- <skill:mstyle#domain-naming>
- 以下で参照する各ユースケースとその `## 前提` に挙げられた `mstyle-principles` の原則
- `vp install` で `.agents/skills/` に入る `@r_masseater/msch` の 4 スキル
- `msch` が連れてくる次のスキル

| スキル                 | 同梱するパッケージ         |
| ---------------------- | -------------------------- |
| `adopt-concept-checks` | `@r_masseater/hime5`       |
| `fix-concept-findings` | `@r_masseater/hime5-rules` |
| `lint-structure`       | `@r_masseater/wism-rules`  |
| `write-rules`          | `@r_masseater/wism`        |
| `write-shared-values`  | `@r_masseater/glossary`    |

表のスキルは `node_modules/.pnpm/node_modules/<パッケージ>/skills/<スキル>/SKILL.md` を読む。`msch` が未導入で見つからないときは、第 3 段階の先頭で導入した直後に読む。

## 1. 無変更での全量実物監査

直しながら判定すると、結果が修正後の状態にすり替わる。そのためファイルを一切書き換えずに、本番環境 → ビルド出力 → `main` 全体の順で実物を当たる。不足・未確認・整理対象を全件洗い出し、対象や項目は間引かない。

### `msch` の有効性と検査網羅

最初に実施する。<skill:@r_masseater/msch#set-up-msch-repository> と <skill:@r_masseater/msch#configure-msch-workspace> に照らして次を確かめる。

- 版
  - `@r_masseater/msch`・`@effect/tsgo`・`fallow`・`fallow-type-aware`・`@types/node` が最新バージョンで入っているか
  - `masseater/msch` 自身のように構造上 `msch` を外から入れない例外リポジトリは、その理由を実物から示す
- ルートの `vite.config.ts`
  - `vite-plus` ではなく `@r_masseater/msch` の `defineConfig(...)` の戻り値を、外で書き換えずにそのまま `export default` しているか
  - 脇の設定ファイル（`.oxlintrc*`・`eslint.config.*`・`.textlintrc`・`knip.json` 等）やルール緩和がないか
- 各ワークスペースの `vite.config.ts`
  - `msch` ブロックがリテラル値で書かれているか
  - 全ワークスペースが検査対象に入っているか
- 導入の配線
  - ルート `package.json` の `scripts.prepare` に `vp config && msch --prepare` があるか
  - `pnpm-workspace.yaml` の `permissions` で、`@r_masseater/msch` 等の同梱スキルが `skills: true` で有効になっているか
  - ルート `tsconfig.json` が `@r_masseater/msch/tsconfig` を `extends` し、`types` に `@r_masseater/msch/vite` が残っているか
  - `Effect.fn` のスパン欠落を防ぐ `patches/effect.patch` が当たっているか
- `verify` の実行
  - `.vite-hooks/pre-push` の `vp exec msch verify verify` が、`git config core.hooksPath` の設定どおり実際に走っているか
  - `.github/workflows/verify.yml` でも `verify` の検査が実際に走っているか

`vp install` のうえで `vp exec msch` と `vp run verify` を走らせ、現状の指摘をすべて控える。`msch` が未導入・旧バージョン・緩和状態だった場合、既存の緑チェックは他項目の充足根拠に使わない。

### パッケージ分割・モジュール境界・API 抽象化

最も重い診断項目である。次の 2 つの階層の両方で、全公開口と呼び出し箇所を並べる。

- 上位階層：pnpm モノレポとしてのワークスペース分割
- 下位階層：各パッケージ内の `src/<module>/index.ts`（Rust は `mod.rs` / `<module>.rs`）

照らす基準は次のとおり。

- [`published-packages`](../references/published-packages.md) の境界基準
- [`module-layout`](../references/module-layout.md)
- [`entry-points`](../references/entry-points.md)
- [`check-split-repo`](../references/check-split-repo.md) の観点 7
- <skill:@r_masseater/msch#fix-msch-findings>
- `lint-structure`

単一パッケージへのベタ置きではなく、モノレポのパッケージ境界とモジュール入口で依存の向きが縛られているかを見る。呼び出し側や読み手が公開シグネチャだけを見れば、問題が起きない限り内部を開かずに済むことを基準にする。次の歪みをすべて特定する。

- モノレポのパッケージへ分割すべき箇所
  - ルート直下に単一パッケージとしてコードが置かれている構成
  - 1 つのパッケージに複数の実行環境・必須 peer 依存が混在する構成（Node.js・Cloudflare Workers・UI・Tauri・`bin` CLI・リンター本体とルール群）
  - 1 つのパッケージに独立した抽象領域が混在する構成（ドメインモデル・描画・テーマ・インフラ接続・アプリ本体など）
  - 分割先は `apps/<name>`・`libs/<name>`・`tools/<name>` とする
  - Cloudflare Workers はパッケージ分割と単一 Worker バンドルを基本とする。特権隔離・`placement` 分離・重い依存の切り離しが要る箇所だけを別 Worker に分ける
- 隠す対象のないモジュールと割れすぎたモジュール
  - 呼び出し側から何を隠しているかを 1 文で言えない便利関数の寄せ集め
  - 既存の関数をそのまま包むだけのパススルーラッパー（<skill:mstyle-principles#principle-find-before-build>）
  - 同一ドメインが不自然に複数へ割れて変更のたびに同時編集が起きている箇所（<skill:mstyle-principles#principle-split-on-facts>）
- 呼び出し側が手順の順序や内部表現を知らされている浅い境界
  - 内部の段階ごとの補助関数・中間データ構造・定数・`Schema`・エラークラス・補助型の `index.ts` や `exports` への露出
- 散らばった暗黙の状態機械
  - 真偽値フラグ・`null` フィールド・マジック文字列・マーカーファイル

### `hime5` とドメイン命名による語彙収束

`adopt-concept-checks`・`fix-concept-findings`・`write-shared-values`・<skill:mstyle#domain-naming> に従い、`vp run hime5` に加えて必ず `vp run hime5 report` を実行する。次をすべて洗い出す。

- `Owner literals in non-owner positions`：型を `string` 等に広げて検査をすり抜けた生リテラル
- `Equal value sets`：別々の `@hime5` ID が付いた同一概念の値集合
- `Similar shapes`：重複・酷似した構造
- `Values that another declaration holds`：独立した概念ではないのに別の ID を付けて検査を通した写し
- `Concepts used in more than one role`：1 つの定数を複数の役割で使い回している箇所
- モジュール名を繰り返すだけの機械的な概念 ID
- `@r_masseater/glossary` から取るべき拡張子・既知ファイル名・テスト glob の手書き
- 同じ対象に対する複数の別名（`user` と `client` の混在など）
- `Manager`・`Helper`・`Processor`・`data`・`fetchAndSave...` のような仕組み名

### 仕様保護テストの抜けと内部結合

[`choose-test-technique`](../references/choose-test-technique.md)・[`test-design`](../references/test-design.md)・[`test-mutation`](../references/test-mutation.md) に照らして次を洗い出す。

- リファクタで触る機能・公開入口・分岐・境界値・エラー経路・画面のうちテストで仕様を固定していない箇所
- アサーションの薄さでミュータントが生き残る箇所（`fallow mutation --plan` で確認）
- 内部実装の補助関数に直接依存していてパッケージ分割や境界再編の妨げになるテスト

### 稼働・CI・依存・上流逸脱

[`red-main`](red-main.md)、[`update-dependencies`](update-dependencies.md)（[`take-over-dependency-prs`](../references/take-over-dependency-prs.md)）、[`daily-check-ci-duration`](../references/daily-check-ci-duration.md)、[`daily-check-upstream`](../references/daily-check-upstream.md) に従い、次を実物で確かめる。

- `main` 先頭のチェック結果
- 直近 1 週間のワークフロー所要時間
- オープン中の Renovate PR と放置 PR
- `vp outdated -r` と `minimumReleaseAge` に照らした未更新パッケージ
- `vp pm audit` の脆弱性
- `pnpm-workspace.yaml` の上流逸脱（`# exit:` の有無と撤退条件の達成状況を `vp exec msch audit` の `met-exit`・`undecided-upstream` で見る）

### 設計基準

[`audit`](audit.md) から [`check-project`](../references/check-project.md)（[`project-criteria`](../references/project-criteria.md)）を読み、次を 4 区分（充足・不足・未確認・対象外）で判定する。

- 全ページ・全 API の公開範囲と自動発行 URL を含む未ログイン疎通
- API 認可
- `h56m` による全コミット履歴の秘密値検査
- レスポンスヘッダー
- データ正本とマイグレーション差分
- 描画方式と、静的ページで Worker が起動しないこと
- Web Vitals・アクセシビリティ・OGP
- 本番コードへのテスト専用 export 混入
- 従量課金経路と暴走時の上限設定

### 切り出し残骸

`masseater.dev` や `ecosystems` から切り出したリポジトリでは、[`check-split-repo`](../references/check-split-repo.md) の 7 観点もすべて確かめる。次を落とさない。

- npm 公開バージョンと SLSA provenance
- 旧リポジトリ参照・どこにも当たらない設定行・迷子の Cloudflare リソース
- `@r_masseater/*` の固定バージョン指定と公開パッケージへの `workspace:` 不使用
- 切り出し元との `vite.config.ts` / `pnpm-workspace.yaml` の検査差分
- 英語 `README.md`・`.github/logo.svg`・`CLAUDE.md` シンボリックリンク・`.claude/settings.json`

### 本番計測と Cloudflare 費用

- Workers Logs・OpenTelemetry・ブラウザ計測を持つリポジトリでは、本番の保存先にクエリを打つ。既知の入力を 1 件流し、[`verify-measurement`](verify-measurement.md) の「届いているか」「適切か」の全行を実データで確かめる
- Cloudflare リソースを持つ場合は、[`daily-check-cloudflare-cost`](../references/daily-check-cloudflare-cost.md) と [`move-workers-to-japan`](../references/move-workers-to-japan.md) に照らす。サンプリング率・二重保存の有無・AI Gateway 上限の実効性・日本リージョン配置を確かめる

### 静的検査をすり抜ける綻びと単純化レビュー

空のコンテキストのサブエージェントに次の 3 つを渡し、`main` 全体をレビューさせる。

- [`simplify-reviewer`](../references/simplify-reviewer.md) の全文
- 上記「パッケージ分割・モジュール境界・API 抽象化」の診断基準
- 上記「`hime5` とドメイン命名による語彙収束」の診断基準

さらに [`sweep-repeated-corrections`](../references/sweep-repeated-corrections.md)・[`simplify-repo`](../references/simplify-repo.md)・[`tooling`](../references/tooling.md)・[`vite-plus`](../references/vite-plus.md)・[`daily-check-prose-and-structure`](../references/daily-check-prose-and-structure.md) に照らし、次を洗い出す。

- 設定ファイルでの手書きファイル列挙
- インライン処理や重複ジョブ
- 形骸化した `off`・`ignore`・許可リスト・抑止コメント・`cache: false`
- テレメトリに記録が出ていない仕組み
- コードを読めば分かる文書と継ぎ足しで構造が崩れたスキル原本

## 2. 着手前の仕分け

洗い出した項目を仕分け、対象リポジトリ内で完結する変更は、確認を待たずにすべて第 3 段階へ進める。次は事前設計待ちで止めず、このセッションでやり切る。

- `msch` の有効化
- 仕様固定テストの整備
- モノレポとしてのパッケージ分割（非公開ワークスペースの新設・再編を含む）とモジュール境界の再編
- 内部公開 API の抽象化
- `hime5` による語彙収束
- 全呼び出し側の一括書き換え

次の 3 つに当たるものだけを分けて扱う。

### 事前設計が要る外部境界の変更

[`domain-design`](domain-design.md) の対象になる次の変更を指す。

- 公開 URL・オリジン配置・認証と認可・公開範囲
- DB スキーマと保存先
- 他リポジトリが利用している npm 公開パッケージの新設や外部契約変更
- 従量課金経路の新設や変更
- 複数リポジトリをまたぐ統合・旧手段廃止

`masseater/masseater.dev` の issue に確定済みの `## 設計` 節があるものは、そのまま実装に含める。`## 設計` 節が無いものは自分で設計を補完しない。実物コードで確認した現状事実と未決の設計境界だけを最終報告へ切り出す。新しい npm 公開パッケージ名を作る場合は、持ち主の npm 2FA が要る点も添える。

### 持ち主の最終決定が要る操作

<skill:mstyle-principles#principle-proceed-without-asking> の `agreed-line` に当たる次の操作は、実行前に止まって持ち主に確認する。

- 従量課金で費用が出る操作（無料枠・基本枠を超えて 1 日あたり \$0.10 超を増やす構成変更を含む）
- `force-push`
- データの削除
- 文書とスキルの削除（消す一覧を見せる）
- 既存機能の実質的な削除・縮小

それ以外の改善・整理・バグ修正・基盤権限の追加は確認なしで進める。

### 他リポジトリ側の作業

次は対象パスと具体的な修正案をまとめ、別リポジトリ向けの依頼に切り出す。

- 複数リポジトリに共通する決定論検査の移設（[`move-criteria-to-msch`](../references/move-criteria-to-msch.md)）
- 切り出し元・他リポジトリ側の残骸撤去
- 横断類似関数の統合

対象リポジトリへ個別の類似コード検査の依存や `similar-code-verdicts.json` は置かない。既存の判定ファイルがあれば、類似コードを統合した後に削除する。

## 3. 上限なしの一括リファクタと機械強制

件数に上限を置かず、第 2 段階で対象リポジトリ内の作業と判定した全項目を一度に片付ける。段階的な小出しや、後方互換の分岐・別名は残さない。

### PR の粒度

[`land-pr`](land-pr.md)（[`land-parallel-prs`](../references/land-parallel-prs.md)）に従う。

- 原則として、単体で `vp run verify` とテストを通せて独立にマージできる単位で PR を出す。持ち主の許可を待たず順次 `main` へ入れる
- PR タイトルは `type(scope): 件名` とし、`vp exec msch --message "<タイトル>"` を満たす形にする
- PR を分けるために一時的な検査の緩和・抑止ディレクティブ・後方互換の別名・未利用の仮 export を入れるくらいなら、無理に分けない。パッケージ分割・呼び出し側の追従・同じファイル群への改名と語彙収束まで 1 本の PR にまとめる
- 公開パッケージへ新しい export を足して別パッケージから使う変更だけは、<skill:lessons#lessons-msch> に従う。`compat` を通すため、公開 PR と利用側 PR の 2 段に分ける

次の順序で進める。

### 1. 赤い `main` の復旧

赤い `main` があれば [`red-main`](red-main.md) に従う。最後に `verify` が緑だったコミットから二分探索して原因の 1 コミットを特定し、根本原因を直して緑に戻す。

### 2. `msch` の導入・最新化・全面有効化

ほかの変更より先に完了させる。<skill:@r_masseater/msch#set-up-msch-repository>・<skill:@r_masseater/msch#configure-msch-workspace>・[`move-versions-to-catalog`](../references/move-versions-to-catalog.md) に従う。

1. 最新の `@r_masseater/msch` と `defineConfig`・`msch --prepare`・`skills: true`・Git フック・`verify.yml`・必要な `patches/effect.patch` を揃える。
2. `vp exec msch --prepare` を通し、同梱スキルをすべて読み込む。
3. 増えた `msch` 指摘を同じ PR の中で解消する。

### 3. 仕様を固定するテストの先行整備

依存の書き換えやパッケージ分割・境界再編を始める前に、独立した PR で入れる。次に従う。

- [`choose-test-technique`](../references/choose-test-technique.md)
- [`test-design`](../references/test-design.md)
- [`test-stack`](../references/test-stack.md)
- [`test-property-based`](../references/test-property-based.md)
- [`test-mutation`](../references/test-mutation.md)
- [`test-ui-and-e2e`](../references/test-ui-and-e2e.md)

固定するのは、これから解体・改名する内部の補助関数ではない。本番と同じ外側の安定した入口から観測できる仕様と不変条件を固定する。入口は公開 `exports`・`bin`・Worker の `exports.default.fetch`・MCP・画面とする。

- 仕様と型からブラックボックスで、等価分割・型別の必須境界値・状態遷移を組む。等価分割は不正入力を含めて 1 クラス 1 ケースとし、同クラスの水増しはしない
- 往復変換や冪等性・出力不変条件には、`@effect/vitest` の `it.prop` / `TestSchema.Asserts.verifyRoundTrip` をシード固定で使う
- 画面には `browserTest()` の `toMatchScreenshot` を使う
- 変更予定の分岐・境界・計算箇所には `fallow mutation` を当てる。外から観測できる結果が変わる生存ミュータントを潰し、アサーションの薄さをなくす
- 既存の挙動のうち明らかに壊れている不具合は、壊れた挙動を仕様として固定せず、原因修正と回帰テストにする

### 4. 全依存の更新

[`update-dependencies`](update-dependencies.md)（[`take-over-dependency-prs`](../references/take-over-dependency-prs.md)・[`vulnerabilities`](../references/vulnerabilities.md)）に従う。

1. 開いている Renovate PR と放置 PR を引き取り、全依存を最新バージョンへ上げる。
2. 撤退条件を満たした overrides とパッチを外す。
3. 更新したパッケージのリリースノートと changelog を読む。手順 3 の仕様固定テストで退行がないことを確かめながら、導入済みバージョンの新機能へ既存コードをすべて書き換え、機械強制まで入れる。

`pnpm-workspace.yaml` を編集するときは、行末の `# exit:` コメントを動かさないよう、テキスト追記だけで `catalog:` へ揃える。

### 5. 形骸化した設定の撤去と集約

- 形骸化した `off` ルール・`ignore`・許可リスト・抑止コメント・`cache: false`・脇の設定ファイル・手書き一覧を外して検査を通す
- 設定をルートの単一 `vite.config.ts` の `defineConfig(...)` 引数内へ集約する
- 不要なルートファイル・中継タスク・過剰分割されたワークフロージョブを削除する
- 依存を読むタスクには `lockedCache()` を付ける
- `verify` は静的検査のみに保ち、テストは `ci` タスクに分ける

### 6. パッケージ分割・モジュール境界の再編・API の抽象化

手順 3 の仕様固定テストを緑に保ったままやり切る。

#### パッケージの分割

単一のルートパッケージにはせず、`pnpm-workspace.yaml` のモノレポとして分割する。ディレクトリ名とスコープを除いたパッケージ名は一致させる。

| 置き場所       | 入れるもの                                   |
| -------------- | -------------------------------------------- |
| `apps/<name>`  | アプリやデプロイ単位                         |
| `libs/<name>`  | 独立した抽象領域・ランタイム別基盤・ルール群 |
| `tools/<name>` | ほかのパッケージの補助ではない独立 CLI       |

- 実行環境・必須 peer 依存・隠蔽する抽象領域ごとにパッケージを切る
- `package.json` の依存宣言と `exports` と `lockedCache()` で、パッケージ間の境界を物理的に強制する
- 依存宣言は片方向の DAG にする。`workspace:*` は非公開ワークスペース間だけで使い、公開パッケージは npm の公開バージョンを指定する
- 統合するのは、隠す対象を持たない中継パッケージと、同一責務の不自然な分裂だけに留める。単一の巨大パッケージへは潰さない

#### 深いモジュールへの組み直し

- 各パッケージ内は、層ディレクトリを置かない `module-tree` でコロケーションする。同ディレクトリは `./` で import し、他モジュールは入口だけを `#/` で import する
- 1 パッケージ・1 モジュールが 1 つの明確な関心事を内部へ隠蔽する形に組み直す。関心事は保存先・外部通信・形式変換・状態遷移などを指す
- パススルーラッパーや隠す対象のない寄せ集めは解体し、呼び出し元か本来のドメインへ吸収する

#### 入口の絞り込み

<skill:@r_masseater/msch#fix-msch-findings> の `Keep an entry to what runs` に従う。

- 各モジュールの `index.ts` と各パッケージの `exports` から、内部手順の補助関数・中間表現・定数・`Schema`・エラークラス・不要な型 export を外す
- 残すのは、デコードやエラー判別・構築まで引き受ける公開関数・Effect・Layer だけにする
- 利用側の型は `Parameters<typeof f>` / `ReturnType<typeof f>` で導出できるようにする
- 呼び出し側が入口のシグネチャだけで前提・結果・失敗ケースを把握できるようにし、問題が起きない限り内部実装を開かせない
- すべての呼び出し側を同時に新しい API へ書き換える

#### テストの付け替え

- 新しく切り直した各パッケージ・各モジュールの公開入口にも、その契約を守る最小限のブラックボックステストを揃える
- 解体した内部実装に密結合していた旧テストと、調査用の一時テスト・一時モデルを整理・削除する

#### 重複と暗黙の構造の解消

- 散らばった暗黙の状態機械を、名前付きケースの単一な判別共用体と 1 か所の遷移処理にまとめる
- 見た目ではなく内部の働きが重複する処理を、1 つの抽象に統合する
- 呼び出し元のない入口をすべて消す
- 文法や構造がある入力への正規表現は、その形式のパーサー・構文木・標準 API へ置き換える（<skill:mstyle-principles#principle-read-structure-not-pattern>）
- テレメトリに記録が一切出ていない仕組みは、`Probe-Removed:` を付けたコミットで試しに削除する

### 7. `hime5` とドメイン命名による語彙収束

`adopt-concept-checks`・`fix-concept-findings`・`write-shared-values`・<skill:mstyle#domain-naming> に従い、リポジトリ全体で 1 つの概念に 1 つの言葉・1 つの owner だけを割り当てる。

- 同じ対象を指す別名の揺れや、`Manager`・`Helper` 等の仕組み名をドメインの語彙へ統一する
- 許容された `@hime5` 概念タグ等以外のコメントは、すべて名前へ移して消す（<skill:mstyle-principles#principle-write-no-comments>）
- 未タグの宣言がある場合は `vp run hime5 --fix` を起点にする。再記述された集合に安易な別 ID を残さない
- 再記述された集合は単一の owner から `Exclude`・`Extract`・`Schema.Literals`・`Object.values` 等で導出し、派生側のタグを外す
- 比較や分岐の生リテラルも、すべて owner 経由の参照へ書き換える
- 複数のパッケージが共有する概念の owner は、双方が依存する共通の `libs/<name>` パッケージへ置く。無関係なパッケージ同士を直接依存させない
- 汎用拡張子・既知ファイル名・テスト glob の owner は `@r_masseater/glossary` とする
- タグは意味を正確に表す `@hime5 <concept-id>` に整える

`vp run hime5` が 0 件で通るだけで終えず、`vp run hime5 report` が次の状態になるまで収束させる。

- `Owner literals in non-owner positions` に残るのが、依存パッケージなど外部に由来する値だけである
- `Equal value sets` と `Similar shapes` が単一概念へ統合されている
- `Values that another declaration holds` と `Concepts used in more than one role` に、独立した概念以外が残っていない

### 8. 見つけた問題の機械強制

見つけた不具合・手作業・文章上の規則のうち、このリポジトリ固有のものを検査に落とし、代替できた注意書きを消す。[`mechanize`](mechanize.md)（[`means`](../references/means.md) の第 1〜5 層）・`write-rules`・[`choose-test-technique`](../references/choose-test-technique.md) に従い、次のどれかにする。

- 型境界
- `oxlint` ルール
- `wism` 構造ルール
- `verify` タスク
- 公開入口から叩くシード固定テスト
- `vitest-otlp` 送出検証

### 9. 文書の絞り込み

- 残すのは `README.md` と `AGENTS.md`、`AGENTS.md` を指すシンボリックリンク `CLAUDE.md` だけにする。パッケージ固有の決まりがあるワークスペースには最小限の `AGENTS.md` を置く
- それ以外の文書は、消す一覧を見せて持ち主の了承を得てから削除する
- コードや型から読める内部構造の写しを削り、最小限に絞る
- スキル原本を管理するリポジトリでは [`daily-check-prose-and-structure`](../references/daily-check-prose-and-structure.md) に従い、継ぎ足しで崩れた文書を伝えたい判断軸から組み直す

### 検査と見た目の確認

検査が落ちたときは、原因になった API と抽象化を直す（<skill:mstyle-principles#principle-fix-root-cause>）。無効化・閾値緩和・抑止ディレクティブ・ダウングレード・公開パッケージ `version` の手書き変更は入れない。

見た目が変わらないはずの画面変更は、Playwright の clock を固定して変更前と本番を同じ条件で撮影し、画素差分を自分で確かめる。

### 再レビューと着地

一通り修正したら、再び空のコンテキストのサブエージェントに第 1 段階の単純化レビューと同じ 3 つを渡し、`main` 全体を再レビューさせる。次をすべて満たすまで修正と再レビューを繰り返す。

- モノレポの各パッケージ・各モジュールの入口だけで責務と契約が読み取れる
- `vp run hime5 report` の語彙漏れがない
- [`simplify-reviewer`](../references/simplify-reviewer.md) の達成状態をすべて満たし、指摘が 0 件である

すべての PR で `vp test run --since-last-run` と `vp run verify` を通す。`main` へのマージと、マージ後の CI の `vp run ci` が通るところまで見届ける。公開パッケージを変更した場合は <skill:@r_masseater/msch#release-msch-workspace> に従い、`msch publish propose` のリリース PR のマージと npm 公開・provenance まで見届ける。

## 4. 完了報告

途中経過は出さず、すべて完了してから [`report`](report.md)（[`reporting`](../references/reporting.md)）に従って 1 回だけ報告する。日本語の見出しと入れ子の箇条書きで書き、表は使わない。

claude.ai Project のスレッドとして動いている場合は <skill:mstyle#project-operations> に従う。他スレッドや他リポジトリ向けの依頼を 2,000 字以内で `message_coordinator` へ送り、同じ報告をスレッドに残して `resolve` する。

報告には次を書く。

- 未確認の項目や読めなかった情報源がある場合は、その対象と理由を先頭に書く
- `msch` の有効化状態（導入・更新・外した緩和設定）
- 先行整備した仕様固定テストの対象入口と潰した生存ミュータント
- マージ完了した PR のリンク
- モノレポとして分割・再編したパッケージ構成と絞った公開 API の要点
- `hime5 report` で収束させた概念・語彙の要点
- 更新・公開したパッケージ
- `Probe-Removed:` で試しに削除した仕組み
- `msch` や他リポジトリへ回す具体的な修正案（対象パス・根拠・変更内容）
- `## 設計` が無く [`domain-design`](domain-design.md) で止めた外部境界の現状事実
- `agreed-line` に当たり持ち主に判断を仰ぐ 1 手（操作画面への直リンク付き）
- このセッションで実際に読んで判断を左右したユースケース名と原則名（どの判断がどう変わったかを各 1 行）
