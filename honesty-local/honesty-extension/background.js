import { matchTabUrl } from "./catalog.js";

const LOCAL_TABS_URL = "http://127.0.0.1:8787/api/tabs";
const HEARTBEAT_ALARM = "honesty-tab-heartbeat";

let debounceTimer = null;

async function isArmed() {
  try {
    const { armed } = await chrome.storage.local.get({ armed: true });
    return Boolean(armed);
  } catch (err) {
    console.warn("Tab Watch: storage read failed, staying armed:", err);
    return true;
  }
}

function detectBrowserName() {
  try {
    const nav = self.navigator || {};
    const brands = (nav.userAgentData && nav.userAgentData.brands) || [];
    const names = brands.map((b) => b.brand || "");
    if (names.some((n) => /Edge/i.test(n))) return "Edge";
    if (names.some((n) => /Brave/i.test(n))) return "Brave";
    if (names.some((n) => /Chrom/i.test(n))) return "Chrome";
    const ua = nav.userAgent || "";
    if (ua.includes("Edg/")) return "Edge";
    if (ua.includes("Brave")) return "Brave";
    if (ua.includes("Chrome/")) return "Chrome";
  } catch {
    /* No navigator in this worker. Say Browser, not a guess. */
  }
  return "Browser";
}

// Runs inside matched AI tabs ONLY to read the model picker label (never scrapes chat history)
function detectModelInPage() {
  const MODEL_PATTERNS = [
    /\bclaude[\s-]*(?:opus|sonnet|haiku)?[\s-]*(?:\d+(?:\.\d+)*)?(?:[\s-]*(?:opus|sonnet|haiku|extended|thinking))?\b/i,
    /\b(?:opus|sonnet|haiku)[\s-]+\d+(?:\.\d+)*\b/i,
    /\b(?:chat)?gpt[\s-]*(?:5|4\.5|4\.1|4o|4|3\.5)(?:[\s-]*(?:mini|nano|turbo|pro|thinking|instant))?\b/i,
    /\bo[134](?:[\s-]*(?:mini|pro|high|preview))?\b/i,
    /\bgemini[\s-]*\d+(?:\.\d+)*(?:[\s-]*(?:pro|flash|ultra|thinking|experimental|lite))?\b/i,
    /\b\d+\.\d+\s+(?:pro|flash|thinking)\b/i,
    /\bgrok[\s-]*\d+(?:\.\d+)*(?:[\s-]*(?:mini|heavy|fast|thinking|beta))?\b/i,
    /\bdeepseek[\s-]*(?:r1|v3|v2\.5|coder|chat|reasoner)\b/i,
    /\b(?:mistral[\s-]*(?:large|medium|small|nemo)|codestral|magistral|pixtral)\b/i,
    /\bllama[\s-]*\d+(?:\.\d+)*(?:[\s-]*(?:maverick|scout|vision|instruct|\d+b))?\b/i,
    /\bqwen[\s-]*\d+(?:\.\d+)*(?:[\s-]*(?:max|plus|coder|qwq|\d+b))?\b/i,
    /\b(?:nemotron|kimi[\s-]*k\d+|sonar[\s-]*(?:pro|reasoning)?|command[\s-]*r\+?)\b/i
  ];

  const selectors = [
    '[data-testid*="model"]',
    '[aria-label*="model" i]',
    'button[aria-haspopup]',
    '[role="combobox"]',
    'select',
    'header button',
    'nav button',
    'form button'
  ];

  const seen = new Set();
  for (const sel of selectors) {
    let nodes;
    try { nodes = document.querySelectorAll(sel); } catch { continue; }
    for (const el of nodes) {
      const text = (el.innerText || el.textContent || el.getAttribute("aria-label") || "").trim();
      if (!text || text.length > 80 || seen.has(text)) continue;
      seen.add(text);
      for (const rx of MODEL_PATTERNS) {
        const m = text.match(rx);
        if (m) return m[0].replace(/\s+/g, " ").trim();
      }
    }
  }
  return null;
}

async function probeTabModel(tabId) {
  try {
    const [{ result }] = await chrome.scripting.executeScript({
      target: { tabId },
      func: detectModelInPage
    });
    return result || null;
  } catch {
    return null;
  }
}

