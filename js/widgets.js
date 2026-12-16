// ⚠ נוצר אוטומטית מ-dev/engine/js/widgets.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:e02d37cdc273
// ===== רכיבים אינטראקטיביים =====
// כל רכיב הוא פונקציה: (container, config, done, alreadyDone)
//   container   — האלמנט שבתוכו בונים את הרכיב
//   config      — ההגדרות מקובץ השיעור
//   done()      — קוראים לה כשהתלמיד השלים את המשימה (כדי לאפשר התקדמות)
//   alreadyDone — true אם השלב כבר הושלם בעבר
// כדי להוסיף רכיב חדש: מוסיפים פונקציה ל-Widgets, ומשתמשים בשם שלה בקובץ השיעור.

const Widgets = {};

// ---------- עזרים ----------
const fmt = n => String(Math.round(n * 100) / 100).replace("-", "−");
const fmtTex = n => String(Math.round(n * 100) / 100);

function tex(el, str) {
  if (window.katex) katex.render(str, el, { throwOnError: false });
  else el.textContent = str;
}

function lineTex(m, b) {
  if (m === 0) return `y = ${fmtTex(b)}`;
  const mPart = m === 1 ? "" : m === -1 ? "-" : fmtTex(m);
  const bPart = b === 0 ? "" : b > 0 ? ` + ${fmtTex(b)}` : ` - ${fmtTex(-b)}`;
  return `y = ${mPart}x${bPart}`;
}

// רשימת משימות שמתקדמת אחת-אחת. check(mission) מחזירה true כשהמשימה הושלמה.
function missionList(container, missions, done, alreadyDone) {
  const box = document.createElement("div");
  box.className = "missions";
  box.innerHTML = `<div class="missions-title">🎯 משימות</div>` +
    missions.map((m, i) => `<div class="mission" data-i="${i}"><span class="m-check"></span><span>${m.text}</span></div>`).join("");
  container.appendChild(box);
  renderMath(box);

  let current = alreadyDone ? missions.length : 0;
  const paint = () => box.querySelectorAll(".mission").forEach((el, i) => {
    el.classList.toggle("done", i < current);
    el.classList.toggle("active", i === current);
  });
  paint();

  function update(check) {
    let moved = false;
    while (current < missions.length && check(missions[current])) { current++; moved = true; }
    if (!moved) return;
    paint();
    if (current === missions.length) {
      box.insertAdjacentHTML("beforeend", `<div class="missions-done">✓ השלמתם את כל המשימות</div>`);
      done();
    }
  }
  update.completed = () => current;   // כמה משימות הושלמו
  return update;
}

// ---------- 1. מכונת פונקציה ----------
Widgets["function-machine"] = (container, cfg, done, alreadyDone) => {
  const { m, b, tries = 3 } = cfg;
  container.innerHTML = `
    <div class="machine">
      <div class="machine-in">
        <label>נכנס \\(x\\)</label>
        <input type="text" class="answer-input" placeholder="מספר" enterkeyhint="go">
      </div>
      <button type="button" class="btn go">הפעלה ⚙️</button>
      <div class="machine-box"><div class="gear">⚙</div><div class="rule"></div></div>
      <div class="machine-out"><label>יוצא \\(y\\)</label><div class="out">?</div></div>
    </div>
    <div class="history"></div>
    <div class="mission-line">נסו לפחות ${tries} מספרים שונים: <b class="count">0</b>/${tries}</div>`;
  tex(container.querySelector(".rule"), `\\times ${m}\\ ${b >= 0 ? "+" : "-"}\\ ${Math.abs(b)}`);
  renderMath(container);

  const input = container.querySelector("input");
  const out = container.querySelector(".out");
  const machine = container.querySelector(".machine-box");
  const tried = new Set();
  let finished = alreadyDone;

  function run() {
    const x = parseNumber(input.value);
    if (isNaN(x)) { input.focus(); return; }
    const y = m * x + b;
    machine.classList.remove("working"); void machine.offsetWidth; machine.classList.add("working");
    out.textContent = "…";
    setTimeout(() => {
      out.textContent = fmt(y);
      out.classList.remove("pop"); void out.offsetWidth; out.classList.add("pop");
      container.querySelector(".history").insertAdjacentHTML("afterbegin",
        `<span class="chip"><span class="chip-x">x = ${fmt(x)}</span><span class="chip-y">y = ${fmt(y)}</span></span>`);
      tried.add(x);
      container.querySelector(".count").textContent = Math.min(tried.size, tries);
      if (!finished && tried.size >= tries) { finished = true; container.querySelector(".mission-line").classList.add("done"); done(); }
    }, 450);
    input.select();
  }
  container.querySelector(".go").addEventListener("click", run);
  input.addEventListener("keydown", e => { if (e.key === "Enter") run(); });
  if (alreadyDone) container.querySelector(".mission-line").classList.add("done");
};

// ---------- 2. טבלת ערכים שמסמנת נקודות ----------
Widgets["table-plot"] = (container, cfg, done, alreadyDone) => {
  const { m, b, xs } = cfg;
  container.innerHTML = `
    <div class="split">
      <table class="values">
        <thead><tr><th>\\(x\\)</th><th>\\(y\\)</th></tr></thead>
        <tbody>${xs.map(x => `<tr><td>${fmt(x)}</td><td><input type="text" class="cell" data-x="${x}" enterkeyhint="next" aria-label="y עבור x=${x}"></td></tr>`).join("")}</tbody>
      </table>
      <svg class="graph"></svg>
    </div>
    <div class="widget-msg"></div>`;
  renderMath(container.querySelector("thead"));

  const plane = new Plane(container.querySelector("svg"), 8);
  const correct = new Set();
  function draw() {
    plane.clear();
    if (correct.size === xs.length) plane.line(m, b);
    for (const x of correct) plane.point(x, m * x + b);
  }

  function finish() {
    container.querySelector(".widget-msg").innerHTML = "✨ שימו לב: כל הנקודות יושבות על <b>קו ישר אחד</b>!";
    container.querySelector(".widget-msg").classList.add("show");
  }

  const cells = [...container.querySelectorAll(".cell")];
  cells.forEach((cell, i) => {
    const x = Number(cell.dataset.x);
    const check = () => {
      if (cell.value.trim() === "") return;
      const ok = Math.abs(parseNumber(cell.value) - (m * x + b)) < 1e-9;
      cell.classList.toggle("ok", ok);
      cell.classList.toggle("bad", !ok);
      if (ok && !correct.has(x)) {
        correct.add(x);
        cell.disabled = true;
        draw();
        if (correct.size === xs.length) { finish(); done(); }
        if (cells[i + 1]) cells[i + 1].focus();
      }
    };
    cell.addEventListener("change", check);
    cell.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
  });

  if (alreadyDone) {
    cells.forEach(c => { const x = Number(c.dataset.x); c.value = fmt(m * x + b).replace("−", "-"); c.disabled = true; c.classList.add("ok"); correct.add(x); });
    finish();
  }
  draw();
};

// ---------- 3. חוקר ישרים עם מחוונים ----------
Widgets["line-explorer"] = (container, cfg, done, alreadyDone) => {
  const state = { m: cfg.m, b: cfg.b };
  const ranges = { m: [-5, 5, 0.5], b: [-5, 5, 1] };
  const names = { m: "השיפוע \\(m\\)", b: "המספר החופשי \\(b\\)" };

  container.innerHTML = `
    <div class="split">
      <svg class="graph"></svg>
      <div class="panel">
        <div class="formula"></div>
        ${cfg.sliders.map(p => `
          <div class="control">
            <label><span>${names[p]}</span><output data-p="${p}"></output></label>
            <input type="range" data-p="${p}" min="${ranges[p][0]}" max="${ranges[p][1]}" step="${ranges[p][2]}" value="${state[p]}">
          </div>`).join("")}
        <ul class="facts"></ul>
      </div>
    </div>`;
  renderMath(container.querySelector(".panel"));

  const plane = new Plane(container.querySelector("svg"), 6);
  const panel = container.querySelector(".panel");
  const update = cfg.missions ? missionList(panel, cfg.missions, done, alreadyDone) : null;
  if (!cfg.missions) done();

  const test = { lt: (v, t) => v < t, gt: (v, t) => v > t, eq: (v, t) => v === t, absgte: (v, t) => Math.abs(v) >= t };

  function draw() {
    const { m, b } = state;
    plane.clear();
    plane.line(m, b);
    if (cfg.slopeStep) {
      plane.segment(0, b, 1, b, "#0ea5e9", 4);
      plane.segment(1, b, 1, b + m, "#0ea5e9", 4);
      plane.text(0.5, b - 0.45, "1", "#0369a1");
      if (m !== 0) plane.text(1.35, b + m / 2, fmt(m), "#0369a1", "start");
    }
    if (cfg.showYIntercept || cfg.slopeStep) plane.point(0, b, "#ec4899", 7);
    if (cfg.showXIntercept && m !== 0) plane.point(-b / m, 0, "#14b8a6", 7);

    tex(container.querySelector(".formula"), lineTex(m, b));
    container.querySelectorAll("output").forEach(o => o.textContent = fmt(state[o.dataset.p]));

    const trend = m > 0 ? "עולה ↗" : m < 0 ? "יורד ↘" : "אופקי →";
    let facts = `<li>הישר <b>${trend}</b></li>`;
    if (cfg.slopeStep) facts += `<li class="f-amber">כש-\\(x\\) גדל ב-1, \\(y\\) ${m > 0 ? "גדל" : m < 0 ? "קטן" : "לא משתנה"}${m !== 0 ? " ב-" + fmt(Math.abs(m)) : ""}</li>`;
    if (cfg.showYIntercept) facts += `<li class="f-pink">חיתוך עם ציר \\(y\\): \\((0, ${fmtTex(b)})\\)</li>`;
    if (cfg.showXIntercept) facts += `<li class="f-teal">חיתוך עם ציר \\(x\\): ${m === 0 ? (b === 0 ? "כל הציר" : "אין") : `\\((${fmtTex(-b / m)}, 0)\\)`}</li>`;
    const ul = container.querySelector(".facts");
    ul.innerHTML = facts;
    renderMath(ul);

    if (update) update(ms => test[ms.op](state[ms.param], ms.value));
  }

  container.querySelectorAll("input[type=range]").forEach(r => r.addEventListener("input", () => {
    state[r.dataset.p] = Number(r.value);
    draw();
  }));
  draw();
};

