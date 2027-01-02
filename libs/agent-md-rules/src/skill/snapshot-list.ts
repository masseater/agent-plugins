import { Option, Result, Schema } from "effect";

/** @hime5 agent-md-rules.snapshot-list.indent */
const INDENT = 2;

/**
 * @hime5 agent-md-rules.snapshot-list.file
 * @internal
 */
export const SNAPSHOT_LIST = "archived-links.json";

/** @hime5 agent-md-rules.snapshot-list.snapshots */
export type Snapshots = Readonly<Record<string, string>>;

/** @hime5 agent-md-rules.snapshot-list.schema */
const SnapshotsSchema = Schema.fromJsonString(Schema.Record(Schema.String, Schema.String), {
  space: INDENT,
});

/** @internal */
export const decodeSnapshots = Schema.decodeEffect(SnapshotsSchema);

/** @internal */
export const encodeSnapshots = Schema.encodeEffect(SnapshotsSchema);

/** @internal */
export const snapshotsIn = (
  text: string | undefined,
): Result.Result<Snapshots, Schema.SchemaError> =>
  Option.match(Option.fromUndefinedOr(text), {
    onNone: () => Result.succeed({}),
    onSome: Schema.decodeResult(SnapshotsSchema),
  });
