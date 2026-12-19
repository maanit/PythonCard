// ===== רכיבים ליישום "מפת הפינים של הכרטיס" =====
//   Widgets["pins"] — הכרטיס עם 38 הרגליים (במחשב לרוחב, בטלפון לאורך). לוחצים על רגל ורואים מה התפקיד שלה. config:
//       show   — קבוצות (ראו GROUPS) שצבועות; השאר מעומעמות. בלי show: כולן צבועות
//       tour   — [{ pins, html }]: סיור עם כפתור "הבא", לפני המשימות
//       tasks  — [{ text, ok: [רגליים], yes }]: לוחצים על אחת הרגליים המתאימות
//       place  — true: בכל משימה בוחרים רגל לרכיב חדש. לכל משימה גם: what (הרכיב; הרגל נתפסת), no(רגל) (למה לא מתאימה)
//       parts  — true: בלוח יש לחצן, זמזם ומסך; לחיצה על רכיב מדליקה את הרגליים שלו ומראה את החוטים
//       groups — true: כפתור לכל קבוצה, וכפתור הדפסה של כל המפה
//   PROGS.pinfix  — תוכנית לרכיב "prog" (../first-programs/prog.js): פעמון עם מספרי רגליים שגויים
// סדר הרגליים והחוטים זהה ל-../build/board.js. השאלה נכנסת ל-.px-q (into).
// דורש: ../esp32-inside/esp.js (EspKit), ../first-programs/prog.js (ProgKit)

