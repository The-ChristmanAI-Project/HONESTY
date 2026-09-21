import { n as format, t as formatDistanceToNowStrict } from "../_libs/date-fns.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/time-CfZ-8PHK.js
function absTime(iso) {
	try {
		return format(new Date(iso), "d MMM yyyy · HH:mm");
	} catch {
		return iso;
	}
}
function relTime(iso) {
	try {
		return formatDistanceToNowStrict(new Date(iso), { addSuffix: true });
	} catch {
		return iso;
	}
}
//#endregion
export { relTime as n, absTime as t };
