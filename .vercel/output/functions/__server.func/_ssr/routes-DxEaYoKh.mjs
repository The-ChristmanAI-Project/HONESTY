import { i as __toESM } from "../_runtime.mjs";
import { V as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as deriveFiles, o as isComms } from "./github-CiEymXsW.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as RefreshCw } from "../_libs/lucide-react.mjs";
import { A as currentOnYourComputer, F as statusLabel, I as useStation, M as modelPlainLine, R as cn, h as Button, k as currentFromTheirComputers, n as pullTheRecord, r as pullTheWire } from "./router-EdPuKzps.mjs";
import { n as Panel, t as PageHeader } from "./panel-Bw11v5Bj.mjs";
import { t as Badge } from "./badge-8PbK4b3G.mjs";
import { n as relTime } from "./time-CfZ-8PHK.mjs";
import { t as Chip } from "./chip-Cv-8HfWc.mjs";
import { i as deriveThreads } from "./comms-C3iC6i4a.mjs";
import { n as deriveUnknownPeople, t as UnknownPersonRow } from "./unknown-person-CD6Qjksk.mjs";
import { i as isOutsideEvent, n as eventTouchesAnyAi, r as isAiLogin, t as deriveAiSystems } from "./ai-scan-PHToMw8x.mjs";
import { t as EventFeed } from "./event-feed-Rm90y_P8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DxEaYoKh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Desk() {
	const armed = useStation((s) => s.armed);
	const pulling = useStation((s) => s.pulling);
	const events = useStation((s) => s.events);
	const settings = useStation((s) => s.settings);
	const known = useStation((s) => s.knownActors);
	const lastFetchedAt = useStation((s) => s.lastFetchedAt);
	const warnings = useStation((s) => s.warnings);
	const mailWarning = useStation((s) => s.mailWarning);
	const namedAis = useStation((s) => s.namedAis);
	const localSeated = useStation((s) => s.localSeated);
	const localMachine = useStation((s) => s.localMachine);
	const datacenterModels = useStation((s) => s.datacenterModels);
	const liveLocal = namedAis.filter((ai) => ai.running && ai.runningFrom === "local");
	const theirModels = currentFromTheirComputers(datacenterModels);
	const localModels = currentOnYourComputer(datacenterModels);
	const files = (0, import_react.useMemo)(() => deriveFiles(events), [events]);
	const comms = (0, import_react.useMemo)(() => events.filter(isComms), [events]);
	const threads = (0, import_react.useMemo)(() => deriveThreads(events), [events]);
	const systems = (0, import_react.useMemo)(() => deriveAiSystems(events, namedAis, armed), [
		events,
		namedAis,
		armed
	]);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const FILTER_LABEL = {
		all: "all",
		github: "GitHub",
		mail: "mail",
		ai: "AIs",
		outside: "strangers"
	};
	const unknownPeople = (0, import_react.useMemo)(() => deriveUnknownPeople(events, settings.githubUser, known, namedAis, (login) => isAiLogin(login, namedAis)), [
		events,
		settings.githubUser,
		known,
		namedAis
	]);
	const outside = unknownPeople;
	const shown = (0, import_react.useMemo)(() => {
		return events.filter((event) => {
			if (filter === "github") return event.source === "github";
			if (filter === "mail") return isComms(event);
			if (filter === "ai") return eventTouchesAnyAi(event, systems);
			if (filter === "outside") return isOutsideEvent(event, settings.githubUser, known, namedAis);
			return true;
		});
	}, [
		events,
		filter,
		settings.githubUser,
		known,
		namedAis,
		systems
	]);
	async function onArm() {
		const next = !armed;
		useStation.getState().setArmed(next);
		if (next) {
			toast("Watching. Checking GitHub, mail, and AIs.");
			await pullTheRecord();
			await pullTheWire();
			const found = deriveAiSystems(useStation.getState().events, useStation.getState().namedAis, true);
			toast(`Found ${found.length} AI${found.length === 1 ? "" : "s"}. Following each.`);
		} else toast("Stopped. Your record stays.");
	}
	async function onPull() {
		const [record, wire] = await Promise.all([pullTheRecord(), pullTheWire(true)]);
		const n = (record?.events.length ?? 0) + (wire?.events.length ?? 0);
		if (n > 0 || record?.ok) toast(`Updated · ${n} this time`);
		else toast(record?.warnings[0] ?? "Pull returned no events. The ledger you wrote stays.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "stagger-in mx-auto max-w-5xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Your desk",
				title: "The record, without spin.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "lg",
					variant: armed ? "secondary" : "primary",
					onClick: () => void onArm(),
					children: armed ? "Stop watching" : "Start watching"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					size: "lg",
					variant: "ghost",
					onClick: () => void onPull(),
					disabled: pulling,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, {
						className: cn("size-4", pulling && "animate-spin"),
						strokeWidth: 1.75
					}), "Refresh"]
				})] }),
				children: "An AI can run in two places: this computer, or the company's computers (Anthropic, NVIDIA, OpenAI). THEBENCH takes the tape. This desk watches who is here and who is answering from their computers. That is not \"people you don't know.\" No paywall."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 grid items-start gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kicker",
						children: "On your computer"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 text-xl",
						children: "Programs here"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "Claude, Cursor, Ollama — the apps on this machine."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-4 space-y-3",
						children: [
							liveLocal.map((ai) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate font-medium",
									children: ai.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-mono text-xs text-subtle",
									children: ["app on ", localMachine ?? "this computer"]
								})]
							}, ai.id)),
							localModels.map((model) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate font-medium",
									children: model.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono text-xs text-subtle",
									children: "model on this computer"
								})]
							}, `${model.provider}-${model.id}`)),
							!localSeated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-muted",
								children: "Honesty Local is off. Start it to see apps on this computer."
							}) : liveLocal.length === 0 && localModels.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-muted",
								children: "No named AI app is running here right now."
							}) : null
						]
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "kicker",
						children: "From their computers"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 text-xl",
						children: "The model answering"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: "The company's machine doing the thinking. Not a person. Not a stranger on GitHub."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-4 space-y-3",
						children: [theirModels.map((model) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate font-medium",
									children: model.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: model.status === "in_use" ? "sage" : "muted",
									children: statusLabel(model)
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-mono text-xs text-subtle",
								children: modelPlainLine(model)
							})]
						}, `${model.provider}-${model.id}-${model.source}`)), !localSeated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: "Honesty Local is off. Start it to see who is answering from their computers."
						}) : theirModels.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: "None answering right now."
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/systems",
						className: "mt-4 inline-flex min-h-11 items-center text-sm text-muted hover:text-fg",
						children: "Full list"
					})
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Mail & calls",
						value: comms.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "On your computer",
						value: liveLocal.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "From their computers",
						value: theirModels.length
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "People you don't know",
						value: outside.length,
						alert: outside.length > 0
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap items-center gap-3 text-xs text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						tone: armed ? "sage" : "muted",
						children: armed ? "Watching" : "Off"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono tabular-nums",
						children: ["Last update ", lastFetchedAt ? relTime(lastFetchedAt) : "not yet"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono",
						children: ["@", settings.githubUser]
					})
				]
			}),
			warnings[0] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-danger",
				children: warnings[0]
			}) : null,
			mailWarning ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Mail is optional. Record by hand either way."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "kicker",
								children: "Not the cloud AI"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 text-xl",
								children: "People you don't know"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 max-w-[62ch] text-sm text-muted",
								children: "Accounts that showed up in GitHub, mail, or calls. You have not named them. They are not you. They are not Claude on this computer."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, {
							tone: unknownPeople.length ? "danger" : "muted",
							children: [
								unknownPeople.length,
								" ",
								unknownPeople.length === 1 ? "person" : "people"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-4 divide-y divide-border",
						children: [unknownPeople.slice(0, 6).map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UnknownPersonRow, { person }) }, person.login)), unknownPeople.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "py-4 text-sm text-muted",
							children: "Nobody unknown in the record right now. A new GitHub account, mail address, or name in a call lands here until you say you know them."
						}) : null]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/people",
						className: "mt-2 inline-flex min-h-11 items-center text-sm text-muted hover:text-fg",
						children: "Everyone"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 grid items-start gap-6 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
					className: "lg:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl",
							children: "Live ledger"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex flex-wrap gap-1",
							children: [
								"all",
								"github",
								"mail",
								"ai",
								"outside"
							].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								active: filter === key,
								onClick: () => setFilter(key),
								children: FILTER_LABEL[key]
							}, key))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventFeed, {
						events: shown.slice(0, 24),
						owner: settings.githubUser,
						known,
						isAi: (event) => eventTouchesAnyAi(event, systems),
						empty: "Nothing here yet. Start watching, or refresh."
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl",
							children: "People you talked to"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-4 space-y-3",
							children: [threads.slice(0, 6).map((thread) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate text-sm font-medium",
									children: thread.who
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "truncate text-xs text-subtle",
									children: [
										thread.count,
										" · ",
										relTime(thread.lastAt),
										" · ",
										thread.lastSummary
									]
								})]
							}, thread.key)), threads.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-muted",
								children: "No mail or calls yet. Open Mail & calls and write it."
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-x-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/people",
								className: "inline-flex min-h-11 items-center text-sm text-muted hover:text-fg",
								children: "Full list"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/wire",
								className: "inline-flex min-h-11 items-center text-sm text-muted hover:text-fg",
								children: "Mail & calls"
							})]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl",
							children: "Latest files"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-4 space-y-2",
							children: [files.slice(0, 7).map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate font-mono text-xs text-fg",
									children: file.path
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-subtle",
									children: [
										file.lastActor,
										" · ",
										relTime(file.lastAt)
									]
								})]
							}, `${file.source}:${file.path}`)), files.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-sm text-muted",
								children: "No file paths yet."
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/ledger",
							className: "mt-4 inline-flex min-h-11 items-center text-sm text-muted hover:text-fg",
							children: "Open ledger"
						})
					] })]
				})]
			})
		]
	});
}
function Stat({ label, value, alert }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-border bg-surface px-4 py-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "kicker",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: cn("mt-2 font-display text-2xl tabular-nums tracking-tight", alert ? "text-danger" : "text-fg"),
			children: value
		})]
	});
}
//#endregion
export { Desk as component };
