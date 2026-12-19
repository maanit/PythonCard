// ===== הרכיבים של "משהו זז" =====
//   Widgets["mo-flip"]  — סרט של 8 תמונות עומדות. tasks: k = hand, slow, fast
//   Widgets["mo-steps"] — לולאה, שורה אחר שורה: מה בזיכרון ומה על המסך. tasks: k = one, three
//   Widgets["mo-run"]   — תוכנית עם תנועה, שמריצים ומשנים. config: id (ראו P), tasks: k (ראו check)
//   Widgets["mo-fix"]   — ארבע תקלות, ולכל אחת מתאימים תיקון (BUGS)
//   Widgets["mo-make"]  — בוחרים צורה, כיוון, מהירות וקיר, והקוד נכתב לבד. tasks: k = change, copy
// קוד ברירת המחדל של כל תוכנית ב-P (חוץ מ-trail) זהה לקבצים שב-classroom/lesson4/. משנים באחד — משנים גם בשני.
// דורש: ../esp32-inside/esp.js (EspKit), ../draw/font8x8.js, ../draw/oled.js (OledKit).

(function () {
  const { taskLine, shuffle } = EspKit;
  const { Oled, paint, copy, step, esc, SCREEN, PANEL } = OledKit;
  const SHOW_MS = 30;   // בערך הזמן שלוקח ל-oled.show() לשלוח את כל הנקודות. משתנה מכרטיס לכרטיס

  // ---------- קוד: m(v) מסמן מספר שאפשר לשנות ----------
  const m = v => `\u0001${v}\u0002`;
  const plain = list => list.join("\n").replace(/[\u0001\u0002]/g, "");
  const html = (list, on = -1) => list.map((l, i) =>
    `<span class="ln ${i === on ? "on" : ""} ${l ? "" : "gap"}">${esc(l).replace(/\u0001/g, '<b class="ol-n">').replace(/\u0002/g, "</b>") || " "}</span>`).join("");

  // ---------- צפצוף (כבוי עד שמדליקים) ----------
  let audio = null, sound = false;
  function tone(f, ms) {
    if (!sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const g = audio.createGain(), o = audio.createOscillator();
      g.gain.value = 0.04; g.connect(audio.destination);
      o.type = "square"; o.frequency.value = f; o.connect(g); o.start(); o.stop(audio.currentTime + ms / 1000);
    } catch (e) { /* אין שמע בדפדפן */ }
  }
  const soundText = () => sound ? "🔊 צליל" : "🔇 צליל";
  const SOUND = () => `<button type="button" class="btn ghost small" data-a="sound">${soundText()}</button>`;
  const flipSound = b => { sound = !sound; b.textContent = soundText(); tone(800, 60); };

  // מריץ tick() שוב ושוב, עם המתנה של ms() ביניהם. נעצר כשעוברים עמוד. tick מחזיר false כדי לעצור
  function runner(el, tick, ms, onState = () => { }) {
    let t = null;
    const stop = () => { clearTimeout(t); t = null; onState(false); };
    const loop = () => { if (!el.isConnected || tick() === false) { stop(); return; } t = setTimeout(loop, ms()); };
    return { start() { clearTimeout(t); t = setTimeout(loop, 0); onState(true); }, stop, get on() { return t !== null; } };
  }

  // ---------- 1. סרט של תמונות ----------
  const FILM = Array.from({ length: 8 }, (_, i) => [6 + i * 15, Math.round(44 - 36 * Math.sin(Math.PI * i / 7))]);
  const filmOps = i => [["line", 0, 56, 127, 56, 1], ["fill_rect", FILM[i][0], FILM[i][1], 10, 10, 1]];
  Widgets["mo-flip"] = (container, cfg, done, alreadyDone) => {
    let i = 0, speed = 0, turns = 0;
    const seen = new Set([0]), hit = new Set();
    container.innerHTML = `<div class="pc-stage pgs ol mo"><div class="pg-left">${SCREEN("תמונה אחת מתוך הסרט")}
        <div class="mo-film" dir="ltr">${FILM.map((_, n) => `<button type="button" data-f="${n}" aria-label="תמונה ${n + 1}">${SCREEN("תמונה " + (n + 1))}</button>`).join("")}</div></div>
      ${PANEL(`<div class="pg-bar"><button type="button" class="btn small" data-a="next">התמונה הבאה ←</button><button type="button" class="pg-opt" data-v="2">▶ לאט</button><button type="button" class="pg-opt" data-v="12">▶ מהר</button></div>
        <div class="pc-info" aria-live="polite"></div>`)}</div>`;
    const cv = container.querySelector("canvas"), info = container.querySelector(".pc-info"), thumbs = [...container.querySelectorAll("[data-f]")];
    thumbs.forEach((b, n) => {   // קטן מכדי לראות נקודות: מציירים צורות מלאות
      const cv = b.querySelector("canvas"), g = cv.getContext("2d");
      cv.width = 128; cv.height = 64; g.fillStyle = "#7dd3fc";
      g.fillRect(0, 56, 128, 2); g.fillRect(...FILM[n], 12, 12);
    });
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const draw = () => {
      paint(cv, new Oled().run(filmOps(i)));
      thumbs.forEach((b, n) => b.classList.toggle("on", n === i));
      container.querySelectorAll("[data-v]").forEach(b => b.classList.toggle("on", +b.dataset.v === speed));
      const t = speed ? `${speed} תמונות בשנייה. ${speed > 5 ? "העין מחברת אותן לתנועה." : "עוד רואים קפיצה מתמונה לתמונה."}` : `תמונה ${i + 1} מתוך 8. כל תמונה עומדת במקום.`;
      if (info.textContent !== t) info.textContent = t;
    };
    const test = () => step(update, t => hit.has(t.k));
    const run = runner(container, () => {
      i = (i + 1) % 8; draw();
      if (++turns >= 8) { hit.add(speed > 5 ? "fast" : "slow"); test(); }
    }, () => 1000 / (speed || 1));
    container.querySelector(".ol").addEventListener("click", e => {
      const b = e.target.closest("[data-a], [data-v], [data-f]"); if (!b) return;
      if (b.dataset.v) { speed = +b.dataset.v; turns = 0; draw(); run.start(); return; }
      run.stop(); speed = 0;
      i = b.dataset.f ? +b.dataset.f : (i + 1) % 8;
      seen.add(i); draw();
      if (seen.size === 8) { hit.add("hand"); test(); }
    });
    draw();
  };

  // ---------- 2. לולאה, שורה אחר שורה ----------
  Widgets["mo-steps"] = (container, cfg, done, alreadyDone) => {
    const CODE = ["x = 0", "while True:", "    oled.fill(0)", "    oled.fill_rect(x, 27, 10, 10, 1)", "    oled.show()", "    x = x + 10"];
    let x, pc, round, mem, scr;
    container.innerHTML = `<div class="pc-stage pgs ol mo"><div class="pg-left"><div class="ol-two"><div><b>🧠 בזיכרון של הכרטיס</b>${SCREEN("הציור שבזיכרון")}</div><div><b>📺 על המסך</b>${SCREEN("מה שרואים על המסך")}</div></div>
        <pre class="pg-code" dir="ltr"></pre></div>
      ${PANEL(`<div class="ol-xy"><span dir="ltr">x = <b class="mo-x"></b></span><span class="mo-rounds">סיבובים: <b></b></span></div>
        <div class="pg-bar"><button type="button" class="btn small" data-a="next">▶ השורה הבאה</button><button type="button" class="btn ghost small" data-a="round">⏩ סיבוב שלם</button><button type="button" class="btn ghost small" data-a="again">⟲ מההתחלה</button></div>
        <div class="pc-info" aria-live="polite"></div>`)}</div>`;
    const [c1, c2] = container.querySelectorAll("canvas"), pre = container.querySelector(".pg-code"), info = container.querySelector(".pc-info");
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const draw = say => {
      paint(c1, mem); paint(c2, scr); pre.innerHTML = html(CODE, pc);
      container.querySelector(".mo-x").textContent = x;
      container.querySelector(".mo-rounds b").textContent = round;
      info.textContent = say;
    };
    const reset = () => { x = 0; pc = 0; round = 0; mem = new Oled(); scr = new Oled(); draw("x מתחיל ב-0. הלולאה תחזור על ארבע השורות שבתוכה שוב ושוב."); };
    const one = () => {
      pc = pc >= 5 ? 2 : pc + 1;
      let say = "מתחילים את הלולאה.";
      if (pc === 2) { mem.fill(0); say = "מוחקים את הזיכרון. על המסך עוד לא השתנה כלום."; }
      if (pc === 3) { mem.fill_rect(x, 27, 10, 10, 1); say = `מציירים בזיכרון ריבוע, במקום שבו x הוא ${x}.`; }
      if (pc === 4) { scr.b.set(mem.b); say = "מציגים. עכשיו רואים את הריבוע במקום החדש."; }
      if (pc === 5) { x += 10; round++; say = "x גדל ב-10. חוזרים לתחילת הלולאה."; }
      draw(say);
      if (pc === 5) step(update, t => round >= (t.k === "one" ? 1 : 3));
    };
    container.querySelector(".pg-bar").addEventListener("click", e => {
      const a = e.target.closest("[data-a]"); if (!a) return;
      if (a.dataset.a === "again" || round >= 12) reset();
      else if (a.dataset.a === "next") one();
      else do one(); while (pc !== 5);
    });
    reset();
  };

  // ---------- 3. תוכניות שמריצים ----------
  // code(p): שורות. opts: שם → [תווית, אפשרויות, התחלה, rtl]. init(p): המשתנים.
  // frame(s, p): סיבוב אחד — מחזיר מה מציירים, ואז מעדכן את המשתנים.
  // show: אילו משתנים להציג. check: k של משימה → תנאי. from: להציג רק מהשורה הזאת (ההעתקה תמיד מעתיקה הכול)
  const HEAD = ["from card import *", ""];
  const box = (x, y = 27) => [["fill", 0], ["fill_rect", x, y, 10, 10, 1]];
  const P = {
    trail: {
      code: p => [...(p.f === "before" ? [m("oled.fill(0)")] : []), "x = 0", "while True:", ...(p.f === "in" ? ["    " + m("oled.fill(0)")] : []), "    oled.fill_rect(x, 27, 10, 10, 1)", "    oled.show()", "    x = x + 2"],
      opts: { f: ["המחיקה", [["in", "בתוך הלולאה"], ["none", "אין"], ["before", "לפני הלולאה"]], "in", true] },
      init: () => ({ x: 0 }), show: ["x"],
      frame: (s, p) => { const o = box(s.x).slice(p.f === "in" ? 0 : 1); s.x += 2; return o; },
      end: s => s.x > 127,
      say: (s, p) => p.f === "in" ? "לפני כל ציור המסך מתנקה, ורואים ריבוע אחד." : "אף שורה לא מוחקת את הריבועים הקודמים, ונשאר שובל.",
      check: { none: (s, p) => p.f === "none" && s.x > 60, before: (s, p) => p.f === "before" && s.x > 60, in: (s, p) => p.f === "in" && s.x > 60 }
    },
    move: {
      file: "move.py",
      code: () => [...HEAD, "x = 0", "while True:", "    oled.fill(0)", "    oled.fill_rect(x, 27, 10, 10, 1)", "    oled.show()", "    x = x + 2", "    time.sleep(0.02)"],
      init: () => ({ x: 0 }), show: ["x"], wait: () => 20,
      frame: s => { const o = box(s.x); s.x += 2; return o; },
      say: s => s.x > 129 ? "המסך ריק, אבל התוכנית עוד רצה. הסתכלו על x." : "בכל סיבוב x גדל ב-2.",
      check: { out: s => s.x > 129, far: s => s.x > 160 }
    },
    speed: {
      file: "speed.py",
      code: p => [...HEAD, `STEP = ${m(p.a)}`, `WAIT = ${m(p.w)}`, "", "x = 0", "while True:", "    oled.fill(0)", "    oled.fill_rect(x, 27, 10, 10, 1)", "    oled.show()", "    x = x + STEP", "    time.sleep(WAIT)"],
      opts: { a: ["הצעד: STEP", [[1, "1"], [2, "2"], [4, "4"], [8, "8"], [16, "16"]], 2], w: ["ההמתנה: WAIT", [[0, "0"], [0.02, "0.02"], [0.1, "0.1"], [0.3, "0.3"]], 0.02] },
      init: () => ({ x: 0, n: 0 }), show: ["x"], wait: p => p.w * 1000,
      frame: (s, p) => { const o = box(s.x); s.x += p.a; s.n++; if (s.x > 127) s.time = s.n * (SHOW_MS + p.w * 1000) / 1000; return o; },
      end: s => s.x > 127,
      say: s => s.time ? `הריבוע עבר את המסך ב-${s.n} צעדים, בערך ${s.time.toFixed(1)} שניות.` : "מודדים כמה זמן לוקח לעבור את המסך.",
      check: { fast: s => s.time < 2, jumpy: (s, p) => s.time && p.a >= 8 && p.w >= 0.1, smooth: (s, p) => s.time && p.a <= 2 && p.w <= 0.02 }
    },
    around: {
      file: "around.py",
      code: p => [...HEAD, "x = 0", "while True:", "    oled.fill(0)", "    oled.fill_rect(x, 27, 10, 10, 1)", "    oled.show()", "    x = x + 2", "    if x > 127:", `        x = ${m(p.b)}`],
      opts: { b: ["לאן x חוזר", [[0, "0"], [50, "50"], [-10, "-10"]], 0] },
      init: () => ({ x: 0, n: 0 }), show: ["x"],
      frame: (s, p) => { const o = box(s.x); s.x += 2; s.n++; if (s.x > 127) { s.x = p.b; s.back = s.n; } return o; },
      say: (s, p) => !s.back ? "מחכים ש-x יעבור את 127." : p.b === 0 ? "חזר, אבל הופיע כולו בבת אחת." : p.b === 50 ? "חזר אל אמצע המסך." : "נכנס לאט מהצד, כאילו בא מבחוץ.",
      check: { back: s => !!s.back, slide: (s, p) => p.b === -10 && !!s.back && s.n - s.back > 8 }
    },
    bounce: {
      file: "bounce.py", sound: true,
      code: p => [...HEAD, "x = 0", "dx = 2", "while True:", "    oled.fill(0)", "    oled.fill_rect(x, 27, 10, 10, 1)", "    oled.show()", "    x = x + dx", `    if x <= 0 or x >= ${m(p.w)}:`, "        dx = -dx", "        beep(800, 20)"],
      opts: { w: ["איפה להסתובב מימין", [[100, "100"], [127, "127"], [118, "118"]], 127] },
      init: () => ({ x: 0, dx: 2 }), show: ["x", "dx"],
      frame: (s, p) => { const o = box(s.x); s.x += s.dx; if (s.x <= 0 || s.x >= p.w) { s.dx = -s.dx; s.beep = [800, 20]; if (s.dx < 0) s.right = true; } return o; },
      say: (s, p) => !s.right ? "dx חיובי: הולכים ימינה." : p.w === 127 ? "הסתובב מאוחר מדי: הוא כבר יצא מהמסך." : p.w === 100 ? "הסתובב מוקדם מדי, לפני הקיר." : "נגע בקיר בדיוק, והסתובב.",
      check: { turn: s => !!s.right, exact: (s, p) => !!s.right && p.w === 118 }
    },
    ball: {
      file: "ball.py",
      code: p => [...HEAD, "x = 64", "y = 20", `dx = ${m(p.a)}`, `dy = ${m(p.b)}`, "while True:", "    oled.fill(0)", "    oled.fill_rect(x, y, 6, 6, 1)", "    oled.show()", "    x = x + dx", "    y = y + dy", "    if x <= 0 or x >= 122:", "        dx = -dx", "    if y <= 0 or y >= 58:", "        dy = -dy"],
      opts: { a: ["dx בהתחלה", [[0, "0"], [1, "1"], [2, "2"], [3, "3"]], 2], b: ["dy בהתחלה", [[0, "0"], [1, "1"], [2, "2"], [3, "3"]], 0] },
      init: p => ({ x: 64, y: 20, dx: p.a, dy: p.b, hit: 0 }), show: ["x", "y", "dx", "dy"],
      frame: s => {
        const o = [["fill", 0], ["fill_rect", s.x, s.y, 6, 6, 1]];
        s.x += s.dx; s.y += s.dy;
        if (s.x <= 0 || s.x >= 122) s.dx = -s.dx;
        if (s.y <= 0 || s.y >= 58) { s.dy = -s.dy; s.hit++; }
        return o;
      },
      say: (s, p) => !p.a && !p.b ? "dx ו-dy הם 0: הכדור עומד." : !p.b ? "dy הוא 0, ולכן y לא משתנה." : !p.a ? "dx הוא 0: רק למעלה ולמטה." : p.b > p.a ? "dy גדול מ-dx: מסלול תלול." : "גם x וגם y משתנים: הכדור נע באלכסון.",
      check: { diag: (s, p) => p.a > 0 && p.b > 0 && s.hit > 0, down: (s, p) => !p.a && s.hit > 0, steep: (s, p) => p.a > 0 && p.b > p.a && s.hit > 0 }
    },
    catch: {
      file: "catch.py", sound: true, button: true, from: "if pressed():",
      code: () => [...HEAD, "x = 0", "dx = 2", "score = 0", "while True:", "    oled.fill(0)", "    oled.text(str(score), 0, 0, 1)", "    oled.rect(49, 22, 30, 20, 1)", "    oled.fill_rect(x, 27, 10, 10, 1)", "    oled.show()", "    x = x + dx", "    if x <= 0 or x >= 118:", "        dx = -dx",
        "    if pressed():", "        if x >= 49 and x <= 69:", "            score = score + 1", "            beep(1000, 50)", "        else:", "            beep(200, 200)", "        while pressed():", "            pass"],
      init: () => ({ x: 0, dx: 2, score: 0, miss: 0 }), show: ["x", "score"],
      frame: s => {
        const o = [["fill", 0], ["text", String(s.score), 0, 0, 1], ["rect", 49, 22, 30, 20, 1], ["fill_rect", s.x, 27, 10, 10, 1]];
        s.x += s.dx; if (s.x <= 0 || s.x >= 118) s.dx = -s.dx;
        if (s.press) {
          s.press = false;
          if (s.x >= 49 && s.x <= 69) { s.score++; s.beep = [1000, 50]; s.last = `בפנים! x היה ${s.x}.`; } else { s.miss++; s.beep = [200, 200]; s.last = `בחוץ: x היה ${s.x}.`; }
        }
        return o;
      },
      say: s => s.last || "מריצים, ולוחצים על הלחצן העגול כשהריבוע בתוך המסגרת.",
      check: { miss: s => s.miss > 0, hit: s => s.score >= 3 }
    }
  };
  const defaults = opts => Object.fromEntries(Object.entries(opts || {}).map(([k, v]) => [k, v[2]]));
  const row = (k, [label, list, , rtl]) => `<div class="pg-set"><span>${label}</span><span class="pg-opts" ${rtl ? "" : `dir="ltr"`}>${list.map(([v, t]) => `<button type="button" class="pg-opt" data-o="${k}" data-val="${v}">${t}</button>`).join("")}</span></div>`;
  const marks = (el, p) => el.querySelectorAll("[data-o]").forEach(b => b.classList.toggle("on", String(p[b.dataset.o]) === b.dataset.val));

  Widgets["mo-run"] = (container, cfg, done, alreadyDone) => {
    const D = P[cfg.id], p = defaults(D.opts), o = new Oled();
    let s, held = false;
    container.innerHTML = `<div class="pc-stage pgs ol mo"><div class="pg-left">${SCREEN("המסך של הכרטיס, בזמן שהתוכנית רצה")}
        <div class="mo-bar"><button type="button" class="btn small" data-a="run">▶ הרצה</button><span class="mo-vals" dir="ltr"></span>
          ${D.button ? `<button type="button" class="vc-btn" aria-label="הלחצן שעל הכרטיס"></button>` : ""}${D.sound ? SOUND() : ""}</div>
        ${D.opts ? `<div class="pg-sets">${Object.entries(D.opts).map(([k, v]) => row(k, v)).join("")}</div>` : ""}</div>
      ${PANEL(`<div class="ol-codebox"><pre class="pg-code" dir="ltr"></pre>${D.file ? `<button type="button" class="btn ghost small pg-copy">📋 העתקה</button>` : ""}</div><div class="pc-info" aria-live="polite"></div>`)}</div>`;
    const cv = container.querySelector("canvas"), pre = container.querySelector(".pg-code"), info = container.querySelector(".pc-info"), vals = container.querySelector(".mo-vals"), go = container.querySelector("[data-a=run]");
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const draw = () => {
      paint(cv, o);
      vals.innerHTML = D.show.map(k => `<span>${k} = <b>${s[k]}</b></span>`).join("");
      const t = D.say(s, p); if (info.textContent !== t) info.textContent = t;
    };
    const reset = () => {
      s = D.init(p); o.fill(0); held = false;
      const list = D.code(p), i = D.from ? list.findIndex(l => l.includes(D.from)) : 0;
      pre.innerHTML = html(D.from ? ["    # ...", ...list.slice(i)] : list);
      marks(container, p); draw();
    };
    const run = runner(container, () => {
      if (held && !s.press) return true;   // while pressed(): pass
      o.run(D.frame(s, p)); draw();
      if (s.beep) { tone(...s.beep); s.beep = null; }
      step(update, t => D.check[t.k](s, p));
      return !(D.end && D.end(s));
    }, () => SHOW_MS + (D.wait ? D.wait(p) : 0), on => { go.textContent = on ? "■ עצירה" : "▶ הרצה"; });
    container.querySelector(".ol").addEventListener("click", e => {
      const b = e.target.closest("[data-a], [data-o], .pg-copy"); if (!b) return;
      if (b.matches(".pg-copy")) { copy(plain(D.code(p)), b); return; }
      if (b.dataset.a === "sound") { flipSound(b); return; }
      if (b.dataset.a === "run" && run.on) { run.stop(); return; }
      if (b.dataset.o) p[b.dataset.o] = D.opts[b.dataset.o][1].find(x => String(x[0]) === b.dataset.val)[0];
      reset(); run.start();
    });
    const vb = container.querySelector(".vc-btn");
    if (vb) {
      const down = e => { e.preventDefault(); if (held || !run.on) return; held = true; s.press = true; vb.classList.add("down"); };
      const up = () => { held = false; vb.classList.remove("down"); };
      vb.addEventListener("pointerdown", down);
      ["pointerup", "pointerleave", "pointercancel", "blur"].forEach(t => vb.addEventListener(t, up));
      vb.addEventListener("keydown", e => { if (e.key === " " || e.key === "Enter") down(e); });
      vb.addEventListener("keyup", up);
      vb.addEventListener("contextmenu", e => e.preventDefault());
    }
    reset();
  };

  // ---------- 4. מה השתבש? ----------
  // bad(n): מה מציירים בסיבוב n. clear(n): מתי מתחילים מחדש (רק בשובל). slow: המתנה בין סיבובים
  const LOOP = ["    oled.fill(0)", "    oled.fill_rect(x, 27, 10, 10, 1)", "    oled.show()"];
  const BUGS = [
    { see: "הריבוע משאיר אחריו שובל.", code: ["oled.fill(0)", "x = 0", "while True:", ...LOOP.slice(1), "    x = x + 2"],
      fix: "להעביר שורה אחת אל תוך הלולאה", why: "המחיקה רצה רק פעם אחת, בהתחלה. צריך למחוק לפני כל ציור.", bad: n => [["fill_rect", n % 90 * 2, 27, 10, 10, 1]], clear: n => n % 90 === 0 },
    { see: "הריבוע לא זז בכלל.", code: ["while True:", "    x = 0", ...LOOP, "    x = x + 2"],
      fix: "להוציא שורה אחת מהלולאה, אל לפניה", why: "x חזר ל-0 בתחילת כל סיבוב. ההתחלה צריכה לרוץ פעם אחת, לפני הלולאה.", bad: () => box(0) },
    { see: "הריבוע יוצא מהמסך ולא חוזר.", code: ["x = 0", "while True:", ...LOOP, "    x = x + 2"],
      fix: "להוסיף תנאי (if) שבודק את x", why: "בלי תנאי, x גדל בלי סוף. התנאי מחזיר אותו להתחלה אחרי 127.", bad: n => box(n % 110 * 2) },
    { see: "הריבוע קופץ, וקשה לעקוב אחריו.", code: ["x = 0", "while True:", ...LOOP, "    x = x + 40", "    if x > 127:", "        x = -10"],
      fix: "להקטין את המספר שמוסיפים ל-x", why: "צעד של 40 נקודות הוא בערך שליש מהמסך. צעד של 2 נראה חלק.", bad: n => box([0, 40, 80, 120, -10, 30, 70, 110][n % 8]), slow: 120 }
  ];
  Widgets["mo-fix"] = (container, cfg, done, alreadyDone) => {
    const ALL = BUGS.length, order = shuffle(BUGS.map((_, i) => i)), FIRST = "קראו את הקוד, ובחרו תיקון.";
    let cur = alreadyDone ? ALL - 1 : 0, n = 0, good = !!alreadyDone;
    container.innerHTML = `<div class="pc-stage pgs ol mo"><div class="pg-left">${SCREEN("המסך עם התקלה")}<div class="mo-see" aria-live="polite"></div></div>
      ${PANEL(`<pre class="pg-code" dir="ltr"></pre><div class="mo-fixes">${order.map(i => `<button type="button" class="pg-opt" data-x="${i}" ${alreadyDone ? "disabled" : ""}>🔧 ${BUGS[i].fix}</button>`).join("")}</div><div class="pc-info" aria-live="polite">${alreadyDone ? "✓ כל התקלות תוקנו." : FIRST}</div>`)}</div>`;
    const cv = container.querySelector("canvas"), pre = container.querySelector(".pg-code"), see = container.querySelector(".mo-see"), info = container.querySelector(".pc-info"), o = new Oled();
    const update = taskLine(container.querySelector(".pc-task"), BUGS.map((_, i) => ({ text: `תקלה ${i + 1}: איזה תיקון מתאים?` })), done, alreadyDone);
    const show = () => {
      n = 0; o.fill(0); pre.innerHTML = html(BUGS[cur].code);
      see.innerHTML = good ? `<span>✓ כך זה נראה אחרי התיקון</span>${cur < ALL - 1 ? `<button type="button" class="btn small" data-a="next">לתקלה הבאה ←</button>` : ""}` : `<span>${BUGS[cur].see}</span>`;
    };
    const run = runner(container, () => {
      const b = BUGS[cur];
      if (good) o.run(box(n * 2 % 138 - 10)); else { if (b.clear && b.clear(n)) o.fill(0); o.run(b.bad(n)); }
      n++; paint(cv, o);
    }, () => !good && BUGS[cur].slow || SHOW_MS);
    container.querySelector(".ol").addEventListener("click", e => {
      const b = e.target.closest("[data-x], [data-a]"); if (!b) return;
      if (b.dataset.a) { cur++; good = false; info.textContent = FIRST; show(); return; }
      if (good || b.disabled) return;
      if (+b.dataset.x !== cur) { info.textContent = "התיקון הזה לא יפתור את מה שרואים על המסך. עברו על הקוד, סיבוב אחר סיבוב."; return; }
      b.disabled = true; good = true;
      info.textContent = "✓ " + BUGS[cur].why;
      show(); step(update, () => true);
    });
    show(); run.start();
  };

  // ---------- 5. התנועה שלכם ----------
  // צורה: תווית, רוחב, גובה, פקודות. [x, 4] = "x + 4"
  const SHAPES = {
    box: ["■ ריבוע", 10, 10, (x, y) => [["fill_rect", x, y, 10, 10, 1]]],
    face: ["☺ פרצוף", 16, 16, (x, y) => [["rect", x, y, 16, 16, 1], ["fill_rect", [x, 4], [y, 4], 2, 2, 1], ["fill_rect", [x, 10], [y, 4], 2, 2, 1], ["line", [x, 4], [y, 11], [x, 11], [y, 11], 1]]],
    word: ["המילה HI", 16, 8, (x, y) => [["text", "HI", x, y, 1]]]
  };
  const MAKE = {
    shape: ["צורה", Object.entries(SHAPES).map(([k, v]) => [k, v[0]]), "box", true],
    dir: ["כיוון", [["x", "לרוחב"], ["y", "לגובה"], ["xy", "באלכסון"]], "x", true],
    v: ["צעד", [[1, "1"], [2, "2"], [4, "4"]], 2],
    wall: ["בקצה המסך", [["around", "חוזר מהצד השני"], ["bounce", "קופץ"]], "around", true],
    snd: ["צפצוף בקצה", [[0, "בלי"], [1, "עם"]], 0, true]
  };
  // הצירים שזזים: שם, גודל הצורה, גודל המסך
  const axes = p => { const [, w, h] = SHAPES[p.shape]; return [["x", w, 128], ["y", h, 64]].filter(a => p.dir.includes(a[0])); };
  function makeCode(p) {
    const A = axes(p), py = v => Array.isArray(v) ? `${v[0]} + ${v[1]}` : v === "HI" ? `"HI"` : v;
    const out = [...HEAD, "x = 56", "y = 24", ...A.map(([a]) => `d${a} = ${m(p.v)}`), "while True:", "    oled.fill(0)",
      ...SHAPES[p.shape][3]("x", "y").map(([f, ...a]) => `    oled.${f}(${a.map(py).join(", ")})`), "    oled.show()"];
    A.forEach(([a, size, max]) => {
      out.push(`    ${a} = ${a} + d${a}`);
      if (p.wall === "bounce") out.push(`    if ${a} <= 0 or ${a} >= ${max - size}:`, `        d${a} = -d${a}`);
      else out.push(`    if ${a} > ${max - 1}:`, `        ${a} = -${size}`);
      if (p.snd) out.push("        beep(800, 20)");
    });
    return out;
  }
  const makeInit = p => ({ x: 56, y: 24, dx: p.v, dy: p.v });
  function makeFrame(s, p) {
    const num = v => Array.isArray(v) ? s[v[0]] + v[1] : v === "x" || v === "y" ? s[v] : v;
    const o = [["fill", 0], ...SHAPES[p.shape][3]("x", "y").map(([f, ...a]) => [f, ...a.map(num)])];
    axes(p).forEach(([a, size, max]) => {
      s[a] += s["d" + a];
      if (p.wall === "bounce") { if (s[a] > 0 && s[a] < max - size) return; s["d" + a] *= -1; }
      else { if (s[a] <= max - 1) return; s[a] = -size; }
      if (p.snd) s.beep = [800, 20];
    });
    return o;
  }
  Widgets["mo-make"] = (container, cfg, done, alreadyDone) => {
    const p = defaults(MAKE), o = new Oled(), changed = new Set(), hit = new Set();
    let s;
    container.innerHTML = `<div class="pc-stage pgs ol mo mo-mk"><div class="pg-left">${SCREEN("התנועה שבחרתם")}
        <div class="pg-sets">${Object.entries(MAKE).map(([k, v]) => row(k, v)).join("")}</div></div>
      ${PANEL(`<pre class="pg-code" dir="ltr"></pre><div class="pg-bar"><button type="button" class="btn small" data-a="copy">📋 העתקת הקוד</button>${SOUND()}</div><div class="pc-info" aria-live="polite">כל בחירה משנה את הקוד. איזו שורה השתנתה?</div>`)}</div>`;
    const cv = container.querySelector("canvas"), pre = container.querySelector(".pg-code"), info = container.querySelector(".pc-info");
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const test = () => step(update, t => hit.has(t.k));
    const reset = () => { s = makeInit(p); o.fill(0); pre.innerHTML = html(makeCode(p)); marks(container, p); };
    const run = runner(container, () => { o.run(makeFrame(s, p)); paint(cv, o); if (s.beep) { tone(...s.beep); s.beep = null; } }, () => SHOW_MS);
    container.querySelector(".ol").addEventListener("click", e => {
      const b = e.target.closest("[data-a], [data-o]"); if (!b) return;
      if (b.dataset.a === "sound") { flipSound(b); return; }
      if (b.dataset.a === "copy") { copy(plain(makeCode(p)), b, () => { hit.add("copy"); info.textContent = "פתחו ב-Thonny קובץ חדש, הדביקו (Ctrl+V) ולחצו ▶."; test(); }); return; }
      const k = b.dataset.o, v = MAKE[k][1].find(x => String(x[0]) === b.dataset.val)[0];
      if (p[k] === v) return;
      p[k] = v; changed.add(k); reset();
      if (changed.size >= 3) hit.add("change");
      test();
    });
    reset(); run.start();
  };

  window.MotionKit = { P, defaults, plain, MAKE, makeCode, makeInit, makeFrame };   // לבדיקות
})();
