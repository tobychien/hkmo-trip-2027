/* 港澳日報：兩人同步後端（Google Apps Script，免費）。
   部署：script.google.com → 新增專案 → 貼上這份程式 → 把 PASSWORD 改成你們的密碼（建議 16 字以上）→
   「部署」→「新增部署作業」→ 類型選「網頁應用程式」→ 執行身分「我」、存取權「所有人」→ 部署 → 複製「網頁應用程式網址」。
   更新程式後：「部署」→「管理部署作業」→ 鉛筆 → 版本選「新版本」→ 部署（網址不變）。
   資料存在你雲端硬碟自動建立的「港澳日報同步資料」試算表（每一項一列，可以直接打開看記帳）。
   沒有密碼的人讀不到也寫不到。 */
const PASSWORD = "請改成你們的密碼";
const KEYS = ["todos", "items", "must", "pins", "expenses", "swaps", "shop", "trip"];
const MAX_CELL = 45000;   // 試算表單格上限 50000 字元，留餘裕

function sheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty("SID"), ss;
  if (id) { ss = SpreadsheetApp.openById(id); }
  else {
    ss = SpreadsheetApp.create("港澳日報同步資料");
    props.setProperty("SID", ss.getId());
    const sh = ss.getSheets()[0]; sh.setName("kv"); sh.appendRow(["key", "value", "ts"]);
  }
  return ss.getSheetByName("kv");
}
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return ContentService.createTextOutput("港澳日報同步服務正常"); }

/* 值存成「j:」開頭的字串，避免試算表把 false、數字自動轉型而弄丟 */
function enc_(v) { return "j:" + JSON.stringify(v); }
function dec_(c) {
  const s = String(c); if (s === "") return null;
  return JSON.parse(s.indexOf("j:") === 0 ? s.slice(2) : s);
}

/* 合併：有 id 的列表取聯集（同 id 以新傳來的為準）；物件逐項合併；其他以新傳來的為準 */
function merge_(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) {
    const idx = {}, out = [], seen = {};
    a.concat(b).forEach(function (x) {
      if (x && typeof x === "object" && x.id !== undefined) { if (idx[x.id] === undefined) { idx[x.id] = out.length; out.push(x); } else out[idx[x.id]] = x; }
      else { const s = JSON.stringify(x); if (!seen[s]) { seen[s] = 1; out.push(x); } }
    });
    return out;
  }
  if (a && b && typeof a === "object" && typeof b === "object" && !Array.isArray(a) && !Array.isArray(b)) {
    const o = {}; Object.keys(a).forEach(function (k) { o[k] = a[k]; });
    Object.keys(b).forEach(function (k) { o[k] = (k in a) ? merge_(a[k], b[k]) : b[k]; });
    return o;
  }
  return b;
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, error: "格式錯誤" }); }
  if (body.pw !== PASSWORD) return out_({ ok: false, error: "密碼錯誤" });     // 先驗密碼，再拿鎖
  const lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (err) { return out_({ ok: false, error: "伺服器忙碌，請稍後再試" }); }
  try {
    const sh = sheet_(), rows = sh.getDataRange().getValues(), map = {}, warn = [];
    rows.slice(1).forEach(function (r, i) {
      if (!r[0]) return;
      try { map[r[0]] = { row: i + 2, v: dec_(r[1]), ts: Number(r[2]) || 0 }; }
      catch (err) { map[r[0]] = { row: i + 2, v: null, ts: Number(r[2]) || 0 }; }   // 壞掉的一列不影響其他列
    });
    const push = body.push || {};
    Object.keys(push).forEach(function (k) {
      if (KEYS.indexOf(k) < 0) return;
      const inc = push[k]; if (!inc || inc.v === null || inc.v === undefined) return;
      const cur = map[k];
      let val = inc.v;
      if (cur && cur.v !== null && cur.ts !== inc.base) val = merge_(cur.v, inc.v);   // 別人在你上次同步後也改過 → 合併
      if (cur && JSON.stringify(val) === JSON.stringify(cur.v)) return;               // 沒有實際變動
      const cell = enc_(val);
      if (cell.length > MAX_CELL) { warn.push(k + " 的資料太大，沒有存"); return; }
      const ts = Math.max(Date.now(), cur ? cur.ts + 1 : 0);
      if (cur) { sh.getRange(cur.row, 1, 1, 3).setValues([[k, cell, ts]]); map[k] = { row: cur.row, v: val, ts: ts }; }
      else { sh.appendRow([k, cell, ts]); map[k] = { row: sh.getLastRow(), v: val, ts: ts }; }
    });
    const data = {}; Object.keys(map).forEach(function (k) { data[k] = { v: map[k].v, ts: map[k].ts }; });
    return out_({ ok: true, data: data, warn: warn });
  } catch (err) { return out_({ ok: false, error: String(err) }); }
  finally { lock.releaseLock(); }
}
