# cc-jev-teacher

Claude が作業を途中で投げ出さず最後まで仕上げるよう監督するプラグインである。Cloudflare AI Gateway 経由で呼ぶ Workers AI の判定モデル Clef Flash が危険なツール呼び出し、作成した文書、最終報告を採点し、基準に届かなければフックが止めて修正点を差し戻すため、利用者に報告が届く前に Claude 自身が手直しする。

## 入れ方

```sh
claude plugin marketplace add masseater/agent-plugins
claude plugin install cc-jev-teacher@masseater --config cloudflare_account_id=YOUR_ACCOUNT_ID --config cloudflare_api_token=YOUR_API_TOKEN
```
