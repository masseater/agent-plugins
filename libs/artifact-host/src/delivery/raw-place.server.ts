import {
  Array as Arr,
  Clock,
  Duration,
  Effect,
  Number as Num,
  Option,
  Schema,
  String as Str,
  pipe,
} from "effect";

import { sealing, settings } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import type { Artifact, ArtifactRevision } from "#/store/index.server.ts";

/** @hime5 artifact-host.delivery.raw-place.pass-content */
const PassContent = Schema.Struct({ slug: Schema.String, revision: Schema.Finite });

/** @hime5 artifact-host.delivery.raw-place.view-pass */
export const viewPass = sealing("view", PassContent);

/** @hime5 artifact-host.delivery.raw-place.pass-hours */
const PASS_HOURS = 6;

/** @hime5 artifact-host.delivery.raw-place.pass-window */
const PASS_WINDOW = Duration.toMillis(Duration.hours(PASS_HOURS));

/** @hime5 artifact-host.delivery.raw-place.pass-windows */
const PASS_WINDOWS = 2;

/** @hime5 artifact-host.delivery.raw-place.pass-expiry */
const passExpiry = Clock.currentTimeMillis.pipe(
  Effect.map((now) => (Math.floor(now / PASS_WINDOW) + PASS_WINDOWS) * PASS_WINDOW),
);

/** @hime5 artifact-host.delivery.raw-place.pass-mark */
const PASS_MARK = "~";

/** @hime5 artifact-host.delivery.raw-place.raw-place */
export type RawPlace = Readonly<{
  slug: string;
  revision: Option.Option<number>;
  pass: Option.Option<string>;
  path: string;
  base: string;
}>;

/** @hime5 artifact-host.delivery.raw-place.raw-root */
type RawRoot = Pick<RawPlace, "revision" | "slug"> &
  Readonly<{ root: string; rest: readonly string[] }>;

const rootUrl = (slug: string, revision: number): Effect.Effect<string, never, Host> =>
  settings.pipe(
    Effect.map(({ appUrl, contentDomain }) =>
      Option.match(contentDomain, {
        onNone: () => `${appUrl}/raw/${slug}/${revision}/`,
        onSome: (domain) => `https://${revision}-${slug}.${domain}/`,
      }),
    ),
  );

export const frameUrl = (
  { slug }: Pick<Artifact, "slug">,
  { number }: Pick<ArtifactRevision, "number">,
): Effect.Effect<string, never, Host> =>
  Effect.gen(function* signUrl() {
    const root = yield* rootUrl(slug, number);
    const expiresAt = yield* passExpiry;
    const pass = yield* viewPass.sealUntil({ slug, revision: number }, expiresAt);
    return `${root}${PASS_MARK}${pass}/`;
  });

const decoded = (segments: readonly string[]): Option.Option<string> =>
  pipe(
    segments,
    Arr.map((segment) => Option.liftThrowable(decodeURIComponent)(segment)),
    Option.all,
    Option.map(Arr.join("/")),
  );

const placeIn = ({ root, rest, ...found }: RawRoot): Option.Option<RawPlace> => {
  const [first = "", ...others] = rest;
  if (pipe(first, Str.startsWith(PASS_MARK))) {
    const pass = Option.some(pipe(first, Str.slice(PASS_MARK.length)));
    return decoded(others).pipe(
      Option.map((path) => ({ ...found, pass, path, base: `${root}${first}/` })),
    );
  }
  return decoded(rest).pipe(
    Option.map((path) => ({ ...found, pass: Option.none(), path, base: root })),
  );
};

const segmentsOf = ({ pathname }: URL): readonly string[] =>
  pipe(pathname, Str.slice("/".length), Str.split("/"));

export const placeOnApp = (url: URL): Option.Option<RawPlace> => {
  const [mark, slug = "", version = "", ...rest] = segmentsOf(url);
  if (mark !== "raw") {
    return Option.none();
  }
  const revision = Num.parse(version);
  if (Option.isNone(revision) && version !== "latest") {
    return Option.none();
  }
  return placeIn({ slug, revision, root: `${url.origin}/raw/${slug}/${version}/`, rest });
};

export const placeOnContentDomain = (url: URL, domain: string): Option.Option<RawPlace> => {
  const label = pipe(url.hostname, Str.takeLeft(url.hostname.length - `.${domain}`.length));
  const [version, ...words] = pipe(label, Str.split("-"));
  return Num.parse(version).pipe(
    Option.flatMap((revision) =>
      placeIn({
        slug: pipe(words, Arr.join("-")),
        revision: Option.some(revision),
        root: `${url.origin}/`,
        rest: segmentsOf(url),
      }),
    ),
  );
};
