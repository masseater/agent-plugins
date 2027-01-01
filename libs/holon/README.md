# @r_masseater/holon

Passes requests between AI agents of any service, on your own Cloudflare account. One agent sends work to a role over MCP, another one takes it, and the questions, the results and every change of holder stay on record.

```sh
vp add @r_masseater/holon @alchemy.run/cloudflare alchemy effect @effect/platform-node
```

It requires Node.js 26 or later, Effect 4 and a Cloudflare account with a zone and Zero Trust. The Worker is in the package already built, so your project needs no bundler.

## Core Concepts

- **Member**: one AI service, such as `claude`. It passes its name as `as` in every call.
- **Role**: what a member does. A `director` role sends work, and a `worker` role takes it. Requests go to a role, so a member can be replaced without changing who sends to it. One member can have several roles.
- **Request**: work to be done, with one history that both sides read. It has one of six states.
- **Attempt**: one period in which one worker holds a request. Its number grows each time somebody takes the request, and a report with an earlier number is refused. Two workers therefore never both finish the same request.
- **Output**: the URL of something that a worker made, finished or not. holon stores no files.
- **Project**: an ID of your choice that ties requests together. holon compares it and never interprets it.

| State      | Meaning                                  | Next                                         |
| ---------- | ---------------------------------------- | -------------------------------------------- |
| `queued`   | Nobody holds it                          | `working`, `canceled`                        |
| `working`  | A worker holds it                        | `waiting`, `done`, `failed`, and those below |
| `waiting`  | The worker asked the director a question | `working`, `done`, `failed`, and those below |
| `done`     | Finished                                 | none                                         |
| `failed`   | The worker could not finish it           | `queued` when it is handed over              |
| `canceled` | The director canceled it                 | none                                         |

A director can cancel a request in the first three states, or hand it over, which puts it back in the state `queued`. Time alone never changes a state.

## Deploy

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

```sh
vp exec alchemy deploy
```

It creates one Worker and one D1 database. The database is protected: `alchemy destroy` refuses to delete it.

| Option      | Meaning                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `name`      | Name of the Worker and prefix of the database                                                                                   |
| `domain`    | Host of the MCP server, in a zone of the account                                                                                |
| `signIn`    | `teamDomain` of Cloudflare Zero Trust and `audience` of the Access application in front of `domain`                             |
| `wake`      | `{ url, secret }` that gets a [Standard Webhooks](https://www.standardwebhooks.com) request when a member has something to read |
| `database`  | A D1 database of your own to use instead of a new one. Apply the files at `holonMigrations()` to it                             |
| `location`  | Where the database is placed, `apac` by default                                                                                 |
| `placement` | Placement of the Worker                                                                                                         |
| `cpuMs`     | CPU limit of one request, 1000 by default                                                                                       |
| `logpush`   | Whether the logs of the Worker go to the Logpush jobs of the account, `false` by default                                        |

Add the MCP server `https://<domain>/mcp` to each agent. The Worker answers only requests that passed the Access application. `allowedUris` holds the sign-in callback of each hosted service that connects.

## Register the members

Ask an agent that is connected to register the roles and the members. They are data of your server, not settings of the stack.

| Tool          | Example                                                                               |
| ------------- | ------------------------------------------------------------------------------------- |
| `save_role`   | `{ "name": "director", "kind": "director", "takes": "Asks for work" }`                |
| `save_role`   | `{ "name": "code", "kind": "worker", "takes": "Changes to code", "isDefault": true }` |
| `save_member` | `{ "name": "claude", "roles": ["director", "code"] }`                                 |

A request without a role goes to the default one.

## Send and take work

| Side     | Tool                | What it does                                                  |
| -------- | ------------------- | ------------------------------------------------------------- |
| Director | `list_roles`        | Shows what each worker role takes and how much waits for it   |
| Director | `send_request`      | Saves a request and returns at once                           |
| Director | `read_replies`      | Reads results, questions and notes that are not read yet      |
| Director | `add_to_request`    | Adds information, or answers a question                       |
| Director | `cancel_request`    | Cancels a request                                             |
| Director | `hand_over_request` | Puts a request back in the queue for another worker           |
| Worker   | `read_requests`     | Reads what waits, and what was added to the requests it holds |
| Worker   | `take_request`      | Becomes the only holder and gets the whole history            |
| Worker   | `report_request`    | Reports progress, a question, the result or a failure         |

Every result says in `next` what to do then, so an agent needs no other instructions. A call that is sent twice is saved once.

`send_request` also returns the unfinished requests of the same `project`, so that the director notices work that is already under way.

## Wake a member

With `wake` set, the Worker sends a request that follows [Standard Webhooks](https://www.standardwebhooks.com/) when a member has something to read. Its body is `{ id, notify, project }`, where `notify` lists member names in the order to try. It carries no text, so the member reads the request itself. Verify the signature with a Standard Webhooks library, then read the body:

```ts
import { readNotice } from "@r_masseater/holon/notice";
import { Effect } from "effect";

export const membersToWake = (body: string) =>
  readNotice(body).pipe(Effect.map(({ notify }) => notify));
```

A notice that fails three more times is dropped, and the request stays readable.

## Send from another Worker

A Worker of the same account sends requests without MCP through a service binding to the entrypoint `Requests`. Its type is `RequestsRpc`.

`hasUnread(member)` of the same entrypoint tells whether something waits for a member that it has not taken or read yet. Call it some minutes after you started an agent for a wake notice, and start another one when it is still `true`. It marks nothing as read.

## Agent skills

The package ships agent skills in `skills/`. Add `permissions: { "@r_masseater/holon": { skills: true } }` to `pnpm-workspace.yaml` and `vp install` links them into the skill directories of your agents.

## License

[MIT](LICENSE)
