// ===== לוח החיבורים: השמות של החורים (יישום "איפה החור?") =====
// Widgets["board-map"] — לוח בלי רכיבים, שמלמד איך קוראים לכל חור. config:
//   mode: "explore" — לחיצה על חור מציגה את השם שלו, ומדליקה את השורה (כחול) ואת העמודה (ירוק)
//         "rows"    — לחיצה על אות או על חור מדליקה שורה.    tasks: [{ text, row: "j" }]
//         "cols"    — לחיצה על מספר או על חור מדליקה עמודה.  tasks: [{ text, col: 13 }]
//         "find"    — מוצג שם, ולוחצים על החור.              targets: ["j1", "a5", ...]
//         "name"    — חור מהבהב, ובוחרים את השם שלו.          targets: [...]
//         "rails"   — שורות הפלוס והמינוס שבשוליים (rail).                         tasks: [{ text, rail: "P" | "N" }, { text, named: true }]
//   explore tasks: [{ text, k: "any" | "sameRow" | "sameCol" }]
//   nums: "major" — רק המספרים שמודפסים על הרבה לוחות (1, 5, 10...). ברירת מחדל: כל המספרים
// בטלפון מוצגות רק עמודות 1 עד 15, ולכן ב-find וב-name כל החורים בעמודות האלה.
// הגאומטריה זהה לשרטוט ב-../build/board.js (משבצת = 20 פיקסלים).

