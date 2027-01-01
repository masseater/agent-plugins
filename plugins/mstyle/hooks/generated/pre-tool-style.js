import { B as defineHook, W as runHookWithServices, n as OTHER_TOOLS, q as layerWebCrypto, r as enteredTool } from "./lib.js";
import { G as gen } from "./PlatformError.js";
const isOther = (toolName) => new RegExp(OTHER_TOOLS, "u").test(toolName);
const preToolStyle = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/pre-tool-style.js"],
	on: { PreToolUse: { matcher: OTHER_TOOLS } },
	run: (input) => gen(function* entering() {
		if (!isOther(input.tool_name)) return {};
		return yield* enteredTool(input);
	})
});
if (import.meta.main) runHookWithServices(preToolStyle, {
	serviceName: "mstyle",
	services: layerWebCrypto
});
export { preToolStyle };
