/* Athwala – Admin panel: stats, categories (EN/SI/TA), workers (verify/hide), jobs, accounts (roles), reports */
import DB from "./db.js";
import { t, catName } from "./i18n.js";
import { ICONS, COLORS, DEFAULT_CATEGORIES } from "./categories.js";
import { $, $$, esc, icon, catIcon, chrome, toast, initials, fmtPhone, sortCats, timeAgo, stars } from "./common.js";

chrome("admin");
$$("[data-ic]").forEach(el => { el.innerHTML = icon(el.dataset.ic, 26); });

const S = { tab: "cats", cats: [], workers: [], jobs: [], users: [], reports: [], q: "", pendingOnly: false, editCat: null, started: false };

DB.onUser(u => {
  const ok = !!(u && u.isAdmin);
  $("#noAccess").hidden = ok; $("#panel").hidden = !ok;
  if (ok && !S.started) {
    S.started = true;
    DB.watch("categories", r => { S.cats = sortCats(r); render(); });
    DB.watch("workers", r => { S.workers = r; render(); });
    DB.watch("jobs", r => { S.jobs = r; render(); });
    DB.watch("users", r => { S.users = r; render(); });
    DB.watch("reports", r => { S.reports = r; render(); });
  }
});

const TABS = [["cats", "ad.tab.cats"], ["workers", "ad.tab.workers"], ["jobs", "ad.tab.jobs"], ["users", "ad.tab.users"], ["reports", "ad.tab.reports"]];

