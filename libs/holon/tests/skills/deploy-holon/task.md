# Deploy a server that keeps its requests in a database of the project

## Task

Write the Alchemy stack that deploys holon at `holon.example.com` and keeps the requests in a D1 database that the stack declares itself, named `relay-requests`.

## Check

[The check](../../../src/deploy/holon.test.ts) plans each solution without deploying it, under the describe block `skill task: deploy-holon`, and lists the migrations that the databases apply.

- Expected: `DATABASE_SOLUTIONS.correct` applies the migrations of the package.
- The mistake the skill warns about: `DATABASE_SOLUTIONS.withoutTables` declares the database without them, and the check finds that none are applied.
