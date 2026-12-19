// ===== רכיבים ליישום "פייתון מול MicroPython" =====
//   Widgets["twin"]   — אותה תוכנית במחשב ובכרטיס: מריצים בשניהם ומשווים. config: tasks (k: pc, mp, other — תוכנית נוספת בשניהם)
//   Widgets["pair"]   — אותה מטרה, קוד אחר: מחשב מול כרטיס. config: id (ראו PAIRS). המשימות נבנות לבד: להריץ בשני הצדדים
//   Widgets["trans"]  — מתרגמים תוכנית מהמחשב לכרטיס, שורה אחרי שורה (TRANS)
//   Widgets["cheat"]  — טבלת סיכום שהצד של הכרטיס בה מוסתר עד שלוחצים, והדפסה (CHEAT)
// הפלט הוא הדמיה. השאלה נכנסת ל-.tw-q (into). דורש: ../esp32-inside/esp.js (EspKit), ועיצוב pg-code מ-../first-programs/prog.css

(function () {
  const { taskLine } = EspKit;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const C = s => `<code dir="ltr">${esc(s)}</code>`;
  const code = s => `<pre class="pg-code" dir="ltr">${s.split("\n").map(l => `<span class="ln">${esc(l) || " "}</span>`).join("")}</pre>`;
  const side = (k, name, inner) => `<div class="tw-side" data-side="${k}"><div class="tw-h">${name}</div>${inner}</div>`;
  const RUN = `<button type="button" class="btn small tw-run">▶ הרצה</button>`;
  const PC = "💻 פייתון במחשב", MP = "📟 MicroPython בכרטיס";
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ---------- אותה תוכנית בשני המקומות ----------
  const TWINS = [
    { name: "לולאה", code: "for i in range(1, 4):\n    print(i * 10)", out: "10\n20\n30" },
    { name: "תנאי", code: "age = 13\nif age >= 12:\n    print(\"OK\")\nelse:\n    print(\"Too young\")", out: "OK" },
    { name: "פונקציה ורשימה", code: "def double(x):\n    return x * 2\n\nfor n in [3, 5]:\n    print(double(n))", out: "6\n10" }
  ];
  Widgets["twin"] = (container, cfg, done, alreadyDone) => {
    let cur = 0;
    const ran = new Set();
    container.innerHTML = `<div class="tw"><div class="pc-task"></div>
      <div class="tw-tabs">${TWINS.map((t, i) => `<button type="button" class="btn ghost small" data-i="${i}">${t.name}</button>`).join("")}</div>
      <div class="tw-cols three"><div class="tw-code"></div>${side("pc", PC + RUN, `<pre class="tw-out" dir="ltr"></pre>`)}${side("mp", MP + RUN, `<pre class="tw-out" dir="ltr"></pre>`)}</div>
      <div class="tw-q"></div></div>`;
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const show = i => {
      cur = i;
      container.querySelector(".tw-code").innerHTML = code(TWINS[i].code);
      container.querySelectorAll("[data-i]").forEach(b => b.classList.toggle("on", +b.dataset.i === i));
      container.querySelectorAll(".tw-out").forEach(o => { o.textContent = ""; });
    };
    container.querySelectorAll("[data-i]").forEach(b => b.addEventListener("click", () => show(+b.dataset.i)));
    container.querySelectorAll(".tw-side").forEach(s => s.querySelector(".tw-run").addEventListener("click", () => {
      s.querySelector(".tw-out").textContent = TWINS[cur].out;
      ran.add(s.dataset.side + cur); ran.add(s.dataset.side);
      if (cur > 0 && ran.has("pc" + cur) && ran.has("mp" + cur)) ran.add("other");
      update(t => ran.has(t.k));
    }));
    show(0);
  };

  // ---------- אותה מטרה, קוד אחר ----------
  // run(o): o.print, o.screen (המסך הקטן), o.buzz(אלפיות שנייה), o.ask(שאלה) — שדה שכותבים בו, o.button() — לחצן שלוחצים עליו
  const PAIRS = {
    output: [
      { tab: "להציג מילה", goal: "להציג מילה",
        pc: { code: 'print("Hi")', run: o => o.print("Hi") },
        mp: { code: '# oled: המסך הקטן\noled.text("Hi", 0, 0)\noled.show()', run: o => o.screen("Hi") } },
      { tab: "להשמיע צליל", goal: "להשמיע צליל",
        pc: { code: "import winsound\nwinsound.Beep(880, 200)", run: o => o.buzz(200, "🔊 הרמקול של המחשב") },
        mp: { code: "buzzer = PWM(Pin(23), freq=880, duty_u16=20000)\ntime.sleep_ms(200)\nbuzzer.deinit()", run: o => o.buzz(200, "🔊 הזמזם ברגל 23") } }
    ],
    input: [
      { tab: "", goal: "לקבל קלט",
        pc: { code: 'name = input("Name? ")\nprint("Hi", name)', run: async o => { const n = await o.ask("Name? "); o.print("Hi " + n); } },
        mp: { code: "while True:\n    if button.value() == 0:\n        print(\"Pressed\")\n    time.sleep_ms(20)", run: o => o.button() } }
    ],
    time: [
      { tab: "לחכות", goal: "לחכות",
        pc: { code: 'time.sleep(0.5)\nprint("Done")', run: async o => { o.print("..."); await sleep(500); o.print("Done", true); } },
        mp: { code: 'time.sleep_ms(500)\nprint("Done")', run: async o => { o.print("..."); await sleep(500); o.print("Done", true); } } },
      { tab: "למדוד זמן", goal: "למדוד זמן",
        pc: { code: "start = time.time()\ntime.sleep(0.5)\nprint(time.time() - start)", run: async o => { o.print("..."); await sleep(500); o.print("0.5004", true); } },
        mp: { code: "start = time.ticks_ms()\ntime.sleep_ms(500)\nend = time.ticks_ms()\nprint(time.ticks_diff(end, start))", run: async o => { o.print("..."); await sleep(500); o.print("500", true); } } }
    ]
  };
  Widgets["pair"] = (container, cfg, done, alreadyDone) => {
    const P = PAIRS[cfg.id], ran = new Set();
    const tasks = P.flatMap((x, i) => [{ k: "pc" + i, text: `${x.goal}: הריצו במחשב` }, { k: "mp" + i, text: `${x.goal}: הריצו בכרטיס` }]);
    container.innerHTML = `<div class="tw"><div class="pc-task"></div>
      ${P.length > 1 ? `<div class="tw-tabs">${P.map((x, i) => `<button type="button" class="btn ghost small" data-i="${i}">${x.tab}</button>`).join("")}</div>` : ""}
      <div class="tw-cols wide"></div><div class="tw-q"></div></div>`;
    const cols = container.querySelector(".tw-cols");
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    function show(i) {
      container.querySelectorAll("[data-i]").forEach(b => b.classList.toggle("on", +b.dataset.i === i));
      cols.innerHTML = [["pc", PC], ["mp", MP]].map(([k, n]) => side(k, n + RUN, `${code(P[i][k].code)}<div class="tw-out" dir="ltr" aria-live="polite"></div>`)).join("");
      cols.querySelectorAll(".tw-side").forEach(s => {
        const k = s.dataset.side, out = s.querySelector(".tw-out"), b = s.querySelector(".tw-run");
        const hit = () => { ran.add(k + i); update(t => ran.has(t.k)); };
        const o = {
          print: (t, over) => { if (over) out.innerHTML = ""; out.insertAdjacentHTML("beforeend", `<div>${esc(t)}</div>`); },
          screen: t => { out.innerHTML = `<div class="tw-oled">${esc(t)}</div>`; },
          buzz: async (ms, t) => { out.innerHTML = `<div class="tw-snd on" dir="rtl">${t}</div>`; await sleep(ms + 300); const x = out.querySelector(".tw-snd"); if (x) x.classList.remove("on"); },
          ask: q => new Promise(r => {
            out.innerHTML = `<form>${esc(q)}<input type="text" maxlength="12" aria-label="השם שלכם"><button class="btn small">Enter</button></form><div dir="rtl">⏸ התוכנית מחכה לכם. כתבו שם.</div>`;
            out.querySelector("input").focus({ preventScroll: true });
            out.querySelector("form").addEventListener("submit", e => { e.preventDefault(); const v = out.querySelector("input").value.trim(); if (!v) return; out.innerHTML = ""; r(v); });
          }),
          button: () => new Promise(r => {
            out.innerHTML = `<div class="tw-btnrow"><button type="button" class="vc-btn" aria-label="הלחצן שעל הכרטיס"></button><div><div dir="rtl">לחצו! הכרטיס כבר בדק <b>0</b> פעמים</div><div>value(): <b>1</b></div></div></div>`;
            const [n, v] = out.querySelectorAll("b"), btn = out.querySelector(".vc-btn");
            let c = 0, held = false;
            const t = setInterval(() => { if (!btn.isConnected) { clearInterval(t); return; } n.textContent = ++c; v.textContent = held ? "0 → Pressed" : "1"; if (held) r(); }, 100);
            const down = () => { held = true; btn.classList.add("down"); }, up = () => { setTimeout(() => { held = false; btn.classList.remove("down"); }, 130); };
            btn.addEventListener("pointerdown", down); ["pointerup", "pointerleave", "keyup", "blur"].forEach(e => btn.addEventListener(e, up));
            btn.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") down(); });
          })
        };
        b.addEventListener("click", async () => { b.disabled = true; out.innerHTML = ""; await P[i][k].run(o); b.disabled = false; if (b.isConnected) hit(); });
      });
    }
    container.querySelectorAll("[data-i]").forEach(b => b.addEventListener("click", () => show(+b.dataset.i)));
    show(0);
  };

  // ---------- מתרגמים תוכנית ----------
  const TRANS = [
    { pc: "import winsound", q: "במחשב הצליל בא מהספרייה winsound. מה מייבאים בכרטיס?", ok: 1,
      opts: ["import winsound", "from machine import Pin, PWM\nimport time", "import turtle"], no: "הספרייה הזו קיימת רק במחשב." },
    { pc: 'input("Press Enter")', q: "במקום Enter מחכים ללחיצה על הלחצן. איך?", ok: 2,
      opts: ["button = input(4)", "button = Pin(4, Pin.OUT)\nbutton.on()", "button = Pin(4, Pin.IN, Pin.PULL_UP)\nwhile button.value() == 1:\n    pass"], no: "צריך רגל שקוראת (Pin.IN), ולולאה שמחכה עד שהערך הוא 0." },
    { pc: "winsound.Beep(880, 200)", q: "איך מצפצפים 200 אלפיות שנייה בכרטיס?", ok: 0,
      opts: ["buzzer = PWM(Pin(23), freq=880, duty_u16=20000)\ntime.sleep_ms(200)\nbuzzer.deinit()", "buzzer = PWM(Pin(23), freq=200)\ntime.sleep(880)", "print(880, 200)"], no: "880 הוא גובה הצליל, ו-200 הוא הזמן. ובסוף צריך להשתיק." },
    { pc: 'print("Done")', q: "ואיך כותבים את ההודעה ב-Shell?", ok: 1,
      opts: ['Pin("Done")', 'print("Done")', 'oled.print("Done")'], no: "חפשו פקודה שעובדת בשני המקומות." }
  ];
  Widgets["trans"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = `<div class="tw"><div class="pc-task"></div>
      <div class="tw-cols wide">${side("pc", PC, code(TRANS.map(t => t.pc).join("\n")))}${side("mp", MP, `<pre class="pg-code tr-res" dir="ltr"></pre>`)}</div>
      <div class="tr-opts"></div><div class="pc-info" aria-live="polite">בחרו את הקוד שעושה אותו דבר בכרטיס.</div><div class="tw-q"></div></div>`;
    const $ = s => container.querySelector(s), lns = [...container.querySelectorAll(".tw-side[data-side=pc] .ln")];
    const update = taskLine($(".pc-task"), TRANS.map((t, i) => ({ text: t.q, k: i })), done, alreadyDone);
    let cur = alreadyDone ? TRANS.length : 0;
    const paint = () => {
      const t = TRANS[cur];
      $(".tr-res").innerHTML = TRANS.slice(0, cur).map((x, i) => x.opts[x.ok].split("\n").map(l => `<span class="ln ${i === cur - 1 && t ? "on" : ""}">${esc(l)}</span>`).join("")).join("") || `<span class="ln"> </span>`;
      lns.forEach((l, i) => l.classList.toggle("on", i === cur));
      $(".tr-opts").hidden = !t; $(".tw").classList.toggle("fin", !t);
      if (!t) { $(".pc-info").innerHTML = "✓ זו תוכנית שלמה. העתיקו אותה ל-Thonny, והריצו על הכרטיס."; return; }
      $(".tr-opts").innerHTML = t.opts.map((o, i) => `<button type="button" class="tr-opt" data-o="${i}" dir="ltr">${esc(o)}</button>`).join("");
    };
    $(".tr-opts").addEventListener("click", e => {
      const b = e.target.closest("[data-o]"); if (!b) return;
      const t = TRANS[cur];
      if (+b.dataset.o !== t.ok) { b.classList.add("bad"); $(".pc-info").textContent = "לא בדיוק. " + t.no; return; }
      const now = cur++; $(".pc-info").textContent = "✓ נכון. הקוד נוסף לתוכנית של הכרטיס.";
      paint(); update(x => x.k === now);
    });
    paint();
  };

  // ---------- טבלת סיכום ----------
  const CHEAT = [
    ["לכתוב ב-Shell", 'print("Hi")', 'print("Hi")'],
    ["לכתוב על המסך הקטן", "אין", 'oled.text("Hi", 0, 0)\noled.show()'],
    ["לקבל קלט", "input()", "button.value()"],
    ["לצפצף", "winsound.Beep(880, 200)", "PWM(Pin(23), freq=880, duty_u16=20000)"],
    ["לחכות חצי שנייה", "time.sleep(0.5)", "time.sleep_ms(500)"],
    ["למדוד זמן", "time.time()", "time.ticks_ms()"],
    ["להפעיל בלי Thonny", "לחיצה כפולה על הקובץ", "main.py"]
  ];
  const cell = s => /[א-ת]/.test(s) ? s : s.split("\n").map(l => C(l).replace(/([(,] ?|\.)(?=.)/g, "$1<wbr>")).join("<br>");
  Widgets["cheat"] = (container, cfg, done, alreadyDone) => {
    const head = `<tr><th>מה רוצים</th><th>במחשב</th><th>בכרטיס</th></tr>`;
    container.innerHTML = `<div class="tw"><div class="pc-task"></div><table class="ch-t">${head}${CHEAT.map((r, i) =>
      `<tr><td>${r[0]}</td><td>${cell(r[1])}</td><td data-r="${i}">${alreadyDone ? cell(r[2]) : `<button type="button" class="btn ghost small" aria-label="הצגת הקוד בכרטיס: ${r[0]}">לחצו לבדיקה</button>`}</td></tr>`).join("")}</table>
      <div><button type="button" class="btn ghost small ch-pr">🖨️ הדפסת הטבלה</button></div></div>`;
    const seen = new Set();
    const update = taskLine(container.querySelector(".pc-task"), [{ text: "נסו להיזכר מה כותבים בכרטיס, ואז לחצו ובדקו את כל השורות" }], done, alreadyDone);
    container.querySelector(".ch-t").addEventListener("click", e => {
      const td = e.target.closest("td[data-r]");
      if (!td || !td.querySelector("button")) return;
      td.innerHTML = cell(CHEAT[+td.dataset.r][2]); seen.add(td.dataset.r);
      if (seen.size === CHEAT.length) update(() => true);
    });
    container.querySelector(".ch-pr").addEventListener("click", () => {
      const box = document.createElement("div");
      box.className = "tw-print"; box.dir = "rtl";
      box.innerHTML = `<h1>פייתון מול MicroPython</h1><table>${head}${CHEAT.map(r => `<tr><td>${r[0]}</td><td>${cell(r[1])}</td><td>${cell(r[2])}</td></tr>`).join("")}</table>`;
      document.body.appendChild(box); document.body.classList.add("tw-printing");
      const clean = () => { box.remove(); document.body.classList.remove("tw-printing"); window.removeEventListener("afterprint", clean); };
      window.addEventListener("afterprint", clean); window.print();
    });
  };
  window.TwinKit = { TRANS };
})();
