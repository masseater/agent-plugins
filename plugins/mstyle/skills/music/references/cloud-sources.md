---
description: クラウドのセッションで楽器や環境音の素材を取るとき、外部の音源に届くか確かめるときに読む。
---

# クラウドから取れる素材

クラウドのセッションから npm、PyPI、apt、GitHub（raw と匿名の clone）、`mirror.gcr.io`、`storage.googleapis.com` に届く。YouTube、SoundCloud、Hugging Face、Freesound、archive.org には届かず、Docker Hub は回数制限で落ちる。届く先は変わるため、届かないときは確かめ直す。参照曲の取得と実測、Hugging Face のモデルを使う分析は持ち主の PC で行う。

素材は曲のフォルダに置かず、取り直すスクリプト（`samples.sh` など）を残す。

| 入手先                                                                             | 中身                                               | ライセンス                               |
| ---------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------- |
| apt `hydrogen-drumkits`                                                            | 生ドラムのキット（Colombo Acoustic Drumkit など）  | キットごとに GPL-2+ と CC-BY-SA が混ざる |
| apt `sonic-pi-samples`                                                             | ドラム、ループ                                     | パッケージの記載を確かめる               |
| npm `supersonic-scsynth-samples`                                                   | ドラム、アーメンブレイクの実録（`loop_amen_full`） | CC0（アーメン自体は既存曲の録音）        |
| npm `@fluid-music/tr-909`                                                          | 909 の全音色                                       | 販売と改変配布は不可                     |
| npm `@minicut/music-samples-1`、`-2`、GitHub `sgossner/VSCO-2-CE`、`sgossner/VCSL` | 管弦楽器と打楽器（VSCO-2-CE、VCSL）                | CC0                                      |
| npm `@audio-samples/piano-mp3-velocity*`、`@audio-samples/piano-velocity1`〜`15`   | ピアノ（Salamander、強さごとに 1 パッケージ）      | CC BY 3.0                                |
| `storage.googleapis.com` の MAESTRO v3                                             | 人が弾いたピアノの録音と MIDI の対                 | CC BY-NC-SA 4.0                          |
| npm `@fastmotion/sfx`                                                              | 効果音                                             | CC0                                      |
| apt `freedoom` の WAD                                                              | チェーンソーなどの実録                             | BSD                                      |
| GitHub `remvze/moodist` の `public/sounds/`                                        | 鳥、波、林、風、列車、車内の環境音                 | リポジトリの記載を確かめる               |
| apt `asterisk-core-sounds-en-g722`                                                 | 人が読んだ電話の案内音声（英語）                   | CC-BY-SA-3.0                             |
| PyPI `basic-pitch` 0.4.0 のソース配布物                                            | 無伴奏の歌声（vocadito）                           | CC BY 4.0                                |

GitHub の大きなサンプル集は `git clone --filter=blob:none --no-checkout` のあと、要るフォルダだけを取り出す。MAESTRO の zip も範囲を指定して要るファイルだけを取れる。

歌声と読み上げ声の素材は [`singing-voice`](singing-voice.md) を読むこと。