// ---------- 4. שתי נקודות נגררות ושיפוע ----------
Widgets["two-points"] = (container, cfg, done, alreadyDone) => {
  const R = 6;
  const pts = { A: [...cfg.a], B: [...cfg.b] };
  container.innerHTML = `
    <div class="split">
      <svg class="graph draggable"></svg>
      <div class="panel">
        <div class="coords"></div>
        <div class="calc"></div>
      </div>
    </div>`;
  const plane = new Plane(container.querySelector("svg"), R);
  const panel = container.querySelector(".panel");
  const update = missionList(panel, cfg.missions, done, alreadyDone);
  let dragging = null;

  function slope() {
    const [x1, y1] = pts.A, [x2, y2] = pts.B;
    return x1 === x2 ? null : (y2 - y1) / (x2 - x1);
  }

  function draw() {
    const [x1, y1] = pts.A, [x2, y2] = pts.B;
    const m = slope();
    plane.clear();
    if (m !== null) plane.line(m, y1 - m * x1, "var(--topic)", 3);
    else plane.segment(x1, -R - 1, x1, R + 1, "var(--topic)", 3);
    plane.segment(x1, y1, x2, y1, "#0ea5e9", 3, "6 5");
    plane.segment(x2, y1, x2, y2, "#ec4899", 3, "6 5");
    if (x1 !== x2) plane.text((x1 + x2) / 2, y1 - 0.5, "Δx = " + fmt(x2 - x1), "#0369a1");
    if (y1 !== y2) plane.text(x2 + 0.3, (y1 + y2) / 2, "Δy = " + fmt(y2 - y1), "#be185d", "start");
    for (const k of ["A", "B"]) {
      const [x, y] = pts[k];
      plane.el("circle", { cx: plane.X(x), cy: plane.Y(y), r: 22, fill: "transparent", "data-k": k, class: "hit" });
      plane.point(x, y, k === "A" ? "#6366f1" : "#0ea5e9", 9, k).style.pointerEvents = "none";
    }

    container.querySelector(".coords").innerHTML =
      `<span class="pt pa">A(${fmt(x1)}, ${fmt(y1)})</span><span class="pt pb">B(${fmt(x2)}, ${fmt(y2)})</span>`;
    const calc = container.querySelector(".calc");
    if (m === null) calc.textContent = "הנקודות זו מעל זו: הישר אנכי ואין לו שיפוע.";
    else tex(calc, `m = \\frac{${fmtTex(y2)} - (${fmtTex(y1)})}{${fmtTex(x2)} - (${fmtTex(x1)})} = \\frac{${fmtTex(y2 - y1)}}{${fmtTex(x2 - x1)}} = ${fmtTex(m)}`);

    update(ms => m !== null && Math.abs(m - ms.slope) < 1e-9);
  }

  const svg = container.querySelector("svg");
  svg.addEventListener("pointerdown", e => {
    const k = e.target.dataset && e.target.dataset.k;
    if (!k) return;
    dragging = k;
    svg.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  svg.addEventListener("pointermove", e => {
    if (!dragging) return;
    const p = plane.toPlane(e.clientX, e.clientY);
    const clamp = v => Math.max(-R + 1, Math.min(R - 1, Math.round(v)));
    const nx = clamp(p.x), ny = clamp(p.y);
    const other = pts[dragging === "A" ? "B" : "A"];
    if (nx === other[0] && ny === other[1]) return;
    if (nx !== pts[dragging][0] || ny !== pts[dragging][1]) { pts[dragging] = [nx, ny]; draw(); }
  });
  const stop = () => { dragging = null; };
  svg.addEventListener("pointerup", stop);
  svg.addEventListener("pointercancel", stop);
  draw();
};

// ---------- 5. הציפור על המוט: מאיפה סופרים? ----------
// הטבעות על המוט הן השנתות. התלמידים סופרים פעם משמאל ופעם מימין,
// ומגלים שאותו מקום מקבל מספר אחר.
// עוגן הציפור: הזנב (70.6% מהרוחב) והזרד שעליו הרגליים (70% מהגובה)
const BIRD = { src: "images/bird.png", aspect: 160 / 350, tailX: 0.706, twigY: 0.70 };

// mode: "plain" — רק המוט והציפור
//       "units" — מדגיש את 5 החלקים השווים (יחידות)
//       "ticks" — מדגיש את הקווים שמחלקים את המוט (השנתות)
//       "count" — סופרים משמאל או מימין (ברירת המחדל)
Widgets["perch-count"] = (container, cfg, done, alreadyDone) => {
  const IMG = "images/";
  const mode = cfg.mode || "count";
  const rings = [39, 264, 487, 711, 936, 1161];          // מקום הקווים בתמונה
  const birdAt = cfg.bird ?? 3, barTop = 234;
  const bh = 170, bw = bh * BIRD.aspect;
  container.innerHTML = `
    <svg class="perch" viewBox="0 0 1200 ${mode === "plain" ? 440 : 500}" role="img" aria-label="ציפור על מוט">
      <image href="${IMG}perch.jpg" x="0" y="60" width="1200" height="370"/>
      <g class="count-layer"></g>
      <image href="${BIRD.src}" x="${rings[birdAt] - bw * BIRD.tailX}" y="${barTop - bh * BIRD.twigY}" width="${bw}" height="${bh}"/>
    </svg>
    ${mode === "count" ? `
    <div class="center perch-buttons">
      <button type="button" class="btn ghost" data-from="left">→ סופרים משמאל</button>
      <button type="button" class="btn ghost" data-from="right">סופרים מימין ←</button>
    </div>
    <div class="widget-msg show perch-result">בחרו מאיפה להתחיל לספור.</div>` : ""}`;

  const layer = container.querySelector(".count-layer");
  const ns = "http://www.w3.org/2000/svg";
  const add = (tag, a, text) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; layer.appendChild(e); return e; };

  if (mode === "plain") { done(); return; }

  if (mode === "units") {
    const colors = ["#6366f1", "#ec4899", "#3b82f6", "#14b8a6", "#0ea5e9"];
    for (let k = 0; k < 5; k++) {
      const x1 = rings[k] + 8, x2 = rings[k + 1] - 8, c = colors[k];
      add("path", { d: `M${x1} 330 L${x1} 345 L${x2} 345 L${x2} 330`, fill: "none", stroke: c, "stroke-width": 6, "stroke-linejoin": "round", class: "unit-mark", style: `animation-delay:${k * .25}s` });
      add("text", { x: (x1 + x2) / 2, y: 392, "text-anchor": "middle", class: "perch-unit unit-mark", fill: c, style: `animation-delay:${k * .25}s` }, "יחידה");
    }
    done(); return;
  }

  if (mode === "ticks") {
    rings.forEach((x, k) => add("rect", { x: x - 16, y: 214, width: 32, height: 112, rx: 14, class: "tick-glow", style: `animation-delay:${k * .2}s` }));
    add("text", { x: rings[2], y: 380, "text-anchor": "middle", class: "perch-label", fill: "#0369a1" }, "שנתה");
    add("path", { d: `M${rings[2]} 350 L${rings[2]} 334`, stroke: "#0369a1", "stroke-width": 5, "marker-end": "" });
    done(); return;
  }

  // mode "count"
  const result = container.querySelector(".perch-result");
  const tried = new Set();
  function count(from) {
    layer.innerHTML = "";
    const order = from === "left" ? rings : [...rings].reverse();
    const startX = order[0];
    order.forEach((x, n) => add("text", { x, y: 372, "text-anchor": "middle", class: "perch-num" + (n === 0 ? " start" : "") }, n));
    add("circle", { cx: startX, cy: 270, r: 17, fill: "#ec4899", stroke: "#fff", "stroke-width": 5 });
    add("text", { x: from === "left" ? 12 : 1188, y: 470, "text-anchor": from === "left" ? "start" : "end", class: "perch-label", fill: "#ec4899" }, "התחלה");
    const x1 = from === "left" ? 170 : 1030, x2 = from === "left" ? 1120 : 80;
    add("line", { x1, y1: 455, x2, y2: 455, stroke: "#0ea5e9", "stroke-width": 10, "stroke-linecap": "round" });
    add("path", { d: from === "left" ? "M1150 455 L1105 430 L1105 480 Z" : "M50 455 L95 430 L95 480 Z", fill: "#0ea5e9" });
    const n = order.indexOf(rings[birdAt]);
    container.querySelectorAll(".perch-buttons .btn").forEach(b => b.classList.toggle("on", b.dataset.from === from));
    tried.add(from);
    result.innerHTML = `כשסופרים ${from === "left" ? "משמאל לימין" : "מימין לשמאל"}, הציפור במרחק <b>${n}</b> יחידות מההתחלה.` +
      (tried.size === 2 ? " אותה ציפור, ושני מספרים שונים!" : " נסו גם מהצד השני.");
    if (tried.size === 2) done();
  }
  container.querySelectorAll(".perch-buttons .btn").forEach(b => b.addEventListener("click", () => count(b.dataset.from)));
  if (alreadyDone) { tried.add("right"); count("left"); }
};

// ---------- 5ב. אנימציה של ציר מספרים ----------
// mode "build": בונים ציר שלב אחרי שלב (ישר, נקודת התחלה, כיוון, מרחקים שווים, מספרים)
// mode "grow":  המספרים מופיעים משמאל לימין והולכים וגדלים
Widgets["number-line-anim"] = (container, cfg, done, alreadyDone) => {
  const mode = cfg.mode || "build";
  const N = cfg.max ?? 6, x0 = 90, step = (900 - x0) / N, y = 120;
  const X = n => x0 + n * step;
  container.innerHTML = `
    <svg class="anim-line" viewBox="0 0 1000 230">
      <line class="a-line" x1="40" y1="${y}" x2="960" y2="${y}"/>
      <path class="a-arrow" d="M985 ${y} L950 ${y - 18} L950 ${y + 18} Z"/>
      <g class="a-dir"><line x1="${X(0) + 30}" y1="40" x2="${X(N) - 20}" y2="40"/><path d="M${X(N)} 40 L${X(N) - 30} 25 L${X(N) - 30} 55 Z"/>
        <text x="${(X(0) + X(N)) / 2}" y="28" text-anchor="middle">${mode === "grow" ? "המספרים גדלים" : "כיוון"}</text></g>
      ${Array.from({ length: N + 1 }, (_, n) => `<line class="a-tick" data-n="${n}" x1="${X(n)}" y1="${y - 18}" x2="${X(n)}" y2="${y + 18}"/>`).join("")}
      <g class="a-equal">${[0, 1, 2].map(n => `<path d="M${X(n) + 6} ${y + 30} Q${X(n) + step / 2} ${y + 52} ${X(n + 1) - 6} ${y + 30}"/>`).join("")}
        <text x="${X(1.5)}" y="${y + 78}" text-anchor="middle">מרחקים שווים</text></g>
      ${Array.from({ length: N + 1 }, (_, n) => `<text class="a-num" data-n="${n}" x="${X(n)}" y="${y + 62}" text-anchor="middle"
          style="${mode === "grow" ? `font-size:${24 + n * 4}px` : ""}">${n}</text>`).join("")}
      <g class="a-start"><circle cx="${X(0)}" cy="${y}" r="12"/><text x="${X(0)}" y="${y - 34}" text-anchor="middle">התחלה</text></g>
    </svg>
    <div class="anim-caption"></div>
    <div class="center"><button type="button" class="btn ghost small replay">▶ הפעלה חוזרת</button></div>`;
  const svg = container.querySelector("svg"), cap = container.querySelector(".anim-caption");
  let timers = [];
  const show = (sel, on = true) => svg.querySelectorAll(sel).forEach(e => e.classList.toggle("on", on));
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));

  function run() {
    timers.forEach(clearTimeout); timers = [];
    svg.querySelectorAll(".on").forEach(e => e.classList.remove("on"));
    if (mode === "build") {
      at(100, () => { show(".a-line"); cap.textContent = "1. מציירים קו ישר."; });
      at(1100, () => { show(".a-start"); cap.innerHTML = "2. מסכימים על נקודת התחלה. מקובל להתחיל <b>משמאל</b>: זו בחירה שרירותית, אבל כולם מסכימים עליה."; });
      at(3300, () => { show(".a-dir"); show(".a-arrow"); cap.textContent = "3. מסכימים על כיוון: ימינה."; });
      at(4500, () => { cap.textContent = "4. מסמנים שנתות במרחקים שווים. כל שנתה מסמנת יחידה."; });
      for (let n = 0; n <= N; n++) at(4500 + n * 200, () => show(`.a-tick[data-n="${n}"]`));
      at(4500 + (N + 1) * 200, () => show(".a-equal"));
      const t5 = 6300 + N * 200;
      at(t5, () => { show(".a-equal", false); cap.textContent = "5. כותבים מספרים על השנתות. זה ציר המספרים."; });
      for (let n = 0; n <= N; n++) at(t5 + n * 250, () => show(`.a-num[data-n="${n}"]`));
      at(t5 + (N + 1) * 250, done);
    } else {
      show(".a-line"); show(".a-arrow"); show(".a-tick"); show(".a-start");
      cap.textContent = "המספרים גדלים משמאל לימין.";
      for (let n = 0; n <= N; n++) at(400 + n * 450, () => show(`.a-num[data-n="${n}"]`));
      at(400 + (N + 1) * 450, () => { show(".a-dir"); done(); });
    }
  }
  container.querySelector(".replay").addEventListener("click", run);
  run();
};

