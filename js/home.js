/* Athwala – Find page: work tiles → map + nearest workers → worker sheet (call, WhatsApp, directions, rate) */
import DB from "./db.js";
import { t, catName } from "./i18n.js";
import { searchRadiusKm } from "./config.js";
import { $, $$, esc, icon, catIcon, chrome, toast, distKm, kmText, myLocation, saveLocation, gps, fmtPhone, localPhone, waLink, copyText,
         initials, priceText, stars, sortCats, timeAgo } from "./common.js";
import { createMap } from "./map.js";

chrome("home");
$$("[data-ic]").forEach(el => { el.innerHTML = icon(el.dataset.ic, 20); });
$("#mapGps").innerHTML = icon("gps", 22);

const S = { cats: [], workers: [], cat: null, readyOnly: false, sort: "near", me: myLocation(), user: null, map: null, loaded: false };

/* ---------- data ---------- */
DB.watch("categories", rows => { S.cats = sortCats(rows.filter(c => c.active !== false)); renderTiles(); renderList(); });
DB.watch("workers", rows => { S.workers = rows.filter(w => !w.blocked && typeof w.lat === "number"); S.loaded = true; renderTiles(); renderList(); });
DB.onUser(u => { S.user = u; });

/* ---------- location ---------- */
function setMe(l, msg) {
  S.me = l;
  $("#locText").textContent = msg || (l.src === "gps" ? t("loc.you") : t("loc.tapHint"));
  if (S.map) { S.map.setMe(l); S.map.center(l, 13); }
  renderList();
}
async function askGps() {
  $("#locText").textContent = t("loc.finding");
  try { const l = await gps(); setMe(l, t("loc.you")); toast(t("loc.set")); }
  catch (e) { setMe(S.me, t("loc.denied")); toast(t("loc.denied")); }
}
$("#heroGps").addEventListener("click", () => { askGps(); $("#finder").scrollIntoView({ behavior: "smooth" }); });
$("#mapGps").addEventListener("click", askGps);
if (S.me.src === "gps") $("#locText").textContent = t("loc.you");

/* ---------- map (loaded after first paint) ---------- */
const startMap = async () => {
  try {
    S.map = await createMap($("#map"), { center: S.me, zoom: 12, onPick: (lat, lng) => { setMe(saveLocation(lat, lng, "map"), t("loc.set")); } });
    $("#map .map-loading")?.remove();
    S.map.setMe(S.me);
    renderPins();
  } catch (e) { $("#map").innerHTML = `<div class="map-loading">${esc(t("err.generic"))}</div>`; }
};
("requestIdleCallback" in window ? requestIdleCallback : setTimeout)(startMap);

/* ---------- filters ---------- */
function visible() {
  let ws = S.workers.map(w => ({ ...w, d: distKm(S.me, w) }));
  ws = ws.filter(w => w.d <= Math.max(searchRadiusKm, w.radiusKm || 0));
  if (S.cat) ws = ws.filter(w => (w.cats || []).includes(S.cat));
  if (S.readyOnly) ws = ws.filter(w => w.online);
  const by = {
    near: (a, b) => (b.online - a.online) || a.d - b.d,
    rating: (a, b) => (b.rating || 0) - (a.rating || 0) || a.d - b.d,
    price: (a, b) => (+a.rate || 1e12) - (+b.rate || 1e12) || a.d - b.d
  }[S.sort];
  return ws.sort(by);
}
const colorOf = w => (S.cats.find(c => (w.cats || []).includes(c.id)) || {}).color || "#0d5c3f";

