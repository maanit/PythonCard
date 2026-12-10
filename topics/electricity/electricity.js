// ===== רכיבים לשיעור "חשמל: מה צריך לדעת" =====
// כל רכיב: שרטוט SVG מונפש, ולידו (בטלפון: מתחתיו) לוח צד עם משימה, הסבר ושאלה קצרה.
// השאלה נמצאת בתוך הרכיב, כדי שהכול ייראה במסך אחד בלי לגלול.
//   Widgets["ex-switch"]  — מעגל עם סוללה, נורה ומתג
//   Widgets["ex-predict"] — ארבעה מעגלים: מנחשים אילו נורות יידלקו
//   Widgets["ex-voltage"] — מתח: מיכל מים, ומעגל עם 1–3 סוללות. סרגל מתחים (1.5V עד 230V)
//   Widgets["ex-current"] — זרם: שני מונים שסופרים אלקטרונים בשני מקומות במעגל
//   Widgets["ex-resist"]  — התנגדות: צינור צר, ונגד שמשנים את ערכו
//   Widgets["ex-ohm"]     — חוק אוהם: מחוונים למתח ולהתנגדות, מד זרם ומשולש V/I/R
//   Widgets["ex-power"]   — הספק: מחוונים למתח ולזרם, נורה שמתחממת, והשוואה למכשירים
//   Widgets["ex-short"]   — קצר: חוט שעוקף את הנורה
//   Widgets["ex-series"]  — טור ומקביל: מוציאים נורות
//   Widgets["ex-led"]     — LED ונגד: כיוון ה-LED, ונגדים בגדלים שונים
//   Widgets["ex-pin"]     — רגל של ה-ESP32 מדליקה LED (ומנוע שצריך זרם גדול מדי)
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
    if (!already) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  // משימות, ואחריהן שאלה. רק כשעונים נכון על השאלה, הרכיב הושלם
  function setup(container, tasks, q, done, already) {
    const taskEl = container.querySelector(".ex-task"), qEl = container.querySelector(".ex-quiz");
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
    0: ["#111827"], 10: ["#7c2d12", "#111827", "#111827", "#ca8a04"], 20: ["#dc2626", "#111827", "#111827", "#ca8a04"],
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

  // LED: הרגליים מגיעות לחוט בנקודה (0, 0). הרגל הארוכה (+) מימין
  const LED_SHAPE = `<circle cy="-60" r="46" class="led-glow"/>
    <path d="M-6 -38 V-16 L-20 0" class="leg"/>
    <path d="M6 -38 V-27 L13 -21 V-11 L20 0" class="leg"/>
    <rect x="-17" y="-44" width="34" height="7" rx="2" class="led-rim"/>
    <path d="M-14 -44 V-64 A14 14 0 0 1 14 -64 V-44 Z" class="led-dome"/>
    <g class="smoke"><circle cx="-5" cy="-84" r="7"/><circle cx="6" cy="-94" r="9"/><circle cx="-2" cy="-108" r="11"/></g>`;

  // מעגל מלבני רגיל: הסוללה בצד שמאל. האלקטרונים יוצאים מהמינוס (למטה) וחוזרים לפלוס (למעלה)
  const loop = (l, t, r, b) => [[l, b], [r, b], [r, t], [l, t]];

  // ---------- 1. מעגל עם מתג ----------
  Widgets["ex-switch"] = (container, cfg, done, already) => {
    const inner = `
      <path d="M90 145 V90 H510 V290 H330 M270 290 H90 V235" class="w"/>
      <g class="dots"></g>
      ${battV(90, 190, 90, "1.5V")}
      ${bulb(300, 90)}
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
    info.innerHTML = "הנקודות הכחולות הן <b>אלקטרונים</b>: חלקיקים קטנים מאוד שנמצאים בתוך החוט. לחצו על המתג.";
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
    const inner = CASES.map((c, i) => `<g class="cell" data-i="${i}" tabindex="0" role="button" aria-label="מעגל ${i + 1}" transform="translate(${ORIG[i][0]} ${ORIG[i][1]})">
        <rect x="6" y="6" width="288" height="168" rx="14" class="cell-bg"/>
        <path d="${c.wire}" class="w thin"/>${c.extra || ""}
        <g class="dots"></g>
        ${battH(150, 140, 0.7)}${bulb(150, 62, 0.75)}
        <g class="badge"><rect x="14" y="14" width="96" height="28" rx="14"/><text x="62" y="33" class="t s">?</text></g>
        <text x="268" y="34" class="mark"></text>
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
        info.innerHTML = "<b>מעגל " + (i + 1) + ":</b> " + CASES[i].why;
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
      ${battV(90, 190, 90, "1.5V")}
      ${bulb(300, 90)}
      ${badge(220, 244, "מונה א", "ca")}${badge(436, 200, "מונה ב", "cb")}
      <text x="300" y="165" class="t big amp">זרם: 150 mA</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 330", inner, "זרם: שני מונים במעגל"),
      panel(`<div class="ex-seg" role="group" aria-label="הסוללה"><button type="button" class="seg on" data-v="1">סוללה 1.5V</button><button type="button" class="seg" data-v="2">סוללה 3V</button></div>
        <button type="button" class="link-btn ex-reset">איפוס המונים</button>`));
    const info = container.querySelector(".ex-info");
    const ca = container.querySelector(".ca .cnt"), cb = container.querySelector(".cb .cnt"), amp = container.querySelector(".amp");
    const f = flow(container.querySelector(".dots"), loop(90, 90, 510, 290), { gap: 36 });
    let v = 1, A = 0, B = 0;
    f.speed = 3 * f.G;
    setBulb(container.querySelector(".bulb"), 0.5);
    info.innerHTML = "<b>זרם</b> הוא כמה חשמל עובר בחוט בכל שנייה. המונים סופרים את האלקטרונים שעוברים בשני מקומות במעגל.";
    const update = setup(container, [
      { text: "חכו שמונה א יגיע ל-20, והשוו למונה ב", t: "a20" },
      { text: "החליפו לסוללה של 3V", t: "v2" }
    ], {
      q: "מונה א סופר 6 אלקטרונים בשנייה. כמה סופר מונה ב בשנייה?", choices: ["3", "6", "12"], answer: 1,
      why: "הזרם שווה בכל מקום במעגל: כל מה שיוצא מהסוללה עובר בנורה וחוזר אליה. שום דבר לא נעלם בדרך."
    }, done, already);
    animate(container, dt => {
      f.step(dt);
      A += f.passed(130); B += f.passed(510);
      ca.textContent = A; cb.textContent = B;
      if (A >= 20) update(t => t.t === "a20");
    });
    container.querySelectorAll(".seg").forEach(s => s.addEventListener("click", () => {
      v = +s.dataset.v;
      container.querySelectorAll(".seg").forEach(x => x.classList.toggle("on", x === s));
      f.speed = 3 * v * f.G;
      container.querySelector(".bt-v").textContent = v === 1 ? "1.5V" : "3V";
      amp.textContent = `זרם: ${150 * v} mA`;
      setBulb(container.querySelector(".bulb"), 0.5 * v);
      info.innerHTML = v === 1
        ? "סוללה של 1.5V: בכל מונה עוברים 3 אלקטרונים בשנייה. הזרם: 150 mA."
        : "סוללה של 3V דוחפת חזק יותר: עכשיו עוברים 6 בשנייה, פי 2. גם הזרם גדל פי 2, ל-300 mA. ושני המונים עדיין שווים.";
      if (v === 2) update(t => t.t === "v2");
    }));
    container.querySelector(".ex-reset").addEventListener("click", () => { A = 0; B = 0; });
  };

  // ---------- 5. התנגדות ----------
  Widgets["ex-resist"] = (container, cfg, done, already) => {
    const RS = [0, 10, 20, 50, 100], HS = [22, 14, 10, 6, 4];
    const inner = `
      <path class="water-p"/><path class="pipe-wall top"/><path class="pipe-wall bot"/>
      <g class="drops"></g>
      <text x="300" y="122" class="t s">צינור צר = התנגדות גדולה</text>
      <path d="M90 205 V170 H510 V320 H90 V285" class="w"/>
      <g class="dots"></g>
      ${battV(90, 245, 80, "3V")}
      <g class="res" transform="translate(300 170)"></g>
      <text x="300" y="203" class="num rlabel">10Ω</text>
      ${bulb(410, 320)}
      <text x="235" y="262" class="t big amp"></text>`;
    container.innerHTML = stage(svgWrap("0 0 600 340", inner, "התנגדות: צינור ונגד"),
      panel(`<label class="ex-ctl"><span>התנגדות הנגד: <output>10Ω</output></span><input type="range" min="0" max="4" step="1" value="1" aria-label="התנגדות"></label>`));
    const info = container.querySelector(".ex-info"), range = container.querySelector("input"), out = container.querySelector("output");
    const f = flow(container.querySelector(".dots"), loop(90, 170, 510, 320), { gap: 30 });
    const drops = flow(container.querySelector(".drops"), [[20, 62], [580, 62]], { gap: 32, r: 4.5, closed: false, cls: "drop" });
    animate(container, dt => { f.step(dt); drops.step(dt); });
    const update = setup(container, [
      { text: "הגדילו את ההתנגדות עד הסוף (100Ω)", t: 4 },
      { text: "הקטינו את ההתנגדות ל-0", t: 0 }
    ], {
      q: "מה קורה לזרם כשההתנגדות גדלה?", choices: ["גדל", "קטן", "לא משתנה"], answer: 1,
      why: "התנגדות גדולה מקשה על האלקטרונים לעבור, ולכן עוברים פחות בכל שנייה: הזרם קטן."
    }, done, already);
    function set(i) {
      const R = RS[i], h = HS[i], I = Math.round(3000 / (10 + R));
      const top = `M20 40 H230 L250 ${62 - h} H350 L370 40 H580`, bot = `M20 84 H230 L250 ${62 + h} H350 L370 84 H580`;
      container.querySelector(".pipe-wall.top").setAttribute("d", top);
      container.querySelector(".pipe-wall.bot").setAttribute("d", bot);
      container.querySelector(".water-p").setAttribute("d", `M20 40 H230 L250 ${62 - h} H350 L370 40 H580 V84 H370 L350 ${62 + h} H250 L230 84 H20 Z`);
      container.querySelector(".res").innerHTML = resistorInner(R);
      container.querySelector(".rlabel").textContent = R + "Ω";
      container.querySelector(".amp").textContent = `זרם: ${I} mA`;
      out.textContent = R + "Ω";
      f.speed = 6 + I * 0.5; drops.speed = 6 + I * 0.5;
      setBulb(container.querySelector(".bulb"), Math.max(0.06, I / 300));
      return { R, I };
    }
    set(1);
    info.innerHTML = "הנגד מקשה על האלקטרונים לעבור, כמו צינור צר שמקשה על המים. הזיזו את המחוון.";
    range.addEventListener("input", () => {
      const i = +range.value, { R, I } = set(i);
      info.innerHTML = i === 0
        ? "<b>0Ω: בלי נגד.</b> רק הנורה מתנגדת לזרם. הזרם הכי גדול, 300 mA, והנורה מאירה הכי חזק."
        : i === 4 ? `<b>${R}Ω:</b> הצינור צר מאוד. הזרם קטן, רק ${I} mA, והנורה כמעט כבויה.`
        : `<b>${R}Ω:</b> הזרם ${I} mA. ככל שההתנגדות גדלה, הזרם קטן.`;
      update(t => t.t === i);
    });
  };

  // ---------- 6. חוק אוהם ----------
  Widgets["ex-ohm"] = (container, cfg, done, already) => {
    const VS = [1.5, 3, 4.5, 6, 9];
    const F = { V: "V = I × R", I: "I = V ÷ R", R: "R = V ÷ I" };
    const inner = `
      <path d="M70 140 V80 H380 V290 H70 V230" class="w"/>
      <g class="dots"></g>
      ${battV(70, 185, 90, "1.5V")}
      <g transform="translate(225 80)"><rect x="-32" y="-12" width="64" height="24" rx="10" class="r-body"/></g>
      <text x="225" y="116" class="num rlabel">100Ω</text>
      <g transform="translate(380 185)"><circle r="24" class="meter"/><text y="6" class="num">mA</text></g>
      <text x="225" y="190" class="num huge reading">15 mA</text>
      <text x="225" y="222" class="num calc"></text>
      <path d="M505 50 L585 200 H425 Z" class="tri"/>
      <path d="M460 135 H550 M505 135 V200" class="tri-line"/>
      ${[["V", 505, 112], ["I", 470, 180], ["R", 540, 180]].map(([k, x, y]) => `<g class="tri-k" data-k="${k}" tabindex="0" role="button" aria-label="${k}">
        <circle cx="${x}" cy="${y - 8}" r="19"/><text x="${x}" y="${y}" class="num big">${k}</text></g>`).join("")}
      <text x="505" y="240" class="num formula">I = V ÷ R</text>
      <text x="505" y="270" class="t s mut">לחצו על אות במשולש</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 310", inner, "חוק אוהם"),
      panel(`<label class="ex-ctl"><span>מתח V: <output class="ov">1.5V</output></span><input type="range" class="rv" min="0" max="4" step="1" value="0" aria-label="מתח"></label>
        <label class="ex-ctl"><span>התנגדות R: <output class="or">100Ω</output></span><input type="range" class="rr" min="100" max="1000" step="50" value="100" aria-label="התנגדות"></label>`));
    const info = container.querySelector(".ex-info"), rv = container.querySelector(".rv"), rr = container.querySelector(".rr");
    const f = flow(container.querySelector(".dots"), loop(70, 80, 380, 290), { gap: 30 });
    animate(container, dt => f.step(dt));
    info.innerHTML = "<b>חוק אוהם:</b> הזרם שווה למתח חלקי ההתנגדות, <span dir=\"ltr\">I = V ÷ R</span>. וולט חלקי אוהם נותן אמפר, ו-1A = 1000mA.";
    const update = setup(container, [
      { text: "שנו את המחוונים וקבלו זרם של 10 mA", t: 10 },
      { text: "עכשיו קבלו זרם של 30 mA", t: 30 }
    ], {
      kind: "number", q: "סוללה של 9V ונגד של 450Ω. כמה מיליאמפר יעברו?", answer: 20, unit: "mA",
      hint: "חלקו 9 ב-450, והכפילו ב-1000 כדי לעבור למיליאמפר.", why: "9 ÷ 450 = 0.02A, כלומר 20 mA."
    }, done, already);
    function draw() {
      const V = VS[+rv.value], R = +rr.value, mA = 1000 * V / R;
      container.querySelector(".ov").textContent = fmt(V) + "V";
      container.querySelector(".or").textContent = R + "Ω";
      container.querySelector(".bt-v").textContent = fmt(V) + "V";
      container.querySelector(".rlabel").textContent = R + "Ω";
      container.querySelector(".reading").textContent = fmt(mA.toFixed(1)) + " mA";
      container.querySelector(".calc").textContent = `${fmt(V)} ÷ ${R} = ${Number((V / R).toPrecision(3))}A`;
      f.speed = 6 + mA * 2.6;
      update(t => Math.abs(mA - t.t) < 0.05);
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
    const VS = [1.5, 3, 6, 9, 12];
    const DEV = [["נורת LED", 0.05], ["ESP32", 0.5], ["מטען טלפון", 10], ["מחשב נייד", 60], ["קומקום", 2000]];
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
      panel(`<label class="ex-ctl"><span>מתח V: <output class="ov"></output></span><input type="range" class="rv" min="0" max="4" step="1" value="1" aria-label="מתח"></label>
        <label class="ex-ctl"><span>זרם I: <output class="oi"></output></span><input type="range" class="ri" min="1" max="20" step="1" value="5" aria-label="זרם"></label>`));
    const info = container.querySelector(".ex-info"), rv = container.querySelector(".rv"), ri = container.querySelector(".ri");
    const b = container.querySelector(".bulb"), pmark = container.querySelector(".pmark");
    info.innerHTML = "<b>הספק</b> הוא כמה עבודה החשמל עושה בכל שנייה: כמה אור, חום או תנועה. היחידה: <b>וואט (W)</b>.";
    const update = setup(container, [
      { text: "הגיעו להספק של 6W", t: 6 },
      { text: "הגיעו להספק של 24W", t: 24 }
    ], {
      kind: "number", q: "מטען טלפון נותן 5V ו-2A. מה ההספק?", answer: 10, unit: "W",
      hint: "הספק = מתח × זרם.", why: "5 × 2 = 10W."
    }, done, already);
    function draw() {
      const V = VS[+rv.value], I = +ri.value / 10, P = Number((V * I).toFixed(2));
      container.querySelector(".ov").textContent = fmt(V) + "V";
      container.querySelector(".oi").textContent = fmt(I) + "A";
      container.querySelector(".calc").textContent = `${fmt(V)}V × ${fmt(I)}A = ${fmt(P)}W`;
      const x = 495 - len(P);
      pmark.setAttribute("transform", `translate(${x.toFixed(1)} 0)`);
      container.querySelector(".ptext").textContent = `הנורה: ${fmt(P)}W`;
      setBulb(b, Math.min(1, Math.pow(P / 24, 0.6)));
      container.querySelectorAll(".heat").forEach(h => { h.style.opacity = Math.min(1, P / 20).toFixed(2); });
      update(t => Math.abs(P - t.t) < 1e-6);
    }
    rv.addEventListener("input", draw); ri.addEventListener("input", draw);
    draw();
  };

  // ---------- 8. קצר ----------
  Widgets["ex-short"] = (container, cfg, done, already) => {
    const SHORT = [[90, 290], [510, 290], [510, 90], [380, 90], [380, 175], [220, 175], [220, 90], [90, 90]];
    const inner = `
      <path d="M90 145 V90 H510 V290 H90 V235" class="w main"/>
      <g class="short-w" tabindex="0" role="button" aria-label="חוט שעוקף את הנורה: לחצו כדי לחבר או לנתק">
        <path d="M220 90 V175 H380 V90" class="hit-line"/><path d="M220 90 V175 H380 V90" class="ghost"/></g>
      <g class="dots"></g>
      ${[40, 140].map(x => `<path d="M${x} 168 q-7 -9 0 -18 q7 -9 0 -18 q-7 -9 0 -18" class="heat bheat"/>`).join("")}
      ${battV(90, 190, 90, "3V")}
      ${bulb(300, 90)}
      <text x="300" y="245" class="t big amp">זרם: 300 mA</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 320", inner, "קצר חשמלי"), panel());
    const svg = container.querySelector(".ex-svg"), info = container.querySelector(".ex-info"), g = container.querySelector(".dots");
    const b = container.querySelector(".bulb"), amp = container.querySelector(".amp");
    let f = flow(g, loop(90, 90, 510, 290), { gap: 30, speed: 80 }), shorted = false;
    setBulb(b, 1);
    animate(container, dt => f.step(dt));
    info.innerHTML = "הנורה דולקת. הקו המקווקו הוא מקום לחוט נוסף, שמחבר את שני הצדדים של הנורה.";
    const update = setup(container, [
      { text: "חברו את החוט: לחצו על הקו המקווקו", t: "on" },
      { text: "נתקו את החוט (לחצו עליו שוב)", t: "off" }
    ], {
      q: "למה הנורה כבתה?", choices: ["הסוללה נגמרה", "האלקטרונים עברו בחוט, שכמעט אין בו התנגדות, ולא דרך הנורה", "המעגל נפתח"], answer: 1,
      why: "האלקטרונים עוברים בדרך הקלה. בחוט כמעט אין התנגדות, ולכן הזרם גדל מאוד: הסוללה והחוטים מתחממים, והנורה כבה."
    }, done, already);
    press(container.querySelector(".short-w"), () => {
      shorted = !shorted;
      f.remove();
      f = shorted ? flow(g, SHORT, { gap: 16, speed: 360, r: 4.5 }) : flow(g, loop(90, 90, 510, 290), { gap: 30, speed: 80 });
      svg.classList.toggle("shorted", shorted);
      setBulb(b, shorted ? 0 : 1);
      amp.textContent = shorted ? "זרם: בערך 5,000 mA!" : "זרם: 300 mA";
      info.innerHTML = shorted
        ? "<b class=\"danger-t\">קצר!</b> האלקטרונים עוקפים את הנורה דרך החוט. הזרם גדול מאוד, הסוללה והחוטים מתחממים, והנורה כבויה."
        : "החוט נותק. האלקטרונים שוב עוברים דרך הנורה, והזרם חזר להיות קטן.";
      update(t => t.t === (shorted ? "on" : "off"));
    });
  };

  // ---------- 9. טור ומקביל ----------
  Widgets["ex-series"] = (container, cfg, done, already) => {
    const inner = `
      <path d="M110 280 H30 V70 H270 V280 H190" class="w"/>
      <path d="M410 280 H330 V70 H570 V280 H490 M330 175 H570" class="w"/>
      <g class="dots s-dots"></g><g class="dots pa-dots"></g><g class="dots pb-dots"></g>
      ${battH(150, 280)}${battH(450, 280)}
      ${bulb(100, 70, 1, "s1")}${bulb(200, 70, 1, "s2")}${bulb(450, 70, 1, "p1")}${bulb(450, 175, 1, "p2")}
      <line x1="300" y1="20" x2="300" y2="300" class="divider"/>
      <text x="150" y="320" class="t">בטור</text><text x="450" y="320" class="t">במקביל</text>`;
    container.innerHTML = stage(svgWrap("0 0 600 330", inner, "שתי נורות בטור ושתי נורות במקביל"), panel());
    const info = container.querySelector(".ex-info");
    const fs = flow(container.querySelector(".s-dots"), [[110, 280], [30, 280], [30, 70], [270, 70], [270, 280], [190, 280]], { gap: 30 });
    const fa = flow(container.querySelector(".pa-dots"), [[410, 280], [330, 280], [330, 70], [570, 70], [570, 280], [490, 280]], { gap: 30 });
    const fb = flow(container.querySelector(".pb-dots"), [[410, 280], [330, 280], [330, 175], [570, 175], [570, 280], [490, 280]], { gap: 30 });
    fb.off = 15;
    animate(container, dt => { fs.step(dt); fa.step(dt); fb.step(dt); });
    const inB = { s1: true, s2: true, p1: true, p2: true };
    const el = k => container.querySelector(`.bulb[data-k="${k}"]`);
    function draw() {
      const s = inB.s1 && inB.s2;
      setBulb(el("s1"), inB.s1 && s ? 0.4 : 0); setBulb(el("s2"), inB.s2 && s ? 0.4 : 0);
      setBulb(el("p1"), inB.p1 ? 1 : 0); setBulb(el("p2"), inB.p2 ? 1 : 0);
      fs.speed = s ? 35 : 0; fa.speed = inB.p1 ? 70 : 0; fb.speed = inB.p2 ? 70 : 0;
      Object.keys(inB).forEach(k => el(k).classList.toggle("out", !inB[k]));
    }
    draw();
    info.innerHTML = "<b>בטור</b>: הנורות על אותה דרך, אחת אחרי השנייה. <b>במקביל</b>: לכל נורה יש דרך משלה. לחצו על נורה כדי להוציא אותה.";
    const update = setup(container, [
      { text: "הוציאו נורה אחת מהמעגל בטור (לחצו עליה)", t: "s" },
      { text: "הוציאו נורה אחת מהמעגל במקביל", t: "p" }
    ], {
      q: "בבית, כשנורה אחת נשרפת, המקרר והטלוויזיה ממשיכים לעבוד. איך הם מחוברים?", choices: ["בטור", "במקביל"], answer: 1,
      why: "במקביל לכל מכשיר יש דרך משלו, ולכן הוא לא תלוי באחרים."
    }, done, already);
    container.querySelectorAll(".bulb[data-k]").forEach(bl => press(bl, () => {
      const k = bl.dataset.k;
      inB[k] = !inB[k];
      draw();
      if (k[0] === "s") info.innerHTML = inB.s1 && inB.s2
        ? "שתי הנורות בטור דולקות, אבל חלש: הן מתחלקות באותה דחיפה של הסוללה."
        : "<b>בטור</b> יש רק דרך אחת. כשנורה אחת חסרה, המעגל נפתח, ו<b>שתי</b> הנורות כבות.";
      else info.innerHTML = inB.p1 && inB.p2
        ? "שתי הנורות במקביל דולקות חזק: כל אחת מקבלת את כל הדחיפה של הסוללה."
        : "<b>במקביל</b> לנורה השנייה יש דרך משלה, והיא ממשיכה לדלוק.";
      if (!inB[k]) update(t => t.t === k[0]);
    }));
  };

  // ---------- 10. LED ונגד ----------
  Widgets["ex-led"] = (container, cfg, done, already) => {
    const RS = [0, 47, 100, 220, 1000];
    const inner = `
      <path d="M110 145 V90 H490 V290 H320 M280 290 H110 V235" class="w"/>
      <g class="dots"></g>
      ${battV(110, 190, 90, "3.3V")}
      <g class="res" transform="translate(300 90)"></g>
      <text x="300" y="124" class="num rlabel"></text>
      <g transform="translate(300 290)"><g class="led">${LED_SHAPE}</g></g>
      <text x="0" y="322" class="t s longleg">רגל ארוכה (+)</text>
      <text x="300" y="188" class="t big amp"></text>`;
    container.innerHTML = stage(svgWrap("0 0 600 335", inner, "LED ונגד"),
      panel(`<div class="ex-seg wrap" role="group" aria-label="הנגד">${RS.map(r => `<button type="button" class="seg" data-r="${r}">${r}Ω</button>`).join("")}</div>
        <div class="ex-row"><button type="button" class="btn ghost small ex-flip">⇄ הפכו את ה-LED</button><button type="button" class="btn small ex-new" hidden>LED חדש</button></div>`));
    const info = container.querySelector(".ex-info"), led = container.querySelector(".led"), amp = container.querySelector(".amp");
    const f = flow(container.querySelector(".dots"), loop(110, 90, 490, 290), { gap: 30 });
    animate(container, dt => f.step(dt));
    let R = 220, flipped = true, burned = false, sx = -1, tween = 0;
    const update = setup(container, [
      { text: "הדליקו את ה-LED (רמז: הפכו אותו)", t: "lit" },
      { text: "הורידו את הנגד: בחרו 0Ω", t: "burn" },
      { text: "שימו LED חדש, עם נגד של 220Ω", t: "ok220" }
    ], {
      q: "לאיזה צד של הסוללה מחברים את הרגל הארוכה של ה-LED?", choices: ["לצד הפלוס (+)", "לצד המינוס (−)", "לא משנה"], answer: 0,
      why: "הרגל הארוכה היא הפלוס של ה-LED. אם הופכים אותו, הוא לא נדלק (אבל גם לא נשרף)."
    }, done, already);
    function flipTo(target) {
      const id = ++tween, from = sx, t0 = performance.now(), ms = reduced() ? 1 : 260;
      (function step(t) {
        if (id !== tween) return;
        const p = Math.min(1, (t - t0) / ms);
        sx = from + (target - from) * p;
        led.setAttribute("transform", `scale(${Math.abs(sx) < 0.02 ? 0.02 : sx.toFixed(3)} 1)`);
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }
    function draw(event) {
      const I = burned || flipped ? 0 : R === 0 ? Infinity : 1300 / R;
      if (I === Infinity) {
        burned = true;
        led.classList.remove("pop"); void led.getBoundingClientRect(); led.classList.add("pop");
        event = "burn";
      }
      const lit = !burned && !flipped;
      led.classList.toggle("burned", burned); led.classList.toggle("on", lit);
      led.style.setProperty("--b", lit ? Math.min(1, Math.pow(I / 12, 0.7)).toFixed(2) : 0);
      f.speed = lit ? I * 8 : 0;
      container.querySelector(".res").innerHTML = R ? resistorInner(R) : "";
      container.querySelector(".rlabel").textContent = R ? (R >= 1000 ? "1kΩ" : R + "Ω") : "בלי נגד";
      container.querySelector(".longleg").setAttribute("x", flipped ? 255 : 345);
      container.querySelector(".ex-new").hidden = !burned;
      container.querySelectorAll(".seg").forEach(s => s.classList.toggle("on", +s.dataset.r === R));
      amp.textContent = burned ? "ה-LED נשרף" : `זרם: ${fmt(I.toFixed(1))} mA`;
      if (burned) info.innerHTML = event === "burn"
        ? "<b class=\"danger-t\">בלי נגד עבר זרם גדול מדי, וה-LED נשרף!</b> הוא לא יידלק יותר. לחצו על «LED חדש»."
        : "ה-LED שרוף, וחשמל לא עובר בו. לחצו על «LED חדש».";
      else if (flipped) info.innerHTML = "ה-LED הפוך, ולכן הוא כבוי. LED מעביר חשמל רק בכיוון אחד: הרגל הארוכה (+) צריכה להיות בצד של הפלוס של הסוללה.";
      else if (R === 47) info.innerHTML = "<b>28 mA: יותר מדי.</b> ה-LED מאיר חזק, אבל מתחמם ויתקלקל. ל-LED רגיל מתאים עד 20 mA.";
      else if (R === 100) info.innerHTML = "<b>13 mA:</b> בסדר. ה-LED מאיר טוב.";
      else if (R === 220) info.innerHTML = "<b>6 mA:</b> מתאים. זה הנגד שמחברים עם LED לכרטיס ה-ESP32.";
      else info.innerHTML = "<b>1.3 mA:</b> הנגד גדול, והזרם קטן. ה-LED דולק חלש.";
      if (lit) update(t => t.t === "lit" || (t.t === "ok220" && R === 220));
      if (event === "burn") update(t => t.t === "burn");
    }
    container.querySelectorAll(".seg").forEach(s => s.addEventListener("click", () => { R = +s.dataset.r; draw(); }));
    container.querySelector(".ex-flip").addEventListener("click", () => { flipped = !flipped; flipTo(flipped ? -1 : 1); draw(); });
    container.querySelector(".ex-new").addEventListener("click", () => { burned = false; led.classList.remove("pop"); draw(); });
    led.setAttribute("transform", "scale(-1 1)");
    draw();
  };

  // ---------- 11. רגל של ה-ESP32 ----------
  Widgets["ex-pin"] = (container, cfg, done, already) => {
    const pin = (y, name) => `<rect x="196" y="${y - 6}" width="20" height="12" rx="2" class="pad"/><text x="172" y="${y + 5}" class="num pin-n">${name}</text>`;
    const inner = `
      <path d="M216 170 H520 V250 H216" class="w"/>
      <g class="dots"></g>
      <rect x="30" y="40" width="170" height="260" rx="10" class="board"/>
      <rect x="62" y="122" width="96" height="96" rx="5" class="esp-chip"/><text x="110" y="175" class="num">ESP32</text>
      <rect x="92" y="296" width="36" height="14" rx="3" class="usb"/>
      ${pin(90, "3V3")}${pin(170, "G2")}${pin(250, "GND")}
      <g class="dev-led"><g class="res" transform="translate(290 170)">${resistorInner(220)}</g><text x="290" y="200" class="num s">220Ω</text>
        <g transform="translate(410 170)"><g class="led" transform="scale(-1 1)">${LED_SHAPE}</g></g></g>
      <g class="dev-motor" hidden><circle cx="410" cy="170" r="32" class="motor"/><text x="410" y="178" class="num big">M</text>
        <rect x="440" y="164" width="22" height="12" rx="3" class="shaft"/><text x="410" y="122" class="t s">מנוע קטן</text></g>
      <g class="vbub"><rect x="226" y="124" width="64" height="26" rx="13"/><text x="258" y="142" class="num s vtxt">0V</text></g>
      <text x="262" y="95" class="t s mut">3.3V תמיד</text>
      <text x="262" y="275" class="t s mut">0V (−)</text>
      <text x="400" y="40" class="num code">led = Pin(2, Pin.OUT)</text>
      <text x="400" y="225" class="t s amp"></text>`;
    container.innerHTML = stage(svgWrap("0 0 560 320", inner, "ESP32: רגל G2 מחוברת לנגד ול-LED"),
      panel(`<div class="ex-row"><button type="button" class="ex-code-btn" data-on="1">led.on()</button><button type="button" class="ex-code-btn" data-on="0">led.off()</button></div>
        <div class="ex-seg" role="group" aria-label="מה מחובר לרגל"><button type="button" class="seg on" data-d="led">LED ונגד</button><button type="button" class="seg" data-d="motor">מנוע קטן</button></div>`));
    const svg = container.querySelector(".ex-svg"), info = container.querySelector(".ex-info"), led = container.querySelector(".led");
    const amp = container.querySelector(".amp"), vtxt = container.querySelector(".vtxt"), btns = container.querySelectorAll(".ex-code-btn");
    const f = flow(container.querySelector(".dots"), [[196, 250], [520, 250], [520, 170], [196, 170]], { gap: 30 });
    animate(container, dt => f.step(dt));
    let on = false, dev = "led";
    info.innerHTML = "לרגל G2 מחוברים נגד של 220Ω ו-LED, ומשם חוט לרגל GND. לחצו על הפקודות.";
    const update = setup(container, [
      { text: "לחצו על led.on()", t: "on" },
      { text: "לחצו על led.off()", t: "off" },
      { text: "בחרו «מנוע קטן», ולחצו על motor.on()", t: "motor" }
    ], {
      q: "למה לא מחברים מנוע ישר לרגל של הכרטיס?", choices: ["המנוע צריך זרם גדול יותר ממה שהרגל יכולה לתת", "למנוע אין רגל ארוכה", "מנוע עובד רק במקביל"], answer: 0,
      why: "רגל של ה-ESP32 נותנת זרם קטן, בערך 20 mA. מנוע מחברים דרך רכיב נוסף שמקבל חשמל ממקור אחר."
    }, done, already);
    function draw() {
      const m = dev === "motor", v = m ? "motor" : "led";
      btns[0].textContent = v + ".on()"; btns[1].textContent = v + ".off()";
      container.querySelector(".code").textContent = `${v} = Pin(2, Pin.OUT)`;
      container.querySelector(".dev-led").hidden = m; container.querySelector(".dev-motor").hidden = !m;
      vtxt.textContent = on ? "3.3V" : "0V";
      svg.classList.toggle("pin-on", on); svg.classList.toggle("overload", on && m);
      led.classList.toggle("on", on && !m); led.style.setProperty("--b", on && !m ? 0.75 : 0);
      f.speed = on && !m ? 48 : 0;
      amp.textContent = !on ? "" : m ? "המנוע צריך בערך 200 mA ✗" : "זרם: 6 mA ✓";
      container.querySelectorAll(".seg").forEach(s => s.classList.toggle("on", s.dataset.d === dev));
    }
    btns.forEach(bt => bt.addEventListener("click", () => {
      on = bt.dataset.on === "1"; draw();
      if (dev === "led") {
        info.innerHTML = on
          ? "<code>led.on()</code> שם ברגל G2 מתח של 3.3 וולט. המעגל נסגר דרך הנגד וה-LED אל GND, וה-LED נדלק. <b>GND</b> הוא הצד − של המעגל, 0 וולט."
          : "<code>led.off()</code> מוריד את הרגל ל-0 וולט. אין דחיפה, והזרם נעצר. התוכנית סוגרת ופותחת את המעגל, כמו מתג.";
        update(t => t.t === (on ? "on" : "off"));
      } else {
        info.innerHTML = on
          ? "<b class=\"danger-t\">יותר מדי!</b> מנוע קטן צריך בערך 200 mA, פי 10 ממה שרגל של ה-ESP32 נותנת (בערך 20 mA). הרגל לא תפעיל אותו, ואפשר לקלקל את הכרטיס."
          : "הרגל כבויה.";
        if (on) update(t => t.t === "motor");
      }
    }));
    container.querySelectorAll(".seg").forEach(s => s.addEventListener("click", () => {
      dev = s.dataset.d; on = false; draw();
      info.innerHTML = dev === "motor" ? "עכשיו מחובר לרגל G2 מנוע קטן, במקום ה-LED. מה יקרה?" : "שוב מחוברים לרגל נגד ו-LED.";
    }));
    draw();
  };

  // ---------- 12. סיכום: התאמה ----------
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
    already ? final() : show();
  };
})();