// ---------- 5ג. ציר שמסתובב: אופקי ואנכי ----------
// אותו ציר (רק מספרים חיוביים) אפשר לצייר אופקי או אנכי. לוחצים "סיבוב" כדי לסובב.
// משימות: { orient: "h" | "v", value }
Widgets["axis-rotate"] = (container, cfg, done, alreadyDone) => {
  const N = cfg.max ?? 6, S = 420, C = S / 2, L = 300, u = L / N;
  let angle = 0, target = 0, pos = cfg.start ?? 0, anim = null;     // angle: 0 = אופקי, 90 = אנכי
  container.innerHTML = `
    <div class="split">
      <svg class="rotate-axis" viewBox="0 0 ${S} ${S}"></svg>
      <div class="panel">
        <div class="center"><button type="button" class="btn rotate">⟳ סיבוב הציר</button></div>
        <div class="nl-pos">הציפור על: <b class="nl-val"></b></div>
        <div class="nl-help">לחצו על הציר כדי להזיז את הציפור.</div>
      </div>
    </div>`;
  if (cfg.compact) container.querySelector(".panel").classList.add("compact-panel");
  const svg = container.querySelector("svg");
  const panel = container.querySelector(".panel");
  const update = cfg.missions ? missionList(panel, cfg.missions, done, alreadyDone) : null;
  if (!cfg.missions) done();
  const ns = "http://www.w3.org/2000/svg";
  const add = (tag, a, text) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; svg.appendChild(e); return e; };

  // נקודה על הציר לפי ערך (0 בקצה, N בקצה השני). הציר מסתובב סביב מרכז הריבוע.
  function P(v, off = 0) {
    const r = angle * Math.PI / 180, d = (v - N / 2) * u;
    return { x: C + d * Math.cos(r) + off * Math.sin(r), y: C - d * Math.sin(r) + off * Math.cos(r) };
  }
  function draw() {
    svg.innerHTML = "";
    const a = P(-0.6), b = P(N + 0.6);
    add("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: "#1e1b4b", "stroke-width": 4 });
    const tip = P(N + 0.9), l = P(N + 0.4, -12), rr = P(N + 0.4, 12);
    add("path", { d: `M${tip.x} ${tip.y} L${l.x} ${l.y} L${rr.x} ${rr.y} Z`, fill: "#1e1b4b" });
    for (let v = 0; v <= N; v++) {
      const t1 = P(v, -12), t2 = P(v, 12), lab = P(v, angle > 45 ? 0 : 36);
      add("line", { x1: t1.x, y1: t1.y, x2: t2.x, y2: t2.y, stroke: v === 0 ? "#ec4899" : "#1e1b4b", "stroke-width": v === 0 ? 5 : 3 });
      const lx = angle > 45 ? lab.x - 30 : lab.x, ly = angle > 45 ? lab.y + 7 : lab.y + 8;
      add("text", { x: lx, y: ly, "text-anchor": angle > 45 ? "end" : "middle", class: "nl-num" + (v === 0 ? " zero" : "") }, v);
    }
    // הציפור: באופקי הזנב על השנתה, באנכי הזרד מול השנתה
    const p = P(pos), bh = 90, bw = bh * BIRD.aspect;
    const ax = angle > 45 ? 0.15 : BIRD.tailX;
    add("image", { href: BIRD.src, x: p.x - bw * ax, y: p.y - bh * BIRD.twigY, width: bw, height: bh });
    container.querySelector(".nl-val").textContent = pos;
  }
  function check() {
    const orient = target === 90 ? "v" : "h";
    if (update && angle === target) update(ms => ms.orient === orient && ms.value === pos);
  }
  container.querySelector(".rotate").addEventListener("click", () => {
    target = target === 0 ? 90 : 0;
    cancelAnimationFrame(anim);
    const from = angle, t0 = performance.now();
    const tick = now => {
      const k = Math.min(1, (now - t0) / 700), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      angle = from + (target - from) * e;
      draw();
      if (k < 1) anim = requestAnimationFrame(tick); else { angle = target; draw(); check(); }
    };
    anim = requestAnimationFrame(tick);
  });
  svg.addEventListener("click", e => {
    if (angle !== target) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM().inverse());
    const r = angle * Math.PI / 180;
    const d = (q.x - C) * Math.cos(r) - (q.y - C) * Math.sin(r);
    pos = Math.max(0, Math.min(N, Math.round(d / u + N / 2)));
    draw(); check();
  });
  draw(); check();
};

