// ⚠ נוצר אוטומטית מ-dev/engine/js/practice.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:72ebf1b5e0fc
// ===== שאלות בקיאות ועזרי תצוגה =====
// createQuestion(q, onPass) בונה כרטיס שאלה: הקלדת מספר או בחירה מתוך אפשרויות,
// עם רמז, משוב מיידי, והצגת פתרון אחרי שני ניסיונות שגויים.

// הצגת נוסחאות KaTeX בתוך אלמנט.
// בפרויקט בלי KaTeX (למשל PythonCard ו-SWonHW): חישוב פשוט (\times, \div, \approx, {,} ...) מוצג כטקסט רגיל, משמאל לימין,
// כדי שלא יופיעו על המסך סימני הקוד \( \times \).
function renderMath(node) {
  if (!node) return;
  if (window.renderMathInElement) {
    renderMathInElement(node, {
      delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }],
      throwOnError: false
    });
  } else renderMathLite(node);
}
const MATH_LITE = [
  [/\\times/g, "×"], [/\\div/g, "÷"], [/\\cdot/g, "·"], [/\\approx/g, "≈"], [/\\neq/g, "≠"],
  [/\\leq?/g, "≤"], [/\\geq?/g, "≥"], [/\\pm/g, "±"], [/\\%/g, "%"], [/\{,\}/g, ","],
  [/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "$1/$2"], [/\\sqrt\{([^{}]*)\}/g, "√$1"], [/\\text\{([^{}]*)\}/g, "$1"],
  [/\\[,;:! ]/g, " "], [/\^\{([^{}]*)\}/g, "^$1"], [/[{}]/g, ""], [/(^|[\s(=])-(?=\d)/g, "$1−"]
];
function renderMathLite(node) {
  const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
  const found = [];
  while (walker.nextNode()) if (/\\[(\[]/.test(walker.currentNode.nodeValue)) found.push(walker.currentNode);
  found.forEach(t => {
    const frag = document.createDocumentFragment();
    t.nodeValue.split(/(\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/).forEach((part, i) => {
      if (i % 2 === 0) { if (part) frag.appendChild(document.createTextNode(part)); return; }
      const span = document.createElement("span");
      span.className = "math-lite";
      span.dir = "ltr";
      span.textContent = MATH_LITE.reduce((s, [re, to]) => s.replace(re, to), part.slice(2, -2)).replace(/\s+/g, " ").trim();
      frag.appendChild(span);
    });
    t.replaceWith(frag);
  });
}

// calcLines (פתרון שלב אחר שלב) נמצא ב-js/data-source.js: השיעורים משתמשים בו כבר כשהם נטענים, גם בדפים שאין בהם את הקובץ הזה (חיפוש, ניהול).

// הופך את מה שהתלמיד הקליד למספר. מקבל: 3, -2, 2.5, 1/2
function parseNumber(text) {
  const s = String(text).trim().replace(/[−–]/g, "-").replace(/,/g, ".").replace(/\s+/g, "");
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) {
    const [a, b] = s.split("/").map(Number);
    return b === 0 ? NaN : a / b;
  }
  return s === "" ? NaN : Number(s);
}

// שאלה פתוחה שבה כותבים רשימת מספרים (q.numbers): תגובה שמחשבת את מה שנכתב.
// spec: { count, mean, range, distinct: true, not: [0, 10] } — כל תנאי אופציונלי
function numbersResponse(spec, text) {
  const xs = (String(text).replace(/[−–]/g, "-").match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  if (!xs.length) return "";
  const f = v => v < 0 ? `(${v})` : String(v), list = xs.map(f).join(" + ");
  const out = [], bad = [];
  if (spec.count && xs.length !== spec.count) bad.push(`כתבתם ${xs.length} מספרים, וצריך ${spec.count}.`);
  if (spec.mean !== undefined) {
    const sum = xs.reduce((a, b) => a + b, 0), m = sum / xs.length;
    out.push(`הסכום: \\(${list} = ${sum}\\).<br>הממוצע: \\(\\frac{${sum}}{${xs.length}} = ${Math.round(m * 100) / 100}\\).`);
    if (Math.abs(m - spec.mean) > 1e-9) bad.push(`הממוצע צריך להיות ${spec.mean}` + (spec.count ? `, כלומר הסכום צריך להיות \\(${spec.count} \\cdot ${spec.mean} = ${spec.count * spec.mean}\\).` : "."));
  }
  if (spec.range !== undefined) {
    const hi = Math.max(...xs), lo = Math.min(...xs), r = hi - lo;
    out.push(`הגדול ביותר \\(${hi}\\), הקטן ביותר \\(${lo}\\).<br>הטווח: \\(${hi} - ${f(lo)} = ${r}\\).`);
    if (r !== spec.range) bad.push(`הטווח צריך להיות ${spec.range}.`);
  }
  if (spec.distinct && new Set(xs).size !== xs.length) bad.push("יש מספרים שחוזרים. כל המספרים צריכים להיות שונים.");
  const used = (spec.not || []).filter(v => xs.includes(v));
  if (used.length) bad.push(`כתבתם ${used.join(" ו-")}, ואף מספר לא צריך להיות ${spec.not.join(" או ")}.`);
  return out.join("<br>") + "<br>" + (bad.length ? bad.join(" ") + " תקנו ושלחו שוב." : "✓ המספרים שכתבתם מתאימים לכל התנאים.");
}

// ביטוי אלגברי שהתלמידים מקלידים (שאלה מסוג "expr"). מקבל: 3x+2, 2(x-1), 3·a, x^2, x², 6:2
// מחזיר { f(env), terms, paren } או null אם אי אפשר לקרוא. terms: מספר האיברים ברמה העליונה
function parseExpr(text, vars = ["x"]) {
  const s = String(text).replace(/[−–]/g, "-").replace(/[·×]/g, "*").replace(/:/g, "/").replace(/²/g, "^2").replace(/³/g, "^3").replace(/,/g, ".").replace(/\s+/g, "");
  const toks = s.match(/\d+(?:\.\d+)?|[a-zA-Z]|[-+*/^()]/g);
  if (!s || !toks || toks.join("") !== s) return null;
  if (toks.some(t => /^[a-zA-Z]$/.test(t) && !vars.includes(t))) return null;
  let i = 0, terms = 1;
  const peek = () => toks[i], eat = () => toks[i++];
  const isAtomStart = t => t !== undefined && (/^[\d.]/.test(t) || /^[a-zA-Z]$/.test(t) || t === "(");
  function expr(top) {
    let f = term();
    while (peek() === "+" || peek() === "-") { const op = eat(), g = term(), a = f; if (top) terms++; f = op === "+" ? e => a(e) + g(e) : e => a(e) - g(e); }
    return f;
  }
  function term() {
    let f = factor();
    for (;;) {
      const t = peek();
      if (t === "*" || t === "/") { eat(); const g = factor(), a = f; f = t === "*" ? e => a(e) * g(e) : e => a(e) / g(e); }
      else if (isAtomStart(t)) { const g = power(), a = f; f = e => a(e) * g(e); }   // כפל בלי סימן: 3x, 2(x+1)
      else return f;
    }
  }
  function factor() {
    if (peek() === "-") { eat(); const g = factor(); return e => -g(e); }
    if (peek() === "+") { eat(); return factor(); }
    return power();
  }
  function power() {
    const b = atom();
    if (peek() === "^") { eat(); const p = factor(); return e => Math.pow(b(e), p(e)); }
    return b;
  }
  function atom() {
    const t = eat();
    if (t === undefined) throw 0;
    if (t === "(") { const f = expr(false); if (eat() !== ")") throw 0; return f; }
    if (/^[\d.]/.test(t)) { const v = Number(t); return () => v; }
    if (/^[a-zA-Z]$/.test(t)) return e => e[t];
    throw 0;
  }
  try {
    const f = expr(true);
    if (i !== toks.length) return null;
    return { f, terms, paren: s.includes("(") };
  } catch { return null; }
}
// האם שני ביטויים שווים לכל ערך של המשתנים (בודקים בכמה ערכים)
function sameExpr(a, b, vars = ["x"]) {
  const pts = [1.37, -2.71, 0.53, 3.19, -0.83];
  return pts.every((v, k) => {
    const env = {}; vars.forEach((n, j) => { env[n] = pts[(k + 2 * j) % pts.length] + j * 0.29; });
    const x = a.f(env), y = b.f(env);
    return isFinite(x) && isFinite(y) && Math.abs(x - y) <= 1e-7 * Math.max(1, Math.abs(y));
  });
}

// באיזה רביע הנקודה: 1 עד 4, או 0 אם היא על אחד הצירים
function quadrantOf([x, y]) {
  return x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : x > 0 && y < 0 ? 4 : 0;
}
const QUADRANT_NAMES = ["", "הראשון", "השני", "השלישי", "הרביעי"];
const isSwapped = (p, target) => p[0] === target[1] && p[1] === target[0] && p[0] !== p[1];
// יחס שווה: אותו יחס אחרי כפל או חילוק של שני הצדדים באותו מספר
const isEquivRatio = (p, t) => p[0] > 0 && p[1] > 0 && p[0] * t[1] === p[1] * t[0];
const ratioGcd = (a, b) => b ? ratioGcd(b, a % b) : a;
// תגובה לתשובה נכונה ב-equiv, כשכתבו יחס שווה ולא בדיוק את answer: מה עשו כדי להגיע אליו
function equivResponse(p, t) {
  if (p[0] === t[0]) return "";
  const r = `\\(${t[0]}:${t[1]} = ${p[0]}:${p[1]}\\)`;
  const reduced = Number.isInteger(p[0]) && Number.isInteger(p[1]) && ratioGcd(p[0], p[1]) === 1;
  if (t[0] % p[0] === 0) return `חילקתם את שני הצדדים ב-${t[0] / p[0]}${reduced ? " והגעתם ליחס המצומצם" : ""}: ${r}.`;
  if (p[0] % t[0] === 0) return `כפלתם את שני הצדדים ב-${p[0] / t[0]}: ${r}.`;
  return `כתבתם יחס שווה${reduced ? ", ואפילו מצומצם" : ""}: ${r}.`;
}
const ORDER_RULE ="הפכתם את הסדר. בזוג סדור המספר הראשון הוא התנועה האופקית, והמספר השני הוא התנועה האנכית.";

// שאלה יכולה לכלול מערכת צירים להתנסות (q.plane):
//   q.plane = { range, points: [{ xy: [x, y], label, color }], scratch: true }
//   scratch — התלמידים יכולים לסמן נקודות משלהם כדי לבדוק לפני שעונים
//   choiceLines — בשאלת בחירה: הישר שמצויר כשבוחרים תשובה, לפי סדר התשובות. למשל [{ x: 5 }, { y: 5 }, null]
//   answerLines — ישרים שמצוירים אחרי שעונים. למשל [{ x: 2 }]
// שאלה מסוג "pair": מזינים שני מספרים לתוך סוגריים מוכנים.
//   answer: [x, y]  או  accept: { quadrant: 3 }
//   sep: ":" — התשובה היא יחס, למשל 1:3 (בלי סוגריים)
//   labels: ["...", "..."] — במקום סוגריים, שתי תיבות עם כיתוב
// שאלה מסוג "plot": עונים בסימון נקודה על מערכת הצירים.
//   answer: [x, y]  או  accept: { quadrant: 3 }  /  { x: 0 }  /  { y: 0 }
function createQuestion(q, onPass, alreadyPassed = false) {
  const box = document.createElement("div");
  box.className = "question";
  const isPlot = q.kind === "plot";
  const P = q.plane || (isPlot ? {} : null);

  const answerUI = q.kind === "multi"
    ? `<div class="choices multi">${q.choices.map((c, i) => `<button type="button" class="choice" data-i="${i}"><span class="box"></span>${c}</button>`).join("")}</div>`
    : q.kind === "choice"
    ? `<div class="choices">${q.choices.map((c, i) => `<button type="button" class="choice" data-i="${i}">${c}</button>`).join("")}</div>`
    : isPlot ? ""
    : q.kind === "open"
    ? `<input type="text" class="answer-input wide" placeholder="כתבו את התשובה שלכם" autocomplete="off" aria-label="התשובה">`
    : q.kind === "pair"
    ? (q.labels
      ? `<div class="labeled-inputs">${q.labels.map(l => `<label><span>${l}</span><input type="text" class="answer-input" autocomplete="off"></label>`).join("")}</div>`
      : q.sep
      ? `<div class="pair-input ratio-input"><input type="text" class="answer-input" autocomplete="off" aria-label="המספר הראשון ביחס"><span>${q.sep}</span><input type="text" class="answer-input" autocomplete="off" aria-label="המספר השני ביחס"></div>`
      : `<div class="pair-input"><span>(</span><input type="text" class="answer-input" autocomplete="off" aria-label="המספר הראשון, x"><span>,</span><input type="text" class="answer-input" autocomplete="off" aria-label="המספר השני, y"><span>)</span></div>`)
    : q.kind === "expr"
    ? `<input type="text" class="answer-input expr-input" dir="rtl" placeholder="${(q.placeholder || "למשל 3x+2").replace(/למשל (.+)$/, "למשל ⁦$1⁩")}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="הביטוי">${/\^/.test(q.answer) ? `<button type="button" class="btn ghost sq-key" aria-label="חזקה שנייה">²</button>` : ""}`
    : q.unit   // יחידה ליד התשובה, למשל unit: "%" (מימין לשדה)
    ? `<span class="answer-unit-wrap"><span class="answer-unit">${q.unit}</span><input type="text" class="answer-input" placeholder="התשובה" autocomplete="off" enterkeyhint="done" aria-label="התשובה"></span>`
    : `<input type="text" class="answer-input" placeholder="התשובה" autocomplete="off" enterkeyhint="done" aria-label="התשובה">`;

  const main = `
    <div class="q-label">${q.label || "❓ שאלה"}</div>
    <p class="q-text">${q.question}</p>
    ${q.line ? `<div class="q-line"></div>` : ""}
    <div class="answer-row">
      ${answerUI}
      <div class="q-buttons">
        <button type="button" class="btn check">${q.kind === "open" ? "שליחה" : "בדיקה"}</button>
        ${q.hint ? `<button type="button" class="btn ghost hint-btn">💡 רמז</button>` : ""}
      </div>
    </div>
    <div class="hint">${q.hint}</div>
    <div class="feedback"></div>`;

  if (P) {
    box.classList.add("has-plane");
    box.innerHTML = `<div class="q-split">
        <div class="q-main">${main}</div>
        <div class="q-plane"><svg class="graph clickable"></svg>
          <div class="q-plane-help">${isPlot ? `לחצו על ${P.background ? "הבלטות" : "מערכת הצירים"} כדי לסמן נקודה. לחיצה במקום אחר מזיזה אותה.` : "אפשר לסמן כאן נקודות כדי לבדוק, לפני שעונים."}</div>
          ${isPlot ? "" : `<button type="button" class="link-btn q-clear">ניקוי הסימונים</button>`}
        </div></div>`;
  } else {
    box.innerHTML = main;
  }

  const feedback = box.querySelector(".feedback");
  const inputs = [...box.querySelectorAll(".answer-input")], input = inputs[0];
  let selected = null, wrong = 0, done = false, sent = false;

  // ----- מערכת הצירים של השאלה -----
  let mine = null, scratch = [], drawPlane = () => {};
  if (P) {
    const range = P.range || { xmin: 0, xmax: 6, ymin: 0, ymax: 6 };
    const plane = new Plane(box.querySelector(".q-plane svg"), range);
    drawPlane = () => {
      plane.clear(P.background);
      const line = P.choiceLines && selected !== null && P.choiceLines[selected];
      if (line) plane.axisLine(line);
      if (done) (P.answerLines || []).forEach(l => plane.axisLine(l));
      // נקודה נתונה שהתלמידים סימנו או כתבו: מציגים אותה פעם אחת, עם השם והשיעורים
      const given = mine && (P.points || []).find(p => p.xy[0] === mine[0] && p.xy[1] === mine[1]);
      (P.points || []).forEach(p => p !== given && plane.point(p.xy[0], p.xy[1], p.color || "#64748b", 7, p.label));
      scratch.forEach(p => plane.point(p[0], p[1], "#a5b4fc", 6));
      if (mine) plane.point(mine[0], mine[1], done ? "#16a34a" : isPlot ? "var(--topic)" : "#e11d48", 8, P.background ? "" : `${given ? given.label || "" : ""}(${mine[0]}, ${mine[1]})`);
    };
    box.querySelector(".q-plane svg").addEventListener("click", e => {
      if (done && isPlot) return;
      const pt = plane.toPlane(e.clientX, e.clientY);
      const x = Math.round(pt.x), y = Math.round(pt.y);
      if (x < range.xmin || x > range.xmax || y < range.ymin || y > range.ymax) return;
      if (isPlot) mine = [x, y];
      else {
        const i = scratch.findIndex(p => p[0] === x && p[1] === y);
        if (i >= 0) scratch.splice(i, 1); else scratch.push([x, y]);
      }
      drawPlane();
    });
    const clr = box.querySelector(".q-clear");
    if (clr) clr.addEventListener("click", () => { scratch = []; drawPlane(); });
    drawPlane();
  }

  // ציר מספרים להתנסות ליד השאלה: q.line = { min, max, start, target }
  //   target — המקום שאליו הציפור צריכה להגיע (ברירת מחדל: התשובה).
  //   כשהציפור מגיעה ל-target מבקשים לכתוב את המספר; אחרי תשובה מדגימים את התנועה צעד אחר צעד.
  let lineApi = null;
  const lineTarget = q.line ? (q.line.target ?? (q.kind === "number" ? q.answer : undefined)) : undefined;
  if (q.line && typeof Widgets !== "undefined") {
    lineApi = Widgets["number-line"](box.querySelector(".q-line"), {
      orientation: "horizontal", ...q.line, compact: true,
      onMove: p => {
        if (done || lineTarget === undefined || p !== lineTarget) return;
        feedback.className = "feedback show info";
        feedback.innerHTML = q.line.atTarget || "הציפור במקום הנכון. עכשיו כתבו את המספר בתשובה.";
        if (input) input.focus();
      }
    }, () => {}, false);
  }

  // תיבת ביטוי: ההסבר (placeholder) מימין לשמאל, והביטוי עצמו משמאל לימין
  if (q.kind === "expr") input.addEventListener("input", () => { input.dir = input.value ? "ltr" : "rtl"; });
  // כפתור ² (כשהתשובה כוללת חזקה): קשה להקליד ^ בטלפון. מוסיף ² במקום של הסמן
  const sqKey = box.querySelector(".sq-key");
  if (sqKey) sqKey.addEventListener("click", () => {
    const i = input.selectionStart ?? input.value.length, j = input.selectionEnd ?? i;
    input.value = input.value.slice(0, i) + "²" + input.value.slice(j); input.dir = "ltr";
    input.focus(); input.setSelectionRange(i + 1, i + 1);
  });

  const multi = new Set();
  box.querySelectorAll(".choice").forEach(btn => btn.addEventListener("click", () => {
    if (done) return;
    const i = Number(btn.dataset.i);
    if (q.kind === "multi") {
      multi.has(i) ? multi.delete(i) : multi.add(i);
      btn.classList.toggle("selected", multi.has(i));
      return;
    }
    box.querySelectorAll(".choice").forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    selected = i;
    drawPlane();
  }));

  function markChoices() {
    inputs.forEach(el => { el.disabled = true; });
    box.querySelectorAll(".choice").forEach(b => {
      b.disabled = true;
      const c = q.choices[b.dataset.i];
      if (q.kind === "multi" ? q.answer.includes(c) : (!q.open && c === q.answer)) b.classList.add("correct");
    });
  }

  // תשובה שהיא נקודה (סימון או זוג סדור)
  function pointOk(p) {
    const a = q.accept;
    if (q.equiv && q.answer) return isEquivRatio(p, q.answer);
    // unordered: שני מספרים בלי סדר (למשל שני הפתרונות של משוואה)
    if (q.unordered && q.answer) return (p[0] === q.answer[0] && p[1] === q.answer[1]) || (p[0] === q.answer[1] && p[1] === q.answer[0]);
    if (!a) return p[0] === q.answer[0] && p[1] === q.answer[1];
    if (a.quadrant) return quadrantOf(p) === a.quadrant;
    if (a.x !== undefined) return p[0] === a.x;
    if (a.y !== undefined) return p[1] === a.y;
    return false;
  }
  // תגובה לנקודה שגויה, כשיש מה לומר עליה
  function pointResponse(p) {
    if (P && P.background) return `כדי להגיע לשם הולכים ${p[0]} ימינה ו-${p[1]} למעלה. נסו שוב.`;   // עוד לא למדו על זוג סדור
    if (q.answer && isSwapped(p, q.answer)) return q.sep ? "החלפתם בין שני המספרים. בדקו מה כתוב ראשון בשאלה." : q.labels ? "החלפתם בין שני הצירים. בדקו איזה ציר אופקי ואיזה ציר אנכי." : ORDER_RULE;
    if (q.sep && !q.labels && q.answer && p[0] > q.answer[0] && isEquivRatio(p, q.answer)) return "היחס הזה שווה ליחס הנכון, אבל אפשר לכתוב אותו במספרים קטנים יותר. נסו למצוא אותם.";
    if (q.accept && q.accept.quadrant) {
      const n = quadrantOf(p), name = `הנקודה \\((${p[0]}, ${p[1]})\\) נמצאת `;
      return name + (n ? `ברביע ${QUADRANT_NAMES[n]}.` : "על ציר, ולא בתוך רביע.") + " נסו שוב.";
    }
  }

  function pass(revealed, response) {
    done = true;
    box.classList.add(revealed ? "revealed" : "passed");
    feedback.className = "feedback show " + (revealed ? "info" : "ok");
    feedback.innerHTML = q.open ? (response || "") + (q.explanation ? " " + q.explanation : "")
      : (revealed ? "📖 הפתרון: " : "🎉 נכון! ") + (response ? response + " " : "") + q.explanation;
    markChoices();
    if (isPlot && revealed) mine = [...q.answer];
    if (q.kind === "pair" && revealed) { inputs.forEach((el, i) => { el.value = q.answer[i]; }); mine = null; }
    drawPlane();
    renderMath(feedback);
    if (lineApi && lineTarget !== undefined && !alreadyPassed) lineApi.hop(q.line.start ?? 0, lineTarget);
    onPass && onPass(q.id);
  }

  function check() {
    if (done) return;
    let correct, response;
    // שאלה פתוחה: אין תשובה נכונה או שגויה. אחרי שכותבים משהו מוצגת תגובה (q.response)
    // אפשר לתקן את התשובה ולשלוח שוב; ההתקדמות נרשמת בשליחה הראשונה
    if (q.kind === "open") {
      if (!input.value.trim()) { feedback.className = "feedback show bad"; feedback.textContent = "כתבו מה אתם חושבים."; return; }
      const first = !sent; sent = true;
      const passOnce = () => { if (first) onPass && onPass(q.id); };
      box.classList.add("answered-open");
      box.querySelector(".check").textContent = "שליחה מחדש";
      feedback.className = "feedback show info";
      // תגובה שמתייחסת למה שנכתב (js/ai.js). אם אין, מציגים את q.response
      if (typeof AI !== "undefined" && q.ai) {
        feedback.innerHTML = "<span class=\"thinking\">קוראים את התשובה…</span>";
        AI.respond(q, input.value.trim()).then(reply => {
          feedback.innerHTML = reply; renderMath(feedback); passOnce();
        });
        return;
      }
      feedback.innerHTML = (q.numbers && numbersResponse(q.numbers, input.value)) || q.response || "";
      renderMath(feedback);
      passOnce();
      return;
    }
    if (q.kind === "multi") {
      if (!multi.size) {
        feedback.className = "feedback show bad";
        feedback.textContent = "סמנו את כל התשובות הנכונות.";
        return;
      }
      const picked = [...multi].map(i => q.choices[i]);
      correct = picked.length === q.answer.length && picked.every(c => q.answer.includes(c));
      if (!correct) response = picked.some(c => !q.answer.includes(c)) ? "סימנתם משהו שלא צריך." : "חסרה עוד תשובה.";
    } else if (q.kind === "choice") {
      if (selected === null) {
        feedback.className = "feedback show bad";
        feedback.textContent = "בחרו אחת מהאפשרויות.";
        return;
      }
      // שאלה פתוחה (q.open): כל תשובה מתקבלת, ולכל בחירה יש תגובה משלה (q.responses)
      response = q.responses && q.responses[q.choices[selected]];
      if (q.open) return pass(false, response);
      correct = q.choices[selected] === q.answer;
    } else if (isPlot) {
      if (!mine) {
        feedback.className = "feedback show bad";
        feedback.textContent = `סמנו נקודה על ${P.background ? "הבלטות" : "מערכת הצירים"}.`;
        return;
      }
      correct = pointOk(mine);
      if (!correct) response = pointResponse(mine);
    } else if (q.kind === "pair") {
      const pr = inputs.map(el => parseNumber(el.value));
      if (pr.some(isNaN)) {
        feedback.className = "feedback show bad";
        feedback.textContent = "כתבו מספר בכל אחת משתי התיבות.";
        return;
      }
      correct = pointOk(pr);
      if (!correct) response = pointResponse(pr);
      else if (q.equiv) response = equivResponse(pr, q.answer);
      // הנקודה שכתבו מסומנת על מערכת הצירים, כדי לראות איפה היא נמצאת
      if (P) { mine = pr; drawPlane(); }
    } else if (q.kind === "expr") {
      // שאלה מסוג "expr": answer — ביטוי, למשל "3x+6". vars — המשתנים (ברירת מחדל ["x"])
      // form: "expanded" — בלי סוגריים · "collected" — בלי סוגריים, ולא יותר איברים מבתשובה
      // form: "factored" — מכפלה (פירוק לגורמים). אם בתשובה יותר סוגריים, מבקשים לפרק עוד
      // form: "reduced" — שבר אחד מצומצם (סוגריים מותרים)
      const vars = q.vars || ["x"], mine = parseExpr(input.value, vars), ans = parseExpr(q.answer, vars);
      if (!mine) {
        feedback.className = "feedback show bad";
        feedback.innerHTML = `כתבו ביטוי עם ${vars.map(v => `<bdi>${v}</bdi>`).join(" או ")} ומספרים, למשל <bdi dir="ltr">3${vars[0]}+2</bdi> או <bdi dir="ltr">2(${vars[0]}-1)</bdi>. כפל: <bdi>*</bdi> או בלי סימן.`;
        return;
      }
      correct = sameExpr(mine, ans, vars);
      const groups = t => (String(t).match(/\(/g) || []).length;
      if (correct && q.form === "factored") {
        // סוגריים אחד סביב הכול, כמו (6x+9), הוא לא פירוק
        const wrapped = (t => { if (!/^\(.*\)$/.test(t)) return false; let d = 0; for (let i = 0; i < t.length; i++) { if (t[i] === "(") d++; else if (t[i] === ")" && --d === 0 && i < t.length - 1) return false; } return true; })(input.value.replace(/\s/g, ""));
        if (mine.terms > 1 || !mine.paren || wrapped) { correct = false; response = "הביטוי שכתבתם שווה, אבל הוא לא מפורק לגורמים. כתבו אותו כמכפלה, עם סוגריים."; }
        else if (groups(input.value) < groups(q.answer)) { correct = false; response = "נכון, אבל אפשר לפרק עוד: יש סוגריים שאפשר לפרק לגורמים."; }
        else {
          // פירוק חלקי שהמורה רשמה ב-wrong, למשל 2(2x+4) כשהתשובה 4(x+2)
          const flat = t => String(t).replace(/\s/g, "").replace(/[−–]/g, "-").replace(/²/g, "^2").toLowerCase();
          const part = (q.wrong || []).find(w => flat(w[0]) === flat(input.value));
          if (part) { correct = false; response = part[1]; }
        }
      }
      else if (correct && q.form === "reduced") {
        // שבר מצומצם: לא יותר איברים מבתשובה (שבר אחד), ולא יותר הופעות של המשתנה (אין מה לצמצם)
        const vc = t => (String(t).match(new RegExp(`[${vars.join("")}]`, "g")) || []).length;
        if (mine.terms > ans.terms) { correct = false; response = "הביטוי שכתבתם שווה, אבל כתבו אותו כשבר אחד."; }
        else if (vc(input.value) > vc(q.answer)) { correct = false; response = "הביטוי שכתבתם שווה, אבל אפשר לצמצם עוד."; }
      }
      else if (correct && q.form && mine.paren) { correct = false; response = "הביטוי שכתבתם שווה, אבל יש בו סוגריים. פתחו את הסוגריים."; }
      else if (correct && q.form === "collected" && mine.terms > ans.terms) { correct = false; response = "הביטוי שכתבתם שווה, אבל אפשר לכנס בו עוד איברים דומים."; }
      else if (!correct && q.wrong) response = q.wrong.find(w => { const p = parseExpr(w[0], vars); return p && sameExpr(mine, p, vars); })?.[1];
    } else {
      const val = parseNumber(input.value);
      if (isNaN(val)) {
        feedback.className = "feedback show bad";
        feedback.innerHTML = "כתבו מספר, למשל <bdi>3</bdi>, <bdi>-2</bdi>, <bdi>2.5</bdi> או <bdi>1/2</bdi>.";
        return;
      }
      correct = Math.abs(val - q.answer) < 1e-9;
    }

    if (correct) return pass(false, response);

    wrong++;
    box.classList.remove("shake"); void box.offsetWidth; box.classList.add("shake");
    feedback.className = "feedback show bad";
    const canReveal = !!q.answer || q.answer === 0;
    feedback.innerHTML = response && (wrong === 1 || !canReveal) ? response
      : wrong === 1 || !canReveal
      ? "עוד לא. נסו שוב, או היעזרו ברמז 💡"
      : `${response || "עוד לא."} <button type="button" class="link-btn reveal">הצגת הפתרון</button>`;
    renderMath(feedback);
    const reveal = feedback.querySelector(".reveal");
    if (reveal) reveal.addEventListener("click", () => pass(true));
  }

  box.querySelector(".check").addEventListener("click", check);
  inputs.forEach((el, i) => el.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    if (inputs[i + 1] && !inputs[i + 1].value) inputs[i + 1].focus(); else check();
  }));
  const hintBtn = box.querySelector(".hint-btn");
  if (hintBtn) hintBtn.addEventListener("click", () => {
    box.querySelector(".hint").classList.toggle("show");
  });

  if (alreadyPassed) {
    done = q.kind !== "open"; sent = true;
    box.classList.add("passed");
    feedback.className = "feedback show ok";
    feedback.innerHTML = "✔ כבר עניתם על השאלה הזו. " + q.explanation;
    if (q.kind === "open") { feedback.className = "feedback show info"; feedback.innerHTML = q.response || ""; }
    if (lineApi && lineTarget !== undefined) lineApi.setPos(lineTarget);
    if (q.kind === "pair") { if (q.answer) inputs.forEach((el, i) => { el.value = q.answer[i]; }); }
    else if (input && q.kind !== "open") { input.value = q.answer; if (q.kind === "expr") input.dir = "ltr"; }
    if (isPlot && q.answer) mine = [...q.answer];
    if (q.kind === "choice" && !q.open) selected = q.choices.indexOf(q.answer);
    drawPlane();
    markChoices();
  }
  return box;
}
