import { describe, expect, it, vi } from "vite-plus/test";

import { CodeBlock } from "./blocks.ts";

/** @hime5 agent-visualize.markdown.blocks-test.start */
const START = 0;
/** @hime5 agent-visualize.markdown.blocks-test.slow-step */
const SLOW_STEP = 1000;

describe("CodeBlock", () => {
  it("colors the tokens of a language it knows", () => {
    expect(CodeBlock("ts", "const answer = 42;").html).toBe(
      '<div class="code"><span class="code-lang">ts</span><pre><code class="language-ts"><span style="color:var(--code-token-keyword)">const</span> <span style="color:var(--code-token-constant)">answer</span> <span style="color:var(--code-token-keyword)">=</span> <span style="color:var(--code-token-constant)">42</span>;</code></pre></div>',
    );
  });

  it("colors every token however long the machine takes", () => {
    const clock = vi.spyOn(Date, "now");
    clock.mockReturnValueOnce(START).mockReturnValue(SLOW_STEP);
    const { html } = CodeBlock("ts", "const answer = 42;");
    clock.mockRestore();

    expect(html).toContain('<span style="color:var(--code-token-constant)">42</span>');
  });

  it("escapes the code inside a colored token", () => {
    expect(CodeBlock("ts", 'const tag = "<b>";').html).toContain("&quot;&lt;b&gt;&quot;");
  });

  it("leaves a language it does not know as plain text", () => {
    expect(CodeBlock("fumx", "a < b").html).toBe(
      '<div class="code"><span class="code-lang">fumx</span><pre><code class="language-fumx">a &lt; b</code></pre></div>',
    );
  });
});
