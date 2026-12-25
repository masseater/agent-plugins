import * as NodePath from "node:path";
import * as NodeUrl from "node:url";
import { Ra as Service, Ut as try_, do as some, lo as none, t as BadArgument, xn as succeed } from "./PlatformError.js";
const TypeId = "~effect/Path";
const Path = Service("effect/Path");
const make = (impl) => Path.of({
	...impl,
	[TypeId]: TypeId,
	resolveWithin(root, input) {
		if (impl.parse(input).root !== "") return none();
		const base = impl.resolve(root);
		const candidate = impl.resolve(base, input);
		const relative = impl.relative(base, candidate);
		return relative === ".." || relative.startsWith(`..${impl.sep}`) || impl.isAbsolute(relative) ? none() : some(candidate);
	}
});
const fileUrlOps = (windows) => ({
	fromFileUrl: (url) => try_({
		try: () => NodeUrl.fileURLToPath(url, { windows }),
		catch: (cause) => new BadArgument({
			module: "Path",
			method: "fromFileUrl",
			cause
		})
	}),
	toFileUrl: (path) => try_({
		try: () => NodeUrl.pathToFileURL(path, { windows }),
		catch: (cause) => new BadArgument({
			module: "Path",
			method: "toFileUrl",
			cause
		})
	})
});
const layerPosix = succeed(Path)(make({
	...NodePath.posix,
	...fileUrlOps(false)
}));
const layerWin32 = succeed(Path)(make({
	...NodePath.win32,
	...fileUrlOps(true)
}));
const layer = succeed(Path)(make({
	...NodePath,
	...fileUrlOps(void 0)
}));
export { Path as i, layerPosix as n, layerWin32 as r, layer as t };
