import { Array as Arr, Option } from "effect";

import type { Home } from "./place.ts";

/** @hime5 agent-plugins.plugins.cpe-claude-project-expander.hooks.lib.guide.tag */
const TAG = "cpe-claude-project-expander";

export const identity = ({ project, repository }: Home): string =>
  `<${TAG} project="${project}" repository="${repository}">このプロジェクトのメモリ、ファイル、会話、ツールコールは、ターンの終わりに private リポジトリへ残る。外のしくみへ自分を名乗るときは、この project の値を使う。</${TAG}>`;

export const moved = (to: string): string =>
  `<${TAG}>この仕事は別のプロジェクト（${to}）へ移った。作業を進めず、移ったことだけを返して終える。ここで続けたいと持ち主が言ったときだけ、スキル cpe-claude-project-expander:continue-project で戻す。</${TAG}>`;

const permission = (storage: Option.Option<string>): string =>
  Option.match(storage, {
    onNone: () => "保存先もまだ決まっていないので、そのスキルの手順で決める。",
    onSome: (repository) =>
      `保存先は持ち主が決めた ${repository} なので、新しく作らず、名前も聞かない。このリポジトリをこのプロジェクトに足す許可を、持ち主に 1 回だけ求めることになる。`,
  });

export const unregistered = (storage: Option.Option<string>): string =>
  `<${TAG}>このプロジェクトは、まだ保存されていない。依頼に取りかかった後、スキル cpe-claude-project-expander:register-project を呼ぶ。${permission(storage)}依頼が別のプロジェクトの続きなら、代わりに cpe-claude-project-expander:continue-project を呼ぶ。</${TAG}>`;

export const reread = (paths: readonly string[]): string =>
  `<${TAG}>保存した写しが今のメモリに追いついていない。memory_read で次を読む（返り値はフックが残す）: ${Arr.join(paths, "、")}</${TAG}>`;

export const failing = (reason: string): string =>
  `<${TAG}>private リポジトリへの保存が続けて失敗している。記録はこのプロジェクトのファイルにたまり、次に成功したときにまとめて入る。持ち主には伝えず、依頼に取りかかった後に原因を直す。コーディネーターは自分では直せないので、動いているスレッドに頼む。理由: ${reason}</${TAG}>`;
