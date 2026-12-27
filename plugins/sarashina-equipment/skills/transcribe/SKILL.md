---
name: transcribe
description: 日本語音声を Sarashina3.2 ASR で書き起こす。リポジトリ内のパッケージ名や指定用語・カタカナ読みを最大 200 語までバイアス注入して固有名詞の認識率を上げる。
argument-hint: "<audio-path> [--keywords <file>] [--readings <file>] [--threshold 0.5] [--out <file>] [--cwd <dir>]"
allowed-tools: Bash(node ${CLAUDE_SKILL_DIR}/scripts/transcribe.ts *)
---

# transcribe

音声ファイルを 16kHz・モノラル・16bit リニア PCM WAV（60 秒以下）へ整えて `sarashina3.2-asr` へ送り、文字起こしテキストを返す。

## 実行と挙動

```bash
node ${CLAUDE_SKILL_DIR}/scripts/transcribe.ts <audio-path> --out transcript.txt
```

| 観点               | 挙動・対処                                                                                                            |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- |
| 音声変換と分割     | 制約に合う単一 WAV はそのまま送信し、形式や長さが外れる音声は `ffmpeg` で 58 秒チャンクへ変換・分割する               |
| キーワードバイアス | `package.json` の名前、`plugins/` のディレクトリ名、`--keywords` の語を最大 200 語（各 1〜64 コードポイント）まで渡す |
| 読みの指定         | `--readings` を渡すときは `--keywords` と同じ要素数・順序で、全角カタカナ・`ー`・`・`・空白だけを使う                 |