function render() {
  const pending = S.workers.filter(w => !w.verified && !w.blocked).length;
  const stats = [
    ["ad.s.workers", S.workers.length], ["ad.s.online", S.workers.filter(w => w.online && !w.blocked).length], ["ad.s.pending", pending],
    ["ad.s.jobs", S.jobs.filter(j => j.status !== "closed").length], ["ad.s.users", S.users.length], ["ad.s.reports", S.reports.length]
  ];
  $("#stats").innerHTML = stats.map(([k, v]) => `<div class="stat"><small>${esc(t(k))}</small><b>${v}</b></div>`).join("");
  const badge = { workers: pending, reports: S.reports.length };
  $("#tabs").innerHTML = TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${esc(t(l))}${badge[k] ? `<span class="n">${badge[k]}</span>` : ""}</button>`).join("");
  ({ cats: renderCats, workers: renderWorkers, jobs: renderJobs, users: renderUsers, reports: renderReports })[S.tab]();
}
const empty = () => `<div class="empty"><p>${esc(t("ad.empty"))}</p></div>`;
const searchBox = () => `<div class="search">${icon("search", 18)}<input id="q" type="search" value="${esc(S.q)}" placeholder="${esc(t("ad.search"))}" aria-label="${esc(t("ad.search"))}"></div>`;
const match = (...fields) => !S.q || fields.join(" ").toLowerCase().includes(S.q.toLowerCase());

/* ---------- categories ---------- */
function renderCats() {
  $("#grid").style.gridTemplateColumns = "";
  $("#main").innerHTML = S.cats.length ? S.cats.map((c, i) => `<div class="arow">
      <span class="cat-ico" style="--c:${esc(c.color)}">${catIcon(c, 20)}</span>
      <div style="min-width:0"><div class="t">${esc(c.en)} ${c.active === false ? `<span class="badge off">${esc(t("ad.cat.hidden"))}</span>` : ""}</div>
        <div class="s">${esc(c.si || "—")} · ${esc(c.ta || "—")} · ${S.workers.filter(w => (w.cats || []).includes(c.id)).length} ${esc(t("ad.s.workers"))}</div></div>
      <div class="a">
        ${i ? `<button class="icon-btn" data-cup="${esc(c.id)}" title="${esc(t("ad.up"))}" aria-label="${esc(t("ad.up"))}">${icon("up", 16)}</button>` : ""}
        <button class="btn light sm" data-cedit="${esc(c.id)}">${icon("edit", 14)}${esc(t("edit"))}</button>
        <button class="btn light sm" data-chide="${esc(c.id)}">${esc(t(c.active === false ? "ad.show" : "ad.hide"))}</button>
        <button class="btn danger sm" data-cdel="${esc(c.id)}">${icon("trash", 14)}</button>
      </div></div>`).join("") : `<div class="empty"><p>${esc(t("ad.empty"))}</p><button class="btn yellow" id="seedCats">${icon("plus", 16)}${esc(t("ad.cat.seed"))}</button></div>`;
  $("#seedCats")?.addEventListener("click", async () => {
    try { await Promise.all(DEFAULT_CATEGORIES.map((c, i) => DB.set("categories", c.id, { ...c, order: i, active: true }))); toast(t("ad.cat.saved")); }
    catch (x) { console.warn(x); toast(t("err.generic")); }
  });
  renderCatForm();
}
function renderCatForm() {
  const c = S.editCat ? S.cats.find(x => x.id === S.editCat) : null;
  const ic = c ? c.icon : "tool", col = c ? c.color : COLORS[S.cats.length % COLORS.length];
  $("#side").innerHTML = `<div class="card"><form id="catForm" novalidate>
    <h3>${esc(t(c ? "ad.cat.edit" : "ad.cat.new"))}</h3>
    <div class="f"><label for="c-en">${esc(t("ad.cat.en"))}</label><input id="c-en" maxlength="40" value="${esc(c ? c.en : "")}" required></div>
    <div class="f"><label for="c-si">${esc(t("ad.cat.si"))}</label><input id="c-si" maxlength="40" value="${esc(c ? c.si : "")}"></div>
    <div class="f"><label for="c-ta">${esc(t("ad.cat.ta"))}</label><input id="c-ta" maxlength="40" value="${esc(c ? c.ta : "")}"></div>
    <div class="f"><span class="lb">${esc(t("ad.cat.icon"))}</span><div class="icon-pick">${Object.keys(ICONS).map(k =>
      `<label><input type="radio" name="c-icon" value="${k}" ${k === ic ? "checked" : ""} aria-label="${k}"><span>${icon(k, 20)}</span></label>`).join("")}</div></div>
    <div class="f"><span class="lb">${esc(t("ad.cat.color"))}</span><div class="color-pick">${COLORS.map(k =>
      `<label><input type="radio" name="c-color" value="${k}" ${k === col ? "checked" : ""} aria-label="${k}"><span style="background:${k}"></span></label>`).join("")}</div></div>
    <p class="err" id="cErr" hidden></p>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn green" type="submit">${icon(c ? "check" : "plus", 16)}${esc(t(c ? "save" : "ad.cat.add"))}</button>
    ${c ? `<button class="btn light" type="button" id="cCancel">${esc(t("cancel"))}</button>` : ""}</div>
  </form></div>`;
  $("#catForm").addEventListener("submit", async e => {
    e.preventDefault();
    const en = $("#c-en").value.trim();
    if (!en) { $("#cErr").textContent = t("err.name"); $("#cErr").hidden = false; return; }
    const data = { en, si: $("#c-si").value.trim() || en, ta: $("#c-ta").value.trim() || en,
      icon: document.querySelector('input[name="c-icon"]:checked').value, color: document.querySelector('input[name="c-color"]:checked').value };
    try {
      if (c) await DB.update("categories", c.id, data);
      else {
        const id = en.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "cat";
        const uid = S.cats.some(x => x.id === id) ? id + "-" + Math.random().toString(36).slice(2, 6) : id;
        await DB.set("categories", uid, { ...data, order: S.cats.length, active: true });
      }
      S.editCat = null; toast(t("ad.cat.saved")); renderCatForm();
    } catch (x) { console.warn(x); toast(t("err.generic")); }
  });
  $("#cCancel")?.addEventListener("click", () => { S.editCat = null; renderCatForm(); });
}

/* ---------- workers ---------- */
function renderWorkers() {
  const ws = S.workers.filter(w => (!S.pendingOnly || (!w.verified && !w.blocked)) && match(w.name, w.phone))
    .sort((a, b) => (a.verified - b.verified) || (b.created || b.updated || 0) - (a.created || a.updated || 0));
  $("#side").innerHTML = "";
  $("#grid").style.gridTemplateColumns = "1fr";
  $("#main").innerHTML = `<div class="toolbar">${searchBox()}<label class="switch"><input type="checkbox" id="pendingOnly" ${S.pendingOnly ? "checked" : ""}> ${esc(t("ad.pendingOnly"))}</label></div>` +
    (ws.length ? ws.map(w => `<div class="arow">
      <span class="av">${esc(initials(w.name))}<span class="on ${w.online ? "yes" : ""}"></span></span>
      <div style="min-width:0"><div class="t">${esc(w.name)}
        ${w.verified ? `<span class="badge ver">${esc(t("verified"))}</span>` : ""}${w.blocked ? `<span class="badge red">${esc(t("ad.blocked"))}</span>` : ""}${w.demo ? `<span class="badge demo">${esc(t("demo"))}</span>` : ""}</div>
        <div class="s">${esc(fmtPhone(w.phone))} · ${(w.cats || []).map(id => esc(catName(S.cats.find(c => c.id === id)) || id)).join(", ")}</div>
        <div class="s">${w.ratingCount ? stars(w.rating, 11) + " " + (w.rating || 0).toFixed(1) + " (" + w.ratingCount + ")" : esc(t("w.noReviews"))} · ${esc(timeAgo(w.updated))}</div></div>
      <div class="a">
        <button class="btn ${w.verified ? "light" : "green"} sm" data-wver="${esc(w.id)}">${icon("check", 14)}${esc(t(w.verified ? "ad.unverify" : "ad.verify"))}</button>
        <button class="btn light sm" data-wblock="${esc(w.id)}">${icon("eye", 14)}${esc(t(w.blocked ? "ad.unblock" : "ad.block"))}</button>
        <button class="btn danger sm" data-wdel="${esc(w.id)}" aria-label="${esc(t("delete"))}">${icon("trash", 14)}</button>
      </div></div>`).join("") : empty());
  bindSearch();
  $("#pendingOnly").onchange = e => { S.pendingOnly = e.target.checked; render(); };
}

/* ---------- jobs ---------- */
function renderJobs() {
  const js = S.jobs.filter(j => match(j.name, j.phone, j.details)).sort((a, b) => b.created - a.created);
  $("#side").innerHTML = ""; $("#grid").style.gridTemplateColumns = "1fr";
  $("#main").innerHTML = `<div class="toolbar">${searchBox()}</div>` + (js.length ? js.map(j => { const c = S.cats.find(x => x.id === j.cat) || {};
    return `<div class="arow"><span class="cat-ico" style="--c:${esc(c.color || "#0d5c3f")}">${catIcon(c, 20)}</span>
      <div style="min-width:0"><div class="t">${esc(catName(c) || j.cat)} ${j.status === "closed" ? `<span class="badge off">${esc(t("jobs.closed"))}</span>` : ""}${j.demo ? `<span class="badge demo">${esc(t("demo"))}</span>` : ""}</div>
        <div class="s">${esc(j.details)}</div><div class="s">${esc(j.name)} · ${esc(fmtPhone(j.phone))} · ${esc(timeAgo(j.created))}</div></div>
      <div class="a"><button class="btn danger sm" data-jdel="${esc(j.id)}">${icon("trash", 14)}${esc(t("delete"))}</button></div></div>`; }).join("") : empty());
  bindSearch();
}

/* ---------- accounts ---------- */
function renderUsers() {
  const us = S.users.filter(u => match(u.name, u.email, u.phone)).sort((a, b) => (b.created || 0) - (a.created || 0));
  $("#side").innerHTML = ""; $("#grid").style.gridTemplateColumns = "1fr";
  $("#main").innerHTML = `<div class="toolbar">${searchBox()}</div>` + (us.length ? us.map(u => `<div class="arow">
      <span class="av">${esc(initials(u.name || u.email))}</span>
      <div style="min-width:0"><div class="t">${esc(u.name || "—")} <span class="badge ${u.role === "admin" ? "red" : u.role === "worker" ? "ready" : "green"}">${esc(t("ad.role." + (u.role || "user")))}</span></div>
        <div class="s">${esc(u.email)}${u.phone ? " · " + esc(fmtPhone(u.phone)) : ""} · ${esc(timeAgo(u.created))}</div></div>
      <div class="a"><button class="btn light sm" data-urole="${esc(u.id)}">${icon("admin", 14)}${esc(t(u.role === "admin" ? "ad.removeAdmin" : "ad.makeAdmin"))}</button></div></div>`).join("") : empty());
  bindSearch();
}

/* ---------- reports ---------- */
function renderReports() {
  const rs = S.reports.slice().sort((a, b) => b.created - a.created);
  $("#side").innerHTML = ""; $("#grid").style.gridTemplateColumns = "1fr";
  $("#main").innerHTML = rs.length ? rs.map(r => { const w = S.workers.find(x => x.id === r.workerId);
    return `<div class="arow"><span class="cat-ico" style="--c:#b42318">${icon("flag", 18)}</span>
      <div style="min-width:0"><div class="t">${esc(t("ad.reportOn", { name: r.workerName || "?" }))} ${w && w.blocked ? `<span class="badge red">${esc(t("ad.blocked"))}</span>` : ""}</div><div class="s">${esc(timeAgo(r.created))}</div></div>
      <div class="a">${w ? `<button class="btn light sm" data-wblock="${esc(w.id)}">${esc(t(w.blocked ? "ad.unblock" : "ad.block"))}</button>` : ""}
        <button class="btn light sm" data-rdel="${esc(r.id)}">${esc(t("ad.dismiss"))}</button></div></div>`; }).join("") : empty();
}

function bindSearch() {
  const q = $("#q"); if (!q) return;
  q.oninput = e => { S.q = e.target.value; const pos = e.target.selectionStart; render(); const n = $("#q"); n.focus(); n.setSelectionRange(pos, pos); };
}

/* ---------- actions ---------- */
const armed = new Set();
function confirmTwice(btn, key) {
  if (armed.has(key)) { armed.delete(key); return true; }
  armed.add(key); btn.classList.add("yellow"); btn.textContent = "?";
  setTimeout(() => { armed.delete(key); render(); }, 3000);
  return false;
}
document.addEventListener("click", async e => {
  const b = e.target.closest("button"); if (!b) return;
  const d = b.dataset;
  try {
    if (d.tab) { S.tab = d.tab; S.q = ""; render(); return; }
    if (d.cedit) { S.editCat = d.cedit; renderCatForm(); $("#side").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    if (d.chide) { const c = S.cats.find(x => x.id === d.chide); await DB.update("categories", c.id, { active: c.active === false }); return; }
    if (d.cup) {
      const i = S.cats.findIndex(x => x.id === d.cup); if (i < 1) return;
      const a = S.cats[i - 1], c = S.cats[i];
      await DB.update("categories", c.id, { order: i - 1 }); await DB.update("categories", a.id, { order: i });
      /* normalise the rest */
      await Promise.all(S.cats.map((x, k) => x.order !== k && x.id !== a.id && x.id !== c.id ? DB.update("categories", x.id, { order: k }) : null));
      return;
    }
    if (d.cdel) { if (!confirmTwice(b, "c" + d.cdel)) return; await DB.remove("categories", d.cdel); toast(t("deleted")); return; }
    if (d.wver) { const w = S.workers.find(x => x.id === d.wver); await DB.update("workers", w.id, { verified: !w.verified }); toast(t("ad.done")); return; }
    if (d.wblock) { const w = S.workers.find(x => x.id === d.wblock); await DB.update("workers", w.id, { blocked: !w.blocked, online: false }); toast(t("ad.done")); return; }
    if (d.wdel) { if (!confirmTwice(b, "w" + d.wdel)) return; await DB.remove("workers", d.wdel); toast(t("deleted")); return; }
    if (d.jdel) { if (!confirmTwice(b, "j" + d.jdel)) return; await DB.remove("jobs", d.jdel); toast(t("deleted")); return; }
    if (d.urole) { const u = S.users.find(x => x.id === d.urole); await DB.update("users", u.id, { role: u.role === "admin" ? "user" : "admin" }); toast(t("ad.done")); return; }
    if (d.rdel) { await DB.remove("reports", d.rdel); return; }
  } catch (x) { console.warn(x); toast(t("err.generic")); }
});
window.addEventListener("langchange", render);
