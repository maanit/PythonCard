// ===== בונה את כל האתר כקובץ HTML אחד =====
// שימוש:  node tools/build-single.js          → dist/pythoncard.html (כל האתר)
//         node tools/build-single.js build    → dist/pythoncard-build.html (רק היישום build; נפתח ישר בשיעור)
// מדביקים את כל התוכן של הקובץ בגוגל סייט: הוספה ← הטמעה ← הטמעת קוד.
//
// איך זה עובד:
// - כל קבצי האתר (HTML, JS, CSS, גופנים ותמונות) נכנסים לקובץ אחד, בתוך אובייקט FILES.
// - כל דף באתר מוצג בתוך iframe (srcdoc), כך שלכל דף יש סביבה נקייה, כמו באתר הרגיל.
// - בכל דף יש <base> עם כתובת מדומה (FAKE). קישור לכתובת כזו לא יוצא לרשת: הוא מחליף את הדף שב-iframe.
// - טעינת קבצי JS תוך כדי ריצה (החיפוש, השיעורים) מקבלת את הקוד מ-FILES.
// - location.search, location.reload וכו' מוחלפים בקוד בגרסה שמתאימה לדף שבתוך ה-iframe.
// - אם הדפדפן לא מרשה לשמור (localStorage) בתוך ההטמעה, ההתקדמות נשמרת רק עד שסוגרים את הדף, ומוצגת הודעה.
// את האתר עצמו לא משנים: הכלי רק קורא את הקבצים.

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const ONLY = process.argv[2] || null;            // יישום אחד בלבד (לא חובה)
if (ONLY && !fs.existsSync(path.join(ROOT, "topics", ONLY, "index.html"))) { console.error(`אין יישום בשם ${ONLY} (צריך להיות topics/${ONLY}/index.html)`); process.exit(1); }
const OUT = path.join(ROOT, "dist", ONLY ? `pythoncard-${ONLY}.html` : "pythoncard.html");
const START = ONLY ? `topics/${ONLY}/index.html` : "index.html";
const FAKE = "https://pythoncard.local/";
const MIME = { ".woff2": "font/woff2", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp" };

const read = p => fs.readFileSync(path.join(ROOT, p), "utf8");
const exists = p => fs.existsSync(path.join(ROOT, p)) && fs.statSync(path.join(ROOT, p)).isFile();
const dataUrl = p => `data:${MIME[path.extname(p).toLowerCase()] || "application/octet-stream"};base64,${fs.readFileSync(path.join(ROOT, p)).toString("base64")}`;
const join = (base, rel) => path.posix.normalize(path.posix.join(path.posix.dirname(base), rel));

// ----- התאמת קוד JS לסביבה שבתוך ה-iframe -----
function fixJs(code, file) {
  return code
    .replace(/document\.currentScript\.src/g, JSON.stringify(FAKE + file))
    .replace(/location\.href = ([^;]+);/g, "__PC.go($1);")
    .replace(/location\.href/g, "__PC.href")
    .replace(/location\.search/g, "__PC.search")
    .replace(/location\.pathname/g, "__PC.pathname")
    .replace(/location\.reload\(\)/g, "__PC.reload()");
}

// ----- CSS: גופנים ותמונות הופכים ל-data URL -----
function fixCss(css, file) {
  return css.replace(/url\((['"]?)([^'")]+)\1\)/g, (m, q, u) => {
    if (/^(data:|https?:|#)/.test(u)) return m;
    const p = join(file, u.split(/[?#]/)[0]);
    return exists(p) ? `url("${dataUrl(p)}")` : m;
  });
}

// ----- תמונות של יישום: "images/x.png" בקוד של היישום הופך ל-data URL -----
function inlineImages(code, dir) {
  const imgDir = path.join(ROOT, dir, "images");
  if (!fs.existsSync(imgDir)) return code;
  for (const name of fs.readdirSync(imgDir)) {
    const p = `${dir}/images/${name}`;
    if (!MIME[path.extname(name).toLowerCase()]) continue;
    code = code.split(`images/${name}`).join(dataUrl(p));
  }
  return code;
}

// ----- כל קבצי ה-JS (גם אלה שנטענים תוך כדי ריצה) -----
const files = {};
const addJs = p => {
  if (files[p] !== undefined || !exists(p)) return;
  files[p] = inlineImages(fixJs(read(p), p), path.posix.dirname(p));
};
["site.js", "approvals.js", "topics/topics.js"].forEach(addJs);
// יישום אחד: שאר היישומים מוסתרים (לא בדף הבית, לא בחיפוש ולא בקישור "להמשך")
if (ONLY) files["site.js"] += `\nSITE.hidden = (SITE.hidden || []).concat(TOPICS.map(t => t.id).filter(id => id !== ${JSON.stringify(ONLY)}));\n`;
fs.readdirSync(path.join(ROOT, "js")).filter(f => f.endsWith(".js")).forEach(f => addJs("js/" + f));
// יישום אחד (להטמעה): אפשר לעבור בין העמודים גם בלי להשלים את המשימות (בתוך העמוד החשיפה ההדרגתית נשארת)
if (ONLY) {
  const swap = (from, to) => {
    if (!files["js/lesson.js"].includes(from)) { console.error(`js/lesson.js השתנה: לא נמצא ${from}`); process.exit(1); }
    files["js/lesson.js"] = files["js/lesson.js"].replace(from, to);
  };
  swap("const unlocked = i => preview ||", "const unlocked = i => true ||");
  swap(`<button type="button" class="btn next" disabled>`, `<button type="button" class="btn next">`);
}

// ----- הדפים -----
const topicDirs = fs.readdirSync(path.join(ROOT, "topics")).filter(d => exists(`topics/${d}/index.html`) && (!ONLY || d === ONLY));
const pagePaths = ["index.html", ...topicDirs.map(d => `topics/${d}/index.html`)];
topicDirs.forEach(d => fs.readdirSync(path.join(ROOT, "topics", d)).filter(f => f.endsWith(".js")).forEach(f => addJs(`topics/${d}/${f}`)));

// כל קובץ JS ו-CSS נשמר פעם אחת. הדף מבקש אותו בזמן הטעינה (__PC.inc), וכך הוא רץ בדיוק כמו <script src>
const esc = s => s.replace(/<\/script/gi, "<\\/script");
const styles = {};
const pages = {};
for (const p of pagePaths) {
  let html = read(p);
  html = html.replace(/<link[^>]*rel="icon"[^>]*>\s*/g, "");
  html = html.replace(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (m, href) => {
    const f = join(p, href);
    if (!exists(f)) return m;
    if (styles[f] === undefined) styles[f] = fixCss(read(f), f);
    return `<script>__PC.css(${JSON.stringify(f)})</script>`;
  });
  html = html.replace(/<script>([\s\S]*?)<\/script>/g, (m, code) => code.startsWith("__PC.css(") ? m : `<script>${esc(fixJs(code, p))}</script>`);
  html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => {
    const f = join(p, src);
    addJs(f);
    return files[f] !== undefined ? `<script>__PC.inc(${JSON.stringify(f)})</script>` : m;
  });
  html = inlineImages(html, path.posix.dirname(p));
  // יישום אחד (להטמעה): בלי הכותרת של האתר, פחות רווח למעלה, ובסוף השיעור רק "לתחילת השיעור"
  if (ONLY) html = html.replace(/<\/head>/, `<style>
  .site-header { display: none; }
  .lesson-bar { top: 0; }
  .lesson-head { padding-top: 6px; }
  .stepper { padding: 6px 0; }
  .step-card { margin-top: 10px; }
  .finish-actions > a { display: none; }
  .finish-actions .again { background: linear-gradient(135deg, var(--topic), var(--pink)); color: #fff; border: 0; }
</style>\n</head>`);
  // בתחילת ה-head: כתובת הבסיס, וקוד ההכנה של הדף
  html = html.replace(/<head>/, `<head>\n<base href="${FAKE}${p}">\n<script>parent.__PC_PREP(window);</script>`);
  pages[p] = html;
}

// ----- המעטפת: הקובץ שמדביקים בגוגל סייט -----
const json = o => JSON.stringify(o).replace(/</g, "\\u003c");
const shell = `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>PythonCard</title>
<style>
  html, body { margin: 0; height: 100%; background: #f4f6fb; }
  #pc-frame { display: block; width: 100%; height: 100vh; border: 0; }
  #pc-warn { display: none; font: 14px/1.5 system-ui, sans-serif; background: #fff7e6; color: #7c4a03; padding: 6px 12px; text-align: center; }
  #pc-warn button { font: inherit; margin-inline-start: 8px; border: 0; background: none; text-decoration: underline; cursor: pointer; color: inherit; }
</style>
</head>
<body>
<div id="pc-warn">בדפדפן הזה ההתקדמות נשמרת רק עד שסוגרים את הדף.<button type="button" onclick="this.parentNode.style.display='none';window.__PC_FIT()">הבנתי</button></div>
<iframe id="pc-frame" title="PythonCard"></iframe>
<script>
(function () {
  var FAKE = ${json(FAKE)}, FILES = ${json(files)}, STYLES = ${json(styles)}, PAGES = ${json(pages)};
  var frame = document.getElementById("pc-frame"), warn = document.getElementById("pc-warn");
  var cur = { path: ${json(START)}, search: "", hash: "" };

  // שמירה בדפדפן: אם אסור, שומרים בזיכרון עד שסוגרים את הדף
  var store = null, memOnly = false;
  try { localStorage.setItem("pycard-test", "1"); localStorage.removeItem("pycard-test"); store = localStorage; } catch (e) {}
  if (!store) {
    memOnly = true;
    var mem = {};
    store = { getItem: function (k) { return k in mem ? mem[k] : null; }, setItem: function (k, v) { mem[k] = String(v); },
              removeItem: function (k) { delete mem[k]; }, clear: function () { mem = {}; }, key: function (i) { return Object.keys(mem)[i] || null; } };
    Object.defineProperty(store, "length", { get: function () { return Object.keys(mem).length; } });
    warn.style.display = "block";
  }
  window.__PC_FIT = function () { frame.style.height = (window.innerHeight - (warn.style.display === "none" ? 0 : warn.offsetHeight)) + "px"; };
  window.addEventListener("resize", window.__PC_FIT);
  window.__PC_FIT();

  function show(path, search, hash) {
    if (!PAGES[path]) return false;
    cur = { path: path, search: search || "", hash: hash || "" };
    frame.srcdoc = PAGES[path];
    return true;
  }
  // כתובת (יחסית או מדומה) → דף בתוך הקובץ
  function go(url, base) {
    var u = new URL(url, FAKE + (base || cur.path));
    if (u.href.indexOf(FAKE) !== 0) { window.open(u.href, "_blank", "noopener"); return; }
    var p = u.pathname.slice(1) || "index.html";
    if (p.slice(-1) === "/") p += "index.html";
    show(p, u.search, u.hash);
  }

  // רץ בתחילת כל דף שבתוך ה-iframe
  window.__PC_PREP = function (w) {
    var href = FAKE + cur.path + cur.search + cur.hash;
    w.__PC = {
      search: cur.search, pathname: "/" + cur.path, href: href,
      go: function (u) { go(u); }, reload: function () { show(cur.path, cur.search, cur.hash); },
      // מוסיף לדף, בזמן הטעינה, קובץ JS או CSS מתוך הקובץ הזה
      inc: function (p) { w.document.write("<script>" + FILES[p].replace(/<\\/script/gi, "<\\\\/script") + "\\n//# sourceURL=" + p + "<\\/script>"); },
      css: function (p) { w.document.write("<style>" + STYLES[p] + "<\\/style>"); }
    };
    if (memOnly) Object.defineProperty(w, "localStorage", { value: store, configurable: true });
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

    // קישורים: נשארים בתוך הקובץ. קישור חיצוני נפתח בלשונית חדשה
    w.document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      var h = a.href;
      if (/^(blob:|data:|javascript:|mailto:)/.test(h) || a.hasAttribute("download")) return;
      e.preventDefault();
      if (h.indexOf(FAKE) !== 0) { window.open(h, "_blank", "noopener"); return; }
      var u = new URL(h);
      if (u.pathname.slice(1) === cur.path && u.search === cur.search && u.hash) {
        var t = w.document.getElementById(decodeURIComponent(u.hash.slice(1)));
        if (t) t.scrollIntoView();
        return;
      }
      go(h);
    });
    if (cur.hash) w.addEventListener("load", function () {
      var t = w.document.getElementById(decodeURIComponent(cur.hash.slice(1)));
      if (t) t.scrollIntoView();
    });
  };

  // פרמטרים בכתובת של הקובץ (למשל ?notes=1 למצב הערות) עוברים לדף הראשון
  show(${json(START)}, location.search);
})();
</script>
</body>
</html>
`;

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, shell);
console.log(`נוצר: ${path.relative(ROOT, OUT)} (${Math.round(shell.length / 1024)} KB, ${pagePaths.length} דפים, ${Object.keys(files).length} קבצי JS)`);