// ---------- 6. ציר מספרים עם ציפור (אופקי או אנכי) ----------
// אפשרויות נוספות:
//   extend: { to: -5 }  — הציר מתחיל רק מ-0, ואפשר "להאריך" אותו שמאלה (מוטיבציה למספרים שליליים)
//   onMove(pos)         — נקרא בכל פעם שהציפור זזה
// הפונקציה מחזירה { setPos(v), hop(from, to) } כדי ששאלות יוכלו להזיז את הציפור ולהדגים צעד-צעד.
Widgets["number-line"] = (container, cfg, done, alreadyDone) => {
  const vertical = cfg.orientation === "vertical";
  let min = cfg.min, max = cfg.max, extended = false;
  let pos = cfg.start ?? 0, busy = false, hops = [];

  container.innerHTML = `
    <div class="${vertical ? "split nl-vertical" : ""}">
      <svg class="number-line ${vertical ? "vertical" : ""} ${cfg.compact ? "compact" : ""}"></svg>
      <div class="panel">
        <div class="nl-pos">הציפור על: <b class="nl-val"></b></div>
        <div class="nl-help">לחצו על הציר כדי להזיז את הציפור.</div>
        ${cfg.extend ? `<div class="nl-blocked"></div><button type="button" class="btn small extend" hidden>← המשיכו את הציר שמאלה</button>` : ""}
      </div>
    </div>`;
  if (cfg.compact) container.querySelector(".panel").classList.add("compact-panel");
  const svg = container.querySelector("svg");
  const panel = container.querySelector(".panel");
  const update = cfg.missions ? missionList(panel, cfg.missions, done, alreadyDone) : null;
  if (!cfg.missions) done();
  const ns = "http://www.w3.org/2000/svg";
  const add = (tag, a, text, parent = svg) => { const e = document.createElementNS(ns, tag); for (const k in a) e.setAttribute(k, a[k]); if (text !== undefined) e.textContent = text; parent.appendChild(e); return e; };

  let u, pad = 40, padL = 40, W, H, base, g;
  const P = v => (vertical ? pad + 40 + (max - v) * u : padL + (v - min) * u);

  function build(fresh) {
    const n = max - min, plus = cfg.plus ?? min < 0;
    u = vertical ? 48 : Math.min(80, 1000 / n);
    padL = cfg.extend && !extended ? 200 : pad;      // מקום ריק משמאל ל-0, כדי שאפשר יהיה לנסות ללחוץ שם
    W = vertical ? 260 : n * u + padL + pad; H = vertical ? n * u + 2 * pad + 40 : 200;
    base = vertical ? 100 : 124;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = "";
    if (vertical) {
      add("line", { x1: base, y1: 10, x2: base, y2: H - 10, stroke: "#1e1b4b", "stroke-width": 4 });
      add("path", { d: `M${base} 4 L${base - 10} 22 L${base + 10} 22 Z`, fill: "#1e1b4b" });
    } else {
      add("line", { x1: min < 0 ? 10 : P(0) - 14, y1: base, x2: W - 10, y2: base, stroke: "#1e1b4b", "stroke-width": 4 });
      add("path", { d: `M${W - 4} ${base} L${W - 22} ${base - 10} L${W - 22} ${base + 10} Z`, fill: "#1e1b4b" });
      if (min < 0) add("path", { d: `M4 ${base} L22 ${base - 10} L22 ${base + 10} Z`, fill: "#1e1b4b" });
    }
    for (let v = min; v <= max; v++) {
      const p = P(v), zero = v === 0, cls = "nl-num" + (zero ? " zero" : "") + (fresh && v < 0 ? " fresh" : "");
      const label = v > 0 && plus ? "+" + v : v;
      if (vertical) {
        add("line", { x1: base - 12, y1: p, x2: base + 12, y2: p, stroke: zero ? "#ec4899" : "#1e1b4b", "stroke-width": zero ? 5 : 3 });
        add("text", { x: base - 22, y: p + 6, "text-anchor": "end", class: cls }, label);
      } else {
        add("line", { x1: p, y1: base - 12, x2: p, y2: base + 12, stroke: zero ? "#ec4899" : "#1e1b4b", "stroke-width": zero ? 5 : 3, class: fresh && v < 0 ? "fresh" : "" });
        add("text", { x: p, y: base + 64, "text-anchor": "middle", class: cls }, label);
      }
    }
    hops.forEach(h => drawHop(h.a, h.b, h.k));
    // הציפור עומדת כך שהזנב על השנתה (ציר אופקי) או שהזרד מול השנתה (ציר אנכי)
    const birdH = vertical ? 100 : 120, birdW = birdH * BIRD.aspect;
    g = add("g", { class: "nl-marker" });
    add("image", { href: cfg.marker || BIRD.src, width: birdW, height: birdH,
      x: vertical ? -birdW * 0.15 : -birdW * BIRD.tailX, y: -birdH * BIRD.twigY }, undefined, g);
    place(true);
  }

  // קשת של צעד אחד בהדגמה, עם מספר הצעד
  function drawHop(a, b, k) {
    if (vertical) {
      const y1 = P(a), y2 = P(b), x = base + 34;
      add("path", { d: `M${x} ${y1} Q${x + 34} ${(y1 + y2) / 2} ${x} ${y2}`, class: "hop" });
      add("text", { x: x + 34, y: (y1 + y2) / 2 + 6, class: "hop-num" }, k);
    } else {
      const x1 = P(a), x2 = P(b), y = base - 6;
      add("path", { d: `M${x1} ${y} Q${(x1 + x2) / 2} ${y - 46} ${x2} ${y}`, class: "hop" });
      add("text", { x: (x1 + x2) / 2, y: y - 30, "text-anchor": "middle", class: "hop-num" }, k);
    }
  }

  function place(silent) {
    const p = P(pos);
    g.style.transform = vertical ? `translate(${base}px, ${p}px)` : `translate(${p}px, ${base}px)`;
    container.querySelector(".nl-val").textContent = pos;
    if (silent) return;
    if (update) update(ms => pos === ms.value);
    if (cfg.onMove) cfg.onMove(pos);
  }

  svg.addEventListener("click", e => {
    if (busy) return;
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM().inverse());
    const raw = vertical ? max - (q.y - pad - 40) / u : min + (q.x - padL) / u;
    if (cfg.extend && !extended && raw < min - 0.4) {
      container.querySelector(".nl-blocked").innerHTML = "אין לאן לזוז: משמאל ל-0 אין מספרים. מה אפשר לעשות?";
      container.querySelector(".extend").hidden = false;
      return;
    }
    pos = Math.max(min, Math.min(max, Math.round(raw)));
    if (hops.length) { hops = []; build(); }
    place();
  });
  if (cfg.extend) container.querySelector(".extend").addEventListener("click", () => {
    extended = true; min = cfg.extend.to;
    container.querySelector(".extend").hidden = true;
    container.querySelector(".nl-blocked").innerHTML = "המשכנו את הציר שמאלה. המספרים החדשים הם <b>מספרים שליליים</b>.";
    build(true); place();
  });

  build();
  if (update) update(ms => pos === ms.value);

  return {
    setPos(v) { pos = v; if (hops.length) { hops = []; build(); } place(); },
    // הדגמה צעד אחר צעד: הציפור קופצת יחידה אחת בכל פעם, וכל צעד ממוספר
    hop(from, to) {
      return new Promise(resolve => {
        busy = true; hops = []; pos = from; build();
        const dir = to > from ? 1 : -1; let k = 0;
        const stepOnce = () => {
          if (pos === to) { busy = false; place(); resolve(); return; }
          const a = pos; pos += dir; k++;
          hops.push({ a, b: pos, k });
          drawHop(a, pos, k);
          svg.appendChild(g);
          place(true);
          setTimeout(stepOnce, 480);
        };
        setTimeout(stepOnce, 300);
      });
    }
  };
};

