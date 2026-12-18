// ===== רכיבים ליישום "איך הכרטיס יודע מה מחובר אליו?" =====
//   Widgets["bus"]      — שני החוטים SDA ו-SCL ורכיבים עם כתובות.
//                         config.mode: "tour" (סיור, ואחריו שליחת הודעות לכתובות) או "scan" (סריקה של כל הכתובות)
//   Widgets["scan-sim"] — קוד ליד שרטוט של המסך, הזמזם והלחצן. config.prog: איזו תוכנית (ראו PROGS)
// ההדמיה רק מחקה את התוכנית: הקוד שמוצג הוא הקוד האמיתי, שאפשר להעתיק ל-Thonny.
// משתמש ב-EspKit (../esp32-inside/esp.js) ובעיצוב של ../led-button/sim.css.

(function () {
  const { wait, svgWrap, stage, taskLine, part, onPick } = window.EspKit;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // ---------- 1. החוטים והרכיבים ----------
  const DEVS = [
    { k: "screen", addr: 60, cx: 222 },
    { k: "light", addr: 35, cx: 352 },
    { k: "temp", addr: 118, cx: 482 }
  ];
  const PARTS = {
    esp: { name: "ESP32", text: "הכרטיס שולח הודעות לרכיבים, ומבקש מהם תשובות. בתחילת כל הודעה הוא כותב את הכתובת של הרכיב שההודעה בשבילו." },
    sda: { name: "SDA (Serial Data): נתונים", text: "בחוט הזה עוברים הביטים של ההודעה, אחד אחרי השני. בכרטיס שלנו: החוט הירוק, ברגל 21." },
    scl: { name: "SCL (Serial Clock): שעון", text: "בחוט הזה עוברות פעימות, שקובעות מתי לקרוא כל ביט. בכרטיס שלנו: החוט הצהוב, ברגל 22." },
    screen: { name: "המסך (Screen): כתובת 60", text: "הוא מחובר לשני החוטים, ושומע את כל ההודעות. הוא עונה רק להודעה שמתחילה ב-60. את הכתובת קבע היצרן." },
    light: { name: "חיישן אור (Light Sensor): כתובת 35", text: "בכרטיס שלנו אין אותו: הוא כאן לדוגמה. גם הוא מחובר לאותם שני חוטים, ועונה רק ל-35." },
    temp: { name: "חיישן טמפרטורה (Temperature Sensor): כתובת 118", text: "גם הוא לדוגמה. אפשר לחבר הרבה רכיבים לאותם שני חוטים, כל עוד לכל אחד יש כתובת אחרת." }
  };
  const NAMES = { 60: "המסך", 35: "חיישן האור", 118: "חיישן הטמפרטורה" };

  function deviceSvg(d) {
    const x = d.cx - 54;
    const body = {
      screen: `<rect x="${x}" y="176" width="108" height="78" rx="6" fill="#0f172a"/>
        <rect x="${x + 8}" y="186" width="92" height="50" rx="2" fill="#020617" stroke="#334155"/>
        <path d="M${x + 16} 200 h46 M${x + 16} 212 h30 M${x + 16} 224 h54" stroke="#38bdf8" stroke-width="4"/>`,
      light: `<rect x="${x}" y="176" width="108" height="78" rx="6" fill="#0e7490"/>
        <circle cx="${d.cx}" cy="215" r="17" fill="#f8fafc" stroke="#164e63" stroke-width="3"/><circle cx="${d.cx}" cy="215" r="7" fill="#cbd5e1"/>`,
      temp: `<rect x="${x}" y="176" width="108" height="78" rx="6" fill="#4338ca"/>
        <rect x="${d.cx - 15}" y="200" width="30" height="30" rx="3" fill="#cbd5e1" stroke="#1e1b4b" stroke-width="2"/><circle cx="${d.cx - 8}" cy="207" r="2.5" fill="#1e1b4b"/>`
    }[d.k];
    return part(d.k, `<g class="dev" data-dev="${d.k}">
      <path d="M${d.cx - 22} 100 V176" stroke="#16a34a" stroke-width="5"/>
      <path d="M${d.cx + 22} 132 V176" stroke="#eab308" stroke-width="5"/>
      <circle cx="${d.cx - 22}" cy="100" r="6" fill="#16a34a"/><circle cx="${d.cx + 22}" cy="132" r="6" fill="#eab308"/>
      ${body}
      <circle cx="${d.cx + 46}" cy="180" r="21" fill="#0369a1" stroke="#fff" stroke-width="3"/>
      <text x="${d.cx + 46}" y="187" class="lbl light addr">${d.addr}</text>
      ${{ screen: ["מסך"], light: ["חיישן", "אור"], temp: ["חיישן", "טמפרטורה"] }[d.k].map((t, i) => `<text x="${d.cx}" y="${280 + i * 22}" class="lbl dev-name">${t}</text>`).join("")}
      <g class="dev-mark" transform="translate(${d.cx - 46} 180)"></g></g>`, PARTS[d.k].name);
  }
  function busSvg() {
    return `
      ${part("sda", `<rect x="120" y="88" width="430" height="24" fill="transparent"/><path d="M120 100 H550" stroke="#16a34a" stroke-width="8" stroke-linecap="round"/>
        <text x="160" y="86" class="lbl wire-name">SDA</text>`, "SDA")}
      ${part("scl", `<rect x="120" y="120" width="430" height="24" fill="transparent"/><path d="M120 132 H550" stroke="#eab308" stroke-width="8" stroke-linecap="round"/>
        <text x="160" y="164" class="lbl wire-name">SCL</text>`, "SCL")}
      ${part("esp", `<rect x="6" y="56" width="114" height="160" rx="10" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
        <rect x="16" y="128" width="72" height="72" rx="4" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
        <text x="52" y="170" class="lbl chip-t">ESP32</text>
        <text x="112" y="107" class="lbl light pin-no" text-anchor="end">21</text><text x="112" y="139" class="lbl light pin-no" text-anchor="end">22</text>`, "ESP32")}
      <text x="64" y="44" class="lbl esp-say"></text>
      ${DEVS.map(deviceSvg).join("")}
      <g class="pkt" style="display:none"><rect x="-26" y="-17" width="52" height="34" rx="8" fill="#fff" stroke="#0369a1" stroke-width="3"/><text x="0" y="6" class="lbl"></text></g>`;
  }

  Widgets["bus"] = (container, cfg, done, alreadyDone) => {
    const scanMode = cfg.mode === "scan";
    const ORDER = ["esp", "sda", "scl", "screen", "light", "temp"];
    const tasks = scanMode
      ? [{ k: "scan1", text: "לחצו \"▶ סריקה\"" }, { k: "connect", text: "חברו גם את שני החיישנים (בתיבת הסימון)" }, { k: "scan3", text: "סרקו שוב" }]
      : [{ k: "all", text: "סיור: לחצו על \"החלק הבא\" עד שתראו את כל החלקים" },
         { k: "send60", text: "שלחו הודעה למסך" }, { k: "send118", text: "שלחו הודעה לחיישן הטמפרטורה" }, { k: "send50", text: "שלחו הודעה לכתובת 50. מי ענה?" }];
    const extra = scanMode
      ? `<button type="button" class="btn small scan-run">▶ סריקה</button>
         <label class="scan-more"><input type="checkbox"> חיבור שני החיישנים</label>
         <div class="scan-box" dir="ltr"><div>address: <b class="scan-at">–</b></div><div>found: <b class="scan-found">[]</b></div></div>`
      : `<button type="button" class="btn small next-part">▶ החלק הבא</button>
         <div class="send-row" ${alreadyDone ? "" : "hidden"}><span>שליחה לכתובת:</span><span class="send-btns" dir="ltr">${[35, 50, 60, 118].map(a => `<button type="button" class="btn ghost small send" data-a="${a}">${a}</button>`).join("")}</span></div>`;
    const first = scanMode ? "בכרטיס שלנו מחובר רק המסך. לחצו \"סריקה\": הכרטיס יקרא לכל הכתובות, מ-8 עד 119, אחת אחרי השנייה." : "לחצו על \"החלק הבא\", ונעבור יחד על כל החלקים.";
    container.innerHTML = stage(svgWrap("0 20 560 290", busSvg(), "שני חוטים, SDA ו-SCL, ורכיבים עם כתובות", "pick-svg bus-svg"),
      `<div class="pc-task"></div>${extra}<div class="pc-info" aria-live="polite">${first}</div>`);
    const info = container.querySelector(".pc-info");
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const svg = container.querySelector("svg"), pkt = svg.querySelector(".pkt"), say = svg.querySelector(".esp-say");
    const devEl = k => svg.querySelector(`.part[data-k="${k}"]`);
    let present = scanMode ? new Set(["screen"]) : new Set(DEVS.map(d => d.k));
    const paintDevs = () => DEVS.forEach(d => { devEl(d.k).style.display = present.has(d.k) ? "" : "none"; });
    paintDevs();
    const mark = (k, html) => { const m = devEl(k).querySelector(".dev-mark"); m.innerHTML = html; };
    const clearMarks = () => DEVS.forEach(d => { mark(d.k, ""); devEl(d.k).classList.remove("hit"); });
    const OK = `<circle r="17" fill="#16a34a"/><text y="7" class="lbl light">✓</text>`;
    const NO = `<circle r="15" fill="#e2e8f0"/><text y="6" class="lbl">✗</text>`;

    async function movePkt(label, from, to, y, ms) {
      pkt.style.display = ""; pkt.querySelector("text").textContent = label;
      const n = Math.max(1, Math.round(ms / 30));
      for (let i = 0; i <= n; i++) { pkt.setAttribute("transform", `translate(${from + (to - from) * i / n} ${y})`); await wait(30); }
    }
    let busy = false;

    // ----- סיור, ואחריו שליחת הודעות -----
    if (!scanMode) {
      const btn = container.querySelector(".next-part"), seen = new Set(), sendRow = container.querySelector(".send-row");
      let at = -1;
      const show = k => {
        container.querySelectorAll(".part").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
        info.innerHTML = `<b>${PARTS[k].name}</b><br>${PARTS[k].text}`;
      };
      const visit = k => {
        if (busy) return;
        clearMarks(); seen.add(k); show(k);
        const all = seen.size === ORDER.length;
        btn.textContent = all ? "▶ שוב מההתחלה" : `▶ החלק הבא (${seen.size} מתוך ${ORDER.length})`;
        if (all && sendRow.hidden) {
          sendRow.hidden = false;
          info.insertAdjacentHTML("beforeend", "<br><br>✓ ראיתם את כל החלקים. עכשיו שלחו הודעות: בחרו כתובת.");
        }
        update(t => t.k === "all" && all);
      };
      btn.addEventListener("click", () => { at = (at + 1) % ORDER.length; visit(ORDER[at]); });
      onPick(container.querySelector("svg"), k => { at = ORDER.indexOf(k); visit(k); });
      container.querySelectorAll(".send").forEach(b => b.addEventListener("click", async () => {
        if (busy) return;
        busy = true; container.querySelectorAll(".send").forEach(x => { x.disabled = true; });
        const a = +b.dataset.a, d = DEVS.find(x => x.addr === a);
        clearMarks(); container.querySelectorAll(".part.sel").forEach(x => x.classList.remove("sel"));
        say.textContent = ""; info.innerHTML = `הכרטיס שולח הודעה לכתובת <b>${a}</b>. כל הרכיבים שומעים אותה…`;
        await movePkt(a, 150, 540, 100, 900);
        DEVS.forEach(x => { if (x !== d) mark(x.k, NO); });
        if (d) {
          mark(d.k, OK); devEl(d.k).classList.add("hit");
          await movePkt("✓", d.cx - 22, 150, 100, 600);
          say.textContent = "✓ ענו לי";
          info.innerHTML = `<b>${NAMES[a]}</b> ענה: הכתובת שלו היא ${a}. הרכיבים האחרים שמעו את ההודעה, ראו שהכתובת לא שלהם, ולא ענו (✗).`;
        } else {
          await wait(400);
          say.textContent = "אין תשובה";
          info.innerHTML = `אף רכיב לא ענה: אין רכיב בכתובת ${a}. הכרטיס מחכה רגע, ואז מבין שאין שם אף אחד.`;
        }
        pkt.style.display = "none";
        busy = false; container.querySelectorAll(".send").forEach(x => { x.disabled = false; });
        update(t => t.k === "send" + a);
      }));
      return;
    }

    // ----- סריקה -----
    const runBtn = container.querySelector(".scan-run"), more = container.querySelector(".scan-more input");
    const atEl = container.querySelector(".scan-at"), foundEl = container.querySelector(".scan-found");
    onPick(container.querySelector("svg"), k => {
      if (busy) return;
      container.querySelectorAll(".part").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
      info.innerHTML = `<b>${PARTS[k].name}</b><br>${PARTS[k].text}`;
    });
    more.addEventListener("change", () => {
      if (busy) { more.checked = !more.checked; return; }
      present = new Set(more.checked ? ["screen", "light", "temp"] : ["screen"]);
      paintDevs(); clearMarks(); foundEl.textContent = "[]"; atEl.textContent = "–"; say.textContent = "";
      if (more.checked) update(t => t.k === "connect");
      info.innerHTML = more.checked ? "עכשיו מחוברים שלושה רכיבים. הכרטיס לא יודע את זה: סרקו שוב." : "עכשיו מחובר רק המסך.";
    });
    runBtn.addEventListener("click", async () => {
      if (busy) return;
      busy = true; runBtn.disabled = true; clearMarks(); say.textContent = "";
      container.querySelectorAll(".part.sel").forEach(x => x.classList.remove("sel"));
      const found = [];
      info.innerHTML = "הכרטיס קורא לכל כתובת, ומחכה רגע לתשובה…";
      pkt.style.display = ""; pkt.setAttribute("transform", "translate(160 100)");
      for (let a = 8; a <= 119; a++) {
        if (!container.isConnected) return;
        atEl.textContent = a; pkt.querySelector("text").textContent = a;
        const d = DEVS.find(x => x.addr === a && present.has(x.k));
        if (d) {
          found.push(a); foundEl.textContent = `[${found.join(", ")}]`;
          mark(d.k, OK); devEl(d.k).classList.add("hit");
          info.innerHTML = `<b>${a}</b>: ${NAMES[a]} ענה!`;
          await wait(700);
          devEl(d.k).classList.remove("hit");
          info.innerHTML = "ממשיכים לכתובת הבאה…";
        } else await wait(22);
      }
      pkt.style.display = "none";
      say.textContent = "סיימתי";
      info.innerHTML = `הסריקה עברה על כל הכתובות מ-8 עד 119. ענו: <b dir="ltr">[${found.join(", ")}]</b>. ${found.length === 1 ? "רק המסך." : "כל הרכיבים שמחוברים."}`;
      busy = false; runBtn.disabled = false;
      update(t => t.k === "scan1" || (t.k === "scan3" && found.length === 3));
    });
  };

  // ---------- 2. ההדמיה: קוד, מסך, זמזם ולחצן ----------
  const STEP = 0.06;
  const SWAPPABLE = v => `i2c = SoftI2C(sda=Pin(${v.sda}), scl=Pin(${v.scl}))`;
  const PROGS = {
    "shell-scan": {
      show: ["screen"],
      prefix: ">>> from machine import Pin, SoftI2C\n>>> i2c = SoftI2C(sda=Pin(21), scl=Pin(22))",
      cmds: { "i2c.scan()": S => { S.answered = true; return "[60]"; }, "hex(60)": () => "'0x3c'" },
      tasks: [{ id: "i2c.scan()", text: "הריצו את <code>i2c.scan()</code>" }, { id: "hex(60)", text: "הריצו את <code>hex(60)</code>" }]
    },
    "beep": {
      show: ["screen", "buzzer"],
      code: v => `from machine import Pin, SoftI2C, PWM\nimport time\n\n${SWAPPABLE(v)}\nbuzzer = PWM(Pin(23))\nbuzzer.duty_u16(0)\nfound = i2c.scan()\nprint(found)\nif 60 in found:\n    buzzer.freq(1000)\n    buzzer.duty_u16(32768)\n    time.sleep(0.3)\n    buzzer.duty_u16(0)`,
      *run(S, v) {
        yield [3, STEP]; yield [4, STEP]; yield [5, STEP];
        const ok = v.sda === 21 && v.scl === 22;
        yield [6, 0.7]; if (ok) S.answered = true;
        S.print(ok ? "[60]" : "[]"); yield [7, 0.2];
        yield [8, 0.2];
        if (ok) { yield [9, STEP]; S.beep = true; yield [10, STEP]; yield [11, 0.6]; S.beep = false; yield [12, STEP]; }
      },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "beeped", text: "חכו לסוף ההרצה, ושימו לב לזמזם" }]
    },
    "hello": {
      show: ["screen"], name: true,
      code: v => `from machine import Pin, SoftI2C\nfrom ssd1306 import SSD1306_I2C\n\ni2c = SoftI2C(sda=Pin(21), scl=Pin(22))\nfound = i2c.scan()\noled = SSD1306_I2C(128, 64, i2c, addr=found[0])\noled.fill(0)\noled.text("Found!", 0, 0)\noled.text(str(found), 0, 16)\noled.text("${v.name}", 0, 40)\noled.show()`,
      *run(S, v) {
        yield [3, STEP]; yield [4, 0.5]; S.answered = true;
        S.disp = []; S.buf = []; yield [5, 0.2];
        S.buf = []; yield [6, STEP];
        S.buf.push(["Found!", 0, 0]); yield [7, STEP];
        S.buf.push(["[60]", 0, 16]); yield [8, STEP];
        S.buf.push([v.name, 0, 40]); yield [9, STEP];
        S.disp = S.buf.slice(); yield [10, 0.3];
      },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "name", text: "כתבו בתיבה את השם שלכם באנגלית, והריצו שוב" }]
    },
    // התוכנית המינימלית (ביישום "עבודה עם הכרטיס ובלעדיו"). config.noshow: כפתור שמוחק את oled.show()
    "hello-world": {
      show: ["screen"], name: true, defName: "HELLO WORLD", nameLabel: "הטקסט על המסך (באנגלית):",
      code: v => `from machine import Pin, SoftI2C\nfrom ssd1306 import SSD1306_I2C\n\ni2c = SoftI2C(sda=Pin(21), scl=Pin(22))\noled = SSD1306_I2C(128, 64, i2c)\n\noled.text("${v.name}", 0, 0)` + (v.noshow ? "" : "\noled.show()"),
      *run(S, v) {
        yield [0, 0.2]; yield [1, 0.2]; yield [3, STEP]; yield [4, STEP];
        S.buf = [[v.name, 0, 0]]; yield [6, STEP];
        if (!v.noshow) { S.disp = S.buf.slice(); yield [7, 0.3]; }
      },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "name", text: "כתבו בתיבה טקסט אחר באנגלית, והריצו שוב" },
              { id: "noshow", text: "לחצו ✂ כדי למחוק את <code dir=ltr>oled.show()</code>, והריצו. מה מופיע על המסך?" }]
    },
    "button": {
      show: ["screen", "button", "wire"],
      code: () => `from machine import Pin, SoftI2C\nfrom ssd1306 import SSD1306_I2C\nimport time\n\ni2c = SoftI2C(sda=Pin(21), scl=Pin(22))\noled = SSD1306_I2C(128, 64, i2c)\nbutton = Pin(4, Pin.IN, Pin.PULL_UP)\nwhile True:\n    oled.fill(0)\n    oled.text("Button:", 0, 0)\n    oled.text(str(button.value()), 0, 16)\n    oled.show()\n    time.sleep(0.1)`,
      *run(S) {
        yield [4, STEP]; S.disp = []; yield [5, 0.2]; yield [6, STEP];
        for (;;) {
          yield [7, 0.02]; yield [8, 0.02]; yield [9, 0.02];
          const val = S.wire && S.pressed ? 0 : 1; yield [10, 0.02];
          S.disp = [["Button:", 0, 0], [String(val), 0, 16]]; yield [11, 0.02]; yield [12, 0.1];
        }
      },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "press", text: "לחצו על הלחצן והחזיקו" }, { id: "release", text: "שחררו אותו" },
              { id: "cut", text: "נתקו את החוט הכחול (לחצו עליו)" }, { id: "press-cut", text: "עכשיו לחצו על הלחצן. מה מופיע על המסך?" }]
    }
  };

  function screenSvg(lines, on) {
    return `<svg viewBox="0 0 150 86" aria-hidden="true" direction="ltr">
      <rect x="1" y="1" width="148" height="84" rx="6" fill="#0f172a"/>
      <rect x="11" y="9" width="128" height="64" fill="#000" stroke="${on ? "#16a34a" : "#334155"}" stroke-width="${on ? 3 : 1}"/>
      <g transform="translate(11 9)">${(lines || []).map(([t, x, y]) => `<text x="${x}" y="${y + 8}" class="oled-t">${esc(t)}</text>`).join("")}</g>
      ${on ? `<g transform="translate(132 14)"><circle r="11" fill="#16a34a"/><text y="5" class="oled-ok">✓</text></g>` : ""}</svg>`;
  }
  function buzzerSvg(on) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true">
      ${on ? `<g class="beep-wave" fill="none" stroke="#0ea5e9" stroke-width="4" stroke-linecap="round"><path d="M60 22 q10 18 0 36"/><path d="M68 14 q16 26 0 52"/><path d="M20 22 q-10 18 0 36"/><path d="M12 14 q-16 26 0 52"/></g>` : ""}
      <circle cx="40" cy="40" r="22" fill="#111827"/><circle cx="40" cy="40" r="5" fill="#374151"/>
      <text x="40" y="26" class="bz-plus">+</text></svg>`;
  }
  function buttonSvg(down) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true">
      <rect x="10" y="10" width="60" height="60" rx="8" fill="#374151" stroke="#111827" stroke-width="3"/>
      <circle cx="40" cy="40" r="${down ? 19 : 22}" fill="${down ? "#1f2937" : "#111827"}" stroke="${down ? "#0ea5e9" : "#6b7280"}" stroke-width="4"/></svg>`;
  }
  function wireSvg(on) {
    return `<svg viewBox="0 0 120 80" aria-hidden="true">
      <rect x="2" y="26" width="30" height="28" rx="4" fill="#1e3a8a"/><text x="17" y="45" class="wire-pin">G4</text>
      <rect x="88" y="26" width="30" height="28" rx="4" fill="#374151"/><circle cx="103" cy="40" r="8" fill="#111827"/>
      ${on ? `<path d="M32 40 C55 10 66 70 88 40" fill="none" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>`
           : `<path d="M32 40 C44 24 50 34 54 32" fill="none" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/><path d="M88 40 C78 58 72 50 68 54" fill="none" stroke="#2563eb" stroke-width="6" stroke-linecap="round"/>`}</svg>`;
  }

  Widgets["scan-sim"] = (container, cfg, done, alreadyDone) => {
    const P = PROGS[cfg.prog];
    const v = { sda: 21, scl: 22, name: P.defName || "Hi Python", noshow: false };
    const S = { disp: [], buf: [], beep: false, pressed: false, wire: true, answered: false, out: [],
      print: x => { S.out.push(String(x)); if (S.out.length > 20) S.out.shift(); drawShell(); } };
    const show = P.show;
    const tiles = [];
    if (show.includes("screen")) tiles.push(`<div class="sim-tile" data-t="screen"><div class="sim-pic scr-pic"></div><span>המסך <b class="hole" dir="ltr">21, 22</b></span></div>`);
    if (show.includes("buzzer")) tiles.push(`<div class="sim-tile" data-t="buzzer"><div class="sim-pic"></div><span>הזמזם <b class="hole">23</b></span></div>`);
    if (show.includes("button")) tiles.push(`<div class="sim-tile" data-t="button"><button type="button" class="sim-pic sim-btn" aria-label="הלחצן"></button><span>הלחצן <b class="hole">4</b></span></div>`);
    if (show.includes("wire")) tiles.push(`<div class="sim-tile" data-t="wire"><button type="button" class="sim-pic wire-btn" aria-label="החוט הכחול"></button><span class="wire-lbl"></span></div>`);

    const isShell = !!P.cmds;
    container.innerHTML = `<div class="sim">
      <div class="sim-stage"><div class="sim-tiles">${tiles.join("")}</div>
        ${cfg.swap ? `<div class="pin-check" dir="rtl"></div>` : ""}</div>
      <div class="sim-side">
        ${isShell ? `<div class="sim-shell-title">Shell</div>` : `<div class="sim-bar">
          <button type="button" class="btn small sim-run">▶ הרצה</button>
          <button type="button" class="btn ghost small sim-stop" disabled>■ STOP</button>
          <button type="button" class="btn ghost small sim-copy">📋 העתקה</button>
          ${cfg.swap ? `<button type="button" class="btn ghost small sim-swap">⇄ החלפה בין 21 ל-22</button>` : ""}
          ${cfg.noshow ? `<button type="button" class="btn ghost small sim-noshow" dir="ltr">✂ oled.show()</button>` : ""}</div>`}
        <pre class="sim-code" dir="ltr"></pre>
        ${isShell ? `<div class="sim-cmds">${Object.keys(P.cmds).map(c => `<button type="button" class="btn ghost small sim-cmd" dir="ltr" data-c="${esc(c)}"><code>${esc(c)}</code></button>`).join("")}</div>` : ""}
        ${P.name ? `<label class="name-in"><span>${P.nameLabel || "השם על המסך (באנגלית):"}</span> <input type="text" maxlength="16" dir="ltr" value="${esc(v.name)}" spellcheck="false"></label><div class="name-note" hidden>המסך כותב רק אותיות באנגלית, מספרים וסימנים.</div>` : ""}
        ${P.code && /print\(/.test(P.code(v)) ? `<div class="sim-shell-title">Shell</div><pre class="sim-out" dir="ltr"></pre>` : ""}
      </div></div>`;

    const codeEl = container.querySelector(".sim-code"), outEl = container.querySelector(".sim-out");
    const update = missionList(container.querySelector(".sim-stage"), cfg.tasks || P.tasks, done, alreadyDone);
    const tick = id => update(t => t.id === id);

    function paint() {
      const pic = t => container.querySelector(`.sim-tile[data-t="${t}"] .sim-pic`);
      if (pic("screen")) pic("screen").innerHTML = screenSvg(S.disp, S.answered && !P.code?.(v).includes("oled"));
      if (pic("buzzer")) pic("buzzer").innerHTML = buzzerSvg(S.beep);
      if (pic("button")) { pic("button").innerHTML = buttonSvg(S.pressed); pic("button").setAttribute("aria-pressed", S.pressed); }
      if (pic("wire")) {
        pic("wire").innerHTML = wireSvg(S.wire);
        container.querySelector(".wire-lbl").innerHTML = S.wire ? "החוט הכחול: מחובר" : "החוט הכחול: <b>מנותק</b>";
      }
      const pc = container.querySelector(".pin-check");
      if (pc) {
        const row = (name, color, pin, code) => `<div><span class="sw" style="background:${color}"></span> <b dir="ltr">${name}</b>: החוט ברגל <b class="hole">${pin}</b>, ובקוד <b class="hole">${code}</b> ${pin === code ? `<span class="ok">✓</span>` : `<span class="bad">✗</span>`}</div>`;
        pc.innerHTML = row("SDA", "#16a34a", 21, v.sda) + row("SCL", "#eab308", 22, v.scl);
      }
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
    let gen = null, timer = null, ranName = null;
    function stop() {
      clearTimeout(timer); gen = null; mark(null); S.beep = false; paint();
      const run = container.querySelector(".sim-run"), st = container.querySelector(".sim-stop");
      if (run) run.disabled = false;
      if (st) st.disabled = true;
    }
    function step() {
      if (!container.isConnected) return stop();
      const r = gen.next();
      if (r.done) { finished(); return stop(); }
      const [line, w] = r.value;
      mark(line); paint();
      timer = setTimeout(step, w * 1000);
    }
    function finished() {
      if (cfg.prog === "beep" && v.sda === 21) tick("beeped");
      if (cfg.prog === "beep" && v.sda === 22) tick("run-swapped");
      if (cfg.prog === "hello" && ranName !== "Hi Python" && ranName.trim()) tick("name");
      if (cfg.prog === "hello-world" && !v.noshow && ranName !== P.defName && ranName.trim()) tick("name");
      if (cfg.prog === "hello-world" && v.noshow) tick("noshow");
    }
    if (!isShell) {
      container.querySelector(".sim-run").addEventListener("click", () => {
        stop(); S.out = []; S.answered = false; S.disp = ["button", "hello", "hello-world"].includes(cfg.prog) ? [] : S.disp; drawShell();
        ranName = v.name;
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
    const cut = container.querySelector(".sim-noshow");
    if (cut) cut.addEventListener("click", () => {
      stop(); v.noshow = !v.noshow; drawCode();
      cut.textContent = v.noshow ? "↺ oled.show()" : "✂ oled.show()";
    });
    const swap = container.querySelector(".sim-swap");
    if (swap) swap.addEventListener("click", () => {
      stop(); [v.sda, v.scl] = [v.scl, v.sda]; S.answered = false; S.out = []; drawShell(); drawCode(); paint();
      if (v.sda === 22) tick("swap");
    });

    // ----- פקודות ב-Shell -----
    container.querySelectorAll(".sim-cmd").forEach(b => b.addEventListener("click", () => {
      const c = b.dataset.c, res = P.cmds[c](S);
      shellLog.push(">>> " + c);
      if (typeof res === "string") shellLog.push(res);
      shellLog = shellLog.slice(-6);
      drawShell(); paint(); tick(c);
    }));

    // ----- השם על המסך -----
    const nameIn = container.querySelector(".name-in input");
    if (nameIn) nameIn.addEventListener("input", () => {
      const clean = nameIn.value.replace(/[^\x20-\x7e]|["\\]/g, "");
      container.querySelector(".name-note").hidden = clean === nameIn.value;
      if (clean !== nameIn.value) nameIn.value = clean;
      v.name = clean; drawCode();
    });

    // ----- הלחצן והחוט -----
    const btn = container.querySelector(".sim-btn");
    if (btn) {
      const down = e => {
        e.preventDefault();
        if (S.pressed) return;
        S.pressed = true; paint();
        if (gen) tick(S.wire ? "press" : "press-cut");
      };
      const up = () => { if (!S.pressed) return; S.pressed = false; paint(); if (gen && S.wire) tick("release"); };
      btn.addEventListener("pointerdown", down);
      btn.addEventListener("pointerup", up);
      btn.addEventListener("pointerleave", up);
      btn.addEventListener("pointercancel", up);
      btn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
      btn.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") up(); });
    }
    const wireBtn = container.querySelector(".wire-btn");
    if (wireBtn) wireBtn.addEventListener("click", () => {
      S.wire = !S.wire; paint();
      if (!S.wire && gen) tick("cut");
    });

    drawCode(); drawShell(); paint();
  };
})();
