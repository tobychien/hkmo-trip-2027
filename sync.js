"use strict";
/* 兩人同步（選用）：把記帳、勾選、換選擇、自己加的行程等存到你們共用的 Google 試算表（Apps Script 後端，免費）。
   沒設定網址就完全不動作；照片不同步。後端程式在 sync-server/Code.gs。
   做法：改了某一項就標記為「待上傳」→ 約 1.5 秒後上傳；每 20 秒與回到頁面時拉一次。
   同一項兩邊都改過時，由後端合併（有 id 的列表取聯集、物件逐項合併，同一項以後存的為準）。
   安全措施：上傳途中又改了同一項 → 保留你的修改、下一輪再合併；要重新載入畫面時若你正在輸入，先等你輸入完；
   收到的資料先檢查格式再寫入；「中斷」會記住，完整版的預設設定不會自動重連。 */
const SYNC = (() => {
  const KEYS = ["todos", "items", "must", "pins", "expenses", "swaps", "shop"];
  const L = k => "hkmo2:" + k;
  const jget = (k, d) => { try { const v = localStorage.getItem(L(k)); return v === null ? d : JSON.parse(v); } catch { return d; } };
  const jset = (k, v) => { try { localStorage.setItem(L(k), JSON.stringify(v)); return true; } catch { return false; } };
  const URL_OK = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  // 收到的資料先過一遍：型別對才寫入，避免壞資料讓畫面當掉
  const valid = (k, v) => {
    if (k === "expenses") return Array.isArray(v) && v.every(x => isObj(x));
    if (k === "pins") return Array.isArray(v) && v.every(x => isObj(x));
    if (k === "items") return isObj(v) && Object.values(v).every(a => Array.isArray(a) && a.every(x => isObj(x)));
    if (k === "trip") return v === null || typeof v === "boolean" || typeof v === "string" || isObj(v);
    return isObj(v);
  };
  let cfg = jget("_sync", null), base = jget("_base", {}), dirtyKeys = new Set(jget("_dirty", [])), timer = null, busy = false;
  const pending = {};   // 已收到、但因你正在輸入而還沒寫入的遠端資料
  const stateEl = () => document.getElementById("syncState");
  function setStatus(s) { const e = stateEl(); if (e) e.textContent = s; paint(s); }
  // 頁首的小燈：綠＝已同步、黃＝同步中、橘＝離線暫存或有問題、灰＝沒連同步只存本機
  function paint(s) {
    const d = document.getElementById("syncDot"), t = document.getElementById("syncDotTxt"); if (!d || !t) return;
    let k = "idle", txt = enabled() ? "已連線" : "只存本機";
    if (/^已同步/.test(s)) { k = "ok"; txt = s; }
    else if (/同步中/.test(s)) { k = "busy"; txt = "同步中"; }
    else if (/沒有網路|連不上/.test(s)) { k = "off"; txt = dirtyKeys.size ? "離線・有資料待上傳" : "離線・已存手機"; }
    else if (/失敗|不足|沒存/.test(s)) { k = "warn"; txt = "同步有問題"; }
    d.dataset.s = k; t.textContent = txt; d.title = s + "（點一下看同步設定）";
  }
  const saveDirty = () => jset("_dirty", [...dirtyKeys]);

  // 邀請連結：#join=<base64 JSON>。只接受 Google Apps Script 網址，且要你按確定才會連線
  (function join() {
    const m = /^#join=(.+)$/.exec(location.hash); if (!m) return;
    history.replaceState(null, "", location.pathname + "#money");
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      if (!o.u || !o.p || !URL_OK.test(o.u)) { alert("這個邀請連結的同步網址不符合格式，已忽略。"); return; }
      if (!confirm("要連到旅伴分享的同步服務嗎？連上後，你的記帳與行程調整會和對方共用。")) return;
      cfg = { url: o.u, pw: o.p }; jset("_sync", cfg); try { localStorage.removeItem(L("_syncOff")); } catch { /* 略過 */ }
      base = {}; jset("_base", base); KEYS.forEach(k => dirtyKeys.add(k)); saveDirty();
    } catch { /* 連結壞掉就略過 */ }
  })();

  // 完整版資料夾內附的預設設定：第一次開啟自動連線；你按過「中斷」就不再自動連
  if (!cfg && typeof SYNC_DEFAULT !== "undefined" && SYNC_DEFAULT.url && SYNC_DEFAULT.pw && localStorage.getItem(L("_syncOff")) !== "1") {
    cfg = { url: SYNC_DEFAULT.url, pw: SYNC_DEFAULT.pw }; jset("_sync", cfg); KEYS.forEach(k => dirtyKeys.add(k)); saveDirty();
  }
  const enabled = () => !!(cfg && cfg.url && cfg.pw);

  async function call(payload) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000);
    try {
      const r = await fetch(cfg.url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ pw: cfg.pw, ...payload }), redirect: "follow", signal: ac.signal });
      return await r.json();
    } finally { clearTimeout(t); }
  }
  function dirty(k) { if (!enabled() || !KEYS.includes(k)) return; dirtyKeys.add(k); saveDirty(); clearTimeout(timer); timer = setTimeout(sync, 1500); }

  const typing = () => { const a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
  // 把收到的遠端資料寫進本機：該項本機又有新修改就先不寫（留給下一輪合併）
  function applyPending() {
    let applied = false;
    Object.keys(pending).forEach(k => {
      const o = pending[k]; delete pending[k];
      if (dirtyKeys.has(k)) return;
      if (JSON.stringify(jget(k, null)) !== JSON.stringify(o.v) && !jset(k, o.v)) { setStatus("本機儲存空間不足，無法套用同步資料"); return; }
      base[k] = o.ts; applied = true;
    });
    jset("_base", base);
    if (applied) location.reload();
    else if (dirtyKeys.size) { clearTimeout(timer); timer = setTimeout(sync, 1500); }
  }
  document.addEventListener("focusout", () => { if (Object.keys(pending).length) setTimeout(() => { if (!typing()) applyPending(); }, 300); });

  async function sync() {
    if (!enabled() || busy) return;
    if (!navigator.onLine) { setStatus("沒有網路，已存在本機，連線後會自動同步"); return; }
    busy = true; setStatus("同步中…");
    const sent = [...dirtyKeys], push = {}, snap = {};
    sent.forEach(k => { const v = jget(k, null); snap[k] = JSON.stringify(v); push[k] = { v, base: base[k] || 0 }; });
    try {
      const res = await call({ action: "sync", push });
      if (!res || !res.ok) { setStatus(res && res.error ? "失敗：" + res.error : "失敗：後端沒有回應"); busy = false; return; }
      let toApply = false;
      Object.entries(res.data || {}).forEach(([k, o]) => {
        if (!KEYS.includes(k)) return;
        const changedMeanwhile = sent.includes(k) && JSON.stringify(jget(k, null)) !== snap[k];   // 上傳途中又改了
        if (changedMeanwhile) return;                          // 保留你的新修改，base 不動，下一輪由後端合併
        if (base[k] === o.ts) { sent.includes(k) && dirtyKeys.delete(k); return; }
        if (!valid(k, o.v)) return;                            // 格式不對的遠端資料不採用
        if (JSON.stringify(jget(k, null)) === JSON.stringify(o.v)) { base[k] = o.ts; sent.includes(k) && dirtyKeys.delete(k); return; }
        pending[k] = o; toApply = true; sent.includes(k) && dirtyKeys.delete(k);
      });
      sent.forEach(k => { if (JSON.stringify(jget(k, null)) === snap[k] && !pending[k]) dirtyKeys.delete(k); });
      jset("_base", base); saveDirty();
      if (res.warn && res.warn.length) { setStatus("部分資料沒存：" + res.warn[0]); } else {
      const t = new Date(); setStatus("已同步 " + String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0")); }
      if (toApply && !typing()) applyPending();
    } catch { setStatus("連不上同步網址，已存在本機，稍後會再試"); }
    busy = false;
    if (dirtyKeys.size) { clearTimeout(timer); timer = setTimeout(sync, 3000); }
  }

  setInterval(() => { if (!document.hidden) sync(); }, 20000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sync(); });
  window.addEventListener("online", sync);
  window.addEventListener("offline", () => { if (enabled()) setStatus("沒有網路，已存在本機，連線後會自動同步"); });

  function connect(url, pw) {
    if (!URL_OK.test(url.trim())) { alert("同步網址格式不對。應該長這樣：https://script.google.com/macros/s/…/exec"); return Promise.resolve(); }
    cfg = { url: url.trim(), pw }; jset("_sync", cfg); try { localStorage.removeItem(L("_syncOff")); } catch { /* 略過 */ }
    base = {}; jset("_base", base); KEYS.forEach(k => dirtyKeys.add(k)); saveDirty(); return sync();
  }
  function disconnect() { cfg = null; try { localStorage.removeItem(L("_sync")); localStorage.setItem(L("_syncOff"), "1"); } catch { /* 略過 */ } setStatus("未連線"); }
  function invite() { return location.origin + location.pathname + "#join=" + encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({ u: cfg.url, p: cfg.pw }))))); }

  document.addEventListener("DOMContentLoaded", () => {
    const f = document.getElementById("syncForm"); if (!f) return;
    if (cfg) { f.elements.url.value = cfg.url; f.elements.pw.value = cfg.pw; }
    setStatus(enabled() ? "已連線" : "未連線");
    f.addEventListener("submit", async ev => { ev.preventDefault(); if (!f.elements.url.value.trim() || !f.elements.pw.value) return; await connect(f.elements.url.value, f.elements.pw.value); });
    document.getElementById("syncOff").addEventListener("click", disconnect);
    document.getElementById("syncInvite").addEventListener("click", async () => {
      if (!enabled()) { alert("請先連線"); return; }
      if (location.protocol === "file:") { alert("現在是用檔案開啟，沒有邀請連結可用。請把「同步網址」和「共用密碼」直接傳給旅伴，讓他在自己的畫面貼上。"); return; }
      try { await navigator.clipboard.writeText(invite()); alert("邀請連結已複製。傳給旅伴，他點開並按確定就會連線（連結內含密碼，別公開貼出）。"); } catch { prompt("複製這串連結傳給旅伴（內含密碼，別公開貼出）：", invite()); }
    });
    if (enabled()) sync();
  });
  return { dirty, sync, enabled };
})();
