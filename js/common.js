/* Athwala – shared helpers: top bar, bottom nav, toasts, location, formatting */
import DB, { LIVE } from "./db.js";
import { t, langSwitch, applyI18n, catName } from "./i18n.js";
import { ICONS } from "./categories.js";
import { defaultCenter } from "./config.js";

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- icons ---------- */
const UI = {
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-4-4",
  jobs: "M3 7h18v13H3zM8 7V5a2 2 0 012-2h4a2 2 0 012 2v2M3 13h18",
  worker: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  admin: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  pin: "M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  gps: "M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v3M12 19v3M2 12h3M19 12h3",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2",
  whatsapp: "M21 11.5a8.4 8.4 0 01-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1121 11.5z",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  route: "M6 19a2 2 0 100-4 2 2 0 000 4zM18 9a2 2 0 100-4 2 2 0 000 4zM6 15V9a4 4 0 014-4h4M18 9v6a4 4 0 01-4 4h-4",
  x: "M6 6l12 12M18 6L6 18",
  star: "M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z",
  check: "M5 12l5 5 9-10",
  plus: "M12 5v14M5 12h14",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  chevron: "M9 6l6 6-6 6",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  up: "M12 19V5M5 12l7-7 7 7",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z"
};
export function icon(name, size = 20, cls = "") {
  const d = UI[name] || ICONS[name] || ICONS.tool;
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}
export const catIcon = (c, size = 24) => icon(c && ICONS[c.icon] ? c.icon : "tool", size);

/* ---------- toast ---------- */
export function toast(msg, kind = "") {
  let el = $("#toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.className = "toast " + kind; el.textContent = msg; el.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 2600);
}

/* ---------- phone ---------- */
export const cleanPhone = p => String(p || "").replace(/[^\d+]/g, "");
export const validPhone = p => /^(?:0|\+?94)7\d{8}$/.test(cleanPhone(p));
export const localPhone = p => cleanPhone(p).replace(/^\+?94/, "0");
export const fmtPhone = p => { const d = localPhone(p); return d.length === 10 ? `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}` : d; };
export const waLink = p => "https://wa.me/94" + localPhone(p).replace(/^0/, "");
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast(t("w.copied")); } catch (e) { toast(t("w.copyFail")); }
}

/* ---------- distance and location ---------- */
const rad = x => x * Math.PI / 180;
export function distKm(a, b) {
  if (!a || !b || a.lat == null || b.lat == null) return Infinity;
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
export const kmText = d => !isFinite(d) ? "—" : d < 1 ? "< 1" : d < 10 ? d.toFixed(1) : String(Math.round(d));

export function savedLocation() {
  try { const l = JSON.parse(localStorage.getItem("athwala_loc")); if (l && typeof l.lat === "number") return l; } catch (e) { /* ignore */ }
  return null;
}
export function saveLocation(lat, lng, src = "map") {
  const l = { lat: +lat.toFixed(5), lng: +lng.toFixed(5), src, at: Date.now() };
  try { localStorage.setItem("athwala_loc", JSON.stringify(l)); } catch (e) { /* ignore */ }
  window.dispatchEvent(new CustomEvent("locchange", { detail: l }));
  return l;
}
export const myLocation = () => savedLocation() || { ...defaultCenter, src: "default" };

/* Ask the browser for GPS. Resolves {lat,lng} or rejects. */
export function gps() {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error("no-gps"));
    navigator.geolocation.getCurrentPosition(
      p => res(saveLocation(p.coords.latitude, p.coords.longitude, "gps")),
      e => rej(e),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  });
}

