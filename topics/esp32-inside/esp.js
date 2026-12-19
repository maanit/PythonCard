// ===== רכיבים ליישום "מה יש בתוך ה-ESP32" (וגם ל"חומרה, קושחה ותוכנה", שטוען את הקובץ הזה) =====
//   Widgets["esp-tour"]    — הכרטיס כולו: לוחצים על חלק ורואים מה הוא. config: tasks [{ text, k }]
//   Widgets["esp-lid"]     — המודול: מרימים את מכסה המתכת ומוצאים את החלקים שמתחתיו. config: tasks
//   Widgets["cores"]       — אותן משימות על ליבה אחת ועל שתי ליבות
//   Widgets["clock"]       — קצב הפעימות: בכל פעימה המעבד מבצע עוד הוראה
//   Widgets["ram-zoom"]    — הזיכרון של מחשב נייד מול הזיכרון של ה-ESP32: מתקרבים עד שרואים אותו
//   Widgets["mem-power"]   — RAM ופלאש: מה נשאר כשמנתקים את החשמל
//   Widgets["pin-modes"]   — רגל קלט (לחצן ברגל 4) ורגל פלט (נורה ברגל 2)
//   Widgets["adc"]         — רגל שמודדת מתח: 0 עד 3.3 וולט הופכים למספר 0 עד 4095
//   Widgets["radio"]       — אנטנה: מרחק ומכסה מתכת מחלישים את האות
//   Widgets["usb-bridge"]  — פקודה מ-Thonny עוברת דרך שבב ה-USB אל ה-ESP32, והתשובה חוזרת
//   Widgets["deep-sleep"]  — שינה עמוקה: מה נשאר דלוק, ומה קורה כשמתעוררים
//   Widgets["match"]       — התאמה בין שתי רשימות. config: left, right, pairs [[i, j]], done (טקסט), tasksText
// עזרים משותפים: window.EspKit

