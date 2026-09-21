import { i as __toESM } from "../_runtime.mjs";
import { V as require_react, x as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { C as pullLocal, I as useStation, R as cn, d as RISK, f as dressStatus, l as DESK_BIND, m as pullConductorFeed, p as publishConductor, u as LOCAL_BIND } from "./router-EdPuKzps.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/conductor-DmbjO7r8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MARK = {
	clean: "bg-cd-cyan",
	review: "bg-cd-amber",
	blocked: "bg-cd-amber",
	empty: "bg-cd-rose",
	dark: "bg-cd-red"
};
var MARK_BORDER = {
	clean: "border-cd-cyan",
	review: "border-cd-amber",
	blocked: "border-cd-amber",
	empty: "border-cd-rose",
	dark: "border-cd-red"
};
var MARK_TOP = {
	clean: "border-t-cd-cyan",
	review: "border-t-cd-amber",
	blocked: "border-t-cd-amber",
	empty: "border-t-cd-rose",
	dark: "border-t-cd-red"
};
var MARK_TEXT = {
	clean: "text-cd-cyan",
	review: "text-cd-amber",
	blocked: "text-cd-amber",
	empty: "text-cd-rose",
	dark: "text-cd-red"
};
function speak(text) {
	if (typeof window === "undefined" || !window.speechSynthesis) return;
	window.speechSynthesis.cancel();
	const utter = new SpeechSynthesisUtterance(text);
	utter.rate = .96;
	window.speechSynthesis.speak(utter);
}
function ConductorPage() {
	const localSeated = useStation((s) => s.localSeated);
	const [feed, setFeed] = (0, import_react.useState)(null);
	const [wing, setWing] = (0, import_react.useState)("all");
	const [flag, setFlag] = (0, import_react.useState)("all");
	const [selId, setSelId] = (0, import_react.useState)(null);
	const [rulings, setRulings] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		async function tick() {
			await pullLocal();
			const next = await pullConductorFeed();
			if (cancelled) return;
			if (next) {
				publishConductor(next);
				setFeed(next);
			}
		}
		tick();
		const id = window.setInterval(() => void tick(), 8e3);
		return () => {
			cancelled = true;
			window.clearInterval(id);
			window.speechSynthesis?.cancel();
		};
	}, []);
	const beings = feed?.beings ?? [];
	const running = feed?.running ?? [];
	const shown = (0, import_react.useMemo)(() => [...beings].sort((a, b) => RISK[a.status] - RISK[b.status] || a.name.localeCompare(b.name)), [beings]).filter((being) => {
		if (wing !== "all" && being.wing !== wing) return false;
		if (flag !== "all" && being.status !== flag) return false;
		return true;
	});
	const selected = beings.find((being) => being.id === selId) ?? null;
	const dark = beings.filter((b) => b.status === "dark").length;
	const empty = beings.filter((b) => b.status === "empty").length;
	const clean = beings.filter((b) => b.status === "clean").length;
	const review = beings.filter((b) => b.status === "review" || b.status === "blocked").length;
	const wings = [...new Set(beings.map((b) => b.wing).filter(Boolean))].map((name) => ({
		name,
		count: beings.filter((b) => b.wing === name).length
	}));
	const flags = [
		{
			key: "dark",
			name: "Dark",
			count: dark,
			status: "dark"
		},
		{
			key: "empty",
			name: "Nothing shipped",
			count: empty,
			status: "empty"
		},
		{
			key: "review",
			name: "Awaiting ruling",
			count: review,
			status: "review"
		},
		{
			key: "clean",
			name: "Accepted",
			count: clean,
			status: "clean"
		}
	];
	const standing = feed?.standing ?? (localSeated ? `${running.length} named program(s) on this computer. Browser tabs are not programs.` : "Honesty Local is quiet. Conductor has no process list to take.");
	const cycle = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	function rule(being, kind) {
		setRulings((prev) => ({
			...prev,
			[being.id]: kind
		}));
		useStation.getState().addEvent({
			id: `conductor-${kind}-${being.id}-${Date.now()}`,
			at: (/* @__PURE__ */ new Date()).toISOString(),
			kind: "other",
			source: "local",
			actorLogin: "Conductor",
			files: [],
			summary: kind === "accept" ? `Conductor accepted ${being.name}. Evidence on file.` : `Conductor sent ${being.name} back. Intentions are not evidence.`
		});
		toast(kind === "accept" ? `${being.name} accepted.` : `${being.name} sent back.`);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-cd-bg text-cd-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-1.5 bg-cd-cyan" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-stretch justify-between gap-4 border-b border-cd-line bg-cd-raised px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-w-0 items-center gap-5 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-cd text-[1.7rem] leading-none tracking-tight",
							children: "The Conductor"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1.5 font-cd-mono text-[10px] uppercase tracking-[0.22em] text-cd-mute",
							children: "Honesty reports here · this computer"
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden h-10 w-px bg-cd-line sm:block" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "flex flex-col gap-1 font-cd-mono text-[11px] sm:flex-row sm:items-center sm:gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "inline-flex items-center gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "inline-block size-1.5 animate-pulse rounded-full bg-cd-cyan" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-cd-mute",
										children: ["CYCLE ", cycle]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-cd-cyan",
									children: LOCAL_BIND
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-cd-mute/50",
									children: "Local"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-cd-cyan",
									children: DESK_BIND
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-cd-mute/50",
									children: "Desk"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-cd-mute",
									children: localSeated ? running.length ? running.map((row) => row.name).join(" · ") : "seated" : "quiet"
								})
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					className: "flex flex-wrap items-center gap-2 py-2",
					"aria-label": "Conductor",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex min-h-11 items-center border border-cd-line px-4 font-cd-mono text-[11px] uppercase tracking-[0.14em] text-cd-mute hover:text-cd-fg",
						children: "Honesty desk"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "inline-flex min-h-11 items-center border border-cd-line px-4 font-cd-mono text-[11px] uppercase tracking-[0.14em] text-cd-cyan",
						onClick: () => speak(standing),
						children: "Read this to me"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid min-h-[calc(100dvh-5rem)] lg:grid-cols-[240px_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "order-2 border-b border-cd-line bg-cd-raised py-5 lg:order-none lg:border-b-0 lg:border-r",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "px-4 pb-3 font-cd-mono text-[10px] uppercase tracking-[0.2em] text-cd-mute",
							children: ["On this computer · ", beings.length]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setWing("all"),
							className: cn("flex min-h-11 w-full items-center justify-between border-l-2 px-4 text-left text-sm", wing === "all" ? "border-cd-cyan bg-cd-panel text-cd-fg" : "border-transparent text-cd-mute"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "All" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-cd-mono text-[11px]",
								children: beings.length
							})]
						}),
						wings.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setWing(item.name),
							className: cn("flex min-h-11 w-full items-center justify-between border-l-2 px-4 text-left text-sm", wing === item.name ? "border-cd-cyan bg-cd-panel text-cd-fg" : "border-transparent text-cd-mute"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-cd-mono text-[11px]",
								children: item.count
							})]
						}, item.name)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-4 my-5 h-px bg-cd-line" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "px-4 pb-3 font-cd-mono text-[10px] uppercase tracking-[0.2em] text-cd-mute",
							children: "Flags"
						}),
						flags.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setFlag(item.key),
							className: cn("flex min-h-11 w-full items-center justify-between border-l-2 px-4 text-left text-sm", flag === item.key ? "bg-cd-panel text-cd-fg" : "text-cd-mute", MARK_BORDER[item.status]),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("font-cd-mono text-[11px]", MARK_TEXT[item.status]),
								children: item.count
							})]
						}, item.key)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 px-4 font-cd text-sm italic leading-relaxed text-cd-mute",
							children: "“A being that files nothing has told you everything.”"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
					className: "order-1 min-w-0 px-4 py-6 sm:px-7 lg:order-none",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "border border-cd-line border-l-[3px] border-l-cd-cyan bg-cd-panel px-5 py-5 sm:px-7",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-cd-mono text-[10px] uppercase tracking-[0.22em] text-cd-cyan",
									children: ["Standing order · ", cycle]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 max-w-[74ch] font-cd text-[1.55rem] font-light leading-snug text-cd-fg",
									children: standing
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 max-w-[74ch] text-sm leading-relaxed text-cd-mute",
									children: "Honesty reports to this board. Named programs on this computer, and which model is answering. Not a kernel. Not a clearance stamp. Not someone else’s machine."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4",
							children: [
								{
									label: "Catalog",
									value: beings.length,
									note: "named programs",
									status: "clean"
								},
								{
									label: "Running",
									value: clean,
									note: "in the process list",
									status: "clean"
								},
								{
									label: "Seen before",
									value: review,
									note: "not running now",
									status: "review"
								},
								{
									label: "Dark",
									value: dark,
									note: "quiet more than a day",
									status: "dark"
								}
							].map((tile) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: cn("border border-cd-line border-t-2 bg-cd-panel px-4 py-4", MARK_TOP[tile.status]),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-cd-mono text-[10px] uppercase tracking-[0.16em] text-cd-mute",
										children: tile.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: cn("mt-2 font-cd text-4xl leading-none", MARK_TEXT[tile.status]),
										children: tile.value
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-cd-mute",
										children: tile.note
									})
								]
							}, tile.label))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 mb-3 flex flex-wrap items-baseline justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "font-cd text-[1.4rem] font-normal text-cd-fg",
								children: wing === "all" ? "This computer" : wing
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-cd-mono text-[11px] text-cd-mute",
								children: [shown.length, " shown · sorted by risk"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "border border-cd-line bg-cd-panel",
							children: shown.map((being) => {
								const dress = dressStatus(being.status);
								const ruled = rulings[being.id];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "grid gap-2 border-b border-cd-line px-4 py-3 last:border-b-0 sm:grid-cols-[1fr_auto] sm:items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "min-w-0 text-left",
										onClick: () => setSelId(being.id),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn("size-1.5 shrink-0 rounded-full", MARK[being.status]) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-[13.5px] text-cd-fg",
												children: being.name
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "mt-0.5 block truncate pl-4 text-[11px] text-cd-mute",
											children: [
												being.title,
												" · ",
												being.wing
											]
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2 pl-4 sm:pl-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: cn("font-cd-mono text-[10px] uppercase tracking-[0.14em]", MARK_TEXT[being.status]),
												children: ruled === "accept" ? "Accepted this cycle" : ruled === "back" ? "Sent back" : dress.label
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "min-h-11 border border-cd-line px-3 font-cd-mono text-[10.5px] uppercase tracking-wide text-cd-cyan",
												onClick: () => rule(being, "accept"),
												children: "Accept"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "min-h-11 border border-cd-rose/40 px-3 font-cd-mono text-[10.5px] uppercase tracking-wide text-cd-rose",
												onClick: () => rule(being, "back"),
												children: "Send back"
											})
										]
									})]
								}, being.id);
							})
						}),
						selected ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-6 border border-cd-line bg-cd-panel p-5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-cd-mono text-[10px] uppercase tracking-[0.2em] text-cd-mute",
									children: selected.division ?? selected.wing
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-2 font-cd text-3xl font-light text-cd-fg",
									children: selected.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-cd-mute",
									children: selected.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 max-w-[70ch] text-sm leading-relaxed text-cd-fg",
									children: selected.mandate
								}),
								selected.focus ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 max-w-[70ch] text-sm leading-relaxed text-cd-mute",
									children: selected.focus
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "min-h-12 border border-cd-line px-5 font-cd-mono text-[11px] uppercase tracking-[0.12em] text-cd-cyan",
										onClick: () => speak(`${selected.name}. ${selected.mandate}`),
										children: "Read this file to me"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "min-h-12 px-4 font-cd-mono text-[11px] uppercase tracking-[0.12em] text-cd-mute",
										onClick: () => setSelId(null),
										children: "Close file"
									})]
								})
							]
						}) : null
					]
				})]
			})
		]
	});
}
//#endregion
export { ConductorPage as component };