// ---------- 7. סימון נקודות במערכת צירים ----------
// mode "move":   דמות אחת (למשל ארנב) שזזה לנקודה שלוחצים עליה
// mode "points": כל לחיצה מוסיפה נקודה (לחיצה על נקודה קיימת מוחקת אותה)
// משימות: { point: [x, y] }  או  { x: 3, count: 3 }  או  { y: 2, count: 3 }
Widgets["grid-plot"] = (container, cfg, done, alreadyDone) => {
  const range = cfg.range || { xmin: 0, xmax: 6, ymin: 0, ymax: 6 };
  const mode = cfg.mode || "points";
  let pos = cfg.start ? [...cfg.start] : [0, 0];
  let pts = [];

  container.innerHTML = `
    <div class="split">
      <svg class="graph clickable"></svg>
      <div class="panel">
        <div class="gp-status"></div>
        <div class="nl-help">${mode === "move" ? "לחצו על נקודה ברשת כדי להזיז את הארנב." : "לחצו על הרשת כדי לסמן נקודה. לחיצה על נקודה מסומנת מוחקת אותה."}</div>
        ${mode === "points" ? `<button type="button" class="btn ghost small clear">ניקוי</button>` : ""}
      </div>
    </div>`;
  const plane = new Plane(container.querySelector("svg"), range);
  const panel = container.querySelector(".panel");
  const update = cfg.missions ? missionList(panel, cfg.missions, done, alreadyDone) : null;
  if (!cfg.missions) done();

  const has = (x, y) => (mode === "move" ? [pos] : pts).some(p => p[0] === x && p[1] === y);
  const count = (k, v) => pts.filter(p => p[k === "x" ? 0 : 1] === v).length;
  const check = ms => ms.point ? has(ms.point[0], ms.point[1])
    : ms.x !== undefined ? count("x", ms.x) >= ms.count
    : count("y", ms.y) >= ms.count;
  const pair = (x, y) => `(${x}, ${y})`;
  const nameOf = i => String.fromCharCode(65 + i);

  function draw() {
    plane.clear(cfg.background);
    if (update) update(check);
    // קווים: מוצגים רק כשהנקודות שמסומנות כרגע מקיימות את התנאי (כך "ניקוי" מוחק גם אותם)
    (cfg.missions || []).forEach(ms => {
      if (ms.point || !check(ms)) return;
      if (ms.x !== undefined) plane.segment(ms.x, range.ymin - 1, ms.x, range.ymax + 1, "#e11d48", 3, "8 6");
      if (ms.y !== undefined) plane.segment(range.xmin - 1, ms.y, range.xmax + 1, ms.y, "#0ea5e9", 3, "8 6");
    });
    if (cfg.finalLine && cfg.missions.every(check)) {
      const f = cfg.finalLine;
      if (f.x !== undefined) plane.segment(f.x, range.ymin - 1, f.x, range.ymax + 1, "#e11d48", 3, "8 6");
      if (f.y !== undefined) plane.segment(range.xmin - 1, f.y, range.xmax + 1, f.y, "#0ea5e9", 3, "8 6");
    }
    const status = container.querySelector(".gp-status");
    if (mode === "move") {
      const [x, y] = pos;
      if (x) plane.segment(0, 0, x, 0, "#38bdf8", 6);
      if (y) plane.segment(x, 0, x, y, "#22c55e", 6);
      plane.point(0, 0, "#ec4899", 6);
      plane.sprite(x, y, cfg.marker, cfg.markerSize || 1.3, 0.93, 1);
      // על הבלטות עוד אין זוג סדור: מציגים רק כמה צעדים בכל כיוון
      status.innerHTML = `${cfg.background ? "" : `<span class="pair-chip">${pair(x, y)}</span>`}
        <div class="gp-legend"><span class="lg-yellow">${x}</span> צעדים ימינה, <span class="lg-green">${y}</span> צעדים למעלה</div>`;
    } else {
      pts.forEach((p, i) => plane.point(p[0], p[1], "var(--topic)", 7, nameOf(i)));
      status.innerHTML = pts.length
        ? pts.map((p, i) => `<span class="pair-chip">${nameOf(i)}${pair(p[0], p[1])}</span>`).join("")
        : `<span class="muted">עוד לא סימנתם נקודות</span>`;
    }
  }

  const svg = container.querySelector("svg");
  svg.addEventListener("click", e => {
    const p = plane.toPlane(e.clientX, e.clientY);
    const x = Math.round(p.x), y = Math.round(p.y);
    if (x < range.xmin || x > range.xmax || y < range.ymin || y > range.ymax) return;
    if (mode === "move") pos = [x, y];
    else {
      const i = pts.findIndex(q => q[0] === x && q[1] === y);
      if (i >= 0) pts.splice(i, 1); else if (pts.length < 12) pts.push([x, y]);
    }
    draw();
  });
  const clear = container.querySelector(".clear");
  if (clear) clear.addEventListener("click", () => { pts = []; draw(); });
  draw();
};

