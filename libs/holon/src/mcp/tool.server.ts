import type {
  CallToolResult,
  McpServer,
  StandardSchemaWithJSON,
} from "@modelcontextprotocol/server";
import { run as runTraced } from "@r_masseater/workers-otel/workers-tracing/effect";
import { Effect, Schema, pipe } from "effect";
import type { Context } from "effect";

import { refused } from "#/requests/index.server.ts";
import type { Refused, Source } from "#/requests/index.server.ts";
import type { Database } from "#/store/index.server.ts";
import type { Waker } from "#/wake/index.server.ts";

/** @hime5 holon.mcp.tool.json-text */
const JsonText = Schema.fromJsonString(Schema.Unknown);

/** @hime5 holon.mcp.tool.tool-host */
export type ToolHost = Readonly<{
  server: McpServer;
  source: Source;
  services: Context.Context<Database | Waker>;
}>;

type ToolSpec<Input, Output extends object> = Readonly<{
  name: string;
  description: string;
  input: Schema.Codec<Input, unknown>;
  output: Schema.Struct<Schema.Struct.Fields> & Schema.Codec<Output, unknown>;
  readOnly: boolean;
  next: string;
  run: (input: Input, source: Source) => Effect.Effect<Output, Refused, Database | Waker>;
}>;

const jsonSchemaOf = (schema: Schema.Codec<unknown, unknown>): StandardSchemaWithJSON =>
  pipe(schema, Schema.toStandardSchemaV1, Schema.toStandardJSONSchemaV1);

export const tool =
  <Input, Output extends object>(spec: ToolSpec<Input, Output>) =>
  ({ server, source, services }: ToolHost): void => {
    const { name, description, input, output, readOnly, next, run } = spec;
    const work = (given: unknown): Effect.Effect<CallToolResult> =>
      Schema.decodeUnknownEffect(input)(given).pipe(
        Effect.mapError(({ message }) => refused(message)),
        Effect.flatMap((decoded) => run(decoded, source)),
        Effect.flatMap((answer) => {
          const structuredContent = { ...answer, next };
          return Schema.encodeUnknownEffect(JsonText)(structuredContent).pipe(
            Effect.orDie,
            Effect.map((text) => ({
              content: [{ type: "text" as const, text }],
              structuredContent,
              isError: false,
            })),
          );
        }),
        Effect.catchTag("Refused", ({ message }) =>
          Effect.succeed({ content: [{ type: "text" as const, text: message }], isError: true }),
        ),
        Effect.withSpan(`holon.${name}`),
        Effect.provideContext(services),
      );
    server.registerTool(
      name,
      {
        description,
        inputSchema: jsonSchemaOf(input),
        outputSchema: jsonSchemaOf(Schema.Struct({ ...output.fields, next: Schema.String })),
        annotations: { readOnlyHint: readOnly, destructiveHint: false, openWorldHint: false },
      },
      (given) => runTraced(work(given)),
    );
  };
