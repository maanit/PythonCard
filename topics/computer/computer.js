// ===== רכיבים לשיעור "מה יש בתוך מחשב" =====
//   Widgets["photo-spots"] — צילום (לוח אם אמיתי) עם אזורים שלוחצים עליהם. config: src, w, h, credit, spots, tasks
//   Widgets["pc-parts"]  — מחשב שולחני פתוח. לחיצה על חלק מסבירה עליו. config: tasks [{ text, k }]
//   Widgets["cpu-race"]  — מתחרים במעבד: 3 תרגילי חיבור (config: n), ואז כמה המעבד היה מספיק באותו זמן
//   Widgets["mobo"]      — לוח אם. לחיצה על חלק מדליקה את הקווים שלו אל המעבד. config: need (כמה חלקים לנסות)
//   Widgets["sort"]      — מיון כרטיסים לקבוצות (קלט/פלט וכו'). config: cats, items [{ name, icon, ans: [...], why }]
//   Widgets["power"]     — מתג הפעלה: שקע ← ספק כוח ← לוח אם, מסך ומאוורר
//   Widgets["data-flow"] — לוחצים על מקש, והביטים עוברים: מקלדת ← מעבד ← מסך. config: need
//   Widgets["esp-sim"]   — ESP32 עם לחצן (G4) וזמזם (G23), וכבל USB שאפשר לנתק

