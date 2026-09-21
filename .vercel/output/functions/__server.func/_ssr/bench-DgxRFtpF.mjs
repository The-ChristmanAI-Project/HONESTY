import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { h as Button } from "./router-EdPuKzps.mjs";
import { n as Panel, t as PageHeader } from "./panel-Bw11v5Bj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/bench-DgxRFtpF.js
var import_jsx_runtime = require_jsx_runtime();
var THEBENCH = "http://127.0.0.1:4849";
function BenchDoor() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			kicker: "Bench",
			title: "THEBENCH is the bench.",
			children: "This desk watches who is on your computer and who is answering from theirs. THEBENCH takes the tape. One bench. Bags land on ELEMENTS."
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
			className: "mt-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Drop the recording on THEBENCH. Filament hears. Lucent watches. The bag is /Volumes/ELEMENTS/EVIDENCE. Honesty does not keep a second drop."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: THEBENCH,
					className: "mt-6 inline-flex",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, { children: "Open THEBENCH" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 font-mono text-xs text-subtle",
					children: THEBENCH
				})
			]
		})]
	});
}
//#endregion
export { BenchDoor as component };
