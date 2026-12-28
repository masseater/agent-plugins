import { place } from "@r_masseater/plover/ui";
import { Effect, Stream } from "effect";
import { Component, Mount } from "effect/ui";

/**
 * @hime5 artifact-host.screen.fill-below.fill-below
 * @stability experimental
 */
export const FillBelow = Mount.makeStream("FillBelow", {}, (node: HTMLElement) => {
  const fill = Effect.sync(() => {
    place(node, { blockSize: innerHeight - node.getBoundingClientRect().top });
  });
  const resized = Stream.fromEventListener(globalThis, "resize").pipe(Stream.mapEffect(() => fill));
  return Stream.fromEffect(fill).pipe(
    Stream.concat(resized),
    Stream.map(() => Component.noop),
  );
});
