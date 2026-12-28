import { Effect, Schema } from "effect";

/** @hime5 agent-visualize.page.search.entry-schema */
const SearchEntry = Schema.Struct({
  title: Schema.String,
  place: Schema.String,
  url: Schema.String,
  text: Schema.String,
});

export type SearchEntryData = typeof SearchEntry.Type;

const encodeEntries = Schema.encodeEffect(Schema.fromJsonString(Schema.Array(SearchEntry)));

export const searchIndexOf = (
  entries: readonly SearchEntryData[],
): Effect.Effect<string, Schema.SchemaError> =>
  Effect.map(encodeEntries(entries), (json) => `globalThis.agentVisualizeSearch = ${json};\n`);
