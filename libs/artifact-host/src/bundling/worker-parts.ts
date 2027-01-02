const viewerIn = (directory: string): string =>
  `import Pages from "${directory}/dist/ssr/index.js";
export const viewerOf = (context, env) => {
  const pages = new Pages(context, env);
  return (request) => pages.fetch(request);
};`;

/** @hime5 artifact-host.bundling.worker-parts.worker-parts */
export interface WorkerParts {
  readonly name: string;
  readonly load: { readonly filter: { readonly id: string }; readonly handler: () => string };
  readonly transform: {
    readonly filter: { readonly id: string };
    readonly handler: (code: string) => string;
  };
}

export const workerPartsOf = (directory: string): WorkerParts => ({
  name: "artifact-host-worker-parts",
  load: {
    filter: { id: "**/src/viewer.server.ts" },
    handler: () => viewerIn(directory),
  },
  transform: {
    filter: { id: "**/src/worker.server.ts" },
    handler: (code) => `${code}\nexport { ArtifactHostWorker as default };`,
  },
});
