---
name: vision-read
description: 日本語の図表・スクリーンショット・書類画像を Sarashina3.2v nano thinking に渡し、構造化テキストや Markdown 表へ変換する。
argument-hint: "<image-path> [--prompt <text>] [--effort low|medium|high]"
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/vision-read.ts *)
---

# vision-read

PNG・JPEG 画像（または `ffmpeg` で変換可能な画像）を `sarashina3.2v-nano-thinking` の入力制約内へ整えて送信し、文字や図表を構造化テキストで取り出す。

## 実行と挙動

```bash
node ${CLAUDE_SKILL_DIR}/scripts/vision-read.ts <image-path> --effort medium
```

| 観点       | 挙動・対処                                                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 制約調整   | 総ピクセル数 50,176〜2,304,000、アスペクト比 1:200〜200:1 を満たす画像はそのまま送信し、外れる画像は `ffmpeg` でリサイズする |
| 思考レベル | `--effort` で `low` / `medium` / `high` を指定できる                                                                         |
| 枚数制限   | 1 リクエストにつき 1 枚ずつ渡す                                                                                              |
