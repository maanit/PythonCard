// ⚠ נוצר אוטומטית מ-dev/engine/js/single-file.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:cee0aecf45cc
// ===== קובץ אחד להטמעה בגוגל סייט =====
// בונה את כל האתר (או יישום אחד) כקובץ HTML אחד, שמדביקים בגוגל סייט: הוספה (Insert) ← הטמעה (Embed) ← הטמעת קוד (Embed code).
// משתמשים בו מדף הניהול (admin.html, כפתור "קובץ לגוגל סייט"), או בטרמינל: node ../engine/build-single.js [id]
// SingleFile.build(io, only, extra) → { html, name, pages, scripts }
//   only: null — כל האתר; "<id>" — יישום אחד (ועוד היישומים שב-extra: יישומים שהוא מקשר אליהם, שנבחרו בדף הניהול);
//         { title, notes, items: [{ topic: id } | { sheet: { id, title, kind, topic } }…] } — חבילה: דף פתיחה עם כותרת
//         והערות, ואחריו כרטיסים ליישומים ולדפי העבודה שנבחרו (בסדר של items). כפתור "☰ לרשימה" חוזר לדף הפתיחה.
//   io.text(path) / io.base64(path) — קוראים קובץ של האתר (נתיב מהתיקייה הראשית), או null אם אין כזה.
//   בדפדפן הקבצים נקראים מהשרת המקומי (Live Server), ובטרמינל מהדיסק.
//
// איך הקובץ עובד:
// - כל קבצי האתר (HTML, JS, CSS, גופנים ותמונות) נכנסים לקובץ אחד, בתוך אובייקטים (FILES, STYLES, PAGES).
// - כל דף מוצג בתוך iframe (srcdoc), כך שלכל דף יש סביבה נקייה, כמו באתר הרגיל.
// - בכל דף יש <base> עם כתובת מדומה (FAKE). קישור לכתובת כזו לא יוצא לרשת: הוא מחליף את הדף שב-iframe.
// - iframe בתוך דף (למשל app.html ביישום עצמאי) מקבל גם הוא דף מתוך הקובץ.
// - טעינת קבצי JS תוך כדי ריצה (החיפוש, השיעורים) מקבלת את הקוד מ-FILES.
// - location.search, location.hash, location.reload וכו' מוחלפים בקוד בגרסה שמתאימה לדף שבתוך ה-iframe.
// - אם הדפדפן לא מרשה לשמור (localStorage) בתוך ההטמעה, ההתקדמות נשמרת רק עד שסוגרים את הדף, ומוצגת הודעה.
// אין צורך לדעת מראש אילו קבצים יש: הבונה עוקב אחרי מה שכל דף טוען (<script>, <link>, תמונות ו-load("...")).

