// ⚠ נוצר אוטומטית מ-dev/engine/js/admin-single.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:a6ad3ab1b522
// ===== דף ניהול: קובץ לגוגל סייט =====
// מוסיף לדף הניהול חלק שבו בוחרים יישום אחד (או כל האתר), ומקבלים קובץ HTML אחד (js/single-file.js):
// להורדה, או ישר ללוח (העתקה) כדי להדביק בגוגל סייט בלי לפתוח את הקובץ.
// הקבצים נקראים מהשרת המקומי (Live Server), כך שהקובץ נבנה ממה שנשמר בתיקייה PythonCard.

(() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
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
    <div class="single-row">
      <b class="single-label">כל האתר:</b>
      <button type="button" class="btn" data-a="copy" data-w="all">📋 העתקת הקוד</button>
      <button type="button" class="btn ghost" data-a="download" data-w="all">⬇ הורדת הקובץ</button>
    </div>
    <p id="single-status" class="muted small-text" aria-live="polite"></p>`;
  // בראש הדף, לפני החלקים של עריכת האתר (שם קל למצוא אותו)
  const anchor = document.querySelector("main .admin-box") || document.querySelector(".admin-save");
  anchor.parentNode.insertBefore(box, anchor);
  // קישור בראש הדף, ליד "מה אישרתי"
  const top = document.querySelector('main a[href="#approvals"]');
  if (top) top.insertAdjacentHTML("afterend", ' · <a href="#google-sites">קובץ לגוגל סייט</a>');

  const what = box.querySelector("#single-what"), status = box.querySelector("#single-status");
  const buttons = box.querySelectorAll("button");
  const size = n => n > 1024 * 1024 ? (n / 1024 / 1024).toFixed(1) + " MB" : Math.round(n / 1024) + " KB";

  async function make(action, all) {
    if (!all && !what.value) { status.textContent = "בחרו יישום מהרשימה."; what.focus(); return; }
    if (location.protocol === "file:") { status.textContent = "צריך לפתוח את דף הניהול דרך Live Server (לא ישירות מהקובץ)."; return; }
    buttons.forEach(b => b.disabled = true);
    status.textContent = "בונה את הקובץ…";
    try {
      const built = SingleFile.build(SingleFile.browserIo(Site.root), all ? null : what.value);
      // העתקה: מתחילים מיד, עוד בזמן הלחיצה (יש דפדפנים שמרשים להעתיק רק ברגע הלחיצה), והקוד נכנס ללוח כשהבנייה מסתיימת
      const copied = action === "copy" && (window.ClipboardItem
        ? navigator.clipboard.write([new ClipboardItem({ "text/plain": built.then(r => new Blob([r.html], { type: "text/plain" })) })])
        : built.then(r => navigator.clipboard.writeText(r.html)));
      if (copied) copied.catch(() => {});   // השגיאה מטופלת למטה (await copied)
      const r = await built;
      const info = `${r.name} (${size(new Blob([r.html]).size)})`;
      if (action === "copy") {
        await copied;
        status.innerHTML = `✓ הקוד של ${esc(info)} הועתק. עכשיו מדביקים אותו בגוגל סייט (Ctrl+V).`;
      } else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([r.html], { type: "text/html" }));
        a.download = r.name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        status.innerHTML = `✓ הקובץ ${esc(info)} ירד. אפשר לפתוח אותו בדפדפן כדי לבדוק, ובפנקס רשימות (Notepad) כדי להעתיק את הקוד.`;
      }
    } catch (e) {
      status.textContent = action === "copy" && e && e.name === "NotAllowedError"
        ? "הדפדפן לא הרשה להעתיק. נסו שוב, או השתמשו ב\"הורדת הקובץ\"."
        : "לא הצלחתי לבנות את הקובץ: " + (e && e.message || e);
    }
    buttons.forEach(b => b.disabled = false);
  }
  // הגיעו מהסרגל של מצב ניהול ביישום (admin.html?single=<id>#google-sites): היישום כבר בחור
  const pre = new URLSearchParams(location.search).get("single");
  if (pre && TOPICS.some(t => t.id === pre && t.ready !== false)) what.value = pre;
  if (location.hash === "#google-sites") box.scrollIntoView();
  buttons.forEach(b => b.addEventListener("click", () => make(b.dataset.a, b.dataset.w === "all")));
  what.addEventListener("change", () => { status.textContent = ""; });
})();
