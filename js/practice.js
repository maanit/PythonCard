// ===== שאלות בקיאות ועזרי תצוגה =====
// createQuestion(q, onPass) בונה כרטיס שאלה: הקלדת מספר או בחירה מתוך אפשרויות,
// עם רמז, משוב מיידי, והצגת פתרון אחרי שני ניסיונות שגויים.

// הצגת נוסחאות KaTeX בתוך אלמנט
function renderMath(node) {
  if (node && window.renderMathInElement) {
    renderMathInElement(node, {
      delimiters: [{ left: "\\[", right: "\\]", display: true }, { left: "\\(", right: "\\)", display: false }],
      throwOnError: false
    });
  }
}

// הופך את מה שהתלמיד הקליד למספר. מקבל: 3, -2, 2.5, 1/2
function parseNumber(text) {
  const s = String(text).trim().replace(/[−–]/g, "-").replace(/,/g, ".").replace(/\s+/g, "");
  if (/^-?\d+(\.\d+)?\/-?\d+(\.\d+)?$/.test(s)) {
    const [a, b] = s.split("/").map(Number);
    return b === 0 ? NaN : a / b;
  }
  return s === "" ? NaN : Number(s);
}

// באיזה רביע הנקודה: 1 עד 4, או 0 אם היא על אחד הצירים
function quadrantOf([x, y]) {
  return x > 0 && y > 0 ? 1 : x < 0 && y > 0 ? 2 : x < 0 && y < 0 ? 3 : x > 0 && y < 0 ? 4 : 0;
}
const QUADRANT_NAMES = ["", "הראשון", "השני", "השלישי", "הרביעי"];
const isSwapped = (p, target) => p[0] === target[1] && p[1] === target[0] && p[0] !== p[1];
const ORDER_RULE = "הפכתם את הסדר. בזוג סדור המספר הראשון הוא התנועה האופקית, והמספר השני הוא התנועה האנכית.";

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
  let selected = null, wrong = 0, done = false;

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
    if (q.sep && !q.labels && q.answer && p[0] > 0 && p[0] * q.answer[1] === p[1] * q.answer[0]) return "היחס הזה שווה ליחס הנכון, אבל אפשר לכתוב אותו במספרים קטנים יותר. נסו למצוא אותם.";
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
    if (q.kind === "open") {
      if (!input.value.trim()) { feedback.className = "feedback show bad"; feedback.textContent = "כתבו מה אתם חושבים."; return; }
      done = true;
      input.disabled = true;
      box.classList.add("answered-open");
      feedback.className = "feedback show info";
      // תגובה שמתייחסת למה שנכתב (js/ai.js). אם אין, מציגים את q.response
      if (typeof AI !== "undefined" && q.ai) {
        feedback.innerHTML = "<span class=\"thinking\">קוראים את התשובה…</span>";
        AI.respond(q, input.value.trim()).then(reply => {
          feedback.innerHTML = reply; renderMath(feedback); onPass && onPass(q.id);
        });
        return;
      }
      feedback.innerHTML = q.response || "";
      renderMath(feedback);
      onPass && onPass(q.id);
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
      // הנקודה שכתבו מסומנת על מערכת הצירים, כדי לראות איפה היא נמצאת
      if (P) { mine = pr; drawPlane(); }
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
    done = true;
    box.classList.add("passed");
    feedback.className = "feedback show ok";
    feedback.innerHTML = "✔ כבר עניתם על השאלה הזו. " + q.explanation;
    if (q.kind === "open") { feedback.className = "feedback show info"; feedback.innerHTML = q.response || ""; }
    if (lineApi && lineTarget !== undefined) lineApi.setPos(lineTarget);
    if (q.kind === "pair") { if (q.answer) inputs.forEach((el, i) => { el.value = q.answer[i]; }); }
    else if (input && q.kind !== "open") input.value = q.answer;
    if (isPlot && q.answer) mine = [...q.answer];
    if (q.kind === "choice" && !q.open) selected = q.choices.indexOf(q.answer);
    drawPlane();
    markChoices();
  }
  return box;
}
