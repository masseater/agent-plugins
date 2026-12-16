import { Array as Arr, Option, String as Str, pipe } from "effect";

/** @hime5 cogload.landing-page.audit.colored-node */
export interface ColoredNode {
  readonly selector: string;
  readonly hex: string;
}

/** @hime5 cogload.landing-page.audit.identical-card-run */
export interface IdenticalCardRun {
  readonly selector: string;
  readonly count: number;
}

/** @hime5 cogload.landing-page.audit.contrast-failure */
export interface ContrastFailure {
  readonly selector: string;
  readonly ratio: number;
  readonly required: number;
}

/** @hime5 cogload.landing-page.audit.viewport-kind */
export type ViewportKind = "desktop" | "mobile";

/** @hime5 cogload.landing-page.audit.viewport-snapshot */
export interface ViewportSnapshot {
  readonly viewport: ViewportKind;
  readonly viewportWidth: number;
  readonly viewportHeight: number;
  readonly scrollWidth: number;
  readonly bodyFont: string;
  readonly headingFont: string;
  readonly hasHeroBadgeAboveH1: boolean;
  readonly hasFirstScreenProductProof: boolean;
  readonly identicalIconCardRuns: readonly IdenticalCardRun[];
  readonly coloredEdgeStripes: readonly string[];
  readonly glassBlurs: readonly string[];
  readonly gradients: readonly string[];
  readonly accentHexes: readonly ColoredNode[];
  readonly emojiTargets: readonly string[];
  readonly lowContrasts: readonly ContrastFailure[];
  readonly emptyCtas: readonly string[];
  readonly unfinishedCopy: readonly string[];
}

/** @hime5 cogload.landing-page.audit.finding */
export interface Finding {
  readonly rule: string;
  readonly viewport: ViewportKind;
  readonly target: string;
  readonly message: string;
}

/** @hime5 cogload.landing-page.audit.allowances */
interface Allowances {
  readonly declaredHexes: ReadonlySet<string>;
  readonly allowsInter: boolean;
  readonly allowsGradient: boolean;
}

/** @hime5 cogload.landing-page.audit.start */
const START = 0;
/** @hime5 cogload.landing-page.audit.drop-first */
const DROP_FIRST = 1;
/** @hime5 cogload.landing-page.audit.hex-body-length */
const HEX_BODY_LENGTH = 6;
/** @hime5 cogload.landing-page.audit.min-identical-cards */
const MIN_IDENTICAL_CARDS = 3;
/** @hime5 cogload.landing-page.audit.ratio-digits */
const RATIO_DIGITS = 2;

/** @hime5 cogload.landing-page.audit.default-purples */
const DEFAULT_PURPLES: ReadonlySet<string> = new Set([
  "#8b5cf6",
  "#a855f7",
  "#7c3aed",
  "#6366f1",
  "#4f46e5",
  "#9333ea",
  "#c084fc",
  "#818cf8",
]);

/** @hime5 cogload.landing-page.audit.browser-fallback-fonts */
const BROWSER_FALLBACK_FONTS: ReadonlySet<string> = new Set([
  "",
  "times",
  "times new roman",
  "serif",
  "sans-serif",
]);

const isHexDigit = (ch: string): boolean => (ch >= "0" && ch <= "9") || (ch >= "a" && ch <= "f");

const isHexBody = (body: string): boolean =>
  body.length === HEX_BODY_LENGTH && pipe(Str.split("")(body), Arr.every(isHexDigit));

const collectDeclaredHexes = (lower: string): ReadonlySet<string> =>
  new Set(
    pipe(
      Str.split("#")(lower),
      Arr.drop(DROP_FIRST),
      Arr.map((segment) => Str.slice(START, HEX_BODY_LENGTH)(segment)),
      Arr.filter(isHexBody),
      Arr.map((body) => `#${body}`),
    ),
  );