// ---------- 8. סימון לפי משימות, עם תגובה לכל סימון ----------
// כל לחיצה נבדקת מול המשימה הנוכחית: סימון נכון נשאר בירוק. סימון אחר מוצג באדום עם הזוג הסדור שלו
// ועם הסבר, ונעלם בלחיצה הבאה. אם הפכו את הסדר, מוצג הכלל של הסדר.
// משימות: { point: [4, 3], label: "A" }  |  { x: 3, count: 3 }  |  { y: 2, count: 3 }  |  { quadrant: 2, count: 2 }
// lineQuestion: { x: 3, text } או { y: 2, text } — אחרי המשימות שואלים איפה נמצאות כל הנקודות המתאימות,
//   ומציירים את מה שהתלמידים ענו, כדי שיראו אם זה מתאים לנקודות שסימנו.
Widgets["plot-tasks"] = (container, cfg, done, alreadyDone) => {
  const range = cfg.range || { xmin: 0, xmax: 6, ymin: 0, ymax: 6 };
  const missions = cfg.missions, LQ = cfg.lineQuestion;
  const GOOD = "#16a34a", BAD = "#e11d48";
  const preview = typeof Notes !== "undefined" && Notes.enabled;
  let good = [], extra = null, guess = null, solved = false;   // good: [{ p, ms }]. extra: סימון שלא התבקש

  container.innerHTML = `
    <div class="split">
      <svg class="graph clickable"></svg>
      <div class="panel">
        <div class="nl-help">לחצו על הרשת כדי לסמן נקודה.</div>
        <div class="feedback pt-msg" aria-live="polite"></div>
      </div>
    </div>`;
  const svg = container.querySelector("svg"), panel = container.querySelector(".panel"), msg = container.querySelector(".pt-msg");
  const plane = new Plane(svg, range);
  const update = missionList(panel, missions, () => LQ ? ask() : done(), alreadyDone);
  panel.appendChild(msg);

  const pair = p => `\\((${p[0]}, ${p[1]})\\)`;
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const fits = (ms, p) => ms.point ? same(ms.point, p)
    : ms.x !== undefined ? p[0] === ms.x
    : ms.y !== undefined ? p[1] === ms.y
    : quadrantOf(p) === ms.quadrant;
  const isDone = ms => good.filter(g => g.ms === ms).length >= (ms.count || 1);
  const say = (html, kind) => { msg.className = "feedback pt-msg show " + kind; msg.innerHTML = html; renderMath(msg); };

  function explain(ms, p) {
    const at = `סימנתם את ${pair(p)}. `;
    if (ms.point) return isSwapped(p, ms.point) ? at + ORDER_RULE : at + "לא התבקשתם לסמן את הנקודה הזו. נסו שוב.";
    if (ms.quadrant) {
      const n = quadrantOf(p);
      return at + (n ? `היא נמצאת ברביע ${QUADRANT_NAMES[n]}, ולא לכך הכוונה.` : "היא נמצאת על ציר, ולא בתוך רביע.");
    }
    const [k, v, i] = ms.x !== undefined ? ["x", ms.x, 0] : ["y", ms.y, 1];
    return at + `לא לכך הכוונה: שיעור ה-\\(${k}\\) כאן הוא ${p[i] < 0 ? `\\(${p[i]}\\)` : p[i]}, ולא ${v}.` +
      (p[1 - i] === v ? ` שימו לב לסדר: שיעור ה-\\(x\\) הוא המספר הראשון, ושיעור ה-\\(y\\) הוא המספר השני.` : "");
  }

  function draw() {
    plane.clear(cfg.background);
    if (missions[0].quadrant) [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], i) =>
      plane.text(sx > 0 ? range.xmax / 2 : range.xmin / 2, sy > 0 ? range.ymax - .6 : range.ymin + .3, "רביע " + QUADRANT_NAMES[i + 1].slice(1), "#94a3b8"));
    if (guess) {
      const first = good.length ? good[0].p : [LQ.x ?? 2, LQ.y ?? 2];
      if (guess === "point") plane.el("circle", { cx: plane.X(first[0]), cy: plane.Y(first[1]), r: 17, fill: "none", stroke: "#0ea5e9", "stroke-width": 4 });
      else plane.axisLine(guess === "x" ? { x: LQ.x ?? first[0] } : { y: LQ.y ?? first[1] });
    }
    good.forEach(g => plane.point(g.p[0], g.p[1], GOOD, 8, (g.ms.label || "") + `(${g.p[0]}, ${g.p[1]})`));
    if (extra) plane.point(extra[0], extra[1], BAD, 7, `(${extra[0]}, ${extra[1]})`);
  }

  // השאלה שאחרי הסימון: איפה כל הנקודות המתאימות?
  let asked = false;
  function ask() {
    if (asked) return;
    asked = true;
    const right = LQ.x !== undefined ? "x" : "y";
    const box = document.createElement("div");
    box.className = "pt-ask";
    box.innerHTML = `<div class="q-label">❓ שאלה</div><p class="q-text">${LQ.text}</p>
      <div class="choices">${[["x", "על ישר אנכי"], ["y", "על ישר אופקי"], ["point", "בנקודה אחת בלבד"]]
        .map(([k, t]) => `<button type="button" class="choice" data-k="${k}">${t}</button>`).join("")}</div>`;
    panel.insertBefore(box, msg);
    renderMath(box);
    msg.className = "feedback pt-msg";
    const buttons = box.querySelectorAll(".choice");
    const pick = k => {
      guess = k; extra = null;
      buttons.forEach(b => b.classList.toggle("selected", b.dataset.k === k));
      if (k === right) {
        solved = true;
        buttons.forEach(b => { b.disabled = true; b.classList.toggle("correct", b.dataset.k === k); });
        say(`🎉 נכון! ציירנו ישר ${k === "x" ? "אנכי" : "אופקי"}, והוא עובר דרך כל הנקודות המתאימות.`, "ok");
      } else say(k === "point"
        ? "הקפנו נקודה אחת שמתאימה. האם רק היא מתאימה? הסתכלו על שאר הנקודות שסימנתם."
        : `ציירנו ישר ${k === "x" ? "אנכי" : "אופקי"} דרך אחת הנקודות. האם הוא עובר גם דרך שאר הנקודות שסימנתם?`, "bad");
      draw();
      if (solved) done();
    };
    buttons.forEach(b => b.addEventListener("click", () => pick(b.dataset.k)));
    if (alreadyDone) pick(right);
  }

  svg.addEventListener("click", e => {
    const c = plane.toPlane(e.clientX, e.clientY);
    const p = [Math.round(c.x), Math.round(c.y)];
    if (p[0] < range.xmin || p[0] > range.xmax || p[1] < range.ymin || p[1] > range.ymax) return;
    const ms = missions[update.completed()];
    extra = null;
    if (good.some(g => same(g.p, p))) say(`${pair(p)} כבר מסומנת.`, "info");
    else if (!ms) { extra = p; say(`סימנתם את ${pair(p)}. השלמתם כבר את כל המשימות.`, "info"); }
    else if (fits(ms, p)) {
      good.push({ p, ms });
      const left = (ms.count || 1) - good.filter(g => g.ms === ms).length;
      say(`נכון, זו הנקודה ${pair(p)}.` + (left ? ` סמנו עוד ${left === 1 ? "נקודה אחת" : left + " נקודות"}.` : ""), "ok");
      update(isDone);
    } else { extra = p; say(explain(ms, p), "bad"); }
    draw();
  });

  // שלב שכבר הושלם: מציגים סימון לדוגמה
  if (alreadyDone) missions.forEach(ms => {
    const n = ms.count || 1, s = { 1: [1, 1], 2: [-1, 1], 3: [-1, -1], 4: [1, -1] }[ms.quadrant];
    for (let k = 0; k < n; k++) good.push({ ms, p: ms.point || (ms.x !== undefined ? [ms.x, 1 + 2 * k] : ms.y !== undefined ? [1 + 2 * k, ms.y] : [s[0] * (1 + k), s[1] * (3 - 2 * k)]) });
  });
  if (LQ && (alreadyDone || preview)) ask();
  draw();
};

// ---------- 9. אנימציה: אותו מספר צעדים, מכמה נקודות התחלה ----------
// מראה למה תנועה אופקית נותנת ישר אנכי (axis: "x"), ולמה תנועה אנכית נותנת ישר אופקי (axis: "y").
// value — מספר הצעדים. starts — המקומות על הציר השני שמהם יוצאים (הראשון הוא 0, ראשית הצירים)
Widgets["steps-to-line"] = (container, cfg, done, alreadyDone) => {
  const { axis, value, starts = [0, 2, 5] } = cfg, isX = axis === "x";
  const range = cfg.range || { xmin: 0, xmax: 6, ymin: 0, ymax: 6 };
  const color = isX ? "#e11d48" : "#0ea5e9";
  const at = (k, s) => isX ? [k, s] : [s, k];      // המקום אחרי k צעדים, כשיוצאים מ-s
  container.innerHTML = `
    <div class="anim-caption" aria-live="polite"></div>
    <svg class="graph anim-plane"></svg>
    <div class="center"><button type="button" class="btn ghost small replay">▶ הפעלה חוזרת</button></div>`;
  const plane = new Plane(container.querySelector("svg"), range), cap = container.querySelector(".anim-caption");
  const dir = isX ? "ימינה" : "למעלה", other = isX ? "y" : "x";
  const caption = html => { cap.innerHTML = html; renderMath(cap); };
  let timer = null;

  const start = s => plane.point(...at(0, s), "#ec4899", 7);
  function step(k, s) {
    const a = at(k - 1, s), b = at(k, s);
    plane.segment(a[0], a[1], b[0], b[1], "#0ea5e9", 6);
    plane.text((a[0] + b[0]) / 2 + (isX ? 0 : .3), (a[1] + b[1]) / 2 + (isX ? .22 : -.1), k, "#0369a1");
  }
  const land = s => { const p = at(value, s); plane.point(p[0], p[1], "#16a34a", 8, `(${p[0]}, ${p[1]})`); };
  const line = () => { plane.axisLine(isX ? { x: value } : { y: value }, color); starts.forEach(land); };
  const last = `הלכנו ${isX ? "אופקית" : "אנכית"}, תמיד ${value} צעדים. המקומות שהגענו אליהם נמצאים על ישר <b>${isX ? "אנכי" : "אופקי"}</b>.`;

  function run() {
    clearTimeout(timer);
    plane.clear();
    const queue = [];
    starts.forEach((s, i) => {
      queue.push([i ? 1900 : 200, () => {
        start(s);
        caption(i === 0 ? `\\(${axis} = ${value}\\): יוצאים מראשית הצירים והולכים ${value} צעדים ${dir}.`
          : `${i === 1 ? "אפשר גם לצאת" : "ואפשר לצאת"} מ-${s} על ציר ה-\\(${other}\\), וללכת את אותם ${value} צעדים ${dir}.`);
      }]);
      for (let k = 1; k <= value; k++) queue.push([k === 1 ? 1500 : 600, () => step(k, s)]);
      queue.push([400, () => land(s)]);
    });
    queue.push([1500, () => { line(); caption(last); }]);
    queue.push([900, done]);
    const tick = () => {
      if (!queue.length) return;
      const [ms, fn] = queue.shift();
      timer = setTimeout(() => { if (container.isConnected) { fn(); tick(); } }, ms);   // עברו עמוד: עוצרים
    };
    tick();
  }
  container.querySelector(".replay").addEventListener("click", run);
  if (alreadyDone) {
    plane.clear();
    starts.forEach(s => { start(s); for (let k = 1; k <= value; k++) step(k, s); });
    line(); caption(last);
  } else run();
};

