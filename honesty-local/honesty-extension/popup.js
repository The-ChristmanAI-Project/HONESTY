const armBadge = document.getElementById("armBadge");
const localBadge = document.getElementById("localBadge");
const aiList = document.getElementById("aiList");
const allList = document.getElementById("allList");
const aiCount = document.getElementById("aiCount");
const tabCount = document.getElementById("tabCount");
const toggleBtn = document.getElementById("toggleBtn");
const syncBtn = document.getElementById("syncBtn");

let currentArmed = true;

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}

function render(state) {
  if (!state) return;
  currentArmed = state.armed;

  armBadge.textContent = state.armed ? "WATCHING" : "OFF";
  armBadge.className = `pill ${state.armed ? "ok" : "off"}`;
  toggleBtn.textContent = state.armed ? "Turn Off" : "Watch";

  localBadge.textContent = state.localReachable ? "SEATED" : "LOCAL OFF";
  localBadge.className = `pill ${state.localReachable ? "ok" : "warn"}`;

  const matched = state.matched || [];
  const tabs = state.tabs || [];
  aiCount.textContent = String(matched.length);
  tabCount.textContent = String(tabs.length);

  aiList.innerHTML = matched.length === 0
    ? `<li class="sub">No AI tabs open.</li>`
    : matched.map((m) => `
        <li>
          <div class="row" style="margin:0;">
            <strong>${esc(m.name)}</strong>
            <span class="sub">${m.tabCount} tab${m.tabCount > 1 ? "s" : ""}${m.active ? " · active" : ""}</span>
          </div>
          <div class="sub">${esc(m.host)} ${m.models.map((mod) => `<span class="model">${esc(mod)}</span>`).join(" ")}</div>
        </li>
      `).join("");

  allList.innerHTML = tabs.length === 0
    ? `<li class="sub">No tabs reported.</li>`
    : tabs.map((t) => `
        <li>
          <div class="row" style="margin:0;">
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.active ? "● " : ""}${esc(t.title || t.host || "(untitled)")}</span>
            ${t.aiName ? `<span class="pill ok">${esc(t.aiName)}</span>` : ""}
          </div>
          <div class="sub">${esc(t.host)}${t.model ? ` · ${esc(t.model)}` : ""}</div>
        </li>
      `).join("");
}

toggleBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "SET_ARMED", armed: !currentArmed }, render);
});

syncBtn.addEventListener("click", () => {
  chrome.runtime.sendMessage({ type: "REPORT_NOW" }, render);
});

chrome.runtime.sendMessage({ type: "REPORT_NOW" }, render);
