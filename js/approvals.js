// ⚠ נוצר אוטומטית מ-dev/engine/js/approvals.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:258a9bf0df66
// ===== סימוני "אישרתי" (רק במצב ניהול) =====
// נטען רק במצב ניהול, דרך Site.approve ב-js/site.js. תלמידים לא טוענים את הקובץ הזה.
// מצב ניהול נדלק כשנכנסים לדף הניהול (admin.html) או עם ?admin=1, ונכבה עם ?admin=0 או בכפתור "יציאה".
//
// ליד כל דף, יישום, עמוד ביישום ודף עבודה מופיע כפתור:
//   ○ לאישור   →   ✓ אישרתי   →   (לחיצה נוספת מבטלת)
// עם האישור נשמרת "טביעה" של התוכן. אם התוכן משתנה אחר כך, הכפתור מראה ⚠ השתנה מאז האישור.
//
// האישורים נשמרים בקובץ approvals.json בתיקייה הראשית (כדי שלא ילכו לאיבוד, ושיהיה אפשר לראות אותם ב-Git).
// קובץ JSON ולא JS: כרום חוסם שמירה מדף אינטרנט לקובץ .js ("Aborted due to security policy").
// עד השמירה לקובץ הם נשמרים בדפדפן (localStorage), והסרגל העליון מראה כמה שינויים עוד לא נשמרו.

