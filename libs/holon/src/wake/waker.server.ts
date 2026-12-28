import { Array as Arr, Context, Effect } from "effect";

import type { WakeNotice } from "#/contract/index.ts";

type Notice = typeof WakeNotice.Type;

export class Waker extends Context.Service<
  Waker,
  Readonly<{ wake: (notice: Notice) => Effect.Effect<void> }>
>()("@r_masseater/holon/wake/waker.server/Waker") {}

export const wake = ({
  id,
  notify,
  project,
}: Readonly<{ id: string; notify: readonly string[]; project: string | null }>): Effect.Effect<
  void,
  never,
  Waker
> =>
  Waker.pipe(
    Effect.flatMap((waker) => {
      if (Arr.isReadonlyArrayNonEmpty(notify)) {
        return waker.wake({ id, notify, project });
      }
      return Effect.void;
    }),
  );
