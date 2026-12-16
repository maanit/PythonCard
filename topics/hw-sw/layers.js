// ===== רכיבים ליישום "חומרה, קושחה ותוכנה" =====
// משתמש בעזרים מ-../esp32-inside/esp.js (window.EspKit), וברכיבים "sort" (מ-../computer/computer.js) ו-"match" (מ-esp.js)
//   Widgets["programs"]   — אותו כרטיס, שלוש תוכניות: הבהוב איטי, הבהוב מהיר, נורה עם לחצן
//   Widgets["cards-pick"] — כרטיסים עם סמל; לחיצה מסבירה. config: items [{ k, icon, name, text }], need, intro
//   Widgets["fw-update"]  — עדכון קושחה: מה קורה כשמנתקים באמצע, ואיך ה-ROM מציל את ה-ESP32
//   Widgets["layers"]     — השכבות במחשב: חומרה, קושחה, מערכת הפעלה, תוכנות; ובקשה ששומרת קובץ עוברת ביניהן
//   Widgets["timeslice"]  — מערכת ההפעלה מחליפה בין שלוש תוכניות על ליבה אחת
//   Widgets["pc-boot"]    — מה קורה כשמדליקים מחשב (UEFI), וגם בלי דיסק
//   Widgets["order"]      — מסדרים שלבים לפי הסדר. config: items (בסדר הנכון), done, side (טור להשוואה)
//   Widgets["driver"]     — מנהלי התקן: Windows מדבר עם מכשיר רק אם יש לו מנהל התקן בשבילו

