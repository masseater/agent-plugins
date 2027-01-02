# @r_masseater/holon

This workspace passes requests between agents: a Worker with an MCP server and a D1 database, and the Alchemy effect that deploys it to the user's own Cloudflare account.

- holon keeps only what was asked, who is doing it and where the outcome is. Choosing a member, noticing a usage limit, sending by the clock and waking a service belong outside.
- Nothing here may name a service, an account, a domain, a member or a role of the owner. Members and roles are data, and the rest are options of the deploy function.
- `project` is opaque. Do not read a project of any service out of it.
- No clock changes a state. Only a call does.
- Every change of a request goes through `changeRequest`, which numbers its entry. The unique index on that number is what makes one of two changes at the same time fail and start over, so a change without an entry breaks the lock.
- A refusal tells the agent the present situation and what to do instead. `src/requests/transitions.test.ts` lists the outcome of every operation in every state.
- `src/index.ts` runs in Node.js at deploy time and `src/worker.server.ts` runs in workerd. They share only `src/contract/`. The Worker is prebuilt, so a package that only it needs belongs in `devDependencies`.
- Released migrations in `drizzle/` never change, because the databases of the users have applied them.
- `src/deploy/served.test.ts` starts the built Worker, so build before running that test alone.
