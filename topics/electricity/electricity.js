// ===== רכיבים לשיעור "חשמל: מה צריך לדעת" =====
// כל רכיב: שרטוט SVG מונפש, ולידו (בטלפון: מתחתיו) לוח צד עם משימה, הסבר ושאלה קצרה.
// השאלה נמצאת בתוך הרכיב, כדי שהכול ייראה במסך אחד בלי לגלול.
//   Widgets["ex-switch"]  — מעגל עם סוללה, נורה ומתג
//   Widgets["ex-predict"] — ארבעה מעגלים: מנחשים אילו נורות יידלקו
//   Widgets["ex-voltage"] — מתח: מיכל מים, ומעגל עם 1–3 סוללות. סרגל מתחים (1.5V עד 230V)
//   Widgets["ex-current"] — זרם: שני מונים שסופרים אלקטרונים בשני מקומות במעגל (באמפר)
//   Widgets["ex-resist"]  — התנגדות: צינור צר, ונגד שמשנים את ערכו
//   Widgets["ex-ohm"]     — חוק אוהם: מחוונים למתח ולהתנגדות, מד זרם ומשולש V/I/R
//   Widgets["ex-power"]   — הספק: מחוונים למתח ולזרם, נורה שמתחממת, והשוואה למכשירים
//   Widgets["ex-short"]   — קצר בסוללה: חוט שעוקף את הנורה, והנזק שהולך וגדל
//   Widgets["ex-board"]   — ESP32 עם לחצן (G4) וזמזם (G23): הלחצן הוא מתג
//   Widgets["ex-bshort"]  — קצר בכרטיס: חוט בין 3V3 ל-GND, והמחשב מכבה את ה-USB
//   Widgets["ex-home"]    — מעגל הסוללה ליד המעגל בבית: לחיצה על חלק מראה את החלק המקביל
//   Widgets["ex-breaker"] — לוח חשמל עם מפסק: מכשירים במקביל, עומס וקצר
//   Widgets["ex-match"]   — סיכום: מתאימים מושג ליחידה ולהסבר