// ---------- 10. שני ישרים נפגשים בנקודה ----------
// מזיזים ישר אנכי וישר אופקי, ורואים את הזוג הסדור של נקודת המפגש. משימות: { point: [4, 2], text }
Widgets["cross-lines"] = (container, cfg, done, alreadyDone) => {
  const range = cfg.range || { xmin: 0, xmax: 6, ymin: 0, ymax: 6 };
  let [x, y] = cfg.start || [1, 1];
  const slider = (k, name, min, max, v) => `<div class="control cl-${k}"><label><span>הישר ה${name} חותך את ציר ה-\\(${k}\\) ב:</span><output></output></label>
      <input type="range" dir="ltr" min="${min}" max="${max}" step="1" value="${v}" aria-label="מקום הישר ה${name}"></div>`;
  container.innerHTML = `
    <div class="split">
      <svg class="graph"></svg>
      <div class="panel">
        ${slider("x", "אנכי", range.xmin, range.xmax, x)}${slider("y", "אופקי", range.ymin, range.ymax, y)}
        <div class="feedback cl-msg" aria-live="polite"></div>
      </div>
    </div>`;
  renderMath(container);
  const plane = new Plane(container.querySelector("svg"), range), msg = container.querySelector(".cl-msg");
  const update = missionList(container.querySelector(".panel"), cfg.missions, done, alreadyDone);
  const [ix, iy] = container.querySelectorAll("input");
  function draw() {
    x = Number(ix.value); y = Number(iy.value);
    container.querySelector(".cl-x output").textContent = x;
    container.querySelector(".cl-y output").textContent = y;
    plane.clear();
    plane.axisLine({ x }); plane.axisLine({ y });
    plane.point(x, y, "#16a34a", 9, `(${x}, ${y})`);
  }
  // בודקים רק כשעוזבים את המחוון, כדי שמעבר דרך המקום לא ייחשב
  function check() {
    const ms = cfg.missions[update.completed()];
    msg.className = "feedback cl-msg";
    if (ms && isSwapped([x, y], ms.point)) { msg.classList.add("show", "bad"); msg.textContent = ORDER_RULE; }
    update(m => m.point[0] === x && m.point[1] === y);
  }
  [ix, iy].forEach(el => { el.addEventListener("input", draw); el.addEventListener("change", check); });
  draw();
};

// ---------- 11. ממערכת צירים חיובית למערכת המלאה ----------
// לוחצים כדי להמשיך כל ציר אל המספרים השליליים
Widgets["extend-axes"] = (container, cfg, done, alreadyDone) => {
  const range = cfg.range || { xmin: -5, xmax: 5, ymin: -5, ymax: 5 };
  container.innerHTML = `
    <div class="split">
      <svg class="graph"></svg>
      <div class="panel">
        <div class="ea-buttons">
          <button type="button" class="btn" data-k="x"><span>← המשיכו את ציר ה-\\(x\\) שמאלה</span></button>
          <button type="button" class="btn" data-k="y"><span>↓ המשיכו את ציר ה-\\(y\\) למטה</span></button>
        </div>
        <ul class="facts ea-facts"></ul>
      </div>
    </div>`;
  const plane = new Plane(container.querySelector("svg"), range), facts = container.querySelector(".ea-facts");
  plane.clear();
  // שני כיסויים לבנים מסתירים את החלק השלילי של כל ציר
  const P = plane.pad, X0 = plane.X(0), Y0 = plane.Y(0);
  const cover = (x, y, width, height) => plane.el("rect", { x, y, width, height, fill: "#fff", class: "ea-cover" }, undefined, plane.svg);
  const covers = {
    x: cover(-P, -P, X0 + P - 18, plane.h + 2 * P),
    y: cover(-P, Y0 + 20, plane.w + 2 * P, plane.h - Y0 + P)
  };
  const TEXT = {
    x: "משמאל ל-0 על ציר ה-\\(x\\) נמצאים המספרים השליליים: \\(-1, -2, -3\\) וכן הלאה.",
    y: "מתחת ל-0 על ציר ה-\\(y\\) נמצאים המספרים השליליים: \\(-1, -2, -3\\) וכן הלאה."
  };
  const open = new Set();
  function extend(k) {
    if (open.has(k)) return;
    open.add(k);
    covers[k].classList.add("off");
    container.querySelector(`[data-k="${k}"]`).disabled = true;
    facts.insertAdjacentHTML("beforeend", `<li>${TEXT[k]}</li>`);
    renderMath(facts);
    if (open.size === 2) done();
  }
  container.querySelectorAll(".ea-buttons .btn").forEach(b => b.addEventListener("click", () => extend(b.dataset.k)));
  if (alreadyDone) { extend("x"); extend("y"); }
};

// ---------- 12. גרירת הסימנים לרביעים ----------
// גוררים כל זוג סימנים לרביע שלו. אפשר גם ללחוץ על זוג סימנים ואז על רביע.
Widgets["drag-signs"] = (container, cfg, done, alreadyDone) => {
  const SIGNS = { 1: "(+ , +)", 2: "(− , +)", 3: "(− , −)", 4: "(+ , −)" };
  const MOVES = { 1: "ימינה ולמעלה", 2: "שמאלה ולמעלה", 3: "שמאלה ולמטה", 4: "ימינה ולמטה" };
  container.innerHTML = `
    <div class="nl-help">גררו כל זוג סימנים לרביע המתאים. אפשר גם ללחוץ על זוג סימנים, ואז על הרביע.</div>
    <div class="ds-chips">${[3, 1, 4, 2].map(n => `<button type="button" class="ds-chip" data-n="${n}">${SIGNS[n]}</button>`).join("")}</div>
    <div class="ds-board">${[2, 1, 3, 4].map(n => `<button type="button" class="ds-zone" data-n="${n}"><span>רביע ${QUADRANT_NAMES[n].slice(1)}</span><b></b></button>`).join("")}
      <i class="ds-x">x</i><i class="ds-y">y</i></div>
    <div class="feedback ds-msg" aria-live="polite"></div>`;
  const msg = container.querySelector(".ds-msg"), chips = [...container.querySelectorAll(".ds-chip")];
  let picked = null, placed = 0;
  const pick = chip => { picked = chip; chips.forEach(c => c.classList.toggle("picked", c === chip)); };

  function drop(chip, zone) {
    if (zone.classList.contains("ok")) return;
    const n = zone.dataset.n;
    pick(null);
    if (chip.dataset.n !== n) {
      msg.className = "feedback ds-msg show bad";
      msg.textContent = `עוד לא. כדי להגיע מהראשית לרביע ${QUADRANT_NAMES[n]} זזים ${MOVES[n]}. מה הסימן של כל שיעור?`;
      return;
    }
    zone.classList.add("ok");
    zone.querySelector("b").textContent = SIGNS[n];
    chip.hidden = true;
    const all = ++placed === 4;
    msg.className = "feedback ds-msg show ok";
    msg.textContent = all ? "🎉 נכון! כל הסימנים במקום." : `נכון! ברביע ${QUADRANT_NAMES[n]} זזים ${MOVES[n]}.`;
    if (all) done();
  }

  chips.forEach(chip => {
    let from = null;
    const move = (dx, dy) => { chip.style.transform = dx || dy ? `translate(${dx}px, ${dy}px)` : ""; };
    const end = () => { from = null; move(0, 0); chip.classList.remove("dragging"); };
    chip.addEventListener("pointerdown", e => { from = [e.clientX, e.clientY]; chip.setPointerCapture(e.pointerId); chip.classList.add("dragging"); });
    chip.addEventListener("pointermove", e => { if (from) move(e.clientX - from[0], e.clientY - from[1]); });
    chip.addEventListener("pointercancel", end);
    chip.addEventListener("pointerup", e => {
      if (!from) return;
      const far = Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 8;
      end();
      if (!far) return;      // לחיצה בלי גרירה: מטופלת ב-click
      const zone = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.classList.contains("ds-zone") && container.contains(el));
      if (zone) drop(chip, zone);
    });
    chip.addEventListener("click", () => pick(chip));
  });
  container.querySelectorAll(".ds-zone").forEach(z => z.addEventListener("click", () => {
    if (picked) drop(picked, z);
    else if (placed < 4) { msg.className = "feedback ds-msg show info"; msg.textContent = "בחרו קודם זוג סימנים."; }
  }));
  if (alreadyDone) chips.forEach(c => drop(c, container.querySelector(`.ds-zone[data-n="${c.dataset.n}"]`)));
};

