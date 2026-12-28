---
name: lessons-blood
description: Blood でパッケージやテストを書くとき、Blood の cdylib を Node.js のアドオンにするとき、blood をクラウドセッションや CI に入れるとき、Blood 版と Rust 版の速さを比べるときに読む。
---

# lessons-blood

## 依存パッケージに書いた `@export` は cdylib に出ず、Node.js が `Module did not self-register` で読めない

| 項目       | 内容                                                                                                                                                                                                                                                                |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | 共通の枠のパッケージに `napi_register_module_v1` を置き、プラグイン側のパッケージを `blood build --emit cdylib` で組むと、Node.js の `process.dlopen` が `Module did not self-register` で失敗した。                                                                |
| 原因       | Blood が cdylib から出すのは、組んだパッケージ自身の `@export` だけで、依存パッケージの `@export` は出さない。                                                                                                                                                      |
| 避け方     | 組むパッケージの側に `@export("napi_register_module_v1")` の関数を書き、枠の関数を呼ぶだけにする。N-API の関数は C の `c_sources` から `dlsym` で引き、`extern service` で Blood へ渡す。`package.blood` の `ffi.symbols` にも `napi_register_module_v1` を入れる。 |
| 根拠       | https://github.com/masseater/vpa/pull/91                                                                                                                                                                                                                            |

## `package.blood` に `entry:` がないと `blood build --emit cdylib` が止まる

| 項目       | 内容                                                                                                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `blood build --emit cdylib -o out.node` が `package.blood has no entry: field` で止まった。`entry: "./test-plugin-blood"` のようなパスも受け付けなかった。 |
| 原因       | `blood build` は組むモジュールを `entry:` のモジュール名か引数で受け取る。                                                                                 |
| 避け方     | `package.blood` に `entry: "<パッケージ名>"` を書くか、`blood build <entry>` と渡す。                                                                      |
| 根拠       | https://github.com/masseater/vpa/pull/91                                                                                                                   |

## クロージャや関数値の型に `fails` を書くと型検査を通らない

| 項目       | 内容                                                                                                                                                                                  |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | ルールを `(Input, Call, mut Vec<Finding>) -> () fails { Refused }` の型の引数で受けると、`a closure type forwards fails E` で止まった。型エイリアスで名前を付けることもできなかった。 |
| 原因       | Blood 0.0.25 は、保存する関数値やクロージャの型に失敗の型を書けず、型エイリアスもない。                                                                                               |
| 避け方     | 受け取る関数は `-> Result<(), Refused>` を返す型にし、呼んだ側で `.Err` を `fail` に直す。型は毎回書き下す。                                                                          |
| 根拠       | https://github.com/masseater/vpa/pull/91 の `libs/vpa-lintframe/blood/frame.blood`                                                                                                    |

## 範囲外の添字などの罠（trap）は捕まえられず、どのルールで落ちたかが消える

| 項目       | 内容                                                                                                                                           |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | Rust のルールは panic を `catch_unwind` で捕まえてルール名を付けて返せたが、Blood のルールが罠に当たると、検査は罠のメッセージだけで失敗した。 |
| 原因       | Blood の罠は同じプロセスの中で捕まえる手段がない。                                                                                             |
| 避け方     | 扱えない入力はルールから `Refused` のような失敗の値で返し、枠の側でルール名を付ける。添字は範囲を確かめてから使う。                            |
| 根拠       | https://github.com/masseater/vpa/pull/91                                                                                                       |

## クラウドセッションで GitHub の `releases/latest` から blood を取ると 403 になる

| 項目       | 内容                                                                                                                                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | インストーラーが `https://api.github.com/repos/anomalyco/blood/releases/latest` を引いたところで 403 になり、blood を入れられなかった。                                                              |
| 原因       | クラウドセッションのプロキシが GitHub API のこの要求を通さなかった。版を名指しした資産の URL は取れた。推測を含む。                                                                                  |
| 避け方     | 版を指定して入れる。vpa を使うリポジトリは `vite.config.ts` の `dependencies` に `anomalyco/blood` を版と 4 プラットフォームの資産名で書き、`vpa-lock.json` に `SHA256SUMS.txt` の sha256 を入れる。 |
| 根拠       | https://github.com/masseater/vpa/pull/91 の `vite.config.ts` と `vpa-lock.json`                                                                                                                      |

