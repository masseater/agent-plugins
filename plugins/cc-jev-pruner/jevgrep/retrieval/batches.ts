import { Array as Arr } from "effect";

export const batchesWhile = <Item>(
  items: readonly Item[],
  fits: (batch: Arr.NonEmptyReadonlyArray<Item>, item: Item) => boolean,
): readonly Arr.NonEmptyReadonlyArray<Item>[] => {
  const batches: Arr.NonEmptyReadonlyArray<Item>[] = [];
  let pending: readonly Item[] = [];
  for (const item of items) {
    if (Arr.isReadonlyArrayNonEmpty(pending) && !fits(pending, item)) {
      batches.push(pending);
      pending = [];
    }
    pending = [...pending, item];
  }
  if (Arr.isReadonlyArrayNonEmpty(pending)) {
    batches.push(pending);
  }
  return batches;
};