// ---------- 13. איפה הארנב יכול להיות? ----------
// נותנים מידע חלקי (למשל "הלך 3 צעדים"), ומחפשים את כל המקומות שמתאימים לו.
// places — כל המקומות המתאימים. fact — מה ידוע. conclusion — מה מגלים בסוף
Widgets["find-places"] = (container, cfg, done, alreadyDone) => {
  const { range, places } = cfg, total = places.length;
  container.innerHTML = `
    <div class="split">
      <svg class="graph clickable"></svg>
      <div class="panel">
        <div class="fp-fact">${cfg.fact}</div>
        <div class="nl-help">לחצו על פינות של בלטות, ומצאו את כל המקומות שבהם הארנב יכול להיות.</div>
        <div class="mission-line">מצאתם <b class="count">0</b> מקומות מתוך ${total}</div>
        <div class="feedback fp-msg" aria-live="polite"></div>
      </div>
    </div>`;
  const svg = container.querySelector("svg"), msg = container.querySelector(".fp-msg"), plane = new Plane(svg, range);
  const same = (a, b) => a[0] === b[0] && a[1] === b[1];
  const found = alreadyDone ? [...places] : [];
  let last = null;
  const say = (kind, html) => { msg.className = "feedback fp-msg show " + kind; msg.innerHTML = html; };
  const steps = p => `<span class="lg-yellow">${p[0]}</span> ימינה ו-<span class="lg-green">${p[1]}</span> למעלה`;

  function draw() {
    plane.clear(cfg.background);
    if (last) {
      if (last[0]) plane.segment(0, 0, last[0], 0, "#38bdf8", 7);
      if (last[1]) plane.segment(last[0], 0, last[0], last[1], "#22c55e", 7);
    }
    plane.point(0, 0, "#ec4899", 6);
    found.forEach(p => plane.sprite(p[0], p[1], cfg.marker, 1, 0.93, 1));
    if (last && !found.some(p => same(p, last))) plane.point(last[0], last[1], "#e11d48", 8);
    container.querySelector(".count").textContent = found.length;
    container.querySelector(".mission-line").classList.toggle("done", found.length === total);
  }
  svg.addEventListener("click", e => {
    const c = plane.toPlane(e.clientX, e.clientY), p = [Math.round(c.x), Math.round(c.y)];
    if (p[0] < range.xmin || p[0] > range.xmax || p[1] < range.ymin || p[1] > range.ymax) return;
    last = p;
    const before = found.some(f => same(f, p)), ok = places.some(f => same(f, p));
    if (ok && !before) found.push(p);
    const all = found.length === total;
    if (!ok) say("bad", `לשם הולכים ${steps(p)}. זה לא מתאים למה שידוע.`);
    else if (all) say("ok", `${steps(p)}. ${cfg.conclusion}`);
    else say(before ? "info" : "ok", before ? "את המקום הזה כבר מצאתם. חפשו מקום אחר." : `מתאים: ${steps(p)}. יש עוד מקום מתאים?`);
    draw();
    if (ok && !before && all) done();
  });
  if (alreadyDone) say("ok", cfg.conclusion);
  draw();
};

// ---------- 14. אנימציה: בונים מערכת צירים משני צירי מספרים ----------
// שני צירים אופקיים → אחד מסתובב ונעשה אנכי → ה-0 של שניהם נפגש → שמות הצירים והרשת
Widgets["build-axes"] = (container, cfg, done, alreadyDone) => {
  const N = cfg.max ?? 6, U = 50, O = [60, 375], LEN = N * U + 28;
  container.innerHTML = `
    <div class="anim-caption" aria-live="polite"></div>
    <svg class="plane anim-plane" viewBox="0 0 430 420" role="img" aria-label="בניית מערכת צירים משני צירי מספרים"></svg>
    <div class="center"><button type="button" class="btn ghost small replay">▶ הפעלה חוזרת</button></div>`;
  const svg = container.querySelector("svg"), cap = container.querySelector(".anim-caption");
  const RED = "#e11d48", BLUE = "#0284c7";
  let run = 0;      // מספר ההפעלה: הפעלה חדשה עוצרת את הקודמת

  // ציר שה-0 שלו בנקודה o, מסובב ב-deg מעלות נגד כיוון השעון
  function axis(o, deg, color, zero = true) {
    const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const at = (d, off = 0) => [o[0] + d * c - off * s, o[1] - d * s - off * c];
    const seg = (p, q, w) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
    let h = seg(at(-14), at(LEN), 3) + seg(at(LEN - 9, 6), at(LEN), 3) + seg(at(LEN - 9, -6), at(LEN), 3);
    for (let n = 0; n <= N; n++) {
      const p = at(n * U);
      h += seg(at(n * U, 5), at(n * U, -5), 2.5);
      // המספרים נשארים ישרים: מתחת לציר האופקי, ומשמאל לציר האנכי
      if (n || zero) h += `<text x="${p[0] - 17 * s}" y="${p[1] + 5 + 18 * c}" text-anchor="middle" class="plane-text" fill="${color}">${n}</text>`;
    }
    return h;
  }
  const FROM = [60, 130], MID = [215, 345];
  // t: [סיבוב, הזזה, שמות, רשת], כל אחד בין 0 ל-1
  function draw([second, turn, slide, names, grid]) {
    const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    const o = slide ? mix(MID, O, slide) : mix(FROM, MID, turn), met = slide === 1;
    let g = "";
    for (let n = 1; n <= N; n++) g += `<path d="M${O[0] + n * U} ${O[1]}v${-N * U}M${O[0]} ${O[1] - n * U}h${N * U}" stroke="#cbd5e1" stroke-width="1.5"/>`;
    svg.innerHTML = `<g opacity="${grid}">${g}</g>` + axis(O, 0, RED, !met) + `<g opacity="${second}">${axis(o, 90 * turn, BLUE, !met)}</g>` +
      (met ? `<circle cx="${O[0]}" cy="${O[1]}" r="7" fill="#16a34a" stroke="#fff" stroke-width="2"/><text x="${O[0] - 14}" y="${O[1] + 22}" text-anchor="middle" class="plane-text" fill="#16a34a">0</text>` : "") +
      `<g opacity="${names}" style="font-size:20px"><text x="${O[0] + LEN + 14}" y="${O[1] + 5}" class="ba-name" fill="${RED}">x</text><text x="${O[0] + 14}" y="${O[1] - LEN + 6}" class="ba-name" fill="${BLUE}">y</text>
        <text x="${O[0] + 60}" y="${O[1] - 14}" text-anchor="middle" class="plane-text" style="direction:rtl" fill="#16a34a">ראשית הצירים</text></g>`;
  }
  const END = [1, 1, 1, 1, 1];
  // [כיתוב, המצב בסוף השלב, משך התנועה, זמן קריאה אחריה]
  const SCRIPT = [
    ["1. לוקחים ציר מספרים אופקי.", [0, 0, 0, 0, 0], 100, 1600],
    ["2. לוקחים ציר מספרים נוסף.", [1, 0, 0, 0, 0], 700, 1300],
    ["3. מסובבים את הציר השני, כך שיהיה אנכי.", [1, 1, 0, 0, 0], 1800, 900],
    ["4. מחברים את הצירים ב-0 של שניהם. הם מאונכים זה לזה.", [1, 1, 1, 0, 0], 1500, 1500],
    ["5. נותנים שמות: הציר האופקי הוא ציר \\(x\\), והציר האנכי הוא ציר \\(y\\). הם נפגשים בראשית הצירים.", [1, 1, 1, 1, 0], 700, 2800],
    ["6. מוסיפים קווי עזר. זו מערכת צירים.", END, 900, 700]
  ];
  const caption = t => { cap.innerHTML = t; renderMath(cap); };
  async function play() {
    const me = ++run, alive = () => me === run && container.isConnected;
    let state = SCRIPT[0][1];
    for (const [text, target, ms, rest] of SCRIPT) {
      caption(text);
      const from = state, t0 = performance.now();
      for (let k = 0; k < 1;) {
        await new Promise(requestAnimationFrame);
        if (!alive()) return;
        k = Math.min(1, Math.max(0, (performance.now() - t0) / ms));
        const e = k * k * (3 - 2 * k);
        draw(from.map((v, i) => v + (target[i] - v) * e));
      }
      state = target;
      await new Promise(r => setTimeout(r, rest));
      if (!alive()) return;
    }
    done();
  }
  container.querySelector(".replay").addEventListener("click", play);
  if (alreadyDone) { draw(END); caption(SCRIPT[SCRIPT.length - 1][0]); } else play();
};
