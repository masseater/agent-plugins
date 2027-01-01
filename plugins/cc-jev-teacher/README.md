# cc-jev-teacher

Claude が作業を途中で投げ出さず最後まで仕上げるよう監督するプラグインである。危険なツール呼び出し、作成した文書、最終報告を判定モデルが採点し、基準に届かなければフックが止めて修正点を差し戻すため、利用者に報告が届く前に Claude 自身が手直しする。

判定モデルは Workers AI の Clef Flash で、Cloudflare AI Gateway を通して呼ぶ。

## 入れ方

```sh
claude plugin marketplace add masseater/agent-plugins
claude plugin install cc-jev-teacher@masseater --config cloudflare_account_id=YOUR_ACCOUNT_ID --config cloudflare_api_token=YOUR_API_TOKEN
```
