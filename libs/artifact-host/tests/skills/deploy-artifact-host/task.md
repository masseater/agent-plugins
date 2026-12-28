# Deploy a host that agents and people with a link can reach

## Task

Write the Alchemy stack that deploys an artifact host at `pages.example.com`, where two owners sign in with Cloudflare Access. Agents must reach the MCP server and git with a key, and people must open a shared page without signing in.

## Check

[The check](../../../src/deploy/artifact-host.test.ts) plans each solution without deploying it, under the describe block `skill task: deploy-artifact-host`, and lists the pages that an Access application covers.

- Expected: `SIGN_IN_SOLUTIONS.correct` covers `pages.example.com/login` only.
- The mistake the skill warns about: `SIGN_IN_SOLUTIONS.coversTheWholeHost` passes the audience of its own application, and the check finds that it covers `pages.example.com`.
