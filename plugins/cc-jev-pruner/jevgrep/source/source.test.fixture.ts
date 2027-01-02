/** @hime5 cc-jev-pruner.jevgrep-source-test-fixture.ts */
export const TS = `// Keeps the shared settings.
import { readFileSync } from "node:fs";

/**
 * Settings read from disk.
 */
export interface Settings {
  name: string; // shown in the title
}

export type Mode = "a" | "b";

export enum Color {
  Red,
  Blue,
}

export const first = 1,
  second = 2;

/* The loader. */
export function load(path: string): Settings {
  return JSON.parse(readFileSync(path, "utf8"));
}

namespace Outer.Inner {
  export const value = "日本語";
}

@sealed
export class Store<T> extends Base implements Reader {
  // Values by key.
  private values = new Map<string, T>();

  constructor(private readonly prefix: string) {
    super();
  }

  get size() {
    return this.values.size;
  }

  [Symbol.iterator]() {
    return this.values.values();
  }

  /** Reads one value. */
  read(key: string): T | undefined {
    return this.values.get(this.prefix + key); /* trailing */
  }
  ;
}

export class Empty {}

export default class {
  run() {}
}

load("x");
`;

/** @hime5 cc-jev-pruner.jevgrep-source-test-fixture.tsx */
export const TSX = `import { useState } from "react";

// A counter.
export function Counter({ start }: { start: number }) {
  const [count, setCount] = useState(start);
  return (
    <button onClick={() => setCount(count + 1)}>
      {/* the count */}
      {count}
    </button>
  );
}

export class View extends Component<Props> {
  render() {
    return <div className="view">{this.props.children}</div>;
  }
}
`;

/** @hime5 cc-jev-pruner.jevgrep-source-test-fixture.jsx */
export const JSX = `export const App = () => (
  <main>
    <h1>Title</h1>
  </main>
);

// The list.
function List({ items }) {
  return <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>;
}
`;

/** @hime5 cc-jev-pruner.jevgrep-source-test-fixture.js */
export const JS = `#!/usr/bin/env node
// Entry point.
"use strict";

/**
 * @typedef {{ id: number }} Item
 */

/** @type {Item[]} */
const items = [];

/**
 * @param {Item} item
 * @returns {number}
 */
function add(item) {
  items.push(item);
  return items.length;
}

class Queue {
  #pending = [];

  /** @param {Item} item */
  push(item) {
    this.#pending.push(item);
  }

  static create() {
    return new Queue();
  }
}

module.exports = { add, Queue };
`;
