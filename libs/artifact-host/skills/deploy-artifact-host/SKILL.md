---
name: deploy-artifact-host
description: Use when a person wants their own host for the pages that AI agents make, on their Cloudflare account, with @r_masseater/artifact-host, or when changing one that is deployed. Covers the Alchemy stack with artifactHost, Cloudflare Access for the sign-in, a separate content domain, the webhook that wakes an agent, screening for prompt injection, connecting an agent and checking that the host answers. Not for publishing pages to a host that already runs.
---

# deploy-artifact-host

`artifactHost` returns an Effect that declares every resource of the host. Put it in an Alchemy stack, deploy it, and connect the agent to `/mcp` with a sign-in.

## Before you start

Check these in the person's account. Ask only for what you cannot find:

- the Workers Paid plan, which Cloudflare Artifacts needs
- a zone for the viewer's host, such as `artifacts.example.com`
- a Zero Trust organization, whose team domain looks like `your-team.cloudflareaccess.com`
- the email addresses of the owners

## Setup

```sh
vp add @r_masseater/artifact-host @alchemy.run/cloudflare alchemy effect @effect/platform-node
```

```ts
// alchemy.run.ts
import * as Cloudflare from "@alchemy.run/cloudflare";
import { artifactHost } from "@r_masseater/artifact-host";
import { Stack } from "alchemy";
import { Config, Effect } from "effect";

export default Stack(
  "artifact-host",
  { providers: Cloudflare.providers(), state: Cloudflare.state() },
  Effect.gen(function* stack() {
    const owner = yield* Config.String("OWNER_EMAIL");
    return yield* artifactHost({
      name: "artifact-host",
      domain: "artifacts.example.com",
      owners: [owner],
      signIn: { teamDomain: "your-team.cloudflareaccess.com" },
    });
  }),
);
```

Run `vp exec alchemy deploy`. The output names the `url` of the viewer and the address of its MCP server.

## Core Patterns

### Wake an agent when a person answers

```ts
import { artifactHost } from "@r_masseater/artifact-host";
import { Config, Effect } from "effect";

export const host = Effect.gen(function* host() {
  const owner = yield* Config.String("OWNER_EMAIL");
  const secret = yield* Config.redacted("ARTIFACT_WEBHOOK_SECRET");
  return yield* artifactHost({
    name: "artifact-host",
    domain: "artifacts.example.com",
    owners: [owner],
    signIn: { teamDomain: "your-team.cloudflareaccess.com" },
    webhook: { url: "https://wake.example.com/artifacts", secret },
  });
});
```

The receiver checks the Standard Webhooks signature and reads `notify` to decide what to wake. The event is a hint: the agent reads the inbox itself. The same `id` can arrive twice.

### Screen what other people write

Pass `screening: { url, token, openRouterApiKey }`. `url` is the OpenRouter address of your AI Gateway, `https://gateway.ai.cloudflare.com/v1/<account id>/<gateway id>/openrouter/v1`, and `token` is a Cloudflare API token with the AI Gateway Run permission. `token` and `openRouterApiKey` are `Redacted` values. Without `screening`, text from people other than the owner reaches agents marked as not screened.

### Serve pages from their own hosts

Pass `contentDomain: { name, zoneId }` with a zone used for nothing else. Every version then gets a host such as `3-plan.example.net`. Without it, pages run on the viewer's host in a sandbox without an origin.

### Connect an agent

Ask the person to add `https://<domain>/mcp` as an MCP server, in claude.ai as a custom connector, and to sign in with an owner's address. Pass the OAuth callback URL of an agent that is neither claude.ai nor on the person's computer in `signIn.agentCallbacks`.

An agent that cannot open a browser uses a key instead. The person creates it at `https://<domain>/keys`, named after the agent, and stores it where the agent reads its secrets, never in the chat. Its MCP address is `https://<domain>/api/mcp`.

### Receive the webhook

`readNotice` of `@r_masseater/artifact-host/notice` decodes the body after the signature is verified.

## Completion

- `https://<domain>/a/none` answers 404 without a sign-in.
- `https://<domain>/login` redirects to the team domain.
- `https://<domain>/mcp` answers 401 with a `www-authenticate` header that names `resource_metadata`.
- The agent's `artifact_put` returns a URL, and that URL answers 404 in a private window until its policy is `unlisted`.

## Common Mistakes

### HIGH: Putting Access in front of the whole host

```ts
import { Application } from "@alchemy.run/cloudflare/Access";
import { artifactHost } from "@r_masseater/artifact-host";
import { Config, Effect } from "effect";

export const host = Effect.gen(function* host() {
  const owner = yield* Config.String("OWNER_EMAIL");
  const signIn = yield* Application("SignIn", {
    type: "self_hosted",
    domain: "artifacts.example.com",
  });
  return yield* artifactHost({
    name: "artifact-host",
    domain: "artifacts.example.com",
    owners: [owner],
    signIn: { teamDomain: "your-team.cloudflareaccess.com", audience: signIn.aud },
  });
});
```

Git, the hooks of agents and people with a link then all meet the sign-in page. An application that you pass as `audience` must cover only `<domain>/login`, and one that you pass as `agentAudience` only `<domain>/mcp`. Leave them out to have them created.

### MEDIUM: Using a subdomain as the content domain

`contentDomain: { name: "pages.example.com", zoneId }` needs a certificate for `*.pages.example.com`, which Cloudflare does not issue for free. Use the name of a zone.