const allowancesOf = (designMarkdown: string): Allowances => {
  const lower = Str.toLowerCase(designMarkdown);
  return {
    declaredHexes: collectDeclaredHexes(lower),
    allowsInter: Str.includes("inter")(lower),
    allowsGradient:
      Str.includes("gradient")(lower) || Str.includes("グラデーション")(designMarkdown),
  };
};

const normalizeFont = (raw: string): string =>
  pipe(
    Str.split(",")(raw),
    Arr.head,
    Option.map((first) =>
      pipe(first, Str.trim, Str.replaceAll('"', ""), Str.replaceAll("'", ""), Str.toLowerCase),
    ),
    Option.getOrElse(() => ""),
  );

const interTarget = (heading: string): string => {
  if (heading === "inter") {
    return "h1";
  }
  return "body";
};

const fontFindings = (snapshot: ViewportSnapshot, allowances: Allowances): readonly Finding[] => {
  const body = normalizeFont(snapshot.bodyFont);
  const heading = normalizeFont(snapshot.headingFont);
  const fallback = Option.toArray(
    Option.liftPredicate(
      {
        rule: "default-font",
        viewport: snapshot.viewport,
        target: "body",
        message: `body falls back to an unconfigured browser font (${snapshot.bodyFont || "unset"}). Assign explicit display and body fonts.`,
      } satisfies Finding,
      () => BROWSER_FALLBACK_FONTS.has(body),
    ),
  );
  const inter = Option.toArray(
    Option.liftPredicate(
      {
        rule: "default-font",
        viewport: snapshot.viewport,
        target: interTarget(heading),
        message:
          "Inter is used without declaring it in DESIGN.md. Choose deliberate display and body fonts for this product.",
      } satisfies Finding,
      () => !allowances.allowsInter && (body === "inter" || heading === "inter"),
    ),
  );
  return [...fallback, ...inter];
};

const singleFinding = (condition: boolean, finding: Finding): readonly Finding[] =>
  Option.toArray(Option.liftPredicate(finding, () => condition));

const mappedFindings = <Item>(
  items: readonly Item[],
  toFinding: (item: Item) => Finding,
): readonly Finding[] => pipe(items, Arr.map(toFinding));

const layoutFindings = (snapshot: ViewportSnapshot): readonly Finding[] => {
  const overflow = singleFinding(snapshot.scrollWidth > snapshot.viewportWidth, {
    rule: "horizontal-overflow",
    viewport: snapshot.viewport,
    target: "documentElement",
    message: `Page overflows horizontally (${String(snapshot.scrollWidth)}px > ${String(snapshot.viewportWidth)}px).`,
  });
  const proof = singleFinding(
    snapshot.viewport === "desktop" && !snapshot.hasFirstScreenProductProof,
    {
      rule: "missing-product-proof",
      viewport: snapshot.viewport,
      target: "first-screen",
      message:
        "The first screen contains only marketing prose and buttons. Show the completed product UI or a concrete input/output demo above the fold.",
    },
  );
  const badge = singleFinding(snapshot.hasHeroBadgeAboveH1, {
    rule: "hero-pill-badge",
    viewport: snapshot.viewport,
    target: "h1",
    message:
      "A small pill/badge sits directly above h1. Remove the decorative badge and let the headline and product UI speak directly.",
  });
  const cards = pipe(
    snapshot.identicalIconCardRuns,
    Arr.filter((run) => run.count >= MIN_IDENTICAL_CARDS),
    Arr.map((run): Finding => ({
      rule: "identical-icon-cards",
      viewport: snapshot.viewport,
      target: run.selector,
      message: `${String(run.count)} sibling cards repeat the same icon-heading-paragraph template. Show real product parts or varied domain views instead.`,
    })),
  );
  return [...overflow, ...proof, ...badge, ...cards];
};

