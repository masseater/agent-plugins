---
name: tuning-page
description: ゲームの数値を、持ち主が本物の動きを見ながらつまみで決められる調整画面にして Artifact で渡す。「慣性が効かなさすぎる」「突進が速すぎる」のような手触りの感想をもらったとき、速さや距離、硬直、ダメージの値を決めるとき、機体やキャラクターの間に差を付けるときに使う。
---

# tuning-page

手触りの感想には、直すべき値の名前が入っていない。「慣性が効かなさすぎる」と言われて減速の値を推測で直しても、原因が出だしの速さにあれば感想は変わらず、外れた値だけがゲームに残る。調整用の画面を渡したときも、つまみの名前が変数名のままだったり、動きがゲームの計算の写しだったりすると、持ち主が画面で決めた手触りをゲームで再現できない。

持ち主は感想で使った言葉のつまみを動かし、本物のゲームの動きをいまの値と見比べて値を決める。決まった値がそのままゲームに入り、同じ URL の画面がその値を基準に次の調整を受け付ける状態を保つ。

## 前提

- <skill:cogload#cognitive-load>

## つまみの決め方

| 決めること   | 放っておくと                                                               | 採る形                                                                                                                                            |
| ------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 名前         | 変数名が並び、どれを動かせば感想どおりになるのか持ち主に分からない         | 持ち主が感想で使った言葉を名前にし、1 つの言葉に 1 つのつまみを当てる。1 つ動かすと別の手触りまで変わる計算は、先にゲームの側を書き換えて切り離す |
| 単位         | 「1 コマに 4% 減る」のような内部の値からは手触りを想像できない             | 「1 秒後に残る勢い」「止まるまでの m」のように、動きを見て確かめられる量へ `to` と `from` で換算する                                              |
| 数           | 触るうちに原因の見立てが変わり、値が足りないたびに画面の作り直しを頼まれる | 感想に出ていなくても、同じ動きに効く値を最初から全部出す。めったに触らない値は `fine` で畳む                                                      |
| 組で効く値   | 片方だけを動かすと大小が逆転し、動きが壊れる                               | 片方を「もう片方に足す量」か「真ん中を 100 とした %」で出し、どう動かしても成り立つようにする                                                     |
| 対象ごとの差 | 機体の数だけ同じ操作を繰り返さないと、全体の傾向を変えられない             | 対象ごとの値は `own` にして真ん中に対する % で持ち、真ん中の値と差の大きさを全員に効くつまみにする                                                |
| 範囲         | 近い値しか試せず、良し悪しを感じ取れない                                   | いまの値の半分から 2 倍までは必ず動かせるようにする                                                                                               |
| 案           | 1 つずつ動かしていると、離れた組み合わせが試されない                       | 「全体を遅く」「差を倍に」のように、変わる内容を名前にした案を `presets` に並べる                                                                 |

## 動く実物の作り方

場面の動きと測定には、ゲームのコードを import して本物の計算を使う。計算を書き写すと、ゲームの側を直した日から画面がずれていく。

| 部分   | 採る形                                                                                                                                                                                          |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 場面   | 止まった敵、横へ逃げる敵、ぎりぎりの距離のように、手触りの良し悪しが分かれる状況を `scenes` に並べる。ページを開いた瞬間から繰り返し動かし、`keys` を渡して持ち主が自分でも操作できるようにする |
| 測定   | 距離、秒、割合など、動きと照らし合わせられる量を `rows` に並べる。対象が 3 つ以上あれば全員の中での位置も帯で並ぶので、似すぎた値が見つかる                                                     |
| グラフ | 速さの移り変わりのように形で分かるものを `plot` に描く。つまみに当たる点を `grips` に入れると、線の上の点を引いて値を変えられる                                                                 |
| 地図   | 対象が多く、2 つの値の組み合わせで性格が決まるなら `map` に全員を置く。持ち主が手触りを知っている例を `marks` に入れて目印にする                                                                |

## 定義ファイル

画面の部品は [`panel.html`](assets/panel.html) がすべて持っている。書くのは、次の `Tuner` を default export する TypeScript のモジュールと、`stage` が読み込む `Stage` のモジュールだけである。どちらもゲームのリポジトリに置き、次の調整でも直して使う。調整の画面をゲームの中には足さない。

