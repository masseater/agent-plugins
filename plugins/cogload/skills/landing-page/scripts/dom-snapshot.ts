import { Array as Arr, Number as Num, Option, String as Str, pipe } from "effect";

import type { EvalRect } from "#/skills/browser/index.ts";

import type {
  ColoredNode,
  ContrastFailure,
  IdenticalCardRun,
  ViewportKind,
  ViewportSnapshot,
} from "./audit.ts";
import { compositeLayers, contrastRatio, cssPx, parseRgba, toHex } from "./color.ts";
import type { Rgba } from "./color.ts";

/** @hime5 cogload.landing-page.dom-snapshot.raw-dom-node */
export interface RawDomNode {
  readonly index: number;
  readonly parentIndex: number;
  readonly tag: string;
  readonly id: string;
  readonly classAttr: string | null;
  readonly role: string | null;
  readonly hasProductUiAttr: boolean;
  readonly ownText: string;
  readonly fullText: string | null;
  readonly box: EvalRect;
  readonly vis: { readonly display: string; readonly visibility: string; readonly opacity: string };
  readonly font: { readonly size: string; readonly weight: string };
  readonly paint: {
    readonly fg: string;
    readonly bg: string;
    readonly img: string;
    readonly blur: string;
  };
  readonly border: {
    readonly top: string;
    readonly right: string;
    readonly bottom: string;
    readonly left: string;
    readonly topColor: string;
    readonly leftColor: string;
  };
}

/** @hime5 cogload.landing-page.dom-snapshot.raw-page-dom */
export interface RawPageDom {
  readonly viewport: ViewportKind;
  readonly viewportWidth: number;
  readonly viewportHeight: number;
  readonly scrollWidth: number;
  readonly bodyFont: string;
  readonly headingFont: string;
  readonly nodes: readonly RawDomNode[];
}

/** @hime5 cogload.landing-page.dom-snapshot.transparent */
const TRANSPARENT = 0;

/** @hime5 cogload.landing-page.dom-snapshot.no-size */
const NO_SIZE = 0;

/** @hime5 cogload.landing-page.dom-snapshot.start-offset */
const START_OFFSET = 0;

/** @hime5 cogload.landing-page.dom-snapshot.empty-size */
const EMPTY_SIZE = 0;
/** @hime5 cogload.landing-page.dom-snapshot.smallest-count */
const SMALLEST_COUNT = 1;

/** @hime5 cogload.landing-page.dom-snapshot.adjacent-offset */
const ADJACENT_OFFSET = 1;
/** @hime5 cogload.landing-page.dom-snapshot.shown-classes */
const SHOWN_CLASSES = 2;

