/* Athwala – map. Google Maps when config.googleMapsKey is set, otherwise free OpenStreetMap (Leaflet).
   Both return the same small API:
     const m = await createMap(el, {center, zoom, onPick(lat,lng)})
     m.setMe({lat,lng})                     blue "you" dot
     m.setPins([{id,lat,lng,color,online,title}], onClick)
     m.focus(id) / m.center({lat,lng}, zoom) / m.fit([{lat,lng}...])
*/
import { googleMapsKey } from "./config.js";

const once = {};
function loadScript(src, attrs = {}) {
  return once[src] ||= new Promise((res, rej) => {
    const s = document.createElement("script"); s.src = src; s.async = true;
    Object.assign(s, attrs); s.onload = res; s.onerror = () => rej(new Error("map-load")); document.head.appendChild(s);
  });
}
function loadCss(href) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l);
}

function pinSvg(color, online) {
  const ring = online ? "#f2b705" : "#ffffff";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="44" viewBox="0 0 34 44"><path d="M17 43s14-13.3 14-25A14 14 0 003 18c0 11.7 14 25 14 25z" fill="${color}" stroke="${ring}" stroke-width="3"/><circle cx="17" cy="17" r="5.5" fill="#fff"/></svg>`;
}

export async function createMap(el, opts = {}) {
  return googleMapsKey ? googleMap(el, opts).catch(e => { console.warn("Google Maps failed, using OpenStreetMap", e); return leafletMap(el, opts); }) : leafletMap(el, opts);
}

/* ---------- Google Maps ---------- */
async function googleMap(el, { center, zoom = 12, onPick }) {
  if (!window.google?.maps) {
    await new Promise((res, rej) => {
      window.__athwalaMaps = res;
      loadScript(`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(googleMapsKey)}&callback=__athwalaMaps&loading=async&v=weekly`).catch(rej);
    });
  }
  const g = google.maps;
  const map = new g.Map(el, {
    center, zoom, clickableIcons: false, gestureHandling: "greedy", disableDefaultUI: true, zoomControl: true, fullscreenControl: false,
    styles: [{ featureType: "poi.business", stylers: [{ visibility: "off" }] }, { featureType: "transit", stylers: [{ visibility: "off" }] }]
  });
  if (onPick) map.addListener("click", e => onPick(e.latLng.lat(), e.latLng.lng()));
  let me = null, meHalo = null; const pins = new Map();
  return {
    kind: "google",
    setMe(p) {
      if (!me) {
        meHalo = new g.Circle({ map, center: p, radius: 120, strokeOpacity: 0, fillColor: "#1f6feb", fillOpacity: .15, clickable: false });
        me = new g.Marker({ map, position: p, zIndex: 999, clickable: false, icon: { path: g.SymbolPath.CIRCLE, scale: 8, fillColor: "#1f6feb", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 3 } });
      } else { me.setPosition(p); meHalo.setCenter(p); }
    },
    setPins(list, onClick) {
      const keep = new Set();
      for (const w of list) {
        keep.add(w.id);
        const icon = { url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(pinSvg(w.color, w.online)), scaledSize: new g.Size(30, 39), anchor: new g.Point(15, 39) };
        let m = pins.get(w.id);
        if (!m) { m = new g.Marker({ map, position: w, title: w.title, icon, optimized: true }); m.addListener("click", () => onClick && onClick(w.id)); pins.set(w.id, m); }
        else { m.setPosition(w); m.setIcon(icon); m.setTitle(w.title); }
        m.setZIndex(w.online ? 10 : 1);
      }
      for (const [id, m] of pins) if (!keep.has(id)) { m.setMap(null); pins.delete(id); }
    },
    focus(id) { const m = pins.get(id); if (m) { map.panTo(m.getPosition()); } },
    center(p, z) { map.panTo(p); if (z) map.setZoom(z); },
    fit(points) { if (!points.length) return; const b = new g.LatLngBounds(); points.forEach(p => b.extend(p)); map.fitBounds(b, 48); if (map.getZoom() > 15) map.setZoom(15); }
  };
}

/* ---------- OpenStreetMap (Leaflet) ---------- */
async function leafletMap(el, { center, zoom = 12, onPick }) {
  loadCss("https://unpkg.com/leaflet@1.9.4/dist/leaflet.css");
  await loadScript("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js");
  const L = window.L;
  const map = L.map(el, { zoomControl: true, attributionControl: true, preferCanvas: true }).setView([center.lat, center.lng], zoom);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
  if (onPick) map.on("click", e => onPick(e.latlng.lat, e.latlng.lng));
  let me = null; const pins = new Map();
  const mk = (color, online) => L.divIcon({ className: "pin-icon", html: pinSvg(color, online), iconSize: [30, 39], iconAnchor: [15, 39] });
  return {
    kind: "osm",
    setMe(p) {
      if (!me) me = L.marker([p.lat, p.lng], { interactive: false, zIndexOffset: 1000, icon: L.divIcon({ className: "me-icon", html: "<span></span>", iconSize: [22, 22], iconAnchor: [11, 11] }) }).addTo(map);
      else me.setLatLng([p.lat, p.lng]);
    },
    setPins(list, onClick) {
      const keep = new Set();
      for (const w of list) {
        keep.add(w.id);
        let m = pins.get(w.id);
        if (!m) { m = L.marker([w.lat, w.lng], { title: w.title, icon: mk(w.color, w.online), riseOnHover: true }).addTo(map); m.on("click", () => onClick && onClick(w.id)); pins.set(w.id, m); }
        else { m.setLatLng([w.lat, w.lng]); m.setIcon(mk(w.color, w.online)); }
        m.setZIndexOffset(w.online ? 100 : 0);
      }
      for (const [id, m] of pins) if (!keep.has(id)) { map.removeLayer(m); pins.delete(id); }
    },
    focus(id) { const m = pins.get(id); if (m) map.panTo(m.getLatLng()); },
    center(p, z) { map.setView([p.lat, p.lng], z || map.getZoom()); },
    fit(points) { if (!points.length) return; map.fitBounds(points.map(p => [p.lat, p.lng]), { padding: [40, 40], maxZoom: 15 }); },
    invalidate() { map.invalidateSize(); }
  };
}
