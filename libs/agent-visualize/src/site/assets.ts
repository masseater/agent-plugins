import { Array as Arr, Option, String as Str, pipe } from "effect";

/** @hime5 agent-visualize.site.assets.start-offset */
const START_OFFSET = 0;
/** @hime5 agent-visualize.site.assets.step */
const STEP = 1;
/** @hime5 agent-visualize.site.assets.earliest-suffix */
const EARLIEST_SUFFIX = 2;
/** @hime5 agent-visualize.site.assets.leading */
const LEADING = /^[.-]+/u;
/** @hime5 agent-visualize.site.assets.extension */
const EXTENSION = /\.[^.]*$/u;

/** @hime5 agent-visualize.site.assets.named */
interface Named {
  readonly used: ReadonlySet<string>;
  readonly names: ReadonlyMap<string, string>;
}

const flatNameOf = (asset: string): string =>
  pipe(
    asset,
    Str.replaceAll("\\", "/"),
    Str.split("/"),
    Arr.filter(Str.isNonEmpty),
    Arr.join("-"),
    Str.replace(LEADING, ""),
  );

const numbered = (name: string, count: number): string => {
  const extension = Option.match(Str.match(EXTENSION)(name), {
    onNone: () => "",
    onSome: ([found]) => found,
  });
  return `${Str.slice(START_OFFSET, name.length - extension.length)(name)}-${count}${extension}`;
};

const freeName = (used: ReadonlySet<string>, name: string, count: number): string => {
  const candidate = numbered(name, count);
  if (used.has(Str.toLowerCase(candidate))) {
    return freeName(used, name, count + STEP);
  }
  return candidate;
};

const nameFor = (used: ReadonlySet<string>, asset: string): string => {
  const name = flatNameOf(asset);
  if (used.has(Str.toLowerCase(name))) {
    return freeName(used, name, EARLIEST_SUFFIX);
  }
  return name;
};

export const assetNamesOf = (assets: readonly string[]): ReadonlyMap<string, string> => {
  const none: Named = { used: new Set(), names: new Map() };
  const { names } = Arr.reduce(Arr.dedupe(assets), none, ({ used, names: before }, asset) => {
    const name = nameFor(used, asset);
    return {
      used: new Set([...used, Str.toLowerCase(name)]),
      names: new Map([...before, [asset, `assets/${name}`]]),
    };
  });
  return names;
};
