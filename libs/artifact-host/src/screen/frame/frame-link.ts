import {
  Array as Arr,
  Effect,
  MutableRef,
  Option,
  Predicate,
  Record as Rec,
  Schema,
  Stream,
  pipe,
} from "effect";
import { Mount } from "effect/ui";

import { FrameNews, FrameOrders } from "#/contract/index.ts";

/** @hime5 artifact-host.screen.frame-link.news */
export type News = typeof FrameNews.Type;

/** @hime5 artifact-host.screen.frame-link.kept */
type Kept = Readonly<{ _tag: "Kept"; values: Readonly<Record<string, unknown>> }>;

/** @hime5 artifact-host.screen.frame-link.batch */
const BATCH = { size: 100, within: "400 millis" } as const;

const decodeNews = Schema.decodeUnknownOption(FrameNews);

const newsIn = (data: unknown): Option.Option<News> =>
  pipe(
    Option.liftPredicate(data, Predicate.hasProperty("news")),
    Option.flatMap(({ news }) => decodeNews(news)),
  );

const newsFrom = (frame: HTMLIFrameElement): Stream.Stream<News> =>
  Stream.fromEventListener<MessageEvent>(globalThis, "message").pipe(
    Stream.filter(({ source }) => source === frame.contentWindow),
    Stream.map(({ data }) => newsIn(data)),
    Stream.filter(Option.isSome),
    Stream.map(({ value }) => value),
    Stream.filter(
      (news) => !Predicate.isTagged(news, "Answered") || navigator.userActivation.isActive,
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
  (frame: HTMLIFrameElement, { orders: first }, changes) => {
    const latest = MutableRef.make(first);
    const send = Effect.sync(() => {
      Option.map(Option.fromNullOr(frame.contentWindow), (inside) => {
        inside.postMessage({ orders: latest.current }, "*");
      });
    });
    const sent = changes.pipe(
      Stream.tap(({ orders }) =>
        Effect.sync(() => MutableRef.set(latest, orders)).pipe(Effect.andThen(send)),
      ),
      Stream.drain,
    );
    const heard = newsFrom(frame).pipe(
      Stream.tap((news) => Effect.when(send, Effect.succeed(Predicate.isTagged(news, "Ready")))),
      Stream.filter(
        (news) => !Predicate.isTagged(news, "Ready") && !Predicate.isTagged(news, "StateChanged"),
      ),
      Stream.map(placedBy(frame)),
    );
    const parts: readonly Stream.Stream<Kept | News>[] = [sent, heard, keptBy(newsFrom(frame))];
    return Stream.mergeAll(parts, { concurrency: "unbounded" });
  },
);
