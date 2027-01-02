import { Schema } from "effect";

import { ArtifactSlug } from "./artifact.ts";

/**
 * @hime5 artifact-host.contract.publish.published
 * @stability experimental
 */
export const Published = Schema.Struct({
  slug: ArtifactSlug,
  title: Schema.String,
  url: Schema.String,
  revision: Schema.Finite,
  revisionHash: Schema.String,
  revisionUrl: Schema.String,
});
