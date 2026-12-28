import { Array as Arr, pipe } from "effect";

import type { FrameOrders } from "#/contract/index.ts";
import { messages } from "#/messages.ts";
import { signedStamp } from "#/screen/words/index.ts";
import type { ArtifactView } from "#/view/index.ts";

const { text } = messages;

/** @hime5 artifact-host.screen.orders.orders */
type Orders = typeof FrameOrders.Type;

type Shown = typeof ArtifactView.Type;

/** @hime5 artifact-host.screen.orders.wanted */
type Wanted = Pick<Orders, "annotating" | "compared" | "outlining" | "shown">;

const marksOf = ({ threads }: Shown): Orders["marks"] =>
  pipe(
    threads,
    Arr.flatMap(({ threadId, anchor, resolved }) =>
      pipe(
        Arr.fromNullishOr(anchor),
        Arr.map((found) => ({ threadId, anchor: found, label: text("openComment"), resolved })),
      ),
    ),
  );

/** @stability experimental */
export const ordersFor = (shown: Shown, wanted: Wanted): Orders => ({
  ...wanted,
  words: { freeText: text("otherAnswer"), send: text("send") },
  state: shown.state,
  answers: pipe(
    shown.answers,
    Arr.map(({ questionKey, chosenValue, decidedBy, decidedAt }) => ({
      questionKey,
      chosenValue,
      caption: signedStamp(decidedBy, decidedAt, shown.timeZone),
    })),
  ),
  canAnswer: shown.role !== "viewer" && !wanted.outlining,
  marks: marksOf(shown),
});