/* ---------- render ---------- */
function renderTiles() {
  if (!S.cats.length) return;
  const near = S.workers.filter(w => distKm(S.me, w) <= searchRadiusKm);
  const ready = id => near.filter(w => w.online && (w.cats || []).includes(id)).length;
  const totalReady = near.filter(w => w.online).length;
  $("#qReadyN").textContent = t("q.ready.s", { n: totalReady });
  $("#tiles").innerHTML =
    `<button class="tile all" data-cat="" aria-pressed="${!S.cat}"><span class="ti">${icon("search", 22)}</span><span class="bg">${icon("search", 96)}</span><span><b>${esc(t("cats.all"))}</b><small><i></i>${esc(t("cats.ready", { n: totalReady }))}</small></span></button>` +
    S.cats.map(c => { const n = ready(c.id); return `<button class="tile" style="--c:${esc(c.color)}" data-cat="${esc(c.id)}" aria-pressed="${S.cat === c.id}">
      <span class="ti">${catIcon(c, 22)}</span><span class="bg">${catIcon(c, 96)}</span>
      <span><b>${esc(catName(c))}</b><small>${n ? `<i></i>${esc(t("cats.ready", { n }))}` : esc(t("cats.none"))}</small></span></button>`; }).join("");
}
function workerCard(w) {
  const cs = (w.cats || []).map(id => S.cats.find(c => c.id === id)).filter(Boolean);
  return `<button class="wcard" data-id="${esc(w.id)}">
    <span class="av" style="--c:${esc(colorOf(w))}">${esc(initials(w.name))}<span class="on ${w.online ? "yes" : ""}"></span></span>
    <span style="min-width:0">
      <span class="nm">${esc(w.name)} ${w.verified ? `<span class="badge ver">${icon("check", 11)}${esc(t("verified"))}</span>` : ""} ${w.demo ? `<span class="badge demo">${esc(t("demo"))}</span>` : ""}</span>
      <span class="meta">${w.ratingCount ? `<span class="rating">${stars(w.rating, 12)} ${(w.rating || 0).toFixed(1)}</span>·` : `<span class="badge green">${esc(t("w.noReviews"))}</span>`} <span>${esc(priceText(w))}</span></span>
      <span class="chips">${cs.slice(0, 3).map(c => `<span class="chip c" style="--c:${esc(c.color)}">${esc(catName(c))}</span>`).join("")}</span>
    </span>
    <span class="side"><span class="km">${kmText(w.d)} <small>${esc(t("km"))}</small></span><span class="badge ${w.online ? "ready" : "off"}">${esc(t(w.online ? "ready" : "offline"))}</span></span>
  </button>`;
}
function renderList() {
  const list = $("#list");
  const cat = S.cats.find(c => c.id === S.cat);
  $("#listTitle").textContent = cat ? catName(cat) : t("list.title");
  if (!S.loaded) return;
  const ws = visible();
  $("#listCount").textContent = t("list.count", { n: ws.length, km: searchRadiusKm });
  if (!ws.length) {
    list.innerHTML = `<div class="empty"><span class="ei">${icon("pin", 26)}</span><h3>${esc(t("list.empty.t"))}</h3><p>${esc(t("list.empty.p"))}</p>
      <div class="acts"><a class="btn green" href="jobs.html#post">${esc(t("q.post"))}</a><a class="btn light" href="worker.html">${esc(t("hero.join"))}</a></div></div>`;
  } else list.innerHTML = ws.slice(0, 80).map(workerCard).join("");
  renderPins(ws);
}
function renderPins(ws = visible()) {
  if (!S.map) return;
  S.map.setPins(ws.slice(0, 200).map(w => ({ id: w.id, lat: w.lat, lng: w.lng, color: colorOf(w), online: !!w.online, title: w.name })), openWorker);
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const tile = e.target.closest(".tile");
  if (tile) { S.cat = tile.dataset.cat || null; renderTiles(); renderList(); $("#finder").scrollIntoView({ behavior: "smooth", block: "start" }); return; }
  const card = e.target.closest(".wcard");
  if (card) { openWorker(card.dataset.id); S.map && S.map.focus(card.dataset.id); return; }
  const sb = e.target.closest("[data-sort]");
  if (sb) { S.sort = sb.dataset.sort; $$("[data-sort]").forEach(b => b.setAttribute("aria-pressed", b === sb)); renderList(); }
});
$("#readyOnly").addEventListener("change", e => { S.readyOnly = e.target.checked; renderList(); });
$("#qReady").addEventListener("click", () => { S.readyOnly = true; $("#readyOnly").checked = true; renderList(); });
window.addEventListener("langchange", () => { renderTiles(); renderList(); });

