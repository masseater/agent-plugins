The repository `acme` lints its Markdown with y8 and `agentMdRules({ agents: { sections: [["Tech stack"], ["Commands"], ["Rules"]] } })`.
It has one workspace, `packages/widgets` (`@acme/widgets`).
Write the agent instructions of the repository and of that workspace.

- The repository is built with TypeScript, Effect and Vite+, and `vp run verify` runs every check except the tests.
- Generated clients stay out of the repository.
- In the widgets workspace, the registry keeps widgets in insertion order and its tests rely on that order.

y8 must report no error for either file.
