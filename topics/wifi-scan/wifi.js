// ===== רכיבים ליישום "גלאי WiFi: חם-קר" =====
//   Widgets["wifi-map"]  — מפה של כיתה עם נתב. גוררים את הכרטיס ורואים את עוצמת האות.
//                          config.walls: true — גם קיר וארון מתכת שמחלישים את האות. config.tasks: [{ k, text }]
//   Widgets["rssi-sort"] — מסדרים רשתות מהאות החזק לחלש
//   Widgets["wifi-sim"]  — קוד ליד המסך, הלחצן והזמזם. config.prog: איזו תוכנית (ראו PROGS)
// ההדמיה רק מחקה את התוכנית: הקוד שמוצג הוא הקוד האמיתי, שאפשר להעתיק ל-Thonny.
// משתמש ב-EspKit (../esp32-inside/esp.js), בעיצוב של ../led-button/sim.css ושל ../i2c-scan/scan.css.

(function () {
  const { svgWrap, stage, taskLine } = window.EspKit;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const minus = n => String(n).replace("-", "−");                 // סימן מינוס אמיתי, לתצוגה

  // עוצמת האות לפי המרחק (מטרים) ומספר המכשולים. מודל פשוט: מתרחקים — האות נחלש, מכשול — עוד יותר
  const rssiAt = (m, loss = 0) => Math.max(-95, Math.min(-30, Math.round(-40 - 30 * Math.log10(Math.max(m, 0.5)) - loss)));
  const bars = r => r >= -50 ? 4 : r >= -60 ? 3 : r >= -70 ? 2 : r >= -80 ? 1 : 0;
  function meter(r) {
    const n = bars(r);
    return `<span class="wf-meter" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? "on" : ""}" style="height:${i * 25}%"></i>`).join("")}</span>
      <b class="wf-rssi" dir="ltr">${minus(r)}</b>`;
  }

  // ---------- 1. המפה ----------
  const ROUTER = { x: 70, y: 70 };
  const PX_M = 0.02;                                             // 1 נקודה בשרטוט = 2 ס"מ (הכיתה: 10 על 6 מטרים)
  const WALL = { x: 300, y: 120, w: 14, h: 180 };
  const CAB = { x: 420, y: 30, w: 70, h: 40 };
  function blocked(p, r) {                                         // האם הקו מהנתב לכרטיס עובר דרך המלבן?
    for (let i = 1; i < 40; i++) {
      const x = ROUTER.x + (p.x - ROUTER.x) * i / 40, y = ROUTER.y + (p.y - ROUTER.y) * i / 40;
      if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) return true;
    }
    return false;
  }

  Widgets["wifi-map"] = (container, cfg, done, alreadyDone) => {
    const walls = !!cfg.walls;
    const tasks = cfg.tasks;
    const card = Object.assign({ x: 200, y: 170 }, cfg.start);
    const inner = `
      <rect x="10" y="10" width="540" height="300" rx="10" fill="#f8fafc" stroke="#94a3b8" stroke-width="3"/>
      ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${150 + c * 110}" y="${150 + r * 50}" width="70" height="26" rx="4" fill="#e2e8f0"/>`).join("")).join("")}
      <rect x="40" y="250" width="80" height="40" rx="4" fill="#cbd5e1"/><text x="80" y="276" class="lbl small">שולחן המורה</text>
      ${walls ? `<rect x="${WALL.x}" y="${WALL.y}" width="${WALL.w}" height="${WALL.h}" fill="#64748b"/><text x="${WALL.x + 7}" y="${WALL.y - 8}" class="lbl small">קיר</text>
        <rect x="${CAB.x}" y="${CAB.y}" width="${CAB.w}" height="${CAB.h}" rx="3" fill="#94a3b8" stroke="#475569" stroke-width="3"/><text x="${CAB.x + CAB.w / 2}" y="${CAB.y + 26}" class="lbl small">ארון מתכת</text>` : ""}
      <clipPath id="wf-room${walls ? "-w" : ""}"><rect x="10" y="10" width="540" height="300" rx="10"/></clipPath>
      <g class="wf-waves" fill="none" stroke="#7dd3fc" stroke-width="3" clip-path="url(#wf-room${walls ? "-w" : ""})">${[30, 55, 80].map(r => `<circle cx="${ROUTER.x}" cy="${ROUTER.y}" r="${r}" opacity="${1 - r / 110}"/>`).join("")}</g>
      <g><rect x="${ROUTER.x - 26}" y="${ROUTER.y - 12}" width="52" height="24" rx="6" fill="#1e3a8a"/>
        <path d="M${ROUTER.x - 14} ${ROUTER.y - 12} v-16 M${ROUTER.x + 14} ${ROUTER.y - 12} v-16" stroke="#1e3a8a" stroke-width="4" stroke-linecap="round"/>
        <circle cx="${ROUTER.x - 12}" cy="${ROUTER.y}" r="3" fill="#4ade80"/><circle cx="${ROUTER.x}" cy="${ROUTER.y}" r="3" fill="#4ade80"/>
        <text x="${ROUTER.x}" y="${ROUTER.y + 34}" class="lbl small">נתב (Router)</text></g>
      <line class="wf-line" stroke="#0ea5e9" stroke-width="2" stroke-dasharray="6 6"/>
      <g class="wf-card" tabindex="0" role="slider" aria-label="הכרטיס: גררו אותו בכיתה">
        <rect x="-26" y="-17" width="52" height="34" rx="5" fill="#1e3a8a" stroke="#0f172a" stroke-width="2"/>
        <rect x="-6" y="-11" width="26" height="22" rx="2" fill="#cbd5e1"/><path d="M-20 -10 v20 M-14 -10 v20" stroke="#94a3b8" stroke-width="3"/>
        <rect x="-36" y="-36" width="72" height="72" fill="transparent"/></g>`;
    container.innerHTML = stage(svgWrap("0 0 560 320", inner, "מפה של כיתה: נתב, והכרטיס שאפשר לגרור", "wf-svg"),
      `${tasks ? `<div class="pc-task"></div>` : ""}<div class="wf-read"></div><div class="pc-info" aria-live="polite">גררו את הכרטיס בכיתה, ושימו לב לעוצמת האות.</div>`);
    const svg = container.querySelector("svg"), g = svg.querySelector(".wf-card"), line = svg.querySelector(".wf-line");
    const read = container.querySelector(".wf-read"), info = container.querySelector(".pc-info");
    const update = tasks ? taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone) : (done(), null);

    function draw() {
      g.setAttribute("transform", `translate(${card.x} ${card.y})`);
      line.setAttribute("x1", ROUTER.x); line.setAttribute("y1", ROUTER.y); line.setAttribute("x2", card.x); line.setAttribute("y2", card.y);
      const m = Math.hypot(card.x - ROUTER.x, card.y - ROUTER.y) * PX_M;
      const wall = walls && blocked(card, WALL), cab = walls && blocked(card, CAB);
      const r = rssiAt(m, (wall ? 10 : 0) + (cab ? 18 : 0));
      read.innerHTML = `${meter(r)}<span class="wf-dist">${m.toFixed(1)} מ' מהנתב</span>`;
      info.innerHTML = cab ? "בין הכרטיס לנתב יש <b>ארון מתכת</b>. מתכת חוסמת גלי רדיו כמעט לגמרי." :
        wall ? "בין הכרטיס לנתב יש <b>קיר</b>. גלי הרדיו עוברים דרכו, אבל נחלשים." :
        r >= -45 ? "קרוב לנתב: האות חזק." : r <= -55 ? "רחוק מהנתב: האות חלש יותר." : "גררו את הכרטיס, ושימו לב לעוצמת האות.";
      if (update) update(t => (t.k === "near" && r >= -45) || (t.k === "far" && m >= 8 && !wall && !cab) ||
        (t.k === "wall" && wall && !cab) || (t.k === "cab" && cab));
    }
    // גרירה (עכבר, מגע) ומקשי החצים
    let drag = false;
    const toSvg = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    const clamp = () => { card.x = Math.max(40, Math.min(520, card.x)); card.y = Math.max(30, Math.min(290, card.y)); };
    g.addEventListener("pointerdown", e => { drag = true; g.setPointerCapture(e.pointerId); e.preventDefault(); });
    g.addEventListener("pointermove", e => { if (!drag) return; const p = toSvg(e); card.x = p.x; card.y = p.y; clamp(); draw(); });
    const end = () => { drag = false; };
    g.addEventListener("pointerup", end); g.addEventListener("pointercancel", end);
    g.addEventListener("keydown", e => {
      const d = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key];
      if (d) { e.preventDefault(); card.x += d[0]; card.y += d[1]; clamp(); draw(); }
    });
    draw();
  };

  // ---------- 2. מסדרים לפי עוצמת האות ----------
  Widgets["rssi-sort"] = (container, cfg, done, alreadyDone) => {
    const NETS = cfg.nets || [["Classroom", -48], ["Library", -74], ["School-Guest", -61], ["Printer-2", -83]];
    const order = NETS.slice().sort((a, b) => b[1] - a[1]);
    container.innerHTML = `<div class="wf-sort">
      <div class="wf-cards">${NETS.map(([n, r]) => `<button type="button" class="wf-net" data-n="${esc(n)}"><span dir="ltr">${esc(n)}</span><b dir="ltr">${minus(r)}</b></button>`).join("")}</div>
      <div class="wf-order-title">מהחזק לחלש:</div><ol class="wf-order"></ol></div>
      <div class="pc-info" aria-live="polite">לחצו על הרשתות לפי הסדר: קודם זו שהאות שלה הכי חזק.</div>`;
    const list = container.querySelector(".wf-order"), info = container.querySelector(".pc-info");
    const update = missionList(container, [{ id: "all", text: "סדרו את כל 4 הרשתות, מהאות החזק לחלש" }], done, alreadyDone);
    let at = 0;
    const put = ([n, r]) => { list.insertAdjacentHTML("beforeend", `<li><span dir="ltr">${esc(n)}</span> ${meter(r)}</li>`); };
    if (alreadyDone) { order.forEach(put); container.querySelectorAll(".wf-net").forEach(b => { b.disabled = true; }); at = order.length; }
    container.querySelectorAll(".wf-net").forEach(b => b.addEventListener("click", () => {
      if (at >= order.length) return;
      const want = order[at], r = NETS.find(x => x[0] === b.dataset.n)[1];
      if (b.dataset.n !== want[0]) {
        b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake");
        info.innerHTML = `<span dir="ltr">${minus(r)}</span> הוא לא האות הכי חזק מבין מה שנשאר. האות חזק יותר כשהמספר קרוב יותר ל-0.`;
        return;
      }
      b.disabled = true; put(want); at++;
      info.innerHTML = at < order.length ? "נכון. מי הבא?" : "✓ ככל שהמספר קרוב יותר ל-0, האות חזק יותר.";
      if (at === order.length) update(() => true);
    }));
  };

  // ---------- 3. ההדמיה: קוד, מסך, לחצן וזמזם ----------
  const NETS = [["Classroom", -48, 6], ["School-Guest", -63, 1], ["Library", -74, 11], ["Printer-2", -81, 6]];
  const BSSID = ["\\xa4\\x91\\xb1\\x02\\x8c\\x10", "\\xa4\\x91\\xb1\\x02\\x8c\\x11", "\\xd8\\x07\\xb6\\x4e\\x90\\xe2", "\\x3c\\x84\\x6a\\xd1\\x05\\x9f"];
  const tuple = (n, i) => `(b'${n[0]}', b'${BSSID[i]}', ${n[2]}, ${n[1]}, 3, False)`;
  const SETUP = `import network\nfrom machine import Pin, SoftI2C\nfrom ssd1306 import SSD1306_I2C\nimport time\n\ni2c = SoftI2C(sda=Pin(21), scl=Pin(22))\noled = SSD1306_I2C(128, 64, i2c)\nwlan = network.WLAN(network.STA_IF)\nwlan.active(True)\n`;
  const STEP = 0.06;
  const scanNow = S => NETS.map((n, i) => i === 0 && S.dist != null ? [n[0], rssiAt(S.dist), n[2]] : n);
  const line = (P, v, s) => P.code(v).split("\n").findIndex(l => l.trim().startsWith(s));
  const barW = r => Math.max(0, (r + 100) * 2);

  const PROGS = {
    "shell-scan": {
      show: ["screen"],
      prefix: ">>> import network\n>>> wlan = network.WLAN(network.STA_IF)\n>>> wlan.active(True)\nTrue",
      cmds: {
        "wlan.scan()": () => "[" + NETS.map(tuple).join(",\n ") + "]",
        "len(wlan.scan())": () => String(NETS.length)
      },
      tasks: [{ id: "wlan.scan()", text: "הריצו את <code dir=ltr>wlan.scan()</code>" }, { id: "len(wlan.scan())", text: "הריצו את <code dir=ltr>len(wlan.scan())</code>: כמה רשתות?" }]
    },
    "list": {
      show: ["screen"],
      code: () => SETUP + `\nnets = wlan.scan()\noled.fill(0)\ny = 0\nfor net in nets[:6]:\n    name = net[0].decode()\n    oled.text(str(net[3]) + " " + name, 0, y)\n    y = y + 10\noled.show()`,
      *run(S, v, P) {
        const L = s => line(P, v, s);
        yield [L("i2c ="), STEP]; yield [L("oled ="), 0.2]; S.disp = []; yield [L("wlan ="), STEP]; yield [L("wlan.active"), 0.3];
        const nets = scanNow(S); yield [L("nets ="), 1.2];
        const buf = []; yield [L("oled.fill"), STEP]; let y = 0; yield [L("y = 0"), STEP];
        for (const n of nets.slice(0, 6)) {
          yield [L("for net"), STEP]; yield [L("name ="), STEP];
          buf.push(["t", n[1] + " " + n[0], 0, y]); yield [L("oled.text"), STEP];
          y += 10; yield [L("y = y"), STEP];
        }
        S.disp = buf; yield [L("oled.show"), 0.3];
      },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "end", text: "חכו לסוף ההרצה, והסתכלו על המסך" }]
    },
    "choose": {
      show: ["screen", "button"],
      code: () => SETUP + `button = Pin(4, Pin.IN, Pin.PULL_UP)\n\nnets = wlan.scan()\ni = 0\nwhile True:\n    name = nets[i][0].decode()\n    rssi = nets[i][3]\n    oled.fill(0)\n    oled.text(name, 0, 0)\n    oled.text(str(rssi), 0, 16)\n    oled.fill_rect(0, 32, (rssi + 100) * 2, 12, 1)\n    oled.show()\n    if button.value() == 0:\n        i = (i + 1) % len(nets)\n        while button.value() == 0:\n            time.sleep(0.05)\n    time.sleep(0.1)`,
      *run(S, v, P) {
        const L = s => line(P, v, s);
        yield [L("i2c ="), STEP]; yield [L("oled ="), 0.2]; S.disp = []; yield [L("wlan ="), STEP]; yield [L("wlan.active"), 0.3]; yield [L("button ="), STEP];
        const nets = scanNow(S); yield [L("nets ="), 1.2]; let i = 0; yield [L("i = 0"), STEP];
        for (;;) {
          yield [L("while True"), 0.02];
          const [name, rssi] = nets[i]; yield [L("name ="), 0.02]; yield [L("rssi ="), 0.02];
          S.disp = [["t", name, 0, 0], ["t", String(rssi), 0, 16], ["r", 0, 32, barW(rssi), 12]]; yield [L("oled.show"), 0.03];
          S.shown = name;
          if (S.pressed) {
            i = (i + 1) % nets.length; yield [L("i = (i"), 0.02];
            while (S.pressed) yield [L("time.sleep(0.05)"), 0.05];
          }
          yield [L("time.sleep(0.1)"), 0.1];
        }
      },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "next", text: "לחצו על הלחצן: עוברים לרשת הבאה" }, { id: "Printer-2", text: "המשיכו ללחוץ, עד הרשת עם האות הכי חלש" }]
    },
    "hotcold": {
      show: ["screen", "buzzer", "dist"],
      code: () => SETUP + `buzzer = PWM(Pin(23))\nbuzzer.freq(1000)\nbuzzer.duty_u16(0)\n\nNAME = "Classroom"     # כתבו כאן את שם הרשת שלכם\nwhile True:\n    rssi = -100\n    for net in wlan.scan():\n        if net[0].decode() == NAME:\n            rssi = net[3]\n    oled.fill(0)\n    oled.text(NAME, 0, 0)\n    oled.text(str(rssi), 0, 16)\n    oled.fill_rect(0, 32, (rssi + 100) * 2, 12, 1)\n    oled.show()\n    beeps = (rssi + 90) // 10\n    for b in range(beeps):\n        buzzer.duty_u16(32768)\n        time.sleep(0.05)\n        buzzer.duty_u16(0)\n        time.sleep(0.1)`.replace("from machine import Pin, SoftI2C", "from machine import Pin, SoftI2C, PWM"),
      *run(S, v, P) {
        const L = s => line(P, v, s);
        yield [L("i2c ="), STEP]; yield [L("oled ="), 0.2]; S.disp = []; yield [L("wlan ="), STEP]; yield [L("wlan.active"), 0.3];
        yield [L("buzzer = PWM"), STEP]; yield [L("buzzer.freq"), STEP]; yield [L("NAME ="), STEP];
        for (;;) {
          yield [L("rssi = -100"), 0.02];
          const r = rssiAt(S.dist); yield [L("for net in wlan"), 1.5];
          S.disp = [["t", "Classroom", 0, 0], ["t", String(r), 0, 16], ["r", 0, 32, barW(r), 12]]; yield [L("oled.show"), 0.05];
          S.lastR = r;
          const n = Math.max(0, Math.floor((r + 90) / 10)); yield [L("beeps ="), 0.02];
          const B = L("for b in range");
          for (let b = 0; b < n; b++) { yield [B, 0.02]; S.beep = true; yield [B + 1, 0.05]; yield [B + 2, 0.05]; S.beep = false; yield [B + 3, 0.02]; yield [B + 4, 0.1]; }
          S.beeps = n;
        }
      },
      tasks: [{ id: "run", text: "לחצו ▶ כדי להריץ" }, { id: "near", text: "קרבו את הכרטיס לנתב (במחוון), עד 5 צפצופים" }, { id: "far", text: "הרחיקו אותו, עד שאין צפצוף בכלל" }]
    }
  };

  function screenSvg(items) {
    return `<svg viewBox="0 0 150 86" aria-hidden="true" direction="ltr">
      <rect x="1" y="1" width="148" height="84" rx="6" fill="#0f172a"/>
      <rect x="11" y="9" width="128" height="64" fill="#000" stroke="#334155"/>
      <g transform="translate(11 9)">${(items || []).map(it => it[0] === "t"
        ? `<text x="${it[2]}" y="${it[3] + 8}" class="oled-t">${esc(it[1].slice(0, 16))}</text>`
        : `<rect x="${it[1]}" y="${it[2]}" width="${Math.min(128, it[3])}" height="${it[4]}" fill="#bae6fd"/>`).join("")}</g></svg>`;
  }
  function buzzerSvg(on) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true">
      ${on ? `<g class="beep-wave" fill="none" stroke="#0ea5e9" stroke-width="4" stroke-linecap="round"><path d="M60 22 q10 18 0 36"/><path d="M68 14 q16 26 0 52"/><path d="M20 22 q-10 18 0 36"/><path d="M12 14 q-16 26 0 52"/></g>` : ""}
      <circle cx="40" cy="40" r="22" fill="#111827"/><circle cx="40" cy="40" r="5" fill="#374151"/><text x="40" y="26" class="bz-plus">+</text></svg>`;
  }
  function buttonSvg(down) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true"><rect x="10" y="10" width="60" height="60" rx="8" fill="#374151" stroke="#111827" stroke-width="3"/>
      <circle cx="40" cy="40" r="${down ? 19 : 22}" fill="${down ? "#1f2937" : "#111827"}" stroke="${down ? "#0ea5e9" : "#6b7280"}" stroke-width="4"/></svg>`;
  }

  Widgets["wifi-sim"] = (container, cfg, done, alreadyDone) => {
    const P = PROGS[cfg.prog], v = {};
    const S = { disp: [], beep: false, pressed: false, dist: P.show.includes("dist") ? 5 : null };
    const tiles = [];
    if (P.show.includes("screen")) tiles.push(`<div class="sim-tile" data-t="screen"><div class="sim-pic"></div><span>המסך</span></div>`);
    if (P.show.includes("buzzer")) tiles.push(`<div class="sim-tile" data-t="buzzer"><div class="sim-pic"></div><span>הזמזם <b class="hole">23</b></span></div>`);
    if (P.show.includes("button")) tiles.push(`<div class="sim-tile" data-t="button"><button type="button" class="sim-pic sim-btn" aria-label="הלחצן"></button><span>הלחצן <b class="hole">4</b></span></div>`);
    const isShell = !!P.cmds;
    container.innerHTML = `<div class="sim">
      <div class="sim-stage"><div class="sim-tiles">${tiles.join("")}</div>
        ${S.dist != null ? `<label class="sim-slider wf-dist-slider"><span>המרחק מהנתב: <b class="hole wf-d">5</b> מטרים</span><input type="range" min="1" max="30" step="1" value="5"></label>` : ""}</div>
      <div class="sim-side">
        ${isShell ? `<div class="sim-shell-title">Shell</div>` : `<div class="sim-bar">
          <button type="button" class="btn small sim-run">▶ הרצה</button>
          <button type="button" class="btn ghost small sim-stop" disabled>■ STOP</button>
          <button type="button" class="btn ghost small sim-copy">📋 העתקה</button></div>`}
        <pre class="sim-code${isShell ? " wf-shell" : ""}" dir="ltr"></pre>
        ${isShell ? `<div class="sim-cmds">${Object.keys(P.cmds).map(c => `<button type="button" class="btn ghost small sim-cmd" dir="ltr" data-c="${esc(c)}"><code>${esc(c)}</code></button>`).join("")}</div>` : ""}
      </div></div>`;
    const codeEl = container.querySelector(".sim-code");
    const update = missionList(container.querySelector(".sim-stage"), cfg.tasks || P.tasks, done, alreadyDone);
    const tick = id => update(t => t.id === id);

    function paint() {
      const pic = t => container.querySelector(`.sim-tile[data-t="${t}"] .sim-pic`);
      if (pic("screen")) pic("screen").innerHTML = screenSvg(S.disp);
      if (pic("buzzer")) pic("buzzer").innerHTML = buzzerSvg(S.beep);
      if (pic("button")) { pic("button").innerHTML = buttonSvg(S.pressed); pic("button").setAttribute("aria-pressed", S.pressed); }
    }
    // cfg.fold: שורות ההכנה (עד השורה הריקה הראשונה אחרי ה-import) מקופלות לשורה אחת שאפשר לפתוח
    let open = false;
    function drawCode() {
      if (isShell) return;
      const ls = P.code(v).split("\n");
      const end = cfg.fold ? ls.findIndex((l, i) => i > 5 && l === "") : 0;
      const ln = (l, i) => `<span class="ln" data-i="${i}">${esc(l) || " "}</span>`;
      codeEl.innerHTML = end > 0
        ? `<button type="button" class="wf-fold" aria-expanded="${open}">${open ? "▾" : "▸"} # ההכנה: המסך וה-WiFi (${end} שורות, כמו בעמוד הקודם)</button><span class="wf-fold-body"${open ? "" : " hidden"}>${ls.slice(0, end).map(ln).join("")}</span>${ls.slice(end).map((l, i) => ln(l, i + end)).join("")}`
        : ls.map(ln).join("");
      const f = codeEl.querySelector(".wf-fold");
      if (f) f.addEventListener("click", () => { open = !open; const on = codeEl.querySelector(".ln.on"); drawCode(); if (on) mark(+on.dataset.i); });
    }
    let shellLog = [];
    function drawShell() { if (isShell) { codeEl.textContent = [P.prefix, ...shellLog].join("\n"); codeEl.scrollTop = codeEl.scrollHeight; } }
    function mark(i) {
      codeEl.querySelectorAll(".ln.on").forEach(x => x.classList.remove("on"));
      if (i != null && i >= 0) { const el = codeEl.querySelector(`.ln[data-i="${i}"]`); if (el) el.classList.add("on"); }
    }

    let gen = null, timer = null;
    function stop() {
      clearTimeout(timer); gen = null; mark(null); S.beep = false; paint();
      const run = container.querySelector(".sim-run"), st = container.querySelector(".sim-stop");
      if (run) run.disabled = false;
      if (st) st.disabled = true;
    }
    function step() {
      if (!container.isConnected) return stop();
      const r = gen.next();
      if (r.done) { tick("end"); return stop(); }
      const [ln, w] = r.value;
      mark(ln); paint();
      if (S.shown) { if (S.shown !== "Classroom") tick("next"); tick(S.shown); }
      if (S.beeps != null) { if (S.beeps >= 5) tick("near"); if (S.beeps === 0 && S.lastR != null) tick("far"); }
      timer = setTimeout(step, w * 1000);
    }
    if (!isShell) {
      container.querySelector(".sim-run").addEventListener("click", () => {
        stop(); S.disp = []; S.shown = null; S.beeps = null;
        gen = P.run(S, v, P);
        container.querySelector(".sim-run").disabled = true;
        container.querySelector(".sim-stop").disabled = false;
        tick("run"); step();
      });
      container.querySelector(".sim-stop").addEventListener("click", stop);
      container.querySelector(".sim-copy").addEventListener("click", e => {
        navigator.clipboard.writeText(P.code(v)).then(() => { e.target.textContent = "✓ הועתק"; setTimeout(() => { e.target.textContent = "📋 העתקה"; }, 1500); }).catch(() => {});
      });
    }
    container.querySelectorAll(".sim-cmd").forEach(b => b.addEventListener("click", () => {
      const c = b.dataset.c;
      shellLog.push(">>> " + c, P.cmds[c](S));
      shellLog = shellLog.slice(-4);
      drawShell(); tick(c);
    }));
    const dist = container.querySelector(".wf-dist-slider input");
    if (dist) dist.addEventListener("input", () => { S.dist = +dist.value; container.querySelector(".wf-d").textContent = dist.value; });

    const btn = container.querySelector(".sim-btn");
    if (btn) {
      const down = e => { e.preventDefault(); if (!S.pressed) { S.pressed = true; paint(); } };
      const up = () => { if (S.pressed) { S.pressed = false; paint(); } };
      btn.addEventListener("pointerdown", down);
      ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, up));
      btn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); });
      btn.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") up(); });
    }
    drawCode(); drawShell(); paint();
  };
})();