const SingleFile = (() => {
  const PROJECT = {"folder":"PythonCard","name":"PythonCard","prefix":"pycard","footerCopy":"© PythonCard. מותר להשתמש באתר בכיתה. אין להעתיק את התוכן לאתר אחר בלי רשות."};
  const SLUG = PROJECT.folder.toLowerCase();
  const FAKE = `https://${SLUG}.local/`;
  const MIME = { ".woff2": "font/woff2", ".woff": "font/woff", ".ttf": "font/ttf", ".svg": "image/svg+xml", ".png": "image/png",
                 ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp" };
  const ext = p => (p.match(/\.[^./]+$/) || [""])[0].toLowerCase();
  const dir = p => p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "";
  // נתיב יחסי לקובץ → נתיב מהתיקייה הראשית
  function join(base, rel) {
    const out = [];
    for (const s of (dir(base) ? dir(base) + "/" : "").concat(rel).split("/")) {
      if (s === "" || s === ".") continue;
      if (s === "..") out.pop(); else out.push(s);
    }
    return out.join("/");
  }

  // ----- התאמת קוד JS לסביבה שבתוך ה-iframe -----
  const fixJs = (code, file) => code
    .replace(/document\.currentScript\.src/g, JSON.stringify(FAKE + file))
    .replace(/location\.href = ([^;]+);/g, "__PC.go($1);")
    .replace(/location\.href/g, "__PC.href")
    .replace(/location\.search/g, "__PC.search")
    .replace(/location\.hash/g, "__PC.hash")
    .replace(/location\.pathname/g, "__PC.pathname")
    .replace(/location\.reload\(\)/g, "__PC.reload()");

  // ----- חבילה: דף הפתיחה (מחליף את דף הבית) -----
  const escHtml = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // ההודעה בתחתית של קובץ להטמעה (יישום אחד או חבילה)
  const OWNERS = "© PythonCard. כל יישום או קישור שייכים לבעליהם.";
  function bundlePage(b) {
    const notes = String(b.notes || "").trim().split(/\n\s*\n/).filter(Boolean)
      .map(p => `<p>${escHtml(p.trim()).replace(/\n/g, "<br>")}</p>`).join("");
    const items = b.items.map(it => it.sheet ? { sheet: it.sheet.id, title: it.sheet.title, kind: it.sheet.kind || "", topic: it.sheet.topic || "" } : { topic: it.topic });
    return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escHtml(b.title)}</title>
  <link rel="stylesheet" href="vendor/fonts/fonts.css">
  <link rel="stylesheet" href="css/style.css">
  <style>
    .bundle-notes { font-size: 1.1rem; max-width: 60em; margin: -4px 0 18px; }
    .bundle-notes p { margin: 0 0 8px; }
    .topic-card .kind { font-size: .9rem; color: var(--muted); }
    .bundle-row-title { font-size: 1.25rem; margin: 18px 0 10px; }
    .bundle-row-title:first-of-type { margin-top: 4px; }
    .bundle-foot { text-align: center; margin: 28px 0 16px; }
  </style>
</head>
<body>
  <main class="container">
    <h1 class="page-title">${escHtml(b.title)}</h1>
    ${notes ? `<div class="bundle-notes">${notes}</div>` : ""}
    <h2 class="bundle-row-title" id="row-topics" hidden>יישומים</h2>
    <section class="topics" id="topic-grid"></section>
    <h2 class="bundle-row-title" id="row-sheets" hidden>תרגילים</h2>
    <section class="topics" id="sheet-grid"></section>
    <p class="bundle-foot muted small-text">${OWNERS}</p>
  </main>
  <script src="topics/topics.js"></script>
  <script src="site.js"></script>
  <script src="js/site.js"></script>
  <script src="js/progress.js"></script>
  <script>
    (async () => {
      const ITEMS = ${JSON.stringify(items).replace(/</g, "\\u003c")};
      // שתי שורות: היישומים, ומתחתם דפי העבודה (כל שורה בסדר שנבחר)
      for (const it of ITEMS.filter(x => !x.sheet).concat(ITEMS.filter(x => x.sheet))) {
        const grid = document.getElementById(it.sheet ? "sheet-grid" : "topic-grid");
        document.getElementById(it.sheet ? "row-sheets" : "row-topics").hidden = false;
        const card = document.createElement("a");
        card.className = "topic-card";
        if (it.sheet) {
          const t = TOPICS.find(x => x.id === it.topic) || {};
          card.style.setProperty("--c", t.color || "#0284c7");
          card.href = "worksheets/sheet.html?id=" + encodeURIComponent(it.sheet);
          card.innerHTML = \`<div class="topic-icon" aria-hidden="true"><svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5h17l9 9v29H12z"/><path d="M29 5v9h9M18 23h14M18 30h14M18 37h9"/></svg></div>
            <h3></h3><p class="kind"></p>\`;
          card.querySelector("h3").textContent = it.title;
          card.querySelector(".kind").textContent = "דף עבודה להדפסה" + (it.kind ? " · " + it.kind : "") + (t.title ? " · " + t.title : "");
        } else {
          const t = TOPICS.find(x => x.id === it.topic);
          if (!t) continue;
          card.style.setProperty("--c", t.color);
          card.href = "topics/" + t.id + "/index.html";
          const done = (await Progress.load(t.id)).steps.length, total = t.steps || 1;
          const pct = Math.min(100, Math.round(done / total * 100));
          const label = done === 0 ? "התחילו ←" : done >= total ? "הושלם" : "המשיכו ←";
          card.innerHTML = \`<div class="topic-icon">\${t.icon}</div><h3>\${t.title}</h3><p>\${t.description || ""}</p>
            <div class="progress"><div class="progress-bar"><div class="progress-fill" style="width:\${pct}%"></div></div>
            <div class="progress-label"><span>\${Math.min(done, total)}/\${total} שלבים</span><b>\${label}</b></div></div>\`;
        }
        grid.appendChild(card);
      }
    })();
  </script>
</body>
</html>
`;
  }

  async function build(io, only, extra) {
    // חבילה: { title, notes, items: [{ topic: id } | { sheet: { id, title, kind, topic } }] }
    const bundle = only && typeof only === "object" ? only : null;
    if (bundle) only = null;
    const embed = !!(only || bundle);   // להטמעה: בלי הכותרת של האתר, ומעבר חופשי בין העמודים
    const cache = {};
    const text = p => p in cache ? cache[p] : (cache[p] = io.text(p).catch(() => null));
    const datas = {};
    const dataUrl = p => p in datas ? datas[p] : (datas[p] = (MIME[ext(p)] ? io.base64(p).catch(() => null) : Promise.resolve(null))
      .then(b => b == null ? null : `data:${MIME[ext(p)]};base64,${b}`));
    const replaceAsync = async (s, re, fn) => {
      const found = [];
      s.replace(re, (...m) => { found.push(fn(...m)); return ""; });
      const out = await Promise.all(found);
      let i = 0;
      return s.replace(re, () => out[i++]);
    };

    // ----- CSS: גופנים ותמונות הופכים ל-data URL -----
    const fixCss = (css, file) => replaceAsync(css, /url\((['"]?)([^'")]+)\1\)/g, async (m, q, u) => {
      if (/^(data:|https?:|#)/.test(u)) return m;
      const d = await dataUrl(join(file, u.split(/[?#]/)[0]));
      return d ? `url("${d}")` : m;
    });
    // ----- תמונות: "images/x.png" (או "../../images/x.png") בקוד הופך ל-data URL -----
    // הנתיב יחסי לתיקייה של הקובץ; בקוד של המנוע (js/) — לתיקייה הראשית.
    const IMG = /(^|[^\w./-])((?:\.\.?\/)*(?:[\w-]+\/)*images\/[\w.-]+\.(?:png|jpe?g|gif|svg|webp))(?=[^\w.-]|$)/g;
    const inlineImages = (code, file) => replaceAsync(code, IMG, async (m, pre, rel) =>
      pre + (await dataUrl(join(file, rel)) || (!rel.startsWith("..") && await dataUrl(join("", rel))) || rel));

    // ----- אילו יישומים -----
    const topicsJs = await text("topics/topics.js");
    if (!topicsJs) throw new Error("לא נמצא הקובץ topics/topics.js");
    const TOPICS = new Function(topicsJs + "\n;return TOPICS;")();
    if (only && !TOPICS.some(t => t.id === only)) throw new Error(`אין יישום בשם ${only}`);
    let topicIds = TOPICS.map(t => t.id).filter(id => !only || id === only);
    // יישום אחד, ואיתו יישומים מקושרים: הקובץ נפתח ביישום, והקישורים אליהם עובדים
    if (only && extra && extra.length) {
      const missing = extra.filter(id => !TOPICS.some(t => t.id === id));
      if (missing.length) throw new Error(`אין יישום בשם ${missing.join(", ")}`);
      topicIds = [only, ...extra.filter(id => id !== only)];
    }
    if (bundle) {
      if (!bundle.items || !bundle.items.length) throw new Error("לא נבחרו יישומים או דפי עבודה.");
      const missing = bundle.items.filter(it => it.topic && !TOPICS.some(t => t.id === it.topic)).map(it => it.topic);
      if (missing.length) throw new Error(`אין יישום בשם ${missing.join(", ")}`);
      bundle.title = String(bundle.title || "").trim() || PROJECT.name;
      topicIds = bundle.items.filter(it => it.topic).map(it => it.topic);
      cache["index.html"] = Promise.resolve(bundlePage(bundle));
    }

    // ----- קבצי JS -----
    const files = {};
    const LOADS = /\bload\(\s*["']([\w./-]+\.js)["']\s*\)/g;   // קבצים שנטענים תוך כדי ריצה, למשל load("js/search.js")
    async function addJs(p) {
      if (p in files) return files[p] !== null;
      files[p] = null;
      const code = await text(p);
      if (code === null) { delete files[p]; return false; }
      files[p] = await inlineImages(fixJs(code, p), p);
      for (const [, f] of code.matchAll(LOADS)) await addJs(f);   // יחסי לתיקייה הראשית (Site.root + file)
      return true;
    }
    for (const p of ["site.js", "topics/topics.js", "js/data-source.js", "js/search.js"]) await addJs(p);
    for (const id of topicIds) await addJs(`topics/${id}/lesson.js`);   // השיעורים נטענים גם לחיפוש
    // קישורים לחומר באתר אחר (ext ב-topics.js) לא יעבדו מתוך הקובץ, ולכן לא מוצגים
    files["site.js"] += "\nSITE.external = {};\n";
    // האישורים (approvals.json): בקובץ אין ממה לקרוא אותם, ולכן הם נכנסים כמשתנה (ראו js/approvals.js)
    let approvalsData = {};
    try { approvalsData = JSON.parse(await text("approvals.json")) || {}; } catch {}
    files["site.js"] += `\nvar APPROVALS = ${JSON.stringify(approvalsData)};\n`;
    // יישום אחד: שאר היישומים מוסתרים (לא בדף הבית, לא בחיפוש ולא בקישור "להמשך")
    if (embed) files["site.js"] += `\nSITE.hidden = (SITE.hidden || []).concat(TOPICS.map(t => t.id).filter(id => !${JSON.stringify(topicIds)}.includes(id)));\n`;

    // ----- הדפים -----
    // כל האתר: דף הבית, היישומים והדפים שבתפריט ובתחתית (בלי דפים למורה).
    // יישום אחד: היישום, ודף הבית (שבו מוצג רק היישום הזה).
    // חבילה: דף הפתיחה, היישומים, ודף העבודה (אם נבחרו דפי עבודה).
    const want = embed ? ["index.html"] : ["index.html",
      ...(PROJECT.nav || []).filter(n => !n.teacher).map(n => n.href),
      ...(PROJECT.footerLinks || []).map(l => l[0])].map(h => h.split(/[?#]/)[0]);
    topicIds.forEach(id => want.push(`topics/${id}/index.html`));
    if (bundle && bundle.items.some(it => it.sheet)) want.push("worksheets/sheet.html");
    const start = only ? `topics/${only}/index.html` : "index.html";

    const esc = s => s.replace(/<\/script/gi, "<\\/script");
    const styles = {}, pages = {};
    for (let i = 0; i < want.length; i++) {
      const p = want[i];
      if (want.indexOf(p) < i) continue;
      let html = await text(p);
      if (html === null || /^\s*$/.test(html)) continue;
      // דברים שלא צריך בתוך הטמעה: סמליל, manifest ותגיות לשיתוף ברשתות
      html = html.replace(/<link[^>]*rel="(?:icon|apple-touch-icon|manifest)"[^>]*>\s*/g, "")
                 .replace(/<meta (?:property="og:|name="twitter:)[^>]*>\s*/g, "");
      html = await replaceAsync(html, /<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, async (m, href) => {
        const f = join(p, href);
        if (styles[f] === undefined) {
          const css = await text(f);
          if (css === null) return m;
          styles[f] = await fixCss(css, f);
        }
        return `<script>__PC.css(${JSON.stringify(f)})</script>`;
      });
      html = html.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => code.startsWith("__PC.css(") ? m : `<script>${esc(fixJs(code, p))}</script>`);
      html = await replaceAsync(html, /<script src="([^"]+)"><\/script>/g, async (m, src) => {
        const f = join(p, src);
        return await addJs(f) ? `<script>__PC.inc(${JSON.stringify(f)})</script>` : m;
      });
      html = await inlineImages(html, p);
      // חלון נמוך (גוגל סייט בטלפון מקטין את גובה ההטמעה): שום דבר לא נשאר קבוע למעלה,
      // ובראש השיעור רק כפתורי העמודים (בלי שם השיעור, פס ההתקדמות ו"לתחילת השיעור"), כדי שיישאר מקום לתוכן
      html = html.replace(/<\/head>/, `<style>
  @media (max-height: 560px) {
    .site-header, .lesson-bar, .stepper-wrap { position: static; }
    .lesson-head { display: none; }
    .stepper { padding: 6px 0; }
    .step-card { margin-top: 8px; }
  }
</style>\n</head>`);
      // יישום אחד (להטמעה): בלי הכותרת של האתר, פחות רווח למעלה, ובסוף השיעור רק "לתחילת השיעור"
      if (embed) html = html.replace(/<\/head>/, `<style>
  .site-header { display: none; }
  .lesson-bar { top: 0; }
  .lesson-head { padding-top: 6px; }
  .stepper { padding: 6px 0; }
  .step-card { margin-top: 10px; }
  .finish-actions > a { display: none; }
  .finish-actions .again { background: linear-gradient(135deg, var(--topic), var(--pink)); color: #fff; border: 0; }
</style>\n</head>`);
      // חבילה, דף עבודה: חוזרים לרשימה בכפתור של הקובץ (אין בו את "כל דפי העבודה")
      if (bundle) html = html.replace(/<\/head>/, `<style>#back { display: none; }</style>\n</head>`);
      // בתחילת ה-head: כתובת הבסיס, וקוד ההכנה של הדף
      html = html.replace(/<head>/, `<head>\n<base href="${FAKE}${p}">\n<script>parent.__PC_PREP(window);</script>`);
      pages[p] = html;
      // יישום עצמאי: הדף מציג את app.html בתוך iframe
      if (/<iframe\b/.test(html) && !want.includes(join(p, "app.html"))) want.push(join(p, "app.html"));
    }
    if (!pages[start]) throw new Error(`לא נמצא הדף ${start}`);

    // יישום אחד (להטמעה): אפשר לעבור בין העמודים גם בלי להשלים את המשימות (בתוך העמוד החשיפה ההדרגתית נשארת)
    // בקובץ להטמעה: בתחתית כל דף רק ההודעה הקצרה
    if (embed && files["js/site.js"]) {
      const from = '`<div class="footer-copy">${PROJECT.footerCopy || ""}</div>`';
      if (!files["js/site.js"].includes(from)) throw new Error("js/site.js השתנה: לא נמצאה ההודעה שבתחתית הדף");
      files["js/site.js"] = files["js/site.js"].replace(from, `\`<div class="footer-copy">${OWNERS}</div>\``);
    }
    if (embed && files["js/lesson.js"]) {
      for (const [from, to] of [["const unlocked = i => preview ||", "const unlocked = i => true ||"],
                                [`<button type="button" class="btn next" disabled>`, `<button type="button" class="btn next">`]]) {
        if (!files["js/lesson.js"].includes(from)) throw new Error(`js/lesson.js השתנה: לא נמצא ${from}`);
        files["js/lesson.js"] = files["js/lesson.js"].replace(from, to);
      }
    }

    // ----- המעטפת: הקובץ שמדביקים בגוגל סייט -----
    const json = o => JSON.stringify(o).replace(/</g, "\\u003c");
    const name = (bundle ? bundle.title : PROJECT.name).replace(/[&<>"]/g, "");
    const html = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${name}</title>
<style>
  html, body { margin: 0; height: 100%; background: #f4f6fb; }
  #pc-frame { display: block; width: 100%; height: 100vh; border: 0; }
  #pc-warn { display: none; font: 14px/1.5 system-ui, sans-serif; background: #fee2e2; color: #b91c1c; padding: 6px 12px; text-align: center; }
  #pc-warn button { font: inherit; margin-inline-start: 8px; border: 0; background: none; text-decoration: underline; cursor: pointer; color: inherit; }
  /* הכפתורים של הקובץ, בפינה השמאלית התחתונה: מסך מלא, לרשימה (בחבילה), חזרה */
  #pc-btns { position: fixed; bottom: 10px; left: 10px; z-index: 10; display: flex; gap: 8px; direction: ltr; }
  #pc-btns button { display: none; height: 44px; border-radius: 22px; border: 0; padding: 0 16px; direction: rtl;
             background: rgba(15, 23, 42, .6); color: #fff; cursor: pointer; font: 600 16px system-ui, sans-serif; box-shadow: 0 2px 8px rgba(0, 0, 0, .25); }
  #pc-btns button:hover, #pc-btns button:focus-visible { background: rgba(15, 23, 42, .85); }
  #pc-full { width: 44px; padding: 0 !important; border-radius: 50% !important; place-items: center; }
</style>
</head>
<body>
<div id="pc-warn">בדפדפן הזה ההתקדמות נשמרת רק עד שסוגרים את הדף.<button type="button" onclick="this.parentNode.style.display='none';window.__PC_FIT()">הבנתי</button></div>
<iframe id="pc-frame" title="${name}" allow="clipboard-write"></iframe>
<div id="pc-btns">
<button id="pc-full" type="button" title="מסך מלא" aria-label="מסך מלא"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>
${bundle ? `<button id="pc-home" type="button">☰ לרשימה</button>\n` : ""}<button id="pc-back" type="button" title="חזרה לדף הקודם">→ חזרה</button>
</div>
<script>
(function () {
  var FAKE = ${json(FAKE)}, FILES = ${json(files)}, STYLES = ${json(styles)}, PAGES = ${json(pages)};
  var frame = document.getElementById("pc-frame"), warn = document.getElementById("pc-warn");
  var cur = { path: ${json(start)}, search: "", hash: "" };

  // שמירה בדפדפן: אם אסור, שומרים בזיכרון עד שסוגרים את הדף
  var store = null, memOnly = false;
  try { localStorage.setItem("${PROJECT.prefix}-test", "1"); localStorage.removeItem("${PROJECT.prefix}-test"); store = localStorage; } catch (e) {}
  if (!store) {
    memOnly = true;
    var mem = {};
    store = { getItem: function (k) { return k in mem ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); },
              removeItem: function (k) { delete mem[k]; }, clear: function () { mem = {}; }, key: function (i) { return Object.keys(mem)[i] || null; } };
    Object.defineProperty(store, "length", { get: function () { return Object.keys(mem).length; } });
    warn.style.display = "block";
  }
  // הקובץ הוא תמיד לתלמידים: בלי מצב ניהול ובלי מצב הערות, גם אם הם דלוקים בדפדפן הזה
  var MODES = ["${PROJECT.prefix}-admin", "${PROJECT.prefix}-notes-mode"];
  var noMode = function (k) { return MODES.indexOf(String(k)) >= 0; };
  var safe = { getItem: function (k) { return noMode(k) ? null : store.getItem(k); },
               setItem: function (k, v) { if (!noMode(k)) store.setItem(k, v); },
               removeItem: function (k) { store.removeItem(k); }, clear: function () { store.clear(); },
               key: function (i) { return store.key(i); } };
  Object.defineProperty(safe, "length", { get: function () { return store.length; } });
  var noModeSearch = function (s) {
    var q = new URLSearchParams(s); q.delete("admin"); q.delete("notes");
    return q.toString() ? "?" + q.toString() : "";
  };
  window.__PC_FIT = function () { frame.style.height = (window.innerHeight - (warn.style.display === "none" ? 0 : warn.offsetHeight)) + "px"; };
  window.addEventListener("resize", window.__PC_FIT);
  window.__PC_FIT();

  // ----- כפתור "מסך מלא" (רק בתוך הטמעה, למשל בגוגל סייט, שם החלון קטן — בעיקר בטלפון) -----
  // אם ההטמעה מרשה מסך מלא: כל הקובץ על כל המסך (ולחיצה נוספת יוצאת).
  // אחרת (למשל באייפון): אותו קובץ נפתח בלשונית חדשה, באותו עמוד. ההתקדמות נשמרת, כי זו אותה כתובת אתר.
  var full = document.getElementById("pc-full");
  var framed = true;
  try { framed = window.top !== window; } catch (e) {}
  if (framed && !window.__PC_START) full.style.display = "grid";
  function openTab() {
    var root = document.documentElement.cloneNode(true);
    var f = root.querySelector("#pc-frame");
    f.removeAttribute("srcdoc"); f.removeAttribute("style");
    root.querySelector("#pc-warn").removeAttribute("style");
    root.querySelector("#pc-full").removeAttribute("style");
    root.querySelector("#pc-back").removeAttribute("style");
    var s = document.createElement("script");
    s.textContent = "window.__PC_START = JSON.parse(decodeURIComponent(" + JSON.stringify(encodeURIComponent(JSON.stringify(cur))) + "));";
    root.querySelector("head").appendChild(s);
    var url = URL.createObjectURL(new Blob(["<!DOCTYPE html>" + root.outerHTML], { type: "text/html" }));
    if (!window.open(url, "_blank")) {
      warn.firstChild.textContent = "הדפדפן לא הרשה לפתוח לשונית חדשה.";
      warn.style.display = "block"; window.__PC_FIT();
    }
  }
  full.addEventListener("click", function () {
    if (document.fullscreenElement) { document.exitFullscreen(); return; }
    if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(openTab);
      return;
    }
    openTab();
  });
  document.addEventListener("fullscreenchange", function () {
    full.title = full.ariaLabel = document.fullscreenElement ? "יציאה ממסך מלא" : "מסך מלא";
  });

  // כתובת → { path, search, hash } של דף בתוך הקובץ (או null: כתובת חיצונית)
  function parse(url, base) {
    var u = new URL(url, base);
    if (u.href.indexOf(FAKE) !== 0) return null;
    var p = u.pathname.slice(1) || "index.html";
    if (p.slice(-1) === "/") p += "index.html";
    return { path: p, search: u.search, hash: u.hash };
  }
  var home = document.getElementById("pc-home"), back = document.getElementById("pc-back"), START = ${json(start)};
  // הדפים הקודמים, לכפתור "חזרה" (למשל אחרי מעבר ליישום מקושר). דף הפתיחה מתחיל רשימה חדשה
  var trail = [], shown = false;
  function show(loc, isBack) {
    if (!PAGES[loc.path]) return false;
    if (shown && !isBack && (loc.path !== cur.path || loc.search !== cur.search)) trail.push(cur);
    if (loc.path === START && !loc.search) trail = [];
    shown = true;
    cur = loc;
    frame.srcdoc = PAGES[loc.path];
    if (home) home.style.display = loc.path === START ? "none" : "block";
    back.style.display = trail.length ? "block" : "none";
    return true;
  }
  if (home) home.addEventListener("click", function () { show({ path: START, search: "", hash: "" }); });
  back.addEventListener("click", function () { if (trail.length) show(trail.pop(), true); });
  // מעבר דף בחלון הראשי. כתובת חיצונית נפתחת בלשונית חדשה
  function go(url, base) {
    var loc = parse(url, base || FAKE + cur.path);
    if (!loc) { window.open(new URL(url, base || FAKE + cur.path).href, "_blank", "noopener"); return; }
    // דף שלא נכנס לקובץ (למשל יישום שלא נבחר לחבילה): חוזרים לדף הפתיחה
    if (!show(loc)) show({ path: START, search: "", hash: "" });
  }

  // רץ בתחילת כל דף שבתוך הקובץ. loc: איזה דף זה. reload: טעינה מחדש של הדף
  function prep(w, loc, reload) {
    var base = FAKE + loc.path;
    loc = { path: loc.path, search: noModeSearch(loc.search), hash: loc.hash };
    w.__PC = {
      search: loc.search, hash: loc.hash, pathname: "/" + loc.path, href: base + loc.search + loc.hash,
      go: function (u) { go(u, base); }, reload: reload,
      // מוסיף לדף, בזמן הטעינה, קובץ JS או CSS מתוך הקובץ הזה
      inc: function (p) { w.document.write("<script>" + FILES[p].replace(/<\\/script/gi, "<\\\\/script") + "\\n//# sourceURL=" + p + "<\\/script>"); },
      css: function (p) { w.document.write("<style>" + STYLES[p] + "<\\/style>"); }
    };
    Object.defineProperty(w, "localStorage", { value: safe, configurable: true });
    // קבצי JS שנטענים תוך כדי ריצה: הקוד מגיע מ-FILES
    var orig = w.Node.prototype.appendChild;
    w.Node.prototype.appendChild = function (n) {
      if (n && n.tagName === "SCRIPT" && n.src && n.src.indexOf(FAKE) === 0) {
        var p = n.src.slice(FAKE.length).split(/[?#]/)[0], code = FILES[p];
        if (code === undefined) { setTimeout(function () { n.onerror && n.onerror(new w.Event("error")); }); return n; }
        var s = w.document.createElement("script");
        s.textContent = code + "\\n//# sourceURL=" + p;
        var r = orig.call(this, s);
        setTimeout(function () { n.onload && n.onload(new w.Event("load")); });
        return r;
      }
      return orig.call(this, n);
    };
    // iframe בתוך הדף (למשל app.html): מקבל דף מתוך הקובץ
    var src = Object.getOwnPropertyDescriptor(w.HTMLIFrameElement.prototype, "src");
    Object.defineProperty(w.HTMLIFrameElement.prototype, "src", {
      configurable: true, get: function () { return src.get.call(this); },
      set: function (v) {
        var l = parse(v, base);
        if (!l || !PAGES[l.path]) return src.set.call(this, v);
        this.__pcLoc = l;
        this.srcdoc = PAGES[l.path];
      }
    });
    w.__PC_PREP = function (cw) {
      var f = [].filter.call(w.document.getElementsByTagName("iframe"), function (x) { return x.contentWindow === cw; })[0];
      if (f && f.__pcLoc) prep(cw, f.__pcLoc, function () { f.srcdoc = PAGES[f.__pcLoc.path]; });
    };

    // קישורים: נשארים בתוך הקובץ. קישור חיצוני נפתח בלשונית חדשה
    w.document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      var h = a.href;
      if (/^(blob:|data:|javascript:|mailto:)/.test(h) || a.hasAttribute("download")) return;
      e.preventDefault();
      var l = parse(h, base);
      if (!l) { window.open(h, "_blank", "noopener"); return; }
      if (l.path === loc.path && l.search === loc.search && l.hash) {
        var t = w.document.getElementById(decodeURIComponent(l.hash.slice(1)));
        if (t) t.scrollIntoView();
        return;
      }
      go(h, base);
    });
    if (loc.hash) w.addEventListener("load", function () {
      var t = w.document.getElementById(decodeURIComponent(loc.hash.slice(1)));
      if (t) t.scrollIntoView();
    });
  }
  window.__PC_PREP = function (w) { prep(w, cur, function () { show(cur); }); };

  show(window.__PC_START || { path: ${json(start)}, search: "", hash: "" });
})();
</script>
</body>
</html>
`;
    const fileName = bundle ? bundle.title.replace(/[\\/:*?"<>|]+/g, " ").trim() + ".html" : `${SLUG}${only ? "-" + only : ""}.html`;
    return { html, name: fileName, pages: Object.keys(pages).length, scripts: Object.keys(files).length };
  }

  // ----- בדפדפן: קריאת הקבצים מהשרת המקומי -----
  const browserIo = root => ({
    text: p => fetch(root + p, { cache: "no-store" }).then(r => r.ok ? r.text() : null),
    base64: p => fetch(root + p, { cache: "no-store" }).then(r => r.ok ? r.blob() : null).then(b => b && new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result).split(",")[1] || "");
      fr.onerror = () => rej(fr.error);
      fr.readAsDataURL(b);
    }))
  });

  return { build, browserIo, FAKE };
})();

if (typeof module !== "undefined") module.exports = SingleFile;