/** @hime5 cogload.landing-page.dom-snapshot.fewest-stats */
const FEWEST_STATS = 2;
/** @hime5 cogload.landing-page.dom-snapshot.fewest-cards */
const FEWEST_CARDS = 3;
/** @hime5 cogload.landing-page.dom-snapshot.most-stats */
const MOST_STATS = 4;
/** @hime5 cogload.landing-page.dom-snapshot.default-font-px */
const DEFAULT_FONT_PX = 16;
/** @hime5 cogload.landing-page.dom-snapshot.default-weight */
const DEFAULT_WEIGHT = 400;
/** @hime5 cogload.landing-page.dom-snapshot.min-alpha */
const MIN_ALPHA = 0.2;
/** @hime5 cogload.landing-page.dom-snapshot.min-text-alpha */
const MIN_TEXT_ALPHA = 0.1;
/** @hime5 cogload.landing-page.dom-snapshot.min-stripe-px */
const MIN_STRIPE_PX = 3;
/** @hime5 cogload.landing-page.dom-snapshot.max-hairline-px */
const MAX_HAIRLINE_PX = 1.5;
/** @hime5 cogload.landing-page.dom-snapshot.max-badge-height-px */
const MAX_BADGE_HEIGHT_PX = 40;
/** @hime5 cogload.landing-page.dom-snapshot.min-badge-gap-px */
const MIN_BADGE_GAP_PX = -4;
/** @hime5 cogload.landing-page.dom-snapshot.max-badge-gap-px */
const MAX_BADGE_GAP_PX = 48;
/** @hime5 cogload.landing-page.dom-snapshot.max-badge-chars */
const MAX_BADGE_CHARS = 48;
/** @hime5 cogload.landing-page.dom-snapshot.min-svg-width */
const MIN_SVG_WIDTH = 160;
/** @hime5 cogload.landing-page.dom-snapshot.min-svg-height */
const MIN_SVG_HEIGHT = 100;
/** @hime5 cogload.landing-page.dom-snapshot.max-icon-px */
const MAX_ICON_PX = 64;
/** @hime5 cogload.landing-page.dom-snapshot.normal-contrast */
const NORMAL_CONTRAST = 4.5;
/** @hime5 cogload.landing-page.dom-snapshot.large-contrast */
const LARGE_CONTRAST = 3;
/** @hime5 cogload.landing-page.dom-snapshot.large-font-px */
const LARGE_FONT_PX = 24;
/** @hime5 cogload.landing-page.dom-snapshot.bold-font-px */
const BOLD_FONT_PX = 18.66;
/** @hime5 cogload.landing-page.dom-snapshot.bold-weight */
const BOLD_WEIGHT = 700;
/** @hime5 cogload.landing-page.dom-snapshot.dingbat-start */
const DINGBAT_START = 9728;
/** @hime5 cogload.landing-page.dom-snapshot.dingbat-end */
const DINGBAT_END = 10_175;
/** @hime5 cogload.landing-page.dom-snapshot.pictograph-start */
const PICTOGRAPH_START = 127_744;
/** @hime5 cogload.landing-page.dom-snapshot.pictograph-end */
const PICTOGRAPH_END = 129_791;

/** @hime5 cogload.landing-page.dom-snapshot.proof-tags */
const PROOF_TAGS: ReadonlySet<string> = new Set([
  "pre",
  "table",
  "canvas",
  "video",
  "audio",
  "input",
  "textarea",
  "select",
]);

/** @hime5 cogload.landing-page.dom-snapshot.proof-roles */
const PROOF_ROLES: ReadonlySet<string> = new Set(["application", "region", "tabpanel"]);
/** @hime5 cogload.landing-page.dom-snapshot.non-badge-tags */
const NON_BADGE_TAGS: ReadonlySet<string> = new Set(["nav", "header", "button", "input", "form"]);
/** @hime5 cogload.landing-page.dom-snapshot.ui-copy-tags */
const UI_COPY_TAGS: ReadonlySet<string> = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "button",
  "a",
  "nav",
  "summary",
]);
/** @hime5 cogload.landing-page.dom-snapshot.cta-tags */
const CTA_TAGS: ReadonlySet<string> = new Set(["button", "a"]);
/** @hime5 cogload.landing-page.dom-snapshot.heading-tags */
const HEADING_TAGS: ReadonlySet<string> = new Set(["h2", "h3", "h4", "strong"]);
/** @hime5 cogload.landing-page.dom-snapshot.icon-tags */
const ICON_TAGS: ReadonlySet<string> = new Set(["svg", "img"]);

/** @hime5 cogload.landing-page.dom-snapshot.empty-ctas */
const EMPTY_CTAS: ReadonlySet<string> = new Set([
  "get started",
  "get started free",
  "learn more",
  "explore",
  "discover",
  "詳しく見る",
  "詳細を見る",
  "詳細はこちら",
  "もっと見る",
]);

/** @hime5 cogload.landing-page.dom-snapshot.unfinished-markers */
const UNFINISHED_MARKERS: readonly string[] = [
  "coming soon",
  "lorem ipsum",
  "開発予定",
  "構想中",
  "準備中",
  "近日公開",
];

const clean = (value: string | null): string => Str.trim(value ?? "");

