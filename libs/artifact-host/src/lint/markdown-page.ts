import { escapeAttribute } from "@r_masseater/quinvaro";
import { micromark } from "micromark";
import { gfm, gfmHtml } from "micromark-extension-gfm";

/** @hime5 artifact-host.lint.markdown-page.style */
const STYLE = `
:root { color-scheme: light dark; }
body { margin: 0; font: 16px/1.75 system-ui, "Hiragino Sans", "Noto Sans JP", sans-serif; }
main { box-sizing: border-box; max-width: 46rem; margin: 0 auto; padding: 2.5rem 1.25rem 5rem; }
h1, h2, h3, h4 { line-height: 1.35; text-wrap: balance; }
h1 { font-size: 1.75rem; margin: 0 0 1.5rem; }
h2 { font-size: 1.3rem; margin: 2.5rem 0 0.75rem; }
h3 { font-size: 1.08rem; margin: 2rem 0 0.5rem; }
a { color: LinkText; }
pre { overflow-x: auto; padding: 1rem; background: color-mix(in srgb, CanvasText 6%, Canvas); }
code { font: 0.9em ui-monospace, Menlo, Consolas, monospace; }
table { display: block; overflow-x: auto; border-collapse: collapse; }
th, td { padding: 0.4rem 0.8rem; text-align: start; border-bottom: 1px solid color-mix(in srgb, CanvasText 18%, Canvas); }
blockquote { margin-inline: 0; padding-inline-start: 1rem; border-inline-start: 1px solid color-mix(in srgb, CanvasText 30%, Canvas); }
img { max-width: 100%; }
`;

export const markdownPage = (markdown: string, title: string): string => {
  const body = micromark(markdown, { extensions: [gfm()], htmlExtensions: [gfmHtml()] });
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeAttribute(title)}</title>
<style>${STYLE}</style>
</head>
<body>
<main>
${body}
</main>
</body>
</html>
`;
};
