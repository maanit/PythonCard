// ⚠ נוצר אוטומטית מ-dev/engine/js/notes.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:e4f5fa482681
// ===== מצב הערות (למורה) =====
// הפעלה:  מוסיפים לכתובת ?notes=1   (למשל topics/coordinates/index.html?notes=1)
//          או לוחצים Ctrl+Alt+N
// כיבוי:   הכפתור "יציאה" בסרגל ההערות, או ?notes=0
// במצב הערות:
//   - כל השלבים והתוכן מוצגים בלי לענות על השאלות (ההתקדמות לא נשמרת)
//   - ליד כל חלק בשיעור מופיע כפתור 📝 לכתיבת הערה
//   - "העתקת כל ההערות" מעתיקה רשימה מסודרת עם המיקום של כל הערה, להדבקה בצ'אט
// ההערות נשמרות בדפדפן עד שמוחקים אותן.

const Notes = (() => {
  const MODE_KEY = "pycard-notes-mode", DATA_KEY = "pycard-notes";
  const ROOT = document.currentScript.src.replace(/js\/notes\.js.*$/, "");
  const param = new URLSearchParams(location.search).get("notes");
  try {
    if (param === "1") localStorage.setItem(MODE_KEY, "1");
    if (param === "0") localStorage.removeItem(MODE_KEY);
  } catch {}
  let enabled = false;
  try { enabled = localStorage.getItem(MODE_KEY) === "1"; } catch {}

  const load = () => { try { return JSON.parse(localStorage.getItem(DATA_KEY)) || []; } catch { return []; } };
  const save = list => { try { localStorage.setItem(DATA_KEY, JSON.stringify(list)); } catch {} };
  const keyOf = m => [m.page, m.ref].join("|");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  let page = document.title;
  const buttons = new Map();   // key → כפתור, כדי לעדכן סימון של "יש הערה"

  // ----- סרגל ההערות -----
  function toolbar() {
    const bar = document.createElement("div");
    bar.className = "notes-bar";
    bar.innerHTML = `
      <span class="nb-title">📝 מצב הערות</span>
      <span class="nb-count"></span>
      <button type="button" data-a="general">הערה כללית</button>
      <button type="button" data-a="copy" class="primary">העתקת כל ההערות</button>
      <button type="button" data-a="list">רשימה</button>
      <a class="nb-link" href="${ROOT}admin.html">ניהול האתר</a>
      <button type="button" data-a="exit">יציאה</button>`;
    document.body.appendChild(bar);
    document.body.classList.add("notes-on");
    bar.addEventListener("click", e => {
      const a = e.target.dataset.a;
      if (a === "general") edit({ page, ref: "כללי", where: "הערה כללית על הדף" });
      if (a === "copy") copyAll();
      if (a === "list") showList();
      if (a === "exit") { try { localStorage.removeItem(MODE_KEY); } catch {} location.href = location.href.replace(/[?&]notes=1/, ""); }
    });
    refresh();
  }

  function refresh() {
    const list = load();
    const c = document.querySelector(".nb-count");
    if (c) c.textContent = list.length ? `${list.length} הערות` : "אין הערות";
    const has = new Set(list.map(keyOf));
    buttons.forEach((btn, k) => btn.classList.toggle("has-note", has.has(k)));
  }

  // ----- חלון כתיבה -----
  function modal(html) {
    const wrap = document.createElement("div");
    wrap.className = "notes-modal";
    wrap.innerHTML = `<div class="nm-box">${html}</div>`;
    document.body.appendChild(wrap);
    wrap.addEventListener("click", e => { if (e.target === wrap) wrap.remove(); });
    return wrap;
  }

  function edit(meta) {
    const list = load();
    const k = keyOf(meta);
    const existing = list.find(n => keyOf(n) === k);
    const w = modal(`
      <div class="nm-where">${esc(meta.where)}</div>
      ${meta.snippet ? `<div class="nm-snippet">«${esc(meta.snippet)}»</div>` : ""}
      <textarea rows="4" placeholder="מה לשנות כאן?">${existing ? esc(existing.text) : ""}</textarea>
      <div class="nm-actions">
        <button type="button" class="btn small" data-a="save">שמירה</button>
        ${existing ? `<button type="button" class="btn ghost small" data-a="del">מחיקת ההערה</button>` : ""}
        <button type="button" class="btn ghost small" data-a="cancel">ביטול</button>
      </div>`);
    const ta = w.querySelector("textarea");
    ta.focus();
    w.querySelector(".nm-actions").addEventListener("click", e => {
      const a = e.target.dataset.a;
      if (!a) return;
      let l = load().filter(n => keyOf(n) !== k);
      if (a === "save" && ta.value.trim()) l.push({ ...meta, text: ta.value.trim(), time: Date.now() });
      if (a !== "cancel") { save(l); refresh(); }
      w.remove();
    });
  }

  // ----- רשימה והעתקה -----
  function asText() {
    const list = load().sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.time - b.time);
    if (!list.length) return "";
    const byPage = {};
    list.forEach(n => (byPage[n.page] = byPage[n.page] || []).push(n));
    return Object.entries(byPage).map(([p, ns]) =>
      `הערות על: ${p}\n` + ns.map((n, i) =>
        `${i + 1}. ${n.where}${n.snippet ? ` «${n.snippet}»` : ""} [${n.ref}]\n   ${n.text.replace(/\n/g, "\n   ")}`).join("\n")
    ).join("\n\n");
  }

  async function copyAll() {
    const text = asText();
    if (!text) { modal(`<p>עוד אין הערות.</p><div class="nm-actions"><button class="btn small" onclick="this.closest('.notes-modal').remove()">סגירה</button></div>`); return; }
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {}
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand("copy"); } catch {}
      ta.remove();
    }
    const w = modal(`
      <p>${ok ? "✓ ההערות הועתקו. הדביקו אותן בצ'אט (Ctrl+V)." : "לא הצלחתי להעתיק אוטומטית. סמנו את הטקסט והעתיקו אותו:"}</p>
      <textarea rows="10" readonly>${esc(text)}</textarea>
      <div class="nm-actions">
        <button type="button" class="btn small" data-a="close">סגירה</button>
        <button type="button" class="btn ghost small" data-a="clear">מחיקת כל ההערות</button>
      </div>`);
    w.querySelector(".nm-actions").addEventListener("click", e => {
      if (e.target.dataset.a === "clear") { save([]); refresh(); }
      if (e.target.dataset.a) w.remove();
    });
  }

  function showList() {
    const text = asText();
    const w = modal(`<p><b>כל ההערות</b></p>
      <textarea rows="12" readonly>${esc(text || "עוד אין הערות.")}</textarea>
      <div class="nm-actions"><button type="button" class="btn small">סגירה</button></div>`);
    w.querySelector(".nm-actions button").addEventListener("click", () => w.remove());
  }

  // ----- כפתור 📝 ליד חלק בדף -----
  // meta: { ref: מזהה קצר למציאה בקוד, where: תיאור המיקום בעברית, snippet: תחילת הטקסט, order }
  function attach(el, meta) {
    if (!enabled || !el) return;
    meta = { page, ...meta };
    if (!meta.snippet) meta.snippet = (el.innerText || "").replace(/\s+/g, " ").trim().slice(0, 50);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "note-btn";
    btn.title = "הוספת הערה";
    btn.textContent = "📝";
    btn.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); edit(meta); });
    el.classList.add("notable");
    el.appendChild(btn);
    buttons.set(keyOf(meta), btn);
    refresh();
  }

  document.addEventListener("keydown", e => {
    if (e.ctrlKey && e.altKey && (e.key === "n" || e.key === "N" || e.code === "KeyN")) {
      try { enabled ? localStorage.removeItem(MODE_KEY) : localStorage.setItem(MODE_KEY, "1"); } catch {}
      location.reload();
    }
  });

  return {
    get enabled() { return enabled; },
    init(pageName) { page = pageName || page; if (enabled) toolbar(); },
    attach
  };
})();
