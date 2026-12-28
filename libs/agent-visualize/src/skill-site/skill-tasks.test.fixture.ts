/** @hime5 agent-visualize.skill-site.skill-tasks.test.skill */
export const SKILL = `---
name: setup
description: Use when setting up the kit.
metadata:
  type: core
---

# Set up the kit

Start from [the entry point](../../src/index.ts).
`;

/** @hime5 agent-visualize.skill-site.skill-tasks.test.home */
export const HOME = "<!doctype html><title>Acme Kit</title><h1>Acme Kit</h1>\n";

/** @hime5 agent-visualize.skill-site.skill-tasks.test.robots */
export const ROBOTS = "User-agent: *\nAllow: /\n";

/** @hime5 agent-visualize.skill-site.skill-tasks.test.entry */
export const ENTRY = "export const kit = 1;\n";

/** @hime5 agent-visualize.skill-site.skill-tasks.test.monorepo */
const MONOREPO = {
  type: "git",
  url: "git+https://github.com/acme/mono.git",
  directory: "packages/kit",
} as const;

/** @hime5 agent-visualize.skill-site.skill-tasks.test.separate-build */
const SEPARATE_BUILD =
  "agent-visualize skills . --out .skill-book --no-landing && cp -R .skill-book/. public/";

/** @hime5 agent-visualize.skill-site.skill-tasks.test.embed-solutions */
export const EMBED_SOLUTIONS = {
  correct: { script: SEPARATE_BUILD, repository: MONOREPO },
  outIntoSite: {
    script: "agent-visualize skills . --out public --no-landing",
    repository: MONOREPO,
  },
  withLanding: {
    script: "agent-visualize skills . --out .skill-book && cp -R .skill-book/. public/",
    repository: MONOREPO,
  },
  withoutDirectory: { script: SEPARATE_BUILD, repository: "github:acme/mono" },
} as const;
