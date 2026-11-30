"use strict";
/* 港澳日報 v2：本機優先（localStorage＋IndexedDB），不需要帳號或伺服器。資料在 data.js，地圖在 map.js */

const STAYS = [
  { zh: "香港寶御酒店", en: "HOTEL PRAVO", area: "香港・尖沙咀", room: "標準房・1 張雙人床・不含餐", inn: "01/14", out: "01/16", n: 2 },
  { zh: "品柔居", en: "HYGGE RESIDENCE", area: "香港・尖沙咀", room: "豪華雙床房・2 張單人床・不含餐", inn: "01/16", out: "01/17", n: 1 },
  { zh: "澳門巴黎人", en: "THE PARISIAN MACAO", area: "澳門・路氹", room: "豪華大床房・1 張特大床・不含餐", inn: "01/17", out: "01/19", n: 2 }
];
/* 首頁待辦來自 data.js 的 PREP，緊急的排在前面 */
const TODOS = PREP.map(p => [p.id, p.short, p.due]);
const WX_CODE = c => c === 0 ? "晴" : c <= 2 ? "多雲時晴" : c === 3 ? "陰" : c <= 48 ? "霧" : c <= 57 ? "毛毛雨" : c <= 67 ? "雨" : c <= 77 ? "雪" : c <= 82 ? "陣雨" : c <= 99 ? "雷雨" : "—";
const CITY = { hk: { name: "香港", lat: 22.3193, lon: 114.1694, tz: "Asia/Hong_Kong" }, mo: { name: "澳門", lat: 22.1987, lon: 113.5439, tz: "Asia/Macau" } };
const DEFAULT_FX = { HKD: 4.21, MOP: 4.09, TWD: 1, at: "2026-11-28", live: false };
const DEPART = new Date("2027-01-14T00:00:00+08:00");

/* ---------- 工具 ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, props = {}, ...kids) => { const e = document.createElement(t); for (const [k, v] of Object.entries(props)) { if (k === "class") e.className = v; else if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } kids.flat(Infinity).forEach(c => e.append(c)); return e; };
const fmt = n => Math.round(n).toLocaleString("en-US");
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
const store = {
  get(k, d) { try { const v = localStorage.getItem("hkmo2:" + k); const x = v ? JSON.parse(v) : d; const bad = x === null || x === undefined || (d !== null && typeof d === "object" && (typeof x !== "object" || Array.isArray(x) !== Array.isArray(d))); return bad ? d : x; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("hkmo2:" + k, JSON.stringify(v)); if (typeof SYNC !== "undefined") SYNC.dirty(k); } catch { toast("儲存空間不足或被瀏覽器擋住"); } }
};
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.id); toast.id = setTimeout(() => t.hidden = true, 2600); }
const dayLabel = d => { const x = DAYS.find(y => y.date === d); return x ? d.slice(5).replace("-", "/") + "（" + x.w + "）" : "其他"; };
const shortDay = d => d.slice(5).replace("-", "/");
const ext = (href, text, cls = "") => el("a", { href, target: "_blank", rel: "noopener", class: cls, text });

/* ---------- 分頁 ---------- */
const VIEWS = ["home", "prep", "plan", "tix", "map", "money", "mem"];
const onShow = {};
function show(v, opts = {}) {
  if (!VIEWS.includes(v)) v = "home";
  if (v === "tix" && tripOn()) v = "plan";
  const bb = $("#backBtn"); if (bb) bb.hidden = true;
  $$(".view").forEach(s => s.hidden = s.id !== "v-" + v);
  $$(".tabs button").forEach(b => { if (b.dataset.v === v) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  if (location.hash.slice(1) !== v) history.replaceState(null, "", "#" + v);
  if (!opts.keepScroll) window.scrollTo(0, 0);
  if (onShow[v]) onShow[v]();
}
$$(".tabs button").forEach(b => b.addEventListener("click", () => show(b.dataset.v)));

/* ---------- 旅途模式：出發後隱藏出發前才用的功能（1/14 起自動開啟，也可手動切換） ---------- */
function tripOn() { const m = store.get("trip", null); return m === null ? Date.now() >= DEPART.getTime() : !!m; }
function applyTrip() {
  const on = tripOn(); document.body.classList.toggle("trip", on);
  const tix = $('.tabs button[data-v="tix"]'); if (tix) tix.closest("li").hidden = on;
  const pb = $('.tabs button[data-v="prep"]'); if (pb && pb.firstChild) pb.firstChild.textContent = on ? "備查" : "檢查";
  ["#countBox", "#h-td"].forEach(s => { const e = $(s); const box = e && (s === "#h-td" ? e.closest("section") : e); if (box) box.hidden = on; });
  const pr = $("#printBtn"); if (pr) pr.closest(".sec").hidden = on;
  ["#prepList", "#icsBtn"].forEach(s => { const e = $(s); if (e) (s === "#icsBtn" ? e.closest(".sec") : e).hidden = on; });
  const fl = $("#findList"); if (fl) fl.closest(".sec").hidden = on;
  const h2 = $("#prep-h"); if (h2) h2.textContent = on ? "出發後備查" : "出發前檢查";
  $("#tripBtn").textContent = on ? "目前：旅途模式（點一下切回準備模式）" : "切換成旅途模式";
  $("#tripNote").textContent = on ? "已隱藏：買票、出發前待辦、倒數與列印。留下：行程、地圖、記帳、回憶，以及「備查」（已訂妥、備案、營業時間查證）。" : "旅途模式會隱藏出發前才用的功能；2027/1/14 起自動開啟。";
  if (on && location.hash.slice(1) === "tix") show("plan");
  renderNext();
}
$("#tripBtn").addEventListener("click", () => { store.set("trip", !tripOn()); applyTrip(); });
document.addEventListener("DOMContentLoaded", applyTrip);

/* ---------- 今天／下一站 ---------- */
function hkNow() {
  const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hong_Kong", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  return { date: g("year") + "-" + g("month") + "-" + g("day"), min: (+g("hour") % 24) * 60 + +g("minute") };
}
const timeMin = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ""); return m ? +m[1] * 60 + +m[2] : null; };
function renderNext() {
  const box = $("#nextBox"); if (!box) return; box.replaceChildren();
  const now = hkNow(), day = DAYS.find(d => d.date === now.date);
  if (!day) {
    const todo = PREP.filter(p => !todoDone[p.id] && p.lvl !== "ready")[0];
    if (!todo || tripOn()) return;
    box.append(el("article", { class: "card next" }, el("span", { class: "chip red", text: "最近要做的事" }), el("h3", { text: todo.short }), el("p", { class: "note", text: "期限：" + todo.due }),
      el("button", { class: "btn small", type: "button", text: "到檢查頁看細節", onclick: () => show("prep") })));
    return;
  }
  const items = allItems(day), timed = items.map((it, i) => ({ it, i, m: timeMin(it.time) })).filter(x => x.m !== null);
  const cur = [...timed].reverse().find(x => x.m <= now.min), nxt = timed.find(x => x.m > now.min);
  const goMap = (x) => { show("plan"); setTimeout(() => { const li = $$("#dayPanel .timeline .tl-item")[x.i]; const b = li && li.querySelector(".ttl"); if (b) b.click(); }, 400); };
  const row = (label, x) => el("div", { class: "next-row" }, el("span", { class: "chip" + (label === "下一站" ? " red" : ""), text: label }),
    el("div", {}, el("b", { text: x.it.time + "　" + x.it.title }),
      x.it.p && PLACES[x.it.p] ? el("div", { class: "acts" }, el("button", { class: "x txt", type: "button", text: "地圖", onclick: () => goMap(x) }), ext(gmapSearch(PLACES[x.it.p].q), "Google 導航", "x txt link")) : ""));
  box.append(el("article", { class: "card next" }, el("div", { class: "row" }, el("span", { class: "chip hi", text: "今天 第 " + (DAYS.indexOf(day) + 1) + " 天" }), el("span", { class: "label", text: day.title })),
    cur ? row("現在", cur) : "", nxt ? row("下一站", nxt) : el("p", { class: "note", text: "今天的行程都過了，好好休息。" })));
}
setInterval(renderNext, 60000);