(function () {
  const { taskLine } = EspKit;
  // משמאל לימין, כשחיבור ה-USB משמאל
  const BOTTOM = ["CLK", "SD0", "SD1", "G15", "G2", "G0", "G4", "G16", "G17", "G5", "G18", "G19", "GND", "G21", "RX", "TX", "G22", "G23", "GND"];
  const TOP = ["V5", "CMD", "SD3", "SD2", "G13", "GND", "G12", "G14", "G27", "G26", "G25", "G33", "G32", "G35", "G34", "VN", "VP", "EN", "3V3"];
  const FREE = ["G13", "G14", "G16", "G17", "G18", "G19", "G25", "G26", "G27", "G32", "G33"];

  const GROUPS = {
    power: { name: "חשמל ואיפוס", pins: ["3V3", "V5", "GND", "EN"], text: "נותנות חשמל, מחזירות אותו או מאפסות את הכרטיס. התוכנית לא שולטת בהן." },
    ours:  { name: "בשימוש אצלנו", pins: ["G4", "G21", "G22", "G23"], text: "הלחצן (4), המסך (21 ו-22) והזמזם (23)." },
    free:  { name: "פנויות לכל רכיב", pins: FREE, text: "מתאימות לקלט ולפלט. כאן מחברים רכיב חדש." },
    input: { name: "לקריאה בלבד", pins: ["G34", "G35", "VN", "VP"], text: "מתאימות לחיישן, ולא לרכיב שמפעילים." },
    boot:  { name: "משפיעות על ההדלקה", pins: ["G0", "G2", "G5", "G12", "G15"], text: "משתמשים בהן רק כשאין רגל אחרת." },
    avoid: { name: "לא מחברים", pins: ["CLK", "SD0", "SD1", "SD2", "SD3", "CMD", "RX", "TX"], text: "שייכות לזיכרון הפלאש ולתקשורת עם המחשב." }
  };
  const catOf = p => Object.keys(GROUPS).find(g => GROUPS[g].pins.includes(p));
  const NUM = { VP: 36, VN: 39 };
  const num = p => NUM[p] || (/^G\d/.test(p) ? +p.slice(1) : null);
  const read = "רק קוראת. מתאימה לחיישן.";
  const fl = "מחוברת לזיכרון הפלאש שבתוך המודול. לא מחברים אליה כלום.";
  const INFO = {
    "3V3": "נותנת 3.3 וולט. מכאן המסך מקבל חשמל.", "V5": "נותנת 5 וולט מכבל ה-USB. לא מחברים אותה לרגל של התוכנית.",
    "GND": "אדמה (Ground): לכאן החשמל חוזר מכל רכיב.", "EN": "הפעלה (Enable). כשמחברים אותה לאדמה הכרטיס מתאפס, כמו בלחיצה על הכפתור EN.",
    "G4": "תפוסה: הלחצן.", "G21": "תפוסה: הנתונים של המסך (SDA).", "G22": "תפוסה: הקצב של המסך (SCL).", "G23": "תפוסה: הזמזם.",
    "G34": read, "G35": read, "VP": read, "VN": read,
    "G0": "מחוברת לכפתור BOOT. אם היא מחוברת לאדמה בזמן ההדלקה, הכרטיס מחכה להתקנה ולא מריץ את התוכנית.",
    "G2": "נבדקת כשמתקינים קושחה. רכיב שמחובר אליה עלול להפריע להתקנה.",
    "G5": "נבדקת בזמן ההדלקה. ברוב המקרים היא עובדת כרגיל.",
    "G12": "אם היא מקבלת חשמל בזמן ההדלקה, הכרטיס עלול לא לעלות.",
    "G15": "משפיעה על ההודעות שהכרטיס שולח בזמן ההדלקה.",
    "RX": "דרכה הכרטיס מקבל מידע מהמחשב. לא מחברים אליה כלום.", "TX": "דרכה הכרטיס שולח מידע למחשב. לא מחברים אליה כלום."
  };
  ["CLK", "SD0", "SD1", "SD2", "SD3", "CMD"].forEach(p => { INFO[p] = fl; });
  FREE.forEach(p => { INFO[p] = "פנויה. מתאימה לקלט ולפלט."; });
  const H = s => `<b class="hole" dir="ltr">${s}</b>`;
  const inCode = p => num(p) === null ? "" : ` · בקוד: <code dir="ltr">Pin(${num(p)})</code>`;
  const line = p => `${H(p)}${inCode(p)}<br>${INFO[p]}`;

  // החוטים של כל רכיב: [צבע, שם, הרגל של הרכיב, הרגל בכרטיס, מקום (כשיש כמה GND)]
  const PARTS = {
    button: { name: "🔘 הלחצן", rows: [["#2563eb", "כחול", "צד אחד", "G4"], ["#1f2937", "שחור", "הצד השני", "GND", "B13"]] },
    buzzer: { name: "🔈 הזמזם", rows: [["#dc2626", "אדום", "פלוס", "G23"], ["#f8fafc", "לבן", "מינוס", "GND", "B19"]] },
    screen: { name: "🖥️ המסך", rows: [["#8b5a2b", "זכר-נקבה", "VCC", "3V3"], ["#f8fafc", "לבן", "GND", "GND", "B19"], ["#eab308", "צהוב", "SCL", "G22"], ["#16a34a", "ירוק", "SDA", "G21"]] }
  };

  function printMap() {
    const box = document.createElement("div");
    box.className = "px-print"; box.dir = "rtl";
    box.innerHTML = `<h1>מפת הפינים של הכרטיס</h1><table><tr><th>קבוצה</th><th>רגליים</th><th>מה חשוב לדעת</th></tr>${Object.values(GROUPS).map(g =>
      `<tr><td><b>${g.name}</b></td><td dir="ltr">${g.pins.map(p => p + (NUM[p] ? ` (${NUM[p]})` : "")).join(", ")}</td><td>${g.text}</td></tr>`).join("")}</table>
      <p>המספר שליד האות G הוא המספר שכותבים בקוד: ${H("G23")} הוא <code dir="ltr">Pin(23)</code>.</p>`;
    document.body.appendChild(box); document.body.classList.add("px-printing");
    const clean = () => { box.remove(); document.body.classList.remove("px-printing"); window.removeEventListener("afterprint", clean); };
    window.addEventListener("afterprint", clean);
    window.print();
  }

  Widgets["pins"] = (container, cfg, done, alreadyDone) => {
    const tour = alreadyDone ? [] : (cfg.tour || []), tasks = cfg.tasks;
    const pin = (p, i, row) => `<button type="button" class="px-pin c-${catOf(p)}" data-p="${p}" data-at="${row}${i + 1}" aria-label="רגל ${p}, ${GROUPS[catOf(p)].name}"><span>${p}</span><i></i></button>`;
    container.innerHTML = `<div class="pc-stage px" dir="ltr">
      <div class="px-row px-top">${TOP.map((p, i) => pin(p, i, "T")).join("")}</div>
      <div class="px-mid" aria-hidden="true"><div class="px-usb">USB</div><div class="px-btns"><span>EN</span><span>BOOT</span></div><div class="px-chip">ESP32</div><div class="px-ant"></div></div>
      <div class="px-row px-bot">${BOTTOM.map((p, i) => pin(p, i, "B")).join("")}</div>
      <div class="pc-panel" dir="rtl"><div class="pc-task"></div>
        ${cfg.parts ? `<div class="px-opts">${Object.entries(PARTS).map(([k, x]) => `<button type="button" class="btn ghost small" data-part="${k}">${x.name}</button>`).join("")}</div>` : ""}
        ${cfg.groups ? `<div class="px-opts">${Object.entries(GROUPS).map(([k, g]) => `<button type="button" class="btn ghost small" data-g="${k}"><i class="c-${k}"></i>${g.name}</button>`).join("")}<button type="button" class="btn ghost small px-pr">🖨️ הדפסה</button></div>` : ""}
        <div class="pc-info" aria-live="polite"></div>
        <button type="button" class="btn small px-next" hidden>הבא ←</button></div>
      <div class="px-q" dir="rtl"></div></div>`;
    const $ = s => container.querySelector(s), pins = [...container.querySelectorAll(".px-pin")];
    const info = $(".pc-info"), taskEl = $(".pc-task"), next = $(".px-next");
    const light = list => pins.forEach(b => b.classList.toggle("lit", list.some(x => x === b.dataset.p || x === b.dataset.at)));
    if (cfg.show) pins.forEach(b => b.classList.toggle("dim", !cfg.show.includes(catOf(b.dataset.p))));
    let cur = 0, update = null;
    const seen = new Set(), taken = {};

    const startTasks = () => {
      next.hidden = true;
      update = taskLine(taskEl, tasks, done, alreadyDone);
      cur = alreadyDone ? tasks.length : 0;
    };
    if (tour.length) {
      let i = 0;
      const show = () => {
        taskEl.innerHTML = `<span class="tl-dots">${tour.map((_, j) => `<i class="${j <= i ? "on" : ""}"></i>`).join("")}</span><span>סיור: ${i + 1} מתוך ${tour.length}</span>`;
        light(tour[i].pins); info.innerHTML = tour[i].html;
        next.hidden = false; next.textContent = i < tour.length - 1 ? "הבא ←" : "למשימות ←";
      };
      next.addEventListener("click", () => {
        if (++i < tour.length) { show(); return; }
        startTasks(); light([]);
        info.textContent = "עכשיו אתם. לחצו על הרגל המתאימה.";
      });
      show();
    } else {
      startTasks();
      info.innerHTML = cfg.intro || "לחצו על רגל כדי לראות מה התפקיד שלה.";
    }

    pins.forEach(b => b.addEventListener("click", () => {
      const p = b.dataset.p, t = update && cur < tasks.length ? tasks[cur] : null;
      light([b.dataset.at]);
      if (!t || !t.ok) { info.innerHTML = line(p); return; }
      if (taken[p]) { info.innerHTML = `${H(p)} כבר תפוסה: חיברתם אליה ${taken[p]}. בחרו רגל אחרת.`; return; }
      if (t.ok.includes(p)) {
        info.innerHTML = `✓ ${cfg.place ? `${H(p)}${inCode(p)}<br>${t.yes}` : line(p)}`;
        if (t.what) { taken[p] = t.what; b.classList.add("ok"); }
        cur++; update(x => x === t);
      } else info.innerHTML = cfg.place ? `לא מתאימה. ${t.no(p)}` : `זו רגל אחרת. ${line(p)}`;
    }));
    container.querySelectorAll("[data-part]").forEach(b => b.addEventListener("click", () => {
      const x = PARTS[b.dataset.part];
      container.querySelectorAll("[data-part]").forEach(y => y.classList.toggle("on", y === b));
      light(x.rows.map(r => r[4] || r[3]));
      info.innerHTML = `<div class="px-wires">${x.rows.map(r => `<div><i style="background:${r[0]}"></i><span>${r[1]}</span><span>${/^[A-Z]/.test(r[2]) ? H(r[2]) : r[2]}</span><span>← ${H(r[3])}</span></div>`).join("")}</div>`;
      seen.add(b.dataset.part); update(t => seen.has(t.k));
    }));
    container.querySelectorAll("[data-g]").forEach(b => b.addEventListener("click", () => {
      const g = b.dataset.g;
      container.querySelectorAll("[data-g]").forEach(y => y.classList.toggle("on", y === b));
      pins.forEach(x => x.classList.toggle("dim", catOf(x.dataset.p) !== g));
      light([]); info.innerHTML = `<b>${GROUPS[g].name}</b>: ${GROUPS[g].text}`;
      seen.add(g); if (seen.size === Object.keys(GROUPS).length) update(() => true);
    }));
    if (cfg.groups) $(".px-pr").addEventListener("click", printMap);
  };

  // פעמון דלת עם מספרי רגליים שגויים: אין הודעת שגיאה, ופשוט אין צליל
  ProgKit.PROGS.pinfix = {
    parts: ["btn", "buz"], sound: true,
    sets: [{ k: "z", label: "הרגל של הזמזם", opts: [["25", "25"], ["23", "23"]] }, { k: "b", label: "הרגל של הלחצן", opts: [["14", "14"], ["4", "4"]] }],
    code: p => `from machine import Pin, PWM
import time

buzzer = PWM(Pin(${p.z}), freq=880, duty_u16=0)
button = Pin(${p.b}, Pin.IN, Pin.PULL_UP)

while True:
    if button.value() == 0:
        buzzer.duty_u16(20000)
    else:
        buzzer.duty_u16(0)
    time.sleep(0.02)`,
    async run(a, p) {
      for (let was = null; ;) {
        const on = a.held() && p.b === "4";
        if (on !== was) { const s = on && p.z === "23"; a.buzz(s ? 880 : 0); if (s) a.hit("sound"); was = on; }
        a.at(on ? 9 : 11); await a.sleep(20);
      }
    }
  };
})();
