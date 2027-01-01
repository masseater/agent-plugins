import { Array as Arr, pipe } from "effect";

import { METHODS } from "./call.ts";

/** @hime5 worker-runtime.git-server.binding.calls-path */
export const CALLS_PATH = "/calls";

export const bindingTo = (origin: string): string => `
import { RpcTarget, WorkerEntrypoint } from "cloudflare:workers";

const called = async (name, method, args) => {
  const body = JSON.stringify({ name, method, args });
  const response = await fetch("${origin}${CALLS_PATH}", { method: "POST", body });
  if (!response.ok) {
    throw new Error("The git server failed at " + method + " of " + name);
  }
  if (response.headers.get("content-type") === "application/octet-stream") {
    return response.blob();
  }
  return response.json();
};

class Repository extends RpcTarget {
  constructor(name) {
    super();
    this.called = (method, args) => called(name, method, args);
  }
}

for (const method of "${pipe(METHODS, Arr.join(" "))}".split(" ")) {
  Repository.prototype[method] = function (...args) {
    return this.called(method, args);
  };
}

export default class extends WorkerEntrypoint {
  create(name, options) {
    return called(name, "create", [options]);
  }
  async get(name) {
    if (await called(name, "exists", [])) {
      return new Repository(name);
    }
    throw new Error("No repository is named " + name);
  }
}
`;
