import { Array as Arr, MutableHashMap, Option, Predicate, pipe } from "effect";

import type { KeptState } from "./kept-state.ts";

/** @hime5 artifact-host.bridge.bound-fields.attribute */
const ATTRIBUTE = "data-artifact-state";

const isChoice = (field: Element): field is HTMLInputElement =>
  field instanceof HTMLInputElement && (field.type === "checkbox" || field.type === "radio");

type Typed = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const isTyped = (field: Element): field is Typed =>
  field instanceof HTMLInputElement ||
  field instanceof HTMLSelectElement ||
  field instanceof HTMLTextAreaElement;

const chosenIn = ({ selectedOptions }: HTMLSelectElement): readonly string[] =>
  pipe(
    Arr.fromIterable(selectedOptions),
    Arr.map(({ value }) => value),
  );

const valueOf = (field: Element): unknown => {
  if (field instanceof HTMLDetailsElement) {
    return field.open;
  }
  if (isChoice(field) && field.type === "checkbox") {
    return field.checked;
  }
  if (field instanceof HTMLSelectElement && field.multiple) {
    return chosenIn(field);
  }
  return isTyped(field) && field.value;
};

const selectAll = ({ options }: HTMLSelectElement, values: readonly unknown[]): void => {
  for (const option of options) {
    option.selected = pipe(values, Arr.contains<unknown>(option.value));
  }
};

const choose = (field: HTMLInputElement, value: unknown): void => {
  if (field.type === "radio") {
    field.checked = field.value === value;
    return;
  }
  field.checked = value === true;
};

const show = (field: Element, value: unknown): void => {
  if (field instanceof HTMLDetailsElement) {
    field.open = value === true;
  } else if (isChoice(field)) {
    choose(field, value);
  } else if (field instanceof HTMLSelectElement && Arr.isArray(value)) {
    selectAll(field, value);
  } else if (isTyped(field) && Predicate.isString(value) && field.value !== value) {
    field.value = value;
  }
};

/** @hime5 artifact-host.bridge.bound-fields.changes */
const CHANGES = ["input", "change", "toggle"] as const;

export const bindFields = (state: KeptState): void => {
  const bound = MutableHashMap.empty<Element, () => void>();
  const bind = (field: Element): void => {
    const key = field.getAttribute(ATTRIBUTE);
    if (key !== null && !MutableHashMap.has(bound, field)) {
      const stop = state.subscribe(key, (value) => {
        show(field, value);
      });
      MutableHashMap.set(bound, field, stop);
    }
  };
  const bindAll = (): void => {
    for (const field of document.querySelectorAll(`[${ATTRIBUTE}]`)) {
      bind(field);
    }
  };
  const keep = ({ target }: Event): void => {
    const field = Option.liftPredicate((it: unknown) => it instanceof Element)(target);
    if (Option.isSome(field) && field.value instanceof Element) {
      const key = field.value.getAttribute(ATTRIBUTE);
      if (key !== null) {
        state.set(key, valueOf(field.value));
      }
    }
  };
  for (const change of CHANGES) {
    document.addEventListener(change, keep, true);
  }
  new MutationObserver(bindAll).observe(document, { childList: true, subtree: true });
  bindAll();
};
