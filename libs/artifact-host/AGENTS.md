# @r_masseater/artifact-host

This workspace hosts what agents publish: a Worker with the viewer, MCP, git and an inbox, and the Alchemy effect that deploys it to the user's own Cloudflare account.

- Everything a user installs is prebuilt. `vp build` makes the viewer, then `vp pack` puts it into `dist/worker/index.js`, so a package that only the Worker needs belongs in `devDependencies`.
- `src/index.ts` runs in Node.js at deploy time and `src/worker/` runs in workerd. They share only `src/contract/`.
- Nothing here may name an account, a domain or a service of the owner. Those are options of `artifactHost`.
- `consumerId` and `notify` are opaque. Do not read a project, thread or agent out of them.
- A person without access gets the same 404 as for an artifact that does not exist, on every route.
- Text that a person other than the owner wrote goes through the screener before it enters the inbox.
- `src/deploy/fixture/` holds the stack that the tests plan. `src/deploy/served.test.ts` starts the built Worker from it, so build before running that test alone.
- The viewer uses only the parts of `@r_masseater/plover/ui`, and its layout follows the viewer of Claude's artifacts.