(function () {
  const NS = "http://www.w3.org/2000/svg";
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = x => String(Number(Number(x).toFixed(2)));

  // ---------- פריסה ----------
  const DEFS = `<defs>
    <radialGradient id="ex-glow"><stop offset="0" stop-color="#fef08a" stop-opacity=".95"/><stop offset=".45" stop-color="#facc15" stop-opacity=".45"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
    <radialGradient id="ex-red"><stop offset="0" stop-color="#fca5a5" stop-opacity=".95"/><stop offset=".5" stop-color="#ef4444" stop-opacity=".45"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></radialGradient></defs>`;
  const svgWrap = (vb, inner, label, cls = "") =>
    `<div class="ex-svg ${cls}" dir="ltr"><svg viewBox="${vb}" xmlns="${NS}" role="img" aria-label="${label}">${DEFS}${inner}</svg></div>`;
  const stage = (svgHtml, panelHtml) => `<div class="ex-stage">${svgHtml}<div class="ex-panel">${panelHtml}</div></div>`;
  const panel = (controls = "") => `<div class="ex-task"></div><div class="ex-info" aria-live="polite"></div>${controls}<div class="ex-quiz" hidden></div>`;

  // לחיצה או Enter/רווח
  function press(el, fn) {
    el.addEventListener("click", fn);
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(e); } });
  }

  // ---------- משימות ושאלה ----------
  // משימות בשורה אחת: המשימה הנוכחית ונקודות התקדמות. מחזירה update(check)
  function taskLine(box, tasks, done, alreadyDone) {
    let cur = alreadyDone ? tasks.length : 0;
    const paint = () => {
      const dots = tasks.map((_, i) => `<i class="${i < cur ? "on" : ""}"></i>`).join("");
      box.innerHTML = cur < tasks.length
        ? `<span class="tl-dots">${dots}</span><span>🎯 ${tasks[cur].text}</span>`
        : `<span class="tl-dots">${dots}</span><span class="tl-done">✓ השלמתם את המשימות</span>`;
    };
    paint();
    if (alreadyDone) done();
    return check => {
      let moved = false;
      while (cur < tasks.length && check(tasks[cur])) { cur++; moved = true; }
      if (!moved) return;
      paint();
      box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
      if (cur === tasks.length) setTimeout(done, 700);
    };
  }

  // שאלה קצרה בתוך לוח הצד. q: { q, choices, answer (מספר הבחירה), why, hint } או { kind: "number", q, answer, unit, why, hint }
  function ask(box, q, onOk, already) {
    box.hidden = false;
    const num = q.kind === "number";
    box.innerHTML = `<div class="ex-q-text">❓ ${q.q}</div>` + (num
      ? `<div class="ex-num"><input type="text" class="answer-input" inputmode="decimal" autocomplete="off" aria-label="התשובה"><span>${q.unit || ""}</span><button type="button" class="btn small">בדיקה</button></div>`
      : `<div class="ex-choices">${q.choices.map((c, i) => `<button type="button" class="choice" data-i="${i}">${c}</button>`).join("")}</div>`)
      + `<div class="ex-fb" aria-live="polite"></div>`;
    const fb = box.querySelector(".ex-fb");
    const win = () => {
      box.querySelectorAll("button, input").forEach(b => { b.disabled = true; });
      fb.className = "ex-fb ok"; fb.innerHTML = "✓ נכון. " + (q.why || ""); onOk();
    };
    const miss = el => {
      fb.className = "ex-fb bad"; fb.innerHTML = q.hint || "לא בדיוק. נסו שוב.";
      el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake");
    };
    if (num) {
      const inp = box.querySelector("input");
      const check = () => {
        const v = parseFloat(inp.value.replace(",", "."));
        if (isNaN(v)) { inp.focus(); return; }
        Math.abs(v - q.answer) < 1e-6 ? win() : miss(inp);
      };
      box.querySelector("button").addEventListener("click", check);
      inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
      if (already) { inp.value = q.answer; win(); }
    } else {
      box.querySelectorAll(".choice").forEach(b => b.addEventListener("click", () => {
        if (+b.dataset.i === q.answer) { b.classList.add("correct"); win(); } else { b.classList.add("wrong"); miss(b); }
      }));
      if (already) { box.querySelector(`[data-i="${q.answer}"]`).classList.add("correct"); win(); }
    }
    if (PREVIEW) box.insertAdjacentHTML("beforeend", `<div class="ex-preview">${q.hint ? `<div><b>רמז אחרי טעות:</b> ${q.hint}</div>` : ""}<div><b>אחרי תשובה נכונה:</b> ✓ נכון. ${q.why || ""}</div></div>`);
    else if (!already) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // ---------- מצב הערות (?notes=1) ----------
  // כל המשימות והשאלה מוצגות מיד, ולכל חלק יש כפתור 📝
  const PREVIEW = typeof Notes !== "undefined" && Notes.enabled;
  let current = "", seq = 0;   // שם הרכיב שנבנה עכשיו, ומספור ההערות בתוכו
  function note(el, part, where) {
    if (!PREVIEW || !el) return;
    const k = document.querySelector(".step-kicker"), t = document.querySelector(".step-title");
    const n = k ? parseInt(k.textContent.replace(/\D+/g, " ").trim(), 10) || 0 : 0;
    const title = t ? t.textContent.replace("📝", "").trim() : "";
    Notes.attach(el, { ref: `${current} / ${part}`, where: `שלב ${n} (${title}), ${where}`, order: (n - 1) * 100 + 50 + (seq++) });
  }
  // לוח הצד במצב הערות: רשימת כל המשימות, ההסבר והשאלה
  function previewPanel(container, tasks, q) {
    const taskEl = container.querySelector(".ex-task"), qEl = container.querySelector(".ex-quiz");
    taskEl.classList.add("ex-tasklist");
    taskEl.innerHTML = tasks.map((t, i) => `<div class="ex-tl-item">🎯 ${i + 1}. ${t.text}</div>`).join("");
    taskEl.querySelectorAll(".ex-tl-item").forEach((el, i) => note(el, `משימה ${i + 1}`, `משימה ${i + 1}`));
    note(container.querySelector(".ex-info"), "הסבר", "ההסבר בלוח הצד (משתנה לפי מה שלוחצים)");
    if (q) { ask(qEl, q, () => {}, false); note(qEl, "שאלה", "השאלה בסוף הרכיב"); }
  }

  // משימות, ואחריהן שאלה. רק כשעונים נכון על השאלה, הרכיב הושלם
  function setup(container, tasks, q, done, already) {
    const taskEl = container.querySelector(".ex-task"), qEl = container.querySelector(".ex-quiz");
    if (PREVIEW) { previewPanel(container, tasks, q); done(); return () => {}; }
    const end = () => {
      if (!q) return done();
      taskEl.hidden = true;
      ask(qEl, q, done, already);
    };
    return taskLine(taskEl, tasks, end, already);
  }

  // ---------- אנימציה ----------
  // קורא ל-fn(dt) בכל פריים, כל עוד הרכיב בעמוד
  function animate(container, fn) {
    let last = performance.now();
    const f = t => {
      if (!container.isConnected) return;
      const dt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
      fn(dt);
      requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  // נקודות (אלקטרונים או טיפות) שזזות לאורך מסלול. closed: המסלול חוזר להתחלה
  function flow(g, pts, { gap = 30, speed = 0, r = 5, closed = true, cls = "e" } = {}) {
    const P = closed ? [...pts, pts[0]] : pts;
    const seg = []; let L = 0;
    for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(d); L += d; }
    const n = Math.max(1, Math.round(L / gap)), G = L / n;
    const at = s => {
      for (let i = 0; i < seg.length; i++) {
        if (s <= seg[i]) { const f = seg[i] ? s / seg[i] : 0; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; }
        s -= seg[i];
      }
      return P[P.length - 1];
    };
    const dots = Array.from({ length: n }, () => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("r", r); c.setAttribute("class", cls); g.appendChild(c); return c;
    });
    const o = {
      off: 0, prev: 0, speed, G,
      step(dt) { const v = reduced() ? Math.min(this.speed, 15) : this.speed; this.prev = this.off; this.off += v * dt; this.draw(); },
      draw() {
        dots.forEach((c, i) => {
          const [x, y] = at(((this.off + i * G) % L + L) % L);
          c.setAttribute("cx", x.toFixed(1)); c.setAttribute("cy", y.toFixed(1));
        });
      },
      // כמה נקודות עברו את המקום s (מרחק לאורך המסלול) בפריים האחרון
      passed(s) { return Math.floor((this.off - s) / G) - Math.floor((this.prev - s) / G); },
      remove() { dots.forEach(c => c.remove()); }
    };
    o.draw();
    return o;
  }

  // ---------- רכיבים מצוירים ----------
  // נורה: הבסיס על החוט בנקודה (x, y), והזכוכית מעליו
  const bulb = (x, y, s = 1, k = "") => `<g class="bulb" ${k ? `data-k="${k}" tabindex="0" role="button" aria-label="נורה"` : ""} transform="translate(${x} ${y}) scale(${s})">
    <circle cy="-34" r="52" class="b-glow"/>
    <circle cy="-34" r="22" class="b-glass"/><circle cy="-34" r="22" class="b-lit"/>
    <path d="M-7 -13 V-30 l3.5 -8 3.5 8 3.5 -8 3.5 8 V-13" class="b-fil"/>
    <rect x="-13" y="-14" width="26" height="17" rx="3" class="b-base"/>
    <path d="M-13 -8 H13 M-13 -2 H13" class="b-thread"/></g>`;
  const setBulb = (el, b) => { el.style.setProperty("--b", b.toFixed(2)); el.classList.toggle("on", b > 0.02); };

  // סוללה עומדת: הפלוס למעלה
  const battV = (x, y, h = 90, label = "") => `<g class="batt" transform="translate(${x} ${y})">
    <rect x="-8" y="${-h / 2 - 8}" width="16" height="10" rx="2" class="bt-nub"/>
    <rect x="-26" y="${-h / 2}" width="52" height="${h}" rx="7" class="bt-body"/>
    <path d="M-26 ${-h / 2 + 7} a7 7 0 0 1 7 -7 h38 a7 7 0 0 1 7 7 v${h * 0.3 - 7} h-52 z" class="bt-cap"/>
    <text y="${-h / 2 + h * 0.15 + 6}" class="bt-sign">+</text>
    <text y="${h / 2 - 7}" class="bt-sign">−</text>
    ${label ? `<text y="${h * 0.1 + 6}" class="bt-v">${label}</text>` : ""}</g>`;

  // סוללה שוכבת: הפלוס מימין
  const battH = (x, y, s = 1) => `<g class="batt" transform="translate(${x} ${y}) scale(${s})">
    <rect x="38" y="-8" width="10" height="16" rx="2" class="bt-nub"/>
    <rect x="-40" y="-18" width="80" height="36" rx="7" class="bt-body"/>
    <path d="M16 -18 h17 a7 7 0 0 1 7 7 v22 a7 7 0 0 1 -7 7 h-17 z" class="bt-cap"/>
    <text x="28" y="6" class="bt-sign">+</text><text x="-28" y="6" class="bt-sign">−</text></g>`;

  // נגד: פסי הצבע לפי הערך (4 פסים: ספרה, ספרה, כופל, דיוק)
  const BANDS = {
    0: ["#111827"], 1: ["#7c2d12", "#111827", "#ca8a04", "#ca8a04"], 4: ["#facc15", "#111827", "#ca8a04", "#ca8a04"], 10: ["#7c2d12", "#111827", "#111827", "#ca8a04"], 20: ["#dc2626", "#111827", "#111827", "#ca8a04"],
    47: ["#facc15", "#7c3aed", "#111827", "#ca8a04"], 50: ["#16a34a", "#111827", "#111827", "#ca8a04"],
    100: ["#7c2d12", "#111827", "#7c2d12", "#ca8a04"], 220: ["#dc2626", "#dc2626", "#7c2d12", "#ca8a04"],
    1000: ["#7c2d12", "#111827", "#dc2626", "#ca8a04"]
  };
  const resistorInner = R => {
    const b = BANDS[R] || [];
    const xs = b.length === 1 ? [-3] : [-19, -10, -1, 14];
    return `<rect x="-30" y="-11" width="60" height="22" rx="9" class="r-body"/>` +
      b.map((c, i) => `<rect x="${xs[i]}" y="-11" width="5" height="22" fill="${c}"/>`).join("");
  };
  const resistor = (x, y, R) => `<g class="res" transform="translate(${x} ${y})">${resistorInner(R)}</g>`;

  // מעגל מלבני רגיל: הסוללה בצד שמאל. האלקטרונים יוצאים מהמינוס (למטה) וחוזרים לפלוס (למעלה)
  const loop = (l, t, r, b) => [[l, b], [r, b], [r, t], [l, t]];

  // ---------- 1. מעגל עם מתג ----------
  Widgets["ex-switch"] = (container, cfg, done, already) => {
    const inner = `
      <path d="M90 145 V90 H510 V290 H330 M270 290 H90 V235" class="w"/>
      <g class="dots"></g>
      ${battV(90, 190, 90, "1.5V")}
      ${bulb(300, 90)}
      <rect x="277" y="283" width="46" height="14" class="gap"/>
      <g class="sw" tabindex="0" role="button" aria-label="מתג: לחצו כדי לסגור או לפתוח">
        <rect x="245" y="220" width="110" height="90" class="hit"/>
        <circle cx="270" cy="290" r="7" class="sw-pin"/><circle cx="330" cy="290" r="7" class="sw-pin"/>
        <line x1="270" y1="290" x2="334" y2="290" class="sw-lever"/>
      </g>
      <text x="170" y="196" class="t">סוללה</text>
      <text x="370" y="48" class="t">נורה</text>
      <text x="300" y="333" class="t">מתג</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 345", inner, "מעגל חשמלי: סוללה, נורה ומתג"), panel());
    const svg = container.querySelector(".ex-svg"), info = container.querySelector(".ex-info"), b = container.querySelector(".bulb");
    info.innerHTML = "הנקודות הכחולות מייצגות <b>אלקטרונים</b>: חלקיקים קטנים מאוד שנמצאים בתוך החוט. לחצו על המתג.";
    const f = flow(container.querySelector(".dots"), loop(90, 90, 510, 290), { gap: 30 });
    animate(container, dt => f.step(dt));
    const update = setup(container, [
      { text: "סגרו את המתג (לחצו עליו)", t: "close" },
      { text: "פתחו את המתג שוב", t: "open" }
    ], {
      q: "למה הנורה כבתה כשפתחתם את המתג?",
      choices: ["נגמר החשמל בסוללה", "המעגל נפתח, ולאלקטרונים אין דרך לחזור לסוללה", "הנורה נשרפה"], answer: 1,
      why: "חשמל זורם רק ב<b>מעגל סגור</b>: מהסוללה, דרך הנורה, ובחזרה לסוללה."
    }, done, already);
    let closed = false;
    press(container.querySelector(".sw"), () => {
      closed = !closed;
      svg.classList.toggle("closed", closed);
      f.speed = closed ? 90 : 0;
      setBulb(b, closed ? 1 : 0);
      info.innerHTML = closed
        ? "<b>המעגל סגור</b>: יש דרך מסביב, מהצד − של הסוללה, דרך הנורה, ובחזרה לצד +. הסוללה דוחפת את האלקטרונים, והנורה נדלקת."
        : "<b>המעגל פתוח</b>: יש רווח במתג. האלקטרונים עדיין בחוטים, אבל אין להם דרך לעבור, ולכן הם עומדים.";
      update(t => t.t === (closed ? "close" : "open"));
    });
  };

  // ---------- 2. סגור או פתוח? ----------
  Widgets["ex-predict"] = (container, cfg, done, already) => {
    const MINI = [[122, 140], [50, 140], [50, 62], [250, 62], [250, 140], [178, 140]];
    const CASES = [
      { ok: true, wire: "M122 140 H50 V62 H250 V140 H178",
        why: "מעגל סגור: יש דרך מהצד − של הסוללה, דרך הנורה, ובחזרה לצד +." },
      { ok: false, wire: "M122 140 H50 V62 H250 V86 M250 110 V140 H178", extra: `<path d="M250 86 l-6 7 M250 86 l6 7 M250 110 l-6 -7 M250 110 l6 -7" class="fray"/>`,
        why: "החוט קרוע: יש רווח במעגל, ולאלקטרונים אין דרך לחזור לסוללה." },
      { ok: false, wire: "M178 140 H250 V62 H50 V164 H181 V146",
        why: "שני החוטים מחוברים לאותו צד של הסוללה (+). הצד − לא מחובר לכלום, ולכן אין מעגל." },
      { ok: true, wire: "M122 140 H50 V62 H72 M112 62 H250 V140 H178", extra: `<circle cx="72" cy="62" r="5" class="sw-pin"/><circle cx="112" cy="62" r="5" class="sw-pin"/><line x1="72" y1="62" x2="114" y2="62" class="sw-lever"/>`,
        why: "המתג סגור, ולכן המעגל סגור והנורה נדלקת." }
    ];
    const ORIG = [[0, 0], [300, 0], [0, 180], [300, 180]];
    const NUM = [2, 1, 4, 3];   // מספור מימין לשמאל, כמו שקוראים בעברית
    const inner = CASES.map((c, i) => `<g class="cell" data-i="${i}" tabindex="0" role="button" aria-label="מעגל ${i + 1}" transform="translate(${ORIG[i][0]} ${ORIG[i][1]})">
        <rect x="6" y="6" width="288" height="168" rx="14" class="cell-bg"/>
        <path d="${c.wire}" class="w thin"/>${c.extra || ""}
        <g class="dots"></g>
        ${battH(150, 140, 0.7)}${bulb(150, 62, 0.75)}
        <g class="badge"><rect x="14" y="14" width="96" height="28" rx="14"/><text x="62" y="33" class="t s">?</text></g>
        <text x="268" y="34" class="mark"></text>
        <text x="274" y="163" class="num s mut">${NUM[i]}</text>
      </g>`).join("");
    container.innerHTML = stage(svgWrap("0 0 600 360", inner, "ארבעה מעגלים קטנים"),
      panel(`<button type="button" class="btn ex-check" disabled>בדיקה</button>`));
    const info = container.querySelector(".ex-info"), btn = container.querySelector(".ex-check");
    container.querySelector(".ex-task").innerHTML = "🎯 לחצו על כל מעגל ובחרו: האם הנורה תידלק?";
    info.innerHTML = "לחיצה ראשונה: <b>תידלק</b>. לחיצה שנייה: <b>לא תידלק</b>. אחרי שתבחרו בכל הארבעה, לחצו על <b>בדיקה</b>.";
    const cells = [...container.querySelectorAll(".cell")];
    const guess = [null, null, null, null];
    let checked = false, finished = false;
    const flows = cells.map((c, i) => CASES[i].ok ? flow(c.querySelector(".dots"), MINI, { gap: 22, r: 4 }) : null);
    animate(container, dt => flows.forEach(f => f && f.step(dt)));
    const paint = () => cells.forEach((c, i) => {
      c.querySelector(".badge text").textContent = guess[i] === null ? "?" : guess[i] ? "תידלק 💡" : "לא תידלק";
      c.classList.toggle("chosen", guess[i] !== null);
      if (checked) {
        const right = guess[i] === CASES[i].ok;
        c.classList.toggle("right", right); c.classList.toggle("wrong", !right);
        c.querySelector(".mark").textContent = right ? "✓" : "✗";
      }
    });
    const reveal = () => cells.forEach((c, i) => {
      setBulb(c.querySelector(".bulb"), CASES[i].ok ? 1 : 0);
      if (flows[i]) flows[i].speed = 60;
    });
    const finish = () => {
      finished = true;
      btn.hidden = true;
      container.querySelector(".ex-task").innerHTML = `<span class="tl-done">✓ כל הניחושים נכונים</span>`;
      info.innerHTML = "נורה נדלקת רק כשיש מעגל סגור: דרך שלמה מהצד − של הסוללה, דרך הנורה, אל הצד +.";
      done();
    };
    cells.forEach((c, i) => press(c, () => {
      if (finished) { info.innerHTML = CASES[i].why; return; }
      if (checked) {
        if (guess[i] === CASES[i].ok) { info.innerHTML = CASES[i].why; return; }
        guess[i] = CASES[i].ok; paint();
        info.innerHTML = "<b>מעגל " + NUM[i] + ":</b> " + CASES[i].why;
        if (guess.every((g, j) => g === CASES[j].ok)) setTimeout(finish, 1200);
        return;
      }
      guess[i] = guess[i] === null ? true : guess[i] ? false : true;
      paint();
      btn.disabled = guess.some(g => g === null);
    }));
    btn.addEventListener("click", () => {
      checked = true; btn.disabled = true; reveal(); paint();
      const good = guess.filter((g, i) => g === CASES[i].ok).length;
      if (good === 4) { info.innerHTML = "כל הארבעה נכונים!"; setTimeout(finish, 900); }
      else info.innerHTML = `${good} מתוך 4 נכונים. לחצו על המעגלים שמסומנים באדום, כדי לראות למה.`;
    });
    if (already) { CASES.forEach((c, i) => { guess[i] = c.ok; }); checked = true; reveal(); paint(); finish(); }
    if (PREVIEW) {
      note(container.querySelector(".ex-task"), "משימה", "המשימה");
      note(info, "הסבר", "ההסבר בלוח הצד");
      const list = document.createElement("div");
      list.className = "ex-preview";
      list.innerHTML = "<b>ההסברים שמופיעים אחרי בדיקה:</b>" + [1, 0, 3, 2].map(i =>
        `<div class="ex-tl-item">מעגל ${NUM[i]} (${CASES[i].ok ? "נדלקת" : "לא נדלקת"}): ${CASES[i].why}</div>`).join("");
      container.querySelector(".ex-panel").appendChild(list);
      list.querySelectorAll(".ex-tl-item").forEach((el, k) => note(el, `הסבר מעגל ${k + 1}`, `ההסבר של מעגל ${k + 1}`));
      done();
    }
  };

  // ---------- 3. מתח ----------
  Widgets["ex-voltage"] = (container, cfg, done, already) => {
    const CHIPS = [
      { k: "batt", label: "סוללה · 1.5V", text: "<b>סוללה רגילה (AA): 1.5 וולט.</b> כשמחברים כמה סוללות אחת אחרי השנייה, המתחים מתחברים." },
      { k: "esp", label: "ESP32 · 3.3V", text: "<b>ה-ESP32 עובד ב-3.3 וולט.</b> זה גם המתח שיוצא מהרגל 3V3 של הכרטיס." },
      { k: "usb", label: "USB · 5V", text: "<b>כבל USB מביא 5 וולט.</b> רכיב קטן על הכרטיס מוריד אותם ל-3.3 וולט." },
      { k: "wall", label: "שקע בקיר · 230V", text: "<b class=\"danger-t\">⚠️ בשקע שבקיר יש 230 וולט: מתח מסוכן לחיים.</b> לא מחברים אליו את הכרטיס, חוטים או רכיבים מהערכה." }
    ];
    const inner = `
      <text x="75" y="28" class="t s">מיכל מים</text>
      <rect x="30" y="40" width="90" height="170" rx="6" class="tank"/>
      <rect x="33" y="160" width="84" height="47" class="water"/>
      <path d="M118 196 H200 V236" class="pipe"/><path d="M118 196 H200 V236" class="pipe-in"/>
      <g class="drops"></g>
      <g class="wheel"><circle cx="200" cy="268" r="30" class="wheel-rim"/>
        ${[0, 45, 90, 135].map(a => `<line x1="200" y1="238" x2="200" y2="298" transform="rotate(${a} 200 268)" class="spoke"/>`).join("")}
        <circle cx="200" cy="268" r="6" class="hub"/></g>
      <path d="M150 305 V316 H250 V305" class="basin"/>
      <text x="75" y="234" class="t s">גובה המים = מתח</text>
      <text x="200" y="338" class="t s">גלגל המים = נורה</text>
      <line x1="285" y1="20" x2="285" y2="335" class="divider"/>
      <path d="" class="w vwire"/>
      <g class="dots"></g>
      <g class="stack"></g>
      ${bulb(450, 80)}
      <text x="410" y="196" class="t big vtext">1.5V</text>
      <text x="340" y="322" class="t s">סוללות</text>
      ${CHIPS.map((c, i) => `<g class="chip ${c.k === "wall" ? "danger" : ""}" data-k="${c.k}" tabindex="0" role="button">
        <rect x="${10 + i * 146}" y="352" width="138" height="36" rx="18"/><text x="${79 + i * 146}" y="376" class="t s">${c.label}</text></g>`).join("")}`;
    container.innerHTML = stage(svgWrap("0 0 600 395", inner, "מתח: מיכל מים, ומעגל עם סוללות"),
      panel(`<div class="ex-seg" role="group" aria-label="מספר הסוללות">${[1, 2, 3].map(n => `<button type="button" class="seg" data-n="${n}">${fmt(1.5 * n)}V</button>`).join("")}</div>`));
    const info = container.querySelector(".ex-info"), b = container.querySelector(".bulb");
    const water = container.querySelector(".water"), wheel = container.querySelector(".wheel");
    const stack = container.querySelector(".stack"), vwire = container.querySelector(".vwire"), vtext = container.querySelector(".vtext");
    const f = flow(container.querySelector(".dots"), loop(340, 80, 560, 290), { gap: 30 });
    const drops = flow(container.querySelector(".drops"), [[118, 196], [200, 196], [200, 238]], { gap: 20, r: 4, closed: false, cls: "drop" });
    let angle = 0, n = 1;
    animate(container, dt => {
      f.step(dt); drops.step(dt);
      angle += (reduced() ? 10 : 70) * n * dt;
      wheel.setAttribute("transform", `rotate(${angle.toFixed(1)} 200 268)`);
    });
    const update = setup(container, [
      { text: "בחרו 3V (שתי סוללות)", t: 2 },
      { text: "בחרו 4.5V (שלוש סוללות)", t: 3 },
      { text: "לחצו על «שקע בקיר» בתחתית השרטוט", t: "wall" }
    ], {
      q: "מה המתח עושה במעגל?", choices: ["דוחף את האלקטרונים לזרום", "עוצר את האלקטרונים", "שומר את החשמל בנורה"], answer: 0,
      why: "ככל שהמתח גבוה יותר, הדחיפה חזקה יותר: יותר חשמל זורם, והנורה מאירה חזק יותר."
    }, done, already);
    function set(k) {
      n = k;
      const top = 185 - 23 * n, bot = 185 + 23 * n;
      stack.innerHTML = Array.from({ length: n }, (_, i) => battV(340, top + 23 + 46 * i, 42)).join("");
      vwire.setAttribute("d", `M340 ${top} V80 H560 V290 H340 V${bot}`);
      vtext.textContent = fmt(1.5 * n) + "V";
      water.setAttribute("y", 207 - 47 * n); water.setAttribute("height", 47 * n);
      f.speed = 45 * n; drops.speed = 45 * n;
      setBulb(b, [0, 0.35, 0.68, 1][n]);
      container.querySelectorAll(".seg").forEach(s => s.classList.toggle("on", +s.dataset.n === n));
    }
    set(1);
    info.innerHTML = "<b>מתח</b> הוא הדחיפה שהסוללה נותנת לאלקטרונים. היחידה: <b>וולט (V)</b>. בחרו כמה סוללות לחבר.";
    container.querySelectorAll(".seg").forEach(s => s.addEventListener("click", () => {
      set(+s.dataset.n);
      info.innerHTML = `<b>${n === 1 ? "סוללה אחת" : n === 2 ? "שתי סוללות" : "שלוש סוללות"}: ${fmt(1.5 * n)} וולט.</b> ` +
        (n === 1 ? "דחיפה חלשה: האלקטרונים זורמים לאט, והנורה מאירה חלש." : "כמו מיכל גבוה יותר: הדחיפה חזקה יותר, הגלגל מסתובב מהר יותר, והנורה מאירה חזק יותר.");
      update(t => t.t === n);
    }));
    container.querySelectorAll(".chip").forEach(c => press(c, () => {
      container.querySelectorAll(".chip").forEach(x => x.classList.toggle("sel", x === c));
      info.innerHTML = CHIPS.find(x => x.k === c.dataset.k).text;
      update(t => t.t === c.dataset.k);
    }));
  };

  // ---------- 4. זרם ----------
  Widgets["ex-current"] = (container, cfg, done, already) => {
    const badge = (x, y, name, cls) => `<g class="counter ${cls}"><rect x="${x - 46}" y="${y - 22}" width="92" height="46" rx="10"/>
      <text x="${x}" y="${y - 4}" class="t s">${name}</text><text x="${x}" y="${y + 18}" class="num cnt">0</text></g>`;
    const inner = `
      <path d="M90 145 V90 H510 V290 H90 V235" class="w"/>
      <line x1="220" y1="268" x2="220" y2="312" class="gate"/><line x1="488" y1="200" x2="532" y2="200" class="gate"/>
      <g class="dots"></g>
      ${battV(90, 190, 90, "3V")}
      ${bulb(300, 90)}
      ${badge(220, 244, "מונה א", "ca")}${badge(436, 200, "מונה ב", "cb")}
      <text x="300" y="165" class="t big amp">זרם: 1A</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 330", inner, "זרם: שני מונים במעגל"),
      panel(`<div class="ex-seg" role="group" aria-label="הסוללה"><button type="button" class="seg on" data-v="1">סוללה 3V</button><button type="button" class="seg" data-v="2">סוללה 6V</button></div>
        <button type="button" class="link-btn ex-reset">איפוס המונים</button>`));
    const info = container.querySelector(".ex-info");
    const ca = container.querySelector(".ca .cnt"), cb = container.querySelector(".cb .cnt"), amp = container.querySelector(".amp");
    const f = flow(container.querySelector(".dots"), loop(90, 90, 510, 290), { gap: 36 });
    let A = 0, B = 0;
    f.speed = 3 * f.G;
    setBulb(container.querySelector(".bulb"), 0.5);
    info.innerHTML = "<b>זרם</b> הוא כמה חשמל עובר בחוט בכל שנייה. היחידה: <b>אמפר (A)</b>.";
    const update = setup(container, [
      { text: "חכו שמונה א יגיע ל-20, והשוו למונה ב", t: "a20" },
      { text: "החליפו לסוללה של 6V", t: "v2" }
    ], {
      q: "מונה א סופר 6 אלקטרונים בשנייה. כמה סופר מונה ב בשנייה?", choices: ["3", "6", "12"], answer: 1,
      why: "הזרם שווה בכל מקום במעגל. שום דבר לא נעלם בדרך."
    }, done, already);
    animate(container, dt => {
      f.step(dt);
      A += f.passed(130); B += f.passed(510);
      ca.textContent = A; cb.textContent = B;
      if (A >= 20) update(t => t.t === "a20");
    });
    container.querySelectorAll(".seg").forEach(s => s.addEventListener("click", () => {
      const v = +s.dataset.v;
      container.querySelectorAll(".seg").forEach(x => x.classList.toggle("on", x === s));
      f.speed = 3 * v * f.G;
      container.querySelector(".bt-v").textContent = v === 1 ? "3V" : "6V";
      amp.textContent = `זרם: ${v}A`;
      setBulb(container.querySelector(".bulb"), 0.5 * v);
      info.innerHTML = v === 1
        ? "סוללה של 3V: עוברים 3 אלקטרונים בשנייה. הזרם: 1A."
        : "סוללה של 6V דוחפת חזק יותר: עוברים פי 2. הזרם: 2A. ושני המונים עדיין שווים.";
      if (v === 2) update(t => t.t === "v2");
    }));
    container.querySelector(".ex-reset").addEventListener("click", () => { A = 0; B = 0; });
  };

  // ---------- 5. התנגדות ----------
  Widgets["ex-resist"] = (container, cfg, done, already) => {
    const RS = [0, 1, 4, 10], HS = [22, 14, 8, 4];
    const inner = `
      <path class="water-p"/><path class="pipe-wall top"/><path class="pipe-wall bot"/>
      <g class="drops"></g>
      <text x="300" y="122" class="t s">צינור צר = התנגדות גדולה</text>
      <path d="M90 205 V170 H510 V320 H90 V285" class="w"/>
      <g class="dots"></g>
      ${battV(90, 245, 80, "6V")}
      <g class="res" transform="translate(300 170)"></g>
      <text x="300" y="203" class="num rlabel"></text>
      ${bulb(410, 320)}
      <text x="235" y="262" class="t big amp"></text>`;
    container.innerHTML = stage(svgWrap("0 0 600 340", inner, "התנגדות: צינור ונגד"),
      panel(`<label class="ex-ctl"><span>הנגד: <output></output></span><input type="range" min="0" max="3" step="1" value="1" aria-label="התנגדות"></label>`));
    const info = container.querySelector(".ex-info"), range = container.querySelector("input"), out = container.querySelector("output");
    const f = flow(container.querySelector(".dots"), loop(90, 170, 510, 320), { gap: 30 });
    const drops = flow(container.querySelector(".drops"), [[20, 62], [580, 62]], { gap: 32, r: 4.5, closed: false, cls: "drop" });
    animate(container, dt => { f.step(dt); drops.step(dt); });
    const update = setup(container, [
      { text: "הגדילו את ההתנגדות עד הסוף (10Ω)", t: 3 },
      { text: "הקטינו את ההתנגדות ל-0", t: 0 }
    ], {
      q: "מה קורה לזרם כשההתנגדות גדלה?", choices: ["גדל", "קטן", "לא משתנה"], answer: 1,
      why: "התנגדות גדולה מקשה על האלקטרונים לעבור, ולכן הזרם קטן."
    }, done, already);
    function set(i) {
      const R = RS[i], h = HS[i], I = 6 / (2 + R);
      container.querySelector(".pipe-wall.top").setAttribute("d", `M20 40 H230 L250 ${62 - h} H350 L370 40 H580`);
      container.querySelector(".pipe-wall.bot").setAttribute("d", `M20 84 H230 L250 ${62 + h} H350 L370 84 H580`);
      container.querySelector(".water-p").setAttribute("d", `M20 40 H230 L250 ${62 - h} H350 L370 40 H580 V84 H370 L350 ${62 + h} H250 L230 84 H20 Z`);
      container.querySelector(".res").innerHTML = resistorInner(R);
      container.querySelector(".rlabel").textContent = R ? R + "Ω" : "בלי נגד";
      container.querySelector(".amp").textContent = `זרם: ${fmt(I)}A`;
      out.textContent = R + "Ω";
      f.speed = 15 + I * 45; drops.speed = 15 + I * 45;
      setBulb(container.querySelector(".bulb"), I / 3);
      return { R, I };
    }
    set(1);
    info.innerHTML = "<b>נגד</b> מקשה על האלקטרונים לעבור, כמו צינור צר. הזיזו את המחוון.";
    range.addEventListener("input", () => {
      const i = +range.value, { R, I } = set(i);
      info.innerHTML = i === 0 ? "<b>בלי נגד:</b> הזרם הכי גדול, 3A, והנורה מאירה הכי חזק."
        : `<b>${R}Ω:</b> הזרם ${fmt(I)}A. ככל שההתנגדות גדלה, הזרם קטן.`;
      update(t => t.t === i);
    });
  };

  // ---------- 6. חוק אוהם ----------
  Widgets["ex-ohm"] = (container, cfg, done, already) => {
    const VS = [2, 4, 6, 8, 10, 12], RS = [1, 2, 3, 4, 6];
    const F = { V: "V = I × R", I: "I = V ÷ R", R: "R = V ÷ I" };
    const inner = `
      <path d="M70 140 V80 H380 V290 H70 V230" class="w"/>
      <g class="dots"></g>
      ${battV(70, 185, 90, "2V")}
      <g transform="translate(225 80)"><rect x="-32" y="-12" width="64" height="24" rx="10" class="r-body"/></g>
      <text x="225" y="116" class="num rlabel"></text>
      <g transform="translate(380 185)"><circle r="24" class="meter"/><text y="7" class="num big">A</text></g>
      <text x="225" y="190" class="num huge reading"></text>
      <text x="225" y="222" class="num calc"></text>
      <path d="M505 50 L585 200 H425 Z" class="tri"/>
      <path d="M460 135 H550 M505 135 V200" class="tri-line"/>
      ${[["V", 505, 112], ["I", 470, 180], ["R", 540, 180]].map(([k, x, y]) => `<g class="tri-k" data-k="${k}" tabindex="0" role="button" aria-label="${k}">
        <circle cx="${x}" cy="${y - 8}" r="19"/><text x="${x}" y="${y}" class="num big">${k}</text></g>`).join("")}
      <text x="505" y="240" class="num formula">I = V ÷ R</text>
      <text x="505" y="270" class="t s mut">לחצו על אות במשולש</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 310", inner, "חוק אוהם"),
      panel(`<label class="ex-ctl"><span>מתח V: <output class="ov"></output></span><input type="range" class="rv" min="0" max="5" step="1" value="0" aria-label="מתח"></label>
        <label class="ex-ctl"><span>התנגדות R: <output class="or"></output></span><input type="range" class="rr" min="0" max="4" step="1" value="1" aria-label="התנגדות"></label>`));
    const info = container.querySelector(".ex-info"), rv = container.querySelector(".rv"), rr = container.querySelector(".rr");
    const f = flow(container.querySelector(".dots"), loop(70, 80, 380, 290), { gap: 30 });
    animate(container, dt => f.step(dt));
    info.innerHTML = "<b>חוק אוהם:</b> זרם = מתח ÷ התנגדות.";
    const update = setup(container, [
      { text: "שנו את המחוונים וקבלו זרם של 2A", t: 2 },
      { text: "עכשיו קבלו זרם של 3A", t: 3 }
    ], {
      kind: "number", q: "סוללה של 6V ונגד של 2Ω. כמה אמפר יעברו?", answer: 3, unit: "A",
      hint: "חלקו את המתח בהתנגדות: <span dir=\"ltr\">6 ÷ 2</span>.", why: "<span dir=\"ltr\">6 ÷ 2 = 3A</span>."
    }, done, already);
    function draw() {
      const V = VS[+rv.value], R = RS[+rr.value], I = V / R;
      container.querySelector(".ov").textContent = V + "V";
      container.querySelector(".or").textContent = R + "Ω";
      container.querySelector(".bt-v").textContent = V + "V";
      container.querySelector(".rlabel").textContent = R + "Ω";
      container.querySelector(".reading").textContent = fmt(I) + " A";
      container.querySelector(".calc").textContent = `${V} ÷ ${R} = ${fmt(I)}`;
      f.speed = 10 + I * 20;
      update(t => Math.abs(I - t.t) < 1e-9);
    }
    rv.addEventListener("input", draw); rr.addEventListener("input", draw);
    draw();
    container.querySelectorAll(".tri-k").forEach(k => press(k, () => {
      container.querySelectorAll(".tri-k").forEach(x => x.classList.toggle("sel", x === k));
      container.querySelector(".formula").textContent = F[k.dataset.k];
    }));
  };

  // ---------- 7. הספק ----------
  Widgets["ex-power"] = (container, cfg, done, already) => {
    const VS = [2, 3, 4, 6, 12];
    const DEV = [["זמזם", 0.1], ["ESP32", 0.5], ["מטען טלפון", 10], ["מחשב נייד", 60], ["קומקום", 2000]];
    const len = w => (Math.log10(w) + 2) / (Math.log10(2000) + 2) * 200;
    const inner = `
      ${[95, 130, 165].map(x => `<path d="M${x} 128 q-8 -10 0 -20 q8 -10 0 -20 q-8 -10 0 -20" class="heat"/>`).join("")}
      ${bulb(130, 250, 2)}
      <rect x="100" y="256" width="60" height="16" rx="4" class="stand"/>
      <text x="130" y="310" class="num huge">P = V × I</text>
      <text x="130" y="342" class="num calc"></text>
      <line x1="262" y1="20" x2="262" y2="345" class="divider"/>
      <text x="430" y="30" class="t s">כמה וואט צריך מכשיר?</text>
      ${DEV.map(([n, w], i) => { const y = 72 + i * 56; return `<text x="548" y="${y + 5}" class="t s">${n}</text>
        <rect x="${495 - len(w)}" y="${y - 11}" width="${len(w)}" height="22" rx="6" class="bar"/>
        <text x="${489 - len(w)}" y="${y + 5}" class="num s end">${fmt(w)}W</text>`; }).join("")}
      <g class="pmark"><line y1="46" y2="330" class="pline"/><text y="346" class="t s ptext"></text></g>`;
    container.innerHTML = stage(svgWrap("0 0 600 355", inner, "הספק: נורה והשוואה למכשירים"),
      panel(`<label class="ex-ctl"><span>מתח V: <output class="ov"></output></span><input type="range" class="rv" min="0" max="4" step="1" value="0" aria-label="מתח"></label>
        <label class="ex-ctl"><span>זרם I: <output class="oi"></output></span><input type="range" class="ri" min="1" max="6" step="1" value="2" aria-label="זרם"></label>`));
    const info = container.querySelector(".ex-info"), rv = container.querySelector(".rv"), ri = container.querySelector(".ri");
    const b = container.querySelector(".bulb"), pmark = container.querySelector(".pmark");
    info.innerHTML = "<b>הספק</b> הוא כמה עבודה החשמל עושה בכל שנייה: אור, חום או תנועה. היחידה: <b>וואט (W)</b>.";
    const update = setup(container, [
      { text: "הגיעו להספק של 6W", t: 6 },
      { text: "הגיעו להספק של 12W", t: 12 }
    ], {
      kind: "number", q: "מטען טלפון נותן 5V ו-2A. מה ההספק?", answer: 10, unit: "W",
      hint: "הספק = מתח × זרם.", why: "<span dir=\"ltr\">5 × 2 = 10W</span>."
    }, done, already);
    function draw() {
      const V = VS[+rv.value], I = +ri.value / 2, P = V * I;
      container.querySelector(".ov").textContent = V + "V";
      container.querySelector(".oi").textContent = fmt(I) + "A";
      container.querySelector(".calc").textContent = `${V}V × ${fmt(I)}A = ${fmt(P)}W`;
      pmark.setAttribute("transform", `translate(${(495 - len(P)).toFixed(1)} 0)`);
      container.querySelector(".ptext").textContent = `הנורה: ${fmt(P)}W`;
      setBulb(b, Math.min(1, Math.pow(P / 36, 0.6)));
      container.querySelectorAll(".heat").forEach(h => { h.style.opacity = Math.min(1, P / 30).toFixed(2); });
      update(t => Math.abs(P - t.t) < 1e-9);
    }
    rv.addEventListener("input", draw); ri.addEventListener("input", draw);
    draw();
  };

  // ---------- 8. קצר בסוללה: והנזק שהוא עושה ----------
  Widgets["ex-short"] = (container, cfg, done, already) => {
    const SHORT = [[90, 290], [510, 290], [510, 90], [380, 90], [380, 175], [220, 175], [220, 90], [90, 90]];
    const inner = `
      <path d="M90 145 V90 H510 V290 H90 V235" class="w main"/>
      <g class="short-w" tabindex="0" role="button" aria-label="חוט שעוקף את הנורה: לחצו כדי לחבר או לנתק">
        <path d="M220 90 V175 H380 V90" class="hit-line"/><path d="M220 90 V175 H380 V90" class="ghost"/></g>
      <g class="dots"></g>
      <g class="smoke-w">${[[240, 160], [300, 165], [360, 160], [510, 200]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="9" style="animation-delay:${i * 0.4}s"/>`).join("")}</g>
      ${[40, 140].map(x => `<path d="M${x} 168 q-7 -9 0 -18 q7 -9 0 -18 q-7 -9 0 -18" class="heat bheat"/>`).join("")}
      ${battV(90, 190, 90, "3V")}
      ${bulb(300, 90)}
      <text x="300" y="245" class="t big amp">זרם: 1A</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 320", inner, "קצר חשמלי בסוללה"), panel());
    const svg = container.querySelector(".ex-svg"), info = container.querySelector(".ex-info"), g = container.querySelector(".dots");
    const b = container.querySelector(".bulb"), amp = container.querySelector(".amp");
    let f = flow(g, loop(90, 90, 510, 290), { gap: 30, speed: 80 }), shorted = false, heat = 0, level = 0;
    setBulb(b, 1);
    const LEVELS = [
      "",
      "<b class=\"danger-t\">קצר!</b> האלקטרונים עוקפים את הנורה דרך החוט, שכמעט אין בו התנגדות. הזרם גדול מאוד, והחוטים מתחממים.",
      "החוט חם מאוד: <b>הבידוד</b>, הפלסטיק שמסביב לחוט, נמס ומעלה עשן.",
      "<b class=\"danger-t\">הסוללה מתחממת ומתנפחת.</b> סוללה כזו יכולה לדלוף חומר מסוכן. סוללה של טלפון יכולה אפילו לבעור."
    ];
    info.innerHTML = "הנורה דולקת. הקו המקווקו הוא מקום לחוט, שמחבר את שני הצדדים של הנורה.";
    const update = setup(container, [
      { text: "חברו את החוט: לחצו על הקו המקווקו", t: "on" },
      { text: "חכו וראו מה קורה לחוטים ולסוללה", t: "hot" },
      { text: "מהר! נתקו את החוט (לחצו עליו)", t: "off" }
    ], {
      q: "מה קורה בקצר?", choices: ["הזרם גדול מאוד, והחוטים והסוללה מתחממים", "הזרם נעצר", "הנורה מאירה חזק יותר"], answer: 0,
      why: "בקצר האלקטרונים עוברים בדרך שכמעט אין בה התנגדות. הזרם גדל מאוד, והחום יכול להמיס חוטים ולגרום לשריפה."
    }, done, already);
    animate(container, dt => {
      f.step(dt);
      heat = shorted ? Math.min(5, heat + dt) : Math.max(0, heat - 1.5 * dt);
      const lv = heat > 4 ? 3 : heat > 2 ? 2 : heat > 0.05 ? 1 : 0;
      if (lv !== level) {
        level = lv;
        [1, 2, 3].forEach(n => svg.classList.toggle("hot" + n, lv >= n));
        if (shorted) info.innerHTML = LEVELS[lv];
        if (lv === 3) update(t => t.t === "hot");
      }
    });
    press(container.querySelector(".short-w"), () => {
      shorted = !shorted;
      f.remove();
      f = shorted ? flow(g, SHORT, { gap: 16, speed: 360, r: 4.5 }) : flow(g, loop(90, 90, 510, 290), { gap: 30, speed: 80 });
      svg.classList.toggle("shorted", shorted);
      setBulb(b, shorted ? 0 : 1);
      amp.textContent = shorted ? "זרם: יותר מ-5A!" : "זרם: 1A";
      info.innerHTML = shorted ? LEVELS[1] : "החוט נותק. האלקטרונים שוב עוברים דרך הנורה, והזרם חזר להיות 1A. החוטים והסוללה מתקררים לאט.";
      update(t => t.t === (shorted ? "on" : "off"));
    });
  };

  // ---------- 9. החשמל בכרטיס: לחצן וזמזם ----------
  let audio = null;
  function tone(on) {
    try {
      if (on) {
        audio = audio || { ctx: new (window.AudioContext || window.webkitAudioContext)() };
        if (audio.osc) return;
        const o = audio.ctx.createOscillator(), gn = audio.ctx.createGain();
        o.type = "square"; o.frequency.value = 880; gn.gain.value = 0.04;
        o.connect(gn).connect(audio.ctx.destination); o.start();
        audio.osc = o;
      } else if (audio && audio.osc) { audio.osc.stop(); audio.osc = null; }
    } catch (e) { /* בלי צליל — לא נורא */ }
  }
  const pinPad = (y, name) => `<rect x="196" y="${y - 6}" width="20" height="12" rx="2" class="pad"/><text x="172" y="${y + 5}" class="num pin-n">${name}</text>`;
  const BOARD = `<rect x="30" y="40" width="170" height="260" rx="10" class="board"/>
      <rect x="62" y="130" width="96" height="80" rx="5" class="esp-chip"/><text x="110" y="176" class="num">ESP32</text>
      <rect x="92" y="296" width="36" height="14" rx="3" class="usb"/>`;

  Widgets["ex-board"] = (container, cfg, done, already) => {
    const inner = `
      <path d="M216 110 H310 M350 110 H440 V280 H216" class="w"/>
      <path d="M216 195 H458 M502 195 H540 V280 H440" class="w"/>
      <g class="dots d1"></g><g class="dots d2"></g>
      ${BOARD}
      ${pinPad(110, "G4")}${pinPad(195, "G23")}${pinPad(280, "GND")}
      <rect x="315" y="103" width="30" height="14" class="gap"/>
      <g class="push" tabindex="0" role="button" aria-label="לחצן: לחצו והחזיקו">
        <rect x="290" y="40" width="80" height="85" class="hit"/>
        <circle cx="310" cy="110" r="5" class="sw-pin"/><circle cx="350" cy="110" r="5" class="sw-pin"/>
        <g class="push-move"><line x1="304" y1="96" x2="356" y2="96" class="bridge"/><rect x="326" y="74" width="8" height="22" class="plunger"/><rect x="314" y="62" width="32" height="14" rx="5" class="cap"/></g>
      </g>
      <text x="330" y="46" class="t s">לחצן</text>
      <circle cx="480" cy="195" r="24" class="buzz"/><circle cx="480" cy="195" r="5" class="buzz-hole"/>
      <text x="466" y="168" class="num s">+</text>
      <path d="M462 158 q18 -14 36 0 M452 144 q28 -22 56 0" class="waves"/>
      <text x="480" y="240" class="t s">זמזם</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 320", inner, "ESP32 עם לחצן וזמזם"), panel());
    const svg = container.querySelector(".ex-svg"), info = container.querySelector(".ex-info"), btn = container.querySelector(".push");
    const f1 = flow(container.querySelector(".d1"), [[196, 280], [440, 280], [440, 110], [196, 110]], { gap: 30 });
    const f2 = flow(container.querySelector(".d2"), [[196, 280], [540, 280], [540, 195], [196, 195]], { gap: 30 });
    f2.off = 14;
    animate(container, dt => { f1.step(dt); f2.step(dt); });
    info.innerHTML = "על הכרטיס רצה תוכנית: כשלוחצים על הלחצן, הזמזם מצפצף. לחצו על הלחצן והחזיקו.";
    const update = setup(container, [
      { text: "לחצו על הלחצן והחזיקו", t: "buzz" },
      { text: "עזבו את הלחצן", t: "release" }
    ], {
      q: "במעגל הזה, הלחצן עובד כמו:", choices: ["מתג", "סוללה", "נורה"], answer: 0,
      why: "כשלוחצים, הלחצן סוגר את המעגל. כשעוזבים, הוא פותח אותו."
    }, done, already);
    let down = false, timer = 0;
    function pressDown() {
      if (down) return;
      down = true; btn.classList.add("down"); svg.classList.add("thinking");
      f1.speed = 50;
      info.innerHTML = "1. הלחצן <b>סוגר את המעגל</b> בין G4 ל-GND, בדיוק כמו מתג. המעבד מרגיש שהמעגל נסגר.";
      timer = setTimeout(() => {
        if (!down) return;
        svg.classList.remove("thinking"); svg.classList.add("beep"); tone(true);
        f2.speed = 50;
        info.innerHTML = "2. התוכנית נותנת מתח ברגל G23. המעגל של הזמזם נסגר, והוא מצפצף. הזמזם הוא כמו הנורה: הוא משתמש בחשמל.";
        update(t => t.t === "buzz");
      }, reduced() ? 50 : 600);
    }
    function release() {
      if (!down) return;
      down = false; clearTimeout(timer);
      btn.classList.remove("down"); svg.classList.remove("thinking", "beep"); tone(false);
      f1.speed = 0; f2.speed = 0;
      info.innerHTML = "עזבתם: המעגל של הלחצן נפתח, והתוכנית מכבה את הזמזם.";
      update(t => t.t === "release");
    }
    btn.addEventListener("pointerdown", e => { e.preventDefault(); pressDown(); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, release));
    btn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); pressDown(); } });
    btn.addEventListener("keyup", release);
  };

  // ---------- 10. קצר בכרטיס ----------
  Widgets["ex-bshort"] = (container, cfg, done, already) => {
    const inner = `
      <rect x="10" y="90" width="130" height="85" rx="6" fill="#334155"/><rect x="18" y="98" width="114" height="69" rx="2" class="lap-scr"/>
      <g class="usb-pop"><rect x="24" y="112" width="102" height="40" rx="5"/><text x="75" y="129" class="t s">⚠ יציאת USB</text><text x="75" y="146" class="t s">כובתה</text></g>
      <path d="M2 179 H148 L140 189 H10 Z" fill="#64748b"/>
      <text x="75" y="212" class="t s">מחשב</text>
      <path d="M140 140 C170 140 170 160 200 160" class="cable-u"/>
      <g class="bw" tabindex="0" role="button" aria-label="חוט בין 3V3 ל-GND: לחצו כדי לחבר או להוריד">
        <path d="M390 100 H480 V240 H390" class="hit-line"/><path d="M390 100 H480 V240 H390" class="ghost"/></g>
      <g class="dots"></g>
      <rect x="200" y="50" width="170" height="230" rx="10" class="board"/>
      <rect x="240" y="110" width="90" height="80" rx="5" class="esp-chip"/><text x="285" y="155" class="num">ESP32</text>
      <rect x="220" y="222" width="44" height="24" rx="3" class="reg"/>
      <circle cx="350" cy="70" r="7" class="pled"/>
      <rect x="370" y="94" width="20" height="12" rx="2" class="pad"/><text x="345" y="105" class="num pin-n">3V3</text>
      <rect x="370" y="234" width="20" height="12" rx="2" class="pad"/><text x="345" y="245" class="num pin-n">GND</text>
      <text x="530" y="175" class="t s mut">חוט</text>`;
    container.innerHTML = stage(svgWrap("0 0 560 300", inner, "קצר בכרטיס: חוט בין 3V3 ל-GND"), panel());
    const svg = container.querySelector(".ex-svg"), info = container.querySelector(".ex-info");
    const f = flow(container.querySelector(".dots"), [[355, 240], [480, 240], [480, 100], [355, 100]], { gap: 16, r: 4.5 });
    animate(container, dt => f.step(dt));
    let shorted = false, timer = 0;
    info.innerHTML = "הכרטיס מחובר למחשב ועובד: הנורית הקטנה דולקת. הקו המקווקו הוא חוט שמישהו חיבר בטעות בין 3V3 ל-GND.";
    const update = setup(container, [
      { text: "חברו את החוט (לחצו על הקו המקווקו)", t: "on" },
      { text: "חכו וראו מה המחשב עושה", t: "usb" },
      { text: "הורידו את החוט (לחצו עליו שוב)", t: "off" }
    ], {
      q: "מה בודקים לפני שמחברים את הכרטיס למחשב?", choices: ["שאין חוט שמחבר ישירות בין 3V3 ל-GND", "שהזמזם מצפצף", "שהמחשב טעון"], answer: 0,
      why: "חוט כזה עושה קצר. בודקים את החיבורים לפני שמחברים את הכבל."
    }, done, already);
    press(container.querySelector(".bw"), () => {
      shorted = !shorted;
      clearTimeout(timer);
      svg.classList.toggle("shorted", shorted);
      svg.classList.remove("usboff");
      f.speed = shorted ? 380 : 0;
      if (shorted) {
        info.innerHTML = "<b class=\"danger-t\">קצר!</b> החוט מחבר את 3V3 ישירות ל-GND. הזרם עוקף את כל הכרטיס, והרכיב שמוריד את המתח (באדום) מתחמם מאוד.";
        update(t => t.t === "on");
        timer = setTimeout(() => {
          svg.classList.add("usboff"); f.speed = 0;
          info.innerHTML = "המחשב זיהה זרם גדול מדי, וכיבה את יציאת ה-USB כדי להגן על עצמו. לא כל מחשב עושה את זה: קצר כזה יכול לשרוף את הכרטיס, ולפעמים גם את יציאת ה-USB של המחשב.";
          update(t => t.t === "usb");
        }, reduced() ? 300 : 1800);
      } else {
        info.innerHTML = "החוט הוסר, והכרטיס עובד שוב. הפעם היה מזל: הוא לא נשרף.";
        update(t => t.t === "off");
      }
    });
  };

  // ---------- 11. החשמל בבית ----------
  // מתג אנכי: פתוח = הידית מוטה הצידה
  const knife = (x, y1, y2) => `<rect x="${x - 30}" y="${y1 - 12}" width="60" height="${y2 - y1 + 24}" class="hit"/>
    <circle cx="${x}" cy="${y1}" r="6" class="sw-pin"/><circle cx="${x}" cy="${y2}" r="6" class="sw-pin"/>
    <line x1="${x}" y1="${y1}" x2="${x + 28}" y2="${y1 + 40}" class="lever"/>`;
  const setKnife = (g, x, y1, y2, closed) => {
    const l = g.querySelector(".lever");
    l.setAttribute("x2", closed ? x : x + 28); l.setAttribute("y2", closed ? y2 : y1 + 40);
  };
  Widgets["ex-home"] = (container, cfg, done, already) => {
    const PAIR = {
      src: "<b>סוללה ↔ לוח החשמל.</b> שניהם נותנים את הדחיפה, המתח. בסוללה 1.5V. בבית 230V: מתח מסוכן לחיים.",
      sw: "<b>מתג ↔ מתג על הקיר.</b> שניהם פותחים וסוגרים את המעגל.",
      lamp: "<b>נורה ↔ מנורה.</b> שתיהן משתמשות בחשמל ומאירות.",
      wire: "<b>חוטים ↔ חוטים בתוך הקיר.</b> לכל מנורה בבית יש שני חוטים: אחד מביא את החשמל, והשני מחזיר אותו. כך נסגר המעגל."
    };
    const part = (k, side, html) => `<g class="part" data-k="${k}" data-s="${side}" tabindex="0" role="button">${html}</g>`;
    const inner = `
      <text x="125" y="24" class="t">מעגל עם סוללה</text><text x="455" y="24" class="t">המעגל בבית</text>
      <rect x="268" y="36" width="364" height="282" rx="12" class="wall"/>
      ${part("wire", "b", `<path d="M40 145 V80 H210 V155 M210 205 V280 H40 V215" class="hitw"/><path d="M40 145 V80 H210 V155 M210 205 V280 H40 V215" class="w"/>`)}
      ${part("wire", "h", `<path d="M310 140 V80 H600 V155 M600 205 V280 H310 V220" class="hitw"/><path d="M310 140 V80 H600 V155 M600 205 V280 H310 V220" class="w"/>`)}
      <g class="dots db"></g><g class="dots dh"></g>
      <rect x="203" y="161" width="14" height="38" class="gap"/><rect x="593" y="161" width="14" height="38" class="gap home-gap"/>
      ${part("src", "b", battV(40, 180, 70, "1.5V"))}
      ${part("src", "h", `<rect x="285" y="140" width="50" height="80" rx="5" class="panel-box"/><text x="310" y="170" class="num s light">230V</text>
        <rect x="296" y="182" width="10" height="22" rx="2" class="mini-brk"/><rect x="314" y="182" width="10" height="22" rx="2" class="mini-brk"/>`)}
      ${part("lamp", "b", bulb(125, 80, 0.8))}
      ${part("lamp", "h", `<g transform="translate(455 80) scale(1 -1) translate(-455 -80)">${bulb(455, 80)}</g><line x1="455" y1="40" x2="455" y2="80" class="w thin"/>`)}
      ${part("sw", "b", knife(210, 155, 205))}
      ${part("sw", "h", `<rect x="584" y="138" width="32" height="84" rx="6" class="plate"/>${knife(600, 155, 205)}`)}
      <text x="310" y="306" class="t s">לוח חשמל</text>`;
    container.innerHTML = stage(svgWrap("0 0 640 330", inner, "מעגל עם סוללה, ולידו המעגל בבית"), panel());
    const info = container.querySelector(".ex-info");
    const fb = flow(container.querySelector(".db"), loop(40, 80, 210, 280), { gap: 26 });
    const fh = flow(container.querySelector(".dh"), loop(310, 80, 600, 280), { gap: 30 });
    const closed = { b: false, h: false }, seen = new Set();
    let t = 0;
    animate(container, dt => {
      fb.step(dt); t += dt;
      if (closed.h) { fh.off = 12 * Math.sin(t * Math.PI * 2 * (reduced() ? 0.2 : 1.2)); fh.draw(); }
    });
    info.innerHTML = "שני המעגלים בנויים אותו דבר. לחצו על חלק באחד מהם, ותראו את החלק המקביל בשני.";
    const update = setup(container, [
      { text: "הדליקו את המנורה בבית (המתג על הקיר)", t: "home" },
      { text: "לחצו על לוח החשמל, על המנורה ועל החוטים בבית", t: "parts" }
    ], {
      q: "מה דומה בין מעגל הסוללה למעגל בבית?", choices: ["בשניהם החשמל עובר רק במעגל סגור", "בשניהם יש 1.5V", "אין ביניהם שום דבר דומה"], answer: 0,
      why: "בשניהם יש מקור מתח, מתג, צרכן (נורה) וחוטים שסוגרים מעגל. ההבדל: בבית המתח גבוה ומסוכן."
    }, done, already);
    container.querySelectorAll(".part").forEach(p => press(p, () => {
      const k = p.dataset.k, s = p.dataset.s;
      container.querySelectorAll(".part").forEach(x => x.classList.toggle("pair", x.dataset.k === k));
      info.innerHTML = PAIR[k];
      if (k === "sw") {
        closed[s] = !closed[s];
        const x = s === "b" ? 210 : 600;
        setKnife(p, x, 155, 205, closed[s]);
        setBulb(container.querySelector(`.part[data-k="lamp"][data-s="${s}"] .bulb`), closed[s] ? 1 : 0);
        if (s === "b") fb.speed = closed.b ? 60 : 0;
        if (s === "h" && closed.h) {
          info.innerHTML += " בבית האלקטרונים לא זורמים בכיוון אחד: הם זזים הלוך וחזור, 50 פעמים בשנייה. זה נקרא <b>זרם חילופין</b>. אבל גם כאן, בלי מעגל סגור אין אור.";
          update(x => x.t === "home");
        }
      } else if (s === "h") {
        seen.add(k);
        if (seen.has("src") && seen.has("lamp") && seen.has("wire")) update(x => x.t === "parts");
      }
    }));
  };

  // ---------- 12. מפסק בלוח החשמל: עומס וקצר בבית ----------
  Widgets["ex-breaker"] = (container, cfg, done, already) => {
    const APPS = [
      { k: "lamp", name: "מנורה", icon: "💡", a: 0.5 }, { k: "tv", name: "טלוויזיה", icon: "📺", a: 1 },
      { k: "kettle", name: "קומקום", icon: "☕", a: 9 }, { k: "heat", name: "תנור חימום", icon: "🔥", a: 9 },
      { k: "bad", name: "כבל פגום", icon: "⚡", a: 0 }
    ];
    const XS = [185, 270, 355, 440, 535], LIMIT = 16, MAXA = 20, BX = 150, BW = 440;
    const inner = `
      <text x="75" y="48" class="t s">לוח חשמל</text>
      <rect x="20" y="60" width="110" height="220" rx="8" class="panel-box"/>
      <g class="brk" tabindex="0" role="button" aria-label="מפסק">
        <rect x="45" y="110" width="60" height="110" rx="6" class="brk-body"/>
        <rect x="63" y="122" width="24" height="40" rx="4" class="brk-lever"/>
      </g>
      <text x="75" y="244" class="t s light">מפסק</text><text x="75" y="266" class="num s light">16A</text>
      <path d="M130 90 H600 M130 250 H600" class="w rail"/>
      ${APPS.map((p, i) => `<g class="app ${p.k === "bad" ? "bad" : ""}" data-i="${i}" tabindex="0" role="button" aria-label="${p.name}">
        <line x1="${XS[i]}" y1="90" x2="${XS[i]}" y2="250" class="rung"/>
        <rect x="${XS[i] - 38}" y="132" width="76" height="72" rx="10" class="app-box"/>
        <text x="${XS[i]}" y="164" class="icon">${p.icon}</text>
        <text x="${XS[i]}" y="190" class="t s">${p.name}</text>
        <text x="${XS[i]}" y="230" class="num s app-a">${p.k === "bad" ? "קצר" : fmt(p.a) + "A"}</text></g>`).join("")}
      <rect x="${BX}" y="282" width="${BW}" height="18" rx="9" class="meter-bg"/>
      <rect x="${BX}" y="282" width="0" height="18" rx="9" class="meter-fill"/>
      <line x1="${BX + BW * LIMIT / MAXA}" y1="276" x2="${BX + BW * LIMIT / MAXA}" y2="306" class="limit"/>
      <text x="${BX + BW * LIMIT / MAXA}" y="272" class="num s">16A</text>
      <text x="370" y="326" class="t s total"></text>`;
    container.innerHTML = stage(svgWrap("0 0 620 335", inner, "לוח חשמל עם מפסק, ומכשירים בבית"), panel());
    const svg = container.querySelector(".ex-svg"), info = container.querySelector(".ex-info");
    const fill = container.querySelector(".meter-fill"), total = container.querySelector(".total");
    const on = new Set(["lamp"]);
    let tripped = false, overT = 0, shortT = 0;
    info.innerHTML = "כל מכשיר מחובר לאותם שני חוטים. לחצו על מכשיר כדי להדליק או לכבות אותו.";
    const update = setup(container, [
      { text: "הדליקו את הקומקום ואת תנור החימום יחד", t: "over" },
      { text: "החזירו את המפסק (לחצו עליו)", t: "reset" },
      { text: "חברו את המכשיר עם הכבל הפגום", t: "short" }
    ], {
      q: "מה התפקיד של המפסק בלוח החשמל?", choices: ["לנתק את החשמל כשהזרם גדול מדי, לפני שהחוטים מתחממים", "להגדיל את המתח", "לחסוך בחשמל"], answer: 0,
      why: "המפסק מגן על החוטים בקיר. כשהזרם גדול מדי, הוא קופץ ומנתק את החשמל."
    }, done, already);
    const amps = () => APPS.filter(p => on.has(p.k)).reduce((s, p) => s + p.a, 0);
    function draw() {
      const I = tripped ? 0 : on.has("bad") ? MAXA : amps();
      APPS.forEach((p, i) => container.querySelector(`.app[data-i="${i}"]`).classList.toggle("on", on.has(p.k)));
      svg.classList.toggle("tripped", tripped);
      fill.setAttribute("width", (BW * Math.min(1, I / MAXA)).toFixed(1));
      fill.classList.toggle("over", I > LIMIT);
      total.textContent = tripped ? "אין חשמל: המפסק קפץ" : on.has("bad") ? "זרם: ענק!" : `זרם: ${fmt(I)}A`;
    }
    function trip(why) {
      tripped = true; overT = 0; shortT = 0;
      svg.classList.remove("hot");
      info.innerHTML = why === "short"
        ? "<b class=\"danger-t\">קצר! המפסק קפץ מיד.</b> בכבל הפגום שני החוטים נוגעים זה בזה, והזרם ענק. בלי מפסק, החוטים בקיר היו מתחממים, הבידוד היה נמס, ויכולה הייתה לפרוץ שריפה."
        : "<b>המפסק קפץ!</b> הקומקום והתנור יחד צריכים יותר מ-16A. זרם כזה היה מחמם את החוטים בקיר, והמפסק ניתק את החשמל לפני שזה קרה.";
      draw();
      update(t => t.t === why);
    }
    animate(container, dt => {
      if (tripped) return;
      if (on.has("bad")) { shortT += dt; if (shortT > 0.3) trip("short"); }
      else if (amps() > LIMIT) { overT += dt; svg.classList.add("hot"); if (overT > 1.5) trip("over"); }
      else { overT = 0; svg.classList.remove("hot"); }
    });
    container.querySelectorAll(".app").forEach(a => press(a, () => {
      const p = APPS[+a.dataset.i];
      on.has(p.k) ? on.delete(p.k) : on.add(p.k);
      draw();
      if (tripped) info.innerHTML = "אין חשמל, כי המפסק קפץ. לחצו על המפסק כדי להחזיר אותו.";
      else if (p.k === "bad") info.innerHTML = on.has("bad") ? "הכבל של המכשיר הזה פגום: שני החוטים שבתוכו נוגעים זה בזה." : "ניתקתם את המכשיר עם הכבל הפגום.";
      else info.innerHTML = `${p.name}: ${fmt(p.a)}A. כל מכשיר מחובר בנפרד לשני החוטים, ולכן הזרמים מתחברים: סך הכול ${fmt(amps())}A.`;
    }));
    press(container.querySelector(".brk"), () => {
      if (!tripped) { info.innerHTML = "המפסק פועל. הוא יקפוץ לבד אם הזרם יהיה גדול מ-16A."; return; }
      tripped = false;
      info.innerHTML = "החזרתם את המפסק. אם הבעיה עדיין קיימת, הוא יקפוץ שוב. כבו מכשיר, או נתקו את הכבל הפגום.";
      draw();
      update(t => t.t === "reset");
    });
    draw();
  };

  // ---------- 13. סיכום: התאמה ----------
  Widgets["ex-match"] = (container, cfg, done, already) => {
    const C = [
      { k: "v", name: "מתח", unit: "וולט (V)", mean: "כמה חזק הסוללה דוחפת", water: "גובה המים", f: "" },
      { k: "i", name: "זרם", unit: "אמפר (A)", mean: "כמה חשמל עובר בכל שנייה", water: "כמה מים עוברים בשנייה", f: "I = V ÷ R" },
      { k: "r", name: "התנגדות", unit: "אוהם (Ω)", mean: "כמה קשה לחשמל לעבור", water: "צינור צר", f: "" },
      { k: "p", name: "הספק", unit: "וואט (W)", mean: "כמה עבודה החשמל עושה בכל שנייה", water: "כמה עבודה המים עושים", f: "P = V × I" }
    ];
    const ROUNDS = [{ title: "התאימו לכל מושג את היחידה שלו", key: "unit", order: [2, 0, 3, 1] },
                    { title: "התאימו לכל מושג את ההסבר שלו", key: "mean", order: [1, 3, 0, 2] }];
    const table = () => `<table class="ex-table"><tr><th>מושג</th><th>יחידה</th><th>מה זה</th><th>במים</th><th>נוסחה</th></tr>
      ${C.map(c => `<tr><td><b>${c.name}</b></td><td>${c.unit}</td><td>${c.mean}</td><td>${c.water}</td><td dir="ltr">${c.f}</td></tr>`).join("")}</table>`;
    let r = 0;
    const show = () => {
      const R = ROUNDS[r];
      container.innerHTML = `<div class="ex-match">
        <div class="ex-task"><span class="tl-dots">${ROUNDS.map((_, i) => `<i class="${i < r ? "on" : ""}"></i>`).join("")}</span><span>🎯 ${R.title}</span></div>
        <div class="m-cols"><div class="m-col">${C.map(c => `<button type="button" class="m-item m-left" data-k="${c.k}">${c.name}</button>`).join("")}</div>
        <div class="m-col">${R.order.map(i => `<button type="button" class="m-item m-right" data-k="${C[i].k}">${C[i][R.key]}</button>`).join("")}</div></div>
        <div class="ex-info" aria-live="polite">לחצו על מושג, ואחר כך על מה שמתאים לו.</div></div>`;
      let sel = null, left = 4;
      const info = container.querySelector(".ex-info");
      container.querySelectorAll(".m-item").forEach(b => b.addEventListener("click", () => {
        if (b.classList.contains("ok")) return;
        const side = b.classList.contains("m-left") ? "L" : "R";
        if (!sel || sel.side === side) {
          container.querySelectorAll(".m-item.sel").forEach(x => x.classList.remove("sel"));
          sel = { side, b }; b.classList.add("sel"); return;
        }
        if (sel.b.dataset.k === b.dataset.k) {
          const n = 4 - left + 1;
          [sel.b, b].forEach(x => { x.classList.remove("sel"); x.classList.add("ok", "c" + n); x.disabled = true; });
          info.innerHTML = "✓ נכון.";
          sel = null;
          if (--left === 0) {
            if (++r < ROUNDS.length) setTimeout(show, 700);
            else setTimeout(final, 700);
          }
        } else {
          b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
          info.innerHTML = "לא מתאים. נסו שוב.";
        }
      }));
    };
    const final = () => {
      container.innerHTML = `<div class="ex-match"><div class="ex-task"><span class="tl-done">✓ כל ההתאמות נכונות. הנה כל המושגים יחד:</span></div>${table()}</div>`;
      done();
    };
    if (PREVIEW) {
      container.innerHTML = `<div class="ex-match">${ROUNDS.map((R, n) => `<div class="ex-preview ex-round"><b>סבב ${n + 1}: ${R.title}</b>
        ${C.map(c => `<div>${c.name} ← ${c[R.key]}</div>`).join("")}</div>`).join("")}${table()}</div>`;
      container.querySelectorAll(".ex-round").forEach((el, n) => note(el, `סבב ${n + 1}`, `סבב התאמה ${n + 1}`));
      note(container.querySelector(".ex-table"), "טבלה", "טבלת הסיכום שמופיעה בסוף");
      done();
      return;
    }
    already ? final() : show();
  };

  // במצב הערות: לזכור איזה רכיב נבנה, כדי לכתוב אותו בהערות
  Object.keys(Widgets).filter(k => k.startsWith("ex-")).forEach(k => {
    const fn = Widgets[k];
    Widgets[k] = (...args) => { current = k; seq = 0; return fn(...args); };
  });
})();
