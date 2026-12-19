// ⚠ נוצר אוטומטית מ-dev/engine/js/site.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:b6546303a714
// ===== עזרים לדפי האתר =====
// משתמש ב-SITE (site.js) וב-TOPICS (topics/topics.js).
// Site.root — הנתיב לתיקייה הראשית של האתר מהדף הנוכחי (למשל "../../" מתוך יישום)

const Site = (() => {
  // הגדרות הפרויקט (engine.json), משולבות כאן בסנכרון
  const PROJECT = {"folder":"PythonCard","name":"PythonCard","prefix":"pycard","footerCopy":"© PythonCard. מותר להשתמש באתר בכיתה. אין להעתיק את התוכן לאתר אחר בלי רשות."};
  const root = document.currentScript.src.replace(/js\/site\.js.*$/, "");
  const hidden = id => (SITE.hidden || []).includes(id);
  const q = new URLSearchParams(location.search);
  // מצב ניהול: נדלק בכניסה לדף הניהול או עם ?admin=1, ונכבה עם ?admin=0 או בכפתור "יציאה" בסרגל.
  // במצב הזה מופיעים כפתורי "אישרתי" (js/approvals.js). זו לא אבטחה: בעתיד תהיה כניסה עם סיסמה.
  const admin = (() => { try {
    if (/admin\.html$/.test(location.pathname) || q.get("admin") === "1") localStorage.setItem("pycard-admin", "1");
    if (q.get("admin") === "0") localStorage.removeItem("pycard-admin");
    return localStorage.getItem("pycard-admin") === "1";
  } catch { return false; } })();
  // דפי העבודה, המדריך למורה וכו' מוצגים רק למורה: במצב ניהול או במצב הערות
  const teacher = admin || (() => { try {
    const notes = q.get("notes");   // notes.js נטען אחרי הקובץ הזה
    if (notes) return notes === "1";
    return localStorage.getItem("pycard-notes-mode") === "1";
  } catch { return false; } })();
  const pagesWith = id => SITE.pages.filter(p => p.topics.includes(id));

  // כפתור החיפוש. הקוד של החיפוש ושל השיעורים נטען רק בלחיצה הראשונה
  const load = file => new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = root + file; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
  // סימוני "אישרתי": הקוד נטען רק במצב ניהול
  let approvals = null;
  const loadApprovals = () => approvals || (approvals = load("js/approvals.js").then(() => Approvals.ready).then(() => Approvals));
  if (admin) loadApprovals();
  // דפי העבודה (worksheetScripts ב-engine.json): נטענים פעם אחת, רק כשצריך. מחזיר את SHEETS (או [] אם אין)
  let sheets = null;
  const loadSheets = () => sheets || (sheets = (async () => {
    if (typeof SHEETS === "undefined") { try { for (const f of PROJECT.worksheetScripts || []) await load(f); } catch {} }
    return typeof SHEETS !== "undefined" ? SHEETS : [];
  })());

  let ready = null;
  const openSearch = async () => {
    ready = ready || (async () => {
      if (typeof DataSource === "undefined") await load("js/data-source.js");
      await load("js/search.js");
    })();
    try { await ready; } catch { ready = null; return; }
    Search.open();
  };
  function addSearch(nav) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "search-btn"; b.setAttribute("aria-label", "חיפוש באתר");
    b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span>חיפוש</span>`;
    b.addEventListener("click", openSearch);
    nav.after(b);
  }

  // ----- נגישות -----
  // רכיבים שאינם כפתור רגיל (למשל חלק בציור שאפשר לצבוע) מסומנים role="button" ו-tabindex="0".
  // כאן הם מקבלים הפעלה במקלדת: Enter או רווח הם כמו לחיצה. אם הציור נבנה מחדש, הפוקוס חוזר לאותו חלק.
  document.addEventListener("keydown", e => {
    const t = e.target;
    if ((e.key !== "Enter" && e.key !== " ") || !t.matches || !t.matches('[role="button"]:not(button):not(a)')) return;
    e.preventDefault();
    const cls = (t.getAttribute("class") || "").split(" ")[0];
    const sel = (cls ? "." + cls : "") + [...t.attributes].filter(a => a.name.startsWith("data-")).map(a => `[${a.name}="${a.value}"]`).join("");
    const box = t.closest(".block, .widget, main") || document;
    t.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const refocus = () => { if (!t.isConnected && sel && document.activeElement === document.body) { const n = box.querySelector(sel); if (n) n.focus(); } };
    refocus(); setTimeout(refocus, 0);
  });
  // הודעות משוב מוקראות לקוראי מסך כשהן משתנות
  const LIVE = ".feedback, .rt-msg, .gate-msg, .bs-msg, .missions";
  const markLive = root => root.querySelectorAll && root.querySelectorAll(LIVE).forEach(el => { if (!el.hasAttribute("aria-live")) el.setAttribute("aria-live", "polite"); });
  new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => n.nodeType === 1 && (n.matches(LIVE) ? n.setAttribute("aria-live", "polite") : markLive(n)))))
    .observe(document.documentElement, { childList: true, subtree: true });

  // קישור "דילוג לתוכן" בתחילת הדף, ושורת קישורים בתחתית
  function frame() {
    const main = document.querySelector("main");
    if (main && !document.querySelector(".skip-link")) {
      if (!main.id) main.id = "main";
      const a = document.createElement("a");
      a.className = "skip-link"; a.href = "#" + main.id; a.textContent = "דילוג לתוכן";
      document.body.prepend(a);
    }
    const foot = document.querySelector(".site-footer");
    const links = (PROJECT.footerLinks || []).map(([href, title]) => `<a href="${root}${href}">${title}</a>`).join(" · ");
    if (foot && !foot.querySelector(".footer-copy")) foot.insertAdjacentHTML("beforeend",
      (links ? `<div class="footer-links">${links}</div>` : "") + `<div class="footer-copy">${PROJECT.footerCopy || ""}</div>`);
    // יישום עצמאי במסגרת האתר (app.html ב-iframe): רק שורה קטנה, כדי לא לקחת מקום מהיישום
    const app = document.querySelector(".app-frame-page iframe");
    if (app && !foot) app.insertAdjacentHTML("afterend", `<footer class="app-foot">© PythonCard</footer>`);
  }

  // עבודה בלי אינטרנט: רק כשהאתר נטען מכתובת אינטרנט (ב-file:// אין Service Worker)
  if (PROJECT.serviceWorker && "serviceWorker" in navigator && /^https?:$/.test(location.protocol))
    window.addEventListener("load", () => navigator.serviceWorker.register(root + "sw.js").catch(() => {}));

  return {
    root,
    pages: () => SITE.pages,
    teacher,
    admin,
    // כפתור "אישרתי" ליד אלמנט (רק במצב ניהול). meta: ראו attach ב-js/approvals.js
    approve(el, meta) { if (admin && el) loadApprovals().then(A => A.attach(el, meta)); },
    loadApprovals,
    loadSheets,
    // מדריך למורה (topics/guide.js) בראש היישום, רק במצב הערות או ניהול. before: האלמנט שלפניו התיבה נכנסת
    async teacherGuide(id, before) {
      if (!teacher || !before) return;
      if (PROJECT.teacherGuide && typeof GUIDE === "undefined") { try { await load("topics/guide.js"); } catch {} }   // teacherGuide ב-engine.json: יש topics/guide.js
      // דפי העבודה של היישום (גם דפים של יישומים אחרים שמתאימים לו)
      await loadSheets();
      const sheets = typeof Worksheet !== "undefined" ? Worksheet.forTopic(id) : [];
      const g = (typeof GUIDE !== "undefined" && GUIDE[id]) || null, t = TOPICS.find(x => x.id === id);
      if ((!g && !sheets.length) || !t) return;
      const prev = (t.prev || []).map(p => TOPICS.find(x => x.id === p)).filter(Boolean).map(x => x.title);
      const ws = sheets.map(s => `<li><span class="ws-kind ${s.kind}">${Worksheet.KIND[s.kind]}</span> <a href="${root}worksheets/sheet.html?id=${s.id}">${s.title}</a>`
        + ` · <a href="${root}worksheets/pdf/${s.id}.pdf" target="_blank">PDF</a> · <a href="${root}worksheets/sheet.html?id=${s.id}&answers=1">תשובות</a>`
        + (s.topic !== id ? ` <small>(מתוך ${(TOPICS.find(x => x.id === s.topic) || {}).title})</small>` : "") + "</li>").join("");
      const el = document.createElement("details");
      el.className = "teacher-guide";
      el.innerHTML = `<summary>📘 מדריך למורה${sheets.length ? " ודפי עבודה" : ""}</summary><div class="tg-body">
        ${g ? `<p><b>מטרה:</b> ${g.goal}</p>
        <p><b>זמן משוער:</b> כ-${g.time} דקות · ${t.steps} עמודים${prev.length ? ` · <b>חומר קודם:</b> ${prev.join(", ")}` : ""}</p>
        <p><b>טעויות נפוצות:</b></p><ul>${g.mistakes.map(m => `<li>${m}</li>`).join("")}</ul>
        ${g.tip ? `<p><b>בכיתה:</b> ${g.tip}</p>` : ""}` : ""}
        ${sheets.length ? `<p><b>דפי עבודה להדפסה:</b></p><ul class="tg-sheets">${ws}</ul>` : ""}
        <p class="tg-note">רק מורים רואים את התיבה הזו (מצב הערות או ניהול). עריכה: topics/guide.js</p></div>`;
      before.before(el);
      if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: "\\(", right: "\\)", display: false }], throwOnError: false });
      else el.querySelectorAll("li, p").forEach(p => p.innerHTML = p.innerHTML    // בלי KaTeX (יישומים עצמאיים): נוסחה כטקסט פשוט
        .replace(/\\\(|\\\)/g, "").replace(/\\cdot/g, "·").replace(/\\ldots/g, "…").replace(/\\frac\{(\w+)\}\{(\w+)\}/g, "$1/$2"));
    },
    // יישום מוצג אם הוא לא מוסתר ומופיע לפחות בדף אחד
    isVisible: id => !hidden(id) && pagesWith(id).length > 0,
    // הדף שאליו היישום "שייך" כרגע: הדף שממנו הגיעו (?from=...), ואם אין — הדף הראשון שבו הוא מופיע
    pageOf(id) {
      const from = new URLSearchParams(location.search).get("from");
      const list = pagesWith(id);
      return (list.find(p => p.id === from) || list[0] || {}).id;
    },
    // היישומים המוצגים בדף מסוים, לפי הסדר
    topicsOf: pageId => ((SITE.pages.find(p => p.id === pageId) || {}).topics || [])
      .filter(id => !hidden(id))
      .map(id => TOPICS.find(t => t.id === id))
      .filter(Boolean),
    // התפריט העליון: דף לכל קבוצת יישומים, ואחריהם הקישורים מ-nav ב-engine.json (teacher: true — רק למורה)
    renderNav(activePage) {
      const nav = document.querySelector(".nav");
      if (!nav) return;
      nav.innerHTML = SITE.pages.map(p =>
        `<a href="${root}index.html?page=${p.id}" class="${p.id === activePage ? "active" : ""}">${p.title}</a>`).join("") +
        (PROJECT.nav || []).filter(n => !n.teacher || teacher)
          .map(n => `<a href="${root}${n.href}" class="${activePage === n.page ? "active" : ""}">${n.title}</a>`).join("");
      nav.setAttribute("aria-label", "תפריט ראשי");
      const cur = nav.querySelector(".active"); if (cur) cur.setAttribute("aria-current", "page");
      if (!document.querySelector(".search-btn")) addSearch(nav);
      frame();
      // בטלפון התפריט נגלל לרוחב: מביאים את הדף הנוכחי לאמצע
      const on = nav.querySelector(".active");
      if (on) { const a = on.getBoundingClientRect(), n = nav.getBoundingClientRect(); nav.scrollLeft += a.left + a.width / 2 - n.left - n.width / 2; }
    }
  };
})();
