---
name: lessons-github
description: GitHub の PR をマージするとき、gh api で PR を操作するとき、クラウドセッションの自動判定で GitHub の操作が止められたとき、main に入れる前の変更を GitHub Actions で確かめたいとき、main の verify がいつまでも終わらないとき、公開リポジトリのコードやコミット、PR で非公開リポジトリに触れるときに読む。
---

# lessons-github

## クラウドセッションで PR を直接マージすると自動判定に止められる

| 項目       | 内容                                                                                                                                                                                                                                                                                                                     |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 起きたこと | クラウドセッションの auto mode で `gh api -X PUT repos/<owner>/<repo>/pulls/<n>/merge -f merge_method=squash` を呼ぶと、持ち主がマージを常時許可していても「Destructive or Unwanted Actions」として止められた。止められないセッションもあり、orvelka の PR 65、69、73 は同じ API でマージできた。                        |
| 原因       | 自動判定は、その会話で持ち主が明示していないマージを止める。常設の許可設定は自動判定に伝わらない。                                                                                                                                                                                                                       |
| 避け方     | マージ API を自分で呼ばず、PR を ready にして push する。draft でない PR は masseater-manager のマージキューが拾い、必須チェックが通ればマージする。GitHub の自動マージ（`ccr/auto_merge`）を有効にしても masseater-manager が外してキューに回す。必須チェックの `up-to-date` が落ちたら main を取り込んで push し直す。 |
| 根拠       | https://github.com/masseater/ecosystems/pull/322 、https://github.com/masseater/agent-plugins/pull/587 、https://github.com/masseater/orvelka/pull/73                                                                                                                                                                    |

## 作業ブランチで verify を dispatch すると、資格情報の段で 401 になり、テストが 1 件も走らない

| 項目       | 内容                                                                                                                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 起きたこと | クラウドセッションに無いブラウザのテストを main に入れる前に流そうとして、plover の `verify` を作業ブランチで dispatch した。共有の `verify` アクションの最初の段が「POST / returned 401」で落ち、検査もテストも走らなかった。 |
| 原因       | 資格情報を配る broker は、`refs/heads/main` で動くワークフローにだけ資格情報を渡す。                                                                                                                                           |
| 避け方     | 手元で `vp run ci` を流す。クラウドセッションにあるブラウザは Chromium だけなので、Firefox と WebKit のテストは main の verify で初めて走る。マージで手を離さず、main の verify が終わるまで見届ける。                         |
| 根拠       | https://github.com/masseater/plover/actions/runs/51471742745 、https://github.com/masseater/masseater.dev/blob/main/infra/repositories/src/credential/github-oidc.ts の `TRUSTED_CLAIMS`                                       |

## 公開リポジトリに非公開リポジトリの名前を書くと、マージ後の main で初めて止まり、名前は履歴に残る

| 項目                 | 内容                                                                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと           | masseater.dev でリポジトリ一覧（アーカイブ対象と資格情報の許可先）に非公開リポジトリ名を書いた PR が 2 本マージされ、main の verify の private-names 検査で main が赤くなった。コミットメッセージと PR 本文の名前は公開履歴に残った。 |
| 原因                 | private-names は GitHub App の資格情報で非公開リポジトリ一覧を取得するため main の verify でしか動かない。pre-push もマージキューも名前を見ず、コミットメッセージと PR 本文はどこも検査しない。                                       |
| 避け方               | 公開リポジトリでは非公開リポジトリを最初から ID で書く。コミットメッセージと PR のタイトル、本文も同じ。                                                                                                                              |
| 検査に昇格しない理由 | App の資格情報なしでは一覧を取得できないため、pre-push に移せない（`infra/repositories/src/private-names-command.ts`）。                                                                                                              |
| 根拠                 | masseater.dev の main verify の private-names 検査で検出（非公開リポジトリ名が差分から読めるため PR・実行ログの直リンクは掲載しない）                                                                                                 |

## 原則との食い違い: 原則の更新 PR は持ち主がまとめて見てマージするが、ready で開くとマージキューが自動で入れる

| 項目       | 内容                                                                                                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 原則の更新 PR を draft でなく開いたところ、必須チェックが通った直後に masseater-manager のマージキューが入れ、持ち主が見る前に main へ入った。エージェントはマージも自動マージの設定もしていない。 |
| 原因       | マージキューは draft でない PR をすべて入れる。PR が原則の更新かどうかは見ない。                                                                                                                   |
| 避け方     | 原則の更新 PR は draft で開く。持ち主が ready にした時点でキューが入れる。                                                                                                                         |
| 根拠       | https://github.com/masseater/agent-plugins/pull/803 、masseater.dev の `infra/repositories/src/land-queued-pulls/model/batch.ts`（draft を除く判定）                                               |

## main の verify が 1 つの手順で進まないと、後の push の verify も npm への公開もすべて待つ

| 項目       | 内容                                                                                                                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `playwright-core install --with-deps` の apt の取得が 47 分かかり、その間に入った 8 件の変更の verify が 1 件も始まらず、公開も出なかった。                                                                           |
| 原因       | verify は push ごとに同じ concurrency の組に入り、前の実行が終わるまで待つ。GitHub の実行機のうち Azure にあるものは `azure.archive.ubuntu.com` を使い、遅い日は 300 kB/s ほどしか出なかった。                        |
| 避け方     | `gh api -X POST repos/{owner}/{repo}/actions/workflows/verify.yml/dispatches -f ref=main` で走らせる。組が別なので待たされず、最新の main を確かめて公開まで進む。外から取得する手順には `timeout-minutes` を付ける。 |
| 根拠       | https://github.com/masseater/plover/actions/runs/52564476670 、https://github.com/masseater/plover/pull/192                                                                                                           |