/* ---------- worker sheet ---------- */
let stopReviews = null;
function closeSheet() { $(".scrim")?.remove(); stopReviews && stopReviews(); stopReviews = null; document.body.style.overflow = ""; }
function openWorker(id) {
  const w0 = S.workers.find(x => x.id === id); if (!w0) return;
  const w = { ...w0, d: distKm(S.me, w0) };
  const cs = (w.cats || []).map(i => S.cats.find(c => c.id === i)).filter(Boolean);
  closeSheet();
  const sc = document.createElement("div");
  sc.className = "scrim";
  sc.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="shName">
    <div class="grab"></div>
    <div class="sh-head">
      <span class="av lg" style="--c:${esc(colorOf(w))}">${esc(initials(w.name))}<span class="on ${w.online ? "yes" : ""}"></span></span>
      <div style="min-width:0;flex:1"><h2 id="shName">${esc(w.name)}</h2>
        <div class="chips" style="margin-top:4px"><span class="badge ${w.online ? "ready" : "off"}">${esc(t(w.online ? "ready" : "offline"))}</span>
        ${w.verified ? `<span class="badge ver">${icon("check", 11)}${esc(t("verified"))}</span>` : ""}${w.demo ? `<span class="badge demo">${esc(t("demo"))}</span>` : ""}</div></div>
      <button class="icon-btn" data-close aria-label="${esc(t("close"))}">${icon("x", 18)}</button>
    </div>
    <div class="chips">${cs.map(c => `<span class="chip c" style="--c:${esc(c.color)}">${catIcon(c, 13)}${esc(catName(c))}</span>`).join("")}</div>
    <div class="facts">
      <div><small>${esc(t("w.distance"))}</small><b>${kmText(w.d)} ${esc(t("km"))}</b></div>
      <div><small>${esc(t("w.price"))}</small><b>${w.rate ? `${esc(t("rs"))} ${Number(w.rate).toLocaleString("en-LK")}` : "—"}</b><small style="text-transform:none;letter-spacing:0">${esc(w.rate ? t("unit." + (w.unit || "day")) : t("rate.ask"))}</small></div>
      <div><small>${esc(t("w.rating"))}</small><b>${w.ratingCount ? (w.rating || 0).toFixed(1) + " ★" : esc(t("w.noReviews"))}</b><small style="text-transform:none;letter-spacing:0">${w.ratingCount ? esc(t("w.reviews", { n: w.ratingCount })) : ""}</small></div>
    </div>
    ${w.about ? `<p style="margin:0">${esc(w.about)}</p>` : ""}
    <p class="muted small" style="margin:0">${w.exp ? esc(t("w.exp")) + ": " + esc(t("w.years", { n: w.exp })) + " · " : ""}${esc(t("w.travel", { n: w.radiusKm || 10 }))}</p>
    <div class="phone-box"><b>${esc(fmtPhone(w.phone))}</b><button class="btn light sm" data-copy="${esc(fmtPhone(w.phone))}">${icon("copy", 16)}${esc(t("w.copy"))}</button></div>
    <div class="acts2">
      <a class="btn green" href="tel:${esc(localPhone(w.phone))}">${icon("phone", 18)}${esc(t("w.call"))}</a>
      <a class="btn wa" href="${esc(waLink(w.phone))}" target="_blank" rel="noopener">${icon("whatsapp", 18)}${esc(t("w.whatsapp"))}</a>
      <a class="btn light" href="https://www.google.com/maps/dir/?api=1&destination=${w.lat},${w.lng}" target="_blank" rel="noopener">${icon("route", 18)}${esc(t("w.directions"))}</a>
    </div>
    <p class="note">${esc(t("w.callNote"))}</p>
    <div class="card" style="box-shadow:none;display:grid;gap:10px" id="rateBox"></div>
    <div id="reviews"></div>
    <button class="btn ghost sm" style="justify-self:start" data-report>${icon("flag", 15)}${esc(t("w.report"))}</button>
  </div>`;
  document.body.appendChild(sc);
  document.body.style.overflow = "hidden";
  sc.addEventListener("click", ev => {
    if (ev.target === sc || ev.target.closest("[data-close]")) return closeSheet();
    const cp = ev.target.closest("[data-copy]"); if (cp) return copyText(cp.dataset.copy);
    if (ev.target.closest("[data-report]")) return report(w);
  });
  sc.querySelector("[data-close]").focus();
  renderRateBox(w);
  stopReviews = DB.watch("reviews", rows => {
    const rs = rows.sort((a, b) => b.created - a.created).slice(0, 5);
    const box = sc.querySelector("#reviews"); if (!box) return;
    box.innerHTML = rs.length ? `<h3 style="margin-bottom:6px">${esc(t("w.recent"))}</h3>` + rs.map(r =>
      `<div class="review"><div>${stars(r.stars, 12)} <span class="muted small">${esc(timeAgo(r.created))}</span></div>${r.text ? `<div>${esc(r.text)}</div>` : ""}</div>`).join("") : "";
  }, ["workerId", "==", w.id]);
}
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSheet(); });

function renderRateBox(w) {
  const box = $("#rateBox"); if (!box) return;
  if (!S.user) { box.innerHTML = `<a class="btn light" href="login.html?next=index.html">${icon("star", 16)}${esc(t("w.loginToRate"))}</a>`; return; }
  if (S.user.uid === w.id) { box.remove(); return; }
  let pick = 0;
  box.innerHTML = `<h3>${esc(t("w.rate"))}</h3><div class="star-pick">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="${n}">${icon("star", 28)}</button>`).join("")}</div>
    <div class="f"><textarea id="rvText" maxlength="300" placeholder="${esc(t("w.ratePh"))}" style="min-height:64px"></textarea></div>
    <button class="btn yellow" id="rvSend" disabled>${esc(t("w.rateSend"))}</button>`;
  box.addEventListener("click", async e => {
    const s = e.target.closest("[data-n]");
    if (s) { pick = +s.dataset.n; box.querySelectorAll("[data-n]").forEach(b => b.classList.toggle("on", +b.dataset.n <= pick)); box.querySelector("#rvSend").disabled = false; return; }
    if (e.target.closest("#rvSend") && pick) {
      const btn = box.querySelector("#rvSend"); btn.disabled = true;
      try {
        const rid = `${w.id}_${S.user.uid}`;
        const prev = await DB.get("reviews", rid);
        await DB.set("reviews", rid, { workerId: w.id, uid: S.user.uid, stars: pick, text: box.querySelector("#rvText").value.trim().slice(0, 300), created: Date.now() });
        const cur = await DB.get("workers", w.id);
        let sum = cur.ratingSum ?? (cur.rating || 0) * (cur.ratingCount || 0), count = cur.ratingCount || 0;
        if (prev) sum -= prev.stars; else count += 1;
        sum += pick;
        await DB.update("workers", w.id, { ratingSum: sum, ratingCount: count, rating: Math.round(sum / count * 10) / 10 });
        toast(t("w.rated")); box.innerHTML = `<p class="muted" style="margin:0">${esc(t("w.rated"))} ${stars(pick, 14)}</p>`;
      } catch (err) { console.warn(err); toast(t("err.generic")); btn.disabled = false; }
    }
  });
}
async function report(w) {
  if (!S.user) { location.href = "login.html?next=index.html"; return; }
  try { await DB.add("reports", { workerId: w.id, workerName: w.name, uid: S.user.uid, created: Date.now() }); toast(t("w.reported")); }
  catch (e) { toast(t("err.generic")); }
}
