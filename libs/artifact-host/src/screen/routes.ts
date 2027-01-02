/** @stability experimental */
export const artifactPath = (slug: string): `/a/${string}` => `/a/${encodeURIComponent(slug)}`;

/** @stability experimental */
export const comparePath = (
  slug: string,
  before: number,
  after: number,
): `/a/${string}/compare/${number}/${number}` =>
  `${artifactPath(slug)}/compare/${Math.min(before, after)}/${Math.max(before, after)}`;
