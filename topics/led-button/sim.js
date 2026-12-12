// ===== הדמיות לשיעור "נורה ולחצן" =====
// Widgets["led-sim"] — קוד ליד שרטוט של הנורות והלחצן. התלמידים מריצים (▶), עוצרים (STOP), ומשנים מספרים במחוונים.
//   config.prog: איזו תוכנית (ראו PROGS). config.show: אילו חלקים לצייר ("board", "blue", "red", "button")
// Widgets["pullup"]  — המעגל של הלחצן: נגד בתוך השבב, הרגל G4, הלחצן והאדמה. לוחצים ורואים את המתח ברגל
// ההדמיה רק מחקה את התוכנית: הקוד שמוצג הוא הקוד האמיתי, שאפשר להעתיק ל-Thonny.

(function () {
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // ----- התוכניות -----
  // code(v): הקוד, לפי ערכי המחוונים v. run(S, v): מחולל שמבצע את התוכנית על המצב S
  //   ומחזיר [מספר שורה, כמה שניות לחכות בה]. shell: פקודות שלוחצים עליהן במקום להריץ
  const HEAD = "from machine import Pin\nimport time\n\n";
  const STEP = 0.06;   // כמה זמן מסומנת שורה שלא מחכה
  const PROGS = {
    "shell-led": {
      prefix: ">>> from machine import Pin\n>>> led = Pin(2, Pin.OUT)",
      cmds: { "led.on()": S => { S.led = 1; }, "led.off()": S => { S.led = 0; } },
      tasks: [{ id: "led.on()", text: "הדליקו את הנורה" }, { id: "led.off()", text: "כבו אותה" }]
    },
    "shell-value": {
      prefix: ">>> from machine import Pin\n>>> led = Pin(2, Pin.OUT)",
      cmds: { "led.value(1)": S => { S.led = 1; }, "led.value(0)": S => { S.led = 0; } },
      tasks: [{ id: "led.value(1)", text: "הריצו את <code>led.value(1)</code>" }, { id: "led.value(0)", text: "הריצו את <code>led.value(0)</code>" }]
    },
    "shell-button": {
      prefix: ">>> from machine import Pin\n>>> button = Pin(4, Pin.IN, Pin.PULL_UP)",
      toggleButton: true,
      cmds: { "button.value()": S => String(S.pressed ? 0 : 1) },
      tasks: [{ id: "up", text: "הריצו את <code>button.value()</code> כשהלחצן לא לחוץ" },
              { id: "down", text: "לחצו על הלחצן בשרטוט (הוא יישאר לחוץ), והריצו שוב" }]
    },
    "blink": {
      sliders: [{ k: "t", label: "זמן ההמתנה (שניות)", min: 0.1, max: 2, step: 0.1, value: 0.5 }],
      code: v => HEAD + `led = Pin(2, Pin.OUT)\nwhile True:\n    led.on()\n    time.sleep(${v.t})\n    led.off()\n    time.sleep(${v.t})`,
      *run(S, v) { yield [3, STEP]; for (;;) { S.led = 1; yield [5, STEP]; yield [6, v.t]; S.led = 0; yield [7, STEP]; yield [8, v.t]; } },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "slide3", text: "נסו לפחות 3 זמנים שונים במחוון" }]
    },
    "rhythm": {
      sliders: [{ k: "a", label: "דולקת (שניות)", min: 0.1, max: 2, step: 0.1, value: 0.1 },
                { k: "b", label: "כבויה (שניות)", min: 0.1, max: 2, step: 0.1, value: 0.9 }],
      code: v => HEAD + `led = Pin(2, Pin.OUT)\nwhile True:\n    led.on()\n    time.sleep(${v.a})\n    led.off()\n    time.sleep(${v.b})`,
      *run(S, v) { yield [3, STEP]; for (;;) { S.led = 1; yield [5, STEP]; yield [6, v.a]; S.led = 0; yield [7, STEP]; yield [8, v.b]; } },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "a", text: "שנו את הזמן שהנורה דולקת" }, { id: "b", text: "שנו את הזמן שהנורה כבויה" }]
    },
    "alt": {
      code: () => HEAD + "led = Pin(2, Pin.OUT)\nred = Pin(18, Pin.OUT)\nwhile True:\n    led.on()\n    red.off()\n    time.sleep(0.5)\n    led.off()\n    red.on()\n    time.sleep(0.5)",
      *run(S) { yield [3, STEP]; yield [4, STEP]; for (;;) { S.led = 1; yield [6, STEP]; S.red = 0; yield [7, STEP]; yield [8, 0.5]; S.led = 0; yield [9, STEP]; S.red = 1; yield [10, STEP]; yield [11, 0.5]; } },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }]
    },
    "print": {
      code: () => HEAD + "button = Pin(4, Pin.IN, Pin.PULL_UP)\nwhile True:\n    print(button.value())\n    time.sleep(0.1)",
      *run(S) { yield [3, STEP]; for (;;) { S.print(S.pressed ? 0 : 1); yield [5, 0.02]; yield [6, 0.1]; } },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "press", text: "לחצו על הלחצן בשרטוט והחזיקו" }, { id: "release", text: "שחררו אותו" }]
    },
    "if": {
      code: () => HEAD + "led = Pin(2, Pin.OUT)\nbutton = Pin(4, Pin.IN, Pin.PULL_UP)\nwhile True:\n    if button.value() == 0:\n        led.on()\n    else:\n        led.off()\n    time.sleep(0.1)",
      *run(S) { yield [3, STEP]; yield [4, STEP]; for (;;) { const p = S.pressed; yield [6, 0.02]; if (p) { S.led = 1; yield [7, 0.02]; } else { yield [8, 0.02]; S.led = 0; yield [9, 0.02]; } yield [10, 0.1]; } },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "press", text: "לחצו על הלחצן בשרטוט והחזיקו" }, { id: "release", text: "שחררו אותו" }]
    },
    "if-inv": {
      code: () => HEAD + "led = Pin(2, Pin.OUT)\nbutton = Pin(4, Pin.IN, Pin.PULL_UP)\nwhile True:\n    if button.value() == 0:\n        led.off()\n    else:\n        led.on()\n    time.sleep(0.1)",
      *run(S) { yield [3, STEP]; yield [4, STEP]; for (;;) { const p = S.pressed; yield [6, 0.02]; if (p) { S.led = 0; yield [7, 0.02]; } else { yield [8, 0.02]; S.led = 1; yield [9, 0.02]; } yield [10, 0.1]; } },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "press", text: "לחצו על הלחצן בשרטוט והחזיקו" }, { id: "release", text: "שחררו אותו" }]
    },
    "toggle-bad": {
      code: () => HEAD + "led = Pin(2, Pin.OUT)\nbutton = Pin(4, Pin.IN, Pin.PULL_UP)\nstate = 0\nwhile True:\n    if button.value() == 0:\n        state = 1 - state\n        led.value(state)\n    time.sleep(0.1)",
      *run(S) { yield [3, STEP]; yield [4, STEP]; let st = 0; yield [5, STEP];
        for (;;) { const p = S.pressed; yield [7, 0.02]; if (p) { st = 1 - st; yield [8, 0.02]; S.led = st; yield [9, 0.02]; } yield [10, 0.1]; } },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "clicks", text: "לחצו על הלחצן 3 פעמים, לחיצות קצרות" }, { id: "hold", text: "החזיקו את הלחצן לחוץ שנייה שלמה" }]
    },
    "toggle": {
      code: () => HEAD + "led = Pin(2, Pin.OUT)\nbutton = Pin(4, Pin.IN, Pin.PULL_UP)\nstate = 0\nwhile True:\n    if button.value() == 0:\n        state = 1 - state\n        led.value(state)\n        while button.value() == 0:\n            time.sleep(0.05)\n    time.sleep(0.1)",
      *run(S) { yield [3, STEP]; yield [4, STEP]; let st = 0; yield [5, STEP];
        for (;;) { const p = S.pressed; yield [7, 0.02]; if (p) { st = 1 - st; yield [8, 0.02]; S.led = st; yield [9, 0.02];
          for (;;) { const q = S.pressed; yield [10, 0.02]; if (!q) break; yield [11, 0.05]; } } yield [12, 0.1]; } },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "clicks", text: "לחצו על הלחצן 3 פעמים, לחיצות קצרות" }, { id: "hold", text: "החזיקו את הלחצן לחוץ שנייה שלמה" }]
    }
  };

  // ----- ציורים -----
  function boardSvg(on) {
    return `<svg viewBox="0 0 120 80" aria-hidden="true">
      <rect x="4" y="10" width="112" height="60" rx="6" fill="#1f2937"/>
      <rect x="62" y="16" width="48" height="48" fill="#0f172a" stroke="#334155"/><rect x="65" y="19" width="32" height="42" rx="3" fill="#cbd5e1"/>
      <rect x="0" y="32" width="14" height="16" rx="2" fill="#cbd5e1" stroke="#64748b"/>
      ${on ? `<circle cx="40" cy="54" r="16" fill="#38bdf8" opacity=".45" class="led-halo"/>` : ""}
      <circle cx="40" cy="54" r="5" fill="${on ? "#e0f2fe" : "#0c4a6e"}" stroke="#38bdf8" stroke-width="2"/></svg>`;
  }
  function ledSvg(color, glow, on) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true">
      ${on ? `<circle cx="40" cy="32" r="30" fill="${glow}" opacity=".55" class="led-halo"/>` : ""}
      <path d="M24 60 V30 a16 16 0 0 1 32 0 V60 Z" fill="${on ? glow : color}" stroke="${color}" stroke-width="3" opacity="${on ? 1 : .7}"/>
      <rect x="20" y="58" width="40" height="6" rx="2" fill="${color}"/>
      <ellipse cx="33" cy="28" rx="4" ry="7" fill="#fff" opacity=".6"/>
      <line x1="33" y1="64" x2="33" y2="80" stroke="#94a3b8" stroke-width="3"/><line x1="47" y1="64" x2="47" y2="76" stroke="#94a3b8" stroke-width="3"/></svg>`;
  }
  function buttonSvg(down) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true">
      <rect x="10" y="10" width="60" height="60" rx="8" fill="#374151" stroke="#111827" stroke-width="3"/>
      <circle cx="40" cy="40" r="${down ? 19 : 22}" fill="${down ? "#1f2937" : "#111827"}" stroke="${down ? "#0ea5e9" : "#6b7280"}" stroke-width="4"/></svg>`;
  }

  Widgets["led-sim"] = (container, cfg, done, alreadyDone) => {
    const P = PROGS[cfg.prog];
    const show = cfg.show || ["board"];
    const v = {};
    (P.sliders || []).forEach(s => { v[s.k] = s.value; });
    const S = { led: 0, red: 0, pressed: false, out: [], print: x => { S.out.push(String(x)); if (S.out.length > 40) S.out.shift(); drawShell(); } };

    const tiles = [];
    if (show.includes("board")) tiles.push(`<div class="sim-tile" data-t="board"><div class="sim-pic"></div><span>הנורה שעל הכרטיס <b class="hole">2</b></span></div>`);
    if (show.includes("blue")) tiles.push(`<div class="sim-tile" data-t="blue"><div class="sim-pic"></div><span>כחולה <b class="hole">2</b></span></div>`);
    if (show.includes("red")) tiles.push(`<div class="sim-tile" data-t="red"><div class="sim-pic"></div><span>אדומה <b class="hole">18</b></span></div>`);
    if (show.includes("button")) tiles.push(`<div class="sim-tile" data-t="button"><button type="button" class="sim-pic sim-btn" aria-label="הלחצן"></button><span>הלחצן <b class="hole">4</b></span></div>`);

    const isShell = !!P.cmds;
    container.innerHTML = `<div class="sim">
      <div class="sim-stage"><div class="sim-tiles">${tiles.join("")}</div>
        ${P.toggleButton ? `<div class="sim-note">לחיצה על הלחצן: לחוץ. לחיצה נוספת: משחררים.</div>` : ""}</div>
      <div class="sim-side">
        ${isShell ? `<div class="sim-shell-title">Shell</div>` : `<div class="sim-bar">
          <button type="button" class="btn small sim-run">▶ הרצה</button>
          <button type="button" class="btn ghost small sim-stop" disabled>■ STOP</button>
          <button type="button" class="btn ghost small sim-copy">📋 העתקה</button></div>`}
        <pre class="sim-code" dir="ltr"></pre>
        ${isShell ? `<div class="sim-cmds">${Object.keys(P.cmds).map(c => `<button type="button" class="btn ghost small sim-cmd" dir="ltr" data-c="${esc(c)}"><code>${esc(c)}</code></button>`).join("")}</div>` : ""}
        ${(P.sliders || []).map(s => `<label class="sim-slider"><span>${s.label}: <b class="hole" data-v="${s.k}">${s.value}</b></span>
          <input type="range" min="${s.min}" max="${s.max}" step="${s.step}" value="${s.value}" data-k="${s.k}"></label>`).join("")}
        ${cfg.prog === "print" ? `<div class="sim-shell-title">Shell</div><pre class="sim-out" dir="ltr"></pre>` : ""}
      </div></div>`;

    const codeEl = container.querySelector(".sim-code");
    const outEl = container.querySelector(".sim-out");
    const update = missionList(container.querySelector(".sim-stage"), cfg.tasks || P.tasks, done, alreadyDone);   // המשימות ליד השרטוט
    const tick = id => update(t => t.id === id);

    // ----- ציור המצב -----
    function paint() {
      const pic = t => container.querySelector(`.sim-tile[data-t="${t}"] .sim-pic`);
      if (pic("board")) pic("board").innerHTML = boardSvg(S.led);
      if (pic("blue")) pic("blue").innerHTML = ledSvg("#2563eb", "#60a5fa", S.led);
      if (pic("red")) pic("red").innerHTML = ledSvg("#dc2626", "#f87171", S.red);
      if (pic("button")) { pic("button").innerHTML = buttonSvg(S.pressed); pic("button").setAttribute("aria-pressed", S.pressed); }
    }
    let lines = [];
    function drawCode() {
      if (isShell) return;
      lines = P.code(v).split("\n");
      codeEl.innerHTML = lines.map((l, i) => `<span class="ln" data-i="${i}">${esc(l) || " "}</span>`).join("");
    }
    let shellLog = [];
    function drawShell() {
      if (isShell) { codeEl.textContent = [P.prefix, ...shellLog].join("\n"); codeEl.scrollTop = codeEl.scrollHeight; }
      if (outEl) { outEl.textContent = S.out.join("\n"); outEl.scrollTop = outEl.scrollHeight; }
    }
    function mark(i) {
      codeEl.querySelectorAll(".ln.on").forEach(x => x.classList.remove("on"));
      if (i !== null) { const el = codeEl.querySelector(`.ln[data-i="${i}"]`); if (el) el.classList.add("on"); }
    }

    // ----- הרצה -----
    let gen = null, timer = null;
    function stop() {
      clearTimeout(timer); gen = null; mark(null);
      const run = container.querySelector(".sim-run"), st = container.querySelector(".sim-stop");
      if (run) run.disabled = false;
      if (st) st.disabled = true;
    }
    function step() {
      if (!container.isConnected) return stop();
      const r = gen.next();
      if (r.done) return stop();
      const [line, wait] = r.value;
      mark(line); paint();
      timer = setTimeout(step, wait * 1000);
    }
    if (!isShell) {
      container.querySelector(".sim-run").addEventListener("click", () => {
        stop(); S.led = 0; S.red = 0; S.out = []; drawShell();
        gen = P.run(S, v);
        container.querySelector(".sim-run").disabled = true;
        container.querySelector(".sim-stop").disabled = false;
        tick("run");
        step();
      });
      container.querySelector(".sim-stop").addEventListener("click", stop);
      container.querySelector(".sim-copy").addEventListener("click", e => {
        navigator.clipboard.writeText(P.code(v)).then(() => { e.target.textContent = "✓ הועתק"; setTimeout(() => { e.target.textContent = "📋 העתקה"; }, 1500); }).catch(() => {});
      });
    }

    // ----- פקודות ב-Shell -----
    container.querySelectorAll(".sim-cmd").forEach(b => b.addEventListener("click", () => {
      const c = b.dataset.c, res = P.cmds[c](S);
      shellLog.push(">>> " + c);
      if (typeof res === "string") shellLog.push(res);
      shellLog = shellLog.slice(-6);
      drawShell(); paint();
      if (cfg.prog === "shell-button") tick(S.pressed ? "down" : "up");
      else tick(c);
    }));

    // ----- מחוונים -----
    const tried = new Set([String(v.t)]);
    container.querySelectorAll(".sim-slider input").forEach(inp => inp.addEventListener("input", () => {
      const k = inp.dataset.k;
      v[k] = +(+inp.value).toFixed(1);
      container.querySelector(`[data-v="${k}"]`).textContent = v[k];
      const on = codeEl.querySelector(".ln.on");
      drawCode();
      if (on) mark(+on.dataset.i);
      if (k === "t") { tried.add(String(v.t)); if (tried.size >= 3 && gen) tick("slide3"); }
      else if (gen) tick(k);
    }));

    // ----- הלחצן -----
    const btn = container.querySelector(".sim-btn");
    let clicks = 0, downAt = 0, holdTimer = null;
    if (btn) {
      if (P.toggleButton) btn.addEventListener("click", () => { S.pressed = !S.pressed; paint(); });
      else {
        const down = e => {
          e.preventDefault();
          if (S.pressed) return;
          S.pressed = true; downAt = Date.now(); paint();
          if (gen) {
            tick("press");
            holdTimer = setTimeout(() => { if (S.pressed && gen) tick("hold"); }, 1000);
          }
        };
        const up = () => {
          if (!S.pressed) return;
          S.pressed = false; paint(); clearTimeout(holdTimer);
          if (gen) {
            tick("release");
            if (Date.now() - downAt < 600 && ++clicks >= 3) tick("clicks");
          }
        };
        btn.addEventListener("pointerdown", down);
        btn.addEventListener("pointerup", up);
        btn.addEventListener("pointerleave", up);
        btn.addEventListener("pointercancel", up);
        btn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
        btn.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") up(); });
      }
    }

    drawCode(); drawShell(); paint();
  };

  // ----- המעגל של הלחצן -----
  Widgets["pullup"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = `<div class="pullup-wrap"><svg viewBox="0 0 360 300" role="img" aria-label="המעגל של הלחצן: נגד בתוך השבב, הרגל G4, הלחצן והאדמה"></svg></div>
      <div class="bb-info" aria-live="polite"></div>`;
    const svg = container.querySelector("svg"), info = container.querySelector(".bb-info");
    const update = missionList(container, cfg.tasks || [{ id: "press", text: "לחצו על הלחצן (במעגל) והחזיקו" }, { id: "release", text: "שחררו אותו" }], done, alreadyDone);
    let pressed = false;
    function draw() {
      const flow = pressed ? `class="flow"` : "";
      const hot = pressed ? "#0ea5e9" : "#475569";
      svg.innerHTML = `
        <rect x="14" y="8" width="200" height="150" rx="14" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="7 5" stroke-width="2"/>
        <text x="66" y="112" class="pu-chip">בתוך ה-ESP32</text>
        <text x="60" y="36" class="pu-v" direction="ltr">3.3V</text>
        <path d="M100 30 H150 V48" fill="none" stroke="${hot}" stroke-width="4" ${flow}/>
        <path d="M150 48 l12 6 l-24 10 l24 10 l-24 10 l24 10 l-12 6" fill="none" stroke="${hot}" stroke-width="4" ${flow}/>
        <text x="185" y="80" class="pu-small">נגד</text>
        <path d="M150 100 V180" fill="none" stroke="${hot}" stroke-width="4" ${flow}/>
        <circle cx="150" cy="150" r="7" fill="#0f172a"/>
        <text x="132" y="155" class="pu-pin" direction="ltr" text-anchor="end">G4</text>
        <g transform="translate(232 120)">
          <rect width="118" height="62" rx="10" fill="#fff" stroke="${pressed ? "#0ea5e9" : "#16a34a"}" stroke-width="3"/>
          <text x="59" y="26" class="pu-read" direction="ltr">${pressed ? "0 V" : "3.3 V"}</text>
          <text x="59" y="50" class="pu-val" direction="ltr">value() = ${pressed ? 0 : 1}</text>
        </g>
        <path d="M214 150 H232" stroke="#94a3b8" stroke-width="2" stroke-dasharray="4 3"/>
        <circle cx="150" cy="180" r="5" fill="#0f172a"/>
        <circle cx="150" cy="238" r="5" fill="#0f172a"/>
        <line x1="150" y1="180" x2="${pressed ? 150 : 182}" y2="${pressed ? 238 : 228}" stroke="${hot}" stroke-width="5" stroke-linecap="round"/>
        <g class="pu-btn"><rect x="150" y="186" width="110" height="46" rx="12" fill="transparent"/>
          <rect x="196" y="192" width="44" height="34" rx="8" fill="${pressed ? "#1f2937" : "#374151"}" stroke="#111827" stroke-width="2"/>
          <circle cx="218" cy="209" r="${pressed ? 9 : 11}" fill="#111827" stroke="${pressed ? "#0ea5e9" : "#6b7280"}" stroke-width="3"/></g>
        <text x="300" y="214" class="pu-small">הלחצן</text>
        <path d="M150 238 V262" fill="none" stroke="${hot}" stroke-width="4" ${flow}/>
        <path d="M126 262 H174 M134 272 H166 M142 282 H158" stroke="#0f172a" stroke-width="4"/>
        <text x="200" y="280" class="pu-v" direction="ltr">GND</text>`;
      info.innerHTML = pressed
        ? `הלחצן לחוץ: הרגל ${"<b class=\"hole\">G4</b>"} מחוברת ישר לאדמה, ולכן המתח בה 0 וולט. דרך הנגד עובר זרם קטן אל האדמה.`
        : `הלחצן לא לחוץ: אין מסלול לאדמה. דרך הנגד מגיע לרגל ${"<b class=\"hole\">G4</b>"} מתח של 3.3 וולט, ולכן התוכנית קוראת 1.`;
    }
    const down = e => {
      if (!e.target.closest(".pu-btn")) return;
      e.preventDefault(); pressed = true; draw(); update(t => t.id === "press");
    };
    const up = () => { if (pressed) { pressed = false; draw(); update(t => t.id === "release"); } };
    svg.addEventListener("pointerdown", down);
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointerleave", up);
    svg.addEventListener("pointercancel", up);
    draw();
  };
})();