(function () {
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(r => setTimeout(r, reduced() ? Math.min(ms, 60) : ms));
  const svgWrap = (vb, inner, label, cls = "") =>
    `<div class="pc-svg ${cls}" dir="ltr"><svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${inner}</svg></div>`;
  const stage = (svgHtml, panelHtml, cls = "") =>
    `<div class="pc-stage ${cls}">${svgHtml}<div class="pc-panel">${panelHtml}</div></div>`;

  // משימות בשורה אחת: המשימה הנוכחית ונקודות התקדמות. מחזירה update(check)
  function taskLine(box, tasks, done, alreadyDone) {
    let cur = alreadyDone ? tasks.length : 0;
    const paint = () => {
      const dots = tasks.map((_, i) => `<i class="${i < cur ? "on" : ""}"></i>`).join("");
      box.innerHTML = cur < tasks.length
        ? `<span class="tl-dots">${dots}</span><span>🎯 ${tasks[cur].text}</span>`
        : `<span class="tl-dots">${dots}</span><span class="tl-done">✓ השלמתם את כל המשימות</span>`;
    };
    paint();
    if (alreadyDone) done();
    return check => {
      let moved = false;
      while (cur < tasks.length && check(tasks[cur])) { cur++; moved = true; }
      if (!moved) return;
      paint();
      box.classList.remove("pop"); void box.offsetWidth; box.classList.add("pop");
      if (cur === tasks.length) done();
    };
  }
  // חלקים שלוחצים עליהם בשרטוט (גם במקלדת: Tab ו-Enter)
  const part = (k, inner, label) => `<g class="part" data-k="${k}" tabindex="0" role="button" aria-label="${label || k}">${inner}</g>`;
  function onPick(container, fn) {
    container.addEventListener("click", e => { const el = e.target.closest("[data-k]"); if (el) fn(el.dataset.k, el); });
    container.addEventListener("keydown", e => {
      const el = e.target.closest && e.target.closest("[data-k]");
      if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); fn(el.dataset.k, el); }
    });
  }
  // לוח צד עם משימות והסבר. מחזיר { info, update }
  function picker(container, svg, cfg, done, alreadyDone, parts, first, extraPanel = "") {
    container.innerHTML = stage(svg, `<div class="pc-task"></div>${extraPanel}<div class="pc-info" aria-live="polite">${first}</div>`);
    const info = container.querySelector(".pc-info");
    const update = cfg.tasks ? taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone) : (done(), null);
    if (!cfg.tasks) container.querySelector(".pc-task").remove();
    const show = k => {
      container.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
      const p = parts[k];
      if (p) info.innerHTML = `<b>${p.name}</b><br>${p.text}`;
      if (update) update(t => t.k === k);
    };
    return { info, update, show };
  }
  // ערבוב (לאפשרויות שהרכיב מייצר בעצמו)
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  window.EspKit = { reduced, wait, svgWrap, stage, taskLine, part, onPick, picker, shuffle };

  // ---------- 1. סיור בכרטיס ----------
  const TOUR = {
    module: { name: "המודול (Module): ESP32-WROOM-32", text: "זה המחשב עצמו. מתחת למכסה המתכת יש השבב ESP32 (המעבד והזיכרון), זיכרון פלאש וגביש. בקצה יש אנטנה. בעמוד הבא נציץ מתחת למכסה." },
    usb: { name: "שקע USB (USB Port)", text: "מכאן מגיעים לכרטיס החשמל (5 וולט) והתוכניות מהמחשב. במחשב אלה שני חיבורים נפרדים: חשמל ו-USB." },
    usbchip: { name: "שבב ה-USB (USB Chip)", text: "מתרגם בין ה-USB של המחשב לבין השבב ESP32, שלא מדבר USB." },
    reg: { name: "מוריד המתח (Voltage Regulator)", text: "מקבל 5 וולט מה-USB ומוציא 3.3 וולט, המתח שהשבב עובד בו. במחשב ספק הכוח עושה עבודה דומה." },
    en: { name: "לחצן EN / RST: איפוס (Reset)", text: "בחלק מהכרטיסים כתוב עליו EN, ובחלק RST. הוא מאתחל את הכרטיס, כמו ניתוק וחיבור של החשמל: התוכנית מתחילה לרוץ מההתחלה. מתי לוחצים עליו? למשל:<br>• התוכנית נתקעה ולא מגיבה.<br>• העליתם <code>main.py</code> חדש, ורוצים שירוץ מההתחלה.<br>• Thonny לא מצליח להתחבר לכרטיס." },
    boot: { name: "לחצן BOOT: מצב התקנה", text: "צריך אותו רק כשמתקינים מחדש את MicroPython על הכרטיס, ורק אם ההתקנה לא מצליחה לבד: מחזיקים את BOOT, לוחצים על EN / RST ומשחררים, ואז משחררים את BOOT. כך הכרטיס מוכן לקבל תוכנה חדשה. כשכותבים ומריצים תוכניות בפייתון, לא צריך אותו." },
    led: { name: "נורות קטנות (LED)", text: "האדומה נדלקת כשיש חשמל. בהרבה כרטיסים יש גם נורה כחולה שמחוברת לרגל 2, ותוכנית יכולה להדליק אותה." },
    pins: { name: "רגליים (Pins)", text: "38 רגליים, 19 בכל צד. דרכן מחברים לכרטיס רכיבים: לחצן, זמזם, מסך." }
  };
  function boardSvg() {
    const holes = y => Array.from({ length: 19 }, (_, i) => `<circle cx="${92 + i * 26.5}" cy="${y}" r="6" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>`).join("");
    return `
      <rect x="60" y="34" width="540" height="192" rx="10" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
      <path d="M260 130 H340 M300 100 H430 M300 160 H350 V180 M500 130 H590" stroke="#3b82f6" stroke-width="3" fill="none" opacity=".6"/>
      ${part("pins", `<rect x="76" y="40" width="508" height="26" fill="transparent"/><rect x="76" y="194" width="508" height="26" fill="transparent"/>${holes(53)}${holes(207)}`, "רגליים")}
      ${part("module", `<rect x="8" y="74" width="246" height="112" rx="4" fill="#0f172a"/>
        <path d="M18 168 V92 H34 V160 H50 V92 H66 V160" stroke="#94a3b8" stroke-width="5" fill="none"/>
        <rect x="80" y="80" width="168" height="100" rx="4" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
        <text x="164" y="126" class="lbl">ESP32</text><text x="164" y="148" class="lbl chip-t">WROOM-32</text>`, "המודול")}
      ${part("usbchip", `<rect x="438" y="102" width="52" height="52" rx="3" fill="#111827"/><circle cx="447" cy="111" r="3" fill="#475569"/>
        <path d="M444 102v-6M456 102v-6M468 102v-6M480 102v-6M444 154v6M456 154v6M468 154v6M480 154v6" stroke="#94a3b8" stroke-width="3"/>`, "שבב ה-USB")}
      ${part("reg", `<rect x="360" y="150" width="46" height="30" rx="2" fill="#111827"/><rect x="368" y="138" width="30" height="12" fill="#94a3b8"/>
        <path d="M368 180v8M383 180v8M398 180v8" stroke="#94a3b8" stroke-width="3"/>`, "מוריד המתח")}
      ${part("usb", `<rect x="590" y="108" width="44" height="44" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><rect x="600" y="122" width="26" height="16" rx="3" fill="#475569"/>`, "שקע USB")}
      ${part("en", `<rect x="526" y="74" width="40" height="34" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="2"/><circle cx="546" cy="91" r="9" fill="#334155"/><text x="546" y="127" class="lbl small light" text-anchor="middle">EN / RST</text>`, "לחצן EN / RST")}
      ${part("boot", `<rect x="526" y="152" width="40" height="34" rx="4" fill="#e2e8f0" stroke="#475569" stroke-width="2"/><circle cx="546" cy="169" r="9" fill="#334155"/><text x="508" y="175" class="lbl small light" text-anchor="end">BOOT</text>`, "לחצן BOOT")}
      ${part("led", `<rect x="416" y="72" width="18" height="11" rx="2" fill="#ef4444"/><rect x="416" y="182" width="18" height="11" rx="2" fill="#3b82f6"/>`, "נורות")}`;
  }
  // קודם סיור מודרך: כפתור "החלק הבא" עובר על כל החלקים לפי הסדר. רק אחרי שראו את כולם — משימות "מצאו את..."
  Widgets["esp-tour"] = (container, cfg, done, alreadyDone) => {
    const ORDER = ["module", "usb", "usbchip", "reg", "en", "boot", "led", "pins"];
    const tourTask = { text: "סיור: לחצו על \"החלק הבא\" עד שתראו את כל החלקים", k: "all" };
    const tc = Object.assign({}, cfg, { tasks: [tourTask, ...(cfg.tasks || [])] });
    const { show, info, update } = picker(container, svgWrap("0 26 640 208", boardSvg(), "כרטיס ESP32", "pick-svg tour-svg"), tc, done, alreadyDone, TOUR,
      "לחצו על \"החלק הבא\", ונעבור יחד על כל החלקים בכרטיס.",
      `<button type="button" class="btn small next-part">▶ החלק הבא</button>`);
    const btn = container.querySelector(".next-part"), seen = new Set();
    let at = -1;
    const visit = k => {
      seen.add(k); show(k);
      const all = seen.size === ORDER.length;
      btn.textContent = all ? "▶ שוב מההתחלה" : `▶ החלק הבא (${seen.size} מתוך ${ORDER.length})`;
      if (update) update(t => t.k === "all" ? all : t.k === k);
      if (all && seen.size === ORDER.length && !visit.told) { visit.told = true; info.insertAdjacentHTML("beforeend", "<br><br>✓ ראיתם את כל החלקים. עכשיו בואו נבדוק מה זכרתם."); }
    };
    btn.addEventListener("click", () => { at = (at + 1) % ORDER.length; visit(ORDER[at]); });
    onPick(container, k => { at = ORDER.indexOf(k); visit(k); });
  };

  // ---------- 2. מתחת למכסה ----------
  const LID = {
    lid: { name: "מכסה מתכת (Shield)", text: "מגן על הרכיבים מהפרעות של גלי רדיו. בכרטיס אמיתי הוא מולחם, ואין לפתוח אותו. לחצו על הכפתור כדי להרים אותו בשרטוט." },
    chip: { name: "השבב (Chip) ESP32", text: "בתוכו:<br>• מעבד (Processor) עם שתי ליבות.<br>• זיכרון עבודה: RAM, ראשי תיבות של Random Access Memory, זיכרון גישה אקראית. המעבד יכול לקרוא ולכתוב בכל מקום בו.<br>• ROM, ראשי תיבות של Read-Only Memory, זיכרון לקריאה בלבד. בו התוכנה שמפעילה את השבב כשהוא נדלק, ואי אפשר לשנות אותה.<br>• רדיו ל-WiFi ול-Bluetooth.<br>במחשב אלה חלקים נפרדים." },
    flash: { name: "זיכרון פלאש (Flash)", text: "בדרך כלל 4MB. שומר את MicroPython ואת הקבצים שלכם, גם כשאין חשמל. כמו הדיסק (SSD) במחשב." },
    xtal: { name: "גביש קוורץ (Crystal), 40MHz", text: "חתיכה קטנה של <b>קוורץ</b>, מינרל שנמצא גם בחול. כשמעבירים בה חשמל היא רוטטת 40 מיליון פעמים בשנייה, בקצב קבוע מאוד. לפיו השבב קובע את הקצב שבו הוא עובד, כמו מטרונום. גם במחשב יש גבישים." },
    antenna: { name: "אנטנה (Antenna)", text: "הקו המתפתל משדר וקולט גלי רדיו של WiFi ו-Bluetooth. היא בקצה, מחוץ למכסה, כי מתכת חוסמת גלי רדיו." }
  };
  Widgets["esp-lid"] = (container, cfg, done, alreadyDone) => {
    const caps = [[180, 70], [180, 210], [430, 210], [520, 70], [520, 210], [260, 214]].map(([x, y]) => `<rect x="${x}" y="${y}" width="16" height="9" rx="1" fill="#94a3b8"/>`).join("");
    const inner = `
      <rect x="10" y="40" width="580" height="200" rx="8" fill="#0f172a" stroke="#020617" stroke-width="2"/>
      ${part("antenna", `<rect x="16" y="46" width="130" height="188" fill="transparent"/><path d="M30 200 V70 H56 V190 H82 V70 H108 V190 H130" stroke="#94a3b8" stroke-width="7" fill="none"/>`, "אנטנה")}
      <path d="M262 140 H300 M410 140 H450 M330 200 V230 M380 200 V230" stroke="#3b82f6" stroke-width="3" opacity=".7"/>
      ${caps}
      ${part("flash", `<rect x="196" y="112" width="66" height="56" rx="3" fill="#1e293b" stroke="#64748b" stroke-width="2"/><text x="229" y="145" class="lbl chip-t light">FLASH</text>`, "זיכרון פלאש")}
      ${part("chip", `<rect x="300" y="84" width="110" height="112" rx="4" fill="#334155" stroke="#94a3b8" stroke-width="2"/><text x="355" y="146" class="lbl light">ESP32</text>`, "השבב ESP32")}
      ${part("xtal", `<rect x="450" y="122" width="62" height="36" rx="10" fill="#cbd5e1" stroke="#475569" stroke-width="2"/><text x="481" y="146" class="lbl chip-t">40MHz</text>`, "גביש")}
      <g class="lid part" data-k="lid" tabindex="0" role="button" aria-label="מכסה מתכת">
        <rect x="166" y="52" width="410" height="176" rx="6" fill="#d1d5db" stroke="#6b7280" stroke-width="3"/>
        <rect x="176" y="62" width="390" height="156" rx="4" fill="none" stroke="#9ca3af" stroke-width="2"/>
        <text x="371" y="132" class="lbl">ESP32-WROOM-32</text><text x="371" y="158" class="lbl small">WiFi + Bluetooth</text>
      </g>`;
    const { show, info, update } = picker(container, svgWrap("0 32 600 216", inner, "המודול של ה-ESP32", "pick-svg lid-svg"), cfg, done, alreadyDone, LID,
      "זה המודול, בהגדלה. לחצו על הכפתור כדי להרים את המכסה.",
      `<button type="button" class="btn small lid-btn">⬆ הרמת המכסה</button>`);
    const lid = container.querySelector(".lid"), btn = container.querySelector(".lid-btn");
    let open = false;
    btn.addEventListener("click", () => {
      open = !open;
      lid.classList.toggle("up", open);
      btn.textContent = open ? "⬇ החזרת המכסה" : "⬆ הרמת המכסה";
      info.innerHTML = open ? "מתחת למכסה יש כמה רכיבים. לחצו על כל אחד מהם." : "המכסה חזר למקום.";
      if (open && update) update(t => t.k === "open");
    });
    onPick(container, k => { if (k === "lid" && open) return; show(k); });
  };

  // ---------- 3. ליבות ----------
  const JOBS = [
    { n: "קריאת הלחצן", icon: "🔘", t: 2, c: "#0ea5e9" },
    { n: "ציור על המסך", icon: "🖥️", t: 3, c: "#6366f1" },
    { n: "שליחה ב-WiFi", icon: "📶", t: 3, c: "#14b8a6" },
    { n: "צפצוף", icon: "🔊", t: 2, c: "#8b5cf6" }
  ];
  Widgets["cores"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = `<div class="cores">
      <div class="cores-ctrl">
        <div class="seg" role="group" aria-label="מספר ליבות"><button type="button" class="btn ghost small on" data-n="1">ליבה אחת (1 Core)</button><button type="button" class="btn ghost small" data-n="2">שתי ליבות (2 Cores)</button></div>
        <button type="button" class="btn small go">▶ הפעלה</button>
        <div class="cores-time">זמן: <b>0</b></div>
      </div>
      <div class="cores-lanes"></div>
      <div class="cores-legend">${JOBS.map(j => `<span><i style="background:${j.c}"></i>${j.icon} ${j.n} (${j.t})</span>`).join("")}</div>
      <div class="pc-task"></div>
      <div class="pc-info" aria-live="polite">ארבע משימות (Tasks). המספר ליד כל משימה: כמה יחידות זמן היא לוקחת. בחרו כמה ליבות, ולחצו "הפעלה".</div></div>`;
    const tasks = [{ text: "הפעילו עם ליבה אחת", k: 1 }, { text: "עכשיו הפעילו עם שתי ליבות", k: 2 }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const lanes = container.querySelector(".cores-lanes"), time = container.querySelector(".cores-time b");
    const info = container.querySelector(".pc-info"), go = container.querySelector(".go");
    let n = 1, running = false;
    const plan = () => n === 1 ? [[0, 1, 2, 3]] : [[0, 3], [1, 2]];
    function draw() {
      lanes.innerHTML = plan().map((lane, li) => `<div class="lane"><span class="lane-name">ליבה ${li + 1} (Core ${li + 1})</span><div class="lane-track">${lane.map(j =>
        `<div class="job" style="flex:${JOBS[j].t}"><div class="job-fill" style="background:${JOBS[j].c}"></div><span>${JOBS[j].icon} ${JOBS[j].t}</span></div>`).join("")}</div></div>`).join("");
      time.textContent = 0;
    }
    draw();
    container.querySelectorAll(".seg button").forEach(b => b.addEventListener("click", () => {
      if (running) return;
      n = +b.dataset.n;
      container.querySelectorAll(".seg button").forEach(x => x.classList.toggle("on", x === b));
      draw();
    }));
    go.addEventListener("click", async () => {
      if (running) return;
      running = true; go.disabled = true; draw();
      const p = plan(), total = Math.max(...p.map(l => l.reduce((s, j) => s + JOBS[j].t, 0)));
      const fills = [...lanes.querySelectorAll(".lane")].map(l => [...l.querySelectorAll(".job-fill")]);
      const unit = reduced() ? 20 : 450, t0 = performance.now();
      await new Promise(res => (function frame() {
        const t = Math.min(total, (performance.now() - t0) / unit);
        p.forEach((lane, li) => { let s = 0; lane.forEach((j, k) => { fills[li][k].style.width = Math.max(0, Math.min(1, (t - s) / JOBS[j].t)) * 100 + "%"; s += JOBS[j].t; }); });
        time.textContent = Math.floor(t);
        t < total ? requestAnimationFrame(frame) : res();
      })());
      time.textContent = total;
      info.innerHTML = n === 1
        ? "ליבה אחת מבצעת את המשימות אחת אחרי השנייה: <b>10</b> יחידות זמן."
        : "שתי ליבות עובדות באותו זמן, וכל אחת לוקחת חצי מהמשימות: <b>5</b> יחידות זמן, פי 2 מהר יותר. זה עובד כי המשימות האלה לא מחכות זו לזו. ב-ESP32 יש שתי ליבות. במחשב נייד יש בדרך כלל 4 עד 16.";
      update(t => t.k === n);
      running = false; go.disabled = false;
    });
  };

  // ---------- 4. שעון ----------
  const PROGRAM = ["קרא את הלחצן", "אם לא לחוץ: קפוץ לשורה 1", "הוסף 1 למונה", "הדלק את הנורה", "חכה רגע", "כבה את הנורה"];
  Widgets["clock"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = stage(`<div class="clock-main">
        <div class="tick-box"><div class="tick-led"></div><div class="tick-n">פעימות (Ticks): <b class="ticks">0</b></div></div>
        <ol class="prog" dir="rtl">${PROGRAM.map(l => `<li>${l}</li>`).join("")}</ol>
      </div>`,
      `<div class="pc-task"></div>
       <button type="button" class="btn small go">▶ הפעלת השעון</button>
       <label class="clock-sp">מהירות: <input type="range" min="1" max="10" value="1" class="speed" aria-label="פעימות בשנייה"> <span><b class="sp">1</b> בשנייה</span></label>
       <div class="pc-info" aria-live="polite">בכל פעימה של השעון המעבד מבצע עוד הוראה אחת. הפעילו את השעון.</div>`, "clock");
    const tasks = [{ text: "הפעילו את השעון", k: "go" }, { text: "הגבירו את המהירות ל-10 פעימות בשנייה", k: "fast" }, { text: "חכו עד 40 פעימות", k: "40" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const led = container.querySelector(".tick-led"), ticksEl = container.querySelector(".ticks"), lines = [...container.querySelectorAll(".prog li")];
    const speed = container.querySelector(".speed"), sp = container.querySelector(".sp"), go = container.querySelector(".go"), info = container.querySelector(".pc-info");
    let timer = null, ticks = 0, pc = 0;
    function tick() {
      ticks++; ticksEl.textContent = ticks;
      lines.forEach((l, i) => l.classList.toggle("cur", i === pc));
      pc = (pc + 1) % PROGRAM.length;
      led.classList.remove("on"); void led.offsetWidth; led.classList.add("on");
      if (ticks >= 40) {
        update(t => t.k === "40");
        if (ticks === 40) info.innerHTML = "ככה, צעד אחרי צעד. ה-ESP32 עובד בקצב של עד <b>240 מיליון</b> פעימות בשנייה (240MHz). הגביש רוטט 40 מיליון פעמים בשנייה, ורכיב בשבב מכפיל את הקצב.";
      }
    }
    function restart() { clearInterval(timer); timer = setInterval(tick, 1000 / +speed.value); }
    go.addEventListener("click", () => {
      if (timer) { clearInterval(timer); timer = null; go.textContent = "▶ הפעלת השעון"; return; }
      restart(); go.textContent = "⏸ עצירה"; update(t => t.k === "go");
    });
    speed.addEventListener("input", () => {
      sp.textContent = speed.value;
      if (timer) restart();
      if (+speed.value === 10) update(t => t.k === "fast");
    });
    // כשעוזבים את העמוד — לעצור
    const stop = new MutationObserver(() => { if (!container.isConnected) { clearInterval(timer); stop.disconnect(); } });
    stop.observe(document.body, { childList: true, subtree: true });
  };

  // ---------- 5. RAM: הגדלה ----------
  Widgets["ram-zoom"] = (container, cfg, done, alreadyDone) => {
    const S = 300, cell = S / 127;          // 8GB ÷ 520KB ≈ 16,100 ≈ 127 × 127
    const views = [[0, 0, S], [0, 0, 30], [0, 0, cell * 2.4]];
    const caps = [
      "הריבוע הגדול: הזיכרון (RAM) של מחשב נייד רגיל, <b>8GB</b>. איפה הזיכרון של ה-ESP32? התקרבו לפינה.",
      "עוד קצת…",
      "הנה הוא: הריבוע הכחול הקטן, <b>520KB</b>. לחצו עליו."
    ];
    const inner = `<defs><pattern id="ramgrid" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse">
        <rect width="${cell}" height="${cell}" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="${cell * 0.06}"/></pattern></defs>
      <rect width="${S}" height="${S}" fill="url(#ramgrid)"/>
      <rect width="${S}" height="${S}" fill="none" stroke="#0369a1" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
      <g class="part esp-cell" data-k="esp" tabindex="0" role="button" aria-label="הזיכרון של ה-ESP32"><rect width="${cell}" height="${cell}" fill="#1d4ed8"/></g>`;
    container.innerHTML = stage(`<div class="pc-svg ram-svg" dir="ltr"><svg viewBox="0 0 ${S} ${S}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="זיכרון של מחשב נייד">${inner}</svg></div>`,
      `<div class="pc-task"></div>
       <div class="zoom-btns"><button type="button" class="btn small zin">🔍 התקרבו</button><button type="button" class="btn ghost small zout">התרחקו</button></div>
       <div class="pc-info" aria-live="polite">${caps[0]}</div>`);
    const tasks = [{ text: "התקרבו לפינה העליונה", k: 1 }, { text: "התקרבו עוד", k: 2 }, { text: "לחצו על הזיכרון של ה-ESP32", k: "esp" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const svg = container.querySelector("svg"), info = container.querySelector(".pc-info");
    let z = 0, cur = views[0].slice(), anim = 0;
    function to(nz) {
      z = Math.max(0, Math.min(views.length - 1, nz));
      const from = cur.slice(), goal = views[z], id = ++anim, t0 = performance.now(), ms = reduced() ? 1 : 700;
      (function frame() {
        if (id !== anim) return;
        const p = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - p, 3);
        const lw = Math.exp(Math.log(from[2]) + (Math.log(goal[2]) - Math.log(from[2])) * e);   // הגדלה אחידה
        cur = [0, 0, lw];
        svg.setAttribute("viewBox", `0 0 ${lw} ${lw}`);
        if (p < 1) requestAnimationFrame(frame);
      })();
      info.innerHTML = caps[z];
      update(t => t.k === z);
    }
    container.querySelector(".zin").addEventListener("click", () => to(z + 1));
    container.querySelector(".zout").addEventListener("click", () => to(z - 1));
    onPick(container, k => {
      if (k !== "esp") return;
      if (z < 2) { info.innerHTML = "מצאתם! עכשיו התקרבו עוד, כדי לראות אותו טוב."; return; }
      container.querySelector(".esp-cell").classList.add("sel");
      info.innerHTML = "זה כל ה-RAM של ה-ESP32: <b>520KB</b>. כמה כאלה נכנסים ב-8GB של המחשב הנייד? לתוכנית שמדליקה נורה וקוראת לחצן, גם 520KB מספיקים בהחלט.";
      update(t => t.k === "esp");
    });
  };

  // ---------- 6. RAM ופלאש: ניתוק חשמל ----------
  Widgets["mem-power"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = stage(`<div class="mem-boxes">
        <div class="mem-box ram"><div class="mem-title">RAM · זיכרון עבודה</div><div class="mem-body ram-body"></div></div>
        <div class="mem-box flash"><div class="mem-title">פלאש · אחסון</div><div class="mem-body">
          <div class="file">🐍 MicroPython</div><div class="file">📄 boot.py</div><div class="file">📄 main.py</div></div></div>
      </div>`,
      `<div class="pc-task"></div>
       <div class="mem-ctrl"><button type="button" class="power-btn" aria-pressed="false"><span>⏻</span> חיבור החשמל</button></div>
       <div class="pc-info" aria-live="polite">הכרטיס כבוי. הקבצים שמורים בפלאש. חברו את החשמל.</div>`, "mem");
    const tasks = [{ text: "חברו את החשמל, וחכו שהמונה יגיע ל-5", k: "run" }, { text: "נתקו את החשמל", k: "off" }, { text: "חברו שוב", k: "on2" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const ram = container.querySelector(".ram-body"), btn = container.querySelector(".power-btn"), info = container.querySelector(".pc-info"), wrap = container.querySelector(".pc-stage");
    let on = false, count = 0, timer = null, cycles = 0;
    wrap.classList.add("off");
    function boot() {
      count = 0; cycles++;
      ram.innerHTML = `<div class="var load">MicroPython רץ</div><div class="var load">main.py נטען</div><div class="var">count = <b class="cnt">0</b></div>`;
      timer = setInterval(() => {
        count++; ram.querySelector(".cnt").textContent = count;
        if (count === 5) update(t => t.k === "run");
      }, reduced() ? 150 : 700);
      info.innerHTML = cycles === 1
        ? "הכרטיס נדלק: MicroPython ו-main.py נטענים מהפלאש, והתוכנית סופרת במשתנה <code>count</code>, שנמצא ב-RAM."
        : "התוכנית רצה שוב <b>מההתחלה</b>: <code>count</code> התחיל מ-0, כי מה שהיה ב-RAM נמחק. הקבצים בפלאש נשארו. כך גם במחשב: מסמך שלא נשמר נעלם, ומה שבדיסק נשאר.";
    }
    btn.addEventListener("click", () => {
      on = !on;
      wrap.classList.toggle("off", !on);
      btn.setAttribute("aria-pressed", on);
      btn.innerHTML = `<span>⏻</span> ${on ? "ניתוק החשמל" : "חיבור החשמל"}`;
      clearInterval(timer);
      if (on) { boot(); if (cycles > 1) update(t => t.k === "on2"); }
      else {
        ram.innerHTML = `<div class="empty">ריק</div>`;
        info.innerHTML = `אין חשמל: ה-RAM התרוקן${count ? `, והמספר ${count} נמחק` : ""}. הקבצים בפלאש נשארו.`;
        update(t => t.k === "off");
      }
    });
    ram.innerHTML = `<div class="empty">ריק</div>`;
    const stop = new MutationObserver(() => { if (!container.isConnected) { clearInterval(timer); stop.disconnect(); } });
    stop.observe(document.body, { childList: true, subtree: true });
  };

  // ---------- 7. רגליים: קלט ופלט ----------
  Widgets["pin-modes"] = (container, cfg, done, alreadyDone) => {
    const inner = `
      <rect x="150" y="30" width="190" height="200" rx="10" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
      <rect x="185" y="70" width="120" height="110" rx="4" fill="#cbd5e1" stroke="#64748b" stroke-width="2" class="pm-chip"/>
      <text x="245" y="122" class="lbl">ESP32</text><text x="245" y="146" class="lbl chip-t">התוכנית</text>
      <!-- רגל 2: נורה -->
      <text x="128" y="78" class="lbl small" text-anchor="end">G2</text>
      <path d="M150 90 H70" class="pm-wire w2"/>
      <g class="pm-led"><circle cx="48" cy="90" r="20" fill="#bfdbfe" stroke="#1e3a8a" stroke-width="3" class="led-glass"/><path d="M40 112 v18 M56 112 v18" stroke="#64748b" stroke-width="3"/></g>
      <text x="48" y="150" class="lbl small">נורה</text>
      <!-- רגל 4: לחצן -->
      <text x="128" y="198" class="lbl small" text-anchor="end">G4</text>
      <path d="M150 180 H78" class="pm-wire w4"/>
      <g class="pm-btn" tabindex="0" role="button" aria-label="לחצן"><rect x="18" y="156" width="60" height="50" rx="6" fill="#1f2937"/><circle cx="48" cy="181" r="15" class="cap"/></g>
      <text x="48" y="226" class="lbl small">לחצן</text>`;
    const row = (pin, what) => `<div class="pm-row" data-pin="${pin}">
        <b dir="ltr">G${pin}</b> <span>${what}:</span>
        <div class="seg"><button type="button" class="btn ghost small" data-m="in">קלט</button><button type="button" class="btn ghost small" data-m="out">פלט</button></div>
        <div class="pm-extra"></div></div>`;
    container.innerHTML = stage(`<div class="pins-left">${svgWrap("0 20 360 220", inner, "ESP32 עם נורה ולחצן", "pins-svg")}<pre class="pm-code" dir="ltr"></pre></div>`,
      `<div class="pc-task"></div>${row(2, "נורה")}${row(4, "לחצן")}
       <div class="pc-info" aria-live="polite">התוכנית קובעת לכל רגל אם היא קלט או פלט. בחרו לכל רגל.</div>`);
    const tasks = [{ text: "הדליקו את הנורה", k: "led" }, { text: "קראו את הלחצן כשהוא לחוץ", k: "btn" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const mode = { 2: null, 4: null }; let val2 = 0, pressed = false;
    const info = container.querySelector(".pc-info"), code = container.querySelector(".pm-code"), svgBox = container.querySelector(".pins-svg");
    function paint() {
      const r2 = container.querySelector('[data-pin="2"] .pm-extra'), r4 = container.querySelector('[data-pin="4"] .pm-extra');
      container.querySelectorAll(".pm-row").forEach(r => r.querySelectorAll("[data-m]").forEach(b => b.classList.toggle("on", mode[r.dataset.pin] === b.dataset.m)));
      r2.innerHTML = mode[2] === "out" ? `<button type="button" class="btn small v2">${val2 ? "כבו (0)" : "הדליקו (1)"}</button>` : "";
      r4.innerHTML = mode[4] === "in" ? `<span class="reading">קוראים: <b>${pressed ? 0 : 1}</b></span>` : "";
      const lit = mode[2] === "out" && val2;
      svgBox.classList.toggle("lit", !!lit);
      const c = [];
      if (mode[2]) c.push(`led = Pin(2, Pin.${mode[2] === "out" ? "OUT" : "IN"})`);
      if (mode[2] === "out") c.push(`led.value(${val2})`);
      if (mode[4]) c.push(`btn = Pin(4, Pin.${mode[4] === "in" ? "IN, Pin.PULL_UP" : "OUT"})`);
      if (mode[4] === "in") c.push(`btn.value()   # ${pressed ? 0 : 1}`);
      code.textContent = c.join("\n"); code.hidden = !c.length;
      const b = container.querySelector(".v2");
      if (b) b.addEventListener("click", () => {
        val2 = val2 ? 0 : 1; paint();
        info.innerHTML = val2 ? "רגל פלט: התוכנית שולחת ממנה 3.3 וולט (1), והנורה נדלקת." : "התוכנית שולחת 0 וולט (0), והנורה כבויה.";
        if (val2) update(t => t.k === "led");
      });
    }
    container.querySelectorAll(".pm-row").forEach(r => r.addEventListener("click", e => {
      const b = e.target.closest("[data-m]"); if (!b) return;
      const pin = +r.dataset.pin; mode[pin] = b.dataset.m;
      if (pin === 2 && mode[2] === "in") { val2 = 0; info.innerHTML = "רגל קלט רק מקשיבה. היא לא שולחת חשמל, ולכן הנורה לא תידלק."; }
      if (pin === 2 && mode[2] === "out") info.innerHTML = "עכשיו רגל 2 היא פלט. לחצו \"הדליקו\".";
      if (pin === 4 && mode[4] === "out") info.innerHTML = "רגל פלט שולחת חשמל, אבל לא מקשיבה. כך אי אפשר לדעת אם הלחצן לחוץ.";
      if (pin === 4 && mode[4] === "in") info.innerHTML = "עכשיו רגל 4 מקשיבה. לחצו על הלחצן בשרטוט והחזיקו.";
      paint();
    }));
    const btn = container.querySelector(".pm-btn");
    const press = d => {
      pressed = d; btn.classList.toggle("down", d); paint();
      if (d && mode[4] === "in") {
        info.innerHTML = "הלחצן מחבר את רגל 4 לאדמה (0 וולט), ולכן כשהוא לחוץ קוראים <b>0</b>, וכשהוא לא לחוץ קוראים <b>1</b>.";
        update(t => t.k === "btn");
      }
    };
    btn.addEventListener("pointerdown", e => { e.preventDefault(); press(true); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, () => pressed && press(false)));
    btn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(true); } });
    btn.addEventListener("keyup", () => press(false));
    paint();
  };

  // ---------- 8. רגל שמודדת מתח ----------
  Widgets["adc"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = stage(`<div class="adc-row">
        <div class="adc-in"><div class="adc-lbl">המתח ברגל</div><div class="adc-v"><b class="v">0.0</b> וולט</div>
          <input type="range" min="0" max="33" value="0" class="adc-range" aria-label="המתח ברגל"></div>
        <div class="adc-arrow">←</div>
        <div class="adc-out"><div class="adc-lbl">המספר שהתוכנית קוראת</div><div class="adc-n" dir="ltr">0</div>
          <div class="adc-bar"><div class="adc-fill"></div></div></div>
      </div>`,
      `<div class="pc-task"></div>
       <div class="pc-info" aria-live="polite">רגל כזו מודדת כמה מתח יש בה, למשל מכפתור סיבוב. הזיזו את המתח.</div>`, "adc");
    const tasks = [{ text: "הביאו את המתח ל-3.3 וולט", k: "max" }, { text: "עכשיו לחצי: 1.6 או 1.7 וולט", k: "half" }, { text: "ובחזרה ל-0", k: "zero" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const r = container.querySelector(".adc-range"), v = container.querySelector(".v"), nEl = container.querySelector(".adc-n");
    const fill = container.querySelector(".adc-fill"), info = container.querySelector(".pc-info");
    r.addEventListener("input", () => {
      const volts = +r.value / 10, n = Math.round(volts / 3.3 * 4095);
      v.textContent = volts.toFixed(1); nEl.textContent = n; fill.style.width = n / 4095 * 100 + "%";
      if (n === 4095) { update(t => t.k === "max"); info.innerHTML = "3.3 וולט, המתח הכי גבוה שמותר לחבר לרגל, נותן את המספר הכי גדול: <b>4095</b>."; }
      if (volts >= 1.6 && volts <= 1.7) { update(t => t.k === "half"); info.innerHTML = `חצי מהמתח, בערך חצי מ-4095. בכרטיס אמיתי המדידה לא מדויקת לגמרי, והמספר יכול לזוז קצת.`; }
      if (n === 0) update(t => t.k === "zero");
    });
  };

  // ---------- 9. רדיו ----------
  Widgets["radio"] = (container, cfg, done, alreadyDone) => {
    const inner = `
      <g class="rd-waves">${[30, 55, 80, 105].map((r, i) => `<path d="M${70 + r * .7} ${110 - r * .7} A${r} ${r} 0 0 1 ${70 + r * .7} ${110 + r * .7}" class="wave w${i}"/>`).join("")}</g>
      <rect x="10" y="60" width="130" height="100" rx="6" fill="#0f172a"/>
      <path d="M20 145 V75 H36 V140 H52 V75 H68" stroke="#94a3b8" stroke-width="5" fill="none"/>
      <rect x="78" y="70" width="56" height="80" rx="3" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/>
      <text x="75" y="185" class="lbl small">ESP32</text>
      <g class="rd-cover"><rect x="12" y="56" width="64" height="108" rx="6" fill="#9ca3af" stroke="#4b5563" stroke-width="3"/><text x="44" y="114" class="lbl small">מתכת</text></g>
      <g class="rd-phone"><rect x="-22" y="70" width="44" height="80" rx="8" fill="#1e293b"/><rect x="-17" y="78" width="34" height="58" rx="3" fill="#38bdf8"/>
        <g class="bars">${[0, 1, 2, 3].map(i => `<rect x="${-12 + i * 7}" y="${126 - i * 8}" width="5" height="${8 + i * 8}" rx="1" class="bar b${i}"/>`).join("")}</g></g>`;
    container.innerHTML = stage(svgWrap("0 40 600 160", inner, "ESP32 וטלפון", "radio-svg"),
      `<div class="pc-task"></div>
       <label class="rd-dist">מרחק: <input type="range" min="0" max="4" value="0" aria-label="מרחק"></label>
       <button type="button" class="btn ghost small rd-cov">כיסוי האנטנה במתכת</button>
       <div class="pc-info" aria-live="polite">ה-ESP32 שולח לטלפון אות ב-Bluetooth. הקווים הכחולים: גלי הרדיו.</div>`);
    const tasks = [{ text: "הרחיקו את הטלפון עד הסוף", k: "far" }, { text: "החזירו אותו קרוב, וכסו את האנטנה במתכת", k: "cover" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const d = container.querySelector(".rd-dist input"), cov = container.querySelector(".rd-cov"), svg = container.querySelector(".radio-svg");
    const phone = container.querySelector(".rd-phone"), info = container.querySelector(".pc-info");
    let covered = false;
    function paint() {
      const dist = +d.value;
      phone.setAttribute("transform", `translate(${230 + dist * 85} 0)`);
      let s = 4 - dist; if (covered) s = Math.max(0, s - 3);
      container.querySelectorAll(".bar").forEach((b, i) => b.classList.toggle("on", i < s));
      container.querySelectorAll(".wave").forEach((w, i) => w.classList.toggle("on", !covered || i === 0));
      svg.classList.toggle("covered", covered);
      cov.textContent = covered ? "הסרת המתכת" : "כיסוי האנטנה במתכת";
      return s;
    }
    paint();
    d.addEventListener("input", () => {
      const s = paint();
      info.innerHTML = s === 0 ? "רחוק מדי: האות לא מגיע. גלי רדיו נחלשים ככל שמתרחקים, ובבית קירות מחלישים אותם עוד." : `האות: ${s} מתוך 4 פסים.`;
      if (+d.value === 4) update(t => t.k === "far");
    });
    cov.addEventListener("click", () => {
      covered = !covered; const s = paint();
      info.innerHTML = covered ? `מתכת חוסמת גלי רדיו: האות נחלש מאוד${+d.value === 0 ? "" : ", ומרחוק לא נשאר כלום"}. לכן האנטנה בקצה הכרטיס, מחוץ למכסה המתכת.` : `האות: ${s} מתוך 4 פסים.`;
      if (covered && +d.value === 0) update(t => t.k === "cover");
    });
  };

  // ---------- 10. שבב ה-USB ----------
  const CMDS = [{ c: 'print("Hello")', r: "Hello" }, { c: "2 + 3", r: "5" }, { c: "10 * 4", r: "40" }];
  Widgets["usb-bridge"] = (container, cfg, done, alreadyDone) => {
    const inner = `
      <rect x="8" y="40" width="150" height="104" rx="6" fill="#334155"/><rect x="16" y="48" width="134" height="88" rx="3" fill="#f8fafc"/>
      <text x="22" y="66" class="ub-t">Thonny · Shell</text><text x="22" y="92" class="ub-t cmd"></text><text x="22" y="116" class="ub-t res"></text>
      <path d="M0 152 H166 L156 164 H10 Z" fill="#64748b"/><text x="83" y="186" class="lbl small">מחשב</text>
      <path d="M166 92 H262" class="ub-wire"/><text x="214" y="80" class="lbl small">USB</text>
      <g class="ub-usbchip"><rect x="262" y="66" width="70" height="52" rx="4" fill="#111827"/><text x="297" y="97" class="lbl chip-t light">CP2102</text></g>
      <text x="297" y="140" class="lbl small">שבב USB</text>
      <path d="M332 80 H440" class="ub-wire thin"/><path d="M332 104 H440" class="ub-wire thin"/>
      <text x="386" y="72" class="lbl small">TX</text><text x="386" y="124" class="lbl small">RX</text>
      <g class="ub-esp"><rect x="440" y="50" width="110" height="84" rx="4" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><text x="495" y="88" class="lbl">ESP32</text>
        <text x="495" y="110" class="lbl chip-t">MicroPython</text></g>
      <g class="ub-dots"></g>`;
    container.innerHTML = stage(svgWrap("0 30 560 170", inner, "מחשב, שבב USB ו-ESP32", "ub-svg"),
      `<div class="pc-task"></div>
       <div class="ub-cmds">${CMDS.map((x, i) => `<button type="button" class="btn ghost small" data-i="${i}" dir="ltr">${x.c}</button>`).join("")}</div>
       <div class="pc-info" aria-live="polite">בחרו פקודה לשלוח לכרטיס.</div>`);
    const tasks = [{ text: "שלחו פקודה", k: 1 }, { text: "שלחו עוד פקודה", k: 2 }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const dots = container.querySelector(".ub-dots"), info = container.querySelector(".pc-info");
    const cmdT = container.querySelector(".cmd"), resT = container.querySelector(".res"), btns = [...container.querySelectorAll(".ub-cmds button")];
    let sent = 0, busy = false;
    function move(x0, x1, y, color, shape, ms) {
      return new Promise(res => {
        dots.innerHTML = [0, 1, 2, 3].map(() => shape === "sq" ? `<rect width="12" height="12" rx="2" fill="${color}"/>` : `<circle r="6" fill="${color}"/>`).join("");
        const cs = [...dots.children], t0 = performance.now(), total = reduced() ? 1 : ms;
        (function frame() {
          const p = Math.min(1, (performance.now() - t0) / total);
          cs.forEach((c, i) => { const x = x0 + (x1 - x0) * Math.max(0, Math.min(1, p * 1.3 - i * .1)); shape === "sq" ? (c.setAttribute("x", x - 6), c.setAttribute("y", y - 6)) : (c.setAttribute("cx", x), c.setAttribute("cy", y)); });
          p < 1 ? requestAnimationFrame(frame) : (dots.innerHTML = "", res());
        })();
      });
    }
    btns.forEach(b => b.addEventListener("click", async () => {
      if (busy) return; busy = true; btns.forEach(x => x.disabled = true);
      const x = CMDS[+b.dataset.i];
      cmdT.textContent = ">>> " + x.c; resT.textContent = "";
      info.innerHTML = "1. Thonny שולח את הפקודה בכבל ה-USB, בשפה של USB.";
      await move(166, 262, 92, "#6366f1", "sq", 900);
      info.innerHTML = "2. שבב ה-USB מתרגם אותה לשפה פשוטה יותר (UART<sup class='fn'>1</sup>), ושולח אותה ל-ESP32 בחוט TX, ביט אחרי ביט.";
      await move(332, 440, 80, "#0ea5e9", "c", 900);
      container.querySelector(".ub-esp").classList.add("busy");
      info.innerHTML = "3. MicroPython מריץ את הפקודה.";
      await wait(600);
      container.querySelector(".ub-esp").classList.remove("busy");
      info.innerHTML = "4. התשובה חוזרת בחוט RX, ושבב ה-USB מתרגם אותה בחזרה ל-USB.";
      await move(440, 332, 104, "#0ea5e9", "c", 900);
      await move(262, 166, 92, "#6366f1", "sq", 800);
      resT.textContent = x.r;
      sent++;
      info.innerHTML = "התשובה הגיעה ל-Thonny. כל מה שעובר בין Thonny לכרטיס עובר כך, גם התוכניות שאתם שומרים בכרטיס.";
      update(t => sent >= t.k);
      busy = false; btns.forEach(x => x.disabled = false);
    }));
  };

  // ---------- 11. שינה עמוקה ----------
  const SLEEP_PARTS = [
    { k: "cores", n: "שתי הליבות", awake: false },
    { k: "ram", n: "RAM", awake: false },
    { k: "radio", n: "WiFi ו-Bluetooth", awake: false },
    { k: "rtc", n: "שעון השינה (RTC)", awake: true },
    { k: "rtcmem", n: "זיכרון RTC קטן", awake: true },
    { k: "ulp", n: "מעבד שינה זעיר (ULP)", awake: true }
  ];
  Widgets["deep-sleep"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = `<div class="sleep">
      <div class="sleep-chip">${SLEEP_PARTS.map(p => `<div class="sp-part ${p.awake ? "keep" : ""}" data-p="${p.k}">${p.n}</div>`).join("")}</div>
      <div class="sleep-side">
        <div class="seg"><button type="button" class="btn small s-sleep">😴 שינה עמוקה</button><button type="button" class="btn ghost small s-wake" disabled>⏰ התעוררות</button></div>
        <div class="sleep-prog">התוכנית: <b class="sp-line">שורה 1</b></div>
        <div class="pc-task"></div>
        <div class="pc-info" aria-live="polite">הכרטיס עובד: כל החלקים דלוקים. שלחו אותו לשינה עמוקה.</div>
      </div></div>`;
    const tasks = [{ text: "שלחו את הכרטיס לשינה עמוקה", k: "sleep" }, { text: "העירו אותו", k: "wake" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const chip = container.querySelector(".sleep-chip"), sl = container.querySelector(".s-sleep"), wk = container.querySelector(".s-wake");
    const line = container.querySelector(".sp-line"), info = container.querySelector(".pc-info");
    let n = 1;
    const tick = setInterval(() => { if (!chip.classList.contains("asleep")) { n = n % 12 + 1; line.textContent = "שורה " + n; } }, 600);
    sl.addEventListener("click", () => {
      chip.classList.add("asleep"); sl.disabled = true; wk.disabled = false;
      line.textContent = "—";
      info.innerHTML = "בשינה עמוקה כמעט כל השבב כבוי, גם ה-RAM. נשארים דלוקים רק שעון שמעיר את הכרטיס, זיכרון קטן ומעבד זעיר. כך הכרטיס צורך מעט מאוד חשמל.";
      update(t => t.k === "sleep");
    });
    wk.addEventListener("click", () => {
      chip.classList.remove("asleep"); sl.disabled = false; wk.disabled = true;
      n = 1; line.textContent = "שורה 1";
      info.innerHTML = "השעון העיר את הכרטיס. ה-RAM היה כבוי, ולכן התוכנית מתחילה <b>מההתחלה</b>. במחשב, במצב שינה (Sleep) ה-RAM נשאר דלוק, ולכן כשמעירים אותו כל החלונות עדיין פתוחים.";
      update(t => t.k === "wake");
    });
    const stop = new MutationObserver(() => { if (!container.isConnected) { clearInterval(tick); stop.disconnect(); } });
    stop.observe(document.body, { childList: true, subtree: true });
  };

  // ---------- 12. התאמה בין שתי רשימות ----------
  // config: title [שמאל, ימין], left [...], right [...] (בסדר של הזוגות; הימנית מעורבבת), notes [...] (מה שמופיע כשזוג מותאם)
  Widgets["match"] = (container, cfg, done, alreadyDone) => {
    const n = cfg.left.length, order = shuffle([...Array(n).keys()]);
    container.innerHTML = `<div class="match">
      <div class="match-cols" style="--rows:${n + 1}">
        <div class="mcol"><div class="mcol-title">${cfg.title[0]}</div>${cfg.left.map((x, i) => `<button type="button" class="mitem" data-s="L" data-i="${i}">${x}</button>`).join("")}</div>
        <div class="mcol"><div class="mcol-title">${cfg.title[1]}</div>${order.map(i => `<button type="button" class="mitem" data-s="R" data-i="${i}">${cfg.right[i]}</button>`).join("")}</div>
      </div>
      <div class="pc-info" aria-live="polite">לחצו על פריט בצד אחד, ואחר כך על הפריט שמתאים לו בצד השני.</div></div>`;
    const info = container.querySelector(".pc-info");
    let pick = null, matched = 0;
    const items = [...container.querySelectorAll(".mitem")];
    const sortRight = () => { const col = container.querySelectorAll(".mcol")[1]; [...col.querySelectorAll(".mitem")].sort((a, b) => a.dataset.i - b.dataset.i).forEach(x => col.appendChild(x)); };
    const mark = i => { items.filter(b => +b.dataset.i === i).forEach(b => { b.classList.add("ok"); b.disabled = true; b.style.setProperty("--k", i); b.dataset.n = i + 1; }); };
    if (alreadyDone) { for (let i = 0; i < n; i++) mark(i); sortRight(); info.innerHTML = cfg.done || "✓"; done(); return; }
    items.forEach(b => b.addEventListener("click", () => {
      if (!pick || pick.dataset.s === b.dataset.s) {
        items.forEach(x => x.classList.toggle("sel", x === b)); pick = b; return;
      }
      if (pick.dataset.i === b.dataset.i) {
        const i = +b.dataset.i; mark(i); matched++;
        info.innerHTML = `✓ ${cfg.notes ? cfg.notes[i] : ""}`;
        if (matched === n) { info.innerHTML = cfg.done || "✓ התאמתם את כולם."; setTimeout(sortRight, 600); done(); }
      } else {
        [pick, b].forEach(x => { x.classList.remove("bad"); void x.offsetWidth; x.classList.add("bad"); });
        info.innerHTML = "לא מתאים. נסו שוב.";
      }
      items.forEach(x => x.classList.remove("sel")); pick = null;
    }));
  };
})();
