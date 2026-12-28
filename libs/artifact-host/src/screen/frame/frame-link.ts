import {
  Array as Arr,
  Effect,
  Option,
  Predicate,
  Queue,
  Record as Rec,
  Schema,
  Stream,
  pipe,
} from "effect";
import { Mount } from "effect/ui";

import { FrameNews, FrameOrders } from "#/contract/index.ts";

export type News = typeof FrameNews.Type;

/** @hime5 artifact-host.screen.frame-link.kept */
type Kept = Readonly<{ _tag: "Kept"; values: Readonly<Record<string, unknown>> }>;

/** @hime5 artifact-host.screen.frame-link.batch */
const BATCH = { size: 100, within: "400 millis" } as const;

const decodeNews = Schema.decodeUnknownOption(FrameNews);

const isAllowed = (news: News): boolean =>
  !Predicate.isTagged(news, "Answered") || navigator.userActivation.isActive;

const portsFrom = (frame: HTMLIFrameElement): Stream.Stream<MessagePort> =>
  Stream.fromEventListener<MessageEvent>(globalThis, "message").pipe(
    Stream.filter(({ source }) => source === frame.contentWindow),
    Stream.flatMap(({ ports }) => Stream.fromIterable(ports)),
  );

const newsThrough = (port: MessagePort): Stream.Stream<News> =>
  Stream.callback<News>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        port.addEventListener("message", ({ data }: MessageEvent<unknown>) => {
          pipe(
            decodeNews(data),
            Option.filter(isAllowed),
            Option.map((news) => Queue.offerUnsafe(queue, news)),
          );
        });
        port.start();
      }),
      () =>
        Effect.sync(() => {
          port.close();
        }),
    ),
  );

const placedBy =
  (frame: HTMLIFrameElement) =>
  (news: News): News => {
    if (!Predicate.isTagged(news, "Picked") && !Predicate.isTagged(news, "Opened")) {
      return news;
    }
    const { left, top } = frame.getBoundingClientRect();
    const { x, y, width, height } = news.rect;
    return { ...news, rect: { x: x + left, y: y + top, width, height } };
  };

const keptBy = (news: Stream.Stream<News>): Stream.Stream<Kept> =>
  news.pipe(
    Stream.filter((one) => Predicate.isTagged(one, "StateChanged")),
    Stream.groupedWithin(BATCH.size, BATCH.within),
    Stream.map((changes) => ({
      _tag: "Kept",
      values: pipe(
        changes,
        Arr.map(({ key, value }) => [key, value] as const),
        Rec.fromEntries,
      ),
    })),
  );

/**
 * @hime5 artifact-host.screen.frame-link.frame-link
 * @stability experimental
 */
export const FrameLink = Mount.makeStream(
  "ArtifactFrame",
  { args: { orders: FrameOrders } },
  (frame: HTMLIFrameElement, _args, changes) => {
    const told = portsFrom(frame).pipe(
      Stream.map((port) => {
        const sent = changes.pipe(
          Stream.tap(({ orders }) =>
            Effect.sync(() => {
              port.postMessage(orders);
            }),
          ),
          Stream.drain,
        );
        return Stream.mergeAll([newsThrough(port), sent], { concurrency: "unbounded" });
      }),
      Stream.flatten({ concurrency: "unbounded" }),
    );
    return told.pipe(
      Stream.share({ capacity: "unbounded" }),
      Effect.map((news) => {
        const heard = news.pipe(
          Stream.filter((one) => !Predicate.isTagged(one, "StateChanged")),
          Stream.map(placedBy(frame)),
        );
        const parts: readonly Stream.Stream<Kept | News>[] = [heard, keptBy(news)];
        return Stream.mergeAll(parts, { concurrency: "unbounded" });
      }),
      Stream.unwrap,
    );
  },
);
