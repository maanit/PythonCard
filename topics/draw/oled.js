// ===== רכיבים ליישום "מציירים על המסך" =====
//   Widgets["ol-zoom"]  — זכוכית מגדלת מעל המסך: רואים את הנקודות, מדליקים ומכבים. tasks: k = move, on3, off
//   Widgets["ol-point"] — לוחצים על נקודה ורואים את הכתובת שלה. tasks: at [x, y] (קרוב עד 2), או x / y: לפחות
//   Widgets["ol-code"]  — תוכנית קצרה עם מספרים שאפשר לשנות, והציור משתנה מיד. config: id (ראו DRAWS), tasks: k
//   Widgets["ol-steps"] — שורה אחר שורה: מה בזיכרון ומה על המסך. tasks: k = end, nofill
//   Widgets["ol-match"] — איזה ציור שייך לכל קוד (MATCH)
//   Widgets["ol-make"]  — מציירים בעצמנו, והקוד נכתב לבד. tasks: k = three, text, copy
// הפקודות של המסך המדומה (Oled) עובדות כמו ב-MicroPython: אותו חישוב של קו (modframebuf.c) ואותו גופן (font8x8.js).
// הקוד ב-DRAWS זהה לקבצים שב-classroom/lesson3/ (בלי שורות ההסבר שבראש הקובץ). משנים באחד — משנים גם בשני.
// דורש: ../esp32-inside/esp.js (EspKit), ועיצוב מ-../first-programs/prog.css ו-draw.css. השאלה נכנסת ל-.pc-panel (into).

