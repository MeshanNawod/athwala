/* Athwala – demo store. Same functions as db-firebase.js, kept in localStorage.
   Lets you try every screen without Firebase. Sample data is marked demo:true.
   Demo admin: sign in with any email listed in config.adminEmails (any password). */
import { adminEmails } from "./config.js";
import { DEFAULT_CATEGORIES } from "./categories.js";

const KEY = "athwala_demo_v1";
const ADMINS = adminEmails.map(e => e.toLowerCase());
const listeners = new Set();
let userCbs = new Set();

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* ignore */ }
  return seed();
}
let state = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  for (const l of listeners) l();
}
window.addEventListener("storage", e => { if (e.key === KEY) { state = load(); for (const l of listeners) l(); emitUser(); } });

function seed() {
  const t = Date.now();
  const cats = {};
  DEFAULT_CATEGORIES.forEach((c, i) => { cats[c.id] = { ...c, order: i, active: true }; });
  const W = (id, name, cats_, lat, lng, rate, unit, exp, online, about, rating, count, verified) =>
    [id, { name, phone: "07" + String(10000000 + Math.floor(Math.random() * 89999999)), cats: cats_, lat, lng, rate, unit, exp, online, about,
      radiusKm: 15, verified, blocked: false, rating, ratingCount: count, demo: true, updated: t - Math.floor(Math.random() * 3e6) }];
  const workers = Object.fromEntries([
    W("demo-1", "Sunil Perera", ["coconut", "tree"], 6.9335, 79.9840, 150, "tree", 12, true, "Coconut plucking and tree cutting. I bring my own ropes and tools.", 4.8, 37, true),
    W("demo-2", "Nimal Tractor Service", ["tractor", "paddy"], 7.0873, 79.9999, 12000, "acre", 8, true, "Paddy ploughing and transport with a 4WD tractor.", 4.6, 21, true),
    W("demo-3", "Kamal Baas", ["mason", "paint"], 6.8480, 79.9265, 4500, "day", 15, false, "House building, tiling and painting.", 4.9, 54, true),
    W("demo-4", "Ruwani Cleaning", ["house", "clean"], 6.9010, 79.8580, 3000, "day", 4, true, "Home cleaning and laundry, weekdays.", 4.5, 12, false),
    W("demo-5", "Ravi Electricals", ["electric"], 6.8720, 79.8890, 2500, "job", 9, true, "House wiring, fans, lights and breakers.", 4.7, 29, true),
    W("demo-6", "Selvam Plumbing", ["plumb", "well"], 6.9650, 79.8790, 2000, "job", 6, false, "Pipes, tanks, motors and well work.", 4.3, 8, false),
    W("demo-7", "Asanka Carpentry", ["carpenter"], 6.9850, 79.9300, 5000, "day", 11, true, "Doors, windows, roofs and furniture repair.", 4.8, 41, true),
    W("demo-8", "Green Cut Lawn", ["grass"], 6.8200, 79.9020, 1500, "job", 3, true, "Lawn and garden grass cutting with a machine.", 4.4, 15, false)
  ]);
  const jobs = {
    "demo-j1": { uid: "demo-u1", name: "Mrs. Fernando", phone: "0771234567", cat: "coconut", details: "15 coconut trees to pluck this Sunday morning.", lat: 6.9150, lng: 79.9500, when: "Sunday", status: "open", created: t - 3600e3, demo: true },
    "demo-j2": { uid: "demo-u2", name: "Mohamed", phone: "0759876543", cat: "mason", details: "Small wall repair and plastering, about 2 days.", lat: 6.8700, lng: 79.8700, when: "This week", status: "open", created: t - 7200e3, demo: true }
  };
  return { v: 1, users: {}, session: null, col: { categories: cats, workers, jobs, reviews: {}, users: {}, reports: {} } };
}

const uidFor = email => "u_" + btoa(unescape(encodeURIComponent(email.toLowerCase()))).replace(/[^a-zA-Z0-9]/g, "").slice(0, 20);
function me() {
  const s = state.session; if (!s) return null;
  const u = state.col.users[s] || {};
  const isAdmin = ADMINS.includes((u.email || "").toLowerCase()) || u.role === "admin";
  return { uid: s, email: u.email || "", name: u.name || "", phone: u.phone || "", role: isAdmin ? "admin" : (u.role || "user"), isAdmin, blocked: !!u.blocked };
}
function emitUser() { const u = me(); for (const cb of userCbs) cb(u); }

const wait = (ms = 120) => new Promise(r => setTimeout(r, ms));
const err = code => Object.assign(new Error(code), { code });

export function onUser(cb) { userCbs.add(cb); setTimeout(() => cb(me()), 0); return () => userCbs.delete(cb); }
export const currentUser = me;
export async function signUp({ name, email, pass, phone, role }) {
  await wait();
  const uid = uidFor(email);
  if (state.users[uid]) throw err("auth/email-already-in-use");
  if (!pass || pass.length < 6) throw err("auth/weak-password");
  state.users[uid] = { pass };
  state.col.users[uid] = { name, email, phone: phone || "", role: role === "worker" ? "worker" : "user", created: Date.now() };
  state.session = uid; save(); emitUser(); return me();
}
export async function signIn(email, pass) {
  await wait();
  const uid = uidFor(email);
  if (!state.users[uid]) {
    if (ADMINS.includes(email.toLowerCase())) { state.users[uid] = { pass }; state.col.users[uid] = { name: "Admin", email, phone: "", role: "admin", created: Date.now() }; }
    else throw err("auth/invalid-credential");
  } else if (state.users[uid].pass !== pass && !ADMINS.includes(email.toLowerCase())) throw err("auth/invalid-credential");
  state.session = uid; save(); emitUser(); return me();
}
export async function googleSignIn() { return signIn("demo.google.user@gmail.com", "x").catch(() => signUp({ name: "Google User", email: "demo.google.user@gmail.com", pass: "google", role: "user" })); }
export async function resetPassword() { await wait(); }
export async function logout() { state.session = null; save(); emitUser(); }
export async function setRole(role) { const u = me(); if (!u) throw err("not-signed-in"); state.col.users[u.uid].role = role; save(); emitUser(); return me(); }

const C = col => (state.col[col] ||= {});
const clone = o => JSON.parse(JSON.stringify(o));
export async function get(col, id) { const d = C(col)[id]; return d ? { id, ...clone(d) } : null; }
export async function set(col, id, data) { C(col)[id] = clone(data); save(); }
export async function update(col, id, data) { if (!C(col)[id]) throw err("not-found"); Object.assign(C(col)[id], clone(data)); save(); }
export async function add(col, data) { const id = Math.random().toString(36).slice(2, 12); C(col)[id] = clone(data); save(); return id; }
export async function remove(col, id) { delete C(col)[id]; save(); }
const ops = { "==": (a, b) => a === b, "!=": (a, b) => a !== b, "array-contains": (a, b) => Array.isArray(a) && a.includes(b), "in": (a, b) => b.includes(a) };
export function watch(col, cb, filter) {
  const run = () => {
    let rows = Object.entries(C(col)).map(([id, d]) => ({ id, ...clone(d) }));
    if (filter) rows = rows.filter(r => ops[filter[1]](r[filter[0]], filter[2]));
    cb(rows);
  };
  listeners.add(run); setTimeout(run, 0);
  return () => listeners.delete(run);
}
export const now = () => Date.now();
export function resetDemo() { state = seed(); save(); emitUser(); }
