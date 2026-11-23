/* Athwala – Worker page: join, go online/offline, edit profile and work location, see matching jobs */
import DB from "./db.js";
import { t, catName } from "./i18n.js";
import { searchRadiusKm } from "./config.js";
import { $, $$, esc, icon, catIcon, chrome, toast, distKm, kmText, myLocation, gps, fmtPhone, cleanPhone, validPhone, localPhone,
         sortCats, timeAgo, stars } from "./common.js";
import { createMap } from "./map.js";

chrome("worker");
$$("[data-ic]").forEach(el => { el.innerHTML = icon(el.dataset.ic, 26); });

const S = { user: null, me: null, cats: [], jobs: [], loc: null, map: null, stopMe: null, filled: false };

DB.watch("categories", rows => { S.cats = sortCats(rows.filter(c => c.active !== false)); renderCats(); renderJobs(); renderDash(); });
DB.watch("jobs", rows => { S.jobs = rows.filter(j => j.status !== "closed"); renderJobs(); renderDash(); }, ["status", "==", "open"]);

DB.onUser(u => {
  S.user = u;
  $("#needLogin").hidden = !!u;
  $("#formArea").hidden = !u;
  S.stopMe && S.stopMe(); S.stopMe = null;
  if (!u) { $("#dash").hidden = true; return; }
  S.stopMe = DB.watch("workers", rows => {
    S.me = rows.find(r => r.id === u.uid) || null;
    if (S.me && !S.filled) fill(S.me);
    if (!S.me && !S.filled) { $("#w-name").value = u.name || ""; if (u.phone) $("#w-phone").value = fmtPhone(u.phone); S.loc = S.loc || myLocation(); }
    S.filled = true;
    renderDash(); renderJobs(); startMap();
  });
});

function renderCats() {
  const existing = $$("#w-cats input");
  const sel = new Set(existing.length ? existing.filter(i => i.checked).map(i => i.value) : (S.me && S.me.cats) || []);
  $("#w-cats").innerHTML = S.cats.map(c => `<label><input type="checkbox" value="${esc(c.id)}" id="wc-${esc(c.id)}" ${sel.has(c.id) ? "checked" : ""}><span>${catIcon(c, 15)}${esc(catName(c))}</span></label>`).join("");
}
function fill(w) {
  $("#w-name").value = w.name || ""; $("#w-phone").value = fmtPhone(w.phone);
  $("#w-rate").value = w.rate || ""; $("#w-unit").value = w.unit || "day"; $("#w-exp").value = w.exp || "";
  $("#w-radius").value = String(w.radiusKm || 15); $("#w-about").value = w.about || "";
  $$("#w-cats input").forEach(i => { i.checked = (w.cats || []).includes(i.value); });
  S.loc = { lat: w.lat, lng: w.lng };
}

const matching = () => {
  const mine = S.me ? S.me.cats || [] : [];
  const at = S.loc || myLocation();
  return S.jobs.map(j => ({ ...j, d: distKm(at, j) }))
    .filter(j => j.d <= Math.max(searchRadiusKm, (S.me && S.me.radiusKm) || 0) && (!mine.length || mine.includes(j.cat)))
    .sort((a, b) => a.d - b.d);
};

function renderDash() {
  const d = $("#dash");
  if (!S.user || !S.me) { d.hidden = true; $("#formTitle").textContent = t("wk.join"); $("#formSub").hidden = false; $("#wkSave").textContent = t("wk.create"); $("#wkDel").hidden = true; return; }
  const w = S.me, on = !!w.online;
  d.hidden = false;
  d.innerHTML = `<div class="status-card ${on ? "" : "off"}">
    <div class="row"><div><h2>${esc(t(on ? "wk.on.t" : "wk.off.t"))}</h2><p>${esc(t(on ? "wk.on.p" : "wk.off.p"))}</p></div>
      <button class="big-toggle" id="toggle">${icon(on ? "x" : "bolt", 18)}${esc(t(on ? "wk.goOff" : "wk.goOn"))}</button></div>
    <div class="stats">
      <div class="stat"><small>${esc(t("wk.stats.rating"))}</small><b>${w.ratingCount ? (w.rating || 0).toFixed(1) : "–"}</b><span class="small">${w.ratingCount ? stars(w.rating, 11) : esc(t("w.noReviews"))}</span></div>
      <div class="stat"><small>${esc(t("wk.stats.jobs"))}</small><b>${matching().length}</b></div>
      <div class="stat"><small>${esc(t("wk.stats.cats"))}</small><b>${(w.cats || []).length}</b></div>
    </div></div>
    ${w.blocked ? `<p class="note" style="background:var(--red-soft);color:var(--red);margin-top:12px"><b style="color:inherit">${esc(t("wk.blocked"))}</b></p>` :
      !w.verified ? `<p class="note" style="margin-top:12px;display:flex;gap:8px;align-items:flex-start">${icon("admin", 18)}<span>${esc(t("wk.pending"))}</span></p>` : ""}`;
  $("#toggle").onclick = async () => {
    try { await DB.update("workers", S.user.uid, { online: !on, updated: Date.now() }); toast(t(!on ? "wk.on.t" : "wk.off.t")); }
    catch (e) { toast(t("err.generic")); }
  };
  $("#formTitle").textContent = t("wk.profile"); $("#formSub").hidden = true; $("#wkSave").textContent = t("wk.save"); $("#wkDel").hidden = false;
}

