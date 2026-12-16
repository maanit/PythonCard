// ⚠ נוצר אוטומטית מ-dev/engine/js/admin-single.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:9b7e64205acf
// ===== דף ניהול: קובץ לגוגל סייט =====
// מוסיף לדף הניהול חלק שבו בוחרים יישום אחד, כל האתר, או חבילה (כמה יישומים ודפי עבודה, עם כותרת והערות),
// ומקבלים קובץ HTML אחד (js/single-file.js): להורדה, או ישר ללוח (העתקה) כדי להדביק בגוגל סייט בלי לפתוח את הקובץ.
// הקבצים נקראים מהשרת המקומי (Live Server), כך שהקובץ נבנה ממה שנשמר בתיקייה PythonCard.
// פריט שלא אושר (או שהשתנה מאז האישור) מסומן ב-⚠, אבל אפשר לבנות את הקובץ בכל זאת.
// יישום אחד: מתחת לבחירה מופיעים היישומים שהוא מקשר אליהם ("כדאי ללמוד קודם", "הנושא הבא", קישורים בתוך השיעור),
// עם תיבות סימון. הישירים מסומנים מראש; כשמסמנים יישום, מופיעים גם היישומים שהוא מקשר אליהם.

(async () => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const plain = s => String(s).replace(/<[^>]+>/g, "").replace(/\\\(|\\\)/g, "");
  const box = document.createElement("section");
  box.className = "admin-box";
  box.id = "google-sites";
  // הרשימה מחולקת לפי דפי האתר (site.js), כדי שיהיה קל למצוא יישום
  const option = t => `<option value="${esc(t.id)}"${t.ready === false ? " disabled" : ""}>${esc(t.title)}${t.ready === false ? " (בקרוב)" : ""}</option>`;
  const byId = id => TOPICS.find(t => t.id === id);
  const inPages = new Set(SITE.pages.flatMap(p => p.topics));
  const others = TOPICS.filter(t => !inPages.has(t.id));
  const groups = SITE.pages.filter(p => p.topics.length).map(p =>
    `<optgroup label="${esc(p.title)}">${p.topics.map(byId).filter(Boolean).map(option).join("")}</optgroup>`).join("")
    + (others.length ? `<optgroup label="לא באף דף">${others.map(option).join("")}</optgroup>` : "");
  box.innerHTML = `
    <div class="admin-head"><h2>קובץ לגוגל סייט</h2></div>
    <p class="muted small-text">מעתיקים את הקוד, ובגוגל סייט: <b>הוספה (Insert)</b> ← <b>הטמעה (Embed)</b> ← <b>הטמעת קוד (Embed code)</b>, ומדביקים.
      הקובץ נבנה מהקבצים השמורים בתיקייה. אחרי שינוי באתר יוצרים אותו מחדש ומדביקים שוב.</p>
    <div class="single-row">
      <b class="single-label">יישום אחד:</b>
      <select id="single-what" aria-label="בחירת יישום"><option value="">בחרו יישום…</option>${groups}</select>
      <button type="button" class="btn" data-a="copy" data-w="topic">📋 העתקת הקוד</button>
      <button type="button" class="btn ghost" data-a="download" data-w="topic">⬇ הורדת הקובץ</button>
    </div>
    <p id="single-warn" class="single-warn small-text" aria-live="polite"></p>
    <div id="single-linked" class="linked-box" hidden>
      <div class="single-row">
        <b>יישומים מקושרים שייכנסו לקובץ:</b>
        <button type="button" class="btn ghost small" id="linked-all">סימון הכול</button>
        <button type="button" class="btn ghost small" id="linked-none">בלי יישומים מקושרים</button>
      </div>
      <p class="muted small-text">בלי סימון, הקישור ליישום לא מוצג בקובץ. כשמסמנים יישום, מופיעים מתחתיו גם היישומים שהוא מקשר אליהם.</p>
      <ul class="linked-list" id="linked-list"></ul>
    </div>
    <div class="single-row">
      <b class="single-label">כל האתר:</b>
      <button type="button" class="btn" data-a="copy" data-w="all">📋 העתקת הקוד</button>
      <button type="button" class="btn ghost" data-a="download" data-w="all">⬇ הורדת הקובץ</button>
    </div>
    <div class="bundle-box">
      <b>חבילה: כמה יישומים ודפי עבודה בדף אחד</b>
      <p class="muted small-text">בראש הדף הכותרת וההערות, ומתחתיהן כרטיס לכל פריט, בסדר שבחרתם. מתוך יישום או דף עבודה חוזרים בכפתור <b>☰ לרשימה</b>.
        פריט שלא אישרתם מסומן ב-⚠, ואפשר לבנות את הקובץ גם איתו.</p>
      <input id="bundle-title" type="text" placeholder="כותרת (למשל: שיעור 5 — שברים)" aria-label="כותרת החבילה">
      <textarea id="bundle-notes" placeholder="הערות לתלמידים (לא חובה). שורה ריקה מתחילה פסקה חדשה." aria-label="הערות לתלמידים"></textarea>
      <div class="single-row">
        <select id="bundle-topic" aria-label="הוספת יישום לחבילה"><option value="">+ הוספת יישום…</option>${groups}</select>
        <select id="bundle-sheet" aria-label="הוספת דף עבודה לחבילה" hidden><option value="">+ הוספת דף עבודה…</option></select>
      </div>
      <ol class="bundle-list" id="bundle-list"></ol>
      <div class="single-row">
        <button type="button" class="btn" data-a="copy" data-w="bundle">📋 העתקת הקוד</button>
        <button type="button" class="btn ghost" data-a="download" data-w="bundle">⬇ הורדת הקובץ</button>
        <button type="button" class="btn ghost small" id="bundle-clear">ניקוי החבילה</button>
      </div>
    </div>
    <p id="single-status" class="muted small-text" aria-live="polite"></p>`;
  // בראש הדף, לפני החלקים של עריכת האתר (שם קל למצוא אותו)
  const anchor = document.querySelector("main .admin-box") || document.querySelector(".admin-save");
  anchor.parentNode.insertBefore(box, anchor);
  // קישור בראש הדף, ליד "מה אישרתי"
  const top = document.querySelector('main a[href="#approvals"]');
  if (top) top.insertAdjacentHTML("afterend", ' · <a href="#google-sites">קובץ לגוגל סייט</a>');
  if (location.hash === "#google-sites") box.scrollIntoView();

  const $ = id => box.querySelector("#" + id);
  const what = $("single-what"), status = $("single-status"), singleWarn = $("single-warn");
  const linkedBox = $("single-linked"), linkedList = $("linked-list");
  const bTitle = $("bundle-title"), bNotes = $("bundle-notes"), bTopic = $("bundle-topic"), bSheet = $("bundle-sheet"), bList = $("bundle-list");
  const buttons = box.querySelectorAll("button[data-a]");
  const size = n => n > 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + " MB" : Math.round(n / 1024) + " KB";
  // הגיעו מהסרגל של מצב ניהול ביישום (admin.html?single=<id>#google-sites): היישום כבר בחור
  const pre = new URLSearchParams(location.search).get("single");
  if (pre && TOPICS.some(t => t.id === pre && t.ready !== false)) what.value = pre;

  // ----- אישורים: מה עוד לא אושר (רק אזהרה, לא חוסם) -----
  const [A, sheets] = await Promise.all([Site.loadApprovals(), Site.loadSheets()]);
  const KIND = (typeof Worksheet !== "undefined" && Worksheet.KIND) || {};
  async function warning(item) {
    const st = s => s === "changed" ? "השתנה מאז האישור" : "לא אושר";
    if (item.sheet) {
      const s = sheets.find(x => x.id === item.sheet);
      if (!s) return "דף העבודה לא נמצא";
      const k = A.stateOf("sheet:" + s.id, A.hash(s));
      return k === "ok" ? "" : "דף העבודה " + st(k);
    }
    const parts = [], k = A.stateOf("topic:" + item.topic, await A.topicHash(item.topic));
    if (k !== "ok") parts.push("היישום " + st(k));
    const lesson = await A.lessonOf(item.topic);
    const steps = ((lesson || {}).steps || []).filter(s => A.stateOf(`step:${item.topic}/${s.id}`, A.hash(s)) !== "ok");
    if (steps.length) parts.push(steps.length === 1 ? "עמוד אחד לא אושר" : `${steps.length} עמודים לא אושרו`);
    return parts.join(" · ");
  }

  // ----- חבילה: נשמרת בדפדפן, כדי שלא תלך לאיבוד -----
  const KEY = "pycard-bundle";
  let bundle = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  bundle = { title: bundle.title || "", notes: bundle.notes || "", items: (bundle.items || []).filter(it =>
    it.topic ? byId(it.topic) : sheets.some(s => s.id === it.sheet)) };
  const saveBundle = () => { try { localStorage.setItem(KEY, JSON.stringify(bundle)); } catch {} };
  bTitle.value = bundle.title; bNotes.value = bundle.notes;
  bTitle.addEventListener("input", () => { bundle.title = bTitle.value; saveBundle(); });
  bNotes.addEventListener("input", () => { bundle.notes = bNotes.value; saveBundle(); });

  // דפי עבודה: רשימה לפי היישום שהם שייכים אליו
  if (sheets.length) {
    const byTopic = {};
    sheets.forEach(s => (byTopic[s.topic] = byTopic[s.topic] || []).push(s));
    bSheet.insertAdjacentHTML("beforeend", Object.entries(byTopic).map(([tid, list]) =>
      `<optgroup label="${esc((byId(tid) || {}).title || tid)}">${list.map(s =>
        `<option value="${esc(s.id)}">${esc(plain(s.title))}${KIND[s.kind] ? " (" + esc(KIND[s.kind]) + ")" : ""}</option>`).join("")}</optgroup>`).join(""));
    bSheet.hidden = false;
  }
  const sheetOf = it => sheets.find(s => s.id === it.sheet);
  const itemName = it => it.topic ? (byId(it.topic) || {}).title || it.topic
    : (s => s ? "📄 " + plain(s.title) + (KIND[s.kind] ? ` (${KIND[s.kind]})` : "") : it.sheet)(sheetOf(it));
  const same = (a, b) => a.topic ? a.topic === b.topic : a.sheet === b.sheet;

  let drawn = 0;
  async function drawList() {
    const n = ++drawn;
    bList.innerHTML = bundle.items.length ? bundle.items.map((it, i) => `<li><div class="bl-row">
        <span class="bl-name">${esc(itemName(it))}</span><span class="bl-state" data-i="${i}"></span>
        <button type="button" data-m="-1" data-i="${i}" title="למעלה" aria-label="למעלה"${i ? "" : " disabled"}>▲</button>
        <button type="button" data-m="1" data-i="${i}" title="למטה" aria-label="למטה"${i < bundle.items.length - 1 ? "" : " disabled"}>▼</button>
        <button type="button" data-x="${i}" title="הסרה מהחבילה" aria-label="הסרה מהחבילה">✕</button></div></li>`).join("")
      : `<p class="muted small-text">עוד לא נבחרו יישומים או דפי עבודה.</p>`;
    const warns = await Promise.all(bundle.items.map(warning));
    if (n !== drawn) return;   // הרשימה השתנתה בינתיים
    warns.forEach((w, i) => {
      const el = bList.querySelector(`.bl-state[data-i="${i}"]`);
      if (el) { el.className = "bl-state " + (w ? "bl-warn" : "bl-ok"); el.textContent = w ? "⚠ " + w : "✓ אושר"; }
    });
  }
  function add(item) {
    if (!bundle.items.some(x => same(x, item))) bundle.items.push(item);
    saveBundle(); drawList(); status.textContent = "";
  }
  bTopic.addEventListener("change", () => { if (bTopic.value) add({ topic: bTopic.value }); bTopic.value = ""; });
  bSheet.addEventListener("change", () => { if (bSheet.value) add({ sheet: bSheet.value }); bSheet.value = ""; });
  bList.addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    const i = +b.dataset.i;
    if (b.dataset.x !== undefined) bundle.items.splice(+b.dataset.x, 1);
    else if (b.dataset.m) { const j = i + +b.dataset.m; [bundle.items[i], bundle.items[j]] = [bundle.items[j], bundle.items[i]]; }
    saveBundle(); drawList();
  });
  $("bundle-clear").addEventListener("click", () => {
    if (!confirm("לנקות את הכותרת, ההערות ואת כל הפריטים בחבילה?")) return;
    bundle = { title: "", notes: "", items: [] }; bTitle.value = bNotes.value = "";
    saveBundle(); drawList();
  });

  // יישום אחד: אזהרה מתחת לבחירה
  async function drawSingleWarn() {
    const id = what.value;
    const w = id ? await warning({ topic: id }) : "";
    if (what.value === id) singleWarn.textContent = w ? "⚠ " + w + ". אפשר לבנות את הקובץ בכל זאת." : "";
  }
  document.addEventListener("approvals-change", () => { drawList(); drawSingleWarn(); drawLinked(); });

  // ----- יישום אחד: יישומים מקושרים -----
  const ready = id => { const t = byId(id); return t && t.ready !== false; };
  const linkCache = {};
  // לאילו יישומים היישום מקשר: "כדאי ללמוד קודם", "הנושא הבא", וקישורים בתוך השיעור:
  // "../<id>/index.html", או פונקציה קטנה שבונה כתובת כזו, למשל const ref = (id, text) => `<a href="../${id}/index.html">…` ואז ref("mean", …)
  const linksOf = id => linkCache[id] || (linkCache[id] = fetch(Site.root + `topics/${id}/lesson.js`, { cache: "no-store" })
    .then(r => r.ok ? r.text() : "").catch(() => "").then(code => {
      const t = byId(id) || {};
      const ids = [...(t.prev || []), ...(t.next ? [t.next] : [])];
      for (const m of code.matchAll(/\.\.\/([\w-]+)\/index\.html/g)) ids.push(m[1]);
      for (const [, fn] of code.matchAll(/\bconst (\w+) = [^\n]*=>[^\n]*\.\.\/\$\{\w+\}\//g))
        for (const m of code.matchAll(new RegExp(`\\b${fn}\\(\\s*["'\`]([\\w-]+)["'\`]`, "g"))) ids.push(m[1]);
      return [...new Set(ids)].filter(x => x !== id && ready(x));
    }));
  let checked = new Set();
  // מה מוצג: מהיישום שנבחר ומכל יישום מסומן — היישומים שהוא מקשר אליהם. [{ id, from, depth }]
  // כל יישום מופיע פעם אחת, מתחת ליישום הקרוב ביותר שמקשר אליו
  async function linkedTree(all) {
    const root = what.value, seen = new Set([root]), kids = { [root]: [] }, queue = [root];
    while (queue.length) {
      const id = queue.shift();
      for (const x of await linksOf(id)) {
        if (seen.has(x)) continue;
        seen.add(x);
        kids[id].push(x); kids[x] = [];
        if (all || checked.has(x)) queue.push(x);
      }
    }
    const out = [], walk = (id, depth) => kids[id].forEach(x => { out.push({ id: x, from: id, depth }); walk(x, depth + 1); });
    walk(root, 1);
    return out;
  }
  // היישומים המסומנים שייכנסו לקובץ (רק מה שמוצג ברשימה). מתעדכן בכל ציור, כדי שהלחיצה על "העתקה" לא תחכה
  let linkedIds = [];
  let linkedDrawn = 0;
  async function drawLinked() {
    const n = ++linkedDrawn, root = what.value;
    const tree = root ? await linkedTree() : [];
    if (n !== linkedDrawn) return;
    linkedIds = tree.map(x => x.id).filter(id => checked.has(id));
    linkedBox.hidden = !tree.length;
    linkedList.innerHTML = tree.map(x => `<li style="margin-inline-start:${(x.depth - 1) * 26}px"><label>
        <input type="checkbox" data-id="${esc(x.id)}"${checked.has(x.id) ? " checked" : ""}>
        <span class="bl-name">${esc(byId(x.id).title)}</span>${x.from !== root ? `<span class="muted small-text">(מתוך ${esc(byId(x.from).title)})</span>` : ""}
        <span class="bl-state" data-id="${esc(x.id)}"></span></label></li>`).join("");
    const warns = await Promise.all(tree.map(x => checked.has(x.id) ? warning({ topic: x.id }) : ""));
    if (n !== linkedDrawn) return;
    tree.forEach((x, i) => {
      const el = linkedList.querySelector(`.bl-state[data-id="${x.id}"]`);
      if (el && checked.has(x.id)) { el.className = "bl-state " + (warns[i] ? "bl-warn" : "bl-ok"); el.textContent = warns[i] ? "⚠ " + warns[i] : "✓ אושר"; }
    });
  }
  async function pickTopic() {
    const id = what.value;
    linkedIds = [];
    checked = new Set(id ? await linksOf(id) : []);   // הישירים מסומנים מראש
    if (what.value === id) drawLinked();
  }
  linkedList.addEventListener("change", e => {
    const id = e.target.dataset.id;
    if (!id) return;
    if (e.target.checked) checked.add(id); else checked.delete(id);
    status.textContent = ""; drawLinked();
  });
  $("linked-all").addEventListener("click", async () => {
    checked = new Set((await linkedTree(true)).map(x => x.id));
    status.textContent = ""; drawLinked();
  });
  $("linked-none").addEventListener("click", () => { checked = new Set(); status.textContent = ""; drawLinked(); });

  async function make(action, kind) {
    if (kind === "topic" && !what.value) { status.textContent = "בחרו יישום מהרשימה."; what.focus(); return; }
    if (kind === "bundle" && !bundle.items.length) { status.textContent = "הוסיפו לחבילה יישום או דף עבודה."; bTopic.focus(); return; }
    if (location.protocol === "file:") { status.textContent = "צריך לפתוח את דף הניהול דרך Live Server (לא ישירות מהקובץ)."; return; }
    buttons.forEach(b => b.disabled = true);
    status.textContent = "בונה את הקובץ…";
    const extra = kind === "topic" ? linkedIds.slice() : [];
    const only = kind === "all" ? null : kind === "topic" ? what.value : {
      title: bundle.title, notes: bundle.notes,
      items: bundle.items.map(it => it.topic ? { topic: it.topic }
        : (s => ({ sheet: { id: s.id, title: plain(s.title), kind: KIND[s.kind] || "", topic: s.topic } }))(sheetOf(it)))
    };
    // כמה פריטים לא אושרו (רק להודעה; הקובץ נבנה בכל מקרה)
    const unapproved = kind === "all" ? Promise.resolve(0)
      : Promise.all((kind === "topic" ? [what.value, ...extra].map(id => ({ topic: id })) : bundle.items).map(warning)).then(w => w.filter(Boolean).length);
    try {
      const built = SingleFile.build(SingleFile.browserIo(Site.root), only, extra);
      // העתקה: מתחילים מיד, עוד בזמן הלחיצה (יש דפדפנים שמרשים להעתיק רק ברגע הלחיצה), והקוד נכנס ללוח כשהבנייה מסתיימת
      const copied = action === "copy" && (window.ClipboardItem
        ? navigator.clipboard.write([new ClipboardItem({ "text/plain": built.then(r => new Blob([r.html], { type: "text/plain" })) })])
        : built.then(r => navigator.clipboard.writeText(r.html)));
      if (copied) copied.catch(() => {});   // השגיאה מטופלת למטה (await copied)
      const r = await built;
      const info = `<bdi>${esc(r.name)}</bdi> (${size(new Blob([r.html]).size)}${extra.length ? `, ועוד ${extra.length === 1 ? "יישום מקושר אחד" : extra.length + " יישומים מקושרים"}` : ""})`;
      let msg;
      if (action === "copy") {
        await copied;
        msg = `✓ הקוד של ${info} הועתק. עכשיו מדביקים אותו בגוגל סייט (Ctrl+V).`;
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([r.html], { type: "text/html" }));
        a.download = r.name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        msg = `✓ הקובץ ${info} ירד. אפשר לפתוח אותו בדפדפן כדי לבדוק, ובפנקס רשימות (Notepad) כדי להעתיק את הקוד.`;
      }
      const n = await unapproved;
      if (n) msg += `<br><b class="single-warn">⚠ ${kind === "topic" ? (extra.length ? "יש בקובץ יישומים עם חלקים שלא אישרתם" : "ביישום יש חלקים שלא אישרתם") : n === 1 ? "פריט אחד בחבילה לא אושר" : `${n} פריטים בחבילה לא אושרו`} (מסומנים ב-⚠).</b>`;
      status.innerHTML = msg;
    } catch (e) {
      status.textContent = action === "copy" && e && e.name === "NotAllowedError"
        ? "הדפדפן לא הרשה להעתיק. נסו שוב, או השתמשו ב\"הורדת הקובץ\"."
        : "לא הצלחתי לבנות את הקובץ: " + (e && e.message || e);
    }
    buttons.forEach(b => b.disabled = false);
  }
  buttons.forEach(b => b.addEventListener("click", () => make(b.dataset.a, b.dataset.w)));
  what.addEventListener("change", () => { status.textContent = ""; drawSingleWarn(); pickTopic(); });
  drawList(); drawSingleWarn(); pickTopic();
})();
