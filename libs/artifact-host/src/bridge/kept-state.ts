import { Array as Arr, Equal, MutableHashMap, MutableRef, Option, Record, pipe } from "effect";

/** @hime5 artifact-host.bridge.kept-state.listener */
export type Listener = (value: unknown) => void;

/** @hime5 artifact-host.bridge.kept-state.kept-state */
export type KeptState = Readonly<{
  get: (key: string) => Promise<unknown>;
  set: (key: string, value: unknown) => void;
  subscribe: (key: string, listener: Listener) => () => void;
  receive: (state: Readonly<Record<string, unknown>>) => void;
}>;

/** @hime5 artifact-host.bridge.kept-state.send */
type Send = (key: string, value: unknown) => void;

const waitingRoom = (): Readonly<{
  whenStarted: (then: () => void) => void;
  begin: () => void;
}> => {
  const waiting = MutableRef.make(Option.some<readonly (() => void)[]>([]));
  return {
    whenStarted: (then): void => {
      if (Option.isNone(waiting.current)) {
        then();
      }
      MutableRef.update(waiting, Option.map(Arr.append(then)));
    },
    begin: (): void => {
      const held = waiting.current;
      MutableRef.set(waiting, Option.none());
      if (Option.isSome(held)) {
        for (const then of held.value) {
          then();
        }
      }
    },
  };
};

export const keptState = (send: Send): KeptState => {
  const values = MutableHashMap.empty<string, unknown>();
  const received = MutableRef.make<Readonly<Record<string, unknown>>>({});
  const listeners = MutableRef.make<readonly (readonly [string, Listener])[]>([]);
  const { whenStarted, begin } = waitingRoom();
  const put = (key: string, value: unknown): void => {
    MutableHashMap.set(values, key, value);
    for (const [followed, listener] of listeners.current) {
      if (followed === key) {
        listener(value);
      }
    }
  };
  return {
    get: (key): Promise<unknown> => {
      const answer = Promise.withResolvers<unknown>();
      whenStarted(() => {
        answer.resolve(pipe(values, MutableHashMap.get(key), Option.getOrUndefined));
      });
      return answer.promise;
    },
    set: (key, value): void => {
      put(key, value);
      send(key, value);
    },
    subscribe: (key, listener): (() => void) => {
      const entry = [key, listener] as const;
      MutableRef.update(listeners, Arr.append(entry));
      pipe(values, MutableHashMap.get(key), Option.map(listener));
      return () => {
        MutableRef.update(
          listeners,
          Arr.filter((other) => other !== entry),
        );
      };
    },
    receive: (state): void => {
      const before = received.current;
      MutableRef.set(received, state);
      for (const [key, value] of Record.toEntries(state)) {
        if (!Equal.equals(pipe(before, Record.get(key)), Option.some(value))) {
          put(key, value);
        }
      }
      begin();
    },
  };
};
