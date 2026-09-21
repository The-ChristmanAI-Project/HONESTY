import { i as __toESM } from "../_runtime.mjs";
import { t as __exportAll } from "./rolldown-runtime-D7D4PA-g.mjs";
import { V as require_react, _ as createFileRoute, b as useRouter, d as HeadContent, f as useRouterState, g as lazyRouteComponent, h as Outlet, m as createRouter, u as Scripts, v as createRootRoute, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as TSS_SERVER_FUNCTION, r as getServerFnById, t as createServerFn } from "./ssr.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { d as mergeEvents, r as belongsToStation } from "./github-CiEymXsW.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
import { n as toast, t as Toaster } from "../_libs/sonner.mjs";
import { a as string, i as object, n as literal, o as union, r as number, t as array } from "../_libs/zod.mjs";
import { c as MessageSquare, d as FileText, i as ScrollText, l as KeyRound, m as Clapperboard, n as TriangleAlert, o as Radio, p as Ellipsis, r as Settings2, s as Radar, t as Users, u as House } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/utils-C_uf36nf.js
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/store-B2ecjDGb.js
function liveModels(models) {
	return models.filter((model) => model.status === "in_use");
}
function currentFromTheirComputers(models) {
	return liveModels(fromTheirComputers(models));
}
function currentOnYourComputer(models) {
	return liveModels(onYourComputerModels(models));
}
function modelsThrough(models, via) {
	const name = via.trim().toLowerCase();
	if (!name) return [];
	return liveModels(models).filter((model) => (model.via || "").trim().toLowerCase() === name);
}
function reasoningNow(models) {
	const live = liveModels(models);
	return live.find((model) => model.role === "reasoning") ?? live[0] ?? null;
}
function reasoningLine(models) {
	const current = reasoningNow(models);
	if (!current) return null;
	const where = current.where === "datacenter" ? current.provider : "this computer";
	const via = current.via ? ` via ${current.via}` : "";
	return `${current.name} @ ${where}${via}`;
}
function probeBody(vault) {
	return {
		nvidia: vault.nvidia,
		ollama: vault.ollama,
		openai: vault.openai,
		anthropic: vault.anthropic,
		awsAccessKeyId: vault.awsAccessKeyId,
		awsSecretAccessKey: vault.awsSecretAccessKey,
		awsRegion: vault.awsRegion || "us-east-1"
	};
}
function statusLabel(model) {
	if (model.status === "in_use") return model.where === "datacenter" ? "answering now" : "on this computer";
	if (model.status === "configured") return "picked";
	return "available";
}
function fromTheirComputers(models) {
	return models.filter((model) => model.where === "datacenter");
}
function onYourComputerModels(models) {
	return models.filter((model) => model.where === "local");
}
function companyComputers(provider) {
	const name = provider.trim();
	if (/^aws$/i.test(name)) return "Amazon's computers";
	if (/^ollama$/i.test(name)) return "Ollama's cloud";
	if (/^gemini$/i.test(name)) return "Google's computers";
	if (!name) return "their computers";
	return `${name}'s computers`;
}
function modelPlainLine(model) {
	const company = companyComputers(model.provider);
	if (model.via) return `${company} · through ${model.via}`;
	return company;
}
var KNOWN_SOURCES = [
	"github",
	"home",
	"local",
	"datacenter",
	"mail",
	"wire",
	"calendar",
	"outlook",
	"teams"
];
function ledgerSource(value) {
	if (typeof value === "string" && KNOWN_SOURCES.includes(value)) return value;
	return "local";
}
function modelEventId(model) {
	return `local-model-${model.provider}-${model.id}`.toLowerCase();
}
/** Live-now cards only. Ledger history uses `local-model-{name}-{ISO}` and must stay. */
function isLiveNowId(id) {
	const lower = id.toLowerCase();
	if (lower.startsWith("local-live-")) return true;
	return lower.startsWith("local-model-") && !/\d{4}-\d{2}-\d{2}t/.test(lower);
}
function dropLiveNow(events) {
	return events.filter((event) => !isLiveNowId(event.id));
}
function pruneStaleLive(events, runningNames, modelIds) {
	return events.filter((event) => {
		const id = event.id.toLowerCase();
		if (id.startsWith("local-live-")) return runningNames.has(id.slice(11));
		if (isLiveNowId(event.id)) {
			if (!modelIds) return true;
			return modelIds.has(id);
		}
		return true;
	});
}
function eventsFromLocal(snap) {
	const at = snap.last_scan || snap.last_model_scan || (/* @__PURE__ */ new Date()).toISOString();
	const live = (snap.running ?? []).map((row) => ({
		id: `local-live-${row.name}`,
		at,
		kind: "open",
		source: "local",
		actorLogin: row.name,
		files: [],
		summary: `${row.name} is on ${snap.machine} now · ${row.count} process${row.count === 1 ? "" : "es"}`
	}));
	const models = (snap.models ?? []).filter((model) => model.status === "in_use").sort((a, b) => Number(b.status === "in_use") - Number(a.status === "in_use")).map((model) => {
		const via = model.via ? ` through ${model.via}` : "";
		const company = companyComputers(model.provider);
		const liveNow = model.status === "in_use";
		const summary = model.where === "datacenter" ? liveNow ? `${model.name} is answering now on ${company}${via}` : `${model.name} is the model ${model.via ?? model.provider} picked on ${company}` : liveNow ? `${model.name} is loaded on this computer${via}` : `${model.name} is installed on this computer`;
		return {
			id: modelEventId(model),
			at: model.at || at,
			kind: "open",
			source: model.where === "datacenter" ? "datacenter" : "local",
			actorLogin: model.provider,
			counterpart: model.name,
			files: [],
			summary
		};
	});
	const ledger = (snap.ledger ?? []).map((item) => ({
		id: `local-${item.kind}-${item.name}-${item.at}`,
		at: item.at,
		kind: item.kind === "stop" ? "other" : "open",
		source: ledgerSource(item.source),
		actorLogin: item.name,
		files: [],
		summary: item.summary
	}));
	return [
		...models,
		...live,
		...ledger
	];
}
/** Public events observed on EverettNC's GitHub. Replaced as soon as a live pull lands. */
var SEED_EVENTS = [
	{
		id: "seed-cs-6788e8e",
		at: "2026-09-03T05:27:09Z",
		kind: "push",
		source: "github",
		actorLogin: "EverettNC",
		repo: "EverettNC/Christman-Sound",
		files: [
			"christman_sound/corti_receiver.py",
			"christman_sound/word_ear_receiver.py",
			"pyproject.toml"
		],
		summary: "Touched 3 files in EverettNC/Christman-Sound",
		url: "https://github.com/EverettNC/Christman-Sound/commit/6788e8e609a8f3232859143a797f9cdaca67e7e4",
		sha: "6788e8e609a8f3232859143a797f9cdaca67e7e4"
	},
	{
		id: "gh-14170933516",
		at: "2026-08-31T23:22:40Z",
		kind: "issue",
		source: "github",
		actorLogin: "EverettNC",
		repo: "The-ChristmanAI-Project/Harvest-Now-Decrypt-Later",
		files: [],
		summary: "Closed issue: Help wanted: constant-time Rust ML-KEM backend (PyO3) on The-ChristmanAI-Project/Harvest-Now-Decrypt-Later",
		url: "https://github.com/The-ChristmanAI-Project/Harvest-Now-Decrypt-Later/issues/4"
	},
	{
		id: "gh-19551977104",
		at: "2026-08-31T08:04:24Z",
		kind: "push",
		source: "github",
		actorLogin: "EverettNC",
		repo: "EverettNC/Harvest-Now-Decrypt-Later",
		files: [
			"CONTRIBUTING.md",
			".github/CODEOWNERS",
			"christman_crypto/__init__.py",
			"README.md"
		],
		summary: "Touched 4 files in EverettNC/Harvest-Now-Decrypt-Later",
		url: "https://github.com/EverettNC/Harvest-Now-Decrypt-Later",
		sha: "fb855f36beda1762b31ea7ff1061ebe21c29464f"
	},
	{
		id: "gh-19544262235",
		at: "2026-08-31T09:54:00Z",
		kind: "push",
		source: "github",
		actorLogin: "EverettNC",
		repo: "EverettNC/mcp-media-ingestor",
		files: [
			"main.py",
			"dashboard.html",
			"server.py",
			"EAR.py"
		],
		summary: "Touched 4 files in EverettNC/mcp-media-ingestor",
		url: "https://github.com/EverettNC/mcp-media-ingestor",
		sha: "ccbf92a970e9350e234cfc25cb8a665083af1c38"
	}
];
var TOKEN_KEY = "honesty.github-token";
function readToken() {
	if (typeof window === "undefined") return "";
	return window.localStorage.getItem(TOKEN_KEY) ?? "";
}
function writeToken(token) {
	if (typeof window === "undefined") return;
	if (token.trim()) window.localStorage.setItem(TOKEN_KEY, token.trim());
	else window.localStorage.removeItem(TOKEN_KEY);
}
var defaultSettings = {
	stationName: "Home Station",
	githubUser: "EverettNC",
	githubOrg: "The-ChristmanAI-Project",
	pollSeconds: 180
};
var useStation = create()(persist((set) => ({
	hydrated: false,
	armed: false,
	pulling: false,
	lastFetchedAt: null,
	lastError: null,
	warnings: [],
	rateRemaining: null,
	folderLabel: null,
	mailWarning: null,
	mailLoginUrl: null,
	mailLoginRequired: false,
	pullingMail: false,
	wireSources: [],
	localSeated: false,
	localMachine: null,
	localPlatform: null,
	datacenterModels: [],
	modelNote: null,
	settings: defaultSettings,
	namedAis: [
		{
			id: "ai-grok",
			name: "Grok",
			aliases: ["grok", "xai"],
			running: false
		},
		{
			id: "ai-copilot",
			name: "Copilot",
			aliases: [
				"copilot",
				"copilot-swe-agent",
				"github-copilot"
			],
			running: false
		},
		{
			id: "ai-claude",
			name: "Claude",
			aliases: ["claude", "anthropic"],
			running: false
		}
	],
	knownActors: ["EverettNC"],
	watches: [{
		id: "watch-desk",
		path: "Home Station / desk",
		note: "Named seat of this watch. Not a kernel hook."
	}],
	events: SEED_EVENTS,
	reports: [],
	repos: [],
	setHydrated: () => set({ hydrated: true }),
	setArmed: (armed) => set({ armed }),
	setPulling: (pulling) => set({ pulling }),
	setSettings: (patch) => set((state) => ({ settings: {
		...state.settings,
		...patch
	} })),
	applyPull: ({ events, repos, warnings, fetchedAt, rateRemaining, ok }) => set((state) => {
		const scoped = events.filter((event) => belongsToStation(event, state.settings.githubUser, state.settings.githubOrg));
		return {
			events: mergeEvents(state.events, scoped).filter((event) => event.source !== "github" || belongsToStation(event, state.settings.githubUser, state.settings.githubOrg)),
			repos,
			warnings,
			lastFetchedAt: fetchedAt,
			lastError: ok || scoped.length ? null : warnings[0] ?? "No record returned.",
			pulling: false,
			rateRemaining
		};
	}),
	addEvent: (event) => set((state) => ({ events: mergeEvents(state.events, [event]) })),
	addAi: (name, aliases) => set((state) => {
		const clean = name.trim();
		if (!clean) return state;
		if (state.namedAis.some((ai) => ai.name.toLowerCase() === clean.toLowerCase())) return state;
		const extra = (aliases ?? "").split(/[,;\s]+/).map((item) => item.trim()).filter(Boolean);
		return { namedAis: [...state.namedAis, {
			id: `ai-${Date.now().toString(36)}`,
			name: clean,
			aliases: extra.length ? extra : [clean],
			running: false
		}] };
	}),
	removeAi: (id) => set((state) => ({ namedAis: state.namedAis.filter((ai) => ai.id !== id) })),
	setAiRunning: (id, running) => set((state) => ({ namedAis: state.namedAis.map((ai) => ai.id === id ? {
		...ai,
		running,
		runningFrom: running ? "hand" : void 0,
		runningSince: running ? (/* @__PURE__ */ new Date()).toISOString() : void 0
	} : ai) })),
	applyLocal: ({ machine, platform, running, models, modelNote, events }) => set((state) => {
		const names = new Set(running.map((row) => row.name.trim().toLowerCase()).filter(Boolean));
		const nextModels = models ?? state.datacenterModels;
		const modelIds = new Set(nextModels.filter((model) => model.status === "in_use").map((model) => modelEventId(model)));
		const namedAis = state.namedAis.map((ai) => {
			if (names.has(ai.name.toLowerCase())) return {
				...ai,
				running: true,
				runningFrom: "local",
				runningSince: ai.runningSince ?? (/* @__PURE__ */ new Date()).toISOString()
			};
			if (ai.runningFrom === "local") return {
				...ai,
				running: false,
				runningFrom: void 0
			};
			return ai;
		});
		for (const row of running) {
			const clean = row.name.trim();
			if (!clean) continue;
			if (namedAis.some((ai) => ai.name.toLowerCase() === clean.toLowerCase())) continue;
			namedAis.push({
				id: `ai-local-${clean.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
				name: clean,
				aliases: [clean],
				running: true,
				runningFrom: "local",
				runningSince: (/* @__PURE__ */ new Date()).toISOString()
			});
		}
		return {
			localSeated: true,
			localMachine: machine,
			localPlatform: platform,
			datacenterModels: nextModels,
			modelNote: modelNote === void 0 ? state.modelNote : modelNote,
			namedAis,
			events: mergeEvents(pruneStaleLive(state.events, names, modelIds), events)
		};
	}),
	applyConductor: (feed) => set((state) => {
		const running = feed.running ?? [];
		const events = (feed.ledger ?? []).map((item) => ({
			id: `local-${item.kind}-${item.name}-${item.at}`,
			at: item.at,
			kind: item.kind === "stop" ? "other" : "open",
			source: ledgerSource(item.source),
			actorLogin: item.name,
			files: [],
			summary: item.summary
		}));
		const names = new Set(running.map((row) => row.name.trim().toLowerCase()).filter(Boolean));
		const namedAis = state.namedAis.map((ai) => {
			if (names.has(ai.name.toLowerCase())) return {
				...ai,
				running: true,
				runningFrom: "local"
			};
			if (ai.runningFrom === "local") return {
				...ai,
				running: false,
				runningFrom: void 0
			};
			return ai;
		});
		return {
			localSeated: true,
			localMachine: feed.machine ?? state.localMachine,
			localPlatform: feed.platform ?? state.localPlatform,
			datacenterModels: feed.models ?? state.datacenterModels,
			namedAis,
			events: mergeEvents(state.events, events)
		};
	}),
	markLocalGone: () => set((state) => ({
		localSeated: false,
		datacenterModels: [],
		modelNote: null,
		namedAis: state.namedAis.map((ai) => ai.runningFrom === "local" ? {
			...ai,
			running: false,
			runningFrom: void 0
		} : ai),
		events: dropLiveNow(state.events)
	})),
	addKnown: (login) => set((state) => {
		const clean = login.trim().replace(/^@/, "");
		if (!clean) return state;
		if (state.knownActors.some((name) => name.toLowerCase() === clean.toLowerCase())) return state;
		return { knownActors: [...state.knownActors, clean] };
	}),
	removeKnown: (login) => set((state) => ({ knownActors: state.knownActors.filter((name) => name.toLowerCase() !== login.toLowerCase()) })),
	addWatch: (path, note) => set((state) => ({ watches: [...state.watches, {
		id: `watch-${Date.now().toString(36)}`,
		path: path.trim(),
		note: note.trim()
	}] })),
	removeWatch: (id) => set((state) => ({ watches: state.watches.filter((watch) => watch.id !== id) })),
	addReport: (report) => set((state) => ({ reports: [report, ...state.reports].slice(0, 40) })),
	removeReport: (id) => set((state) => ({ reports: state.reports.filter((report) => report.id !== id) })),
	setFolderLabel: (folderLabel) => set({ folderLabel }),
	setPullingMail: (pullingMail) => set({ pullingMail }),
	applyMail: ({ events, warning, loginRequired, loginUrl, sources }) => set((state) => ({
		events: mergeEvents(state.events, events),
		mailWarning: warning,
		mailLoginRequired: loginRequired,
		mailLoginUrl: loginUrl ?? null,
		pullingMail: false,
		wireSources: sources ?? state.wireSources
	})),
	clearLedger: () => set({
		events: [],
		warnings: [],
		lastError: null
	})
}), {
	name: "honesty-station",
	skipHydration: true,
	partialize: (state) => ({
		armed: state.armed,
		settings: state.settings,
		namedAis: state.namedAis,
		knownActors: state.knownActors,
		watches: state.watches,
		events: state.events,
		reports: state.reports,
		repos: state.repos,
		lastFetchedAt: state.lastFetchedAt,
		folderLabel: state.folderLabel
	})
}));
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/local-agent-DU9rCAnh.js
var STORAGE = "honesty.keys.v1";
var EMPTY_VAULT = {
	nvidia: "",
	ollama: "",
	openai: "",
	anthropic: "",
	xai: "",
	awsAccessKeyId: "",
	awsSecretAccessKey: "",
	awsRegion: ""
};
var KEY_SLOTS = [
	{
		id: "nvidia",
		label: "NVIDIA",
		hint: "NVIDIA_API_KEY or NGC_API_KEY"
	},
	{
		id: "ollama",
		label: "Ollama",
		hint: "OLLAMA_API_KEY"
	},
	{
		id: "aws",
		label: "AWS",
		hint: "access key, secret, region"
	},
	{
		id: "openai",
		label: "OpenAI",
		hint: "OPENAI_API_KEY"
	},
	{
		id: "anthropic",
		label: "Anthropic",
		hint: "ANTHROPIC_API_KEY"
	},
	{
		id: "xai",
		label: "xAI",
		hint: "XAI_API_KEY"
	}
];
var ALIASES = {
	NVIDIA_API_KEY: "nvidia",
	NGC_API_KEY: "nvidia",
	NVAPI_KEY: "nvidia",
	NVIDIA_KEY: "nvidia",
	OLLAMA_API_KEY: "ollama",
	OLLAMA_KEY: "ollama",
	OPENAI_API_KEY: "openai",
	OPENAI_KEY: "openai",
	ANTHROPIC_API_KEY: "anthropic",
	ANTHROPIC_KEY: "anthropic",
	CLAUDE_API_KEY: "anthropic",
	XAI_API_KEY: "xai",
	GROK_API_KEY: "xai",
	XAI_KEY: "xai",
	AWS_ACCESS_KEY_ID: "awsAccessKeyId",
	AWS_SECRET_ACCESS_KEY: "awsSecretAccessKey",
	AWS_REGION: "awsRegion",
	AWS_DEFAULT_REGION: "awsRegion"
};
function emptyVault() {
	return { ...EMPTY_VAULT };
}
function readVault() {
	if (typeof window === "undefined") return emptyVault();
	try {
		const raw = window.localStorage.getItem(STORAGE);
		if (!raw) return emptyVault();
		const parsed = JSON.parse(raw);
		return {
			nvidia: typeof parsed.nvidia === "string" ? parsed.nvidia : "",
			ollama: typeof parsed.ollama === "string" ? parsed.ollama : "",
			openai: typeof parsed.openai === "string" ? parsed.openai : "",
			anthropic: typeof parsed.anthropic === "string" ? parsed.anthropic : "",
			xai: typeof parsed.xai === "string" ? parsed.xai : "",
			awsAccessKeyId: typeof parsed.awsAccessKeyId === "string" ? parsed.awsAccessKeyId : "",
			awsSecretAccessKey: typeof parsed.awsSecretAccessKey === "string" ? parsed.awsSecretAccessKey : "",
			awsRegion: typeof parsed.awsRegion === "string" ? parsed.awsRegion : ""
		};
	} catch {
		return emptyVault();
	}
}
function writeVault(vault) {
	if (typeof window === "undefined") return;
	window.localStorage.setItem(STORAGE, JSON.stringify(vault));
}
function clearVault() {
	if (typeof window === "undefined") return;
	window.localStorage.removeItem(STORAGE);
}
function slotSeated(vault, id) {
	if (id === "aws") return Boolean(vault.awsAccessKeyId && vault.awsSecretAccessKey);
	return Boolean(vault[id]);
}
function maskSecret(value) {
	const clean = value.trim();
	if (!clean) return "";
	if (clean.length <= 4) return "••••";
	return `•••• ${clean.slice(-4)}`;
}
function seatedCount(vault) {
	return KEY_SLOTS.filter((slot) => slotSeated(vault, slot.id)).length;
}
function assign(vault, name, value) {
	const key = name.trim().replace(/^export\s+/i, "").replace(/["']/g, "");
	const mapped = ALIASES[key.toUpperCase()] ?? ALIASES[key];
	const clean = value.trim().replace(/^["']|["']$/g, "");
	if (!mapped || !clean) return;
	vault[mapped] = clean;
}
function guessBare(vault, value) {
	const clean = value.trim();
	if (!clean || clean.includes("\n") || clean.includes("=")) return;
	if (clean.startsWith("sk-ant-")) vault.anthropic = clean;
	else if (clean.startsWith("xai-")) vault.xai = clean;
	else if (clean.startsWith("sk-")) vault.openai = clean;
	else if (/^AKIA[0-9A-Z]{16}$/i.test(clean)) vault.awsAccessKeyId = clean;
	else if (/^nvapi-/i.test(clean) || /^nvdev-/i.test(clean)) vault.nvidia = clean;
}
function parseDroppedText(text, current) {
	const next = { ...current };
	const body = text.replace(/^\uFEFF/, "").trim();
	if (!body) return next;
	try {
		const json = JSON.parse(body);
		if (json && typeof json === "object" && !Array.isArray(json)) {
			for (const [name, value] of Object.entries(json)) if (typeof value === "string") assign(next, name, value);
			return next;
		}
	} catch {}
	const lines = body.split(/\r?\n/);
	let inDefault = true;
	for (const line of lines) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith(";")) continue;
		const profile = trimmed.match(/^\[(.+)]$/);
		if (profile) {
			inDefault = profile[1].toLowerCase() === "default";
			continue;
		}
		const env = trimmed.match(/^(?:export\s+)?([A-Za-z0-9_]+)\s*=\s*(.*)$/);
		if (env) {
			assign(next, env[1], env[2]);
			continue;
		}
		const cred = trimmed.match(/^(aws_access_key_id|aws_secret_access_key|region)\s*=\s*(.+)$/i);
		if (cred && inDefault) assign(next, cred[1].toLowerCase() === "region" ? "AWS_REGION" : cred[1].toUpperCase(), cred[2]);
	}
	if (lines.length === 1) guessBare(next, body);
	return next;
}
async function parseDroppedFiles(files, current) {
	let next = { ...current };
	for (const file of Array.from(files)) next = parseDroppedText(await file.text(), next);
	return next;
}
var LOCAL_URL = "http://127.0.0.1:8787";
async function probeLocal() {
	try {
		const ctrl = new AbortController();
		const timer = window.setTimeout(() => ctrl.abort(), 900);
		const res = await fetch(`${LOCAL_URL}/api/status`, { signal: ctrl.signal });
		window.clearTimeout(timer);
		if (!res.ok) return null;
		return await res.json();
	} catch {
		return null;
	}
}
function applySnap(snap) {
	useStation.getState().applyLocal({
		machine: snap.machine,
		platform: snap.platform,
		running: snap.running ?? [],
		models: snap.models ?? [],
		modelNote: snap.model_note ?? null,
		events: eventsFromLocal(snap)
	});
}
async function pullLocal() {
	const snap = await probeLocal();
	const was = useStation.getState().localSeated;
	if (!snap) {
		if (was) {
			useStation.getState().markLocalGone();
			toast("Honesty Local went quiet. This desk still has the record.");
		}
		return false;
	}
	applySnap(snap);
	if (!was) {
		const n = snap.running?.length ?? 0;
		const model = reasoningLine(snap.models ?? []);
		toast([n ? `Honesty Local seated. ${n} AI program${n === 1 ? "" : "s"} on the computer.` : "Honesty Local seated. No named AI desktop program is running.", model ? `Reasoning: ${model}.` : null].filter(Boolean).join(" "));
	}
	return true;
}
async function probeDatacenter(vault) {
	const seated = vault ?? readVault();
	try {
		const ctrl = new AbortController();
		const timer = window.setTimeout(() => ctrl.abort(), 9e3);
		const res = await fetch(`${LOCAL_URL}/api/models/probe`, {
			method: "POST",
			headers: { "content-type": "application/json" },
			body: JSON.stringify(probeBody(seated)),
			signal: ctrl.signal
		});
		window.clearTimeout(timer);
		if (!res.ok) return false;
		const snap = await probeLocal();
		if (snap) applySnap(snap);
		return true;
	} catch {
		return false;
	}
}
async function pullDatacenterIfKeyed() {
	if (!useStation.getState().localSeated) return;
	if (seatedCount(readVault()) === 0) return;
	await probeDatacenter();
}
//#endregion
//#region node_modules/.nitro/vite/services/ssr/assets/router-EdPuKzps.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-dvh flex-col items-center justify-center gap-3 bg-bg px-6 text-center text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-danger",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 1.75
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-xl",
				children: "Something went wrong"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm text-muted",
				children: error.message || "An unexpected error occurred. Try reloading the page."
			})
		]
	});
}
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	if (typeof window === "undefined") return () => {};
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	const parentOrigin = resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		if (envelope.data.type === "hello") {
			if (!HelloSchema.safeParse(event.data).success) return;
			announce();
			return;
		}
		if (envelope.data.type === "navigate") {
			const parsed = NavigateSchema.safeParse(event.data);
			if (!parsed.success) return;
			navigate(parsed.data.path);
			queueMicrotask(reportLocation);
			return;
		}
		if (envelope.data.type === "history") {
			const parsed = HistorySchema.safeParse(event.data);
			if (!parsed.success) return;
			if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
			window.history.go(parsed.data.delta);
		}
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 font-medium select-none transition-[opacity,transform,background-color,color,border-color] duration-quick ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-40 active:not-disabled:scale-95", {
	variants: {
		variant: {
			primary: "bg-accent text-accent-fg hover:opacity-90",
			secondary: "border border-border bg-surface text-fg hover:bg-surface-2 hover:border-border-strong",
			ghost: "text-fg hover:bg-surface-2",
			danger: "bg-danger text-paper hover:opacity-90"
		},
		size: {
			sm: "h-11 px-3 text-sm rounded-sm",
			md: "h-11 px-4 text-sm rounded-md",
			lg: "h-12 px-5 text-base rounded-md"
		}
	},
	defaultVariants: {
		variant: "primary",
		size: "md"
	}
});
function Button({ className, variant, size, type = "button", ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type,
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		...props
	});
}
var SESSION = "honesty.intro.played";
function introAlreadyPlayed() {
	if (typeof window === "undefined") return true;
	try {
		return window.sessionStorage.getItem(SESSION) === "1";
	} catch {
		return false;
	}
}
function markPlayed() {
	try {
		window.sessionStorage.setItem(SESSION, "1");
	} catch {}
}
function Intro({ onDone }) {
	const video = (0, import_react.useRef)(null);
	const [muted, setMuted] = (0, import_react.useState)(true);
	const finished = (0, import_react.useRef)(false);
	function finish() {
		if (finished.current) return;
		finished.current = true;
		markPlayed();
		onDone();
	}
	(0, import_react.useEffect)(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
			const id = window.setTimeout(finish, 900);
			return () => window.clearTimeout(id);
		}
		const el = video.current;
		if (!el) return;
		const play = async () => {
			el.muted = true;
			try {
				await el.play();
			} catch {}
		};
		play();
		const onCanPlay = () => {
			if (el.paused) play();
		};
		el.addEventListener("canplay", onCanPlay);
		return () => el.removeEventListener("canplay", onCanPlay);
	}, []);
	async function unmute() {
		const el = video.current;
		if (!el) return;
		el.muted = false;
		setMuted(false);
		try {
			await el.play();
		} catch {
			el.muted = true;
			setMuted(true);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80] flex flex-col bg-bg",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": "Honesty above all else",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
				ref: video,
				className: "absolute inset-0 size-full object-contain bg-bg",
				src: "/family/honesty-above-all.mp4",
				poster: "/family/family.jpg",
				playsInline: true,
				muted: true,
				preload: "auto",
				onEnded: finish
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-bg to-transparent" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-bg to-transparent" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mt-auto flex flex-wrap items-center justify-between gap-3 px-5 pb-safe py-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-lg italic text-fg",
					children: "Honesty above all else."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [muted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						onClick: () => void unmute(),
						children: "Sound"
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "primary",
						onClick: finish,
						children: "Enter the desk"
					})]
				})]
			})
		]
	});
}
var LOCAL_BIND = "127.0.0.1:8787";
var DESK_BIND = "127.0.0.1:8788";
var CONDUCTOR_LOCAL = `http://${LOCAL_BIND}`;
var CONDUCTOR_CHANNEL = "honesty-conductor";
var RISK = {
	dark: 0,
	empty: 1,
	blocked: 2,
	review: 3,
	clean: 4
};
function dressStatus(status) {
	if (status === "clean") return {
		label: "On this computer",
		tone: "sage"
	};
	if (status === "review") return {
		label: "Seen, not running",
		tone: "paper"
	};
	if (status === "blocked") return {
		label: "Blocked",
		tone: "paper"
	};
	if (status === "empty") return {
		label: "Not seen here",
		tone: "muted"
	};
	return {
		label: "Dark",
		tone: "danger"
	};
}
function hoursAgo(iso) {
	if (!iso) return null;
	const ms = Date.parse(iso);
	if (!Number.isFinite(ms)) return null;
	return Math.max(0, (Date.now() - ms) / 36e5);
}
function statusFor(opts) {
	if (opts.running) return "clean";
	if (opts.seen) return "review";
	const age = hoursAgo(opts.lastAt);
	if (age != null && age >= 24) return "dark";
	return "empty";
}
function feedFromLocal(snap) {
	new Set((snap.running ?? []).map((row) => row.name));
	const seen = snap.seen ?? [];
	const beings = [];
	const used = /* @__PURE__ */ new Set();
	for (const row of snap.running ?? []) {
		used.add(row.name);
		beings.push({
			id: `honesty-${row.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
			name: row.name,
			title: "Named AI on the home station",
			wing: "Honesty",
			domain: "Ops",
			status: "clean",
			shipped: row.count,
			artifacts: row.count,
			verified: true,
			emptyStreak: 0,
			hoursAgo: hoursAgo(snap.last_scan),
			pids: row.pids ?? [],
			mandate: `${row.name} is in the process list on ${snap.machine}.`,
			lastAt: snap.last_scan
		});
	}
	for (const row of seen) {
		if (used.has(row.name)) continue;
		used.add(row.name);
		beings.push({
			id: `honesty-${row.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
			name: row.name,
			title: "Named AI — seen, not running",
			wing: "Honesty",
			domain: "Ops",
			status: statusFor({
				running: false,
				seen: true,
				lastAt: row.lastAt
			}),
			shipped: row.count ?? 0,
			artifacts: row.count ?? 0,
			verified: false,
			emptyStreak: 1,
			hoursAgo: hoursAgo(row.lastAt),
			pids: row.pids ?? [],
			mandate: `${row.name} was on this computer. It is not in the process list now.`,
			lastAt: row.lastAt
		});
	}
	beings.sort((a, b) => {
		const rank = {
			dark: 0,
			empty: 1,
			blocked: 2,
			review: 3,
			clean: 4
		};
		if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
		return a.name.localeCompare(b.name);
	});
	return {
		source: "honesty-local",
		version: 1,
		seated: true,
		armed: snap.armed,
		machine: snap.machine,
		platform: snap.platform,
		last_scan: snap.last_scan,
		wing: "Honesty",
		hook: null,
		beings,
		ledger: snap.ledger ?? [],
		running: snap.running ?? [],
		models: snap.models ?? [],
		model_note: snap.model_note ?? null,
		note: snap.note ?? "Honesty Local reads this computer's process list and which model is answering. Browser tabs are not separate programs.",
		standing: [
			`${(snap.running ?? []).length} named program(s) running on ${snap.machine}.`,
			reasoningLine(snap.models ?? []) ? `Answering now: ${reasoningLine(snap.models ?? [])}.` : "No model answering right now.",
			"Browser tabs are not programs."
		].join(" ")
	};
}
async function pullConductorFeed() {
	try {
		const ctrl = new AbortController();
		const timer = window.setTimeout(() => ctrl.abort(), 1200);
		const res = await fetch(`${CONDUCTOR_LOCAL}/api/conductor`, { signal: ctrl.signal });
		window.clearTimeout(timer);
		if (res.ok) return await res.json();
	} catch {}
	const snap = await probeLocal();
	if (!snap) return null;
	return feedFromLocal(snap);
}
function publishConductor(feed) {
	if (typeof window === "undefined") return;
	try {
		const ch = new BroadcastChannel(CONDUCTOR_CHANNEL);
		ch.postMessage({
			type: "honesty.conductor",
			at: Date.now(),
			feed
		});
		ch.close();
	} catch {}
}
var directoryHandle = null;
var lastSeen = /* @__PURE__ */ new Map();
function hasFolder() {
	return directoryHandle != null;
}
function folderName() {
	return directoryHandle?.name ?? null;
}
async function pickFolder() {
	const picker = window.showDirectoryPicker;
	if (!picker) return null;
	directoryHandle = await picker({ mode: "read" });
	lastSeen.clear();
	return directoryHandle.name;
}
function clearFolder() {
	directoryHandle = null;
	lastSeen.clear();
}
async function walk(handle, prefix, depth, out) {
	if (out.length > 400 || depth > 4) return;
	const entries = handle.values();
	for await (const entry of entries) {
		if (out.length > 400) return;
		const path = prefix ? `${prefix}/${entry.name}` : entry.name;
		if (entry.kind === "file") {
			const file = await entry.getFile();
			out.push({
				path,
				modified: file.lastModified
			});
		} else if (entry.kind === "directory") await walk(entry, path, depth + 1, out);
	}
}
async function scanFolder(actorLogin) {
	if (!directoryHandle) return [];
	const walked = [];
	try {
		await walk(directoryHandle, directoryHandle.name, 0, walked);
	} catch {
		return [];
	}
	const now = (/* @__PURE__ */ new Date()).toISOString();
	const events = [];
	const isFirst = lastSeen.size === 0;
	for (const item of walked) {
		const prior = lastSeen.get(item.path);
		lastSeen.set(item.path, item.modified);
		if (isFirst || prior === void 0) continue;
		if (item.modified === prior) continue;
		events.push({
			id: `home-${item.path}-${item.modified}`,
			at: now,
			kind: "modify",
			source: "home",
			actorLogin,
			files: [item.path],
			summary: `Modified ${item.path} on the attached folder`
		});
	}
	if (isFirst) events.push({
		id: `home-attach-${Date.now()}`,
		at: now,
		kind: "open",
		source: "home",
		actorLogin,
		files: walked.slice(0, 12).map((item) => item.path),
		summary: `Attached folder ${directoryHandle.name} · ${walked.length} files in view`
	});
	return events;
}
function canPickFolder() {
	return typeof window !== "undefined" && "showDirectoryPicker" in window;
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var Input = object({
	username: string().min(1).max(80),
	org: string().max(80).optional(),
	token: string().max(240).optional(),
	knownShas: array(string().max(64)).max(40).optional()
});
var pullStation = createServerFn({ method: "POST" }).validator(Input).handler(createSsrRpc("68232eaaed01028ef324fcfed5aee9291d9ff0f16bed9d7b9172f1b90559a398"));
var pullWire = createServerFn({ method: "POST" }).handler(createSsrRpc("bc137a2bfc1be320ba421634b6768d801045a86ac96c6c44e9187849cbb7299c"));
async function pullTheRecord() {
	const { settings, events, setPulling, applyPull } = useStation.getState();
	setPulling(true);
	try {
		await pullLocal();
		const knownShas = events.map((event) => event.sha).filter((sha) => Boolean(sha)).slice(0, 40);
		const result = await pullStation({ data: {
			username: settings.githubUser,
			org: settings.githubOrg || void 0,
			token: readToken() || void 0,
			knownShas
		} });
		applyPull(result);
		return result;
	} catch (err) {
		const message = err instanceof Error ? err.message : "Pull failed.";
		applyPull({
			ok: false,
			events: [],
			repos: useStation.getState().repos,
			warnings: [message],
			fetchedAt: (/* @__PURE__ */ new Date()).toISOString(),
			rateRemaining: null
		});
		return null;
	}
}
async function pullTheWire(force = true) {
	const state = useStation.getState();
	if (!force && state.mailLoginRequired) return null;
	state.setPullingMail(true);
	try {
		const result = await pullWire();
		useStation.getState().applyMail(result);
		return result;
	} catch (err) {
		const message = err instanceof Error ? err.message : "Wire pull failed.";
		useStation.getState().applyMail({
			events: [],
			warning: message,
			loginRequired: false
		});
		return null;
	}
}
var NAV = [
	{
		to: "/",
		label: "Desk",
		icon: House
	},
	{
		to: "/ledger",
		label: "Ledger",
		icon: FileText
	},
	{
		to: "/wire",
		label: "Mail & calls",
		icon: MessageSquare
	},
	{
		to: "/systems",
		label: "AIs",
		icon: Radar
	},
	{
		to: "/conductor",
		label: "Conductor",
		icon: Radio
	},
	{
		to: "/bench",
		label: "Bench",
		icon: Clapperboard
	},
	{
		to: "/keys",
		label: "Keys",
		icon: KeyRound
	},
	{
		to: "/people",
		label: "People",
		icon: Users
	},
	{
		to: "/reports",
		label: "Reports",
		icon: ScrollText
	},
	{
		to: "/station",
		label: "Station",
		icon: Settings2
	}
];
var MOBILE_PRIMARY = [
	"/",
	"/bench",
	"/conductor",
	"/keys"
];
var MOBILE_MORE = [
	"/wire",
	"/ledger",
	"/systems",
	"/people",
	"/reports",
	"/station"
];
function AppShell({ children }) {
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const armed = useStation((s) => s.armed);
	const hydrated = useStation((s) => s.hydrated);
	const pollSeconds = useStation((s) => s.settings.pollSeconds);
	const stationName = useStation((s) => s.settings.stationName);
	const actor = useStation((s) => s.settings.githubUser);
	const [moreOpen, setMoreOpen] = (0, import_react.useState)(false);
	const [introOpen, setIntroOpen] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		if (introAlreadyPlayed()) setIntroOpen(false);
	}, []);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		const finish = () => {
			if (!cancelled) useStation.getState().setHydrated();
		};
		const result = useStation.persist.rehydrate();
		if (result) result.then(finish, finish);
		else finish();
		return () => {
			cancelled = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		pullTheRecord();
		if (useStation.getState().armed) pullTheWire(false);
	}, [hydrated]);
	(0, import_react.useEffect)(() => {
		if (!hydrated) return;
		pullLocal();
		const id = window.setInterval(() => {
			pullLocal();
		}, 8e3);
		const models = window.setInterval(() => {
			pullDatacenterIfKeyed();
		}, 6e4);
		return () => {
			window.clearInterval(id);
			window.clearInterval(models);
		};
	}, [hydrated]);
	(0, import_react.useEffect)(() => {
		if (!armed || !hydrated) return;
		const id = window.setInterval(() => {
			pullTheRecord();
			pullTheWire(false);
			if (canPickFolder() && hasFolder()) scanFolder(actor).then((events) => {
				for (const event of events) useStation.getState().addEvent(event);
			});
		}, Math.max(60, pollSeconds) * 1e3);
		return () => window.clearInterval(id);
	}, [
		armed,
		hydrated,
		pollSeconds,
		actor
	]);
	(0, import_react.useEffect)(() => {
		setMoreOpen(false);
	}, [pathname]);
	(0, import_react.useEffect)(() => {
		if (!moreOpen) return;
		const onKey = (event) => {
			if (event.key === "Escape") setMoreOpen(false);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [moreOpen]);
	const moreActive = MOBILE_MORE.includes(pathname);
	if (pathname === "/conductor") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh overflow-x-hidden bg-cd-bg text-cd-fg",
		children: [introOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Intro, { onDone: () => setIntroOpen(false) }) : null, children]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh overflow-x-hidden bg-bg text-fg",
		children: [
			introOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Intro, { onDone: () => setIntroOpen(false) }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#main",
				className: "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-fg",
				children: "Skip to record"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex min-h-dvh max-w-6xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r border-border px-4 py-6 md:flex",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {
							armed,
							stationName
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							className: "mt-8 flex flex-col gap-1",
							"aria-label": "Station",
							children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
								...item,
								active: pathname === item.to
							}, item.to))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-auto pt-8 font-mono text-2xs leading-relaxed text-subtle",
							children: [
								"Local ",
								LOCAL_BIND,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Desk ",
								DESK_BIND,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Yours. Not a paywall. Not a kernel."
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 flex-1 flex-col",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "flex items-center justify-between gap-3 border-b border-border px-4 py-3 md:hidden",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Brand, {
							armed,
							stationName,
							compact: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-2xs text-muted",
							children: armed ? "ARMED" : "AT REST"
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
						id: "main",
						className: "min-w-0 flex-1 px-4 py-5 pb-24 md:px-8 md:py-8 md:pb-8",
						children
					})]
				})]
			}),
			moreOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "fixed inset-0 z-50 md:hidden",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "More",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "absolute inset-0 bg-bg/80",
					"aria-label": "Close menu",
					onClick: () => setMoreOpen(false)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-x-0 bottom-0 rounded-t-2xl border-t border-border bg-surface px-4 pb-28 pt-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kicker",
						children: "More"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 flex flex-col gap-1",
						children: NAV.filter((item) => MOBILE_MORE.includes(item.to)).map((item) => {
							const Icon = item.icon;
							const active = pathname === item.to;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: item.to,
								className: cn("flex min-h-11 items-center gap-3 rounded-md px-3 text-sm", active ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface-2 hover:text-fg"),
								onClick: () => setMoreOpen(false),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-4",
									strokeWidth: 1.75
								}), item.label]
							}) }, item.to);
						})
					})]
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "fixed inset-x-0 bottom-0 z-40 border-t border-border bg-bg/95 pb-safe backdrop-blur-sm md:hidden",
				"aria-label": "Station",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "grid grid-cols-5",
					children: [MOBILE_PRIMARY.map((to) => {
						const item = NAV.find((entry) => entry.to === to);
						if (!item) return null;
						const Icon = item.icon;
						const active = pathname === item.to;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: item.to,
							className: cn("flex min-h-14 flex-col items-center justify-center gap-1 px-1 text-2xs leading-none", active ? "text-fg" : "text-muted"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-4 shrink-0",
								strokeWidth: 1.75
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label })]
						}) }, item.to);
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setMoreOpen((open) => !open),
						className: cn("flex min-h-14 w-full flex-col items-center justify-center gap-1 px-1 text-2xs leading-none", moreOpen || moreActive ? "text-fg" : "text-muted"),
						"aria-expanded": moreOpen,
						"aria-haspopup": "dialog",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Ellipsis, {
							className: "size-4 shrink-0",
							strokeWidth: 1.75
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "More" })]
					}) })]
				})
			})
		]
	});
}
function Brand({ armed, stationName, compact }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "relative shrink-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: "/family/family.jpg",
				alt: "Honesty above all else. The family.",
				className: cn("rounded-sm object-cover ring-1 ring-accent/40", compact ? "size-10" : "size-12")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn("absolute -right-0.5 -bottom-0.5 block rounded-full", armed ? "pulse-dot" : "size-2 bg-subtle"),
				"aria-hidden": "true"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-lg leading-none tracking-tight text-accent",
			children: "Honesty"
		}), !compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 font-display text-sm italic text-muted",
			children: "above all else"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 kicker",
			children: stationName
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-display text-xs italic text-muted",
			children: "above all else"
		})] })]
	});
}
function NavLink({ to, label, icon: Icon, active }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to,
		className: cn("flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors duration-quick ease-out", active ? "bg-surface-2 text-fg" : "text-muted hover:bg-surface hover:text-fg"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: "size-4",
			strokeWidth: 1.75
		}), label]
	});
}
var styles_default = "/assets/styles-BV7fwbDg.css";
var APP_NAME = "Honesty Above All Else";
function NotFoundPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "Missing page"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl tracking-tight",
				children: "This desk has no such room."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Honesty is open source from The Christman AI Project. The page you opened is not on the board. Desk, Bench, Ledger, Wire, AIs, People, Reports, Station, and Conductor are."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "text-accent underline underline-offset-4",
					children: "Back to the desk"
				})
			})
		]
	});
}
var Route$10 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "theme-color",
				content: "#0b0907"
			},
			{
				name: "description",
				content: "communications ledger for the home station — mail, calls, texts, meetings, GitHub — kept without spin. Given away. No paywall."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				property: "og:site_name",
				content: APP_NAME
			},
			{
				property: "og:title",
				content: APP_NAME
			},
			{
				property: "og:description",
				content: "communications ledger for the home station — mail, calls, texts, meetings, GitHub — kept without spin. Given away. No paywall."
			},
			{
				property: "og:image",
				content: "/og.jpg"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:title",
				content: APP_NAME
			},
			{
				name: "twitter:description",
				content: "The record, without spin. Yours. No paywall."
			},
			{
				name: "twitter:image",
				content: "/og.jpg"
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "preconnect",
				href: "https://fonts.googleapis.com"
			},
			{
				rel: "preconnect",
				href: "https://fonts.gstatic.com",
				crossOrigin: "anonymous"
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;1,9..144,500&family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;0,6..72,500;1,6..72,400&display=swap"
			},
			{
				rel: "stylesheet",
				href: styles_default
			}
		]
	}),
	notFoundComponent: NotFoundPage,
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		className: "antialiased",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				theme: "dark",
				position: "bottom-right",
				toastOptions: { className: "font-sans bg-surface text-fg border border-border" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
		] })]
	})
});
var $$splitComponentImporter$9 = () => import("./routes-DxEaYoKh.mjs");
var Route$9 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./bench-DgxRFtpF.mjs");
var Route$8 = createFileRoute("/bench")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("./conductor-DmbjO7r8.mjs");
var Route$7 = createFileRoute("/conductor")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("./keys-IWv0AR5W.mjs");
var Route$6 = createFileRoute("/keys")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("./ledger-DiMZy1Mv.mjs");
var Route$5 = createFileRoute("/ledger")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./people-CPmtWkRk.mjs");
var Route$4 = createFileRoute("/people")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./reports-B79Zewh7.mjs");
var Route$3 = createFileRoute("/reports")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./station-DdOXIcAK.mjs");
var Route$2 = createFileRoute("/station")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./systems-Ckelh-MU.mjs");
var Route$1 = createFileRoute("/systems")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./wire-CY-eTKRE.mjs");
var Route = createFileRoute("/wire")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var rootRouteChildren = {
	IndexRoute: Route$9.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$10
	}),
	BenchRoute: Route$8.update({
		id: "/bench",
		path: "/bench",
		getParentRoute: () => Route$10
	}),
	ConductorRoute: Route$7.update({
		id: "/conductor",
		path: "/conductor",
		getParentRoute: () => Route$10
	}),
	KeysRoute: Route$6.update({
		id: "/keys",
		path: "/keys",
		getParentRoute: () => Route$10
	}),
	LedgerRoute: Route$5.update({
		id: "/ledger",
		path: "/ledger",
		getParentRoute: () => Route$10
	}),
	PeopleRoute: Route$4.update({
		id: "/people",
		path: "/people",
		getParentRoute: () => Route$10
	}),
	ReportsRoute: Route$3.update({
		id: "/reports",
		path: "/reports",
		getParentRoute: () => Route$10
	}),
	StationRoute: Route$2.update({
		id: "/station",
		path: "/station",
		getParentRoute: () => Route$10
	}),
	SystemsRoute: Route$1.update({
		id: "/systems",
		path: "/systems",
		getParentRoute: () => Route$10
	}),
	WireRoute: Route.update({
		id: "/wire",
		path: "/wire",
		getParentRoute: () => Route$10
	})
};
var routeTree = Route$10._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function DefaultNotFound() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-xl py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "kicker",
				children: "Missing page"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl tracking-tight",
				children: "This desk has no such room."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Open Desk, Station, or start Honesty Local."
			})
		]
	});
}
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent,
		defaultNotFoundComponent: DefaultNotFound
	});
}
//#endregion
export { currentOnYourComputer as A, pullLocal as C, writeVault as D, slotSeated as E, statusLabel as F, useStation as I, writeToken as L, modelPlainLine as M, modelsThrough as N, companyComputers as O, readToken as P, cn as R, probeDatacenter as S, seatedCount as T, KEY_SLOTS as _, clearFolder as a, parseDroppedFiles as b, scanFolder as c, RISK as d, dressStatus as f, EMPTY_VAULT as g, Button as h, canPickFolder as i, liveModels as j, currentFromTheirComputers as k, DESK_BIND as l, pullConductorFeed as m, pullTheRecord as n, folderName as o, publishConductor as p, pullTheWire as r, pickFolder as s, router_exports as t, LOCAL_BIND as u, clearVault as v, readVault as w, parseDroppedText as x, maskSecret as y };
