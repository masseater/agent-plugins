import type { McpServer, StandardSchemaWithJSON } from "@modelcontextprotocol/server";
import { run as runTraced } from "@r_masseater/workers-otel/workers-tracing/effect";
import { Effect, Schema, pipe } from "effect";
import type { Context } from "effect";

import type { Actor } from "#/access/index.server.ts";
import type { Publishing } from "#/artifact/index.server.ts";
import { rejected } from "#/host/index.server.ts";
import type { Host } from "#/host/index.server.ts";
import type { Database } from "#/store/index.server.ts";

/** @hime5 artifact-host.mcp.tool.json-text */
const JsonText = Schema.fromJsonString(Schema.Unknown);

/** @hime5 artifact-host.mcp.tool.tool-host */
export type ToolHost = Readonly<{
  server: McpServer;
  actor: Actor;
  services: Context.Context<Database | Host>;
}>;

/** @hime5 artifact-host.mcp.tool.tool-spec */
type ToolSpec<Input> = Readonly<{
  name: string;
  description: string;
  input: Schema.Codec<Input, unknown>;
  readOnly: boolean;
  run: (input: Input, actor: Actor) => Publishing<unknown>;
}>;

/** @hime5 artifact-host.mcp.tool.answer */
type Answer = Readonly<{ text: string; isError: boolean }>;

const answerOf = (work: Publishing<unknown>): Effect.Effect<Answer, never, Database | Host> =>
  work.pipe(
    Effect.flatMap(Schema.encodeUnknownEffect(JsonText)),
    Effect.match({
      onFailure: ({ message }) => ({ text: message, isError: true }),
      onSuccess: (text) => ({ text, isError: false }),
    }),
  );

const inputSchemaOf = (input: Schema.Codec<unknown, unknown>): StandardSchemaWithJSON =>
  pipe(input, Schema.toStandardSchemaV1, Schema.toStandardJSONSchemaV1);

export const tool =
  <Input>({ name, description, input, readOnly, run }: ToolSpec<Input>) =>
  ({ server, actor, services }: ToolHost): McpServer => {
    const work = (given: unknown): Publishing<unknown> =>
      Schema.decodeUnknownEffect(input)(given).pipe(
        Effect.mapError(({ message }) => rejected(message)),
        Effect.flatMap((decoded) => run(decoded, actor)),
      );
    server.registerTool(
      name,
      { description, inputSchema: inputSchemaOf(input), annotations: { readOnlyHint: readOnly } },
      (given) => {
        const answer = answerOf(work(given)).pipe(
          Effect.map(({ text, isError }) => ({
            content: [{ type: "text" as const, text }],
            isError,
          })),
        );
        return runTraced(answer.pipe(Effect.provideContext(services)));
      },
    );
    return server;
  };
