import { i as __toESM } from "../_runtime.mjs";
import { V as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as isTrustedActor, f as sanitizeLogin, l as isValidLogin, n as SOURCE_LABEL } from "./github-CiEymXsW.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { I as useStation, P as readToken, h as Button } from "./router-EdPuKzps.mjs";
import { t as Badge } from "./badge-8PbK4b3G.mjs";
import { n as relTime } from "./time-CfZ-8PHK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/unknown-person-CD6Qjksk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DEED = {
	push: "pushed code",
	star: "starred a repo",
	fork: "forked a repo",
	issue: "worked an issue",
	pull: "touched a pull request",
	member: "got access",
	follow: "followed you",
	release: "cut a release",
	create: "created something",
	delete: "deleted something",
	comment: "left a comment",
	open: "opened a file",
	modify: "changed a file",
	mail: "showed up in mail",
	call: "was on a call",
	message: "sent a text",
	meeting: "was in a meeting",
	other: "showed up"
};
function whatTheyDid(kind) {
	return DEED[kind] ?? "showed up";
}
function placeOf(event) {
	if (event.repo) return event.repo;
	if (event.counterpart && event.counterpart !== event.actorLogin) return event.counterpart;
	return null;
}
function whyUnknown(event) {
	const source = SOURCE_LABEL[event.source] ?? event.source;
	const place = placeOf(event);
	return `Showed up on ${source}${place ? ` (${place})` : ""}. You have not said you know them. Not you. Not a named AI.`;
}
var NOT_A_PERSON = /* @__PURE__ */ new Set([
	"conductor",
	"honesty",
	"honesty local"
]);
function isNamedAi(login, named) {
	const n = login.trim().toLowerCase();
	return named.some((ai) => ai.name.toLowerCase() === n || ai.aliases.some((alias) => alias.toLowerCase() === n));
}
function isUnknownLogin(login, owner, known, named, isAi) {
	const clean = login.trim();
	if (!clean) return false;
	if (NOT_A_PERSON.has(clean.toLowerCase())) return false;
	if (isTrustedActor(clean, owner, known)) return false;
	if (isNamedAi(clean, named)) return false;
	if (isAi?.(clean)) return false;
	return true;
}
function namesOn(event) {
	const names = [event.actorLogin];
	if (event.counterpart) names.push(event.counterpart);
	return names.map((name) => name.trim()).filter(Boolean);
}
function rankEvent(event) {
	if (event.source === "local" || event.source === "home" || event.source === "datacenter") return 0;
	if (event.source === "github") return 2;
	return 1;
}
function deriveUnknownPeople(events, owner, known, named, isAi) {
	const buckets = /* @__PURE__ */ new Map();
	for (const event of events) for (const login of namesOn(event)) {
		if (!isUnknownLogin(login, owner, known, named, isAi)) continue;
		const key = login.toLowerCase();
		const prior = buckets.get(key) ?? {
			login,
			events: []
		};
		if (login.toLowerCase() === event.actorLogin.toLowerCase() && event.actorName) prior.name = event.actorName;
		prior.events.push(event);
		buckets.set(key, prior);
	}
	return [...buckets.values()].map((bucket) => {
		const last = [...bucket.events].sort((a, b) => {
			const rank = rankEvent(b) - rankEvent(a);
			if (rank !== 0) return rank;
			return a.at < b.at ? 1 : -1;
		})[0];
		const files = /* @__PURE__ */ new Set();
		const sources = /* @__PURE__ */ new Set();
		for (const event of bucket.events) {
			for (const file of event.files) files.add(file);
			if (event.repo) files.add(event.repo);
			sources.add(SOURCE_LABEL[event.source] ?? event.source);
		}
		return {
			login: bucket.login,
			name: bucket.name,
			eventCount: bucket.events.length,
			lastAt: last.at,
			lastWhat: whatTheyDid(last.kind),
			lastWhere: placeOf(last),
			lastSource: SOURCE_LABEL[last.source] ?? last.source,
			lastSummary: last.summary,
			lastUrl: last.url,
			why: whyUnknown(last),
			files: [...files],
			sources: [...sources]
		};
	}).sort((a, b) => a.lastAt < b.lastAt ? 1 : -1);
}
function githubUrlFor(login) {
	const clean = sanitizeLogin(login);
	if (!isValidLogin(clean)) return null;
	return `https://github.com/${clean}`;
}
function isEmail(login) {
	return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(login.trim());
}
async function findOutWho(person, token) {
	const login = person.login.trim();
	if (person.lastSource === "Local") return {
		kind: "local",
		heading: `${login} showed up as a program on this computer.`,
		lines: ["That is not a stranger in the mail. Honesty Local saw it in the process list.", "If it is an AI app, press Treat as AI. If it is a person you know, press I know them."]
	};
	if (isEmail(login) || person.lastSource === "Mail") return {
		kind: "mail",
		heading: `${login} showed up in mail.`,
		lines: [person.lastSummary || "No extra line on the message.", person.lastWhere ? `With: ${person.lastWhere}` : "No other name on the thread."],
		openUrl: login.includes("@") ? `mailto:${login}` : void 0,
		openLabel: login.includes("@") ? "Open in mail" : void 0
	};
	const gh = githubUrlFor(login);
	if (gh) try {
		const headers = {
			Accept: "application/vnd.github+json",
			"X-GitHub-Api-Version": "2022-11-28"
		};
		if (token) headers.Authorization = `Bearer ${token}`;
		const res = await fetch(`https://api.github.com/users/${sanitizeLogin(login)}`, { headers });
		if (res.status === 404) return {
			kind: "github",
			heading: `No GitHub account named ${login}.`,
			lines: ["They still showed up in your record. Open what they did, or mark that you know them."],
			openUrl: person.lastUrl,
			openLabel: person.lastUrl ? "Open what they did" : void 0
		};
		if (!res.ok) return {
			kind: "github",
			heading: `GitHub did not answer for ${login}.`,
			lines: [`HTTP ${res.status}. You can still open their GitHub page.`],
			openUrl: gh,
			openLabel: "Open GitHub"
		};
		const body = await res.json();
		const lines = [
			body.name ? `Name: ${body.name}` : "No display name on GitHub.",
			body.bio?.trim() ? body.bio.trim() : "No bio.",
			body.company ? `Company: ${body.company}` : null,
			body.location ? `Place: ${body.location}` : null,
			body.type ? `Account: ${body.type}` : null,
			typeof body.public_repos === "number" ? `Public repos: ${body.public_repos}` : null,
			body.created_at ? `GitHub since ${body.created_at.slice(0, 10)}` : null
		].filter((line) => Boolean(line));
		return {
			kind: "github",
			heading: body.name ? `${body.name} (@${login})` : `@${login} on GitHub`,
			lines,
			openUrl: body.html_url ?? gh,
			openLabel: "Open GitHub"
		};
	} catch {
		return {
			kind: "github",
			heading: `Could not reach GitHub for ${login}.`,
			lines: ["Network failed. You can still open the page."],
			openUrl: gh,
			openLabel: "Open GitHub"
		};
	}
	return {
		kind: "other",
		heading: `${login} showed up in the record.`,
		lines: [person.lastSummary || `${person.lastSource} · ${person.lastWhat}`, person.why],
		openUrl: person.lastUrl,
		openLabel: person.lastUrl ? "Open what they did" : void 0
	};
}
function UnknownPersonRow({ person }) {
	const [who, setWho] = (0, import_react.useState)(null);
	const [looking, setLooking] = (0, import_react.useState)(false);
	async function look() {
		setLooking(true);
		const result = await findOutWho(person, readToken() || void 0);
		setWho(result);
		setLooking(false);
	}
	const github = githubUrlFor(person.login);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-medium",
							children: person.name ?? person.login
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-muted",
							children: [
								person.lastSource,
								person.lastWhere ? ` · ${person.lastWhere}` : "",
								" · ",
								person.lastWhat,
								person.lastAt ? ` · ${relTime(person.lastAt)}` : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-subtle",
							children: person.why
						}),
						person.lastSummary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: person.lastSummary
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
					tone: "danger",
					children: "you don't know them"
				})]
			}),
			who ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 rounded-md border border-border bg-surface-2 px-3 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-medium",
					children: who.heading
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm text-muted",
					children: who.lines.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: line }, line))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "primary",
						disabled: looking,
						onClick: () => void look(),
						children: looking ? "Looking" : who ? "Look again" : "Who is this"
					}),
					github ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: github,
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex h-11 items-center rounded-sm border border-border bg-surface px-3 text-sm hover:bg-surface-2",
						children: "Open GitHub"
					}) : null,
					person.lastUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: person.lastUrl,
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex h-11 items-center rounded-sm border border-border bg-surface px-3 text-sm hover:bg-surface-2",
						children: "Open what they did"
					}) : null,
					who?.openUrl && who.openUrl !== github && who.openUrl !== person.lastUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: who.openUrl,
						target: "_blank",
						rel: "noreferrer",
						className: "inline-flex h-11 items-center rounded-sm border border-border bg-surface px-3 text-sm hover:bg-surface-2",
						children: who.openLabel ?? "Open"
					}) : null,
					person.lastSource === "Local" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => {
							useStation.getState().addAi(person.login);
							toast(`${person.login} is an AI on this computer, not a stranger.`);
						},
						children: "Treat as AI"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "sm",
						variant: "secondary",
						onClick: () => {
							useStation.getState().addKnown(person.login);
							toast(`${person.login} is someone you know.`);
						},
						children: "I know them"
					})
				]
			})
		]
	});
}
//#endregion
export { deriveUnknownPeople as n, UnknownPersonRow as t };