## `workspace.blood` の `toolchain` と違う版の blood で動かすと CI が落ちる

| 項目       | 内容                                                                                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `toolchain: "0.0.25"` を書いたワークスペースでは、違う版の blood が固定された版への切り替えか拒否をし、版を取りに行けない CI では止まる。                             |
| 原因       | `toolchain` は blood の版の固定で、合わない版は自分では動かない。                                                                                                     |
| 避け方     | `toolchain` と同じ版を `dependencies` で入れ、`node_modules/.bin/blood` を使う。上げるときは `toolchain` と `dependencies` を同じ変更で上げ、`blood rewrite` で直す。 |
| 根拠       | https://github.com/anomalyco/blood#readme 、https://github.com/masseater/vpa/pull/91                                                                                  |

## 同じチェックアウトで blood を 2 つ同時に動かすと、先に始めた方が `superseded by a newer owner` で落ちる

| 項目       | 内容                                                                                                                                                                                                                                                                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | vpa の main の verify で、2 つのテストファイルが同じ Blood のプラグインを同時に `blood build` し、片方が `error: source was superseded by a newer owner (pid 12754, build)` で落ちた。空の `BLOOD_CACHE_DIR` で 2 つを同時に流すと手元でも再現した。                                                                                      |
| 原因       | Blood はチェックアウトごとの置き場に持ち主を 1 つしか持たず、後から始めたプロセスが前のプロセスを打ち切る。cargo のようにロックを待たない。                                                                                                                                                                                               |
| 避け方     | `blood build` を呼ぶ側でプロセスをまたぐロックを取り、持たれている間は待つ。vpa-lintframe は `@r_masseater/node-repo/local-state` の `once` を 200 ms おきに取り直している。この待ちは Effect の時計で進むので、`it.effect` のテストでは `layer(..., { excludeTestServices: true })` で流す。テスト用の時計のままだと待ちが進まず止まる。 |
| 根拠       | https://github.com/masseater/vpa/actions/runs/52249190434 、https://github.com/masseater/vpa/pull/96 、https://github.com/anomalyco/blood/blob/dev/compiler/drive/qv2/capture.blood の `qv2_target_cache_root`                                                                                                                            |

## Node.js のアドオンを callgrind で測ると、vp の node シムでは結果が空になる

| 項目       | 内容                                                                                                                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | `valgrind --tool=callgrind node ...` の結果ファイルに、アドオンの関数が 1 つも載らなかった。                                                                                                                              |
| 原因       | PATH の `node` は vp のシムで、本体の node を子プロセスで起こすため、valgrind はシムしか見ていない。                                                                                                                      |
| 避け方     | `/root/.local/share/vite-plus/js_runtime/node/<版>/bin/node` のように本体を直接指定する。Rust は `CARGO_PROFILE_RELEASE_STRIP=none`、Blood は `--symbols` で組み、`--toggle-collect` でアドオンの入口から下だけを数える。 |
| 根拠       | https://github.com/masseater/vpa/pull/93 の計測                                                                                                                                                                           |

## Blood 版が速く見えたら、先に Rust 側の標準ライブラリの処理を疑う

| 項目       | 内容                                                                                                                                                                                                                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 起きたこと | vpa-lintframe のテスト用ルールで Blood 版が Rust 版より 11〜13% 速く、命令数は 37% 少なかった。差のほとんどは文字列の検索で、Rust の `str::find`（Two-Way）が 128 M 命令、Blood の `find_in_slice`（SIMD）が 7.1 M 命令だった。JSON の読み取りは serde_json と Blood の std.json で同じくらいだった。 |
| 原因       | Rust の標準ライブラリで部分文字列を探す処理は SIMD を使わない。                                                                                                                                                                                                                                       |
| 避け方     | 関数ごとの命令数を callgrind で比べ、差が標準ライブラリにあれば Rust 側は `memchr::memmem` のような専用のクレートに替えてから比べ直す。vpa では書き戻した Rust 版が Blood 版より速くなった。                                                                                                          |
| 根拠       | https://github.com/masseater/vpa/pull/93                                                                                                                                                                                                                                                              |
