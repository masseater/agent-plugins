---
name: deploy-holon
description: Use when a person wants their AI agents to pass work to each other through their own server on Cloudflare with @r_masseater/holon, or when changing one that is deployed. Covers the Alchemy stack with holon, Cloudflare Access in front of the MCP server, using a D1 database that already exists, the webhook that wakes a member, sending from another Worker, and registering the first roles and members. Not for sending or taking a request on a server that already runs.
---

# deploy-holon

The function `holon()` returns an Effect that declares the Worker and its D1 database. Put an Access application in front of its host, deploy both, and register the members through MCP.

## Before you start

Check these in the person's account. Ask only for what you cannot find:

- a zone for the server's host, such as `holon.example.com`
- a Zero Trust organization, whose team domain looks like `your-team.cloudflareaccess.com`
- the email address that may sign in

## Setup

```sh
vp add @r_masseater/holon @alchemy.run/cloudflare alchemy effect @effect/platform-node
```

```ts
// alchemy.run.ts
import * as Cloudflare from "@alchemy.run/cloudflare";
import { Application } from "@alchemy.run/cloudflare/Access";
import { holon } from "@r_masseater/holon";
import { Stack } from "alchemy";
import { Config, Effect } from "effect";

export default Stack(
  "holon",
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* stack() {
    const owner = yield* Config.String("OWNER_EMAIL");
    const { aud } = yield* Application("HolonSignIn", {
      name: "holon-sign-in",
      type: "self_hosted",
      domain: "holon.example.com",
      policies: [{ name: "holon-owner", decision: "allow", include: [{ email: owner }] }],
      oauthConfiguration: {
        enabled: true,
        dynamicClientRegistration: {
          enabled: true,
          allowedUris: ["https://claude.ai/api/mcp/auth_callback"],
          allowAnyOnLocalhost: true,
          allowAnyOnLoopback: true,
        },
      },
    });
    return yield* holon({
      name: "holon",
      domain: "holon.example.com",
      signIn: { teamDomain: "your-team.cloudflareaccess.com", audience: aud },
    });
  }),
);
```

List the sign-in callback of each hosted service in `allowedUris`.

Run `vp exec alchemy deploy`. The output holds the address of the MCP server.

## Core Patterns

### Register the roles and the members

Connect one agent to the MCP server and call `save_role` for at least one `director` and one `worker` role, then `save_member` for each service. Make one worker role the default with `isDefault`. A member that both sends and takes work gets both kinds of role.

### Wake a member when it has something to read

```ts
import { holon } from "@r_masseater/holon";
import { Config, Effect } from "effect";

export const server = Effect.gen(function* server() {
  const secret = yield* Config.Redacted("HOLON_WAKE_SECRET");
  return yield* holon({
    name: "holon",
    domain: "holon.example.com",
    signIn: { teamDomain: "your-team.cloudflareaccess.com", audience: "<audience tag>" },
    wake: { url: "https://wake.example.com/holon", secret },
  });
});
```

The receiver checks the Standard Webhooks signature and reads the body with `readNotice` of `@r_masseater/holon/notice`. It tries the members in `notify` in order and starts one of them. The same `id` can arrive twice.

### Use a database that already exists

```ts
import { Database } from "@alchemy.run/cloudflare/D1";
import { holon, holonMigrations } from "@r_masseater/holon";
import { Effect } from "effect";

export const server = Effect.gen(function* server() {
  const database = yield* Database("Requests", {
    name: "holon-requests",
    migrations: holonMigrations(),
  });
  return yield* holon({
    name: "holon",
    domain: "holon.example.com",
    signIn: { teamDomain: "your-team.cloudflareaccess.com", audience: "<audience tag>" },
    database,
  });
});
```

When the database has migrations of its own, copy the directories in `holonMigrations()` into its migration directory, and copy the new ones each time you raise the version of the package.

### Send from another Worker

Bind the entrypoint `Requests` of the Worker as a service, type it with `RequestsRpc` and call `send`. It takes the same input as the tool `send_request` and returns `{ id, role }`. `hasUnread(member)` of the same entrypoint returns whether something still waits for that member, so a Worker that starts agents for wake notices can start another one when the first did not read it.

## Completion

- `https://<domain>/mcp` answers a client without a sign-in with 401 or a redirect to the team domain.
- `list_roles` shows a default role that has a member.
- A request sent by one member shows up in `read_requests` of another.

## Common Mistakes

### Passing a database without the tables

```ts
import { Database } from "@alchemy.run/cloudflare/D1";
import { holon } from "@r_masseater/holon";
import { Effect } from "effect";

export const server = Effect.gen(function* server() {
  const database = yield* Database("Requests", { name: "holon-requests" });
  return yield* holon({
    name: "holon",
    domain: "holon.example.com",
    signIn: { teamDomain: "your-team.cloudflareaccess.com", audience: "<audience tag>" },
    database,
  });
});
```

The deploy succeeds and every tool then fails, because the migrations run only on the database that `holon()` creates. Pass `migrations: holonMigrations()`, or leave `database` out.

### Registering a member per conversation

A member is a service, such as `claude`, not one of its projects or threads. Pass the conversation as `url` and the project as `project`. Members per conversation pile up, and requests wait for ones that no longer exist.
