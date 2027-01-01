---
name: lessons-msw
description: msw で外部サービスへの https の通信を偽装するテストを書くとき、クラウドセッションでだけ msw のハンドラーが呼ばれないときに読む。
---

# lessons-msw

## クラウドセッションの中では `no_proxy` に無いホストへの https を msw が横取りできない

| 項目       | 内容                                                                                                                                                                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | msw 3.0.13 と Node.js 26.15.1 で `https://fake-runtime.example.test` へ `fetch` すると、ハンドラーが呼ばれず `Request was cancelled.` で失敗した。同じホストへの http と、`https://localhost:48123` は横取りできた。                    |
| 原因       | クラウドセッションは `NODE_USE_ENV_PROXY=1` と `HTTPS_PROXY` を設定しており、`fetch` は https の通信をプロキシへのトンネルに通す。`NODE_USE_ENV_PROXY` を外すか、ホストを `no_proxy` に足すと横取りできた。                             |
| 避け方     | 応答の中で返す接続先のように URL を自分で決められる偽サーバーは、`no_proxy` に入っている `https://localhost:<port>` にする。実在のサービスの URL が `no_proxy` に無いときは、テストの環境変数から `NODE_USE_ENV_PROXY` を外す。         |
| 根拠       | クラウドセッションで 4 通りの URL を、`NODE_USE_ENV_PROXY` の有無と `no_proxy` を変えて比べた。<https://github.com/masseater/kiridashi/blob/f8d40e6390c84c70e6f0d6622cb631eb01f4a615/libs/kiridashi-executor/src/testing/fake-colab.ts> |