const gradientFindings = (
  snapshot: ViewportSnapshot,
  allowances: Allowances,
): readonly Finding[] => {
  if (allowances.allowsGradient) {
    return [];
  }
  return mappedFindings(snapshot.gradients, (selector) => ({
    rule: "decorative-gradient",
    viewport: snapshot.viewport,
    target: selector,
    message:
      "Gradient background or gradient text is used without DESIGN.md opt-in. Use flat color surfaces.",
  }));
};

const purpleFindings = (snapshot: ViewportSnapshot, allowances: Allowances): readonly Finding[] =>
  pipe(
    snapshot.accentHexes,
    Arr.map(({ selector, hex }) => ({ selector, normalized: Str.toLowerCase(hex) })),
    Arr.filter(
      ({ normalized }) =>
        DEFAULT_PURPLES.has(normalized) && !allowances.declaredHexes.has(normalized),
    ),
    Arr.map(({ selector, normalized }): Finding => ({
      rule: "default-purple-accent",
      viewport: snapshot.viewport,
      target: selector,
      message: `Default LLM purple/indigo (${normalized}) is used without declaring it in DESIGN.md.`,
    })),
  );

const surfaceFindings = (
  snapshot: ViewportSnapshot,
  allowances: Allowances,
): readonly Finding[] => [
  ...mappedFindings(snapshot.coloredEdgeStripes, (selector) => ({
    rule: "colored-edge-stripe",
    viewport: snapshot.viewport,
    target: selector,
    message:
      "Card uses a thick colored single-edge stripe border. Separate hierarchy with flat surface brightness steps and 1px hairline borders.",
  })),
  ...mappedFindings(snapshot.glassBlurs, (selector) => ({
    rule: "glassmorphism-blur",
    viewport: snapshot.viewport,
    target: selector,
    message: "backdrop-filter blur is applied. Use opaque flat surface tokens instead.",
  })),
  ...gradientFindings(snapshot, allowances),
  ...purpleFindings(snapshot, allowances),
];

const copyAndContrastFindings = (snapshot: ViewportSnapshot): readonly Finding[] => [
  ...mappedFindings(snapshot.emojiTargets, (target) => ({
    rule: "emoji-in-ui",
    viewport: snapshot.viewport,
    target,
    message: "Pictographic emoji is used in UI headings, navigation, badges or buttons.",
  })),
  ...mappedFindings(snapshot.lowContrasts, (failure) => ({
    rule: "low-contrast",
    viewport: snapshot.viewport,
    target: failure.selector,
    message: `Text contrast ratio ${failure.ratio.toFixed(RATIO_DIGITS)}:1 is below WCAG AA ${failure.required.toFixed(RATIO_DIGITS)}:1.`,
  })),
  ...mappedFindings(snapshot.emptyCtas, (target) => ({
    rule: "generic-cta",
    viewport: snapshot.viewport,
    target,
    message:
      "CTA uses an empty generic label (such as Get Started or Learn More). Name the concrete action.",
  })),
  ...mappedFindings(snapshot.unfinishedCopy, (target) => ({
    rule: "unfinished-copy",
    viewport: snapshot.viewport,
    target,
    message:
      "Page contains placeholder or unfinished wording (such as Coming Soon or 構想中). Write the LP as an already completed product.",
  })),
];

const scopedFindings = (
  snapshot: ViewportSnapshot,
  findings: readonly Finding[],
): readonly Finding[] => {
  if (snapshot.viewport === "desktop") {
    return findings;
  }
  return pipe(
    findings,
    Arr.filter((finding) => finding.rule === "horizontal-overflow"),
  );
};

export const auditSnapshots = (
  snapshots: readonly ViewportSnapshot[],
  designMarkdown = "",
): readonly Finding[] => {
  const allowances = allowancesOf(designMarkdown);
  return pipe(
    snapshots,
    Arr.flatMap((snapshot) =>
      scopedFindings(snapshot, [
        ...layoutFindings(snapshot),
        ...fontFindings(snapshot, allowances),
        ...surfaceFindings(snapshot, allowances),
        ...copyAndContrastFindings(snapshot),
      ]),
    ),
  );
};