const normalizeNode = (raw: RawDomNode): RawDomNode => ({
  ...raw,
  tag: Str.toLowerCase(raw.tag),
  classAttr: clean(raw.classAttr),
  role: Str.toLowerCase(clean(raw.role)),
  ownText: Str.trim(raw.ownText),
  fullText: clean(raw.fullText),
});

const selectorOf = (node: RawDomNode): string => {
  const classes = pipe(
    Str.split(" ")(clean(node.classAttr)),
    Arr.filter(Str.isNonEmpty),
    Arr.take(SHOWN_CLASSES),
  );
  let base = node.tag;
  if (Str.isNonEmpty(node.id)) {
    base = `${base}#${node.id}`;
  }
  if (Arr.isReadonlyArrayNonEmpty(classes)) {
    return `${base}.${Arr.join(".")(classes)}`;
  }
  return base;
};

const isVisible = (node: RawDomNode): boolean =>
  node.vis.display !== "none" &&
  node.vis.visibility !== "hidden" &&
  Number(node.vis.opacity) !== TRANSPARENT &&
  node.box.width > NO_SIZE &&
  node.box.height > NO_SIZE;

const ancestorChain = (nodes: readonly RawDomNode[], startIndex: number): readonly RawDomNode[] => {
  const chain: RawDomNode[] = [];
  let cursor = startIndex;
  while (cursor >= START_OFFSET) {
    const current = Arr.get(nodes, cursor);
    if (Option.isNone(current)) {
      break;
    }
    chain.push(current.value);
    cursor = current.value.parentIndex;
  }
  return chain;
};

const effectiveBackground = (nodes: readonly RawDomNode[], node: RawDomNode): Rgba => {
  const layers = pipe(
    ancestorChain(nodes, node.index),
    Arr.flatMap((item) => Option.toArray(parseRgba(item.paint.bg))),
    Arr.filter((rgba) => rgba.alpha > EMPTY_SIZE),
  );
  return compositeLayers(layers);
};

const requiredContrast = (node: RawDomNode): number => {
  const fontPx = cssPx(node.font.size, DEFAULT_FONT_PX);
  const weight = Number(node.font.weight) || DEFAULT_WEIGHT;
  if (fontPx >= LARGE_FONT_PX || (fontPx >= BOLD_FONT_PX && weight >= BOLD_WEIGHT)) {
    return LARGE_CONTRAST;
  }
  return NORMAL_CONTRAST;
};

const contrastFailureOf = (
  nodes: readonly RawDomNode[],
  node: RawDomNode,
): Option.Option<ContrastFailure> => {
  if (Str.isEmpty(node.ownText) || Str.includes("gradient(")(node.paint.img)) {
    return Option.none();
  }
  const parent = Arr.get(nodes, node.parentIndex);
  if (Option.exists(parent, (par) => Str.includes("gradient(")(par.paint.img))) {
    return Option.none();
  }
  return pipe(
    parseRgba(node.paint.fg),
    Option.filter((fg) => fg.alpha > MIN_TEXT_ALPHA),
    Option.flatMap((fg) => {
      const ratio = contrastRatio(fg, effectiveBackground(nodes, node));
      const required = requiredContrast(node);
      return Option.liftPredicate(
        { selector: selectorOf(node), ratio, required },
        () => ratio < required,
      );
    }),
  );
};

const isEmojiCode = (code: number): boolean =>
  Num.between(code, { minimum: DINGBAT_START, maximum: DINGBAT_END }) ||
  Num.between(code, { minimum: PICTOGRAPH_START, maximum: PICTOGRAPH_END });

const hasEmoji = (text: string): boolean => {
  for (const ch of text) {
    if (Option.exists(Str.codePointAt(START_OFFSET)(ch), isEmojiCode)) {
      return true;
    }
  }
  return false;
};

const isColoredStripe = (node: RawDomNode): boolean => {
  const bl = cssPx(node.border.left);
  const br = cssPx(node.border.right);
  const bt = cssPx(node.border.top);
  const bb = cssPx(node.border.bottom);
  if (bl >= MIN_STRIPE_PX && br <= MAX_HAIRLINE_PX) {
    return Option.exists(parseRgba(node.border.leftColor), (col) => col.alpha > MIN_ALPHA);
  }
  if (bt >= MIN_STRIPE_PX && bb <= MAX_HAIRLINE_PX) {
    return Option.exists(parseRgba(node.border.topColor), (col) => col.alpha > MIN_ALPHA);
  }
  return false;
};

