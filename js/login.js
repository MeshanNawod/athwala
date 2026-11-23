/* Athwala – Log in / create account / account card */
import DB, { LIVE } from "./db.js";
import { t } from "./i18n.js";
import { $, $$, esc, icon, chrome, toast, initials, fmtPhone, cleanPhone, validPhone } from "./common.js";

chrome("account");
const qs = new URLSearchParams(location.search);
const next = (qs.get("next") || "").replace(/[^\w./#%-]/g, "");
const safeNext = /^[\w-]+\.html/.test(next) ? decodeURIComponent(next) : "";
let mode = qs.get("mode") === "up" ? "up" : "in";
if (qs.get("role") === "worker") document.querySelector('input[name="role"][value="worker"]').checked = true;
$("#rUser").insertAdjacentHTML("afterbegin", icon("search", 22));
$("#rWorker").insertAdjacentHTML("afterbegin", icon("worker", 22));
$("#demoHint").hidden = LIVE;

function setMode(m) {
  mode = m;
  $$("[data-up]").forEach(el => { el.hidden = m !== "up"; });
  $("#authTitle").dataset.i18n = m === "up" ? "auth.up" : "auth.in"; $("#authTitle").textContent = t($("#authTitle").dataset.i18n);
  $("#authBtn").dataset.i18n = m === "up" ? "auth.submitUp" : "auth.submitIn"; $("#authBtn").textContent = t($("#authBtn").dataset.i18n);
  $("#toggleMode").dataset.i18n = m === "up" ? "auth.toIn" : "auth.toUp"; $("#toggleMode").textContent = t($("#toggleMode").dataset.i18n);
  $("#forgot").hidden = m === "up";
  $("#a-pass").autocomplete = m === "up" ? "new-password" : "current-password";
  $("#authErr").hidden = true;
}
setMode(mode);
$("#toggleMode").addEventListener("click", () => setMode(mode === "up" ? "in" : "up"));

const errText = e => {
  const c = (e && e.code) || "";
  if (c.includes("email-already")) return t("auth.errExists");
  if (c.includes("weak-password")) return t("auth.errWeak");
  if (c.includes("invalid-email")) return t("err.email");
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found")) return t("auth.err");
  return t("err.generic");
};
const done = u => {
  if (safeNext) location.href = safeNext;
  else if (u && u.role === "worker") location.href = "worker.html";
  else if (u && u.isAdmin) location.href = "admin.html";
  else location.href = "index.html";
};

$("#authForm").addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("#authErr"); err.hidden = true;
  const fail = msg => { err.textContent = msg; err.hidden = false; };
  const email = $("#a-email").value.trim(), pass = $("#a-pass").value;
  if (!/^\S+@\S+\.\S+$/.test(email)) return fail(t("err.email"));
  const btn = $("#authBtn"); btn.disabled = true;
  try {
    if (mode === "up") {
      const name = $("#a-name").value.trim(), phone = $("#a-phone").value;
      if (!name) { btn.disabled = false; return fail(t("err.name")); }
      if (phone && !validPhone(phone)) { btn.disabled = false; return fail(t("err.phone")); }
      if (pass.length < 6) { btn.disabled = false; return fail(t("auth.errWeak")); }
      const role = document.querySelector('input[name="role"]:checked').value;
      done(await DB.signUp({ name, email, pass, phone: cleanPhone(phone), role }));
    } else done(await DB.signIn(email, pass));
  } catch (x) { console.warn(x); fail(errText(x)); }
  finally { btn.disabled = false; }
});
$("#google").addEventListener("click", async () => {
  try { done(await DB.googleSignIn()); } catch (x) { console.warn(x); if (!String(x.code).includes("popup-closed")) toast(errText(x)); }
});
$("#forgot").addEventListener("click", async () => {
  const email = $("#a-email").value.trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) { $("#authErr").textContent = t("err.email"); $("#authErr").hidden = false; $("#a-email").focus(); return; }
  try { await DB.resetPassword(email); toast(t("auth.resetSent")); } catch (x) { toast(errText(x)); }
});

/* ---------- signed in: account card ---------- */
let user = null;
function renderAccount() {
  const c = $("#accountCard");
  if (!user) return;
  const roleKey = "ad.role." + user.role;
  c.innerHTML = `<div class="profile-card"><span class="av lg">${esc(initials(user.name || user.email))}</span>
      <div style="min-width:0"><h2>${esc(user.name || user.email)}</h2><div class="muted small" style="overflow-wrap:anywhere">${esc(user.email)}${user.phone ? " · " + esc(fmtPhone(user.phone)) : ""}</div>
      <span class="badge ${user.isAdmin ? "red" : "green"}" style="margin-top:6px">${esc(t(roleKey))}</span></div></div>
    <div class="list">
      <a class="btn light block" href="index.html">${icon("search", 18)}${esc(t("nav.home"))}</a>
      <a class="btn light block" href="worker.html">${icon("worker", 18)}${esc(t(user.role === "worker" ? "nav.worker" : "q.worker"))}</a>
      <a class="btn light block" href="jobs.html#post">${icon("plus", 18)}${esc(t("q.post"))}</a>
      ${user.isAdmin ? `<a class="btn yellow block" href="admin.html">${icon("admin", 18)}${esc(t("ad.title"))}</a>` : ""}
      <button class="btn danger block" id="logout">${icon("logout", 18)}${esc(t("logout"))}</button>
    </div>`;
  $("#logout").onclick = async () => { await DB.logout(); location.href = "index.html"; };
}
DB.onUser(u => {
  user = u;
  $("#authCard").hidden = !!u; $("#accountCard").hidden = !u;
  renderAccount();
});
window.addEventListener("langchange", () => { setMode(mode); renderAccount(); });
