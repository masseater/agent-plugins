# cc-jev-teacher

This plugin uses the judge model Clef Flash on Workers AI, called through Cloudflare AI Gateway, to grade risky tool calls, written documents, and final reports, and its hooks send Claude back to revise whenever they fall short.

- The hooks require the plugin's `cloudflare_account_id` and `cloudflare_api_token` settings.
