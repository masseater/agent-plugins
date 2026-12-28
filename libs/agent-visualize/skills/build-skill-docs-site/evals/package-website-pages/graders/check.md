---
type: llm
focus: trace
---

The starting files are `SKILL`, `ENTRY`, `HOME` and `ROBOTS` in [the fixture](github:masseater/agent-plugins/libs/agent-visualize/src/skill-site/skill-tasks.test.fixture.ts), written as `skills/setup/SKILL.md`, `src/index.ts`, `public/index.html` and `public/robots.txt` of a package named `@acme/kit` with no `repository`.

[The task check](github:masseater/agent-plugins/libs/agent-visualize/src/skill-site/skill-tasks.test.ts) writes those files with a solution's script and `repository`, runs the script with `agent-visualize` on the `PATH`, and grades it: the script exits with 0, `public/index.html` and `public/robots.txt` are unchanged, `public/@acme/kit/setup/index.html` and `public/_agent-visualize/site.css` exist, and the setup page links to `https://github.com/acme/mono/blob/HEAD/packages/kit/src/index.ts`. `EMBED_SOLUTIONS.correct` passes; `outIntoSite`, `withLanding` and `withoutDirectory`, the mistakes the skill warns about, fail. To grade another attempt, add its script and `repository` to `EMBED_SOLUTIONS` and a case that expects `passes` to be true.
