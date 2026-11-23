/* Athwala – Jobs page: job posts near me + post a job */
import DB from "./db.js";
import { t, catName } from "./i18n.js";
import { searchRadiusKm } from "./config.js";
import { $, esc, icon, catIcon, chrome, toast, distKm, kmText, myLocation, saveLocation, gps, fmtPhone, localPhone, cleanPhone, validPhone,
         waLink, copyText, sortCats, timeAgo } from "./common.js";
import { createMap } from "./map.js";

chrome("jobs");
const S = { cats: [], jobs: [], user: null, filter: "", me: myLocation(), loaded: false, pmap: null };

DB.watch("categories", rows => { S.cats = sortCats(rows.filter(c => c.active !== false)); fillCats(); render(); });
DB.watch("jobs", rows => { S.jobs = rows; S.loaded = true; render(); });
DB.onUser(u => {
  S.user = u;
  $("#postLogin").hidden = !!u; $("#postForm").hidden = !u;
  if (u) {
    if (!$("#p-name").value) $("#p-name").value = u.name || "";
    if (!$("#p-phone").value && u.phone) $("#p-phone").value = fmtPhone(u.phone);
    initMiniMap();
  }
  render();
});

function fillCats() {
  const opts = S.cats.map(c => `<option value="${esc(c.id)}">${esc(catName(c))}</option>`).join("");
  $("#catFilter").innerHTML = `<option value="">${esc(t("cats.all"))}</option>` + opts;
  $("#catFilter").value = S.filter;
  const cur = $("#p-cat").value; $("#p-cat").innerHTML = opts; if (cur) $("#p-cat").value = cur;
}
const catOf = id => S.cats.find(c => c.id === id);

function render() {
  if (!S.loaded) return;
  const uid = S.user && S.user.uid;
  let js = S.jobs.map(j => ({ ...j, d: distKm(S.me, j) }))
    .filter(j => j.uid === uid || (j.status !== "closed" && j.d <= searchRadiusKm * 2))
    .filter(j => !S.filter || j.cat === S.filter)
    .sort((a, b) => ((b.uid === uid) - (a.uid === uid)) || ((a.status === "closed") - (b.status === "closed")) || a.d - b.d);
  const el = $("#jobs");
  if (!js.length) {
    el.innerHTML = `<div class="empty"><span class="ei">${icon("jobs", 26)}</span><h3>${esc(t("jobs.empty.t"))}</h3><p>${esc(t("jobs.empty.p"))}</p></div>`;
    return;
  }
  el.innerHTML = js.slice(0, 100).map(j => {
    const c = catOf(j.cat) || {}; const mine = j.uid === uid; const closed = j.status === "closed";
    return `<article class="job ${mine ? "mine" : ""} ${closed ? "closed" : ""}">
      <div class="top"><div style="display:flex;gap:10px;align-items:center;min-width:0">
        <span class="ji" style="--c:${esc(c.color || "#0d5c3f")}">${catIcon(c, 20)}</span>
        <div style="min-width:0"><b>${esc(catName(c) || j.cat)}</b>
          <div class="meta">${kmText(j.d)} ${esc(t("km"))}${j.when ? " · " + esc(j.when) : ""} · ${esc(timeAgo(j.created))}</div></div></div>
        <div class="chips" style="margin:0">${mine ? `<span class="badge ready">${esc(t("jobs.mine"))}</span>` : ""}${closed ? `<span class="badge off">${esc(t("jobs.closed"))}</span>` : ""}${j.demo ? `<span class="badge demo">${esc(t("demo"))}</span>` : ""}</div>
      </div>
      <p>${esc(j.details)}</p>
      <div class="meta">${esc(j.name)} · <b style="color:var(--ink);user-select:all">${esc(fmtPhone(j.phone))}</b></div>
      <div class="acts">${mine ? `
        ${closed ? "" : `<button class="btn light sm" data-done="${esc(j.id)}">${icon("check", 15)}${esc(t("jobs.done"))}</button>`}
        <button class="btn danger sm" data-del="${esc(j.id)}">${icon("trash", 15)}${esc(t("delete"))}</button>` : `
        <a class="btn green sm" href="tel:${esc(localPhone(j.phone))}">${icon("phone", 15)}${esc(t("w.call"))}</a>
        <a class="btn wa sm" href="${esc(waLink(j.phone))}" target="_blank" rel="noopener">${icon("whatsapp", 15)}WhatsApp</a>
        <button class="btn light sm" data-copy="${esc(fmtPhone(j.phone))}">${icon("copy", 15)}${esc(t("w.copy"))}</button>
        <a class="btn light sm" href="https://www.google.com/maps/dir/?api=1&destination=${j.lat},${j.lng}" target="_blank" rel="noopener">${icon("route", 15)}${esc(t("w.directions"))}</a>`}
      </div></article>`;
  }).join("");
}

$("#catFilter").addEventListener("change", e => { S.filter = e.target.value; render(); });
document.addEventListener("click", async e => {
  const cp = e.target.closest("[data-copy]"); if (cp) return copyText(cp.dataset.copy);
  const dn = e.target.closest("[data-done]");
  if (dn) { try { await DB.update("jobs", dn.dataset.done, { status: "closed" }); } catch (x) { toast(t("err.generic")); } return; }
  const dl = e.target.closest("[data-del]");
  if (dl) { try { await DB.remove("jobs", dl.dataset.del); toast(t("deleted")); } catch (x) { toast(t("err.generic")); } }
});
window.addEventListener("langchange", () => { fillCats(); render(); });

/* ---------- post form ---------- */
async function initMiniMap() {
  if (S.pmap) return;
  S.pmap = "loading";
  try {
    S.pmap = await createMap($("#pmap"), { center: S.me, zoom: 13, onPick: (lat, lng) => { S.me = saveLocation(lat, lng, "map"); S.pmap.setMe(S.me); render(); } });
    S.pmap.setMe(S.me);
  } catch (e) { S.pmap = null; }
}
$("#pGps").addEventListener("click", async () => {
  try { S.me = await gps(); if (S.pmap && S.pmap !== "loading") { S.pmap.setMe(S.me); S.pmap.center(S.me, 15); } toast(t("loc.set")); render(); }
  catch (e) { toast(t("loc.denied")); }
});
$("#postForm").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("#postErr"); err.hidden = true;
  const fail = k => { err.textContent = t(k); err.hidden = false; };
  const details = $("#p-details").value.trim(), name = $("#p-name").value.trim(), phone = $("#p-phone").value;
  if (!details) return fail("err.details");
  if (!name) return fail("err.name");
  if (!validPhone(phone)) return fail("err.phone");
  const btn = $("#postBtn"); btn.disabled = true;
  try {
    await DB.add("jobs", { uid: S.user.uid, name, phone: cleanPhone(phone), cat: $("#p-cat").value, details: details.slice(0, 500),
      when: $("#p-when").value.trim().slice(0, 40), lat: S.me.lat, lng: S.me.lng, status: "open", created: Date.now() });
    toast(t("jobs.posted")); $("#p-details").value = ""; $("#p-when").value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (x) { console.warn(x); fail("err.generic"); }
  finally { btn.disabled = false; }
});
if (location.hash === "#post") setTimeout(() => $("#post").scrollIntoView({ behavior: "smooth" }), 300);
