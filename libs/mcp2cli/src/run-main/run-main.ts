import { layer as nodeChildProcessSpawner } from "@effect/platform-node-shared/NodeChildProcessSpawner";
import { layer as nodeFileSystem } from "@effect/platform-node-shared/NodeFileSystem";
import { layer as nodePath } from "@effect/platform-node-shared/NodePath";
import { runMain } from "@effect/platform-node-shared/NodeRuntime";
import { layer as nodeStdio } from "@effect/platform-node-shared/NodeStdio";
import { Effect, Layer, flow } from "effect";

import { launch } from "./launcher.ts";

/** @hime5 mcp2cli.run-main.services */
const services = nodeChildProcessSpawner.pipe(
  Layer.provideMerge(Layer.mergeAll(nodeFileSystem, nodePath, nodeStdio)),
);

/** @internal */
export const runLauncher = flow(
  () => launch(process.platform, process.arch),
  Effect.provide([services]),
  (launched) => {
    runMain(launched);
  },
);
