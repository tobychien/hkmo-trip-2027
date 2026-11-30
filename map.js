"use strict";
/* 真實地圖：Leaflet＋OpenStreetMap 圖磚（免金鑰）。需要網路才會載入圖磚。 */
const gmapSearch = q => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
const gmapDir = ll => "https://www.google.com/maps/dir/?api=1&destination=" + ll[0] + "," + ll[1];

const TripMap = {
  available: () => typeof L !== "undefined",

  /* el：容器；回傳控制器 */
  create(el) {
    if (!this.available()) {
      el.replaceChildren(Object.assign(document.createElement("p"), { className: "note map-fallback", textContent: "地圖函式庫沒有載入（可能沒有網路）。下方清單的「Google 地圖」連結仍然可以用。" }));
      return { setItems() {}, focus() {}, refresh() {}, ok: false };
    }
    const map = L.map(el, { zoomControl: true, attributionControl: true }).setView([22.29, 114.17], 12);
    /* 底圖：先用 OpenStreetMap；若連續失敗就自動換 CARTO（同樣是 OSM 資料）。兩個都失敗就顯示說明，標記與清單照常可用。 */
    const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap 貢獻者" }).addTo(map);
    const carto = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", { subdomains: "abcd", maxZoom: 19, attribution: "© OpenStreetMap 貢獻者 © CARTO" });
    let loaded = 0, errs = 0, swapped = false;
    const warn = document.createElement("div"); warn.className = "map-warn"; warn.hidden = true;
    warn.textContent = "底圖沒有載入（可能沒有網路，或網路擋住了地圖伺服器）。標記與下方清單仍可用；「Google 地圖」連結也可以用。";
    el.append(warn);
    [osm, carto].forEach(l => { l.on("tileload", () => { loaded++; warn.hidden = true; }); });
    osm.on("tileerror", () => { if (++errs >= 3 && !loaded && !swapped) { swapped = true; map.removeLayer(osm); carto.addTo(map); } });
    setTimeout(() => { if (!loaded) warn.hidden = false; }, 7000);
    const layer = L.layerGroup().addTo(map);
    const byId = {};
    return {
      ok: true,
      map,
      /* items: [{id, ll, n, label, kind: 'hk'|'mo'|'rec'|'mine', note, q, approx}], line: bool */
      setItems(items, line) {
        layer.clearLayers(); Object.keys(byId).forEach(k => delete byId[k]);
        const pts = [];
        items.forEach(it => {
          const icon = L.divIcon({ className: "pin-wrap", html: `<span class="pin pin-${it.kind}">${it.label}</span>`, iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -16] });
          const m = L.marker(it.ll, { icon, title: it.n, keyboard: true }).addTo(layer);
          m.bindPopup(this.popup(it));
          byId[it.id] = m; if (!it.noLine) pts.push(it.ll);
        });
        if (line && pts.length > 1) L.polyline(pts, { color: "#7F1A2A", weight: 3, dashArray: "6 8", opacity: .85 }).addTo(layer);
        this.refresh(pts);
      },
      popup(it) {
        const d = document.createElement("div"); d.className = "pop";
        const h = document.createElement("b"); h.textContent = it.n; d.append(h);
        if (it.note) { const p = document.createElement("p"); p.textContent = it.note; d.append(p); }
        if (it.approx) { const p = document.createElement("p"); p.className = "note"; p.textContent = "這是區域位置，確切店址請用 Google 地圖確認。"; d.append(p); }
        const a1 = Object.assign(document.createElement("a"), { href: gmapSearch(it.q || it.n), target: "_blank", rel: "noopener", textContent: "Google 地圖" });
        const a2 = Object.assign(document.createElement("a"), { href: gmapDir(it.ll), target: "_blank", rel: "noopener", textContent: "導航過去" });
        const r = document.createElement("div"); r.className = "pop-links"; r.append(a1, a2); d.append(r);
        return d;
      },
      refresh(pts) {
        setTimeout(() => {
          map.invalidateSize();
          if (pts && pts.length > 1) map.fitBounds(pts, { padding: [36, 36], maxZoom: 15 });
          else if (pts && pts.length === 1) map.setView(pts[0], 15);
        }, 60);
      },
      focus(id) { const m = byId[id]; if (m) { map.flyTo(m.getLatLng(), Math.max(map.getZoom(), 15), { duration: .6 }); m.openPopup(); } },
      invalidate() { map.invalidateSize(); }
    };
  },

  /* ---- 匯入：KML（Google My Maps 匯出）、GeoJSON、Google 地圖網址 ---- */
  parseKml(text) {
    const doc = new DOMParser().parseFromString(text, "application/xml");
    if (doc.querySelector("parsererror")) throw new Error("KML 格式錯誤");
    return [...doc.getElementsByTagName("Placemark")].flatMap(pm => {
      const name = (pm.getElementsByTagName("name")[0]?.textContent || "").trim() || "未命名";
      const c = pm.getElementsByTagName("coordinates")[0]?.textContent.trim().split(/\s+/)[0];
      if (!c) return [];
      const [lon, lat] = c.split(",").map(Number);
      return Number.isFinite(lat) && Number.isFinite(lon) ? [{ n: name, ll: [lat, lon] }] : [];
    });
  },
  parseGeoJson(text) {
    const g = JSON.parse(text); const feats = g.type === "FeatureCollection" ? g.features : g.type === "Feature" ? [g] : [];
    return feats.flatMap(f => {
      if (!f.geometry || f.geometry.type !== "Point") return [];
      const [lon, lat] = f.geometry.coordinates;
      const p = f.properties || {};
      return Number.isFinite(lat) && Number.isFinite(lon) ? [{ n: String(p.name || p.Name || p.title || p.Title || (p.location && p.location["name"]) || "未命名"), ll: [lat, lon] }] : [];
    });
  },
  /* 從 Google 地圖網址取座標：支援 @緯度,經度 與 !3d緯度!4d經度；短網址（maps.app.goo.gl）無法解析 */
  parseGoogleUrl(u) {
    const m = u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || u.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (!m) return null;
    const nm = (u.match(/\/place\/([^/@]+)/) || [])[1];
    return { n: nm ? decodeURIComponent(nm.replace(/\+/g, " ")) : "自訂地點", ll: [parseFloat(m[1]), parseFloat(m[2])] };
  },
  toKml(list) {
    const esc = s => String(s).replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
    return '<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>港澳之旅</name>\n' +
      list.map(p => `<Placemark><name>${esc(p.n)}</name>${p.note ? `<description>${esc(p.note)}</description>` : ""}<Point><coordinates>${p.ll[1]},${p.ll[0]},0</coordinates></Point></Placemark>`).join("\n") + "\n</Document></kml>";
  }
};