/* ---------- 倒數 ---------- */
function tick() {
  const ms = DEPART - Date.now();
  if (ms <= 0) { ["cd", "ch", "cm", "cs"].forEach(i => $("#" + i).textContent = "0"); $("#countNote").textContent = "出發囉！"; return; }
  const s = Math.floor(ms / 1000), set = (id, v) => $("#" + id).textContent = String(v).padStart(2, "0");
  $("#cd").textContent = Math.floor(s / 86400);
  set("ch", Math.floor(s % 86400 / 3600)); set("cm", Math.floor(s % 3600 / 60)); set("cs", s % 60);
}
tick(); setInterval(tick, 1000);

/* ---------- 住宿 ---------- */
$("#stays").append(...STAYS.map(s => el("article", { class: "card stay" },
  el("div", { class: "nights" }, el("span", { class: "num", text: String(s.n) }), el("span", { class: "label", text: "晚" })),
  el("div", {}, el("span", { class: "en", text: s.en }), el("h3", { text: s.zh }),
    el("p", { class: "note", text: s.area + "　" + s.inn + " → " + s.out }), el("p", { class: "note", text: s.room })))));

/* ---------- 待辦 ---------- */
let todoDone = store.get("todos", {}); if (todoDone.hbcheck === undefined) todoDone.hbcheck = true;
function renderTodos() {
  const ul = $("#todoList"); ul.replaceChildren();
  TODOS.forEach(([id, t, sub]) => {
    const cb = el("input", { type: "checkbox" }); cb.checked = !!todoDone[id];
    cb.addEventListener("change", () => { todoDone[id] = cb.checked; store.set("todos", todoDone); renderTodos(); });
    ul.append(el("li", {}, el("label", {}, cb, el("span", {}, el("b", { text: t }), sub ? el("small", { text: sub }) : ""))));
  });
  const n = TODOS.filter(([id]) => todoDone[id]).length;
  $("#todoCount").textContent = n + " / " + TODOS.length;
  $("#todoBar").style.transform = "scaleX(" + (n / TODOS.length) + ")";
  if (typeof renderPrep === "function") renderPrep();
}

/* ---------- 出發檢查（資料在 data.js 的 PREP、FINDINGS、BACKUPS） ---------- */
const LVL = { urgent: ["緊急重要：這週到下週", "red"], soon: ["重要：2 到 4 週內", "hi"], ready: ["出發前一週內", ""] };
function renderPrep() {
  const root = $("#prepList"); if (!root) return; root.replaceChildren();
  Object.entries(LVL).forEach(([lvl, [title, chip]]) => {
    const list = PREP.filter(p => p.lvl === lvl); const done = list.filter(p => todoDone[p.id]).length;
    root.append(el("div", { class: "sec" },
      el("div", { class: "sec-head" }, el("h3", { text: title }), el("span", { class: "label", text: done + " / " + list.length })),
      list.map(p => {
        const cb = el("input", { type: "checkbox", "aria-label": "完成：" + p.title }); cb.checked = !!todoDone[p.id];
        cb.addEventListener("change", () => { todoDone[p.id] = cb.checked; store.set("todos", todoDone); renderTodos(); });
        return el("article", { class: "card prep" + (cb.checked ? " done" : ""), id: "prep-" + p.id },
          el("div", { class: "prep-top" }, cb, el("div", {}, el("h3", { text: p.title }), el("span", { class: "chip " + chip, text: "期限：" + p.due }))),
          el("ul", { class: "facts" }, p.facts.map(f => el("li", { text: f }))),
          (p.links.length || p.goto) ? el("div", { class: "buy" }, p.links.map(l => ext(l.u, l.k, "btn small" + (l.official ? "" : " ghost"))),
            p.goto ? el("button", { class: "btn small ghost", type: "button", text: "到買票頁", onclick: () => show(p.goto) }) : "") : "");
      })));
  });
  $("#findList").replaceChildren(...FINDINGS.map(f => el("li", {}, el("span", { class: "chip", text: f.a }), el("div", {}, el("b", { text: f.t }), el("small", { class: "note", style: "display:block", text: "調整：" + f.f })))));
  $("#backupList").replaceChildren(...BACKUPS.map(b => el("li", {}, el("div", {}, el("b", { text: "如果：" + b.x }), el("small", { class: "note", style: "display:block", text: "就：" + b.y })))));
  const bl = $("#bookedList");
  if (bl) bl.replaceChildren(...BOOKED.map(b => el("li", {}, el("span", { class: "chip green", text: b.k }), el("div", {}, el("b", { text: b.t }), el("small", { class: "note", style: "display:block", text: b.n })))));
  const cb = $("#compareBox");
  if (cb) cb.replaceChildren(...COMPARE.map(c => el("article", { class: "card" }, el("h3", { text: "比價：" + c.h }),
    el("ul", { class: "finds backups" }, c.rows.map(r => el("li", {}, el("div", {}, el("b", { text: r[0] + "：" + r[1] }), el("small", { class: "note", style: "display:block", text: r[2] }))))),
    el("p", { class: "rhythm", text: c.pick }))));
  const vl = $("#verifyList");
  if (vl) { const L = { ok: ["官方已確認", "green"], "3rd": ["第三方來源", "hi"], no: ["沒查到", "red"] };
    vl.replaceChildren(...VERIFY.map(v => el("li", {}, el("span", { class: "chip " + L[v.s][1], text: L[v.s][0] }),
      el("div", {}, el("b", { text: v.t }), el("small", { class: "note", style: "display:block" }, "來源：", v.u ? ext(v.u, v.src, "link") : v.src), v.how ? el("small", { class: "how", text: "怎麼查：" + v.how }) : "")))); }
  const urgentLeft = PREP.filter(p => p.lvl === "urgent" && !todoDone[p.id]).length;
  $("#urgentCount").textContent = urgentLeft ? "還有 " + urgentLeft + " 件緊急的沒做" : "緊急的都完成了";
}
renderTodos();

