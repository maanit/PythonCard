// ===== רכיבים ליישומים "התוכניות הראשונות" ו"ספריות" =====
//   Widgets["prog"]  — קוד ליד כרטיס מדומה: מריצים, עוצרים, משנים ערכים. config: id (ראו PROGS), tasks [{ text, k }]
//                      אירועים (k): run, rerun (הרצה אחרי שינוי), press, stop, end, error, ok, count3, score, twice
//   Widgets["shell"] — שורת הפקודה (Shell): לוחצים על פקודות והכרטיס מבצע. config: id (ראו SHELLS), tasks (k = הפקודה)
//   Widgets["peek"]  — מה מסתתר מאחורי פקודה קצרה: לוחצים על שורה ורואים את הקוד שבספרייה
// הקוד ב-PROGS זהה לקבצים שב-classroom/ (בלי שורות ההסבר שבראש הקובץ). משנים באחד — משנים גם בשני.
// ההדמיה רק מחקה את התוכנית. דורש: ../esp32-inside/esp.js (EspKit)

(function () {
  const { taskLine } = EspKit;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const onGone = (el, fn) => {
    const o = new MutationObserver(() => { if (!el.isConnected) { o.disconnect(); fn(); } });
    o.observe(document.body, { childList: true, subtree: true });
  };

  // ---------- הכרטיס המדומה ----------
  const CARD = parts => `<div class="vc ${parts.includes("scr") ? "with-scr" : ""}" dir="ltr">
      ${parts.includes("scr") ? `<div class="vc-scr" role="img" aria-label="המסך"><pre></pre></div>` : ""}
      ${parts.some(x => x !== "scr") ? `<div class="vc-row">
        ${parts.includes("btn") ? `<div class="vc-part"><button type="button" class="vc-btn" aria-label="הלחצן שעל הכרטיס"></button><span dir="rtl">לחצן (4)</span></div>` : ""}
        ${parts.includes("buz") ? `<div class="vc-part"><div class="vc-buz">🔈</div><span dir="rtl">זמזם (23)</span></div>` : ""}
      </div>` : ""}</div>`;

  let audio = null;
  function makeCard(box, onPress) {
    const S = { held: false, sound: false, osc: null };
    const btn = box.querySelector(".vc-btn"), buz = box.querySelector(".vc-buz"), scr = box.querySelector(".vc-scr pre");
    const quiet = () => { if (S.osc) { try { S.osc.stop(); } catch (e) { /* כבר נעצר */ } S.osc = null; } };
    const api = {
      S,
      screen: lines => { if (scr) scr.textContent = lines.join("\n"); },
      buzz: f => {
        quiet();
        if (buz) { buz.textContent = f ? "🔊" : "🔈"; buz.classList.toggle("on", !!f); }
        if (f && S.sound) {
          try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            const g = audio.createGain(); g.gain.value = 0.04; g.connect(audio.destination);
            S.osc = audio.createOscillator(); S.osc.type = "square"; S.osc.frequency.value = f; S.osc.connect(g); S.osc.start();
          } catch (e) { /* אין שמע בדפדפן */ }
        }
      },
      reset: () => { api.buzz(0); api.screen([]); }
    };
    if (btn) {
      const down = e => { e.preventDefault(); if (S.held) return; S.held = true; btn.classList.add("down"); onPress(); };
      const up = () => { S.held = false; btn.classList.remove("down"); };
      btn.addEventListener("pointerdown", down);
      ["pointerup", "pointerleave", "pointercancel", "blur", "keyup"].forEach(ev => btn.addEventListener(ev, up));
      btn.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") down(e); });
    }
    return api;
  }

  // ---------- התוכניות ----------
  // code(p): הקוד לפי הערכים שנבחרו. run(a, p): מה הכרטיס עושה. a.at(n) מסמן שורה, a.sleep(ms), a.print, a.held()
  // sets: ערכים שאפשר לשנות: { k, label, opts: [[ערך, תווית]] }. הראשון הוא ברירת המחדל
  // shell: true — מציגים גם את ה-Shell. part: [משורה, עד שורה] — מציגים רק קטע מהקוד, כדי שהעמוד ייכנס במסך (ההעתקה מעתיקה הכול)
  const PROGS = {
    beep: {
      parts: ["buz"], sound: true,
      sets: [{ k: "f", label: "גובה הצליל (freq)", opts: [["880", "880"], ["440", "440"], ["1500", "1500"]] }],
      code: p => `from machine import Pin, PWM
import time

buzzer = PWM(Pin(23), freq=${p.f}, duty_u16=20000)
time.sleep(0.5)
buzzer.deinit()`,
      async run(a, p) {
        for (const n of [1, 2]) { a.at(n); await a.sleep(250); }
        a.at(4); a.buzz(+p.f); await a.sleep(60); a.at(5); await a.sleep(500); a.buzz(0); a.at(6); await a.sleep(250);
      }
    },
    beeps: {
      file: "beeps.py", parts: ["buz"], sound: true,
      sets: [{ k: "on", label: "כמה שניות צפצוף", opts: [["0.2", "0.2"], ["0.05", "0.05"], ["1", "1"]] },
             { k: "off", label: "כמה שניות שקט", opts: [["0.8", "0.8"], ["0.2", "0.2"], ["2", "2"]] }],
      code: p => `from machine import Pin, PWM
import time

buzzer = PWM(Pin(23), freq=880, duty_u16=0)

while True:
    buzzer.duty_u16(20000)
    time.sleep(${p.on})
    buzzer.duty_u16(0)
    time.sleep(${p.off})`,
      async run(a, p) { for (;;) { a.buzz(880); a.at(8); await a.sleep(p.on * 1000); a.buzz(0); a.at(10); await a.sleep(p.off * 1000); } }
    },
    button: {
      file: "button.py", parts: ["btn", "buz"], sound: true,
      sets: [{ k: "v", label: "המספר אחרי ==", opts: [["0", "0"], ["1", "1"]] }],
      code: p => `from machine import Pin, PWM
import time

buzzer = PWM(Pin(23), freq=880, duty_u16=0)
button = Pin(4, Pin.IN, Pin.PULL_UP)

while True:
    if button.value() == ${p.v}:
        buzzer.duty_u16(20000)
    else:
        buzzer.duty_u16(0)
    time.sleep(0.02)`,
      async run(a, p) {
        for (let was = null; ;) {
          const yes = (a.held() ? 0 : 1) === +p.v;
          if (yes !== was) { a.buzz(yes ? 880 : 0); was = yes; }
          a.at(yes ? 9 : 11); await a.sleep(20);
        }
      }
    },
    melody: {
      file: "melody.py", parts: ["buz"], sound: true,
      sets: [{ k: "n", label: "הצלילים", opts: [["262, 330, 392, 523", "עולים"], ["523, 392, 330, 262", "יורדים"], ["262, 523, 262, 523", "קופצים"]] },
             { k: "t", label: "כמה שניות כל צליל", opts: [["0.3", "0.3"], ["0.1", "0.1"], ["0.8", "0.8"]] }],
      code: p => `from machine import Pin, PWM
import time

notes = [${p.n}]

buzzer = PWM(Pin(23), freq=262, duty_u16=0)

for note in notes:
    buzzer.freq(note)
    buzzer.duty_u16(20000)
    time.sleep(${p.t})
    buzzer.duty_u16(0)
    time.sleep(0.05)

buzzer.deinit()`,
      async run(a, p) { for (const f of p.n.split(", ")) { a.buzz(+f); a.at(11); await a.sleep(p.t * 1000); a.buzz(0); a.at(13); await a.sleep(50); } }
    },
    reaction: {
      file: "reaction.py", parts: ["btn", "buz"], shell: true, sound: true, sets: [],
      code: () => `from machine import Pin, PWM
import time, random

buzzer = PWM(Pin(23), freq=880, duty_u16=0)
button = Pin(4, Pin.IN, Pin.PULL_UP)

print("מוכנים? חכו לצפצוף")
time.sleep(random.randint(2, 5))

buzzer.duty_u16(20000)
start = time.ticks_ms()
while button.value() == 1:
    pass
end = time.ticks_ms()
buzzer.deinit()
print("אלפיות שנייה:", time.ticks_diff(end, start))`,
      async run(a) {
        a.print("מוכנים? חכו לצפצוף"); a.at(8); await a.sleep(1000 * (2 + Math.floor(Math.random() * 4)));
        a.buzz(880); a.at(12); const t = performance.now();
        while (!a.held()) await a.sleep(4);
        a.buzz(0); a.at(16); a.print("אלפיות שנייה: " + Math.round(performance.now() - t));
      }
    },
    screen: {
      file: "hello_screen.py", parts: ["scr"],
      sets: [{ k: "t", label: "השורה הראשונה", opts: [["Hello!", "Hello!"], ["Good morning", "Good morning"]] },
             { k: "y", label: "השורה השנייה: כמה למטה", opts: [["16", "16"], ["40", "40"]] }],
      code: p => `from machine import Pin, SoftI2C
from ssd1306 import SSD1306_I2C

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)

oled.fill(0)
oled.text("${p.t}", 0, 0)
oled.text("I am ESP32", 0, ${p.y})
oled.show()`,
      async run(a, p) {
        a.at(8); await a.sleep(300); a.at(9); await a.sleep(300);
        a.at(10); a.screen([p.t, ...Array(p.y / 8 - 1).fill(""), "I am ESP32"]); await a.sleep(200);
      }
    },
    // אותה תוכנית, עם הספרייה על הכרטיס ובלעדיה
    missing: {
      file: "hello_screen.py", parts: ["scr"], shell: true, part: [1, 5],
      sets: [{ k: "lib", label: "ssd1306.py נמצא על הכרטיס?", opts: [["no", "לא"], ["yes", "כן"]] }],
      code: () => PROGS.screen.code({ t: "Hello!", y: "16" }),
      async run(a, p) {
        a.at(1); await a.sleep(400); a.at(2); await a.sleep(500);
        if (p.lib === "no") { a.error("ImportError: no module named 'ssd1306'"); return "error"; }
        a.at(5); await a.sleep(400); a.screen(["Hello!", "", "I am ESP32"]); return "ok";
      }
    },
    counter: {
      file: "counter.py", parts: ["scr", "btn", "buz"], sound: true,
      sets: [{ k: "s", label: "בכמה מוסיפים", opts: [["1", "1"], ["5", "5"]] }],
      code: p => `from card import *

count = 0
show("Press!")

while True:
    if pressed():
        count = count + ${p.s}
        show("Count: " + str(count))
        beep(880, 100)
        while pressed():
            time.sleep(0.02)
    time.sleep(0.02)`,
      async run(a, p) {
        let c = 0, n = 0; a.screen(["Press!"]);
        for (;;) {
          if (a.held()) {
            c += +p.s; a.at(9); a.screen(["Count: " + c]); a.buzz(880); await a.sleep(100); a.buzz(0);
            if (++n === 3) a.hit("count3");
            a.at(12); while (a.held()) await a.sleep(20);
          }
          a.at(7); await a.sleep(20);
        }
      }
    },
    game: {
      file: "reaction_screen.py", parts: ["scr", "btn", "buz"], sound: true, part: [10, 21], sets: [],
      code: () => `from card import *
import random

best = 9999

while True:
    show("Wait...")
    time.sleep(random.randint(2, 5))
    if pressed():
        show("Too early!")
        time.sleep(2)
        continue
    show("NOW!")
    start = time.ticks_ms()
    beep(1000, 50)
    while not pressed():
        pass
    score = time.ticks_diff(time.ticks_ms(), start)
    best = min(best, score)
    show(str(score) + " ms")
    time.sleep(2)
    show("Best: " + str(best))
    time.sleep(2)`,
      async run(a) {
        let best = 9999, n = 0;
        for (;;) {
          a.at(8); a.screen(["Wait..."]); await a.sleep(1000 * (2 + Math.floor(Math.random() * 4)));
          if (a.held()) { a.at(11); a.screen(["Too early!"]); await a.sleep(2000); continue; }
          a.at(16); a.screen(["NOW!"]); const t = performance.now(); a.buzz(1000); await a.sleep(50); a.buzz(0);
          while (!a.held()) await a.sleep(4);
          const s = Math.round(performance.now() - t); best = Math.min(best, s);
          a.at(21); a.screen([s + " ms"]); a.hit("score"); await a.sleep(2000);
          a.at(23); a.screen(["Best: " + best]); if (++n === 2) a.hit("twice"); await a.sleep(2000);
        }
      }
    }
  };

  Widgets["prog"] = (container, cfg, done, alreadyDone) => {
    const P = PROGS[cfg.id], p = {};
    P.sets.forEach(s => { p[s.k] = s.opts[0][0]; });
    const setHtml = s => `<div class="pg-set"><span>${s.label}:</span><span class="pg-opts">${s.opts.map(([v, t], i) =>
      `<button type="button" class="pg-opt ${i ? "" : "on"}" data-k="${s.k}" data-v="${esc(v)}" aria-pressed="${!i}">${esc(t)}</button>`).join("")}</span></div>`;
    const [from, to] = P.part || [1, 999], count = P.code(p).split("\n").length;
    const sets = P.sets.length ? `<div class="pg-sets">${P.sets.map(setHtml).join("")}</div>` : "";
    const under = P.part || count <= 13;   // קוד קצר: הערכים לשינוי מתחתיו. קוד ארוך: בלוח הצד
    const shell = P.shell ? `<div class="pg-shell" dir="ltr" aria-live="polite" aria-label="Shell"><div class="pg-sh-t">Shell</div><div class="pg-out"></div></div>` : "";
    container.innerHTML = `<div class="pc-stage pgs">
      <div class="pg-left">
        <div class="pg-bar">
          <button type="button" class="btn small pg-run">▶ הרצה</button><button type="button" class="btn ghost small pg-stop" disabled>STOP</button>
          ${P.sound ? `<button type="button" class="btn ghost small pg-sound" aria-pressed="false">🔇 צליל</button>` : ""}
          <button type="button" class="btn ghost small pg-copy">📋 העתקה</button>
        </div>
        <pre class="pg-code ${P.part ? "mid" : count > 13 ? "long" : count > 9 ? "mid" : ""}" dir="ltr"></pre>
        ${P.part ? `<div class="pg-note">זה קטע מהקוד. התוכנית המלאה בקובץ <code dir="ltr">${P.file}</code>.</div>` : ""}
        ${under ? sets : ""}${P.part ? shell : ""}
      </div>
      <div class="pc-panel">
        <div class="pc-task"></div>
        ${CARD(P.parts)}
        ${under ? "" : sets}${P.part ? "" : shell}
      </div></div>`;
    const $ = s => container.querySelector(s);
    const codeEl = $(".pg-code"), out = $(".pg-out"), runB = $(".pg-run"), stopB = $(".pg-stop");
    let token = null, changed = false, lines = [];
    const update = taskLine($(".pc-task"), cfg.tasks, done, alreadyDone);
    const hit = k => update(t => t.k === k);
    const card = makeCard(container, () => { if (token) hit("press"); });
    const paint = () => {
      codeEl.innerHTML = P.code(p).split("\n").slice(from - 1, to).map(l => `<span class="ln">${esc(l) || " "}</span>`).join("");
      lines = [...codeEl.children];
    };
    const say = (t, cls = "") => {
      if (!out) return;
      const d = document.createElement("div"); d.className = cls; d.dir = "auto"; d.textContent = t; out.appendChild(d);
      while (out.children.length > 4) out.firstChild.remove();
    };
    const idle = () => { token = null; runB.disabled = false; stopB.disabled = true; lines.forEach(l => l.classList.remove("on")); };
    const halt = () => { if (!token) return; token.dead = true; idle(); card.buzz(0); };
    paint(); say(">>>");
    runB.addEventListener("click", async () => {
      halt(); card.reset(); if (out) out.innerHTML = ""; say(">>> %Run -c $EDITOR_CONTENT");
      const my = token = { dead: false };
      runB.disabled = true; stopB.disabled = false;
      const check = () => { if (my.dead) throw my; };
      const a = Object.assign({}, card, {
        at: n => { check(); lines.forEach((l, i) => l.classList.toggle("on", i === n - from)); },
        sleep: async ms => { await new Promise(r => setTimeout(r, ms)); check(); },
        print: t => { check(); say(t); }, error: t => say(t, "err"), held: () => card.S.held, hit
      });
      hit("run"); if (changed) hit("rerun");
      try { const r = await P.run(a, p); check(); idle(); say(">>>"); hit(r || "end"); } catch (e) { if (e !== my) throw e; }
    });
    stopB.addEventListener("click", () => { halt(); say(">>>"); hit("stop"); });
    $(".pg-copy").addEventListener("click", e => navigator.clipboard.writeText(P.code(p)).then(() => {
      e.target.textContent = "✓ הועתק"; setTimeout(() => { e.target.textContent = "📋 העתקה"; }, 1500);
    }).catch(() => {}));
    if (P.sound) $(".pg-sound").addEventListener("click", e => {
      card.S.sound = !card.S.sound; if (!card.S.sound) card.buzz(0);
      e.target.textContent = card.S.sound ? "🔊 צליל" : "🔇 צליל"; e.target.setAttribute("aria-pressed", card.S.sound);
    });
    container.querySelectorAll(".pg-opt").forEach(b => b.addEventListener("click", () => {
      halt(); card.reset(); p[b.dataset.k] = b.dataset.v; changed = true; paint();
      container.querySelectorAll(`.pg-opt[data-k="${b.dataset.k}"]`).forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    }));
    onGone(container, halt);
  };

  // ---------- Shell ----------
  const SHELLS = {
    hello: { parts: [], pre: ["MicroPython on ... ESP32", 'Type "help()" for more information.'],
      cmds: [['print("Hello")', "Hello"], ["2 + 3", "5"], ["10 * 10", "100"]] },
    card: { parts: ["scr", "btn", "buz"], pre: [">>> from card import *"],
      cmds: [['show("Hi!")', a => { a.screen(["Hi!"]); }],
             ["beep(880, 300)", a => { a.buzz(880); setTimeout(() => a.buzz(0), 300); }],
             ["pressed()", a => a.S.held ? "True" : "False"]] }
  };
  Widgets["shell"] = (container, cfg, done, alreadyDone) => {
    const P = SHELLS[cfg.id];
    container.innerHTML = `<div class="pc-stage pgs">
      <div class="pg-left"><pre class="pg-code pg-sh" dir="ltr" aria-live="polite" aria-label="Shell"></pre>
        <div class="pg-cmds" dir="ltr">${P.cmds.map(([c], i) => `<button type="button" class="btn ghost small" data-i="${i}"><code>${esc(c)}</code></button>`).join("")}</div></div>
      <div class="pc-panel"><div class="pc-task"></div>${P.parts.length ? CARD(P.parts) : ""}
        ${P.parts.includes("btn") ? `<button type="button" class="btn ghost small pg-hold" aria-pressed="false">להחזיק את הלחצן לחוץ</button>` : ""}
        <div class="pc-info">${cfg.intro || "לחצו על פקודה, והיא תרוץ על הכרטיס."}</div></div></div>`;
    const out = container.querySelector(".pg-sh");
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const card = makeCard(container, () => {});
    const rows = P.pre.slice();
    const paint = () => { out.textContent = rows.concat(">>> ").join("\n"); };
    paint();
    const hold = container.querySelector(".pg-hold"), vb = container.querySelector(".vc-btn");
    if (hold) hold.addEventListener("click", () => {
      card.S.held = !card.S.held; vb.classList.toggle("down", card.S.held); hold.setAttribute("aria-pressed", card.S.held);
      hold.textContent = card.S.held ? "לשחרר את הלחצן" : "להחזיק את הלחצן לחוץ";
    });
    container.querySelectorAll("[data-i]").forEach(b => b.addEventListener("click", () => {
      const [c, r] = P.cmds[+b.dataset.i], res = typeof r === "function" ? r(card) : r;
      rows.push(">>> " + c); if (res !== undefined) rows.push(res);
      while (rows.length > 9) rows.shift();
      paint();
      update(t => t.k === c + (res === "True" ? ":down" : ""));
    }));
    onGone(container, () => card.buzz(0));
  };

  // ---------- מה מסתתר מאחורי פקודה ----------
  const PEEK = [
    { c: "from card import *", task: "לחצו על השורה הראשונה", t: "הכרטיס מחפש קובץ בשם <code>card.py</code>, ומכיר את כל הפקודות שבו.", src: "# card.py\nfrom machine import Pin, PWM, SoftI2C\nimport time\nfrom pins import *\n..." },
    { c: 'show("Hi!")', task: "לחצו על <code>show</code>", t: "פקודה אחת שלנו מפעילה שלוש פקודות של המסך.", src: "def show(text, x=0, y=0):\n    if oled:\n        oled.fill(0)\n        oled.text(text, x, y)\n        oled.show()" },
    { c: "beep(880, 100)", task: "לחצו על <code>beep</code>", t: "פקודה אחת שלנו מפעילה ארבע פקודות: צליל, עוצמה, המתנה ושקט.", src: "def beep(freq=1000, ms=100):\n    buzzer.freq(freq)\n    buzzer.duty_u16(32768)\n    time.sleep_ms(ms)\n    buzzer.duty_u16(0)" }
  ];
  Widgets["peek"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = `<div class="pc-stage pgs"><div class="pg-left">
        <div class="pg-sh-t big">התוכנית שלנו</div>
        <div class="pk-lines" dir="ltr">${PEEK.map((x, i) => `<button type="button" class="pk-line" data-i="${i}">${esc(x.c)}</button>`).join("")}</div>
        <div class="pg-sh-t big">מתוך הספרייה <code>card.py</code></div><pre class="pg-code pk-src" dir="ltr"> </pre></div>
      <div class="pc-panel"><div class="pc-task"></div><div class="pc-info" aria-live="polite">לחצו על שורה בתוכנית, וראו איזה קוד היא מפעילה בתוך הספרייה.</div></div></div>`;
    const update = taskLine(container.querySelector(".pc-task"), PEEK.map((x, i) => ({ text: x.task, k: i })), done, alreadyDone);
    container.querySelectorAll(".pk-line").forEach(b => b.addEventListener("click", () => {
      const x = PEEK[+b.dataset.i];
      container.querySelectorAll(".pk-line").forEach(y => y.classList.toggle("sel", y === b));
      container.querySelector(".pk-src").textContent = x.src;
      container.querySelector(".pc-info").innerHTML = x.t;
      update(t => t.k === +b.dataset.i);
    }));
  };

  window.ProgKit = { PROGS };
})();
