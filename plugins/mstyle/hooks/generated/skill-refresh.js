import { B as defineHook, W as runHookWithServices, i as refreshedSkills, q as layerWebCrypto, z as addContext } from "./lib.js";
import { Ht as tapError, To as match, Z as logError, et as map, ht as orElseSucceed } from "./PlatformError.js";
const skillRefresh = defineHook({
	entry: import.meta.url,
	command: ["hooks/generated/skill-refresh.js"],
	on: { UserPromptSubmit: {} },
	run: (input) => refreshedSkills(input).pipe(map((text) => match(text, {
		onNone: () => ({}),
		onSome: (context) => addContext("UserPromptSubmit", context)
	})), tapError((failure) => logError(`mstyle skill-refresh: ${String(failure)}`)), orElseSucceed(() => ({})))
});
if (import.meta.main) runHookWithServices(skillRefresh, {
	serviceName: "mstyle",
	services: layerWebCrypto
});
export { skillRefresh };