// ----- הנורה והנגד מקרוב -----
(function () {
  Widgets["led-parts"] = (container, cfg, done, alreadyDone) => {
    const ITEMS = {
      long:  "<b>הרגל הארוכה: פלוס (+).</b> דרכה החשמל נכנס לנורה. היא פונה לכיוון הרגל של ה-ESP32.",
      short: "<b>הרגל הקצרה: מינוס (−).</b> דרכה החשמל יוצא מהנורה. היא פונה לכיוון האדמה (GND).",
      flat:  "<b>הצד הישר</b> בשוליים של הנורה נמצא ליד הרגל הקצרה (−). כך מזהים את הרגליים גם אם הן נחתכו לאותו אורך.",
      res:   "<b>נגד של 680 אוהם</b> (הפסים: כחול, אפור, חום). הוא מקטין את הזרם שעובר בנורה. לנגד אין כיוון: אפשר להכניס אותו הפוך."
    };
    container.innerHTML = `<div class="pullup-wrap"><svg viewBox="0 0 360 200" role="img" aria-label="נורה ונגד">
      <g class="lp" data-k="long"><rect x="70" y="112" width="30" height="84" fill="transparent"/><line x1="85" y1="112" x2="85" y2="192" stroke="#94a3b8" stroke-width="5"/></g>
      <g class="lp" data-k="short"><rect x="100" y="112" width="30" height="56" fill="transparent"/><line x1="115" y1="112" x2="115" y2="162" stroke="#94a3b8" stroke-width="5"/></g>
      <path d="M70 100 V50 a30 30 0 0 1 60 0 V100 Z" fill="#60a5fa" stroke="#2563eb" stroke-width="3"/>
      <ellipse cx="88" cy="48" rx="6" ry="14" fill="#fff" opacity=".55"/>
      <g class="lp" data-k="flat"><path d="M62 100 H132 V112 H62 Z" fill="#3b82f6" stroke="#2563eb" stroke-width="2"/><rect x="118" y="92" width="34" height="28" fill="transparent"/></g>
      <g class="lp" data-k="res"><rect x="196" y="100" width="158" height="40" fill="transparent"/>
        <line x1="200" y1="120" x2="350" y2="120" stroke="#94a3b8" stroke-width="5"/>
        <rect x="240" y="106" width="72" height="28" rx="12" fill="#e7d3a8" stroke="#a8916a" stroke-width="2"/>
        <rect x="252" y="106" width="7" height="28" fill="#2563eb"/><rect x="265" y="106" width="7" height="28" fill="#6b7280"/>
        <rect x="278" y="106" width="7" height="28" fill="#7c4a1e"/><rect x="297" y="106" width="7" height="28" fill="#ca8a04"/></g>
    </svg></div><div class="bb-info" aria-live="polite">לחצו על חלק של הנורה או על הנגד.</div>`;
    const info = container.querySelector(".bb-info");
    const update = missionList(container, cfg.tasks || [
      { id: "long", text: "לחצו על הרגל הארוכה של הנורה" }, { id: "short", text: "לחצו על הרגל הקצרה" }, { id: "res", text: "לחצו על הנגד" }], done, alreadyDone);
    container.querySelector("svg").addEventListener("click", e => {
      const g = e.target.closest(".lp");
      if (!g) return;
      container.querySelectorAll(".lp").forEach(x => x.classList.toggle("sel", x === g));
      info.innerHTML = ITEMS[g.dataset.k];
      update(t => t.id === g.dataset.k);
    });
  };
})();
