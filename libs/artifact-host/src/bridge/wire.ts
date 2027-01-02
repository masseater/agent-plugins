import { Array as Arr, Effect, MutableRef, Option, Schedule, pipe } from "effect";
import type { Cause } from "effect";

import type { FrameNews, FrameOrders } from "#/contract/index.ts";

export type Orders = typeof FrameOrders.Type;

export type News = typeof FrameNews.Type;

/** @hime5 artifact-host.bridge.wire.patience */
const PATIENCE = "250 millis";

/** @hime5 artifact-host.bridge.wire.offer */
const OFFER = "artifact-frame";

/** @hime5 artifact-host.bridge.wire.surface */
export type Surface = Readonly<{ page: Document; tell: (news: News) => void }>;

/** @hime5 artifact-host.bridge.wire.line */
type Line = Surface &
  Readonly<{
    onOrders: (follow: (orders: Orders) => void) => Effect.Effect<void, Cause.TimeoutError>;
  }>;

const scriptOrigin = ({ currentScript }: Document): Option.Option<string> =>
  pipe(
    Option.liftPredicate(
      currentScript,
      (script): script is HTMLScriptElement => script instanceof HTMLScriptElement,
    ),
    Option.map(({ src }) => new URL(src).origin),
  );

const portFor = (
  origin: string,
  hear: (port: MessagePort, orders: Orders) => void,
): Effect.Effect<MessagePort> =>
  Effect.callback<MessagePort>((answered) => {
    const { port1, port2 } = new MessageChannel();
    port1.addEventListener("message", ({ data }: MessageEvent<Orders>) => {
      hear(port1, data);
      answered(Effect.succeed(port1));
    });
    port1.start();
    parent.postMessage(OFFER, origin, [port2]);
  });

export const viewerLine = (page: Document, isFramed: boolean): Line => {
  const line = MutableRef.make(Option.none<MessagePort>());
  const held = MutableRef.make<readonly News[]>([]);
  const viewer = pipe(
    scriptOrigin(page),
    Option.filter(() => isFramed),
  );
  const tell = (news: News): void => {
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
  const onOrders = (follow: (orders: Orders) => void): Effect.Effect<void, Cause.TimeoutError> =>
    Option.match(viewer, {
      onNone: () => Effect.void,
      onSome: (origin) =>
        portFor(origin, (port, orders) => {
          speakThrough(port);
          follow(orders);
        }).pipe(Effect.timeout(PATIENCE), Effect.retry(Schedule.forever), Effect.asVoid),
    });
  return { page, tell, onOrders };
};
