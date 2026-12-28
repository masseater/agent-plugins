import { Array as Arr, Effect, MutableRef, Option, Schedule, pipe } from "effect";

import type { FrameNews, FrameOrders } from "#/contract/index.ts";

export type Orders = typeof FrameOrders.Type;

type News = typeof FrameNews.Type;

/** @hime5 artifact-host.bridge.wire.patience */
const PATIENCE = "250 millis";

/** @hime5 artifact-host.bridge.wire.offer */
const OFFER = "artifact-frame";

/** @hime5 artifact-host.bridge.wire.line */
const line = MutableRef.make(Option.none<MessagePort>());

/** @hime5 artifact-host.bridge.wire.held */
const held = MutableRef.make<readonly News[]>([]);

export const tell = (news: News): void => {
  Option.match(line.current, {
    onNone: () => {
      MutableRef.update(held, Arr.append(news));
    },
    onSome: (port) => {
      port.postMessage(news);
    },
  });
};

const speakThrough = (port: MessagePort): void => {
  MutableRef.set(line, Option.some(port));
  for (const news of MutableRef.getAndSet(held, [])) {
    port.postMessage(news);
  }
};

const viewerOrigin = (): Option.Option<string> =>
  pipe(
    Option.liftPredicate(
      document.currentScript,
      (script): script is HTMLScriptElement => script instanceof HTMLScriptElement,
    ),
    Option.filter(() => parent !== globalThis.window),
    Option.map(({ src }) => new URL(src).origin),
  );

/** @hime5 artifact-host.bridge.wire.viewer */
const viewer = viewerOrigin();

export const onOrders = (follow: (orders: Orders) => void): void => {
  const offer = (origin: string): Effect.Effect<MessagePort> =>
    Effect.callback<MessagePort>((answered) => {
      const { port1, port2 } = new MessageChannel();
      port1.addEventListener("message", ({ data }: MessageEvent<Orders>) => {
        speakThrough(port1);
        follow(data);
        answered(Effect.succeed(port1));
      });
      port1.start();
      parent.postMessage(OFFER, origin, [port2]);
    });
  if (Option.isSome(viewer)) {
    offer(viewer.value).pipe(
      Effect.timeout(PATIENCE),
      Effect.retry(Schedule.forever),
      Effect.runFork,
    );
  }
};
