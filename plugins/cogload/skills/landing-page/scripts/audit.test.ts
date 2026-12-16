import { expect, it } from "@effect/vitest";
import { Array as Arr, pipe } from "effect";

import { auditSnapshots } from "./audit.ts";
import type { ViewportSnapshot } from "./audit.ts";
import { snapshotFromDom } from "./dom-snapshot.ts";
import type { RawDomNode, RawPageDom } from "./dom-snapshot.ts";

/** @hime5 cogload.landing-page.audit.test.desktop-width */
const DESKTOP_WIDTH = 1440;
/** @hime5 cogload.landing-page.audit.test.desktop-height */
const DESKTOP_HEIGHT = 900;
/** @hime5 cogload.landing-page.audit.test.mobile-width */
const MOBILE_WIDTH = 375;
/** @hime5 cogload.landing-page.audit.test.mobile-height */
const MOBILE_HEIGHT = 812;
/** @hime5 cogload.landing-page.audit.test.overflow-width */
const OVERFLOW_WIDTH = 420;
/** @hime5 cogload.landing-page.audit.test.three-cards */
const THREE_CARDS = 3;
/** @hime5 cogload.landing-page.audit.test.low-ratio */
const LOW_RATIO = 2.8;
/** @hime5 cogload.landing-page.audit.test.required-aa */
const REQUIRED_AA = 4.5;
/** @hime5 cogload.landing-page.audit.test.no-parent */
const NO_PARENT = -1;
/** @hime5 cogload.landing-page.audit.test.first-index */
const FIRST_INDEX = 0;
/** @hime5 cogload.landing-page.audit.test.second-index */
const SECOND_INDEX = 1;
/** @hime5 cogload.landing-page.audit.test.badge-top */
const BADGE_TOP = 40;
/** @hime5 cogload.landing-page.audit.test.badge-bottom */
const BADGE_BOTTOM = 64;
/** @hime5 cogload.landing-page.audit.test.badge-height */
const BADGE_HEIGHT = 24;
/** @hime5 cogload.landing-page.audit.test.h1-top */
const H1_TOP = 80;
/** @hime5 cogload.landing-page.audit.test.h1-bottom */
const H1_BOTTOM = 128;
/** @hime5 cogload.landing-page.audit.test.h1-height */
const H1_HEIGHT = 48;
/** @hime5 cogload.landing-page.audit.test.sample-width */
const SAMPLE_WIDTH = 300;

/** @hime5 cogload.landing-page.audit.test.clean-desktop */
const CLEAN_DESKTOP: ViewportSnapshot = {
  viewport: "desktop",
  viewportWidth: DESKTOP_WIDTH,
  viewportHeight: DESKTOP_HEIGHT,
  scrollWidth: DESKTOP_WIDTH,
  bodyFont: '"Zen Kaku Gothic New", sans-serif',
  headingFont: '"Zen Maru Gothic", sans-serif',
  hasHeroBadgeAboveH1: false,
  hasFirstScreenProductProof: true,
  identicalIconCardRuns: [],
  coloredEdgeStripes: [],
  glassBlurs: [],
  gradients: [],
  accentHexes: [{ selector: "button.cta", hex: "#0f766e" }],
  emojiTargets: [],
  lowContrasts: [],
  emptyCtas: [],
  unfinishedCopy: [],
};

/** @hime5 cogload.landing-page.audit.test.clean-mobile */
const CLEAN_MOBILE: ViewportSnapshot = {
  ...CLEAN_DESKTOP,
  viewport: "mobile",
  viewportWidth: MOBILE_WIDTH,
  viewportHeight: MOBILE_HEIGHT,
  scrollWidth: MOBILE_WIDTH,
};