function renderJobs() {
  const el = $("#nearJobs"); if (!el) return;
  const js = matching().slice(0, 8);
  if (!js.length) { el.innerHTML = `<div class="empty"><span class="ei">${icon("jobs", 24)}</span><p>${esc(t("jobs.empty.t"))}</p></div>`; return; }
  el.innerHTML = js.map(j => { const c = S.cats.find(x => x.id === j.cat) || {};
    return `<article class="job"><div class="top"><div style="display:flex;gap:10px;align-items:center;min-width:0"><span class="ji" style="--c:${esc(c.color || "#0d5c3f")}">${catIcon(c, 20)}</span>
      <div style="min-width:0"><b>${esc(catName(c) || j.cat)}</b><div class="meta">${kmText(j.d)} ${esc(t("km"))} · ${esc(timeAgo(j.created))}${j.when ? " · " + esc(j.when) : ""}</div></div></div>
      ${j.demo ? `<span class="badge demo">${esc(t("demo"))}</span>` : ""}</div>
      <p>${esc(j.details)}</p>
      <div class="acts"><a class="btn green sm" href="tel:${esc(localPhone(j.phone))}">${icon("phone", 15)}${esc(t("w.call"))} ${esc(fmtPhone(j.phone))}</a></div></article>`; }).join("");
}

async function startMap() {
  if (S.map) return;
  S.map = "loading";
  const at = S.loc || myLocation();
  try {
    S.map = await createMap($("#wmap"), { center: at, zoom: 13, onPick: (lat, lng) => { S.loc = { lat, lng }; S.map.setMe(S.loc); renderJobs(); } });
    S.map.setMe(at);
  } catch (e) { S.map = null; }
}
$("#wGps").addEventListener("click", async () => {
  try { const l = await gps(); S.loc = { lat: l.lat, lng: l.lng }; if (S.map && S.map !== "loading") { S.map.setMe(S.loc); S.map.center(S.loc, 15); } toast(t("loc.set")); renderJobs(); }
  catch (e) { toast(t("loc.denied")); }
});

$("#wkForm").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("#wkErr"); err.hidden = true;
  const fail = k => { err.textContent = t(k); err.hidden = false; };
  const cats = $$("#w-cats input:checked").map(i => i.value);
  const name = $("#w-name").value.trim(), phone = $("#w-phone").value;
  if (!name) return fail("err.name");
  if (!validPhone(phone)) return fail("err.phone");
  if (!cats.length) return fail("err.cats");
  const loc = S.loc || myLocation();
  if (!loc || typeof loc.lat !== "number") return fail("err.loc");
  const isNew = !S.me;
  const data = {
    name: name.slice(0, 50), phone: cleanPhone(phone), cats,
    rate: $("#w-rate").value.replace(/\D/g, "").slice(0, 7), unit: $("#w-unit").value, exp: $("#w-exp").value.replace(/\D/g, "").slice(0, 2),
    radiusKm: Number($("#w-radius").value), about: $("#w-about").value.trim().slice(0, 300),
    lat: +loc.lat.toFixed(5), lng: +loc.lng.toFixed(5), updated: Date.now()
  };
  const btn = $("#wkSave"); btn.disabled = true;
  try {
    if (isNew) {
      await DB.set("workers", S.user.uid, { ...data, online: true, verified: false, blocked: false, rating: 0, ratingCount: 0, ratingSum: 0, created: Date.now() });
      if (S.user.role === "user") await DB.setRole("worker").catch(() => {});
      toast(t("wk.welcome"));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else { await DB.update("workers", S.user.uid, data); toast(t("wk.saved")); }
  } catch (x) { console.warn(x); fail("err.generic"); }
  finally { btn.disabled = false; }
});
$("#wkDel").addEventListener("click", async e => {
  const b = e.currentTarget;
  if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = t("wk.deleteSure"); setTimeout(() => { delete b.dataset.armed; b.textContent = t("wk.delete"); }, 4000); return; }
  try { await DB.remove("workers", S.user.uid); S.filled = false; $("#wkForm").reset(); toast(t("wk.deleted")); } catch (x) { toast(t("err.generic")); }
});
window.addEventListener("langchange", () => { renderCats(); renderDash(); renderJobs(); });
