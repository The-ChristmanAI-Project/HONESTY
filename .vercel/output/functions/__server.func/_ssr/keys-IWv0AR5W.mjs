import { i as __toESM } from "../_runtime.mjs";
import { V as require_react, x as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { D as writeVault, E as slotSeated, I as useStation, R as cn, S as probeDatacenter, T as seatedCount, _ as KEY_SLOTS, b as parseDroppedFiles, g as EMPTY_VAULT, h as Button, j as liveModels, v as clearVault, w as readVault, x as parseDroppedText, y as maskSecret } from "./router-EdPuKzps.mjs";
import { n as Panel, t as PageHeader } from "./panel-Bw11v5Bj.mjs";
import { t as Badge } from "./badge-8PbK4b3G.mjs";
import { t as Input } from "./input-DZcgxKCZ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/keys-IWv0AR5W.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function KeysPage() {
	const [vault, setVault] = (0, import_react.useState)(EMPTY_VAULT);
	const [over, setOver] = (0, import_react.useState)(false);
	const [probing, setProbing] = (0, import_react.useState)(false);
	const localSeated = useStation((s) => s.localSeated);
	const models = liveModels(useStation((s) => s.datacenterModels));
	(0, import_react.useEffect)(() => {
		setVault(readVault());
	}, []);
	const save = (0, import_react.useCallback)((next, message) => {
		writeVault(next);
		setVault(next);
		toast(message);
	}, []);
	async function onDrop(event) {
		event.preventDefault();
		setOver(false);
		const files = event.dataTransfer.files;
		if (files.length) {
			const next = await parseDroppedFiles(files, vault);
			save(next, `Saved ${seatedCount(next)} key${seatedCount(next) === 1 ? "" : "s"}.`);
			return;
		}
		const text = event.dataTransfer.getData("text/plain");
		if (text.trim()) {
			const next = parseDroppedText(text, vault);
			save(next, `Saved ${seatedCount(next)} key${seatedCount(next) === 1 ? "" : "s"}.`);
		}
	}
	async function onPick(list) {
		if (!list?.length) return;
		const next = await parseDroppedFiles(list, vault);
		save(next, `Saved ${seatedCount(next)} key${seatedCount(next) === 1 ? "" : "s"}.`);
	}
	function onPaste(event) {
		const text = event.clipboardData.getData("text/plain");
		if (!text.trim()) return;
		event.preventDefault();
		const next = parseDroppedText(text, vault);
		save(next, `Saved ${seatedCount(next)} key${seatedCount(next) === 1 ? "" : "s"}.`);
		event.currentTarget.value = "";
	}
	const seated = seatedCount(vault);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
				kicker: "Keys",
				title: "Drop them here.",
				children: "NVIDIA, Ollama, AWS, OpenAI, Anthropic. They stay in this browser. They do not go to GitHub or the ledger. Honesty Local on 8787 can use them once, in memory, to see which model is answering. This desk is 8788."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				onDragEnter: (e) => {
					e.preventDefault();
					setOver(true);
				},
				onDragOver: (e) => {
					e.preventDefault();
					setOver(true);
				},
				onDragLeave: () => setOver(false),
				onDrop: (e) => void onDrop(e),
				className: cn("mt-8 rounded-2xl border border-dashed px-5 py-10 text-center transition-colors duration-quick", over ? "border-accent bg-accent/10" : "border-border-strong bg-surface"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-2xl text-fg",
						children: "Drop a key file on the desk."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted",
						children: ".env, AWS credentials, JSON, or a raw key. Paste works too."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "mt-6 inline-flex min-h-12 cursor-pointer items-center justify-center rounded-md bg-accent px-5 text-base font-medium text-accent-fg",
						children: ["Choose file", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							className: "sr-only",
							multiple: true,
							onChange: (e) => {
								onPick(e.target.files);
								e.target.value = "";
							}
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "mt-6 h-24 w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-sm text-fg placeholder:text-subtle outline-none focus:border-border-strong",
						placeholder: "Paste a key or a block of KEY=value",
						"aria-label": "Paste keys",
						onPaste
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 font-mono text-xs text-subtle",
				children: [
					seated,
					" of ",
					KEY_SLOTS.length,
					" saved · this browser only",
					models.length ? ` · ${models.length} model${models.length === 1 ? "" : "s"} last read` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-4",
				variant: "secondary",
				disabled: !localSeated || probing,
				onClick: () => {
					setProbing(true);
					probeDatacenter(vault).then((ok) => {
						setProbing(false);
						const n = liveModels(useStation.getState().datacenterModels).length;
						toast(ok ? `Read ${n} model${n === 1 ? "" : "s"}. Keys were not written to disk.` : localSeated ? "Honesty Local did not answer." : "Start Honesty Local first.");
					});
				},
				children: probing ? "Looking" : "See which model"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-6 grid gap-4",
				children: KEY_SLOTS.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeyCard, {
					id: slot.id,
					label: slot.label,
					hint: slot.hint,
					vault,
					onSave: (next) => save(next, `${slot.label} saved.`)
				}) }, slot.id))
			}),
			seated > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				className: "mt-6",
				variant: "ghost",
				onClick: () => {
					clearVault();
					setVault(readVault());
					toast("Keys cleared from this browser.");
				},
				children: "Clear every key"
			}) : null
		]
	});
}
function KeyCard({ id, label, hint, vault, onSave }) {
	const seated = slotSeated(vault, id);
	const [nvidia, setNvidia] = (0, import_react.useState)("");
	const [ollama, setOllama] = (0, import_react.useState)("");
	const [openai, setOpenai] = (0, import_react.useState)("");
	const [anthropic, setAnthropic] = (0, import_react.useState)("");
	const [xai, setXai] = (0, import_react.useState)("");
	const [awsId, setAwsId] = (0, import_react.useState)("");
	const [awsSecret, setAwsSecret] = (0, import_react.useState)("");
	const [awsRegion, setAwsRegion] = (0, import_react.useState)(vault.awsRegion);
	function keep(event) {
		event.preventDefault();
		const next = { ...vault };
		if (id === "nvidia" && nvidia.trim()) next.nvidia = nvidia.trim();
		if (id === "ollama" && ollama.trim()) next.ollama = ollama.trim();
		if (id === "openai" && openai.trim()) next.openai = openai.trim();
		if (id === "anthropic" && anthropic.trim()) next.anthropic = anthropic.trim();
		if (id === "xai" && xai.trim()) next.xai = xai.trim();
		if (id === "aws") {
			if (awsId.trim()) next.awsAccessKeyId = awsId.trim();
			if (awsSecret.trim()) next.awsSecretAccessKey = awsSecret.trim();
			if (awsRegion.trim()) next.awsRegion = awsRegion.trim();
		}
		onSave(next);
		setNvidia("");
		setOllama("");
		setOpenai("");
		setAnthropic("");
		setXai("");
		setAwsId("");
		setAwsSecret("");
	}
	function clearSlot() {
		const next = { ...vault };
		if (id === "nvidia") next.nvidia = "";
		if (id === "ollama") next.ollama = "";
		if (id === "openai") next.openai = "";
		if (id === "anthropic") next.anthropic = "";
		if (id === "xai") next.xai = "";
		if (id === "aws") {
			next.awsAccessKeyId = "";
			next.awsSecretAccessKey = "";
			next.awsRegion = "";
		}
		onSave(next);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xl",
				children: label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 font-mono text-xs text-subtle",
				children: hint
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Badge, {
				tone: seated ? "sage" : "muted",
				children: seated ? "saved" : "none"
			})]
		}),
		seated && id !== "aws" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 font-mono text-sm text-muted",
			children: maskSecret(vault[id])
		}) : null,
		seated && id === "aws" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 font-mono text-sm text-muted",
			children: [maskSecret(vault.awsAccessKeyId), vault.awsRegion ? ` · ${vault.awsRegion}` : ""]
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: keep,
			className: "mt-4 space-y-3",
			children: [
				id === "nvidia" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "password",
					autoComplete: "off",
					value: nvidia,
					onChange: (e) => setNvidia(e.target.value),
					placeholder: seated ? "Replace NVIDIA key" : "NVIDIA / NGC key",
					"aria-label": "NVIDIA key"
				}) : null,
				id === "ollama" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "password",
					autoComplete: "off",
					value: ollama,
					onChange: (e) => setOllama(e.target.value),
					placeholder: seated ? "Replace Ollama key" : "Ollama key",
					"aria-label": "Ollama key"
				}) : null,
				id === "openai" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "password",
					autoComplete: "off",
					value: openai,
					onChange: (e) => setOpenai(e.target.value),
					placeholder: seated ? "Replace OpenAI key" : "OpenAI key",
					"aria-label": "OpenAI key"
				}) : null,
				id === "anthropic" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "password",
					autoComplete: "off",
					value: anthropic,
					onChange: (e) => setAnthropic(e.target.value),
					placeholder: seated ? "Replace Anthropic key" : "Anthropic key",
					"aria-label": "Anthropic key"
				}) : null,
				id === "xai" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "password",
					autoComplete: "off",
					value: xai,
					onChange: (e) => setXai(e.target.value),
					placeholder: seated ? "Replace xAI key" : "xAI key",
					"aria-label": "xAI key"
				}) : null,
				id === "aws" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						autoComplete: "off",
						value: awsId,
						onChange: (e) => setAwsId(e.target.value),
						placeholder: vault.awsAccessKeyId ? "Replace access key id" : "AWS access key id",
						"aria-label": "AWS access key id"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						type: "password",
						autoComplete: "off",
						value: awsSecret,
						onChange: (e) => setAwsSecret(e.target.value),
						placeholder: vault.awsSecretAccessKey ? "Replace secret" : "AWS secret access key",
						"aria-label": "AWS secret access key"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						autoComplete: "off",
						value: awsRegion,
						onChange: (e) => setAwsRegion(e.target.value),
						placeholder: "Region (us-east-1)",
						"aria-label": "AWS region"
					})
				] }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						children: "Keep"
					}), seated ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						onClick: clearSlot,
						children: "Clear"
					}) : null]
				})
			]
		})
	] });
}
//#endregion
export { KeysPage as component };
