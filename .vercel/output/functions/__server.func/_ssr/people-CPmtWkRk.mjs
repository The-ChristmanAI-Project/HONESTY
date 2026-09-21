import { i as __toESM } from "../_runtime.mjs";
import { V as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as isTrustedActor, i as deriveActors, t as KIND_LABEL } from "./github-CiEymXsW.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { I as useStation, h as Button } from "./router-EdPuKzps.mjs";
import { n as Panel, t as PageHeader } from "./panel-Bw11v5Bj.mjs";
import { t as Badge } from "./badge-8PbK4b3G.mjs";
import { t as Input } from "./input-DZcgxKCZ.mjs";
import { n as relTime } from "./time-CfZ-8PHK.mjs";
import { i as deriveThreads } from "./comms-C3iC6i4a.mjs";
import { n as deriveUnknownPeople, t as UnknownPersonRow } from "./unknown-person-CD6Qjksk.mjs";
import { r as isAiLogin } from "./ai-scan-PHToMw8x.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/people-CPmtWkRk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PeoplePage() {
	const events = useStation((s) => s.events);
	const actors = (0, import_react.useMemo)(() => deriveActors(events), [events]);
	const threads = (0, import_react.useMemo)(() => deriveThreads(events), [events]);
	const known = useStation((s) => s.knownActors);
	const namedAis = useStation((s) => s.namedAis);
	const owner = useStation((s) => s.settings.githubUser);
	const [name, setName] = (0, import_react.useState)("");
	const unknown = (0, import_react.useMemo)(() => deriveUnknownPeople(events, owner, known, namedAis, (login) => isAiLogin(login, namedAis)), [
		events,
		owner,
		known,
		namedAis
	]);
	const knownPeople = actors.filter((actor) => !isAiLogin(actor.login, namedAis) && isTrustedActor(actor.login, owner, known));
	function addKnown(e) {
		e.preventDefault();
		const login = name.trim();
		if (!login) return;
		useStation.getState().addKnown(login);
		setName("");
		toast(`${login} marked known`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "People",
				title: "Who showed up.",
				children: "People you don't know are accounts in GitHub, mail, or calls that you have not named. They are not the model on Anthropic's computers. Named AIs sit on AIs."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: addKnown,
				className: "mt-6 flex max-w-lg flex-col gap-3 sm:flex-row sm:items-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: name,
					onChange: (e) => setName(e.target.value),
					placeholder: "Name or login",
					"aria-label": "Known person"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					children: "Mark known"
				})]
			}),
			known.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 flex flex-wrap gap-2",
				children: known.map((login) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => useStation.getState().removeKnown(login),
					className: "min-h-11 rounded-sm border border-border bg-surface px-3 text-sm text-muted hover:text-fg",
					children: [login, " · remove"]
				}) }, login))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-10 text-xl",
				children: "People you don't know"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-[62ch] text-sm text-muted",
				children: "Name, where they showed up, and what they did. Press I know them if they belong here."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-3 sm:grid-cols-2",
				children: unknown.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted",
					children: "Nobody unknown in the record. A new GitHub account or mail address lands here first."
				}) : unknown.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnknownPersonRow, { person }) }) }, person.login))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mt-10 text-xl",
				children: "People you know"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-4 grid gap-3 sm:grid-cols-2",
				children: knownPeople.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "text-sm text-muted",
					children: "You, so far. Name someone above to keep them here."
				}) : knownPeople.map((actor) => {
					const thread = threads.find((item) => item.who.toLowerCase() === actor.login.toLowerCase());
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium",
								children: actor.name ?? actor.login
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 font-mono text-xs tabular-nums text-subtle",
								children: [
									actor.eventCount,
									" time",
									actor.eventCount === 1 ? "" : "s",
									thread ? ` · ${thread.count} mail or calls` : "",
									actor.lastAt ? ` · ${relTime(actor.lastAt)}` : ""
								]
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: "sage",
								children: "you know them"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 flex flex-wrap gap-1",
							children: actor.kinds.map((kind) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: KIND_LABEL[kind] }, kind))
						}),
						actor.files.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 truncate font-mono text-xs text-subtle",
							children: actor.files.slice(0, 3).join(" · ")
						}) : null
					] }) }, actor.login);
				})
			})
		]
	});
}
//#endregion
export { PeoplePage as component };