(function () {
  const P = 20, u = v => +(v * P).toFixed(1);
  const COL_X = c => 2 + c;
  const ROWS = ["j", "i", "h", "g", "f", "e", "d", "c", "b", "a"];          // מלמעלה למטה
  const ROW_Y = { j: 4.0, i: 5.0, h: 6.0, g: 7.0, f: 8.0, e: 11.0, d: 12.0, c: 13.0, b: 14.0, a: 15.0 };
  const RAIL_Y = { TN: 1.0, TP: 2.0, BN: 17.0, BP: 18.0 };
  const NUM_Y = [3.15, 15.85];                     // המספרים: למעלה (מעל j) ולמטה (מתחת ל-a), כמו על הלוח שלנו
  const BOARD_H = 19.1;
  const RAIL_ALL = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30];
  const NEG = "#2563eb", POS = "#dc2626";        // צבעי הקווים של שורות הפלוס והמינוס, כמו על לוח אמיתי
  const H = s => `<b class="hole">${s}</b>`;
  const R = s => `<b class="hole bm-r">${s}</b>`;  // אות של שורה (כחול)
  const C = s => `<b class="hole bm-c">${s}</b>`;  // מספר של עמודה (ירוק)
  const major = c => c === 1 || c % 5 === 0;
  const base = c => c < 5 ? 1 : Math.floor(c / 5) * 5;   // המספר המודפס הקרוב (משמאל)
  const narrowMQ = window.matchMedia("(max-width: 600px)");

  const parse = id => id.startsWith("R:") ? { rail: id.split(":")[1], col: +id.split(":")[2] } : { row: id[0], col: +id.slice(1) };
  const railSign = r => r[1] === "P" ? "+" : "−";
  const railName = r => `שורת ה${r[1] === "P" ? "פלוס" : "מינוס"} ${r[0] === "T" ? "העליונה" : "התחתונה"}`;
  const xy = id => { const p = parse(id); return p.rail ? [COL_X(p.col) + 0.5, RAIL_Y[p.rail]] : [COL_X(p.col), ROW_Y[p.row]]; };
  const nameHTML = id => `<span class="bm-r">${id[0]}</span><span class="bm-c">${id.slice(1)}</span>`;
  const signHTML = r => `<span style="color:${r[1] === "P" ? POS : NEG}">${railSign(r)}</span>`;
  const counting = c => { const list = []; for (let k = base(c); k <= c; k++) list.push(k); return list.join(", "); };
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ----- ציור הלוח -----
  function drawBoard(n, nums) {
    const x1 = COL_X(n) + 2.4, railCols = RAIL_ALL.filter(c => c <= n);
    let s = `<rect class="bm-board" x="${u(0.3)}" y="0" width="${u(x1 - 0.3)}" height="${u(BOARD_H)}" rx="${u(0.4)}"/>`;
    s += `<rect class="bm-trench" x="${u(0.6)}" y="${u(ROW_Y.f + 0.75)}" width="${u(x1 - 0.9)}" height="${u(ROW_Y.e - ROW_Y.f - 1.5)}"/>`;
    const line = (y, col) => `<line x1="${u(1.4)}" x2="${u(x1 - 1)}" y1="${u(y)}" y2="${u(y)}" stroke="${col}" stroke-width="1.6"/>`;
    s += line(0.45, NEG) + line(2.55, POS) + line(16.45, NEG) + line(18.55, POS);
    const sign = (x, y, t, col) => `<text x="${u(x)}" y="${u(y + 0.22)}" class="bm-sign" fill="${col}">${t}</text>`;
    [0.9, x1 - 0.6].forEach(x => { s += sign(x, RAIL_Y.TN, "−", NEG) + sign(x, RAIL_Y.TP, "+", POS) + sign(x, RAIL_Y.BN, "−", NEG) + sign(x, RAIL_Y.BP, "+", POS); });
    s += `<g class="bm-bands"></g>`;
    // האותיות בשני הצדדים
    ROWS.forEach(r => [1.55, x1 - 1.15].forEach(x => {
      s += `<g class="bm-lab" data-r="${r}"><rect class="hit" x="${u(x - 0.6)}" y="${u(ROW_Y[r] - 0.5)}" width="${u(1.2)}" height="${P}" rx="4"/><text x="${u(x)}" y="${u(ROW_Y[r] + 0.25)}">${r}</text></g>`;
    }));
    // המספרים, למעלה ולמטה
    for (let c = 1; c <= n; c++) {
      const shown = nums !== "major" || major(c);
      NUM_Y.forEach(y => { s += `<g class="bm-numg" data-c="${c}"><rect class="hit" x="${u(COL_X(c) - 0.5)}" y="${u(y - 0.45)}" width="${P}" height="${u(0.9)}"/>${shown ? `<text x="${u(COL_X(c))}" y="${u(y + 0.22)}" class="${major(c) ? "major" : ""}">${c}</text>` : ""}</g>`; });
    }
    // החורים
    const hole = (id, x, y) => `<g class="bm-hole" data-h="${id}"><rect class="hit" x="${u(x - 0.5)}" y="${u(y - 0.5)}" width="${P}" height="${P}"/><rect class="h" x="${u(x - 0.22)}" y="${u(y - 0.22)}" width="${u(0.44)}" height="${u(0.44)}" rx="1.5"/></g>`;
    ROWS.forEach(r => { for (let c = 1; c <= n; c++) s += hole(r + c, COL_X(c), ROW_Y[r]); });
    for (const rail in RAIL_Y) railCols.forEach(c => { s += hole(`R:${rail}:${c}`, COL_X(c) + 0.5, RAIL_Y[rail]); });
    return s + `<g class="bm-marks"></g>`;
  }

  Widgets["board-map"] = (container, cfg, done, alreadyDone) => {
    const mode = cfg.mode || "explore", nums = cfg.nums || "all";
    const targets = cfg.targets || [];
    let n = 30, idx = 0, locked = false, prev = null, finished = false;
    // מה מסומן בלוח
    let st = {};
    // plain: רק הסימון של השורה והעמודה, בלי לסמן את האות ואת המספר (כדי שהתלמידים יקראו אותם בעצמם)
    const clear = () => { st = { row: null, col: null, rail: null, hole: null, wrong: null, blink: null, count: false, plain: false, found: st.found || [] }; };
    clear();

    container.innerHTML = `<div class="bm bm-mode-${mode}">
      <div class="bm-board-box"><div class="bm-wrap" dir="ltr"></div><div class="bm-more" hidden>הלוח ממשיך ימינה, עד עמודה 30</div></div>
      <div class="bm-side"><div class="bm-big"></div><div class="bm-choices"></div><div class="bm-info" aria-live="polite"></div></div></div>`;
    const wrap = container.querySelector(".bm-wrap"), big = container.querySelector(".bm-big");
    const info = container.querySelector(".bm-info"), choicesEl = container.querySelector(".bm-choices");
    const side = container.querySelector(".bm-side");
    const update = cfg.tasks ? missionList(side, cfg.tasks, done, alreadyDone) : null;
    if (!cfg.tasks && mode !== "find" && mode !== "name") done();

    function setBig(html, ask) {
      big.innerHTML = (ask ? `<div class="bm-ask">${ask}</div>` : "") + `<div class="bm-name" dir="ltr">${html}</div>`;
    }
    const say = html => { info.innerHTML = html; };

    // ----- ציור הסימונים -----
    const ring = (id, cls) => { const [x, y] = xy(id); return `<circle class="bm-ring ${cls}" cx="${u(x)}" cy="${u(y)}" r="${u(0.42)}"/>`; };
    const pill = (c, cls) => NUM_Y.map(y => `<g class="bm-pill ${cls}"><rect x="${u(COL_X(c) - 0.5)}" y="${u(y - 0.45)}" width="${P}" height="${u(0.9)}" rx="5"/><text x="${u(COL_X(c))}" y="${u(y + 0.24)}">${c}</text></g>`).join("");
    function tag(id) {
      const [x, y] = xy(id), ty = id[0] === "j" ? y - 1.0 : y - 0.95, w = 0.42 * id.length + 0.5;
      return `<g class="bm-tag"><rect x="${u(x - w / 2)}" y="${u(ty - 0.42)}" width="${u(w)}" height="${u(0.84)}" rx="4"/><text x="${u(x)}" y="${u(ty + 0.22)}">${id}</text></g>`;
    }
    function paint() {
      const svg = wrap.querySelector("svg");
      const x1 = COL_X(n) + 2.4;
      let b = "", m = "";
      if (st.row) b += `<rect class="bm-band row" x="${u(0.55)}" y="${u(ROW_Y[st.row] - 0.45)}" width="${u(x1 - 0.8)}" height="${u(0.9)}" rx="${u(0.45)}"/>`;
      if (st.col) b += `<rect class="bm-band col" x="${u(COL_X(st.col) - 0.45)}" y="${u(NUM_Y[0] - 0.45)}" width="${u(0.9)}" height="${u(NUM_Y[1] - NUM_Y[0] + 0.9)}" rx="${u(0.45)}"/>`;
      if (st.rail) {
        const cols = RAIL_ALL.filter(c => c <= n);
        b += `<rect class="bm-band rail ${st.rail[1]}" x="${u(COL_X(cols[0]) + 0.05)}" y="${u(RAIL_Y[st.rail] - 0.45)}" width="${u(COL_X(cols[cols.length - 1]) - COL_X(cols[0]) + 0.9)}" height="${u(0.9)}" rx="${u(0.45)}"/>`;
      }
      if (st.col && !st.plain) {
        if (st.count) for (let c = base(st.col); c < st.col; c++) m += pill(c, "step");
        m += pill(st.col, "on");
      }
      st.found.forEach(id => { m += ring(id, "found") + tag(id); });
      if (st.wrong) m += ring(st.wrong, "wrong");
      if (st.blink) m += ring(st.blink, "blink");
      if (st.hole) m += ring(st.hole, "sel");
      svg.querySelector(".bm-bands").innerHTML = b;
      svg.querySelector(".bm-marks").innerHTML = m;
      svg.querySelectorAll(".bm-lab").forEach(l => l.classList.toggle("on", !st.plain && l.dataset.r === st.row));
    }

    function render() {
      const nn = narrowMQ.matches ? 15 : 30;
      if (nn !== n && st.col > nn) { clear(); }
      n = nn;
      const x1 = COL_X(n) + 2.4;
      wrap.innerHTML = `<svg viewBox="${u(0)} ${u(-0.3)} ${u(x1 + 0.3)} ${u(BOARD_H + 0.6)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="לוח חיבורים">${drawBoard(n, nums)}</svg>`;
      container.querySelector(".bm-more").hidden = n === 30;
      paint();
    }
    narrowMQ.addEventListener("change", render);

    // ----- מה קורה בלחיצה, לפי המצב -----
    const handlers = {
      explore: {
        start() { setBig("?"); say(cfg.hint || "לחצו על חור בלוח."); },
        hole(id) {
          const p = parse(id);
          clear();
          if (p.rail) {
            st.rail = p.rail; st.hole = id; setBig(signHTML(p.rail));
            say(`חור ב${railName(p.rail)}, בשוליים של הלוח. לחורים האלה אין אות ומספר. נכיר אותם בהמשך.`);
            return;
          }
          Object.assign(st, { row: p.row, col: p.col, hole: id });
          setBig(nameHTML(id), "השם של החור");
          say(`שורה ${R(p.row)}: הסימון הכחול, עד האות שבצד.<br>עמודה ${C(p.col)}: הסימון הירוק, עד המספר שלמעלה ולמטה.`);
          const before = prev; prev = id;
          if (update) update(t => t.k === "any"
            || (t.k === "sameRow" && before && before !== id && before[0] === id[0])
            || (t.k === "sameCol" && before && before !== id && before.slice(1) === id.slice(1)));
        },
        row(r) { clear(); st.row = r; setBig(`<span class="bm-r">${r}</span>`, "שורה"); say(`שורה ${R(r)}: כל החורים בסימון הכחול. לחצו על חור כדי לראות את השם שלו.`); },
        col(c) { clear(); st.col = c; setBig(`<span class="bm-c">${c}</span>`, "עמודה"); say(`עמודה ${C(c)}: כל החורים בסימון הירוק. לחצו על חור כדי לראות את השם שלו.`); }
      },
      rows: {
        start() { setBig("?", "שורה"); say(cfg.hint || "לחצו על אות בצד הלוח, או על חור."); },
        hole(id) {
          const p = parse(id);
          if (p.rail) { clear(); st.hole = id; setBig("?", "שורה"); say("זה חור בשורת הפלוס או המינוס שבשוליים, ואין לו אות. לחצו על אחת האותיות שבצדי הלוח, או על חור אחר."); return; }
          clear(); st.row = p.row; st.hole = id;
          setBig(`<span class="bm-r">${p.row}</span>`, "שורה");
          say(`החור הזה בשורה ${R(p.row)}. כל החורים בסימון הכחול נמצאים באותה שורה, ובשם של כל אחד מהם יש את האות ${R(p.row)}.`);
          if (update) update(t => t.row === p.row);
        },
        row(r) {
          clear(); st.row = r;
          setBig(`<span class="bm-r">${r}</span>`, "שורה");
          say(`שורה ${R(r)}: כל החורים בסימון הכחול, משמאל לימין.`);
          if (update) update(t => t.row === r);
        },
        col() { say("זה מספר של עמודה. כאן מחפשים שורות: לחצו על אות בצד הלוח."); }
      },
      cols: {
        start() { setBig("?", "עמודה"); say(cfg.hint || "לחצו על מספר בשולי הלוח, או על חור."); },
        hole(id) {
          const p = parse(id);
          if (p.rail) { clear(); st.hole = id; setBig("?", "עמודה"); say("זה חור בשורת הפלוס או המינוס שבשוליים, ואין לו מספר. לחצו על חור אחר."); return; }
          this.col(p.col, id);
        },
        col(c, id) {
          clear(); st.col = c; st.hole = id || null;
          const printed = nums !== "major" || major(c);
          st.count = !printed;
          setBig(`<span class="bm-c">${c}</span>`, "עמודה");
          say(printed
            ? `עמודה ${C(c)}. המספר שלה מודפס למעלה ולמטה. כל החורים בסימון הירוק נמצאים בעמודה הזו.`
            : `עמודה ${C(c)}. המספר שלה לא מודפס, ולכן סופרים מ-${base(c)}: ${counting(c)}. כל החורים בסימון הירוק נמצאים בעמודה הזו.`);
          if (update) update(t => t.col === c);
        },
        row() { say("זו אות של שורה. כאן מחפשים עמודות: לחצו על חור או על מספר."); }
      },
      find: {
        start() { ask(); },
        hole(id) {
          if (locked || finished) return;
          const target = targets[idx], p = parse(id), t = parse(target);
          if (p.rail) { say(`לחור הזה אין שם: הוא ב${railName(p.rail)}. חפשו את שורה ${R(t.row)}.`); return; }
          if (id === target) {
            clear(); st.found.push(id); st.row = t.row; st.col = t.col;
            say(`✓ נכון. ${H(id)}: שורה ${R(t.row)} ועמודה ${C(t.col)}.`);
            idx++; locked = true;
            setTimeout(() => { locked = false; clear(); ask(); }, 1100);
            return;
          }
          clear(); st.wrong = id;
          const hints = [];
          if (p.row !== t.row) { st.row = t.row; hints.push(`האות לא מתאימה: מחפשים שורה ${R(t.row)} (נדלקה בכחול).`); }
          if (p.col !== t.col) { st.col = t.col; st.count = nums === "major" && !major(t.col); hints.push(`המספר לא מתאים: מחפשים עמודה ${C(t.col)} (נדלקה בירוק).`); }
          say(`לחצתם על ${H(id)}. ${hints.join(" ")} החור נמצא איפה שהם נפגשים.`);
        }
      },
      name: {
        start() { ask(); },
        hole(id) {
          if (locked || finished || id !== targets[idx]) return;
          const p = parse(id);
          st.row = p.row; st.col = p.col; st.plain = true;
          say("עקבו אחרי הסימון הכחול עד האות שבצד, ואחרי הסימון הירוק עד המספר שלמעלה או למטה.");
        }
      },
      rails: {
        start() { setBig("?"); say(cfg.hint || "לחצו על חור בשורת הפלוס או המינוס, או על חור אחר."); },
        hole(id) {
          const p = parse(id);
          clear(); st.hole = id;
          if (p.rail) {
            st.rail = p.rail; setBig(signHTML(p.rail), railName(p.rail));
            say(`לחורים ב${railName(p.rail)} אין אות ומספר. כל החורים שנדלקו מחוברים זה לזה מתחת ללוח, ולכן מספיק לדעת באיזו שורה מדובר.`);
          } else {
            st.row = p.row; st.col = p.col; setBig(nameHTML(id), "השם של החור");
            say(`לחור הזה יש שם: ${H(id)}, שורה ${R(p.row)} ועמודה ${C(p.col)}.`);
          }
          if (update) update(t => (t.rail && p.rail && p.rail[1] === t.rail) || (t.named && !p.rail));
        }
      }
    };
    const hd = handlers[mode];

    // מצב find ו-name: השאלה הבאה
    function ask() {
      choicesEl.innerHTML = "";
      if (idx >= targets.length) {
        finished = true;
        setBig("✓", `${mode === "find" ? "מצאתם" : "זיהיתם"} את כל ${targets.length} החורים`);
        say(mode === "find" ? "קודם מוצאים את השורה לפי האות, ואחר כך את העמודה לפי המספר. החור נמצא איפה שהן נפגשות." : "קודם האות של השורה, ואחריה המספר של העמודה.");
        paint();
        done();
        return;
      }
      const target = targets[idx], progress = `${idx + 1} מתוך ${targets.length}`;
      if (mode === "find") {
        setBig(nameHTML(target), `מצאו את החור (${progress})`);
        say("לחצו על החור בלוח.");
      } else {
        st.blink = target;
        setBig("?", `מה השם של החור המהבהב? (${progress})`);
        say("לחצו על החור המהבהב כדי לראות את השורה ואת העמודה שלו.");
        showChoices(target);
      }
      paint();
    }

    // ארבע אפשרויות בסדר אקראי: התשובה, אות ומספר בסדר הפוך, שורה שכנה, עמודה שכנה
    function showChoices(target) {
      const t = parse(target), i = ROWS.indexOf(t.row);
      const rn = ROWS[i + (i === ROWS.length - 1 || (i > 0 && Math.random() < 0.5) ? -1 : 1)];
      const cn = t.col + (t.col === 15 || (t.col > 1 && Math.random() < 0.5) ? -1 : 1);
      const opts = shuffle([
        { t: target, ok: true },
        { t: t.col + t.row, why: "swap" },
        { t: rn + t.col, why: "row", row: rn },
        { t: t.row + cn, why: "col", col: cn }
      ]);
      choicesEl.innerHTML = opts.map((o, k) => `<button type="button" class="bm-choice" data-k="${k}" dir="ltr">${o.t}</button>`).join("");
      choicesEl.onclick = e => {
        const btn = e.target.closest(".bm-choice");
        if (!btn || locked || btn.disabled) return;
        const o = opts[+btn.dataset.k];
        if (o.ok) {
          btn.classList.add("ok"); locked = true;
          clear(); st.found.push(target); st.row = t.row; st.col = t.col;
          setBig(nameHTML(target), "✓ נכון");
          say(`${H(target)}: שורה ${R(t.row)} ועמודה ${C(t.col)}.`);
          paint();
          idx++;
          setTimeout(() => { locked = false; clear(); ask(); }, 1300);
          return;
        }
        btn.classList.add("bad"); btn.disabled = true;
        st.plain = true;
        if (o.why === "row") { st.row = t.row; st.col = null; }
        if (o.why === "col") { st.col = t.col; st.row = null; }
        say(o.why === "swap" ? `בשם של חור קודם האות (השורה), ואחריה המספר (העמודה): לא ${H(o.t)} אלא אות ואז מספר.`
          : o.why === "row" ? `${H(o.t)} נמצא בשורה ${R(o.row)}, שורה אחת ${ROWS.indexOf(o.row) < i ? "מעל ה" : "מתחת ל"}חור המהבהב. עקבו אחרי השורה של החור המהבהב עד האות שבצד.`
          : `${H(o.t)} נמצא בעמודה ${C(o.col)}, עמודה אחת ${o.col < t.col ? "משמאל" : "מימין"} לחור המהבהב. ספרו שוב מהמספר המודפס הקרוב.`);
        paint();
      };
    }

    wrap.addEventListener("click", e => {
      const hole = e.target.closest(".bm-hole"), lab = e.target.closest(".bm-lab"), num = e.target.closest(".bm-numg");
      if (hole) hd.hole(hole.dataset.h);
      else if (lab && hd.row) hd.row(lab.dataset.r);
      else if (num && hd.col) hd.col(+num.dataset.c);
      else return;
      paint();
    });

    render();
    hd.start();
    paint();
  };
})();