(function () {
  const svgWrap = (vb, inner, label, cls = "") =>
    `<div class="pc-svg ${cls}" dir="ltr"><svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${inner}</svg></div>`;
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // פריסה: השרטוט, ולידו (בטלפון: מתחתיו) לוח צד עם ההסבר, המשימה והכפתורים.
  // כך מה שקורה אחרי לחיצה תמיד נראה בלי לגלול
  const stage = (svgHtml, panelHtml, cls = "") =>
    `<div class="pc-stage ${cls}">${svgHtml}<div class="pc-panel">${panelHtml}</div></div>`;

  // משימות בשורה אחת: המשימה הנוכחית ונקודות התקדמות. מחזירה update(check) כמו missionList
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
  // חלקים שלוחצים עליהם בשרטוט: גם במקלדת (Tab ו-Enter)
  const focusable = html => html.replace(/<g data-k="(\w+)" class="part">/g, '<g data-k="$1" class="part" tabindex="0" role="button">')
                                .replace(/<g class="part" data-k="(\w+)">/g, '<g class="part" data-k="$1" tabindex="0" role="button">');
  function onPick(container, fn) {
    container.addEventListener("click", e => { const el = e.target.closest("[data-k]"); if (el) fn(el.dataset.k); });
    container.addEventListener("keydown", e => {
      const el = e.target.closest && e.target.closest("[data-k]");
      if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); fn(el.dataset.k); }
    });
  }

  // צליל קצר (לזמזם). נוצר רק אחרי לחיצה של המשתמש
  let audio = null;
  function tone(on) {
    try {
      if (on) {
        audio = audio || { ctx: new (window.AudioContext || window.webkitAudioContext)() };
        if (audio.osc) return;
        const o = audio.ctx.createOscillator(), g = audio.ctx.createGain();
        o.type = "square"; o.frequency.value = 880; g.gain.value = 0.04;
        o.connect(g).connect(audio.ctx.destination); o.start();
        audio.osc = o;
      } else if (audio && audio.osc) { audio.osc.stop(); audio.osc = null; }
    } catch (e) { /* בלי צליל — לא נורא */ }
  }

  // ---------- 1. החלקים של המחשב ----------
  const PC_PARTS = {
    cpu:   { name: "מעבד (CPU)", text: "השבב שמבצע את ההוראות של התוכנית, אחת אחרי השנייה. הוא יושב בשקע על לוח האם. כשהמחשב סגור, מעליו יש גוש מתכת ומאוורר, כי הוא מתחמם." },
    fan:   { name: "מאוורר", text: "מוציא מהקופסה את האוויר החם. חלקים מתחממים כשהם עובדים, בעיקר המעבד." },
    ram:   { name: "זיכרון (RAM)", text: "מקום עבודה זמני: שם המעבד שומר את מה שהוא עובד עליו עכשיו. כשמכבים את המחשב, מה שבזיכרון נמחק." },
    disk:  { name: "אחסון (דיסק)", text: "שומר קבצים ותוכנות גם כשהמחשב כבוי." },
    mobo:  { name: "לוח האם", text: "הלוח הגדול שכל החלקים מחוברים אליו. הקווים שעליו מעבירים חשמל ומידע בין החלקים." },
    psu:   { name: "ספק כוח", text: "מקבל חשמל מהשקע שבקיר, ומחלק לכל החלקים חשמל במתח נמוך יותר." },
    screen:{ name: "מסך", text: "מציג לנו את מה שהמחשב מוציא: אותיות, תמונות וסרטים." },
    keys:  { name: "מקלדת", text: "דרכה מכניסים למחשב אותיות ופקודות." },
    mouse: { name: "עכבר", text: "דרכו מזיזים את הסמן על המסך ובוחרים דברים." }
  };

  function pcPicture(on = true) {
    const off = on ? "" : " off";
    return `
      <!-- כבלים מהמסך, מהמקלדת ומהעכבר אל הקופסה -->
      <path d="M265 150 C285 150 290 120 330 120" class="cable"/>
      <path d="M265 250 C290 250 300 330 330 330" class="cable"/>
      <path d="M265 270 C300 280 520 300 560 352" class="cable"/>
      <!-- הקופסה (מארז) -->
      <rect x="18" y="14" width="250" height="372" rx="14" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>
      <rect x="28" y="24" width="230" height="352" rx="8" fill="#1e293b"/>
      <g data-k="mobo" class="part">
        <rect x="40" y="36" width="206" height="250" rx="6" fill="#15803d" stroke="#14532d" stroke-width="2"/>
        <path d="M146 84 H162 M146 96 H162 M146 108 H162 M146 120 H162 M146 132 H178 M92 140 V186 M108 140 V186 M124 140 V206 M60 150 H72 V120 M60 162 H80 V140 M190 172 V214 M200 120 H226" stroke="#facc15" stroke-width="2" opacity=".75" fill="none"/>
        <rect x="44" y="42" width="16" height="64" rx="2" fill="#94a3b8"/><rect x="47" y="48" width="10" height="8" fill="#1e293b"/><rect x="47" y="62" width="10" height="8" fill="#1e293b"/><rect x="47" y="76" width="10" height="12" fill="#1e293b"/>
        <rect x="52" y="188" width="96" height="9" rx="2" fill="#0f172a"/><rect x="52" y="208" width="96" height="9" rx="2" fill="#0f172a"/>
        <circle cx="75" cy="252" r="10" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
        <rect x="226" y="116" width="14" height="52" rx="2" fill="#f1f5f9" stroke="#94a3b8"/>
        <rect x="72" y="66" width="74" height="74" rx="4" fill="#0f172a"/>
      </g>
      <g data-k="cpu" class="part">
        <rect x="80" y="74" width="58" height="58" rx="3" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
        <rect x="88" y="82" width="42" height="42" rx="2" fill="#e2e8f0" stroke="#94a3b8"/>
        <path d="M82 76 l8 0 l-8 8 z" fill="#ca8a04"/>
        <text x="109" y="108" class="lbl small">CPU</text>
      </g>
      <g data-k="fan" class="part">
        <rect x="196" y="50" width="48" height="48" rx="6" fill="#334155" stroke="#0f172a" stroke-width="2"/>
        <circle cx="220" cy="74" r="20" fill="#1e293b"/>
        <g class="fan${off}" style="transform-origin:220px 74px" fill="#94a3b8"><path d="M220 74 L220 56 A7.2 7.2 0 0 1 231.7 65 Z" transform="rotate(0 220 74)"/><path d="M220 74 L220 56 A7.2 7.2 0 0 1 231.7 65 Z" transform="rotate(90 220 74)"/><path d="M220 74 L220 56 A7.2 7.2 0 0 1 231.7 65 Z" transform="rotate(180 220 74)"/><path d="M220 74 L220 56 A7.2 7.2 0 0 1 231.7 65 Z" transform="rotate(270 220 74)"/></g>
        <circle cx="220" cy="74" r="5" fill="#64748b"/>
      </g>
      <g data-k="ram" class="part">
        <rect x="162" y="52" width="12" height="120" rx="2" fill="#1d4ed8" stroke="#1e3a8a"/>
        <rect x="178" y="52" width="12" height="120" rx="2" fill="#1d4ed8" stroke="#1e3a8a"/>
        <path d="M164 66h8M164 82h8M164 98h8M164 114h8M164 130h8M164 146h8M180 66h8M180 82h8M180 98h8M180 114h8M180 130h8M180 146h8" stroke="#facc15" stroke-width="4"/>
      </g>
      <g data-k="disk" class="part">
        <rect x="150" y="214" width="86" height="58" rx="5" fill="#64748b" stroke="#334155" stroke-width="2"/>
        <circle cx="193" cy="243" r="18" fill="#cbd5e1"/><circle cx="193" cy="243" r="4" fill="#475569"/>
      </g>
      <g data-k="psu" class="part">
        <rect x="40" y="298" width="206" height="68" rx="6" fill="#334155" stroke="#0f172a" stroke-width="2"/>
        <circle cx="90" cy="332" r="24" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
        <path d="M78 320 L102 344 M102 320 L78 344 M90 314 V350 M72 332 H108" stroke="#64748b" stroke-width="2"/>
        <path d="M170 316 l-10 18 h10 l-6 18 l18 -24 h-10 l6 -12 z" fill="#facc15"/>
      </g>
      <!-- מסך -->
      <g data-k="screen" class="part">
        <rect x="330" y="20" width="290" height="190" rx="12" fill="#0f172a"/>
        <rect x="342" y="32" width="266" height="166" rx="4" class="scr-glass${off}"/>
        <path d="M455 210 h40 l10 36 h-60 z" fill="#475569"/><rect x="420" y="244" width="110" height="10" rx="5" fill="#334155"/>
        <text x="475" y="125" class="lbl scr-word${off}">שלום!</text>
      </g>
      <!-- מקלדת -->
      <g data-k="keys" class="part">
        <rect x="330" y="300" width="210" height="70" rx="8" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
        ${[0, 1, 2].map(r => Array.from({ length: 10 }, (_, c) => `<rect x="${340 + c * 19.5}" y="${308 + r * 17}" width="15" height="13" rx="2" fill="#fff" stroke="#94a3b8"/>`).join("")).join("")}
        <rect x="390" y="${308 + 3 * 17 - 2}" width="90" height="10" rx="2" fill="#fff" stroke="#94a3b8"/>
      </g>
      <g data-k="mouse" class="part">
        <rect x="552" y="318" width="40" height="60" rx="20" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
        <path d="M572 318 V342 M552 342 H592" stroke="#64748b" stroke-width="2"/>
      </g>`;
  }

  Widgets["pc-parts"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = stage(focusable(svgWrap("0 0 640 400", pcPicture(), "מחשב שולחני פתוח", "pick-svg")),
      `<div class="pc-task"></div><div class="pc-info" aria-live="polite">לחצו על חלק בתמונה.</div>`);
    const info = container.querySelector(".pc-info");
    const update = cfg.tasks ? taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone) : (done(), null);
    if (!cfg.tasks) container.querySelector(".pc-task").remove();
    onPick(container, k => {
      const p = PC_PARTS[k];
      container.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
      info.innerHTML = `<b>${p.name}</b><br>${p.text}`;
      if (update) update(t => t.k === k);
    });
  };

  // ---------- צילום עם אזורים שלוחצים עליהם ----------
  // config: src, w, h (גודל הצילום בפיקסלים), alt, credit, spots [{ k, name, text, box: [x, y, w, h] בפיקסלים של הצילום }], tasks [{ text, k }]
  Widgets["photo-spots"] = (container, cfg, done, alreadyDone) => {
    const pct = (v, of) => (v / of * 100).toFixed(2) + "%";
    const photo = `<figure class="pc-photo" style="--ar:${cfg.w}/${cfg.h}">
        <img src="${cfg.src}" alt="${cfg.alt || ""}" draggable="false">
        ${cfg.spots.map(s => `<button type="button" class="spot" data-k="${s.k}" aria-label="${s.name}"
          style="left:${pct(s.box[0], cfg.w)};top:${pct(s.box[1], cfg.h)};width:${pct(s.box[2], cfg.w)};height:${pct(s.box[3], cfg.h)}"></button>`).join("")}
        ${cfg.credit ? `<figcaption>${cfg.credit}</figcaption>` : ""}</figure>`;
    container.innerHTML = stage(photo, `<div class="pc-task"></div><div class="pc-info" aria-live="polite">לחצו על אחד האזורים המסומנים בצילום.</div>`, "photo");
    const info = container.querySelector(".pc-info");
    const update = cfg.tasks ? taskLine(container.querySelector(".pc-task"), cfg.tasks, done, alreadyDone) : (done(), null);
    if (!cfg.tasks) container.querySelector(".pc-task").remove();
    onPick(container, k => {
      const s = cfg.spots.find(x => x.k === k);
      container.querySelectorAll(".spot").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
      info.innerHTML = `<b>${s.name}</b><br>${s.text}`;
      if (update) update(t => t.k === k);
    });
  };

  // ---------- 2. מתחרים במעבד ----------
  Widgets["cpu-race"] = (container, cfg, done, alreadyDone) => {
    const N = cfg.n || 3;
    container.innerHTML = `<div class="race">
      <div class="race-side me"><div class="race-who">🧑 אתם</div><div class="race-q">מוכנים?</div>
        <div class="race-row"><input type="text" inputmode="numeric" class="answer-input" aria-label="התשובה" disabled>
        <button type="button" class="btn small race-go">מתחילים</button></div>
        <div class="race-count"></div></div>
      <div class="race-side cpu"><div class="race-who">CPU מעבד</div><div class="race-chip"><span>0</span></div><div class="race-note">מחכה לכם…</div></div>
    </div>
    <div class="pc-info race-result" aria-live="polite">פתרו ${N} תרגילי חיבור מהר ככל שאתם יכולים.</div>`;
    const q = container.querySelector(".race-q"), input = container.querySelector("input"), go = container.querySelector(".race-go");
    const count = container.querySelector(".race-count"), result = container.querySelector(".race-result");
    const chipNum = container.querySelector(".race-chip span"), note = container.querySelector(".race-note");
    let a, b, solved, t0, timer;
    if (alreadyDone) done();

    function next() {
      a = 2 + Math.floor(Math.random() * 18); b = 2 + Math.floor(Math.random() * 18);
      q.textContent = `${a} + ${b} = ?`;
      input.value = ""; input.focus();
      count.textContent = `${solved} מתוך ${N}`;
    }
    function start() {
      solved = 0; t0 = performance.now();
      input.disabled = false; go.hidden = true; next();
      note.textContent = "מחבר מספרים…";
      clearInterval(timer);
      timer = setInterval(() => {       // מונה של המעבד: יותר ממיליארד חיבורים בשנייה
        chipNum.textContent = Math.floor((performance.now() - t0) / 1000 * 1e9).toLocaleString("en-US");
      }, 50);
    }
    function check() {
      if (input.disabled) return;
      if (+input.value.trim() !== a + b) { input.classList.add("wrong"); setTimeout(() => input.classList.remove("wrong"), 400); return; }
      solved++;
      if (solved < N) return next();
      clearInterval(timer);
      const sec = (performance.now() - t0) / 1000;
      input.disabled = true; go.hidden = false; go.textContent = "עוד פעם";
      q.textContent = "✓ סיימתם!"; count.textContent = `${N} מתוך ${N}`;
      const more = sec >= 1 ? `${Math.floor(sec)} מיליארד` : `${Math.floor(sec * 1000)} מיליון`;
      chipNum.textContent = Math.round(sec * 1e9).toLocaleString("en-US");
      note.textContent = "חיבורים באותו זמן";
      result.innerHTML = `פתרתם ${N} תרגילים ב-<b>${sec.toFixed(1)}</b> שניות. מעבד של מחשב רגיל מבצע <b>יותר ממיליארד</b> חיבורים כאלה בשנייה, כלומר באותו זמן הוא היה מספיק <b>יותר מ-${more}</b>.`;
      done();
    }
    go.addEventListener("click", start);
    input.addEventListener("input", () => { if (String(a + b).length <= input.value.trim().length) check(); });
    input.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
  };

  // ---------- 3. לוח האם ----------
  const MOBO = {
    ram:    { short: "זיכרון", name: "זיכרון", text: "המעבד קורא מהזיכרון וכותב אליו כל הזמן. לכן הזיכרון יושב קרוב למעבד, והרבה קווים מחברים ביניהם.", box: [318, 40, 70, 150], color: "#1d4ed8",
              paths: ["M262 80 H318", "M262 95 H318", "M262 110 H318", "M262 125 H318", "M262 140 H318"] },
    power:  { short: "חשמל", name: "חיבור לספק הכוח", text: "מכאן נכנס החשמל מספק הכוח, ועובר בלוח אל כל החלקים.", box: [440, 40, 50, 120], color: "#334155",
              paths: ["M440 70 H410 V30 H200 V60", "M440 100 H405 V215 H230 V172", "M440 130 H425 V270 H200 V172"] },
    usb:    { short: "USB", name: "חיבורי USB (מקלדת ועכבר)", text: "המקלדת והעכבר מחוברים כאן. כשלוחצים על מקש, המידע עובר בקווים האלה אל המעבד.", box: [20, 40, 50, 90], color: "#0ea5e9",
              paths: ["M70 60 H110 V95 H140", "M70 85 H140", "M70 110 H140"] },
    video:  { short: "מסך", name: "חיבור למסך", text: "מכאן יוצא אל המסך המידע על מה לצייר.", box: [20, 160, 50, 60], color: "#a855f7",
              paths: ["M70 175 H150 V172", "M70 200 H175 V172"] },
    disk:   { short: "אחסון", name: "חיבור לאחסון", text: "דרכו המעבד קורא קבצים ושומר אותם.", box: [250, 225, 90, 35], color: "#64748b",
              paths: ["M290 225 V200 H240 V172", "M305 225 V185 H250 V172"] }
  };
  Widgets["mobo"] = (container, cfg, done, alreadyDone) => {
    const need = cfg.need || 3;
    const keys = Object.keys(MOBO);
    const lbl = (k, x, y) => `<text x="${x}" y="${y}" class="lbl light small">${MOBO[k].short}</text>`;
    const inner = `<rect x="6" y="10" width="500" height="270" rx="10" fill="#166534" stroke="#14532d" stroke-width="3"/>
      ${keys.map(k => `<g class="trace" data-t="${k}">${MOBO[k].paths.map(d => `<path d="${d}"/>`).join("")}</g>`).join("")}
      <g class="mobo-cpu"><rect x="140" y="60" width="122" height="112" rx="6" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
        <rect x="165" y="82" width="72" height="68" rx="4" fill="#cbd5e1" stroke="#64748b"/><text x="201" y="122" class="lbl">CPU</text></g>
      ${keys.map(k => { const [x, y, w, h] = MOBO[k].box; return `<g class="part" data-k="${k}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${MOBO[k].color}" stroke="#0f172a" stroke-width="1.5"/></g>`; }).join("")}
      <path d="M330 52 h46 M330 72 h46 M330 92 h46 M330 112 h46 M330 132 h46 M330 152 h46 M330 172 h46" stroke="#facc15" stroke-width="5" pointer-events="none"/>
      ${lbl("ram", 353, 205)}${lbl("power", 465, 176)}${lbl("usb", 45, 146)}${lbl("video", 45, 236)}${lbl("disk", 295, 247)}`;
    container.innerHTML = stage(focusable(svgWrap("0 0 512 290", inner, "לוח אם", "pick-svg")),
      `<div class="pc-task"></div><div class="pc-info" aria-live="polite">לחצו על חלק בלוח, וראו את הקווים שמחברים אותו למעבד.</div>`);
    const info = container.querySelector(".pc-info");
    const tasks = ["לחצו על חלק בלוח", "לחצו על חלק אחר", "ועוד חלק אחד"].slice(0, need).map((text, i) => ({ text, i }));
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const seen = new Set();
    onPick(container, k => {
      container.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
      container.querySelectorAll(".trace").forEach(t => t.classList.toggle("on", t.dataset.t === k));
      info.innerHTML = `<b>${MOBO[k].name}</b><br>${MOBO[k].text}`;
      seen.add(k);
      update(t => seen.size > t.i);
    });
  };

  // ---------- 4. מיון לקבוצות: כרטיס אחד בכל פעם ----------
  // config: cats — הקבוצות; items [{ name, icon, ans: [קבוצות], why }]; hint — מה לכתוב כשטועים
  // כשלפריט יש שתי תשובות (מסך מגע), מופיע גם כפתור "X וגם Y"
  Widgets["sort"] = (container, cfg, done, alreadyDone) => {
    const { cats, items } = cfg;
    const choices = cats.map(c => [c]);
    items.forEach(it => { if (it.ans.length > 1 && !choices.some(ch => same(ch, it.ans))) choices.push(it.ans); });
    function same(a, b) { return a.length === b.length && a.every(x => b.includes(x)); }
    container.innerHTML = `<div class="sorter">
      <div class="bins" style="--n:${cats.length}">${cats.map(c => `<div class="bin" data-c="${c}"><div class="bin-title">${c}</div><div class="bin-items"></div></div>`).join("")}</div>
      <div class="sort-now">
        <div class="sort-card"><div class="sort-icon"></div><div class="sort-name"></div></div>
        <div class="sort-side">
          <div class="sort-q"></div>
          <div class="sort-choices">${choices.map((ch, i) => `<button type="button" class="btn ghost sort-ch" data-i="${i}">${ch.join(" וגם ")}</button>`).join("")}</div>
        </div>
      </div>
      <div class="pc-info sort-msg" aria-live="polite"></div></div>`;
    const card = container.querySelector(".sort-card"), msg = container.querySelector(".sort-msg");
    const q = container.querySelector(".sort-q"), btns = [...container.querySelectorAll(".sort-ch")];
    let cur = 0, busy = false;
    const addToBins = it => it.ans.forEach(c => container.querySelector(`.bin[data-c="${c}"] .bin-items`)
      .insertAdjacentHTML("beforeend", `<span class="bin-item" title="${it.name}">${it.icon}<small>${it.name}</small></span>`));
    function show() {
      if (cur >= items.length) {
        card.innerHTML = `<div class="sort-icon">✓</div><div class="sort-name">סיימתם!</div>`;
        card.classList.add("ok");
        container.querySelector(".sorter").classList.add("all-done");
        q.textContent = "מיינתם את כל הכרטיסים.";
        btns.forEach(b => b.disabled = true);
        return;
      }
      const it = items[cur];
      card.className = "sort-card";
      card.innerHTML = `<div class="sort-icon">${it.icon}</div><div class="sort-name">${it.name}</div>`;
      q.innerHTML = `כרטיס ${cur + 1} מתוך ${items.length}: לאיזו קבוצה הוא שייך?`;
    }
    if (alreadyDone) { items.forEach(addToBins); cur = items.length; show(); done(); return; }
    msg.textContent = cfg.intro || "בחרו קבוצה לכל כרטיס.";
    show();
    container.addEventListener("click", e => {
      const b = e.target.closest(".sort-ch");
      if (!b || busy || cur >= items.length) return;
      const it = items[cur];
      if (same(choices[+b.dataset.i], it.ans)) {
        busy = true;
        card.classList.add("ok");
        msg.innerHTML = `✓ <b>${it.name}</b>: ${it.ans.join(" וגם ")}. ${it.why || ""}`;
        addToBins(it);
        setTimeout(() => { cur++; busy = false; show(); if (cur >= items.length) done(); }, it.why ? 1400 : 700);
      } else {
        card.classList.remove("bad"); void card.offsetWidth; card.classList.add("bad");
        msg.innerHTML = `לא בדיוק. ${it.hint || cfg.hint || "נסו שוב."}`;
      }
    });
  };

  // ---------- 5. מקור כוח ----------
  Widgets["power"] = (container, cfg, done, alreadyDone) => {
    const inner = `
      <rect x="10" y="250" width="70" height="90" rx="8" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
      <circle cx="35" cy="295" r="6" fill="#475569"/><circle cx="55" cy="295" r="6" fill="#475569"/>
      <text x="45" y="362" class="lbl small">שקע · 230V</text>
      <path d="M80 295 C120 295 120 332 165 332" class="cable thick"/>
      <g transform="translate(120 0)">${pcPicture(false)}</g>`;
    container.innerHTML = stage(svgWrap("0 0 760 400", inner, "מחשב עם ספק כוח", "power-svg off"),
      `<div class="power-ctrl"><button type="button" class="power-btn" aria-pressed="false"><span>⏻</span> הדלקה</button></div>
       <div class="pc-info" aria-live="polite">המחשב מחובר לשקע, אבל כבוי. לחצו על כפתור ההדלקה.</div>
       <div class="power-volts" hidden>230V מהשקע ← ספק הכוח ← <b>12V</b>, <b>5V</b> ו-<b>3.3V</b> לחלקים</div>`);
    const wrap = container.querySelector(".power-svg"), btn = container.querySelector(".power-btn");
    const info = container.querySelector(".pc-info"), volts = container.querySelector(".power-volts");
    let on = false;
    if (alreadyDone) done();
    btn.addEventListener("click", () => {
      on = !on;
      wrap.classList.toggle("off", !on);
      container.querySelectorAll(".fan, .scr-glass, .scr-word").forEach(x => x.classList.toggle("off", !on));
      btn.setAttribute("aria-pressed", on);
      btn.innerHTML = `<span>⏻</span> ${on ? "כיבוי" : "הדלקה"}`;
      volts.hidden = !on;
      info.innerHTML = on
        ? "ספק הכוח מקבל 230 וולט מהשקע ומחלק לחלקים חשמל במתח נמוך. המאוורר מסתובב והמסך נדלק."
        : "בלי חשמל אף חלק לא עובד: לא המעבד, לא הזיכרון ולא המסך. מה שהיה בזיכרון (RAM) נמחק.";
      if (on) done();
    });
  };

  // ---------- 6. העברת נתונים ----------
  const KEYS = { A: 4, B: 5, C: 6, D: 7 };   // מספר המקש שהמקלדת שולחת (קוד USB)
  Widgets["data-flow"] = (container, cfg, done, alreadyDone) => {
    const need = cfg.need || 3;
    const inner = `
      <rect x="8" y="20" width="200" height="140" rx="10" fill="#0f172a"/><rect x="18" y="30" width="180" height="120" rx="4" fill="#1e293b" class="df-glass"/>
      <text x="108" y="102" class="df-text" text-anchor="middle"></text>
      <text x="108" y="182" class="lbl small">מסך · פלט</text>
      <rect x="290" y="45" width="90" height="90" rx="8" fill="#94a3b8" stroke="#334155" stroke-width="2" class="df-cpu"/>
      <rect x="305" y="60" width="60" height="60" rx="4" fill="#cbd5e1" stroke="#64748b"/><text x="335" y="96" class="lbl">CPU</text>
      <text x="335" y="160" class="lbl small">מעבד</text>
      <rect x="470" y="60" width="160" height="60" rx="8" fill="#e2e8f0" stroke="#64748b" stroke-width="2"/>
      ${Array.from({ length: 7 }, (_, c) => `<rect x="${480 + c * 21}" y="70" width="16" height="14" rx="2" fill="#fff" stroke="#94a3b8"/><rect x="${480 + c * 21}" y="92" width="16" height="14" rx="2" fill="#fff" stroke="#94a3b8"/>`).join("")}
      <text x="550" y="145" class="lbl small">מקלדת · קלט</text>
      <path d="M470 90 H380" class="df-wire"/><path d="M290 90 H208" class="df-wire"/>
      <g class="df-bits"></g>`;
    container.innerHTML = stage(svgWrap("0 0 640 195", inner, "מקלדת, מעבד ומסך"),
      `<div class="df-keys">${Object.keys(KEYS).map(k => `<button type="button" class="df-key" data-key="${k}">${k}</button>`).join("")}</div>
         <div class="pc-info df-info" aria-live="polite">לחצו על מקש.</div>
         <div class="mission-line">הקלידו ${need} אותיות: <b class="count">0</b>/${need}</div>`, "df");
    const bitsG = container.querySelector(".df-bits"), text = container.querySelector(".df-text"), cpu = container.querySelector(".df-cpu");
    const info = container.querySelector(".df-info"), cnt = container.querySelector(".count"), btns = [...container.querySelectorAll(".df-key")];
    let typed = 0, busy = false;
    if (alreadyDone) { cnt.textContent = need; done(); }

    // שורה של ביטים שנוסעת מ-x0 ל-x1
    function travel(bits, x0, x1, ms) {
      return new Promise(res => {
        bitsG.innerHTML = bits.split("").map((b, i) => `<g data-i="${i}"><circle r="7" class="bit b${b}"/><text class="bit-t" dy="4">${b}</text></g>`).join("");
        const gs = [...bitsG.children], gap = 15, t0 = performance.now();
        const total = reduced() ? 1 : ms;
        (function frame() {
          const t = performance.now();
          const p = Math.min(1, (t - t0) / total);
          gs.forEach((g, i) => {
            const x = x0 + (x1 - x0) * p + (x1 > x0 ? -1 : 1) * i * gap * (1 - p);
            g.setAttribute("transform", `translate(${x} 72)`);
          });
          p < 1 ? setTimeout(frame, 16) : res();
        })();
      });
    }
    async function press(k) {
      if (busy) return;
      busy = true; btns.forEach(b => b.disabled = true);
      const bits = KEYS[k].toString(2).padStart(8, "0");
      info.innerHTML = `1. המקלדת שולחת את המספר של המקש ${k}: <b>${KEYS[k]}</b>, בביטים <b dir="ltr">${bits}</b>`;
      await travel(bits, 470, 380, 1100);
      bitsG.innerHTML = ""; cpu.classList.add("busy");
      info.innerHTML = `2. המעבד מקבל את המספר ${KEYS[k]}, ובודק בתוכנית מה לעשות: להוסיף את האות ${k} למסך.`;
      await new Promise(r => setTimeout(r, reduced() ? 300 : 900));
      cpu.classList.remove("busy");
      info.innerHTML = `3. המעבד שולח למסך מה לצייר, והאות ${k} מופיעה.`;
      await travel("10110100", 290, 208, 900);
      bitsG.innerHTML = "";
      text.textContent = (text.textContent + k).slice(-10);
      typed++;
      if (!alreadyDone) { cnt.textContent = Math.min(typed, need); if (typed >= need) done(); }
      busy = false; btns.forEach(b => b.disabled = false);
    }
    btns.forEach(b => b.addEventListener("click", () => press(b.dataset.key)));
  };

  // ---------- 8. ESP32: לחצן וזמזם ----------
  Widgets["esp-sim"] = (container, cfg, done, alreadyDone) => {
    const pins = Array.from({ length: 15 }, (_, i) => `<rect x="${178 + i * 16}" y="96" width="6" height="12" fill="#d4d4d8"/><rect x="${178 + i * 16}" y="232" width="6" height="12" fill="#d4d4d8"/>`).join("");
    const inner = `
      <!-- מחשב נייד -->
      <rect x="10" y="110" width="110" height="74" rx="6" fill="#334155"/><rect x="18" y="118" width="94" height="58" rx="2" fill="#38bdf8" class="esp-laptop"/>
      <path d="M2 188 H128 L120 198 H10 Z" fill="#64748b"/>
      <text x="65" y="222" class="lbl small">מחשב</text><text x="145" y="145" class="lbl small usb-t">USB</text>
      <!-- כבל USB -->
      <g class="esp-usb esp-plug" tabindex="0" role="button" aria-label="כבל USB: לחצו כדי לנתק או לחבר"><path d="M120 160 C140 160 140 170 168 170" class="usb-hit"/><path d="M120 160 C140 160 140 170 168 170" class="cable thick"/><rect x="160" y="163" width="14" height="14" rx="3" fill="#e5e7eb" stroke="#64748b"/></g>
      <!-- הכרטיס -->
      <g class="esp-board">
        <rect x="170" y="104" width="250" height="132" rx="8" fill="#1e3a8a" stroke="#0f172a" stroke-width="2"/>${pins}
        <rect x="250" y="128" width="110" height="84" rx="4" fill="#cbd5e1" stroke="#64748b" stroke-width="2" class="esp-chip"/>
        <text x="305" y="166" class="lbl">ESP32</text><text x="305" y="188" class="lbl chip-t">מעבד + זיכרון</text>
        <text x="285" y="268" class="pin-t start">G4</text><text x="397" y="80" class="pin-t start">G23</text>
      </g>
      <!-- חוטים -->
      <path d="M277 244 V300 H180" class="esp-wire blue"/><path d="M389 96 V60 H470" class="esp-wire red"/>
      <g class="esp-dots"></g>
      <!-- לחצן -->
      <g class="esp-button" tabindex="0" role="button" aria-label="לחצן">
        <rect x="120" y="272" width="60" height="56" rx="6" fill="#1f2937"/><circle cx="150" cy="300" r="18" class="cap"/>
        <text x="150" y="348" class="lbl small">לחצן · קלט</text>
      </g>
      <!-- זמזם -->
      <g class="esp-buzzer"><circle cx="500" cy="60" r="30" fill="#111827"/><circle cx="500" cy="60" r="6" fill="#374151"/>
        <path d="M540 40 q12 20 0 40 M552 30 q20 30 0 60 M564 20 q26 40 0 80" class="waves"/>
        <text x="500" y="112" class="lbl small">זמזם · פלט</text></g>`;
    container.innerHTML = stage(svgWrap("0 20 600 335", inner, "כרטיס ESP32 עם לחצן וזמזם", "esp-sim"),
      `<div class="pc-task"></div>
       <div class="pc-info" aria-live="polite">לחצו על הלחצן האדום בשרטוט והחזיקו.</div>`);
    const tasks = [
      { text: "לחצו על הלחצן", t: "press" },
      { text: "נתקו את כבל ה-USB (לחצו על הכבל), ולחצו שוב על הלחצן", t: "press-off" },
      { text: "חברו את הכבל בחזרה (לחצו עליו שוב)", t: "plug" }
    ];
    const update = taskLine(container.querySelector(".pc-task"), tasks, done, alreadyDone);
    const wrap = container.querySelector(".pc-svg.esp-sim"), btn = container.querySelector(".esp-button");
    const dots = container.querySelector(".esp-dots"), info = container.querySelector(".pc-info"), plug = container.querySelector(".esp-plug");
    let powered = true, down = false, anim = 0;

    // נקודות שזזות על מסלול (רשימת נקודות)
    function run(path, color, ms) {
      const id = ++anim;
      return new Promise(res => {
        const segs = []; let L = 0;
        for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); segs.push(d); L += d; }
        const at = s => { for (let i = 0; i < segs.length; i++) { if (s <= segs[i]) { const f = s / segs[i]; return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f]; } s -= segs[i]; } return path[path.length - 1]; };
        dots.innerHTML = [0, 1, 2].map(() => `<circle r="6" fill="${color}" stroke="#fff" stroke-width="2"/>`).join("");
        const cs = [...dots.children], t0 = performance.now(), total = reduced() ? 1 : ms;
        (function frame() {
          const t = performance.now();
          if (id !== anim) return res(false);
          const p = Math.min(1, (t - t0) / total);
          cs.forEach((c, i) => { const [x, y] = at(Math.max(0, p * L - i * 18)); c.setAttribute("cx", x); c.setAttribute("cy", y); });
          p < 1 ? setTimeout(frame, 16) : (dots.innerHTML = "", res(true));
        })();
      });
    }
    async function press() {
      if (down) return;
      down = true; btn.classList.add("down");
      if (!powered) {
        info.innerHTML = "אין חשמל: הכרטיס כבוי, והמעבד לא בודק את הלחצן. שום דבר לא קורה.";
        update(t => t.t === "press-off");
        return;
      }
      info.innerHTML = "1. הלחצן מחבר את רגל G4 לאדמה. המעבד מרגיש את השינוי ברגל.";
      if (!await run([[180, 300], [277, 300], [277, 244]], "#2563eb", 600) || !down) return;
      wrap.classList.add("thinking");
      info.innerHTML = "2. התוכנית שרצה במעבד אומרת: כשהלחצן לחוץ, לצפצף.";
      await new Promise(r => setTimeout(r, reduced() ? 100 : 350));
      wrap.classList.remove("thinking");
      if (!down) return;
      if (!await run([[389, 96], [389, 60], [470, 60]], "#dc2626", 500) || !down) return;
      wrap.classList.add("beep"); tone(true);
      info.innerHTML = "3. המעבד שולח אות ברגל G23, והזמזם מצפצף. עזבו את הלחצן כדי להפסיק.";
      update(t => t.t === "press");
    }
    function release() {
      if (!down) return;
      down = false; anim++; dots.innerHTML = "";
      btn.classList.remove("down"); wrap.classList.remove("beep", "thinking"); tone(false);
    }
    btn.addEventListener("pointerdown", e => { e.preventDefault(); press(); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => btn.addEventListener(ev, release));
    btn.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); press(); } });
    btn.addEventListener("keyup", release);
    const toggle = () => {
      release();
      powered = !powered;
      wrap.classList.toggle("unplugged", !powered);
      info.innerHTML = powered
        ? "הכרטיס מקבל חשמל דרך כבל ה-USB, והתוכנית שבזיכרון שלו מתחילה לרוץ מההתחלה."
        : "הכבל מנותק: אין חשמל, והכרטיס כבוי.";
      if (powered) update(t => t.t === "plug");
    };
    plug.addEventListener("click", toggle);
    plug.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } });
  };
})();