```ts
interface Tuner {
  title: string;
  theme?: { back: string; text: string; main: string; sub: string; font?: string }; // ゲームの画面から取った CSS の色
  everyone?: string; // 全員に効くつまみの見出し。省くと「全員」
  keys?: [code: string, name: string][]; // ["KeyW", "前"] など。同じ code の keydown と keyup を送るボタンも画面に出る
  targets: { id: string; name: string; of?: string }[]; // 値を持つ対象。of は、自分の値がないときに受け継ぐ対象
  groups: Group[];
  stage?: () => Promise<Stage>; // () => import("./stage.ts")。省くと、グラフと表が主役の画面になる
  omit?: string[]; // ページから外す拡張子。使わない音楽など
}

interface Group {
  id: string;
  name: string;
  knobs: Knob[];
  measure(target: string): Measured; // いまの値でゲームの計算を走らせる。つまみを引くたびに走るので、数ミリ秒で終える
  scenes?: { id: string; name: string }[];
  presets?: { name: string; at: Record<string, number> }[]; // つまみの id と、画面に出る値。書かないつまみは既定に戻る
  map?: {
    x: string; // つまみの id
    y: string;
    ends: [left: string, right: string, bottom: string, top: string];
    marks?: { name: string; x: number; y: number }[];
  };
}

interface Knob {
  id: string;
  name: string;
  unit?: string;
  help?: string;
  min: number; // min、max、step は、画面に出る値で書く
  max: number;
  step: number;
  own?: boolean; // 対象ごとに持つ値
  fine?: boolean; // 「細かい値」に畳む
  idle?(target: string): boolean; // 効かない対象では隠す
  get(target: string): number | undefined; // ゲームが持つ値
  set(raw: number | undefined, target: string): void; // ゲームが毎コマ読む場所へ書く。undefined は of のある対象にだけ渡り、自分の値を消す
  to?(raw: number, target: string): number; // ゲームが持つ値から、画面に出る値へ
  from?(shown: number, target: string): number; // to の逆
}

interface Measured {
  rows: [name: string, value: number, unit?: string, digits?: number][];
  plot?: {
    x: string; // 横軸の単位
    y: string;
    note?: string;
    lines: { name?: string; kind?: "sub" | "dash"; points: [number, number][] }[]; // 名前のない線は、直前の線の続き
    grips?: { knob: string; at: [number, number]; way: "x" | "y" }[]; // way は、引くと動く向き
  };
}

interface Stage {
  open(box: HTMLElement, target: string, progress: (part: number) => void): Promise<void>;
  play(scene: string, group: string): void; // 場面を頭から繰り返す。"hand" なら持ち主の操作で動かす
  tick(): void; // 1/60 秒進める
  draw(between: number): void; // 前のコマから次のコマまでの割合を受け取って描く
  meter?(): [value: string, unit: string, what: string][]; // 場面の上に出す、その場の測定値
}
```

## 組み立てて渡す

感想をもらったら、認識を合わせる質問や説明を挟まずに、動く画面を先に渡す。

```sh
node ${CLAUDE_SKILL_DIR}/scripts/build-tuning-page.ts <定義ファイル> <出力先>
```

Vite で組んだブラウザのゲームを、ゲーム自身の設定で組み立てる。できたページを Chromium で開き、全員のすべてのつまみを動かして確かめる。動かしても結果が変わらないつまみや文字のはみ出しが `findings` に出たら、定義を直してなくなるまで繰り返す。通ったあとは `pictures` の画像をすべて見て、本物の場面が動いていることと、グラフの点と名前が読めることを確かめる。

`<出力先>/page` のファイルをすべて Artifact で公開し、機能に `db` と `comments` を宣言する。宣言がないと、「この値に決める」を押しても値のコピーしかできない。同じ題材の画面が公開済みなら、その URL を更新する。

値をこちらで決めるように任されたら、いまの値での測定が全員分入った `rows.json` を読み、差のない行と、役割と逆に並んだ行から直す。入れたあとに組み立て直した画面を渡すと、持ち主はその続きから動かせる。

画面の余白や色を決めるときは、この画面を使わずに <skill:mstyle#build-ui> の手順に従う。

## ユースケース

- [`apply-pick`](usecases/apply-pick.md)。持ち主が調整画面で決めた値をゲームへ入れ、画面を新しい値で出し直す

選んだ手順も読むこと。