/* ---------- formatting ---------- */
export function timeAgo(ms) {
  if (!ms) return "";
  const m = Math.round((Date.now() - ms) / 60000);
  if (m < 1) return t("t.now");
  if (m < 60) return t("t.min", { n: m });
  const h = Math.round(m / 60);
  if (h < 24) return t("t.hr", { n: h });
  return t("t.day", { n: Math.round(h / 24) });
}
export const initials = n => String(n || "?").trim().split(/\s+/).map(x => [...x][0] || "").slice(0, 2).join("").toUpperCase();
export function priceText(w) {
  if (!w.rate) return t("rate.ask");
  return `${t("rs")} ${Number(w.rate).toLocaleString("en-LK")} ${t("unit." + (w.unit || "day"))}`;
}
export function stars(v, size = 14) {
  const n = Math.round((v || 0) * 2) / 2;
  let s = "";
  for (let i = 1; i <= 5; i++) s += `<span class="st ${i <= n ? "full" : i - .5 === n ? "half" : ""}">${icon("star", size)}</span>`;
  return `<span class="stars" aria-label="${(v || 0).toFixed(1)} / 5">${s}</span>`;
}
export const catById = (cats, id) => cats.find(c => c.id === id);
export const sortCats = cats => cats.slice().sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
export { catName };

/* ---------- page chrome: top bar + bottom nav ---------- */
const NAV = [
  ["home", "index.html", "search", "nav.home"],
  ["jobs", "jobs.html", "jobs", "nav.jobs"],
  ["worker", "worker.html", "worker", "nav.worker"],
  ["admin", "admin.html", "admin", "nav.admin"],
  ["account", "login.html", "user", "nav.account"]
];
export function chrome(active) {
  const top = document.createElement("header");
  top.className = "topbar";
  top.innerHTML = `<div class="wrap">
      <a class="logo" href="index.html"><span class="logo-mark">${icon("bolt", 20)}</span><span><b data-i18n="app.name">${t("app.name")}</b><small data-i18n="app.tag">${t("app.tag")}</small></span></a>
      <nav class="topnav" aria-label="Main">${NAV.filter(n => n[0] !== "account").map(([k, href, , label]) =>
        `<a href="${href}" data-nav="${k}" ${k === active ? 'aria-current="page"' : ""} ${k === "admin" ? "hidden" : ""} data-i18n="${label}">${t(label)}</a>`).join("")}</nav>
      <div data-lang-host></div>
      <a class="btn yellow sm" id="accountBtn" href="login.html" data-i18n="login">${t("login")}</a>
    </div>`;
  document.body.prepend(top);

  if (!LIVE) {
    const b = document.createElement("div");
    b.className = "demo-banner";
    b.innerHTML = `<div class="wrap"><span data-i18n="demo.banner">${t("demo.banner")}</span> <button type="button" class="linkish" id="resetDemo" data-i18n="demo.reset">${t("demo.reset")}</button></div>`;
    top.after(b);
    b.querySelector("#resetDemo").addEventListener("click", () => { DB.resetDemo && DB.resetDemo(); location.reload(); });
  }

  const bn = document.createElement("nav");
  bn.className = "bottomnav"; bn.setAttribute("aria-label", "Main");
  bn.innerHTML = NAV.map(([k, href, ic, label]) =>
    `<a href="${href}" data-nav="${k}" ${k === active ? 'aria-current="page"' : ""} ${k === "admin" ? "hidden" : ""}>${icon(ic, 22)}<span data-i18n="${label}">${t(label)}</span></a>`).join("");
  document.body.appendChild(bn);

  langSwitch(top.querySelector("[data-lang-host]"));

  DB.onUser(u => {
    $$('[data-nav="admin"]').forEach(a => { a.hidden = !(u && u.isAdmin); });
    const acc = $("#accountBtn");
    if (u) {
      acc.className = "account-chip"; acc.removeAttribute("data-i18n");
      acc.innerHTML = `<span class="av sm">${esc(initials(u.name || u.email))}</span><span class="nm">${esc((u.name || u.email).split(" ")[0])}</span>`;
    } else {
      acc.className = "btn yellow sm"; acc.dataset.i18n = "login"; acc.textContent = t("login");
    }
    bn.classList.toggle("five", !!(u && u.isAdmin));
  });
  applyI18n();
}

/* Register the offline cache (makes repeat visits instant) */
if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