(function () {
  const { taskLine } = EspKit;
  const W = 128, H = 64;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // מקדם משימה אחת לכל היותר בכל פעולה
  const step = (update, ok) => { let once = true; update(t => { if (!once || !ok(t)) return false; once = false; return true; }); };

  // ---------- המסך המדומה ----------
  class Oled {
    constructor() { this.b = new Uint8Array(W * H); }
    fill(c) { this.b.fill(c); }
    pixel(x, y, c) { if (x >= 0 && x < W && y >= 0 && y < H) this.b[y * W + x] = c; }
    get(x, y) { return this.b[y * W + x]; }
    fill_rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.pixel(i, j, c); }
    rect(x, y, w, h, c) {
      this.fill_rect(x, y, w, 1, c); this.fill_rect(x, y + h - 1, w, 1, c);
      this.fill_rect(x, y, 1, h, c); this.fill_rect(x + w - 1, y, 1, h, c);
    }
    line(x1, y1, x2, y2, c) {
      let dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1), sx = x2 > x1 ? 1 : -1, sy = y2 > y1 ? 1 : -1, x = x1, y = y1;
      const steep = dy > dx;
      if (steep) { [x, y] = [y, x]; [dx, dy] = [dy, dx]; [sx, sy] = [sy, sx]; }
      let e = 2 * dy - dx;
      for (let i = 0; i < dx; i++) {
        if (steep) this.pixel(y, x, c); else this.pixel(x, y, c);
        while (e >= 0) { y += sy; e -= 2 * dx; }
        x += sx; e += 2 * dy;
      }
      this.pixel(x2, y2, c);
    }
    text(s, x, y, c = 1) {
      for (const ch of String(s)) {
        let k = ch.charCodeAt(0); if (k < 32 || k > 127) k = 127;
        for (let j = 0; j < 8; j++, x++) for (let b = OLED_FONT[(k - 32) * 8 + j], i = y; b; b >>= 1, i++) if (b & 1) this.pixel(x, i, c);
      }
    }
    run(ops) { ops.forEach(([f, ...a]) => this[f](...a)); return this; }
  }
  const K = 8;   // כל נקודה של המסך: 8×8 בקנבס, כדי שיראו את הרווחים ביניהן
  function paint(cv, o, mark) {
    if (cv.width !== W * K) { cv.width = W * K; cv.height = H * K; }
    const g = cv.getContext("2d");
    g.fillStyle = "#020617"; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = "#7dd3fc";
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (o.get(x, y)) g.fillRect(x * K, y * K, K - 1, K - 1);
    if (mark) mark(g);
  }
  // קווי עזר אל נקודה, והנקודה עצמה
  const cross = (x, y) => g => {
    g.fillStyle = "#38bdf855"; g.fillRect(0, y * K, x * K, K); g.fillRect(x * K, 0, K, y * K);
    g.fillStyle = "#fff"; g.fillRect((x - 1) * K, (y - 1) * K, K * 3, K * 3);
    g.fillStyle = "#0284c7"; g.fillRect(x * K, y * K, K, K);
  };
  const SCREEN = (label, cls = "") => `<div class="ol-scr ${cls}"><canvas role="img" aria-label="${label}"></canvas></div>`;
  const at = (cv, e) => {
    const r = cv.getBoundingClientRect();
    return [clamp(Math.floor((e.clientX - r.left) / r.width * W), 0, W - 1), clamp(Math.floor((e.clientY - r.top) / r.height * H), 0, H - 1)];
  };
  // גרירה על המסך (עכבר ואצבע): fn("down" / "move" / "up" / "cancel", x, y)
  function drag(cv, fn) {
    let on = false;
    cv.addEventListener("pointerdown", e => {
      e.preventDefault(); on = true;
      try { cv.setPointerCapture(e.pointerId); } catch (x) { /* אירוע מדומה, בבדיקות */ }
      fn("down", ...at(cv, e));
    });
    cv.addEventListener("pointermove", e => { if (on) fn("move", ...at(cv, e)); });
    cv.addEventListener("pointerup", e => { if (on) { on = false; fn("up", ...at(cv, e)); } });
    cv.addEventListener("pointercancel", () => { if (on) { on = false; fn("cancel"); } });
  }
  const PANEL = inner => `<div class="pc-panel"><div class="pc-task"></div>${inner}</div>`;
  const lines = (list, on = -1) => list.map((l, i) => `<span class="ln ${i === on ? "on" : ""} ${l ? "" : "gap"}">${l || " "}</span>`).join("");

  function copy(text, btn, then) {
    const was = btn.textContent;
    const ok = () => { btn.textContent = "✓ הועתק"; setTimeout(() => { btn.textContent = was; }, 1500); if (then) then(); };
    const old = () => {   // דפדפן שלא מרשה (למשל בתוך גוגל סייט)
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      let r = false; try { r = document.execCommand("copy"); } catch (e) { /* חסום */ }
      ta.remove();
      if (r) ok(); else { btn.textContent = "לא הועתק. סמנו את הקוד ו-Ctrl+C"; if (then) then(); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, old); else old();
  }

  // ---------- 1. זכוכית מגדלת ----------
  Widgets["ol-zoom"] = (container, cfg, done, alreadyDone) => {
    const ZW = 16, ZH = 10;
    const o = new Oled().run([["text", "HELLO", 12, 10, 1], ["line", 0, 56, 127, 56, 1], ["rect", 76, 28, 34, 28, 1],
      ["line", 70, 28, 93, 8, 1], ["line", 93, 8, 116, 28, 1], ["line", 70, 28, 116, 28, 1], ["rect", 88, 42, 10, 14, 1]]);
    let zx = 86, zy = 38, lit = 0;
    const hit = new Set();
    container.innerHTML = `<div class="pc-stage pgs ol"><div class="pg-left">${SCREEN("המסך של הכרטיס, ועליו בית והמילה HELLO")}<div class="pg-note">לחצו או גררו על המסך כדי להזיז את הזכוכית.</div></div>
      ${PANEL(`<div class="ol-zoom" dir="ltr" style="--zw:${ZW}">${Array.from({ length: ZW * ZH }, (_, i) => `<button type="button" data-c="${i}" aria-label="נקודה"></button>`).join("")}</div>
        <div class="pg-note">כך זה נראה מקרוב. לחיצה על נקודה מדליקה או מכבה אותה.</div>`)}</div>`;
    const cv = container.querySelector("canvas"), cells = [...container.querySelectorAll("[data-c]")];
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const draw = () => {
      paint(cv, o, g => { g.strokeStyle = "#fff"; g.lineWidth = 8; g.strokeRect(zx * K - 4, zy * K - 4, ZW * K + 8, ZH * K + 8); });
      cells.forEach((c, i) => c.classList.toggle("on", !!o.get(zx + i % ZW, zy + Math.floor(i / ZW))));
    };
    drag(cv, (t, x, y) => {
      if (t === "cancel") return;
      zx = clamp(x - ZW / 2, 0, W - ZW); zy = clamp(y - ZH / 2, 0, H - ZH); draw();
      if (t === "up" && zx < 48 && zx + ZW > 16 && zy < 16 && zy + ZH > 12) { hit.add("move"); step(update, k => hit.has(k.k)); }
    });
    container.querySelector(".ol-zoom").addEventListener("click", e => {
      const c = e.target.closest("[data-c]"); if (!c) return;
      const i = +c.dataset.c, x = zx + i % ZW, y = zy + Math.floor(i / ZW), v = o.get(x, y) ? 0 : 1;
      o.pixel(x, y, v); draw();
      if (v && ++lit >= 3) hit.add("on3");
      step(update, k => k.k === "off" ? !v : hit.has(k.k));
    });
    draw();
  };

  // ---------- 2. הכתובת של נקודה ----------
  Widgets["ol-point"] = (container, cfg, done, alreadyDone) => {
    const o = new Oled();
    let x = 64, y = 20, cur = alreadyDone ? cfg.tasks.length : 0;
    container.innerHTML = `<div class="pc-stage pgs ol"><div class="pg-left"><div class="ol-axes" dir="ltr"><span class="ol-ax">x →</span><span class="ol-ay">y ↓</span>${SCREEN("המסך: לחיצה בוחרת נקודה")}</div></div>
      ${PANEL(`<div class="ol-xy" dir="ltr" aria-live="polite"></div>
        <div class="ol-keys" dir="ltr"><button type="button" class="btn ghost small" data-d="-1,0" aria-label="שמאלה">◀</button><button type="button" class="btn ghost small" data-d="0,-1" aria-label="למעלה">▲</button><button type="button" class="btn ghost small" data-d="0,1" aria-label="למטה">▼</button><button type="button" class="btn ghost small" data-d="1,0" aria-label="ימינה">▶</button></div>
        <div class="pc-info" aria-live="polite">${cfg.info || "לחצו על המסך. החצים מזיזים את הנקודה צעד אחד."}</div>`)}</div>`;
    const cv = container.querySelector("canvas"), xy = container.querySelector(".ol-xy"), info = container.querySelector(".pc-info");
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const draw = () => { paint(cv, o, cross(x, y)); xy.innerHTML = `<span>x = <b>${x}</b></span><span>y = <b>${y}</b></span>`; };
    const ok = t => t.at ? Math.abs(x - t.at[0]) <= 2 && Math.abs(y - t.at[1]) <= 2 : x >= (t.x || 0) && y >= (t.y || 0);
    function pick(snap) {
      const t = cfg.tasks[cur];
      if (t && ok(t)) {
        if (t.at && snap) [x, y] = t.at;
        o.pixel(x, y, 1); cur++;
        info.innerHTML = `✓ ${t.why}`;
        step(update, () => true);
      } else if (t && t.at) {
        const dx = t.at[0] - x, dy = t.at[1] - y;
        info.innerHTML = "צריך ללכת עוד " + [Math.abs(dx) > 2 && (dx > 0 ? "ימינה" : "שמאלה"), Math.abs(dy) > 2 && (dy > 0 ? "למטה" : "למעלה")].filter(Boolean).join(" ו") + ".";
      }
      draw();
    }
    drag(cv, (t, a, b) => { if (t === "cancel") return; x = a; y = b; if (t === "up") pick(true); else draw(); });
    container.querySelector(".ol-keys").addEventListener("click", e => {
      const b = e.target.closest("[data-d]"); if (!b) return;
      const [dx, dy] = b.dataset.d.split(",").map(Number);
      x = clamp(x + dx, 0, W - 1); y = clamp(y + dy, 0, H - 1); pick(false);
    });
    draw();
  };

  // ---------- 3. תוכנית עם מספרים שמשנים ----------
  // code: {שם} — מקום של מספר. vars: שם: [תווית, התחלה, הגדול ביותר, הקטן ביותר] או { label, opts, v }. ops(p): מה לצייר.
  // handles: נקודות שגוררים על המסך, [שם של x, שם של y]. check: k של משימה → תנאי. warn(p): הערה על הציור
  const near = (a, b, d = 2) => Math.abs(a - b) <= d;
  const same = (a, list) => list.some(q => a.every((v, i) => near(v, q[i])));
  const diag = (...a) => same(a, [[0, 0, 127, 63], [127, 63, 0, 0]]);
  const anti = (...a) => same(a, [[0, 63, 127, 0], [127, 0, 0, 63]]);
  const BIG = ["fill_rect", 34, 7, 60, 50, 1];
  const DRAWS = {
    pixel: { code: "from card import *\n\noled.fill(0)\noled.pixel({x}, {y}, {c})\noled.show()",
      vars: { x: ["x", 64, 127], y: ["y", 32, 63], c: { label: "צבע", v: 1, opts: [[1, "1 דלוק"], [0, "0 כבוי"]] } },
      ops: p => [["pixel", p.x, p.y, p.c]], handles: [["x", "y"]],
      check: { move: p => p.x < 30 && p.y > 45 && p.c === 1, off: p => p.c === 0 } },
    line: { code: "from card import *\n\noled.fill(0)\noled.line({a}, {b}, {c}, {d}, 1)\noled.line({e}, {f}, {g}, {h}, 1)\noled.show()",
      vars: { a: ["x1", 20, 127], b: ["y1", 10, 63], c: ["x2", 60, 127], d: ["y2", 40, 63], e: ["x1", 80, 127], f: ["y1", 30, 63], g: ["x2", 110, 127], h: ["y2", 30, 63] },
      groups: [["קו ראשון", ["a", "b", "c", "d"]], ["קו שני", ["e", "f", "g", "h"]]], snap: true,
      ops: p => [["line", p.a, p.b, p.c, p.d, 1], ["line", p.e, p.f, p.g, p.h, 1]], handles: [["a", "b"], ["c", "d"], ["e", "f"], ["g", "h"]],
      check: { diag: p => diag(p.a, p.b, p.c, p.d) || diag(p.e, p.f, p.g, p.h),
        x: p => (diag(p.a, p.b, p.c, p.d) && anti(p.e, p.f, p.g, p.h)) || (anti(p.a, p.b, p.c, p.d) && diag(p.e, p.f, p.g, p.h)) } },
    rect: { code: "from card import *\n\noled.fill(0)\noled.{f}({x}, {y}, {w}, {h}, 1)\noled.show()",
      vars: { f: { label: "הפקודה", v: "rect", opts: [["rect", "rect"], ["fill_rect", "fill_rect"]] }, x: ["x", 10, 127], y: ["y", 8, 63], w: ["רוחב", 30, 128, 1], h: ["גובה", 30, 64, 1] },
      ops: p => [[p.f, p.x, p.y, p.w, p.h, 1]], handles: [["x", "y"]],
      warn: p => p.x + p.w > W || p.y + p.h > H ? "חלק מהמלבן יוצא מהמסך, ולא רואים אותו." : "",
      check: { fill: p => p.f === "fill_rect", size: p => p.w === 40 && p.h === 20, mid: p => p.w === 40 && p.h === 20 && p.x === 44 && p.y === 22 } },
    hole: { code: "from card import *\n\noled.fill(0)\n{A}\n{B}\noled.show()",
      vars: { o: { label: "סדר השורות", v: 0, opts: [[0, "קודם הגדול"], [1, "קודם החלון"]], rtl: true }, c: { label: "צבע החלון", v: 1, opts: [[1, "1"], [0, "0"]] } },
      pair: p => { const l = ["oled.fill_rect(34, 7, 60, 50, 1)", "oled.fill_rect(54, 22, 20, 20, {c})"]; return p.o ? l.reverse() : l; },
      ops: p => { const l = [BIG, ["fill_rect", 54, 22, 20, 20, p.c]]; return p.o ? l.reverse() : l; }, handles: [],
      warn: p => p.c === 1 ? "החלון בצבע 1, בדיוק כמו הרקע שלו. לא רואים אותו." : p.o ? "המלבן הגדול צויר אחרון, וכיסה את החלון." : "החלון כבוי (0) בתוך מלבן דלוק (1).",
      check: { hole: p => p.c === 0 && !p.o, order: p => p.c === 0 && !!p.o } },
    text: { code: "from card import *\n\noled.fill(0)\noled.rect(24, 20, 80, 24, 1)\noled.text(\"{t}\", {x}, {y}, 1)\noled.show()",
      vars: { t: { label: "המילה", v: "HELLO", opts: [["HELLO", "HELLO"], ["HI", "HI"]] }, x: ["x", 0, 127], y: ["y", 0, 63] },
      ops: p => [["rect", 24, 20, 80, 24, 1], ["text", p.t, p.x, p.y, 1]], handles: [["x", "y"]],
      check: { mid: p => p.t === "HELLO" && near(p.x, 44, 1) && near(p.y, 28, 1), hi: p => p.t === "HI" && near(p.x, 56, 1) && near(p.y, 28, 1) } }
  };
  Widgets["ol-code"] = (container, cfg, done, alreadyDone) => {
    const D = DRAWS[cfg.id], p = {}, o = new Oled();
    Object.entries(D.vars).forEach(([k, v]) => { p[k] = Array.isArray(v) ? v[1] : v.v; });
    const set = (k, v) => { const [, , max, min = 0] = D.vars[k]; p[k] = clamp(v, min, max); };
    const row = k => {
      const v = D.vars[k];
      if (!Array.isArray(v)) return `<div class="pg-set"><span>${v.label}</span><span class="pg-opts" ${v.rtl ? "" : `dir="ltr"`}>${v.opts.map(([val, t]) => `<button type="button" class="pg-opt" data-o="${k}" data-val="${val}">${t}</button>`).join("")}</span></div>`;
      const [l, , max, min = 0] = v;
      return `<div class="ol-sl" data-v="${k}"><span class="ol-l">${l}</span><button type="button" data-s="-1" aria-label="${l}: פחות">−</button><input type="range" min="${min}" max="${max}" aria-label="${l}" dir="ltr"><button type="button" data-s="1" aria-label="${l}: יותר">+</button></div>`;
    };
    container.innerHTML = `<div class="pc-stage pgs ol"><div class="pg-left">${SCREEN("המסך של הכרטיס, עם הציור של התוכנית", D.handles.length ? "can-drag" : "")}<div class="ol-codebox"><pre class="pg-code" dir="ltr"></pre><button type="button" class="btn ghost small pg-copy">📋 העתקה</button></div></div>
      ${PANEL(`<div class="ol-sets ${D.groups ? "two" : "grid"}">${D.groups ? D.groups.map(([n, g]) => `<div><b>${n}</b>${g.map(row).join("")}</div>`).join("") : Object.keys(D.vars).map(row).join("")}</div>
        ${D.warn ? `<div class="ol-warn" aria-live="polite"></div>` : ""}
        ${D.handles.length ? `<div class="pg-note">אפשר גם לגרור את העיגול על המסך.</div>` : ""}`)}</div>`;
    const cv = container.querySelector("canvas"), pre = container.querySelector(".pg-code"), warn = container.querySelector(".ol-warn"), sets = container.querySelector(".ol-sets");
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const source = mark => {
      const [a, b] = D.pair ? D.pair(p) : [];
      const s = D.code.replace("{A}", a).replace("{B}", b);
      return (mark ? esc(s) : s).replace(/\{(\w+)\}/g, (_, k) => mark ? `<b class="ol-n">${p[k]}</b>` : p[k]);
    };
    const draw = () => {
      o.fill(0); o.run(D.ops(p));
      paint(cv, o, g => D.handles.forEach(([a, b]) => { g.strokeStyle = "#fff"; g.lineWidth = 4; g.beginPath(); g.arc((p[a] + 0.5) * K, (p[b] + 0.5) * K, 18, 0, 7); g.stroke(); }));
      pre.innerHTML = lines(source(true).split("\n"));
      sets.querySelectorAll(".ol-sl input").forEach(i => { i.value = p[i.parentElement.dataset.v]; });
      sets.querySelectorAll("[data-o]").forEach(b => b.classList.toggle("on", String(p[b.dataset.o]) === b.dataset.val));
      if (warn) warn.textContent = D.warn(p);
    };
    // בודקים משימה רק אחרי שמשחררים, לא באמצע גרירה
    const test = () => step(update, t => D.check[t.k](p));
    sets.addEventListener("input", e => { const r = e.target.closest(".ol-sl"); if (r) { set(r.dataset.v, +e.target.value); draw(); } });
    sets.addEventListener("change", test);
    sets.addEventListener("click", e => {
      const s = e.target.closest("[data-s]"), b = e.target.closest("[data-o]");
      if (s) { const k = s.parentElement.dataset.v; set(k, p[k] + +s.dataset.s); }
      else if (b) p[b.dataset.o] = D.vars[b.dataset.o].opts.find(x => String(x[0]) === b.dataset.val)[0];
      else return;
      draw(); test();
    });
    let h = null;
    if (D.handles.length) drag(cv, (t, x, y) => {
      if (t === "cancel") return;
      if (t === "down") h = D.handles.reduce((m, q) => Math.hypot(p[q[0]] - x, p[q[1]] - y) < Math.hypot(p[m[0]] - x, p[m[1]] - y) ? q : m);
      // בקו: הקצה נצמד לצד קרוב של המסך
      if (D.snap && t === "up") { if (x < 4) x = 0; if (x > 123) x = 127; if (y < 4) y = 0; if (y > 59) y = 63; }
      set(h[0], x); set(h[1], y); draw();
      if (t === "up") test();
    });
    container.querySelector(".pg-copy").addEventListener("click", e => copy(source(false), e.currentTarget));
    draw();
  };

  // ---------- 4. זיכרון ומסך ----------
  const STEPS = [
    ["oled.fill(0)", ["fill", 0], "הזיכרון נוקה. על המסך עדיין הציור הישן."],
    ["oled.line(0, 50, 127, 50, 1)", ["line", 0, 50, 127, 50, 1], "הקו נכתב בזיכרון. על המסך לא השתנה כלום."],
    ["oled.rect(50, 20, 28, 31, 1)", ["rect", 50, 20, 28, 31, 1], "גם המלבן נמצא רק בזיכרון."],
    ["oled.show()", null, "עכשיו כל הזיכרון נשלח למסך."]
  ];
  Widgets["ol-steps"] = (container, cfg, done, alreadyDone) => {
    let mem, scr, i, fill = true;
    container.innerHTML = `<div class="pc-stage pgs ol"><div class="pg-left"><div class="ol-two"><div><b>🧠 בזיכרון של הכרטיס</b>${SCREEN("הציור שבזיכרון")}</div><div><b>📺 על המסך</b>${SCREEN("מה שרואים על המסך")}</div></div>
        <pre class="pg-code" dir="ltr"></pre></div>
      ${PANEL(`<div class="pg-bar"><button type="button" class="btn small" data-a="next">▶ השורה הבאה</button><button type="button" class="btn ghost small" data-a="again">⟲ מההתחלה</button></div>
        <div class="pg-set ol-sets row"><span>השורה <code dir="ltr">oled.fill(0)</code></span><span class="pg-opts"><button type="button" class="pg-opt" data-f="1">יש</button><button type="button" class="pg-opt" data-f="0">אין</button></span></div>
        <div class="pc-info" aria-live="polite"></div>`)}</div>`;
    const [c1, c2] = container.querySelectorAll("canvas"), pre = container.querySelector(".pg-code"), info = container.querySelector(".pc-info"), next = container.querySelector("[data-a=next]");
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const list = () => fill ? STEPS : STEPS.slice(1);
    const draw = () => {
      paint(c1, mem); paint(c2, scr);
      pre.innerHTML = lines(list().map(([t]) => esc(t)), i - 1);
      container.querySelectorAll("[data-f]").forEach(b => b.classList.toggle("on", (b.dataset.f === "1") === fill));
      next.disabled = i >= list().length;
    };
    const reset = () => {
      mem = new Oled().run([["text", "OLD", 8, 4, 1], ["text", "PICTURE", 8, 16, 1]]);
      scr = new Oled(); scr.b.set(mem.b); i = 0;
      info.textContent = "על המסך ציור ישן מהתוכנית הקודמת. מריצים שורה אחר שורה."; draw();
    };
    container.querySelector(".pc-panel").addEventListener("click", e => {
      const a = e.target.closest("[data-a], [data-f]"); if (!a) return;
      if (a.dataset.f) { fill = a.dataset.f === "1"; reset(); return; }
      if (a.dataset.a === "again") { reset(); return; }
      const [, op, say] = list()[i++];
      if (op) mem.run([op]); else scr.b.set(mem.b);
      const end = i === list().length;
      info.textContent = end && !fill ? "הציור החדש הופיע יחד עם הישן, כי לא ניקינו את הזיכרון." : say;
      draw();
      if (end) step(update, t => t.k === "end" ? fill : !fill);
    });
    reset();
  };

  // ---------- 5. איזה ציור שייך לקוד ----------
  const MATCH = [
    { code: ["oled.rect(10, 10, 40, 40, 1)", "oled.line(10, 10, 49, 49, 1)"], ops: [["rect", 10, 10, 40, 40, 1], ["line", 10, 10, 49, 49, 1]], why: "הקו יורד משמאל לימין, בתוך ריבוע שעומד בצד שמאל." },
    { code: ["oled.rect(10, 10, 40, 40, 1)", "oled.line(10, 49, 49, 10, 1)"], ops: [["rect", 10, 10, 40, 40, 1], ["line", 10, 49, 49, 10, 1]], why: "הקו מתחיל ב-y = 49, כלומר למטה, ועולה ימינה." },
    { code: ["oled.fill_rect(70, 10, 40, 40, 1)", "oled.fill_rect(80, 20, 20, 20, 0)"], ops: [["fill_rect", 70, 10, 40, 40, 1], ["fill_rect", 80, 20, 20, 20, 0]], why: "ריבוע מלא, והריבוע הקטן בצבע 0 מוחק את האמצע שלו." },
    { code: ["oled.fill_rect(80, 20, 20, 20, 0)", "oled.fill_rect(70, 10, 40, 40, 1)"], ops: [["fill_rect", 80, 20, 20, 20, 0], ["fill_rect", 70, 10, 40, 40, 1]], why: "הריבוע הגדול צויר אחרון וכיסה את הקטן." }
  ];
  Widgets["ol-match"] = (container, cfg, done, alreadyDone) => {
    let cur = alreadyDone ? MATCH.length : 0;
    container.innerHTML = `<div class="pc-stage pgs ol"><div class="pg-left"><div class="ol-four" dir="ltr">${[2, 0, 3, 1].map((k, n) => `<button type="button" data-m="${k}" aria-label="ציור ${n + 1}">${SCREEN("ציור " + (n + 1))}</button>`).join("")}</div></div>
      ${PANEL(`<pre class="pg-code" dir="ltr"></pre><div class="pc-info" aria-live="polite">דמיינו את הציור לפני שבוחרים.</div>`)}</div>`;
    const info = container.querySelector(".pc-info"), pre = container.querySelector(".pg-code");
    container.querySelectorAll("[data-m]").forEach(b => paint(b.querySelector("canvas"), new Oled().run(MATCH[b.dataset.m].ops)));
    const update = taskLine(container.querySelector(".pc-task"), MATCH.map((_, i) => ({ text: `קוד ${i + 1}: איזה ציור הוא מצייר?` })), done, alreadyDone);
    const show = () => { pre.hidden = !MATCH[cur]; if (MATCH[cur]) pre.innerHTML = lines(MATCH[cur].code); };
    container.querySelector(".ol-four").addEventListener("click", e => {
      const b = e.target.closest("[data-m]"); if (!b || cur >= MATCH.length || b.classList.contains("ok")) return;
      if (+b.dataset.m !== cur) { info.textContent = "לא הציור הזה. בדקו: איפה הפינה, מלא או ריק, ומה צויר אחרון?"; return; }
      b.classList.add("ok"); info.textContent = "✓ " + MATCH[cur].why; cur++;
      show(); step(update, () => true);
    });
    show();
  };

  // ---------- 6. הציור שלכם ----------
  const TOOLS = [["line", "╱ קו"], ["rect", "▭ מלבן"], ["fill_rect", "■ מלבן מלא"], ["pixel", "• נקודה"], ["text", "A טקסט"]];
  Widgets["ol-make"] = (container, cfg, done, alreadyDone) => {
    const ops = [], hit = new Set();
    let tool = "line", color = 1, from = null, temp = null;
    container.innerHTML = `<div class="pc-stage pgs ol ol-mk"><div class="pg-left">
        <div class="ol-tools">${TOOLS.map(([k, t]) => `<button type="button" class="pg-opt" data-t="${k}">${t}</button>`).join("")}<input type="text" class="ol-word" value="ME" maxlength="16" dir="ltr" aria-label="הטקסט לכתיבה, באנגלית" hidden></div>
        ${SCREEN("המסך: גוררים כדי לצייר", "can-draw")}
        <div class="ol-tools"><button type="button" class="pg-opt" data-c="1">צבע 1: דלוק</button><button type="button" class="pg-opt" data-c="0">צבע 0: מוחק</button><button type="button" class="btn ghost small" data-a="undo">↶ ביטול האחרון</button><button type="button" class="btn ghost small" data-a="clear">ניקוי</button></div></div>
      ${PANEL(`<pre class="pg-code ol-long" dir="ltr"></pre><button type="button" class="btn small" data-a="copy">📋 העתקת הקוד</button><div class="pc-info" aria-live="polite">בוחרים כלי וגוררים על המסך. הקוד נכתב לבד.</div>`)}</div>`;
    const cv = container.querySelector("canvas"), pre = container.querySelector(".pg-code"), word = container.querySelector(".ol-word"), info = container.querySelector(".pc-info");
    const update = taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone);
    const lit = s => `"${s.replace(/["\\]/g, "\\$&")}"`;
    const src = () => ["from card import *", "", "oled.fill(0)", ...ops.map(([f, ...a]) => `oled.${f}(${a.map(v => typeof v === "string" ? lit(v) : v).join(", ")})`), "oled.show()"];
    const make = (x, y) => {
      if (tool === "pixel") return ["pixel", x, y, color];
      if (tool === "text") return ["text", word.value.replace(/[^ -~]/g, "").trim() || "ME", x, y, color];
      if (tool === "line") return ["line", from[0], from[1], x, y, color];
      return [tool, Math.min(from[0], x), Math.min(from[1], y), Math.abs(x - from[0]) + 1, Math.abs(y - from[1]) + 1, color];
    };
    const draw = () => {
      paint(cv, new Oled().run(temp ? [...ops, temp] : ops));
      pre.innerHTML = lines(src().map(esc)); pre.scrollTop = 1e5;
      container.querySelectorAll("[data-t]").forEach(b => b.classList.toggle("on", b.dataset.t === tool));
      container.querySelectorAll("[data-c]").forEach(b => b.classList.toggle("on", +b.dataset.c === color));
      word.hidden = tool !== "text";
    };
    const test = () => update(t => hit.has(t.k));
    drag(cv, (t, x, y) => {
      if (t === "cancel") { temp = null; draw(); return; }
      if (t === "down") from = [x, y];
      temp = make(x, y);
      if (t === "up") {
        // לחיצה בלי גרירה לא מוסיפה קו או מלבן של נקודה אחת
        if (tool === "pixel" || tool === "text" || Math.abs(x - from[0]) + Math.abs(y - from[1]) > 1) {
          ops.push(temp);
          if (ops.length >= 3) hit.add("three");
          if (tool === "text") hit.add("text");
        } else info.textContent = "לחצו, ובלי לעזוב גררו אל המקום שבו הצורה נגמרת.";
        temp = null; draw(); test(); return;
      }
      draw();
    });
    container.querySelector(".ol").addEventListener("click", e => {
      const b = e.target.closest("[data-t], [data-c], [data-a]"); if (!b) return;
      const { t, c, a } = b.dataset;
      if (t) { tool = t; info.textContent = t === "text" ? "כתבו מילה באנגלית, ולחצו על המסך במקום שבו היא מתחילה." : t === "pixel" ? "לחצו על המסך." : "לחצו, גררו ושחררו."; }
      else if (c) color = +c;
      else if (a === "undo") ops.pop();
      else if (a === "clear") ops.length = 0;
      else {
        copy(src().join("\n"), b, () => { if (ops.length) hit.add("copy"); info.textContent = "פתחו ב-Thonny קובץ חדש, הדביקו (Ctrl+V) ולחצו ▶."; test(); });
        return;
      }
      draw();
    });
    draw();
  };

  window.OledKit = { Oled, DRAWS, paint, copy, step, esc, SCREEN, PANEL };   // משמש גם את ../motion/motion.js
})();
