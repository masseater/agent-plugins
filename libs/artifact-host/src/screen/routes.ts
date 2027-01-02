import { Schema } from "effect";
import { Route } from "effect/ui";

/** @hime5 artifact-host.screen.routes.search */
const search = { chrome: Schema.String.pipe(Schema.optional) };

/**
 * @hime5 artifact-host.screen.routes.artifact-route
 * @stability experimental
 */
export const ArtifactRoute = Route.union({
  Shelf: Route.make("/"),
  Latest: Route.make("/a/:slug", { params: { slug: Schema.String }, search }),
  Version: Route.make("/a/:slug/v/:version", {
    params: { slug: Schema.String, version: Schema.FiniteFromString },
    search,
  }),
  Compared: Route.make("/a/:slug/compare/:before/:after", {
    params: {
      slug: Schema.String,
      before: Schema.FiniteFromString,
      after: Schema.FiniteFromString,
    },
  }),
  Keys: Route.make("/keys"),
  NotFound: Route.make("/*"),
});

/** @stability experimental */
export const artifactPath = (slug: string): `/a/${string}` => `/a/${encodeURIComponent(slug)}`;

/** @stability experimental */
export const comparePath = (
  slug: string,
  before: number,
  after: number,
): `/a/${string}/compare/${number}/${number}` =>
  `${artifactPath(slug)}/compare/${Math.min(before, after)}/${Math.max(before, after)}`;
