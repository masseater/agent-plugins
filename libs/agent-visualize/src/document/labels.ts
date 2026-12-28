/** @hime5 agent-visualize.document.labels.callout-kind */
export type CalloutKind = "note" | "tip" | "important" | "warning" | "caution";

/** @hime5 agent-visualize.document.labels.labels */
export interface Labels {
  readonly lang: string;
  readonly callouts: Readonly<Record<CalloutKind, string>>;
  readonly footnotes: string;
  readonly backToText: string;
  readonly pages: string;
  readonly here: string;
  readonly onThisPage: string;
  readonly neighbours: string;
  readonly previous: string;
  readonly next: string;
  readonly sidebar: string;
  readonly theme: string;
  readonly search: string;
  readonly noMatches: string;
}

/** @hime5 agent-visualize.document.labels.japanese */
export const JAPANESE: Labels = {
  lang: "ja",
  callouts: {
    note: "メモ",
    tip: "ヒント",
    important: "重要",
    warning: "注意",
    caution: "警告",
  },
  footnotes: "脚注",
  backToText: "本文へ戻る",
  pages: "ページ一覧",
  here: "現在地",
  onThisPage: "このページ",
  neighbours: "前後のページ",
  previous: "前へ",
  next: "次へ",
  sidebar: "サイドバー",
  theme: "明るさ",
  search: "検索",
  noMatches: "見つかりません",
};

/** @hime5 agent-visualize.document.labels.english */
export const ENGLISH: Labels = {
  lang: "en",
  callouts: {
    note: "Note",
    tip: "Tip",
    important: "Important",
    warning: "Warning",
    caution: "Caution",
  },
  footnotes: "Footnotes",
  backToText: "Back to the text",
  pages: "Pages",
  here: "You are here",
  onThisPage: "On this page",
  neighbours: "Previous and next page",
  previous: "Previous",
  next: "Next",
  sidebar: "Sidebar",
  theme: "Theme",
  search: "Search",
  noMatches: "No matches",
};