const Approvals = (() => {
  const LOCAL = "pycard-approvals-local";
  const root = Site.root;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const load = file => new Promise(resolve => {
    const s = document.createElement("script");
    s.src = root + file; s.onload = resolve; s.onerror = resolve;
    document.head.appendChild(s);
  });

  // ----- טביעה של תוכן: מחרוזת קצרה שמשתנה כשהתוכן משתנה -----
  const stable = o => JSON.stringify(o, (k, v) => typeof v === "function" ? String(v) : v);
  function hash(o) {
    const s = typeof o === "string" ? o : stable(o);
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(36);
  }
  let ds = null;
  const lessonOf = async id => {
    if (typeof DataSource === "undefined") await (ds = ds || load("js/data-source.js"));
    try { return await DataSource.getLesson(id); } catch { return null; }
  };
  // יישום: הפרטים שלו ב-topics.js וכל העמודים שלו
  async function topicHash(id) {
    const t = TOPICS.find(x => x.id === id), lesson = await lessonOf(id);
    return hash({ t, steps: lesson ? lesson.steps.map(hash) : [] });
  }

  // ----- נתונים: הקובץ approvals.js, ומעליו השינויים שעוד לא נשמרו -----
  const readLocal = () => { try { return JSON.parse(localStorage.getItem(LOCAL)) || {}; } catch { return {}; } };
  const writeLocal = l => { try { localStorage.setItem(LOCAL, JSON.stringify(l)); } catch {} };
  const fileData = () => (typeof APPROVALS === "object" && APPROVALS) || {};
  function all() {
    const out = { ...fileData() };
    for (const [k, v] of Object.entries(readLocal())) { if (v) out[k] = v; else delete out[k]; }
    return out;
  }
  const pending = () => Object.entries(readLocal()).filter(([k, v]) => stable(v || null) !== stable(fileData()[k] || null)).length;
  function set(key, entry) {
    const l = readLocal(); l[key] = entry; writeLocal(l);
    refresh();
  }
  const today = () => new Date().toISOString().slice(0, 10);
  function stateOf(key, h) {
    const e = all()[key];
    if (!e) return "none";
    return h && e.h && e.h !== h ? "changed" : "ok";
  }

  // ----- כפתור ליד פריט -----
  // meta: { key, hash (מחרוזת, או פונקציה שמחזירה מחרוזת או Promise), label, place: "after" | "append" | "prepend" }
  const buttons = new Set();
  const LABEL = { none: "○ לאישור", ok: "✓ אישרתי", changed: "⚠ השתנה מאז האישור" };
  function paint(b) {
    const st = stateOf(b._key, b._hash), e = all()[b._key];
    b.className = "ap-btn ap-" + st;
    b.textContent = LABEL[st];
    b.title = (b._label ? b._label + ": " : "") +
      (st === "none" ? "לחצו לסימון שאישרתם" : st === "ok" ? `אושר ב-${e.at}. לחיצה מבטלת את האישור` : `אושר ב-${e.at}, והתוכן השתנה מאז. לחיצה מאשרת מחדש`);
    b.setAttribute("aria-pressed", st === "ok");
  }
  async function attach(el, meta) {
    if (!el) return null;
    const b = document.createElement("button");
    b.type = "button"; b._key = meta.key; b._label = meta.label || "";
    b.className = "ap-btn ap-none"; b.textContent = "…";
    const place = meta.place || "after";
    if (place === "append") el.appendChild(b); else if (place === "prepend") el.prepend(b); else el.after(b);
    b._hash = typeof meta.hash === "function" ? await meta.hash() : meta.hash || "";
    buttons.add(b); paint(b);
    b.addEventListener("click", e => {
      e.preventDefault(); e.stopPropagation();       // גם כשהכפתור בתוך כרטיס שהוא קישור
      const st = stateOf(b._key, b._hash);
      set(b._key, st === "ok" ? null : { at: today(), h: b._hash, ...(b._label ? { name: b._label } : {}) });
    });
    return b;
  }

  // ----- הסרגל העליון -----
  function bar() {
    if (document.querySelector(".admin-bar")) return;
    const el = document.createElement("div");
    el.className = "admin-bar";
    el.innerHTML = `<b>🛡 מצב ניהול</b><span class="ab-count"></span>
      <button type="button" data-a="save" title="שמירת האישורים בקובץ approvals.json">💾 שמירה</button>
      <a href="${root}admin.html#approvals">כל האישורים</a>
      <a href="${root}admin.html${window.TOPIC_ID ? "?single=" + encodeURIComponent(window.TOPIC_ID) : ""}#google-sites" title="קובץ להטמעה בגוגל סייט">📋 לגוגל סייט</a>
      <button type="button" data-a="exit" title="יציאה ממצב ניהול">יציאה</button>`;
    document.body.prepend(el);
    el.addEventListener("click", async e => {
      const a = e.target.dataset.a;
      if (a === "save") saveFile();
      if (a === "exit") {
        if (pending() && !confirm("יש אישורים שלא נשמרו בקובץ. הם יישארו בדפדפן הזה. לצאת?")) return;
        try { localStorage.removeItem("pycard-admin"); } catch {}
        location.href = location.href.replace(/[?&]admin=1/, "");
      }
    });
    refresh();
  }
  function status(msg) {
    const c = document.querySelector(".ab-count");
    if (!c) return;
    if (msg) { c.innerHTML = msg; return; }
    const n = pending();
    c.textContent = n ? `${n} לא שמורים בקובץ` : "כל האישורים שמורים";
    c.classList.toggle("warn", n > 0);
  }
  function refresh() {
    buttons.forEach(b => b.isConnected ? paint(b) : buttons.delete(b));
    status();
    document.dispatchEvent(new CustomEvent("approvals-change"));
  }

  // approvals.json: שורה לכל פריט (כדי שב-Git יראו מה השתנה).
  // לכל פריט: at — תאריך האישור, h — טביעה של התוכן ברגע האישור, name — שם הפריט.
  // מפתחות: page:<דף באתר>, topic:<יישום>, step:<יישום>/<עמוד>, sheet:<דף עבודה>, path:<מסלול>, map, about, review
  function fileText() {
    const data = all();
    const lines = Object.keys(data).sort().map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(data[k])}`);
    return lines.length ? `{\n${lines.join(",\n")}\n}\n` : "{}\n";
  }
  async function saveFile() {
    if (typeof FileSave === "undefined") await load("js/file-save.js");
    const text = fileText();
    if (await FileSave.save("approvals.json", text, status)) {
      window.APPROVALS = all();
      writeLocal({});
      refresh();
      status("✓ נשמר ב-approvals.json");
    }
  }

  // בקובץ להטמעה (single-file.js) APPROVALS כבר מוגדר, ואין ממה לקרוא
  const readFile = () => typeof APPROVALS === "object" ? Promise.resolve() :
    fetch(root + "approvals.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null)
      .then(d => { if (d) window.APPROVALS = d; }).catch(() => {});
  const ready = readFile().then(() => {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bar); else bar();
  });

  return { ready, attach, hash, topicHash, lessonOf, stateOf, all, set, pending, today, saveFile };
})();
