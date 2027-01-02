import { Array as Arr, MutableHashMap, Option, Predicate, pipe } from "effect";

import type { KeptState } from "./kept-state.ts";

/** @hime5 artifact-host.bridge.bound-fields.attribute */
const ATTRIBUTE = "data-artifact-state";

/** @hime5 artifact-host.bridge.bound-fields.binding */
type Binding = Readonly<{
  read: (field: Element) => Option.Option<unknown>;
  write: (field: Element, value: unknown) => Option.Option<boolean>;
}>;

const binding = <Field extends Element>(
  covers: (field: Element) => field is Field,
  read: (field: Field) => unknown,
  write: (field: Field, value: unknown) => void,
): Binding => ({
  read: (field) => pipe(Option.liftPredicate(field, covers), Option.map(read)),
  write: (field, value) =>
    pipe(
      Option.liftPredicate(field, covers),
      Option.map((covered) => {
        write(covered, value);
        return true;
      }),
    ),
});

const isInputOf =
  (type: string) =>
  (field: Element): field is HTMLInputElement =>
    field instanceof HTMLInputElement && field.type === type;

/** @hime5 artifact-host.bridge.bound-fields.typed */
type Typed = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const isTyped = (field: Element): field is Typed =>
  field instanceof HTMLInputElement ||
  field instanceof HTMLSelectElement ||
  field instanceof HTMLTextAreaElement;

/** @hime5 artifact-host.bridge.bound-fields.bindings */
const BINDINGS: readonly Binding[] = [
  binding(
    (field) => field instanceof HTMLDetailsElement,
    ({ open }) => open,
    (field, value) => {
      field.open = value === true;
    },
  ),
  binding(
    isInputOf("checkbox"),
    ({ checked }) => checked,
    (field, value) => {
      field.checked = value === true;
    },
  ),
  binding(
    isInputOf("radio"),
    ({ value }) => value,
    (field, value) => {
      field.checked = field.value === value;
    },
  ),
  binding(
    (field): field is HTMLSelectElement => field instanceof HTMLSelectElement && field.multiple,
    ({ selectedOptions }) =>
      pipe(
        Arr.fromIterable(selectedOptions),
        Arr.map(({ value }) => value),
      ),
    ({ options }, value) => {
      const chosen = Arr.ensure(value);
      for (const option of options) {
        option.selected = pipe(chosen, Arr.contains<unknown>(option.value));
      }
    },
  ),
  binding(
    isTyped,
    ({ value }) => value,
    (field, value) => {
      if (Predicate.isString(value) && field.value !== value) {
        field.value = value;
      }
    },
  ),
];

const isElement = (target: EventTarget | null): target is Element => target instanceof Element;

const readField = (field: Element): Option.Option<unknown> =>
  pipe(
    BINDINGS,
    Arr.findFirst(({ read }) => read(field)),
  );

const keepFrom =
  (state: KeptState) =>
  ({ target }: Event): void => {
    const field = Option.liftPredicate(target, isElement);
    const kept = Option.all({
      key: pipe(
        field,
        Option.flatMapNullishOr((element) => element.getAttribute(ATTRIBUTE)),
      ),
      value: pipe(field, Option.flatMap(readField)),
    });
    if (Option.isSome(kept)) {
      state.set(kept.value.key, kept.value.value);
    }
  };

/** @hime5 artifact-host.bridge.bound-fields.changes */
const CHANGES = ["input", "change", "toggle"] as const;

export const bindingFields =
  (page: Document, state: KeptState): (() => void) =>
  () => {
    const bound = MutableHashMap.empty<Element, () => void>();
    const bind = (field: Element): void => {
      const key = field.getAttribute(ATTRIBUTE);
      if (key !== null && !MutableHashMap.has(bound, field)) {
        const stop = state.subscribe(key, (value) => {
          pipe(
            BINDINGS,
            Arr.findFirst(({ write }) => write(field, value)),
          );
        });
        MutableHashMap.set(bound, field, stop);
      }
    };
    const bindAll = (): void => {
      for (const field of page.querySelectorAll(`[${ATTRIBUTE}]`)) {
        bind(field);
      }
    };
    const keep = keepFrom(state);
    for (const change of CHANGES) {
      page.addEventListener(change, keep, true);
    }
    new MutationObserver(bindAll).observe(page, { childList: true, subtree: true });
    bindAll();
  };
