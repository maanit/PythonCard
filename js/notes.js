// ⚠ נוצר אוטומטית מ-dev/engine/js/notes.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:528b7ee36d75
// ===== מצב הערות (למורה) =====
// הפעלה:  מוסיפים לכתובת ?notes=1   (למשל topics/coordinates/index.html?notes=1)
//          או לוחצים Ctrl+Alt+N
// כיבוי:   הכפתור "יציאה" בסרגל ההערות, או ?notes=0
// במצב הערות:
//   - כל השלבים והתוכן מוצגים בלי לענות על השאלות (ההתקדמות לא נשמרת)
//   - ליד כל חלק בשיעור מופיע כפתור 📝 לכתיבת הערה
//   - ליד כותרות, טקסטים ושאלות מופיע גם כפתור ✏️ לעריכת הנוסח במקום. השינוי נראה מיד, רק במצב הערות
//   - "העתקת כל ההערות" מעתיקה רשימה מסודרת עם המיקום של כל הערה, ואת העריכות (היה / עכשיו), להדבקה בצ'אט
// ההערות והעריכות נשמרות בדפדפן עד שמוחקים אותן. העריכות לא משנות את lesson.js: Claude מכניס אותן לקובץ,
// ואז הן נמחקות מהרשימה מעצמן (כשהנוסח בקובץ כבר זהה לנוסח שנכתב).

