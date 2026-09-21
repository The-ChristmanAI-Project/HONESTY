import { i as __toESM } from "../_runtime.mjs";
import { V as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as SOURCE_LABEL } from "./github-CiEymXsW.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { F as statusLabel, I as useStation, M as modelPlainLine, N as modelsThrough, O as companyComputers, R as cn, S as probeDatacenter, h as Button, j as liveModels, k as currentFromTheirComputers, n as pullTheRecord, r as pullTheWire } from "./router-EdPuKzps.mjs";
import { n as Panel, t as PageHeader } from "./panel-Bw11v5Bj.mjs";
import { t as Badge } from "./badge-8PbK4b3G.mjs";
import { t as Input } from "./input-DZcgxKCZ.mjs";
import { n as relTime } from "./time-CfZ-8PHK.mjs";
import { o as trailFor, t as deriveAiSystems } from "./ai-scan-PHToMw8x.mjs";
import { t as EventFeed } from "./event-feed-Rm90y_P8.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/systems-Ckelh-MU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SystemsPage() {
	const armed = useStation((s) => s.armed);
	const events = useStation((s) => s.events);
	const namedAis = useStation((s) => s.namedAis);
	const settings = useStation((s) => s.settings);
	const known = useStation((s) => s.knownActors);
	const pulling = useStation((s) => s.pulling);
	const localSeated = useStation((s) => s.localSeated);
	const models = useStation((s) => s.datacenterModels);
	const theirModels = currentFromTheirComputers(models);
	const modelNote = useStation((s) => s.modelNote);
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [name, setName] = (0, import_react.useState)("");
	const [aliases, setAliases] = (0, import_react.useState)("");
	const [probing, setProbing] = (0, import_react.useState)(false);
	const systems = (0, import_react.useMemo)(() => deriveAiSystems(events, namedAis, armed), [
		events,
		namedAis,
		armed
	]);
	const tracking = systems.filter((system) => system.tracking);
	const current = systems.find((system) => system.id === selected) ?? systems[0] ?? null;
	const trail = current ? trailFor(current, events) : [];
	async function scan() {
		await Promise.all([pullTheRecord(), pullTheWire(true)]);
		const next = deriveAiSystems(useStation.getState().events, useStation.getState().namedAis, useStation.getState().armed);
		toast(`Scan complete. ${next.length} AI system${next.length === 1 ? "" : "s"} in the record. ${useStation.getState().armed ? "Following each." : "Turn watching on to follow."}`);
	}
	function nameAi(e) {
		e.preventDefault();
		const clean = name.trim();
		if (!clean) return;
		useStation.getState().addAi(clean, aliases);
		setName("");
		setAliases("");
		toast(`${clean} named. ${armed ? "Following it." : "Turn watching on to follow it."}`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "AIs",
				title: "On your computer, or theirs.",
				actions: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "secondary",
						onClick: () => void scan(),
						disabled: pulling,
						children: pulling ? "Looking" : "Look now"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
						tone: armed ? "sage" : "muted",
						children: armed ? `${tracking.length} watching` : "Off"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Badge, { children: [systems.length, " systems"] })
				] }),
				children: "Programs on this computer are one thing. The model answering from Anthropic, NVIDIA, or OpenAI is another. People you don't know are a third thing — they live on People."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-xl",
							children: "From their computers"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted",
							children: localSeated ? "The company's machine doing the thinking. Claude the app is on your computer. claude-opus is on Anthropic's computers." : "Start Honesty Local. A browser tab cannot see their computers."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "secondary",
							disabled: !localSeated || probing,
							onClick: () => {
								setProbing(true);
								probeDatacenter().then((ok) => {
									setProbing(false);
									const n = liveModels(useStation.getState().datacenterModels).length;
									toast(ok ? `Read ${n} model${n === 1 ? "" : "s"} answering.` : "Honesty Local did not answer.");
								});
							},
							children: probing ? "Looking" : "See which model"
						})]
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
						}, `${model.provider}-${model.id}-${model.source}`)), theirModels.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted",
							children: localSeated ? "None answering right now." : "Honesty Local is quiet."
						}) : null]
					}),
					modelNote ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 font-mono text-xs text-subtle",
						children: modelNote
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: nameAi,
					className: "flex flex-col gap-3 sm:flex-row sm:items-end",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block min-w-0 flex-1 text-sm",
							children: ["Name an AI", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-2",
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "Grok, Copilot, a local model"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block min-w-0 flex-1 text-sm",
							children: ["Aliases", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								className: "mt-2",
								value: aliases,
								onChange: (e) => setAliases(e.target.value),
								placeholder: "optional logins, comma-separated"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: "Watch it"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 grid items-start gap-6 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl",
					children: "AIs you're watching"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-4 space-y-2",
					children: [systems.map((system) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => setSelected(system.id),
						className: cn("w-full rounded-md px-3 py-3 text-left", current?.id === system.id ? "bg-surface-2" : "hover:bg-surface-2"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate font-medium",
									children: system.name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
									tone: system.running || system.tracking ? "sage" : "muted",
									children: system.running ? "on this computer" : system.tracking ? "watching" : "off"
								})]
							}),
							modelsThrough(models, system.name).map((model) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-fg",
								children: [
									model.name,
									" ·",
									" ",
									model.where === "datacenter" ? companyComputers(model.provider) : "this computer"
								]
							}, model.id)),
							system.running && modelsThrough(models, system.name).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-muted",
								children: [
									"On this computer. No company model answering through ",
									system.name,
									" right now."
								]
							}) : null,
							system.lastSummary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-mono text-xs text-subtle",
								children: system.lastSummary
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 font-mono text-xs text-subtle",
								children: [
									system.eventCount,
									" time",
									system.eventCount === 1 ? "" : "s",
									system.lastAt ? ` · ${relTime(system.lastAt)}` : " · not seen yet"
								]
							})
						]
					}) }, system.id)), systems.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-sm text-muted",
						children: "Name an AI, or arm the watch to scan."
					}) : null]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
					className: "lg:col-span-2",
					children: current ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl",
									children: current.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted",
									children: current.running ? "On this computer now." : current.tracking ? "Tracker live. Process list, GitHub, mail, and wire hits attach here." : "Named. Turn watching on to follow it."
								}),
								modelsThrough(models, current.name).map((model) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-fg",
									children: [
										model.name,
										" is answering on",
										" ",
										model.where === "datacenter" ? companyComputers(model.provider) : "this computer",
										model.via ? ` through ${model.via}` : "",
										"."
									]
								}, model.id)),
								current.running && modelsThrough(models, current.name).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-muted",
									children: [
										"No company model answering through ",
										current.name,
										" right now."
									]
								}) : null
							] }), namedAis.some((ai) => ai.id === current.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => {
									useStation.getState().removeAi(current.id);
									setSelected(null);
								},
								children: "Remove"
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-1",
							children: [current.places.slice(0, 8).map((place) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, { children: SOURCE_LABEL[place] ?? place }, place)), current.files.slice(0, 4).map((file) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
								tone: "paper",
								children: file
							}, file))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventFeed, {
							events: trail,
							owner: settings.githubUser,
							known,
							empty: current.running ? "On this computer. Pull the desk if the live line is missing." : current.tracking ? "No movement yet. Following the process list, GitHub, mail, and calls." : "No movement in the record. Turn watching on to follow."
						})
					] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-10 text-sm text-muted",
						children: "No tracker selected."
					})
				})]
			})
		]
	});
}
//#endregion
export { SystemsPage as component };