const accentsOf = (node: RawDomNode): readonly ColoredNode[] => {
  const selector = selectorOf(node);
  return pipe(
    [node.paint.bg, node.paint.fg, node.border.topColor, node.border.leftColor],
    Arr.flatMap((raw) => Option.toArray(parseRgba(raw))),
    Arr.filter((col) => col.alpha > MIN_ALPHA),
    Arr.map((col): ColoredNode => ({ selector, hex: toHex(col) })),
  );
};

const childrenByParent = (
  visible: readonly RawDomNode[],
): ReadonlyMap<number, readonly RawDomNode[]> => {
  const grouped = new Map<number, RawDomNode[]>();
  for (const node of visible) {
    grouped.getOrInsertComputed(node.parentIndex, () => []).push(node);
  }
  return grouped;
};

const subtreeOf = (
  byParent: ReadonlyMap<number, readonly RawDomNode[]>,
  root: RawDomNode,
): readonly RawDomNode[] => {
  const direct = byParent.get(root.index) ?? [];
  return [
    root,
    ...pipe(
      direct,
      Arr.flatMap((child) => subtreeOf(byParent, child)),
    ),
  ];
};

const isIconHeadingParaCard = (
  byParent: ReadonlyMap<number, readonly RawDomNode[]>,
  card: RawDomNode,
): boolean => {
  const direct = byParent.get(card.index) ?? [];
  if (!Num.between(direct.length, { minimum: FEWEST_STATS, maximum: MOST_STATS })) {
    return false;
  }
  const sub = subtreeOf(byParent, card);
  if (
    pipe(
      sub,
      Arr.some((item) => PROOF_TAGS.has(item.tag)),
    )
  ) {
    return false;
  }
  const hasIcon = pipe(
    sub,
    Arr.some((item) => ICON_TAGS.has(item.tag) && item.box.width <= MAX_ICON_PX),
  );
  const hasHeading = pipe(
    sub,
    Arr.some((item) => HEADING_TAGS.has(item.tag)),
  );
  const hasPara = pipe(
    sub,
    Arr.some((item) => item.tag === "p"),
  );
  return hasIcon && hasHeading && hasPara;
};

const cardRunsOf = (
  visible: readonly RawDomNode[],
  byParent: ReadonlyMap<number, readonly RawDomNode[]>,
): readonly IdenticalCardRun[] =>
  pipe(
    visible,
    Arr.flatMap((container) => {
      const kids = byParent.get(container.index) ?? [];
      const matching = pipe(
        kids,
        Arr.filter((kid) => isIconHeadingParaCard(byParent, kid)),
      );
      return Option.toArray(
        Option.liftPredicate(
          { selector: selectorOf(container), count: matching.length },
          () => kids.length >= FEWEST_CARDS && matching.length === kids.length,
        ),
      );
    }),
  );

const isBadgeBeforeH1 = (h1: RawDomNode, prev: RawDomNode): boolean => {
  const len = clean(prev.fullText).length;
  const gap = h1.box.top - prev.box.bottom;
  return (
    !NON_BADGE_TAGS.has(prev.tag) &&
    Num.between(len, { minimum: SMALLEST_COUNT, maximum: MAX_BADGE_CHARS }) &&
    prev.box.height <= MAX_BADGE_HEIGHT_PX &&
    Num.between(gap, { minimum: MIN_BADGE_GAP_PX, maximum: MAX_BADGE_GAP_PX })
  );
};

