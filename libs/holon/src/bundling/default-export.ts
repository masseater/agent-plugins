/** @hime5 holon.bundling.default-export.default-export */
export const defaultExport = {
  name: "holon-default-export",
  transform: {
    filter: { id: "**/src/worker.server.ts" },
    handler: (code: string): string => `${code}\nexport { holonWorker as default };`,
  },
};
