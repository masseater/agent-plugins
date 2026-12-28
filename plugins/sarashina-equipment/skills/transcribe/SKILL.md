---
name: transcribe
description: 日本語音声を Sarashina3.2 ASR で書き起こす。リポジトリ内のパッケージ名や指定用語・カタカナ読みを最大 200 語までバイアス注入して固有名詞の認識率を上げる。
argument-hint: "<audio-path> [--keywords <file>] [--readings <file>] [--threshold 0.5] [--out <file>] [--cwd <dir>]"
---

# transcribe

音声ファイルを 16kHz・モノラル・16bit リニア PCM WAV（60 秒以下）へ整えて `sarashina3.2-asr` へ送り、文字起こしテキストを返す。

## 実行と挙動

同梱 MCP サーバー `sarashina` の `transcribe_audio` ツールに `audioPath` を渡す。用語バイアスや保存先を変えるときは `keywordsPath`・`readingsPath`・`threshold`・`outputPath`・`cwd` を指定する。

| 観点               | 挙動・対処                                                                                                              |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| 音声変換と分割     | 制約に合う単一 WAV はそのまま送信し、形式や長さが外れる音声は `ffmpeg` で 58 秒チャンクへ変換・分割する                 |
| キーワードバイアス | `package.json` の名前、`plugins/` のディレクトリ名、`keywordsPath` の語を最大 200 語（各 1〜64 コードポイント）まで渡す |
| 読みの指定         | `readingsPath` を渡すときは `keywordsPath` と同じ要素数・順序で、全角カタカナ・`ー`・`・`・空白だけを使う               |