const Notes = (() => {
  const MODE_KEY = "pycard-notes-mode", DATA_KEY = "pycard-notes", EDIT_KEY = "pycard-edits";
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
  const loadEdits = () => { try { return JSON.parse(localStorage.getItem(EDIT_KEY)) || []; } catch { return []; } };
  const saveEdits = list => { try { localStorage.setItem(EDIT_KEY, JSON.stringify(list)); } catch {} };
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
    const list = load(), n = loadEdits().length;
    const c = document.querySelector(".nb-count");
    if (c) c.textContent = (list.length ? `${list.length} הערות` : "אין הערות") + (n ? ` · ${n} עריכות` : "");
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
    const list = [...load(), ...loadEdits()].sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.time - b.time);
    if (!list.length) return "";
    const byPage = {};
    list.forEach(n => (byPage[n.page] = byPage[n.page] || []).push(n));
    const indent = t => String(t).replace(/\n/g, "\n   ");
    return Object.entries(byPage).map(([p, ns]) =>
      `הערות על: ${p}\n` + ns.map((n, i) => n.path
        ? `${i + 1}. ✏️ עריכת טקסט: ${n.where}, ${n.label} [${n.topic} / ${n.ref} / ${n.path}]\n   היה: ${indent(n.old)}\n   עכשיו: ${indent(n.now)}`
        : `${i + 1}. ${n.where}${n.snippet ? ` «${n.snippet}»` : ""} [${n.ref}]\n   ${n.text.replace(/\n/g, "\n   ")}`).join("\n")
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
        ${load().length ? `<button type="button" class="btn ghost small" data-a="clear">מחיקת כל ההערות</button>` : ""}
        ${loadEdits().length ? `<button type="button" class="btn ghost small" data-a="clear-edits">ביטול כל העריכות</button>` : ""}
      </div>
      ${loadEdits().length ? `<p class="muted small-text">העריכות יימחקו מעצמן אחרי שהנוסח החדש ייכנס לקובץ השיעור.</p>` : ""}`);
    w.querySelector(".nm-actions").addEventListener("click", e => {
      const a = e.target.dataset.a;
      if (a === "clear-edits") {
        if (!canLeave()) { w.remove(); return; }
        if (!e.target.dataset.armed) { e.target.dataset.armed = "1"; e.target.textContent = "בטוח? כל העריכות יימחקו"; return; }
        saveEdits([]); refresh(); onEdits();
      }
      if (a === "clear") { save([]); refresh(); }
      if (a) w.remove();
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

  // ===== עריכת טקסטים =====
  // edit: { page, topic, ref, where, order, path, label, old, now, time }
  // path — מקום הטקסט בשיעור: "title", "summary", או "<מזהה השלב>:blocks.2.html"
  let onEdits = () => {};      // lesson.js: לצייר מחדש אחרי שינוי
  let open = null;             // העורך הפתוח (אחד בכל פעם): { el, dirty() }

  // השוואת נוסחים בלי הבדלים של כתיב HTML (למשל &nbsp; או סדר גרשיים)
  const norm = h => { const t = document.createElement("template"); t.innerHTML = String(h); return t.innerHTML.replace(/\s+/g, " ").trim(); };
  const split = path => { const i = path.indexOf(":"); return i < 0 ? ["", path] : [path.slice(0, i), path.slice(i + 1)]; };
  const get = (o, path) => path.split(".").reduce((x, k) => x == null ? undefined : x[k], o);
  // מחזירה עותק עם הערך החדש. המקור לא משתנה (האישורים מחושבים ממנו)
  function put(o, [k, ...rest], v) {
    const c = Array.isArray(o) ? [...o] : { ...o };
    c[k] = rest.length ? put(o[k], rest, v) : v;
    return c;
  }
  // אפשרות בשאלת בחירה: גם התשובה הנכונה והתגובות מזוהות לפי הנוסח של האפשרות
  function putChoice(q, i, v) {
    const was = q.choices[i], sw = x => x === was ? v : x;
    const out = { ...q, choices: q.choices.map((c, j) => j === i ? v : c) };
    if (q.answer !== undefined) out.answer = Array.isArray(q.answer) ? q.answer.map(sw) : sw(q.answer);
    if (q.responses) out.responses = Object.fromEntries(Object.entries(q.responses).map(([k, x]) => [sw(k), x]));
    return out;
  }
  function putText(root, path, v) {
    const m = path.match(/^(.*)\.choices\.(\d+)$/);
    return m ? put(root, m[1].split("."), putChoice(get(root, m[1]), Number(m[2]), v)) : put(root, path.split("."), v);
  }
  // תגובה לאפשרות נשמרת לפי מספר האפשרות (responses.#2), כי הנוסח שלה עשוי להשתנות
  function read(root, path) {
    const m = path.match(/^(.*)\.responses\.#(\d+)$/);
    if (!m) return get(root, path);
    const q = get(root, m[1]);
    return q && q.responses && q.choices ? q.responses[q.choices[m[2]]] : undefined;
  }
  function write(root, path, v) {
    const m = path.match(/^(.*)\.responses\.#(\d+)$/);
    if (!m) return putText(root, path, v);
    const q = get(root, m[1]);
    return put(root, m[1].split("."), { ...q, responses: { ...q.responses, [q.choices[m[2]]]: v } });
  }

  // השיעור עם העריכות, לתצוגה במצב הערות. עריכה שכבר נכנסה לקובץ נמחקת מהרשימה.
  function applyEdits(topic, lesson) {
    if (!enabled) return lesson;
    const all = loadEdits(), keep = [];
    let out = { ...lesson };
    all.forEach(e => {
      if (e.topic !== topic) { keep.push(e); return; }
      const [sid, path] = split(e.path);
      const i = sid ? lesson.steps.findIndex(s => s.id === sid) : -1;
      const src = sid ? lesson.steps[i] : lesson, cur = src && read(src, path);
      if (cur !== undefined && norm(cur) === norm(e.now)) return;     // כבר בקובץ
      keep.push(e);
      if (cur === undefined || norm(cur) !== norm(e.old)) return;     // הקובץ השתנה בינתיים: נשאר ברשימה, לא מוצג
      out = sid ? { ...out, steps: out.steps.map((s, j) => j === i ? write(s, path, e.now) : s) } : write(out, path, e.now);
    });
    if (keep.length !== all.length) { saveEdits(keep); refresh(); }
    return out;
  }

  // הטקסטים שאפשר לערוך בבלוק: [{ path, label, html }]
  function blockFields(b, at) {
    const out = [], add = (k, label) => {
      const html = read(b, k);
      if (typeof html === "string" && html.trim()) out.push({ path: `${at}.${k}`, label, html });
    };
    if (["text", "big", "tip"].includes(b.type)) add("html", "הטקסט");
    else if (b.type === "example") { add("title", "הכותרת"); add("html", "הטקסט"); }
    else if (b.type === "code") add("title", "הכותרת של הקוד");
    else if (b.type === "image") add("caption", "הכיתוב מתחת לתמונה");
    else if (b.type === "images") b.items.forEach((x, i) => add(`items.${i}.caption`, `הכיתוב של תמונה ${i + 1}`));
    else if (b.type === "links") { add("title", "הכותרת"); b.items.forEach((x, i) => { add(`items.${i}.title`, `קישור ${i + 1}: השם`); add(`items.${i}.text`, `קישור ${i + 1}: התיאור`); }); }
    else if (b.type === "row") b.items.forEach((x, i) => blockFields(x, `${at}.items.${i}`).forEach(f => out.push({ ...f, label: `חלק ${i + 1}: ${f.label}` })));
    else if (b.type === "question") {
      add("label", "הכותרת הקטנה");
      add("question", "השאלה");
      (b.choices || []).forEach((c, i) => {
        const right = !b.open && (Array.isArray(b.answer) ? b.answer.includes(c) : b.answer === c);
        add(`choices.${i}`, `אפשרות ${i + 1}${right ? " (✓ התשובה הנכונה)" : ""}`);
        add(`responses.#${i}`, `התגובה לאפשרות ${i + 1}`);
      });
      (b.labels || []).forEach((c, i) => add(`labels.${i}`, `הכיתוב של תיבה ${i + 1}`));
      add("hint", "הרמז");
      (b.wrong || []).forEach((w, i) => add(`wrong.${i}.1`, `התגובה לטעות ${w[0]}`));
      add("response", "התגובה");
      add("explanation", "ההסבר אחרי התשובה");
    }
    return out;
  }

  // ----- שדה עריכה: הטקסט כמו בעמוד (הדגשות וקישורים נשמרים), ונוסחאות כקוד משמאל לימין -----
  const toEditor = h => h.replace(/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]/g, m => `<bdi dir="ltr" data-formula>${m}</bdi>`);
  function fromEditor(el) {
    const c = el.cloneNode(true);
    c.querySelectorAll("[data-formula]").forEach(x => x.replaceWith(...x.childNodes));
    // סימון עיצוב שכרום מוסיף לבד כשמחברים שורות
    if (!el._styled) c.querySelectorAll("span[style], font").forEach(x => x.replaceWith(...x.childNodes));
    if (c.lastChild && c.lastChild.nodeName === "BR") c.lastChild.remove();
    const h = c.innerHTML;
    return el._nbsp ? h : h.replace(/&nbsp;/g, " ");
  }
  function field(f) {
    const wrap = document.createElement("div");
    wrap.className = "ed-field";
    wrap.innerHTML = `<div class="ed-label"><span>${esc(f.label)}</span><button type="button" class="link-btn" hidden>↺ לנוסח שבקובץ</button></div><div class="ed-text" contenteditable="true" role="textbox" aria-multiline="true"></div>`;
    const ed = wrap.querySelector(".ed-text"), back = wrap.querySelector("button");
    const fill = html => { ed._nbsp = /&nbsp;|\u00a0/.test(html); ed._styled = /<span[^>]*style|<font/.test(html); ed.innerHTML = toEditor(html); };
    const check = () => { back.hidden = norm(fromEditor(ed)) === norm(f.source); };
    ed.setAttribute("aria-label", f.label);
    fill(f.html);
    const start = norm(fromEditor(ed));
    check();
    ed.addEventListener("input", check);
    back.addEventListener("click", () => { fill(f.source); check(); });
    ed.addEventListener("keydown", e => {
      const n = getSelection().anchorNode, li = n && (n.nodeType === 1 ? n : n.parentElement).closest("li");
      if (e.key === "Enter" && !(li && ed.contains(li))) { e.preventDefault(); document.execCommand("insertLineBreak"); }
    });
    ed.addEventListener("paste", e => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); });
    return { wrap, ed, f, value: () => fromEditor(ed), changed: () => norm(fromEditor(ed)) !== start };
  }

  const canLeave = () => {
    if (!open) return true;
    if (!open.dirty()) { open.close(); return true; }
    open.el.querySelector(".ed-msg").textContent = "קודם שומרים את העריכה הזאת, או מבטלים אותה.";
    open.el.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  };
  window.addEventListener("beforeunload", e => { if (open && open.dirty()) e.preventDefault(); });

  function openEditor(el, meta, fields) {
    if (!canLeave()) return;
    const box = document.createElement("div");
    box.className = "ed-box";
    box.innerHTML = `<div class="nm-where">✏️ ${esc(meta.where)}</div><div class="ed-fields"></div>
      <div class="nm-actions"><button type="button" class="btn small" data-a="save">שמירה</button><button type="button" class="btn ghost small" data-a="cancel">ביטול</button><span class="ed-msg" aria-live="polite"></span></div>`;
    const items = fields.map(field);
    items.forEach(x => box.querySelector(".ed-fields").appendChild(x.wrap));
    const close = () => { box.remove(); el.classList.remove("ed-hidden"); open = null; };
    open = { el: box, close, dirty: () => items.some(x => x.changed()) };
    el.classList.add("ed-hidden");
    el.after(box);
    box.addEventListener("click", e => {
      e.stopPropagation();
      if (e.target.closest("a")) e.preventDefault();
      const a = e.target.dataset.a;
      if (a === "cancel") close();
      if (a === "save") {
        const changed = items.filter(x => x.changed());
        if (changed.some(x => !x.ed.textContent.trim() && !x.ed.querySelector("img, svg"))) {
          box.querySelector(".ed-msg").textContent = "אי אפשר להשאיר טקסט ריק. כדי למחוק חלק, כתבו הערה בכפתור 📝.";
          return;
        }
        let list = loadEdits();
        changed.forEach(x => {
          const now = x.value().trim();
          list = list.filter(n => !(n.topic === meta.topic && n.path === x.f.path));
          if (norm(now) !== norm(x.f.source)) list.push({ page, topic: meta.topic, ref: meta.ref, where: meta.where, order: meta.order, path: x.f.path, label: x.f.label, old: x.f.source, now, time: Date.now() });
        });
        close();
        if (changed.length) { saveEdits(list); refresh(); onEdits(); }
      }
    });
    items[0].ed.focus();
  }

  // כפתור ✏️. meta: כמו ב-attach, ועוד topic. fields: [{ path, label, html (הנוסח המוצג), source (הנוסח שבקובץ) }]
  function attachEdit(el, meta, fields) {
    if (!enabled || !el || !fields.length) return;
    const paths = new Set(loadEdits().filter(e => e.topic === meta.topic).map(e => e.path));
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "note-btn edit-btn";
    btn.title = "עריכת הטקסט";
    btn.textContent = "✏️";
    if (fields.some(f => paths.has(f.path))) { btn.classList.add("has-edit"); btn.insertAdjacentHTML("beforeend", `<span class="edit-tag">נערך</span>`); btn.title = "הטקסט נערך. לחיצה פותחת אותו שוב"; }
    btn.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); openEditor(el, meta, fields); });
    el.classList.add("notable", "editable");
    el.appendChild(btn);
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
    attach, attachEdit, applyEdits, blockFields, canLeave, readText: read,
    set onEdits(fn) { onEdits = fn; }
  };
})();