(function () {
  const { reduced, wait, stage, taskLine, onPick, shuffle } = window.EspKit;
  const stopWhenGone = (container, fn) => {
    const ob = new MutationObserver(() => { if (!container.isConnected) { fn(); ob.disconnect(); } });
    ob.observe(document.body, { childList: true, subtree: true });
  };

  // ---------- אותה חומרה, תוכנה אחרת ----------
  const PROGS = [
    { k: "slow", name: "הבהוב איטי", code: `from machine import Pin
import time
led = Pin(2, Pin.OUT)
while True:
    led.value(1)
    time.sleep(1)
    led.value(0)
    time.sleep(1)` },
    { k: "fast", name: "הבהוב מהיר", code: `from machine import Pin
import time
led = Pin(2, Pin.OUT)
while True:
    led.value(1)
    time.sleep(0.2)
    led.value(0)
    time.sleep(0.2)` },
    { k: "btn", name: "נורה עם לחצן", code: `from machine import Pin
led = Pin(2, Pin.OUT)
btn = Pin(4, Pin.IN, Pin.PULL_UP)
while True:
    if btn.value() == 0:
        led.value(1)
    else:
        led.value(0)` }
  ];
  Widgets["programs"] = (container, cfg, done, alreadyDone) => {
    const card = `<div class="pc-svg prg-card" dir="ltr"><svg viewBox="0 0 260 200" role="img" aria-label="כרטיס ESP32 עם נורה ולחצן">
      <rect x="40" y="20" width="180" height="120" rx="10" fill="#1e3a8a" stroke="#0f172a" stroke-width="3"/>
      <rect x="80" y="44" width="100" height="72" rx="4" fill="#cbd5e1" stroke="#64748b" stroke-width="2"/><text x="130" y="86" class="lbl">ESP32</text>
      <circle cx="60" cy="44" r="12" class="prg-led"/><text x="60" y="76" class="lbl small light">G2</text>
      <g class="prg-btn" tabindex="0" role="button" aria-label="לחצן"><rect x="100" y="150" width="60" height="44" rx="6" fill="#1f2937"/><circle cx="130" cy="172" r="14" class="cap"/></g>
      <path d="M130 150 V140" stroke="#64748b" stroke-width="4"/></svg></div>`;
    container.innerHTML = stage(`<div class="prg-left">${card}<pre class="pm-code prg-code" dir="ltr"></pre></div>`,
      `<div class="pc-task"></div>
       <div class="prg-list">${PROGS.map(p => `<button type="button" class="btn ghost small" data-p="${p.k}">▶ ${p.name}</button>`).join("")}</div>
       <div class="pc-info" aria-live="polite">שלוש תוכניות, אותו כרטיס. העלו כל אחת מהן לכרטיס.</div>`, "prg");
    const tasks = PROGS.map(p => ({ text: `העלו את התוכנית "${p.name}"`, k: p.k }));
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const led = container.querySelector(".prg-led"), code = container.querySelector(".prg-code"), info = container.querySelector(".pc-info");
    const btn = container.querySelector(".prg-btn");
    let timer = null, mode = null, pressed = false, on = false;
    code.hidden = true;
    const set = v => { on = v; led.classList.toggle("on", v); };
    function run(k) {
      clearInterval(timer); set(false); mode = k;
      const p = PROGS.find(x => x.k === k);
      code.hidden = false; code.textContent = p.code;
      container.querySelectorAll("[data-p]").forEach(b => b.classList.toggle("on", b.dataset.p === k));
      if (k === "slow") timer = setInterval(() => set(!on), 1000);
      if (k === "fast") timer = setInterval(() => set(!on), 200);
      info.innerHTML = k === "btn" ? "עכשיו לחצו על הלחצן בשרטוט והחזיקו." : `התוכנית "${p.name}" רצה. הכרטיס לא השתנה, רק ההוראות.`;
      update(t => t.k === k);
    }
    container.querySelectorAll("[data-p]").forEach(b => b.addEventListener("click", () => run(b.dataset.p)));
    const press = d => { pressed = d; btn.classList.toggle("down", d); if (mode === "btn") set(d); };
    btn.addEventListener("pointerdown", e => { e.preventDefault(); press(true); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, () => pressed && press(false)));
    btn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(true); } });
    btn.addEventListener("keyup", () => press(false));
    stopWhenGone(container, () => clearInterval(timer));
  };

  // ---------- כרטיסים שלוחצים עליהם ----------
  Widgets["cards-pick"] = (container, cfg, done, alreadyDone) => {
    const need = cfg.need || cfg.items.length;
    container.innerHTML = stage(`<div class="cp-grid">${cfg.items.map(it => `<button type="button" class="cp-card" data-k="${it.k}"><span class="cp-icon">${it.icon}</span><span class="cp-name">${it.name}</span></button>`).join("")}</div>`,
      `<div class="pc-task"></div><div class="pc-info" aria-live="polite">${cfg.intro || "לחצו על כרטיס."}</div>`, "cp");
    const tasks = Array.from({ length: need }, (_, i) => ({ text: i === 0 ? "לחצו על כרטיס" : `ועוד כרטיס (${i + 1} מתוך ${need})`, i }));
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const info = container.querySelector(".pc-info"), seen = new Set();
    onPick(container, k => {
      const it = cfg.items.find(x => x.k === k);
      container.querySelectorAll(".cp-card").forEach(c => c.classList.toggle("sel", c.dataset.k === k));
      container.querySelector(`.cp-card[data-k="${k}"]`).classList.add("seen");
      info.innerHTML = `<b>${it.name}</b><br>${it.text}`;
      seen.add(k); update(t => seen.size > t.i);
    });
  };

  // ---------- עדכון קושחה ----------
  Widgets["fw-update"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = stage(`<div class="fw">
        <div class="fw-dev"><div class="fw-chip">ESP32</div><div class="fw-state">MicroPython, גרסה ישנה</div></div>
        <div class="fw-bar"><div class="fw-fill"></div><span class="fw-pct">0%</span></div>
        <div class="fw-rom">🔒 ROM: תוכנית ההתקנה</div>
      </div>`,
      `<div class="pc-task"></div>
       <div class="fw-btns"><button type="button" class="btn small fw-go">⬇ התקנת גרסה חדשה</button><button type="button" class="btn ghost small fw-cut" disabled>🔌 ניתוק הכבל</button></div>
       <div class="pc-info" aria-live="polite">בפלאש של הכרטיס יש קושחה: MicroPython בגרסה ישנה. התקינו גרסה חדשה.</div>`, "fwst");
    const tasks = [{ text: "התקינו את הגרסה החדשה", k: "ok" }, { text: "התקינו שוב, ונתקו את הכבל באמצע", k: "cut" }, { text: "תקנו את הכרטיס: התקינו שוב", k: "fix" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const fill = container.querySelector(".fw-fill"), pct = container.querySelector(".fw-pct"), state = container.querySelector(".fw-state");
    const go = container.querySelector(".fw-go"), cut = container.querySelector(".fw-cut"), info = container.querySelector(".pc-info"), dev = container.querySelector(".fw-dev");
    const rom = container.querySelector(".fw-rom");
    let p = 0, timer = null, broken = false, installs = 0;
    const paint = () => { fill.style.width = p + "%"; pct.textContent = Math.round(p) + "%"; };
    go.addEventListener("click", () => {
      go.disabled = true; cut.disabled = false; p = 0; paint();
      dev.classList.remove("broken", "ok"); rom.classList.add("busy");
      const fixing = broken;
      state.textContent = "כותב…";
      info.innerHTML = fixing
        ? "ה-ROM לא נמחק אף פעם, ולכן הכרטיס עדיין יודע לקבל קושחה. (בכרטיס אמיתי לפעמים צריך להחזיק את BOOT בזמן החיבור.)"
        : "Thonny שולח את הקושחה. תוכנית ההתקנה שב-ROM מקבלת אותה וכותבת אותה לפלאש, במקום הקושחה הישנה.";
      timer = setInterval(() => {
        p = Math.min(100, p + (reduced() ? 25 : 2.5)); paint();
        if (p >= 100) {
          clearInterval(timer); go.disabled = false; cut.disabled = true; rom.classList.remove("busy");
          broken = false; installs++; dev.classList.add("ok"); state.textContent = "MicroPython, גרסה חדשה ✓";
          info.innerHTML = fixing ? "הכרטיס תוקן: הקושחה נכתבה עד הסוף." : "הקושחה החדשה נכתבה עד הסוף, והכרטיס עובד. נסו להתקין שוב, ולנתק באמצע.";
          update(t => t.k === (fixing ? "fix" : "ok"));
        }
      }, 80);
    });
    cut.addEventListener("click", () => {
      if (!timer || p >= 100) return;
      clearInterval(timer); timer = null; go.disabled = false; cut.disabled = true; rom.classList.remove("busy");
      broken = true; dev.classList.add("broken"); state.textContent = "קושחה חלקית ✗";
      info.innerHTML = `הכבל נותק ב-${Math.round(p)}%. הקושחה הישנה כבר נמחקה, והחדשה נכתבה רק בחלקה. MicroPython לא עולה, והכרטיס לא עובד. אבל ה-ROM שלם.`;
      update(t => t.k === "cut");
    });
    stopWhenGone(container, () => clearInterval(timer));
  };

  // ---------- שכבות ----------
  const LAYERS = [
    { k: "apps", name: "תוכנות (אפליקציות)", ex: "Thonny · Chrome · משחקים", text: "התוכנות שאנחנו משתמשים בהן. הן לא מדברות ישר עם החומרה: הן מבקשות ממערכת ההפעלה." },
    { k: "os", name: "מערכת הפעלה", ex: "Windows · Android · iOS · Linux", text: "מנהלת את המחשב: מחלקת לתוכנות זמן מעבד וזיכרון, שומרת קבצים, ומדברת עם החומרה בעזרת מנהלי התקן." },
    { k: "fw", name: "קושחה", ex: "UEFI (BIOS)", text: "תוכנה ששמורה בשבב על לוח האם. כשמדליקים את המחשב היא רצה ראשונה, בודקת את החלקים ומפעילה את מערכת ההפעלה." },
    { k: "hw", name: "חומרה", ex: "מעבד · RAM · דיסק · מקלדת", text: "החלקים שאפשר לגעת בהם. בלי תוכנה הם לא עושים כלום." }
  ];
  const SAVE = [
    ["apps", "1. Thonny מבקש ממערכת ההפעלה: \"שמרי את main.py\"."],
    ["os", "2. Windows מחליט איפה בדיסק לשמור, ושולח את הבקשה למנהל ההתקן של הדיסק."],
    ["hw", "3. הדיסק כותב את הקובץ. (הקושחה לא משתתפת: היא עבדה רק בהדלקה.)"]
  ];
  Widgets["layers"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = stage(`<div class="lay-stack">${LAYERS.map(l => `<button type="button" class="lay lay-${l.k}" data-k="${l.k}"><b>${l.name}</b><span>${l.ex}</span></button>`).join("")}</div>`,
      `<div class="pc-task"></div><button type="button" class="btn small lay-save" hidden>💾 Thonny שומר קובץ</button>
       <div class="pc-info" aria-live="polite">כל מחשב בנוי בשכבות. לחצו על כל שכבה.</div>`, "lay-st");
    const tasks = [...LAYERS.map((l, i) => ({ text: i === 0 ? "לחצו על כל אחת מארבע השכבות" : `עוד שכבה (${i + 1} מתוך 4)`, i })), { text: "לחצו על \"Thonny שומר קובץ\"", i: "save" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const info = container.querySelector(".pc-info"), save = container.querySelector(".lay-save"), seen = new Set();
    let busy = false;
    if (alreadyDone) save.hidden = false;
    onPick(container, k => {
      if (busy) return;
      const l = LAYERS.find(x => x.k === k);
      container.querySelectorAll(".lay").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
      info.innerHTML = `<b>${l.name}</b><br>${l.text}`;
      seen.add(k); update(t => typeof t.i === "number" && seen.size > t.i);
      if (seen.size === 4) save.hidden = false;
    });
    save.addEventListener("click", async () => {
      if (busy) return; busy = true; save.disabled = true;
      for (const [k, txt] of SAVE) {
        container.querySelectorAll(".lay").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
        info.innerHTML = txt;
        await wait(1600);
      }
      info.innerHTML += "<br>כל שכבה מדברת רק עם השכבה שמתחתיה. כך Thonny לא צריך לדעת איזה דיסק יש במחשב.";
      update(t => t.i === "save");
      busy = false; save.disabled = false;
    });
  };

  // ---------- חלוקת זמן ----------
  const APPS = [{ n: "מוזיקה", icon: "🎵" }, { n: "דפדפן", icon: "🌐" }, { n: "Thonny", icon: "🐍" }];
  Widgets["timeslice"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = stage(`<div class="ts">
        <div class="ts-core">ליבה אחת<div class="ts-now">—</div></div>
        <div class="ts-apps">${APPS.map((a, i) => `<div class="ts-app" data-i="${i}"><span class="ts-icon">${a.icon}</span><b>${a.n}</b><div class="ts-bar"><div class="ts-fill"></div></div></div>`).join("")}</div>
      </div>`,
      `<div class="pc-task"></div>
       <label class="clock-sp">החלפות: <input type="range" min="0" max="4" value="0" class="ts-speed" aria-label="מהירות ההחלפה"> <span class="ts-sv"></span></label>
       <div class="pc-info" aria-live="polite">שלוש תוכניות פתוחות, וליבה אחת. מערכת ההפעלה נותנת לכל תוכנית את הליבה לזמן קצר, ועוברת לבאה. צפו בהן.</div>`, "ts-st");
    const SPEEDS = [1, 3, 8, 20, 50];
    const tasks = [{ text: "צפו בהחלפה האיטית עד שכל תוכנית קיבלה תור", k: "watch" }, { text: "הגבירו את ההחלפות עד הסוף", k: "fast" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const range = container.querySelector(".ts-speed"), sv = container.querySelector(".ts-sv"), now = container.querySelector(".ts-now");
    const apps = [...container.querySelectorAll(".ts-app")], fills = apps.map(a => a.querySelector(".ts-fill")), info = container.querySelector(".pc-info");
    const prog = [0, 0, 0]; let cur = 0, turns = 0, last = performance.now(), sliceStart = last, raf;
    const label = () => { sv.textContent = `${SPEEDS[+range.value]} בשנייה`; };
    label();
    (function frame(t) {
      t = t || performance.now();
      const dt = (t - last) / 1000; last = t;
      prog[cur] = (prog[cur] + dt * 18) % 100;
      fills.forEach((f, i) => f.style.width = prog[i] + "%");
      if (t - sliceStart > 1000 / SPEEDS[+range.value]) {
        sliceStart = t; cur = (cur + 1) % APPS.length; turns++;
        if (turns === 3) update(x => x.k === "watch");
      }
      apps.forEach((a, i) => a.classList.toggle("run", i === cur));
      now.textContent = APPS[cur].icon;
      raf = requestAnimationFrame(frame);
    })();
    range.addEventListener("input", () => {
      label();
      const v = +range.value;
      info.innerHTML = v === 4
        ? "עכשיו נראה שכל התוכניות רצות יחד, אבל בכל רגע ממש רק אחת מהן משתמשת בליבה. מערכות הפעלה אמיתיות מחליפות עשרות ומאות פעמים בשנייה."
        : v === 0 ? "לאט: רואים שכל תוכנית עוצרת עד שמגיע התור שלה." : "מהר יותר: קשה יותר לראות את העצירות.";
      if (v === 4) update(x => x.k === "fast");
    });
    stopWhenGone(container, () => cancelAnimationFrame(raf));
  };

  // ---------- הדלקת מחשב ----------
  const BOOT = [
    { k: "psu", t: "ספק הכוח נותן חשמל." },
    { k: "fw", t: "המעבד מריץ את ה-UEFI משבב על לוח האם." },
    { k: "check", t: "ה-UEFI בודק: זיכרון, מקלדת, דיסק." },
    { k: "disk", t: "ה-UEFI טוען מהדיסק את מערכת ההפעלה." },
    { k: "os", t: "Windows עולה: מסך הכניסה." }
  ];
  Widgets["pc-boot"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = stage(`<div class="pcb">
        <div class="pcb-screen"><span class="pcb-msg"></span></div>
        <ol class="pcb-steps">${BOOT.map(b => `<li data-k="${b.k}">${b.t}</li>`).join("")}</ol>
      </div>`,
      `<div class="pc-task"></div>
       <div class="fw-btns"><button type="button" class="power-btn pcb-on"><span>⏻</span> הדלקה</button>
         <button type="button" class="btn ghost small pcb-disk">💽 הוצאת הדיסק</button></div>
       <div class="pc-info" aria-live="polite">מה קורה מהרגע שלוחצים על כפתור ההדלקה? הדליקו את המחשב.</div>`, "pcb-st");
    const tasks = [{ text: "הדליקו את המחשב", k: "ok" }, { text: "הוציאו את הדיסק, והדליקו שוב", k: "nodisk" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const lis = [...container.querySelectorAll(".pcb-steps li")], msg = container.querySelector(".pcb-msg"), screen = container.querySelector(".pcb-screen");
    const on = container.querySelector(".pcb-on"), diskBtn = container.querySelector(".pcb-disk"), info = container.querySelector(".pc-info");
    let disk = true, busy = false;
    diskBtn.addEventListener("click", () => {
      if (busy) return;
      disk = !disk; diskBtn.textContent = disk ? "💽 הוצאת הדיסק" : "💽 החזרת הדיסק";
      info.innerHTML = disk ? "הדיסק חזר למקום." : "הוצאתם את הדיסק, ואיתו את Windows. הדליקו את המחשב.";
    });
    on.addEventListener("click", async () => {
      if (busy) return; busy = true; on.disabled = diskBtn.disabled = true;
      lis.forEach(l => l.className = ""); screen.className = "pcb-screen on"; msg.textContent = "";
      for (const [i, b] of BOOT.entries()) {
        lis[i].classList.add("cur");
        if (b.k === "fw") msg.textContent = "UEFI";
        if (b.k === "check") msg.textContent = "UEFI ✓ RAM ✓ ⌨";
        if (b.k === "disk" && !disk) {
          lis[i].classList.replace("cur", "bad");
          msg.textContent = "No boot device";
          screen.classList.add("err");
          info.innerHTML = "ה-UEFI עבד, אבל לא מצא דיסק שאפשר להפעיל ממנו, ולכן אין מערכת הפעלה. המחשב תקוע: הקושחה לבד לא מספיקה. (הנוסח של ההודעה משתנה ממחשב למחשב.)";
          update(t => t.k === "nodisk");
          busy = false; on.disabled = diskBtn.disabled = false;
          return;
        }
        if (b.k === "os") { msg.textContent = "Windows"; screen.classList.add("win"); }
        info.innerHTML = b.t;
        await wait(1300);
        lis[i].classList.replace("cur", "ok");
      }
      info.innerHTML = "המחשב עלה: קושחה ← מערכת הפעלה ← תוכנות. עכשיו הוציאו את הדיסק ונסו שוב.";
      update(t => t.k === "ok");
      busy = false; on.disabled = diskBtn.disabled = false;
    });
  };

  // ---------- סידור לפי הסדר ----------
  // config: items (בסדר הנכון), side: { title, items } (טור להשוואה שמופיע בסוף), done
  Widgets["order"] = (container, cfg, done, alreadyDone) => {
    const order = shuffle(cfg.items.map((_, i) => i));
    container.innerHTML = `<div class="ord">
      <div class="ord-cols"><div class="ord-col"><div class="mcol-title">${cfg.title || "הסדר"}</div><ol class="ord-done"></ol></div>
        ${cfg.side ? `<div class="ord-col ord-side" hidden><div class="mcol-title">${cfg.side.title}</div><ol>${cfg.side.items.map(x => `<li>${x}</li>`).join("")}</ol></div>` : ""}</div>
      <div class="ord-pool">${order.map(i => `<button type="button" class="mitem" data-i="${i}">${cfg.items[i]}</button>`).join("")}</div>
      <div class="pc-info" aria-live="polite">${cfg.intro || "לחצו על השלבים לפי הסדר: מה קורה קודם?"}</div></div>`;
    const list = container.querySelector(".ord-done"), pool = container.querySelector(".ord-pool"), info = container.querySelector(".pc-info");
    let next = 0;
    const finish = () => { pool.hidden = true; const s = container.querySelector(".ord-side"); if (s) s.hidden = false; info.innerHTML = cfg.done || "✓"; done(); };
    const add = i => { list.insertAdjacentHTML("beforeend", `<li>${cfg.items[i]}</li>`); pool.querySelector(`[data-i="${i}"]`).remove(); };
    if (alreadyDone) { cfg.items.forEach((_, i) => add(i)); finish(); return; }
    pool.addEventListener("click", e => {
      const b = e.target.closest(".mitem"); if (!b) return;
      if (+b.dataset.i === next) {
        add(next); next++;
        info.innerHTML = "✓";
        if (next === cfg.items.length) finish();
      } else {
        b.classList.remove("bad"); void b.offsetWidth; b.classList.add("bad");
        info.innerHTML = "זה לא השלב הבא. מה חייב לקרות לפניו?";
      }
    });
  };

  // ---------- מנהלי התקן ----------
  const DEVS = [
    { k: "mouse", icon: "🖱️", n: "עכבר", act: "הסמן זז על המסך." },
    { k: "printer", icon: "🖨️", n: "מדפסת", act: "הדף יוצא מהמדפסת." },
    { k: "esp", icon: "🔌", n: "כרטיס ESP32 (CP2102)", act: "Thonny מתחבר לכרטיס ביציאת COM." }
  ];
  Widgets["driver"] = (container, cfg, done, alreadyDone) => {
    const has = { mouse: true, printer: false, esp: false };
    container.innerHTML = stage(`<div class="drv">
        <div class="drv-os">🪟 Windows</div>
        <div class="drv-rows">${DEVS.map(d => `<div class="drv-row" data-k="${d.k}"><span class="drv-slot"></span><span class="drv-line"></span><span class="drv-dev">${d.icon} ${d.n}</span></div>`).join("")}</div>
      </div>`,
      `<div class="pc-task"></div>
       <div class="drv-btns">${DEVS.map(d => `<button type="button" class="btn ghost small" data-use="${d.k}">${d.icon} שימוש ב${d.n.split(" ")[0]}</button>`).join("")}</div>
       <div class="pc-info" aria-live="polite">לכל מכשיר Windows צריך מנהל התקן: תוכנה קטנה שיודעת לדבר עם המכשיר הזה. נסו להשתמש בכל מכשיר.</div>`, "drv-st");
    const tasks = [{ text: "השתמשו בעכבר", k: "mouse" }, { text: "נסו להדפיס", k: "try-printer" }, { text: "התקינו מנהל התקן למדפסת, והדפיסו", k: "printer" }, { text: "חברו את ה-ESP32 (גם לו צריך)", k: "esp" }];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const info = container.querySelector(".pc-info");
    const paint = () => DEVS.forEach(d => {
      const row = container.querySelector(`.drv-row[data-k="${d.k}"]`);
      row.classList.toggle("ok", has[d.k]);
      row.querySelector(".drv-slot").innerHTML = has[d.k] ? "⚙ מנהל התקן" : `<button type="button" class="btn small drv-inst" data-inst="${d.k}">התקנת מנהל התקן</button>`;
    });
    paint();
    container.addEventListener("click", async e => {
      const inst = e.target.closest("[data-inst]"), use = e.target.closest("[data-use]");
      if (inst) {
        const k = inst.dataset.inst; has[k] = true; paint();
        info.innerHTML = `הותקן מנהל התקן ל${DEVS.find(d => d.k === k).n}. עכשיו נסו שוב.`;
        return;
      }
      if (!use) return;
      const d = DEVS.find(x => x.k === use.dataset.use), row = container.querySelector(`.drv-row[data-k="${d.k}"]`);
      row.classList.remove("flow", "fail"); void row.offsetWidth;
      if (has[d.k]) {
        row.classList.add("flow");
        info.innerHTML = `✓ ${d.act} Windows מדבר עם המכשיר דרך מנהל ההתקן שלו.`;
        update(t => t.k === d.k);
      } else {
        row.classList.add("fail");
        info.innerHTML = `Windows לא יודע לדבר עם ה${d.n.split(" ")[0]}: אין לו מנהל התקן בשבילו. לחצו "התקנת מנהל התקן".`;
        if (d.k === "printer") update(t => t.k === "try-printer");
      }
    });
  };
})();