/** @hime5 cogload.landing-page.audit.test.base-node */
const BASE_NODE: RawDomNode = {
  index: FIRST_INDEX,
  parentIndex: NO_PARENT,
  tag: "span",
  id: "",
  classAttr: "pill",
  role: "",
  hasProductUiAttr: false,
  ownText: "✨ AI Powered",
  fullText: "✨ AI Powered",
  box: { top: BADGE_TOP, bottom: BADGE_BOTTOM, width: SAMPLE_WIDTH, height: BADGE_HEIGHT },
  vis: { display: "inline-block", visibility: "visible", opacity: "1" },
  font: { size: "14px", weight: "500" },
  paint: {
    fg: "rgb(140, 140, 140)",
    bg: "rgb(20, 20, 20)",
    img: "none",
    blur: "blur(12px)",
  },
  border: {
    top: "0px",
    right: "0px",
    bottom: "0px",
    left: "4px",
    topColor: "rgba(0, 0, 0, 0)",
    leftColor: "rgb(139, 92, 246)",
  },
};

const rulesOf = (snapshots: readonly ViewportSnapshot[], design = ""): readonly string[] =>
  pipe(
    auditSnapshots(snapshots, design),
    Arr.map((finding) => finding.rule),
  );

it("passes a clean product-first LP on desktop and mobile", () => {
  expect(auditSnapshots([CLEAN_DESKTOP, CLEAN_MOBILE])).toStrictEqual([]);
});

it("reports generic AI slop patterns across typography, palette, layout and copy", () => {
  const slop: ViewportSnapshot = {
    ...CLEAN_DESKTOP,
    bodyFont: "Inter, sans-serif",
    headingFont: "Inter, sans-serif",
    hasHeroBadgeAboveH1: true,
    hasFirstScreenProductProof: false,
    identicalIconCardRuns: [{ selector: "section.features > div.grid", count: THREE_CARDS }],
    coloredEdgeStripes: ["div.callout"],
    glassBlurs: ["div.glass-card"],
    gradients: ["header.hero"],
    accentHexes: [{ selector: "a.primary", hex: "#8b5cf6" }],
    emojiTargets: ["h2.feature-title"],
    lowContrasts: [{ selector: "p.muted", ratio: LOW_RATIO, required: REQUIRED_AA }],
    emptyCtas: ["a.primary"],
    unfinishedCopy: ["section.roadmap"],
  };
  const mobileOverflow: ViewportSnapshot = { ...CLEAN_MOBILE, scrollWidth: OVERFLOW_WIDTH };

  expect(rulesOf([slop, mobileOverflow])).toStrictEqual([
    "missing-product-proof",
    "hero-pill-badge",
    "identical-icon-cards",
    "default-font",
    "colored-edge-stripe",
    "glassmorphism-blur",
    "decorative-gradient",
    "default-purple-accent",
    "emoji-in-ui",
    "low-contrast",
    "generic-cta",
    "unfinished-copy",
    "horizontal-overflow",
  ]);
});

it("honors explicit palette and font decisions recorded in DESIGN.md", () => {
  const intentional: ViewportSnapshot = {
    ...CLEAN_DESKTOP,
    headingFont: "Inter, sans-serif",
    accentHexes: [{ selector: "button.brand", hex: "#7c3aed" }],
  };

  expect(auditSnapshots([intentional], "Accent: #7c3aed\nHeading font: Inter\n")).toStrictEqual([]);
});

it("derives badge, stripe, blur, purple, emoji and contrast findings from raw DOM nodes", () => {
  const h1Node: RawDomNode = {
    ...BASE_NODE,
    index: SECOND_INDEX,
    tag: "h1",
    classAttr: "hero",
    ownText: "✨ 構想中のツール",
    fullText: "✨ 構想中のツール",
    box: { top: H1_TOP, bottom: H1_BOTTOM, width: SAMPLE_WIDTH, height: H1_HEIGHT },
  };
  const raw: RawPageDom = {
    viewport: "desktop",
    viewportWidth: DESKTOP_WIDTH,
    viewportHeight: DESKTOP_HEIGHT,
    scrollWidth: DESKTOP_WIDTH,
    bodyFont: "Inter",
    headingFont: "Inter",
    nodes: [BASE_NODE, h1Node],
  };
  const snapshot = snapshotFromDom(raw);

  expect(snapshot.hasHeroBadgeAboveH1).toBe(true);
  expect(snapshot.coloredEdgeStripes).toContain("span.pill");
  expect(snapshot.glassBlurs).toContain("span.pill");
  expect(snapshot.emojiTargets).toContain("h1.hero");
  expect(snapshot.unfinishedCopy).toContain("h1.hero");
});
