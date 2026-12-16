import { Effect } from "effect";

import type {
  BrowserPage,
  EvalElement,
  Viewport,
} from "#/skills/gitbook-slides/scripts/browser.ts";
import { browserCall } from "#/skills/gitbook-slides/scripts/browser.ts";

import type { ViewportKind } from "./audit.ts";
import type { RawDomNode } from "./dom-snapshot.ts";
import { snapshotFromDom } from "./dom-snapshot.ts";

/** @hime5 cogload.landing-page.inspect.desktop */
export const DESKTOP: Viewport = { width: 1440, height: 900 };
/** @hime5 cogload.landing-page.inspect.mobile */
export const MOBILE: Viewport = { width: 375, height: 812 };

/** @hime5 cogload.landing-page.inspect.text-node-type */
const TEXT_NODE_TYPE = 3;
/** @hime5 cogload.landing-page.inspect.no-parent */
const NO_PARENT = -1;

/** @hime5 cogload.landing-page.inspect.node-eval-arg */
interface NodeEvalArg {
  readonly textNodeType: number;
  readonly noParent: number;
}

/** @hime5 cogload.landing-page.inspect.page-meta */
interface PageMeta {
  readonly scrollWidth: number;
  readonly bodyFont: string;
  readonly headingFont: string;
}

const extractMeta = (html: EvalElement): PageMeta => {
  const doc = html.ownerDocument;
  const win = doc.defaultView;
  if (win === null) {
    return { scrollWidth: html.scrollWidth, bodyFont: "", headingFont: "" };
  }
  const h1 = doc.querySelector("h1");
  let headingFont = "";
  if (h1 !== null) {
    headingFont = win.getComputedStyle(h1).fontFamily;
  }
  return {
    scrollWidth: html.scrollWidth,
    bodyFont: win.getComputedStyle(doc.body).fontFamily,
    headingFont,
  };
};

const extractNodes = (html: EvalElement, arg: NodeEvalArg): readonly RawDomNode[] => {
  const win = html.ownerDocument.defaultView;
  if (win === null) {
    return [];
  }
  const indexMap = new Map<EvalElement | null, number>();
  return Array.from(html.ownerDocument.querySelectorAll("body *"), (el, index) => {
    indexMap.set(el, index);
    const st = win.getComputedStyle(el);
    const rc = el.getBoundingClientRect();
    return {
      index,
      parentIndex: indexMap.get(el.parentElement) ?? arg.noParent,
      tag: el.tagName,
      id: el.id,
      classAttr: el.getAttribute("class"),
      role: el.getAttribute("role"),
      hasProductUiAttr: "productUi" in el.dataset,
      ownText: Array.from(el.childNodes, (ch) => {
        if (ch.nodeType === arg.textNodeType) {
          return ch.textContent ?? "";
        }
        return "";
      }).join(""),
      fullText: el.textContent,
      box: { top: rc.top, bottom: rc.bottom, width: rc.width, height: rc.height },
      vis: { display: st.display, visibility: st.visibility, opacity: st.opacity },
      font: { size: st.fontSize, weight: st.fontWeight },
      paint: {
        fg: st.color,
        bg: st.backgroundColor,
        img: st.backgroundImage,
        blur: st.backdropFilter,
      },
      border: {
        top: st.borderTopWidth,
        right: st.borderRightWidth,
        bottom: st.borderBottomWidth,
        left: st.borderLeftWidth,
        topColor: st.borderTopColor,
        leftColor: st.borderLeftColor,
      },
    };
  });
};

export const inspectViewport = Effect.fn("inspectViewport")(function* inspectViewport(
  page: BrowserPage,
  viewport: ViewportKind,
  size: Viewport,
) {
  const arg: NodeEvalArg = { textNodeType: TEXT_NODE_TYPE, noParent: NO_PARENT };
  yield* browserCall(() => page.setViewportSize(size));
  const root = page.locator("html");
  const meta = yield* browserCall(() => root.evaluate(extractMeta, arg));
  const nodes = yield* browserCall(() => root.evaluate(extractNodes, arg));
  return snapshotFromDom({
    viewport,
    viewportWidth: size.width,
    viewportHeight: size.height,
    scrollWidth: meta.scrollWidth,
    bodyFont: meta.bodyFont,
    headingFont: meta.headingFont,
    nodes,
  });
});
