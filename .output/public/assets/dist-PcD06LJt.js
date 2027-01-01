import { r as __toESM } from "./rolldown-runtime-nwr4M8im.js";
import { G as useLayoutEffect2, Ot as require_react } from "./index-CDfGeMSo.js";
// node_modules/@radix-ui/react-id/dist/index.mjs
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", {
	value,
	configurable: true
});
var useReactId = import_react[" useId ".trim().toString()];
var count = 0;
function useIdModern(deterministicId) {
	const id = useReactId();
	return deterministicId || `radix-${id}`;
}
__name(useIdModern, "useIdModern");
function useIdLegacy(deterministicId) {
	const [id, setId] = import_react.useState(void 0);
	useLayoutEffect2(() => {
		if (!deterministicId) setId((reactId) => reactId ?? String(count++));
	}, [deterministicId]);
	return deterministicId || (id ? `radix-${id}` : "");
}
__name(useIdLegacy, "useIdLegacy");
var useId = typeof useReactId === "function" ? useIdModern : useIdLegacy;
export { useId as t };