const hasHeroBadge = (
  visible: readonly RawDomNode[],
  byParent: ReadonlyMap<number, readonly RawDomNode[]>,
): boolean =>
  pipe(
    Arr.findFirst(visible, (node) => node.tag === "h1"),
    Option.exists((h1) => {
      const siblings = byParent.get(h1.parentIndex) ?? [];
      const pos = Arr.findFirstIndex(siblings, (sib) => sib.index === h1.index);
      if (Option.isNone(pos) || pos.value <= START_OFFSET) {
        return false;
      }
      return Option.exists(Arr.get(siblings, pos.value - ADJACENT_OFFSET), (prev) =>
        isBadgeBeforeH1(h1, prev),
      );
    }),
  );

const isLabeledSvg = (
  byParent: ReadonlyMap<number, readonly RawDomNode[]>,
  node: RawDomNode,
): boolean =>
  node.tag === "svg" &&
  node.box.width >= MIN_SVG_WIDTH &&
  node.box.height >= MIN_SVG_HEIGHT &&
  pipe(
    subtreeOf(byParent, node),
    Arr.some((child) => child.tag === "text"),
  );

const hasFirstScreenProof = (
  visible: readonly RawDomNode[],
  byParent: ReadonlyMap<number, readonly RawDomNode[]>,
  viewportHeight: number,
): boolean =>
  pipe(
    visible,
    Arr.filter((node) => node.box.top < viewportHeight),
    Arr.some(
      (node) =>
        PROOF_TAGS.has(node.tag) ||
        PROOF_ROLES.has(clean(node.role)) ||
        node.hasProductUiAttr ||
        isLabeledSvg(byParent, node),
    ),
  );

const hasUnfinishedText = (node: RawDomNode): boolean => {
  if (Str.isEmpty(node.ownText)) {
    return false;
  }
  const lower = Str.toLowerCase(node.ownText);
  return pipe(
    UNFINISHED_MARKERS,
    Arr.some((marker) => Str.includes(marker)(lower)),
  );
};

const selectorsWhere = (
  visible: readonly RawDomNode[],
  predicate: (node: RawDomNode) => boolean,
): readonly string[] => pipe(visible, Arr.filter(predicate), Arr.map(selectorOf));

const hasGradientImage = (node: RawDomNode): boolean =>
  Str.includes("linear-gradient(")(node.paint.img) ||
  Str.includes("radial-gradient(")(node.paint.img);

const hasUiEmoji = (node: RawDomNode): boolean =>
  UI_COPY_TAGS.has(node.tag) && Str.isNonEmpty(node.ownText) && hasEmoji(node.ownText);

const isEmptyCta = (node: RawDomNode): boolean =>
  CTA_TAGS.has(node.tag) && EMPTY_CTAS.has(Str.toLowerCase(clean(node.fullText)));

export const snapshotFromDom = (page: RawPageDom): ViewportSnapshot => {
  const normalized = pipe(page.nodes, Arr.map(normalizeNode));
  const visible = pipe(normalized, Arr.filter(isVisible));
  const byParent = childrenByParent(visible);
  return {
    viewport: page.viewport,
    viewportWidth: page.viewportWidth,
    viewportHeight: page.viewportHeight,
    scrollWidth: page.scrollWidth,
    bodyFont: page.bodyFont,
    headingFont: page.headingFont,
    hasHeroBadgeAboveH1: hasHeroBadge(visible, byParent),
    hasFirstScreenProductProof: hasFirstScreenProof(visible, byParent, page.viewportHeight),
    identicalIconCardRuns: cardRunsOf(visible, byParent),
    coloredEdgeStripes: selectorsWhere(visible, isColoredStripe),
    glassBlurs: selectorsWhere(visible, (node) => Str.includes("blur(")(node.paint.blur)),
    gradients: selectorsWhere(visible, hasGradientImage),
    accentHexes: pipe(visible, Arr.flatMap(accentsOf)),
    emojiTargets: selectorsWhere(visible, hasUiEmoji),
    lowContrasts: pipe(
      visible,
      Arr.flatMap((node) => Option.toArray(contrastFailureOf(normalized, node))),
    ),
    emptyCtas: selectorsWhere(visible, isEmptyCta),
    unfinishedCopy: selectorsWhere(visible, hasUnfinishedText),
  };
};
