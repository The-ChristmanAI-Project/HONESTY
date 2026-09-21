import { x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { R as cn } from "./router-EdPuKzps.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/badge-8PbK4b3G.js
var import_jsx_runtime = require_jsx_runtime();
function Badge({ className, tone = "muted", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-medium tracking-wide", {
			muted: "bg-surface-2 text-muted border-border",
			sage: "bg-sage/15 text-sage border-sage/30",
			danger: "bg-danger/15 text-danger border-danger/30",
			paper: "bg-accent/10 text-fg border-border"
		}[tone], className),
		...props
	});
}
//#endregion
export { Badge as t };