async function collectAllTabs() {
  const tabs = await chrome.tabs.query({});
  const allTabs = [];
  const aiGrouped = new Map();

  for (const tab of tabs) {
    let host = "";
    try {
      host = tab.url ? new URL(tab.url).host : "";
    } catch {
      /* A tab with no readable URL keeps an empty host. */
    }

    const ai = matchTabUrl(tab.url);
    let model = null;

    // Only probe the model picker inside matched AI tabs that are loaded
    if (ai && tab.id && !tab.discarded && tab.status === "complete") {
      model = await probeTabModel(tab.id);
    }

    const row = {
      id: tab.id,
      windowId: tab.windowId,
      title: tab.title || "",
      host,
      url: tab.url || "",
      active: Boolean(tab.active),
      pinned: Boolean(tab.pinned),
      audible: Boolean(tab.audible),
      aiName: ai ? ai.name : null,
      provider: ai ? ai.provider : null,
      model
    };
    allTabs.push(row);

    if (ai) {
      const key = `${ai.name}|${ai.host}`;
      const existing = aiGrouped.get(key) || {
        name: ai.name,
        provider: ai.provider,
        host: ai.host,
        tabCount: 0,
        active: false,
        models: []
      };
      existing.tabCount += 1;
      if (tab.active) existing.active = true;
      if (model && !existing.models.includes(model)) existing.models.push(model);
      aiGrouped.set(key, existing);
    }
  }

  return {
    totalTabs: allTabs.length,
    tabs: allTabs,
    matched: Array.from(aiGrouped.values()).sort((a, b) => a.name.localeCompare(b.name))
  };
}

async function reportToLocal(reason = "event") {
  const armed = await isArmed();
  const snapshot = armed
    ? await collectAllTabs()
    : { totalTabs: 0, tabs: [], matched: [] };

  const payload = {
    source: "honesty-extension",
    browser: detectBrowserName(),
    armed,
    reason,
    sentAt: new Date().toISOString(),
    ...snapshot
  };

  let localReachable = false;
  let lastError = null;

  try {
    const res = await fetch(LOCAL_TABS_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    localReachable = res.ok;
    if (!res.ok) lastError = `HTTP ${res.status}`;
  } catch {
    localReachable = false;
    lastError = "Honesty Local unreachable on 127.0.0.1:8787";
  }

  try {
    await chrome.storage.local.set({
      lastState: { ...payload, localReachable, lastError }
    });
  } catch (err) {
    console.warn("Tab Watch: storage write failed (disk I/O), report still sent:", err);
  }

  if (!armed) {
    chrome.action.setBadgeText({ text: "OFF" });
    chrome.action.setBadgeBackgroundColor({ color: "#52525b" });
  } else if (!localReachable) {
    chrome.action.setBadgeText({ text: "!" });
    chrome.action.setBadgeBackgroundColor({ color: "#b45309" });
  } else {
    const aiTabCount = snapshot.matched.reduce((s, m) => s + m.tabCount, 0);
    chrome.action.setBadgeText({ text: aiTabCount > 0 ? String(aiTabCount) : String(snapshot.totalTabs) });
    chrome.action.setBadgeBackgroundColor({ color: aiTabCount > 0 ? "#15803d" : "#2563eb" });
  }

  return { ...payload, localReachable, lastError };
}

// Never let a report failure surface as an uncaught promise in the service worker
function safeReport(reason) {
  return reportToLocal(reason).catch((err) => {
    console.warn("Tab Watch report failed:", err);
    return { localReachable: false, lastError: String(err && err.message || err) };
  });
}

function scheduleReport(reason) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => safeReport(reason), 350);
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.alarms.create(HEARTBEAT_ALARM, { periodInMinutes: 1 });
  safeReport("install");
});

chrome.runtime.onStartup.addListener(() => {
  chrome.alarms.create(HEARTBEAT_ALARM, { periodInMinutes: 1 });
  safeReport("startup");
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === HEARTBEAT_ALARM) safeReport("heartbeat");
});

chrome.tabs.onCreated.addListener(() => scheduleReport("created"));
chrome.tabs.onRemoved.addListener(() => scheduleReport("removed"));
chrome.tabs.onActivated.addListener(() => scheduleReport("activated"));
chrome.tabs.onUpdated.addListener((_id, changeInfo) => {
  if (changeInfo.url || changeInfo.title || changeInfo.status === "complete") {
    scheduleReport("updated");
  }
});
chrome.windows.onFocusChanged.addListener(() => scheduleReport("focus"));

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type === "REPORT_NOW") {
    safeReport("manual").then(sendResponse);
    return true;
  }
  if (msg?.type === "SET_ARMED") {
    chrome.storage.local
      .set({ armed: Boolean(msg.armed) })
      .catch((err) => {
        console.warn("Tab Watch: storage write failed, toggle not saved:", err);
      })
      .then(() => safeReport("arm-toggle").then(sendResponse));
    return true;
  }
});
