// ⚠ נוצר אוטומטית מ-dev/engine/js/admin-approvals.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:993ca2205a82
// ===== דף הניהול: כל סימוני "אישרתי" במקום אחד =====
// מציג את כל הדפים, היישומים, העמודים ודפי העבודה, עם כפתור אישור לכל אחד.
// הכפתורים והשמירה עצמם ב-js/approvals.js. השמירה לקובץ: בסרגל הירוק למעלה.

(async () => {
  const box = document.getElementById("ap-sum");
  if (!box) return;
  const A = await Site.loadApprovals();
  const esc = s => String(s).replace(/<[^>]+>/g, "").replace(/\\\(|\\\)/g, "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const load = file => new Promise(r => { const s = document.createElement("script"); s.src = file; s.onload = s.onerror = r; document.head.appendChild(s); });
  box.innerHTML = `<p class="muted">טוען…</p>`;

  const PROJECT = {"folder":"PythonCard","name":"PythonCard","prefix":"pycard","footerCopy":"© PythonCard. מותר להשתמש באתר בכיתה. אין להעתיק את התוכן לאתר אחר בלי רשות."};   // הגדרות הפרויקט (engine.json), משולבות כאן בסנכרון
  // דפי העבודה: הנתונים שלהם נטענים רק כאן
  for (const f of PROJECT.worksheetScripts || []) await load(f);
  const sheets = typeof SHEETS !== "undefined" ? SHEETS : [];
  const topics = TOPICS.filter(t => t.ready);
  const lessons = {};
  await Promise.all(topics.map(async t => { lessons[t.id] = await A.lessonOf(t.id); }));
  const topicHash = {};
  await Promise.all(topics.map(async t => { topicHash[t.id] = await A.topicHash(t.id); }));

  // כל הפריטים: [קבוצה, מפתח, שם, טביעה, קישור, הורה]
  const items = [];
  const add = (group, key, name, hash, href, parent) => items.push({ group, key, name, hash, href, parent });
  SITE.pages.forEach(p => add("site", "page:" + p.id, "דף: " + p.title, A.hash(p), "index.html?page=" + p.id));
  // דפים בלי טביעה מכאן (התוכן שלהם ב-HTML): השינוי מזוהה רק בדף עצמו
  (PROJECT.extraApprovals || []).forEach(([key, name, href]) => add("site", key, name, null, href));
  topics.forEach(t => {
    add("topics", "topic:" + t.id, t.title, topicHash[t.id], `topics/${t.id}/index.html`);
    ((lessons[t.id] || {}).steps || []).forEach((s, i) =>
      add("topics", `step:${t.id}/${s.id}`, `${i + 1}. ${s.title}`, A.hash(s), `topics/${t.id}/index.html?step=${s.id}`, t.id));
  });
  sheets.forEach(s => add("sheets", "sheet:" + s.id, s.title, A.hash(s), `worksheets/sheet.html?id=${s.id}`, s.topic));

  const state = it => it.hash === null ? (A.all()[it.key] ? "ok" : "none") : A.stateOf(it.key, it.hash);
  const counts = list => { const c = { ok: 0, changed: 0, none: 0 }; list.forEach(it => c[state(it)]++); return c; };
  const countText = (c, n) => `<span class="ap-count"><b>${c.ok}</b> מתוך ${n} אושרו${c.changed ? ` · <i>${c.changed} השתנו</i>` : ""}</span>`;

  let filter = "all";
  function draw() {
    const show = it => filter === "all" || state(it) === filter;
    const row = it => `<div class="ap-row" data-key="${it.key}"><span class="ap-name"><a href="${it.href}">${esc(it.name)}</a></span></div>`;
    const all = counts(items);
    let html = `<p>${countText(all, items.length)}</p>
      <div class="ap-filter">${[["all", "הכל"], ["none", "לא אושרו"], ["changed", "השתנו מאז האישור"], ["ok", "אושרו"]]
        .map(([k, l]) => `<button type="button" class="btn small ${filter === k ? "" : "ghost"}" data-f="${k}">${l}</button>`).join("")}</div>`;
    const site = items.filter(it => it.group === "site" && show(it));
    if (site.length) html += `<h3>דפי האתר</h3><div class="ap-summary">${site.map(row).join("")}</div>`;
    html += `<h3>יישומים ועמודים</h3><div class="ap-summary">`;
    for (const t of topics) {
      const top = items.find(it => it.key === "topic:" + t.id), steps = items.filter(it => it.parent === t.id && it.group === "topics");
      const vis = steps.filter(show);
      if (!show(top) && !vis.length) continue;
      html += `<details class="ap-topic"><summary class="ap-row" data-key="${top.key}"><span class="ap-name"><b>${esc(t.title)}</b></span>${countText(counts(steps), steps.length)}</summary>
        <div class="ap-summary" style="margin:6px 18px 10px 0">${vis.map(row).join("")}</div></details>`;
    }
    html += `</div>`;
    const sh = items.filter(it => it.group === "sheets" && show(it));
    if (sh.length) html += `<h3>דפי עבודה</h3><div class="ap-summary">${sh.map(it => row({ ...it, name: (TOPICS.find(t => t.id === it.parent) || {}).title + " · " + it.name })).join("")}</div>`;
    box.innerHTML = html;
    box.querySelectorAll("[data-key]").forEach(r => {
      const it = items.find(x => x.key === r.dataset.key);
      A.attach(r.querySelector(".ap-name"), { key: it.key, label: it.name.replace(/^\d+\. /, ""), hash: it.hash === null ? undefined : it.hash, place: "after" });
    });
    box.querySelectorAll("[data-f]").forEach(b => b.addEventListener("click", () => { filter = b.dataset.f; draw(); }));
  }
  draw();
  // אחרי לחיצה: מעדכנים את המונים (בלי לסגור את מה שפתוח)
  document.addEventListener("approvals-change", () => {
    const c = counts(items);
    const p = box.querySelector("p"); if (p) p.innerHTML = countText(c, items.length);
    box.querySelectorAll("details.ap-topic").forEach(d => {
      const id = d.querySelector("summary").dataset.key.slice(6);
      const steps = items.filter(it => it.parent === id && it.group === "topics");
      d.querySelector("summary .ap-count").outerHTML = countText(counts(steps), steps.length);
    });
  });
})();
