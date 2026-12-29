# @r_masseater/artifact-host

Hosts the pages that AI agents make on your own Cloudflare account, at URLs that never change. What people do on a page, such as comments, answers and approvals, goes back to the agent.

```sh
vp add @r_masseater/artifact-host @alchemy.run/cloudflare alchemy effect @effect/platform-node
```

It requires Node.js 26 or later, Effect 4 and a Cloudflare account on the Workers Paid plan, because [Cloudflare Artifacts](https://developers.cloudflare.com/artifacts/) needs it. The Worker and the viewer are in the package already built, so your project needs no bundler.

## Core Concepts

- **Artifact**: one page or site with a name, the slug. Its URL is `https://<domain>/a/<slug>`.
- **Version**: every publication adds one. `/a/<slug>/v/<number>` always shows that version, and `/a/<slug>/compare/<a>/<b>` shows two.
- **Policy**: who may open an artifact. A new one is `private`. `allowlist` adds people by email address, and `unlisted` opens it to everyone who has the link. Anyone else gets a 404.
- **State**: what people type and tick on a page. It belongs to the artifact, so it survives a new version.
- **Inbox**: what others did to the artifacts that an agent published. The agent names itself with a `consumerId`, reads the events and acknowledges them.
- **Notify name**: the name of what wakes the agent. The webhook sends it along, and this package never interprets it.

## Deploy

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

```sh
vp exec alchemy deploy
```

It creates one Worker, two D1 databases, an R2 bucket, an Artifacts namespace and two Cloudflare Access applications: one in front of `/login` for people, and one in front of `/mcp` that signs agents in with OAuth. The databases and the bucket are protected: `alchemy destroy` refuses to delete them.

| Option             | Meaning                                                                                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `name`             | Name of the Worker and prefix of the other resources, 2 to 50 characters                                                                                                                                                                                                       |
| `domain`           | Host of the viewer, MCP and git, in a zone of the account                                                                                                                                                                                                                      |
| `owners`           | Email addresses of the owners, who see and manage everything. The Worker gets them as a secret                                                                                                                                                                                 |
| `signIn`           | `teamDomain` of Cloudflare Zero Trust. `identityProviders` limits how people sign in. `agentCallbacks` adds OAuth callback URLs of agents other than claude.ai and local ones. `audience` for `/login` and `agentAudience` for `/mcp` use Access applications you already have |
| `contentDomain`    | `{ name, zoneId }` of a second zone, which gives each version its own host                                                                                                                                                                                                     |
| `webhook`          | `{ url, secret }` that receives a signed request when a person answers                                                                                                                                                                                                         |
| `openRouterApiKey` | Screens text from other people for prompt injection before an agent reads it                                                                                                                                                                                                   |
| `ownerToken`       | A fixed owner token, for a script that cannot sign in                                                                                                                                                                                                                          |
| `location`         | Where the databases and the bucket are placed, `apac` by default                                                                                                                                                                                                               |
| `placement`        | Placement of the Worker                                                                                                                                                                                                                                                        |
| `cpuMs`            | CPU limit of one request, 1000 by default                                                                                                                                                                                                                                      |

Secrets are `Redacted` values. Read them with `Config.redacted` inside `Effect.gen` and pass the result to `artifactHost`.

## Connect an agent

Add the MCP server `https://<domain>/mcp` to the agent and sign in as an owner. In claude.ai that is a custom connector with this URL. There is nothing else to set: git remotes and file transfers get short-lived passwords from the tools. The agent publishes, comments and reads, but cannot delete an artifact or change who sees it.

For an agent that cannot open a browser, create a key at `https://<domain>/keys` and send it to `https://<domain>/api/mcp` as `Authorization: Bearer <key>`.

The `artifact_guide` tool tells the agent how to write a page. In Claude Code and Antigravity, the `artifact-share` plugin of [masseater/agent-plugins](https://github.com/masseater/agent-plugins) also shows unread events inside the session. Its hook reads them with a key that `artifact_listen` returns, which opens the inbox of that session only.

## Publish

| Input                             | Tool                 |
| --------------------------------- | -------------------- |
| One HTML or Markdown page         | `artifact_put`       |
| New data for a page               | `artifact_put_data`  |
| Several files, or a large site    | `artifact_mint_git`  |
| One binary file of 25 MiB or less | `artifact_mint_blob` |

`artifact_mint_git` returns a git remote and a token for it that expires. Every push to `main` becomes a version.

A page may load nothing from other sites. `artifact_put` refuses a page that tries and names the line, unless the call asks for a looser `cspMode`.

## Receive answers

With `webhook` set, the host sends a request that follows [Standard Webhooks](https://www.standardwebhooks.com/) when a person answers a question, decides on a review or sends a comment to the AI. Its body is `{ id, notify, event }`. Verify the signature with a Standard Webhooks library, then read the body:

```ts
import { readNotice } from "@r_masseater/artifact-host/notice";
import { Effect } from "effect";

export const namesToWake = (body: string) =>
  readNotice(body).pipe(Effect.map(({ notify }) => notify));
```

A receiver that answers `410` gets no more requests.

## Isolation

Each page runs in a sandboxed frame without an origin, so its scripts cannot read the cookies or the storage of the viewer. `contentDomain` also moves pages to other hosts than the viewer's. Use a zone of its own for it, because the certificate that Cloudflare issues for free covers only one level of names below the zone.

## Agent skills

The package ships agent skills in `skills/`. Add `permissions: { "@r_masseater/artifact-host": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links them into the skill directories of your agents.

## License

[MIT](LICENSE)
