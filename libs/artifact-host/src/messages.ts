import { defineMessages, pluralMessage } from "@r_masseater/plover";
import type { verbatim } from "@r_masseater/plover";

/**
 * @hime5 artifact-host.messages.messages
 * @stability experimental
 */
export const messages = defineMessages({
  locales: ["en", "ja"],
  defaultLocale: "en",
  messages: {
    shelf: { en: "Artifacts", ja: "Artifact" },
    shelfDescription: {
      en: "Pages your agents published, newest first.",
      ja: "AI が公開したページの一覧。",
    },
    artifactDescription: {
      en: "A page an agent published for review.",
      ja: "AI がレビューのために公開したページ。",
    },
    notFound: { en: "Not found", ja: "見つかりません" },
    notFoundDescription: {
      en: "This page does not exist, or you do not have access to it.",
      ja: "このページは無いか、見る権限がありません。",
    },
    signIn: { en: "Sign in", ja: "ログイン" },
    untitled: { en: "Artifact", ja: "Artifact" },

    search: { en: "Search", ja: "探す" },
    searchLabel: { en: "Search by title or project", ja: "題名かプロジェクトで探す" },
    noArtifacts: { en: "No artifacts found", ja: "Artifact はありません" },
    waiting: { en: "Waiting for review", ja: "返事待ち" },
    approved: { en: "Approved", ja: "承認済み" },
    approvedWithNotes: { en: "Approved with notes", ja: "メモ付きで承認済み" },
    sentBack: { en: "Sent back", ja: "差し戻し済み" },
    openComments: {
      en: pluralMessage("count", { one: "{$count} open comment", other: "{$count} open comments" }),
      ja: pluralMessage("count", { other: "未解決のコメント {$count} 件" }),
    },
    version: { en: "Version {$number}", ja: "版 {$number}" },
    latestVersion: { en: "Version {$number} (latest)", ja: "版 {$number}（最新）" },
    keys: { en: "Keys for agents", ja: "AI の鍵" },
    allArtifacts: { en: "All artifacts", ja: "一覧へ戻る" },

    madeBy: { en: "Made by {$name}", ja: "{$name} が作成" },
    versions: { en: "Versions", ja: "版" },
    compare: { en: "Compare with this version", ja: "この版と比べる" },
    restore: { en: "Restore this version", ja: "この版へ戻す" },
    titleMenu: { en: "Details and versions", ja: "題名のメニューと版" },

    comment: { en: "Comment", ja: "コメントする" },
    stopCommenting: { en: "Stop commenting", ja: "コメントを終える" },
    pickPlace: {
      en: "Select a place on the page to comment on. Press Escape to stop.",
      ja: "コメントする場所を選んでください。Escape で終わります。",
    },
    writeComment: { en: "Write a comment", ja: "コメントを書く" },
    sendToAgent: { en: "Send to the agent", ja: "AI に送る" },
    send: { en: "Send", ja: "送る" },
    close: { en: "Close", ja: "閉じる" },
    reply: { en: "Reply", ja: "返信する" },
    resolve: { en: "Resolve", ja: "解決にする" },
    reopen: { en: "Reopen", ja: "未解決に戻す" },
    resolved: { en: "Resolved", ja: "解決済み" },
    sentToAgent: { en: "Sent to the agent", ja: "AI に送信済み" },
    openComment: { en: "Open the comment", ja: "コメントを開く" },
    allComments: { en: "All comments", ja: "すべてのコメント" },
    noComments: { en: "No comments yet", ja: "コメントはまだありません" },
    wholePage: { en: "Whole page", ja: "ページ全体" },

    review: { en: "Review", ja: "判定" },
    approve: { en: "Approve", ja: "承認" },
    approveWithNotes: { en: "Approve with notes", ja: "メモを付けて承認" },
    sendBack: { en: "Send back", ja: "差し戻し" },
    note: { en: "Note", ja: "メモ" },
    noteRequired: { en: "Write a note", ja: "メモを書いてください" },
    decidedBy: { en: "{$name}, {$when}", ja: "{$name}、{$when}" },

    share: { en: "Share", ja: "共有" },
    whoCanSee: { en: "Who can see it", ja: "見られる人" },
    onlyMe: { en: "Only me", ja: "自分だけ" },
    anyoneWithLink: { en: "Anyone with the link", ja: "リンクを知る人" },
    chosenPeople: { en: "People I choose", ja: "指定した人" },
    emails: { en: "Email addresses, one per line", ja: "メールアドレス（1 行に 1 つ）" },
    alwaysLatest: { en: "Always share the latest version", ja: "いつも最新の版を見せる" },
    sharedVersion: { en: "Version to share", ja: "見せる版" },
    save: { en: "Save", ja: "保存" },
    copyLink: { en: "Copy link", ja: "リンクをコピー" },
    copyKey: { en: "Copy key", ja: "鍵をコピー" },
    otherAnswer: { en: "Another answer", ja: "ほかの答え" },
    copied: { en: "Copied", ja: "コピーしました" },

    comparing: {
      en: "Comparing version {$before} with version {$after}",
      ja: "版 {$before} と版 {$after} を比べる",
    },
    backToPage: { en: "Back to the page", ja: "ページへ戻る" },

    keysDescription: {
      en: "Keys that let agents publish pages and read feedback.",
      ja: "AI がページを公開し、返事を読むための鍵。",
    },
    noKeys: { en: "No keys yet", ja: "鍵はまだありません" },
    keyName: { en: "Name", ja: "名前" },
    keyNameRequired: { en: "Enter a name", ja: "名前を入力してください" },
    scope: { en: "Can do", ja: "できること" },
    scopeAgent: { en: "Publish and read feedback", ja: "公開と返事の読み取り" },
    scopeOwner: { en: "Everything the owner can", ja: "持ち主と同じことすべて" },
    scopeReadonly: { en: "Read only", ja: "読み取りだけ" },
    makeKey: { en: "Make a key", ja: "鍵を作る" },
    newKey: {
      en: "Copy this key now. It is not shown again.",
      ja: "この鍵は今だけ表示されます。コピーしてください。",
    },
    stopKey: { en: "Stop", ja: "止める" },
    stopKeyTitle: { en: "Stop this key?", ja: "この鍵を止めますか？" },
    stopKeyDescription: {
      en: "Agents that use it lose access at once.",
      ja: "この鍵を使う AI はすぐに使えなくなります。",
    },
  },
});

/** @stability experimental */
export type LocalizedText = ReturnType<typeof verbatim>;
