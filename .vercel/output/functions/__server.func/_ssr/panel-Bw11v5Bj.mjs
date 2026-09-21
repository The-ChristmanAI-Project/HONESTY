import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { R as cn } from "./router-EdPuKzps.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/panel-Bw11v5Bj.js
var import_jsx_runtime = require_jsx_runtime();
function PageHeader({ kicker, title, children, actions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "kicker",
		children: kicker
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl text-fg",
				children: title
			}), children ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 text-sm text-muted",
				children
			}) : null]
		}), actions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex flex-wrap items-center gap-3",
			children: actions
		}) : null]
	})] });
}
function Panel({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: cn("rounded-2xl border border-border bg-surface p-5", className),
		...props
	});
}
//#endregion
export { Panel as n, PageHeader as t };
