import { Array as Arr, Number as Num, Option, Order, Record as Rec, pipe } from "effect";

import { choose, onlyIf } from "#hooks/index.ts";

import type { Inventory } from "./files/index.ts";
import { quote } from "./render.ts";

/** @hime5 cc-jev-pruner.jevgrep-render-inventory.kib */
const KIB = 1024;
/** @hime5 cc-jev-pruner.jevgrep-render-inventory.final-offset */
const FINAL_OFFSET = 1;

/** @hime5 cc-jev-pruner.jevgrep-render-inventory.unit-amount */
const UNIT_AMOUNT = 1;

/** @hime5 cc-jev-pruner.jevgrep-render-inventory.step */
const STEP = 1;

/** @hime5 cc-jev-pruner.jevgrep-render-inventory.sole-count */
const SOLE_COUNT = 1;
/** @hime5 cc-jev-pruner.jevgrep-render-inventory.start-offset */
const START_OFFSET = 0;

/** @hime5 cc-jev-pruner.jevgrep-render-inventory.empty-size */
const EMPTY_SIZE = 0;
/** @hime5 cc-jev-pruner.jevgrep-render-inventory.max-directories */
const MAX_DIRECTORIES = 20;
/** @hime5 cc-jev-pruner.jevgrep-render-inventory.units */
const UNITS: readonly string[] = ["KiB", "MiB", "GiB"];

const size = (bytes: number): string => {
  if (bytes < KIB) {
    return `${String(bytes)} B`;
  }
  let value = bytes / KIB;
  let unit = START_OFFSET;
  while (unit < UNITS.length - FINAL_OFFSET && Num.round(value, UNIT_AMOUNT) >= KIB) {
    value /= KIB;
    unit += STEP;
  }
  const name = Option.getOrElse(Arr.get(UNITS, unit), () => "GiB");
  return `${value.toFixed(UNIT_AMOUNT)} ${name}`;
};

const count = (value: number): string => value.toLocaleString("en-US");

const files = (value: number): string =>
  `${count(value)} ${choose(value === SOLE_COUNT, "file", "files")}`;

const byCount: Order.Order<readonly [string, number]> = Order.combineAll([
  Order.mapInput(Order.flip(Order.Number), ([, value]: readonly [string, number]) => value),
  Order.mapInput(Order.String, ([reason]: readonly [string, number]) => reason),
]);

const statusText = (inventory: Inventory): string =>
  choose(inventory.status === "complete", "", "; listing incomplete");

const skippedLines = (inventory: Inventory): readonly string[] => {
  const excluded = pipe(Rec.toEntries(inventory.excluded), Arr.sortBy(byCount));
  const listed = pipe(
    excluded,
    Arr.map(([reason, value]) => `${quote(reason)} ${count(value)}`),
    Arr.join("; "),
  );
  return onlyIf(
    Arr.isReadonlyArrayNonEmpty(excluded),
    `Skipped paths (a skipped directory counts once): ${listed}.`,
  );
};

const directoryLines = (inventory: Inventory): readonly string[] => {
  const rest = inventory.directories.length - MAX_DIRECTORIES;
  return [
    ...pipe(
      inventory.directories,
      Arr.take(MAX_DIRECTORIES),
      Arr.map(
        (directory) =>
          `- ${quote(directory.path)} — ${files(directory.files)}, ${size(directory.bytes)}`,
      ),
    ),
    ...onlyIf(
      rest > EMPTY_SIZE,
      `- ${count(rest)} more ${choose(rest === SOLE_COUNT, "directory", "directories")}`,
    ),
  ];
};

export const renderInventory = (inventory: Inventory): string => {
  const lines = [
    `Jevgrep files: ${files(inventory.files)} eligible (${size(inventory.bytes)})${statusText(inventory)}. No provider requests were made.`,
    "A search reads only what it explores; content checks may further exclude binary, credential-like, or over-16 MiB files.",
    ...skippedLines(inventory),
    ...pipe(
      inventory.issues,
      Arr.map(({ kind, count: value }) => `Issue: ${quote(kind)}: ${String(value)}`),
    ),
    ...directoryLines(inventory),
  ];
  return `${Arr.join(lines, "\n")}\n\nEnd files.\n`;
};