/* ---------- 天氣（Open-Meteo，免金鑰） ---------- */
let wxCity = "hk";
async function loadWx() {
  const strip = $("#wxStrip"), note = $("#wxNote"), c = CITY[wxCity];
  strip.replaceChildren(el("span", { class: "note", text: "讀取中…" }));
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${c.lat}&longitude=${c.lon}&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=${encodeURIComponent(c.tz)}&forecast_days=16`;
    const d = (await (await fetch(u)).json()).daily;
    const trip = d.time.map((t, i) => ({ t, i })).filter(x => DAYS.some(y => y.date === x.t));
    const pick = trip.length ? trip : d.time.slice(0, 7).map((t, i) => ({ t, i }));
    strip.replaceChildren(...pick.map(({ t, i }) => el("div", { class: "wx-day" },
      el("small", { text: shortDay(t) }),
      el("span", { class: "num", text: Math.round(d.temperature_2m_min[i]) + " 到 " + Math.round(d.temperature_2m_max[i]) + "°" }),
      el("small", { text: WX_CODE(d.weathercode[i]) }),
      el("small", { text: "降雨 " + (d.precipitation_probability_max[i] ?? "—") + "%" }))));
    note.textContent = trip.length ? "出發日預報（Open-Meteo）" : "出發前 16 天才查得到行程日預報，現在先看" + c.name + "未來 7 天。1 月常年約 14 到 19°C（參考值）。";
  } catch { strip.replaceChildren(); note.textContent = "目前沒有網路，連線後會自動更新。1 月常年約 14 到 19°C（參考值）。"; }
}
$$("#wxSeg button").forEach(b => b.addEventListener("click", () => { wxCity = b.dataset.c; $$("#wxSeg button").forEach(x => x.setAttribute("aria-pressed", String(x === b))); loadWx(); }));
loadWx();

/* ---------- 匯率 ---------- */
let FX = store.get("fx", DEFAULT_FX);
if (!Number.isFinite(FX.HKD) || !Number.isFinite(FX.MOP)) FX = DEFAULT_FX;
async function loadFx() {
  try {
    const r = await (await fetch("https://open.er-api.com/v6/latest/TWD")).json();
    if (r.result === "success") { FX = { HKD: 1 / r.rates.HKD, MOP: 1 / r.rates.MOP, TWD: 1, at: new Date().toISOString().slice(0, 10), live: true }; store.set("fx", FX); renderMoney(); }
  } catch { /* 用上次或預設值 */ }
}
loadFx();
const toTwd = e => e.amount * (FX[e.currency] || 1);

/* ---------- 地圖共用：把行程項目轉成標記 ---------- */
let customItems = store.get("items", {});    // 使用者自己加的行程 { 日期: [{id,time,title,note,p?}] }
let mustGo = store.get("must", {});
(function migrate() {   // 推薦景點已改成正式排進行程，舊的「待定」副本移除，避免重複
  const gone = ["大館", "中環至半山自動扶梯", "蘭芳園 中環總店", "女人街（旺角）", "文武廟"];
  let n = 0;
  Object.keys(customItems).forEach(k => { const a = customItems[k]; if (!Array.isArray(a)) return; const b = a.filter(x => !(x.time === "待定" && gone.includes(x.title))); n += a.length - b.length; customItems[k] = b; });
  if (n) store.set("items", customItems);
  // 行程標題改過後，舊的「換成別的」與「必去」記錄會對不上，清掉
  const valid = new Set(); DAYS.forEach(d => d.items.forEach(it => valid.add(d.date + "|" + it.title)));
  const sw = store.get("swaps", {}); let ch = false;
  Object.keys(sw).forEach(k => { if (!valid.has(k)) { delete sw[k]; ch = true; } });
  if (ch) store.set("swaps", sw);
  let ch2 = false; Object.keys(mustGo).forEach(k => { if (k.startsWith("b:") && !valid.has(k.slice(2))) { delete mustGo[k]; ch2 = true; } });
  if (ch2) store.set("must", mustGo);
})();
let myPins = store.get("pins", []);          // 匯入的地點 [{id,n,ll}]
let swaps = store.get("swaps", {});
const swapKey = (d, it) => d.date + "|" + it.title;
function resolveItem(d, it) {
  const key = swapKey(d, it);
  const cur = { id: "cur", title: it.title, time: it.time, note: it.note, p: it.p, t: it.t, tags: it.tags, kids: it.kids, shop: it.shop, must: it.must, ...(it.cmp || {}) };
  const opts = [cur, ...(it.swap || [])];
  const o = opts.find(x => x.id === swaps[key]) || cur;
  return { ...it, title: o.title, time: o.time || it.time, note: o.note, p: o.p, t: o.id === "cur" ? it.t : o.t, tags: o.tags || (o.id === "cur" ? it.tags : ["替換選擇"]), kids: o.kids || [], shop: o.id === "cur" ? it.shop : false, must: o.id === "cur" ? it.must : [], opts, sel: o.id, key };
}
const allItems = d => [...d.items.map(it => resolveItem(d, it)), ...(Array.isArray(customItems[d.date]) ? customItems[d.date] : [])];
function dayMapItems(d) {
  const out = []; let n = 0;
  allItems(d).forEach((it, idx) => {
    const p = it.p && PLACES[it.p];
    if (p) { n++; out.push({ id: "i" + idx, ll: p.ll, n: p.n, label: String(n), kind: p.c, note: it.title, q: p.q, approx: p.approx }); }
    (it.must || []).forEach((m, j) => { const mp = m.p && PLACES[m.p]; if (mp) out.push({ id: "s" + idx + "_" + j, ll: mp.ll, n: mp.n, label: (p ? n : "") + String.fromCharCode(65 + j), kind: mp.c, note: m.n, q: mp.q, approx: mp.approx, noLine: true }); });
    (it.kids || []).forEach((k, j) => { const kp = k.p && PLACES[k.p]; if (kp) out.push({ id: "c" + idx + "_" + j, ll: kp.ll, n: kp.n, label: (p ? n : "") + String.fromCharCode(97 + j), kind: kp.c, note: k.t, q: kp.q, approx: kp.approx, noLine: true }); });
  });
  return out;
}
function allPlaceItems() {
  const seen = new Set(), out = [];
  DAYS.forEach(d => allItems(d).forEach(it => [{ p: it.p, title: it.title }, ...(it.kids || []).map(k => ({ p: k.p, title: k.t }))].forEach(x => { const p = x.p && PLACES[x.p]; if (!p || seen.has(x.p)) return; seen.add(x.p); out.push({ id: "p:" + x.p, ll: p.ll, n: p.n, label: String(out.length + 1), kind: p.c, note: shortDay(d.date) + " " + x.title, q: p.q, approx: p.approx }); })));
  return out;
}
const mineItems = () => myPins.map((m, i) => ({ id: "m:" + m.id, ll: m.ll, n: m.n, label: "★", kind: "mine", note: "你匯入的地點", q: m.n + " " + m.ll.join(",") }));

/* ---------- 行程 ---------- */
let curDay = (DAYS.find(d => d.date === hkNow().date) || DAYS[0]).date;
let planMap = null;
const shopDone = store.get("shop", {});
function renderDays() {
  const bar = $("#days"); bar.replaceChildren();
  DAYS.forEach((d, i) => bar.append(el("button", { class: "day-btn", role: "tab", type: "button", "aria-selected": String(d.date === curDay), onclick: () => { curDay = d.date; renderDays(); } },
    el("small", { text: "第 " + (i + 1) + " 天" }), el("span", { class: "num", text: shortDay(d.date) }), el("small", { text: "週" + d.w }))));
  const openKeys = $$("#dayPanel details[open]").map(x => x.dataset.k), d = DAYS.find(x => x.date === curDay), p = $("#dayPanel"); p.replaceChildren();
  const list = el("ul", { class: "timeline" });
  const items = allItems(d);
  $("#rhythm").textContent = RHYTHM;
  const endOf = i => { const a = /(\d{1,2}):(\d{2})/.exec(items[i].time || ""), b = items[i + 1] && /^(\d{1,2}):(\d{2})/.exec(items[i + 1].time || ""); return (a && b && (+b[1] * 60 + +b[2]) > (+a[1] * 60 + +a[2])) ? b[0] : ""; };
  items.forEach((it, idx) => list.append(tlItem(it, idx >= d.items.length, idx, endOf(idx))));
  p.append(el("p", { class: "legend note no-print", text: "怎麼看：點行程名稱（旁邊有 📍）→ 地圖跳到那裡；「必去店家」「附近順路逛」「可換成別的」都能點開；★ ＝ 標成你的必去；紅色標籤 ＝ 第一次去一定要排的。" }));
  p.append(el("div", { class: "card" },
    el("div", { class: "row" }, el("span", { class: "chip hi", text: d.city }), el("span", { class: "label", text: d.date })),
    el("h3", { text: d.title }), el("p", { class: "note", text: d.sub }),
    items.length ? list : el("div", { class: "empty", text: "這天還沒有安排" })));
  if (d.route) p.append(el("p", { class: "rhythm", text: "路線與交通：" + d.route }));
  if (d.alts && d.alts.length) p.append(el("div", { class: "card tint" }, el("h3", { text: "可替換的選擇" }),
    el("ul", { class: "finds backups" }, d.alts.map(x => el("li", {}, el("div", {}, el("b", { text: x.t }), el("small", { class: "note", style: "display:block", text: x.why })))))));
  if (items.some(it => it.shop)) p.append(shopCard());
  const bars = BARS.filter(b => b.day === d.date);
  if (bars.length) p.append(el("div", { class: "card tint" }, el("h3", { text: "酒吧選擇（挑一間就好）" }),
    el("p", { class: "note", text: "挑一間就好。營業時間與是否要訂位請出發前在 Google 地圖確認；每一項都附了來源。" }),
    el("ul", { class: "timeline" }, bars.map(b => el("li", { class: "tl-item bar-item" }, el("span", { class: "t", text: "酒" }),
      el("div", {}, el("b", { text: b.title }), el("small", { class: "note", text: b.note })),
      el("div", { class: "acts no-print" }, ext(gmapSearch(PLACES[b.p].q), "地圖", "x txt link"), b.links.map(l => ext(l.u, l.k, "x txt link"))))))));
  const f = el("form", { class: "form card no-print", autocomplete: "off" },
    el("h3", { text: "自己加一個行程" }),
    el("div", { class: "grid2" }, el("label", {}, "時間", el("input", { name: "time", type: "time" })), el("label", {}, "項目", el("input", { name: "title", required: "", maxlength: "40" }))),
    el("label", {}, "備註", el("input", { name: "note", maxlength: "60" })),
    el("button", { class: "btn", type: "submit", text: "加入這天" }));
  f.addEventListener("submit", ev => { ev.preventDefault(); const v = Object.fromEntries(new FormData(f)); addItem(d.date, { time: v.time || "待定", title: v.title.trim(), note: v.note.trim() }); });
  p.append(f);
  drawPlanMap();
  openKeys.forEach(k => { const x = $$("#dayPanel details").find(y => y.dataset.k === k); if (x) x.open = true; });
}
let lastJump = null;
function jump(id, row) {
  drawPlanMap();
  if (!planMap || !planMap.ok) { toast("地圖載入中，請稍後再按"); return; }
  planMap.focus(id);
  const m = $("#planMap"), r = m.getBoundingClientRect();
  if (r.top < 60 || r.bottom > innerHeight - 20) { lastJump = row; m.scrollIntoView({ block: "center", behavior: "smooth" }); showBack(); }
}
function showBack() {
  let b = $("#backBtn");
  if (!b) { b = el("button", { id: "backBtn", class: "btn small back no-print", type: "button", text: "↑ 回到行程", onclick: () => { if (lastJump) lastJump.scrollIntoView({ block: "center", behavior: "smooth" }); b.hidden = true; } }); document.body.append(b); }
  b.hidden = false;
}
function tlItem(it, custom, idx, end) {
  const id = it.id || ("b:" + (it.key || it.title));
  const hasP = it.p && PLACES[it.p];
  const light = !!(it.tags && it.tags.length && it.tags.every(t => ["交通", "港鐵", "渡輪", "入境", "休息"].includes(t)) && !it.must && !(it.kids && it.kids.length));   // 純交通/休息：不放 ★，視覺較淡
  const li = el("li", { class: "tl-item" + (light ? " light" : ""), "data-idx": String(idx) });
  const acts = el("div", { class: "no-print acts" },
    (it.t && !tripOn()) ? el("button", { class: "x txt hot", type: "button", "aria-label": "到買票頁", text: "買票", onclick: () => { show("tix"); const t = document.getElementById("tix-" + it.t); if (t) { t.scrollIntoView({ behavior: "smooth", block: "start" }); t.classList.add("flash"); setTimeout(() => t.classList.remove("flash"), 1800); } } }) : "",
    light ? "" : el("button", { class: "x", type: "button", title: "標成我的必去", "aria-label": "標成我的必去", "aria-pressed": String(!!mustGo[id]), text: "★", onclick: () => { mustGo[id] = !mustGo[id]; store.set("must", mustGo); renderDays(); } }),
    custom ? el("button", { class: "x", type: "button", title: "刪除", "aria-label": "刪除這個行程", text: "×", onclick: () => { customItems[curDay] = customItems[curDay].filter(x => x.id !== it.id); store.set("items", customItems); renderDays(); } }) : "");
  const title = hasP ? el("button", { class: "ttl", type: "button", title: "在地圖上看這個地點", onclick: () => jump("i" + idx, li) }, mustGo[id] ? el("span", { class: "must", text: "必去 " }) : "", it.title, el("span", { class: "pinmark", "aria-hidden": "true", text: " 📍" }))
                     : el("b", {}, mustGo[id] ? el("span", { class: "must", text: "必去 " }) : "", it.title);
  const body = el("div", {}, title, it.note ? el("small", { class: "note", text: it.note }) : "",
    (it.tags && it.tags.length) ? el("div", { class: "tags" }, it.tags.map(t => el("span", { class: "chip" + (t === "新手必去" || t === "必去" ? " red" : t === "酒吧" || t === "休息" || t === "美食" || t === "替換選擇" ? " hi" : ""), text: t }))) : "");
  if (it.must && it.must.length) {
    const S = { ok: ["官方", "green"], "3rd": ["第三方", "hi"], no: ["沒查到", "red"] };
    const nDone = it.must.filter(m => shopDone[m.id]).length;
    body.append(el("details", { class: "shop", "data-k": (it.key || it.title) + ":m" }, el("summary", { text: "必去店家（" + it.must.length + " 間，已逛 " + nDone + "）" + (it.must.length > 1 ? "：照順序逛" : "") }),
      el("ol", { class: "must-list" }, it.must.map((m, j) => {
        const cb = el("input", { type: "checkbox" }); cb.checked = !!shopDone[m.id];
        cb.addEventListener("change", () => { shopDone[m.id] = cb.checked; store.set("shop", shopDone); renderDays(); });
        return el("li", {}, el("label", {}, cb, el("b", { text: m.n })), el("span", { class: "chip " + S[m.s][1], text: S[m.s][0] }),
          el("small", { text: "地址：" + m.addr }), el("small", { text: "營業：" + m.hrs }),
          el("small", {}, "來源：", m.u ? ext(m.u, m.src, "link") : m.src),
          m.how ? el("small", { class: "how", text: "怎麼處理：" + m.how }) : "",
          (m.p && PLACES[m.p]) ? el("button", { class: "x txt", type: "button", text: "在地圖看 📍", onclick: () => jump("s" + idx + "_" + j, li) }) : "");
      }))));
  }
  if (it.kids && it.kids.length) {
    body.append(el("details", { class: "kids", "data-k": (it.key || it.id || it.title) + ":k" }, el("summary", { text: "附近順路逛（" + it.kids.length + "）：" + it.kids.map(k => k.t.replace(/（.*）/, "")).join("、") }),
      el("ul", {}, it.kids.map((k, j) => el("li", {},
        (k.p && PLACES[k.p]) ? el("button", { class: "ttl small", type: "button", onclick: () => jump("c" + idx + "_" + j, li) }, k.t, el("span", { class: "pinmark", "aria-hidden": "true", text: " 📍" })) : el("b", { text: k.t }),
        el("small", { class: "note", text: k.n }))))));
  }
  if (it.opts && it.opts.length > 1) {
    const grid = el("div", { class: "opt-grid" }, it.opts.map(o => {
      const on = o.id === it.sel;
      return el("div", { class: "opt" + (on ? " on" : "") },
        el("span", { class: "chip" + (on ? " red" : ""), text: on ? "目前選擇" : "備選" }),
        el("b", { text: o.title }),
        el("dl", {}, [["優", o.pros], ["缺", o.cons], ["費用", o.cost], ["交通", o.getting]].filter(r => r[1]).map(r => [el("dt", { text: r[0] }), el("dd", { text: r[1] })])),
        on ? "" : el("button", { class: "btn small", type: "button", text: "換成這個", onclick: () => { const key = it.key; if (o.id === "cur") delete swaps[key]; else swaps[key] = o.id; store.set("swaps", swaps); renderDays(); toast("已換成：" + o.title); } }));
    }));
    body.append(el("details", { class: "swap", "data-k": (it.key || it.id || it.title) + ":s" }, el("summary", { text: "可換成別的（" + (it.opts.length - 1) + " 個）：點開比較優缺點" }), grid));
  }
  const nw = hkNow(), tm = timeMin(it.time);
  if (curDay === nw.date && tm !== null && tm < nw.min - 30) li.classList.add("past");
  li.append(el("span", { class: "t", text: (end && it.time) ? it.time + "–" + end : it.time }), body, acts);
  return li;
}
function shopCard() {
  const total = SHOP.reduce((a, g) => a + g.items.length, 0), done = SHOP.reduce((a, g) => a + g.items.filter(([n]) => shopDone[n]).length, 0);
  return el("details", { class: "card tint", "data-k": "otherShop" },
    el("summary", { text: "其他想逛的店（先不排進時間，有空再看；" + done + " / " + total + "）" }),
    el("p", { class: "note", text: "地址與營業時間沒查，要逛再按「地圖」用 Google 地圖確認。" }),
    SHOP.map(g => el("div", { class: "shop-g" }, el("b", { text: g.g }),
      el("ul", { class: "todo" }, g.items.map(([name, note]) => {
        const cb = el("input", { type: "checkbox" }); cb.checked = !!shopDone[name];
        cb.addEventListener("change", () => { shopDone[name] = cb.checked; store.set("shop", shopDone); renderDays(); });
        return el("li", {}, el("label", {}, cb, el("span", {}, el("b", { text: name }), note ? el("small", { text: note }) : "")),
          ext(gmapSearch(name + " Causeway Bay Hong Kong"), "地圖", "x txt link"));
      })))));
}
function addItem(date, it) { (customItems[date] ||= []).push({ id: uid(), ...it }); store.set("items", customItems); renderDays(); toast("已加入"); }
function drawPlanMap() {
  if (!planMap) return;
  const d = DAYS.find(x => x.date === curDay);
  planMap.setItems(dayMapItems(d), true);
}
onShow.plan = () => { if (!planMap) planMap = TripMap.create($("#planMap")); drawPlanMap(); };
$("#printBtn").addEventListener("click", () => window.print());

/* ---------- 買票 ---------- */
function renderTickets() {
  $("#tixList").replaceChildren(...TICKETS.map(t => el("article", { class: "card tix", id: "tix-" + t.id },
    el("div", { class: "row" }, el("span", { class: "chip hi", text: t.day }), ext(gmapSearch(PLACES[t.p].q), "在 Google 地圖看位置", "label link")),
    el("h3", { text: t.title }),
    el("div", { class: "buy" }, t.buy.map(b => ext(b.u, b.k, "btn small" + (b.official ? "" : " ghost")))),
    el("ul", { class: "facts" }, t.facts.map(f => el("li", { text: f }))),
    el("p", { class: "when" }, el("b", { text: "建議時機：" }), t.when))));
}
renderTickets();

/* ---------- 地圖頁 ---------- */
let bigMap = null, mapSel = "all";
function mapItemsFor(sel) {
  if (sel === "all") return { items: [...allPlaceItems(), ...mineItems()], line: false };
  if (sel === "bar") return { items: BARS.map(b => { const p = PLACES[b.p]; return { id: "b:" + b.p, ll: p.ll, n: b.title, label: "酒", kind: "bar", note: b.note, q: p.q, approx: p.approx }; }), line: false };
  if (sel === "mine") return { items: mineItems(), line: false };
  return { items: dayMapItems(DAYS.find(d => d.date === sel)), line: true };
}
function renderMapFilter() {
  const opts = [["all", "全部"], ...DAYS.map((d, i) => [d.date, "第 " + (i + 1) + " 天 " + shortDay(d.date)]), ["bar", "酒吧"], ["mine", "我匯入的"]];
  $("#mapFilter").replaceChildren(...opts.map(([k, t]) => el("button", { class: "chipbtn", type: "button", "aria-pressed": String(k === mapSel), text: t, onclick: () => { mapSel = k; renderMapFilter(); drawBigMap(); } })));
}
function drawBigMap() {
  const { items, line } = mapItemsFor(mapSel);
  if (bigMap) bigMap.setItems(items, line);
  $("#mapCount").textContent = items.length + " 個";
  $("#mapList").replaceChildren(...(items.length ? items.map(it => el("li", {},
    el("span", { class: "pin-n pin-" + it.kind, text: it.label }),
    el("div", {}, el("b", { text: it.n }), el("small", { class: "note", style: "display:block", text: it.note || "" })),
    el("div", { class: "acts" }, el("button", { class: "x txt", type: "button", text: "定位", onclick: () => { if (bigMap && bigMap.ok) { bigMap.focus(it.id); $("#bigMap").scrollIntoView({ block: "nearest", behavior: "smooth" }); } } }),
      ext(gmapSearch(it.q || it.n), "Google", "x txt link")))) : [el("li", { class: "empty", text: "這裡還沒有地點" })]));
}
onShow.map = () => { if (!bigMap) { renderMapFilter(); bigMap = TripMap.create($("#bigMap")); } drawBigMap(); };
function addPins(list) {
  if (!list.length) { toast("沒有讀到任何地點"); return; }
  list.forEach(p => myPins.push({ id: uid(), n: p.n, ll: p.ll })); store.set("pins", myPins);
  mapSel = "mine"; renderMapFilter(); drawBigMap(); toast("已匯入 " + list.length + " 個地點");
}
$("#urlForm").addEventListener("submit", ev => { ev.preventDefault(); const u = new FormData(ev.target).get("u").trim(); const r = TripMap.parseGoogleUrl(u); if (!r) { toast("網址裡找不到座標。短網址請先打開再複製網址列"); return; } addPins([r]); ev.target.reset(); });
$("#impMap").addEventListener("change", async ev => {
  const f = ev.target.files[0]; if (!f) return;
  try { const t = await f.text(); addPins(t.trim().startsWith("<") ? TripMap.parseKml(t) : TripMap.parseGeoJson(t)); } catch { toast("讀不懂這個檔案，請用 KML 或 GeoJSON"); }
  ev.target.value = "";
});
$("#expKml").addEventListener("click", () => {
  const list = [...allPlaceItems().map(i => ({ n: i.n, ll: i.ll, note: i.note })), ...myPins];
  const a = el("a", { href: URL.createObjectURL(new Blob([TripMap.toKml(list)], { type: "application/vnd.google-earth.kml+xml" })), download: "港澳之旅地點.kml" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("#clearMine").addEventListener("click", () => { if (myPins.length && confirm("清除匯入的 " + myPins.length + " 個地點？")) { myPins = []; store.set("pins", myPins); drawBigMap(); } });

/* ---------- 記帳 ---------- */
let expenses = store.get("expenses", []);
const exDay = $("#exDay"), phDay = $("#phDay");
[exDay, phDay].forEach(s => { DAYS.forEach(d => s.append(el("option", { value: d.date, text: dayLabel(d.date) }))); s.append(el("option", { value: "", text: "其他" })); });
function renderMoney() {
  const total = expenses.reduce((a, e) => a + toTwd(e), 0);
  $("#sumAll").textContent = "TWD " + fmt(total);
  let net = 0;  // 正數：旅伴 A 多付
  expenses.forEach(e => { const t = toTwd(e); const paidPP = e.payer === "pp" ? t : e.payer === "half" ? t / 2 : 0; const owedPP = e.split === "both" ? t / 2 : e.split === "pp" ? t : 0; net += paidPP - owedPP; });
  $("#settle").textContent = !expenses.length ? "還沒有記帳" : Math.abs(net) < 1 ? "兩人剛好打平" : (net > 0 ? NAMES.py + " 要給 " + NAMES.pp : NAMES.pp + " 要給 " + NAMES.py) + " TWD " + fmt(Math.abs(net));
  $("#fxNote").textContent = `匯率：1 HKD ≈ ${FX.HKD.toFixed(3)}、1 MOP ≈ ${FX.MOP.toFixed(3)} 台幣（${FX.live ? "即時，" : "預設值，"}${FX.at}）`;
  const cats = {}; expenses.forEach(e => cats[e.category] = (cats[e.category] || 0) + toTwd(e));
  const max = Math.max(1, ...Object.values(cats));
  $("#cats").replaceChildren(...(Object.keys(cats).length ? Object.entries(cats).sort((a, b) => b[1] - a[1]).map(([k, v]) => el("div", { class: "cat" }, el("span", { text: k }), el("div", { class: "meter" }, el("i", { style: "width:" + (v / max * 100) + "%" })), el("span", { class: "num", text: fmt(v) })))
    : [el("div", { class: "empty", text: "記帳後會在這裡看到各類花費" })]));
  $("#exCount").textContent = expenses.length + " 筆";
  $("#ledger").replaceChildren(...expenses.slice().sort((a, b) => b.at - a.at).map(e => el("li", {},
    el("div", {}, el("b", { text: e.title }), el("small", { text: `${e.category}・${dayLabel(e.day)}・${e.payer === "half" ? "一人一半" : (NAMES[e.payer] || "某人") + " 付"}・${e.split === "both" ? "平分" : (NAMES[e.split] || "某人") + " 自己"}` })),
    el("span", { class: "num", text: e.currency + " " + e.amount.toLocaleString("en-US") }),
    el("button", { class: "x no-print", type: "button", "aria-label": "刪除 " + e.title, text: "×", onclick: () => { if (confirm("刪除「" + e.title + "」？")) { expenses = expenses.filter(x => x.id !== e.id); store.set("expenses", expenses); renderMoney(); } } }))));
}
$("#exForm").addEventListener("submit", ev => {
  ev.preventDefault(); const f = ev.target, v = Object.fromEntries(new FormData(f));
  const amount = parseFloat(v.amount); if (!(amount > 0)) return;
  expenses.push({ id: uid(), title: v.title.trim(), amount, currency: v.currency, payer: v.payer, split: v.split, category: v.category, day: v.day, at: Date.now() });
  store.set("expenses", expenses); f.reset(); renderMoney(); toast("已記下");
});
$("#expBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ app: "hkmo2", expenses, todos: todoDone, items: customItems, must: mustGo, pins: myPins, shop: shopDone }, null, 1)], { type: "application/json" });
  const a = el("a", { href: URL.createObjectURL(blob), download: "港澳之旅資料_" + new Date().toISOString().slice(0, 10) + ".json" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$("#impFile").addEventListener("change", async ev => {
  const f = ev.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text()); if (d.app !== "hkmo2") throw 0;
    const have = new Set(expenses.map(e => e.id)); expenses.push(...(d.expenses || []).filter(e => e && e.id && !have.has(e.id)));
    Object.assign(todoDone, Object.fromEntries(Object.entries(d.todos || {}).filter(([, v]) => v)));
    Object.assign(shopDone, Object.fromEntries(Object.entries(d.shop || {}).filter(([, v]) => v)));
    for (const [k, arr] of Object.entries(d.items || {})) { const ids = new Set((customItems[k] || []).map(x => x.id)); (customItems[k] ||= []).push(...arr.filter(x => !ids.has(x.id))); }
    const pinIds = new Set(myPins.map(x => x.id)); myPins.push(...(d.pins || []).filter(x => x && x.id && !pinIds.has(x.id)));
    Object.assign(mustGo, d.must || {});
    store.set("expenses", expenses); store.set("todos", todoDone); store.set("items", customItems); store.set("must", mustGo); store.set("pins", myPins); store.set("shop", shopDone);
    renderMoney(); renderTodos(); renderDays(); toast("已合併匯入");
  } catch { toast("這不是港澳之旅的備份檔"); }
  ev.target.value = "";
});

/* ---------- 照片（IndexedDB，縮圖後存本機） ---------- */
const DB = { open: () => new Promise((res, rej) => { const r = indexedDB.open("hkmo2", 1); r.onupgradeneeded = () => r.result.createObjectStore("photos", { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }) };
async function dbAll() { const db = await DB.open(); return new Promise((res, rej) => { const q = db.transaction("photos").objectStore("photos").getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function dbPut(o) { const db = await DB.open(); return new Promise((res, rej) => { const t = db.transaction("photos", "readwrite"); t.objectStore("photos").put(o); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function dbDel(id) { const db = await DB.open(); return new Promise((res, rej) => { const t = db.transaction("photos", "readwrite"); t.objectStore("photos").delete(id); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function shrink(file) {
  const bmp = await createImageBitmap(file); const s = Math.min(1, 1280 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, "image/jpeg", 0.82));
}
let urls = [];
async function renderPhotos() {
  urls.forEach(URL.revokeObjectURL); urls = [];
  let all = []; try { all = (await dbAll()).sort((a, b) => b.at - a.at); } catch { $("#phEmpty").textContent = "這個瀏覽器不能存照片（可能是無痕模式）"; return; }
  $("#phEmpty").hidden = all.length > 0;
  $("#photos").replaceChildren(...all.map(p => { const u = URL.createObjectURL(p.blob); urls.push(u); return el("figure", { class: "photo", style: "margin:0" }, el("img", { src: u, alt: "旅途照片 " + dayLabel(p.day), loading: "lazy" }),
    el("div", { class: "cap" }, el("span", { text: dayLabel(p.day) }), el("button", { class: "x", type: "button", "aria-label": "刪除這張照片", text: "×", onclick: async () => { if (confirm("刪除這張照片？")) { await dbDel(p.id); renderPhotos(); } } }))); }));
}
$("#phFile").addEventListener("change", async ev => {
  const files = [...ev.target.files]; let n = 0;
  for (const f of files) { try { await dbPut({ id: uid(), day: phDay.value, at: Date.now() + n++, blob: await shrink(f) }); } catch { toast("有一張照片加不進去"); } }
  ev.target.value = ""; renderPhotos(); if (n) toast("加入 " + n + " 張");
});

/* ---------- 啟動 ---------- */
renderDays(); renderMoney(); renderPhotos();
show(location.hash.slice(1), { keepScroll: true });
window.addEventListener("hashchange", () => show(location.hash.slice(1)));
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js").catch(() => {});
applyTrip();

/* ---------- 期限匯出成行事曆 .ics ---------- */
function icsUtc(y, mo, d, h, mi) { const t = new Date(Date.UTC(y, mo - 1, d, h - 8, mi)); const z = n => String(n).padStart(2, "0"); return t.getUTCFullYear() + z(t.getUTCMonth() + 1) + z(t.getUTCDate()) + "T" + z(t.getUTCHours()) + z(t.getUTCMinutes()) + "00Z"; }
const ICS_EVENTS = [
  [2026, 12, 3, 20, 0, "買票：KKday 水舞間＋船票套票、迪士尼門票並預約 1/15 入園", "細節看網站「買票」頁"],
  [2026, 12, 15, 9, 0, "辦香港預辦入境登記（兩人各一份，列印簽名）", "官方入口 https://www.gov.hk/tc/apps/immdes2taiwanparreg.htm"],
  [2027, 1, 7, 9, 0, "確認 HB703 班機狀態（出發前 7 天）", "1/14 11:35 桃園 T1"],
  [2027, 1, 8, 20, 0, "買旅平險加不便險、港澳 eSIM，換港幣與澳門幣", "保險先看班機取消有沒有保"],
  [2027, 1, 10, 9, 0, "量行李尺寸與重量，打電話預約金光飛航託運", "+852 2859 1640，最晚 1/16 16:00"],
  [2027, 1, 13, 18, 0, "再確認 HB703，通知單與預辦通知書印出來", ""],
  [2027, 1, 15, 8, 0, "出發去迪士尼前先打電話預約 1/17 的船上行李託運（週六客服是否上班沒查到）", "+852 2859 1640"],
  [2027, 1, 16, 12, 0, "今天 16:00 前一定要預約 1/17 的船上行李託運", "+852 2859 1640"]
];
function makeIcs() {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//hkmo-trip//TW", "CALSCALE:GREGORIAN"];
  ICS_EVENTS.forEach(([y, m, d, h, mi, t, n], i) => {
    L.push("BEGIN:VEVENT", "UID:hkmo-" + i + "@local", "DTSTAMP:" + icsUtc(2026, 11, 28, 12, 0), "DTSTART:" + icsUtc(y, m, d, h, mi), "DTEND:" + icsUtc(y, m, d, h, mi + 30),
      "SUMMARY:" + t, n ? "DESCRIPTION:" + n : "DESCRIPTION:港澳行程", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + t, "TRIGGER:-PT15M", "END:VALARM", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + t, "TRIGGER:-P1D", "END:VALARM", "END:VEVENT");
  });
  L.push("END:VCALENDAR"); return L.join("\r\n");
}
const icsBtn = $("#icsBtn");
if (icsBtn) icsBtn.addEventListener("click", () => {
  const blob = new Blob([makeIcs()], { type: "text/calendar" }), a = el("a", { href: URL.createObjectURL(blob), download: "港澳行程提醒.ics" });
  document.body.append(a); a.click(); a.remove(); toast("已下載，請用手機開啟加入行事曆");
});
renderNext();
