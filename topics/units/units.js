// ===== רכיבים ליישום "יחידות: כמה זה מגה?" =====
// משתמש בעזרים מ-../esp32-inside/esp.js (window.EspKit) ובעיצוב של computer.css ו-esp.css.
//   Widgets["prefixes"]    — קילו, מגה, ג'יגה, טרה: כל שלב גדול פי אלף. רשת של 1,000 ריבועים
//   Widgets["byte-unit"]   — ביט ובית: שמונה נורות הן בית, וכמה בתים יש במילה (UTF-8)
//   Widgets["storage"]     — כמה נכנס? בוחרים מקום שמירה ופריט, ורואים כמה פעמים הוא נכנס
//   Widgets["hz"]          — הרץ: נורה מהבהבת, ואז קפיצה ל-kHz, MHz
//   Widgets["bitrate"]     — שולחים קובץ בכבל, ב-Bluetooth או ב-WiFi: כמה זמן זה לוקח
//   Widgets["link-map"]    — שרטוט של הכרטיס: לוחצים על חיבור ורואים את המהירות שלו, בסרגל מהירויות
//   Widgets["small-units"] — מילי ומיקרו: sleep_ms ו-sleep_us, ובדיקת זמן תגובה

(function () {
  const { reduced, svgWrap, stage, taskLine, part, onPick } = window.EspKit;
  const fmt = n => Math.round(n).toLocaleString("en-US");
  // עיגול ל-2 ספרות משמעותיות: 85,899,345 → 86,000,000
  const roughly = n => { if (n < 100) return Math.round(n); const p = Math.pow(10, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
  const KB = 1024, MB = 1024 * KB, GB = 1024 * MB;
  // בלי רווח בין המספר ליחידה (520KB): עם רווח, בתוך משפט בעברית זה מתהפך ל-"KB 520"
  const sizeTxt = b => b >= GB ? `${+(b / GB).toFixed(1)}GB` : b >= MB ? `${+(b / MB).toFixed(1)}MB` : b >= KB ? `${+(b / KB).toFixed(1)}KB` : `${b}B`;
  const box = (html, cls = "") => `<div class="un-box ${cls}">${html}</div>`;
  const live = c => c.isConnected;

  // ---------- 1. שמות של מספרים ----------
  Widgets["prefixes"] = (container, cfg, done, alreadyDone) => {
    const L = [
      { sym: "", name: "אחד", num: "1", ex: "ריבוע אחד. הגדילו פי אלף." },
      { sym: "k", name: "קילו", num: "1,000", word: "אלף", ex: "<b>קילו = אלף.</b> קילוגרם הוא 1,000 גרם, וקילומטר הוא 1,000 מטר." },
      { sym: "M", name: "מגה", num: "1,000,000", word: "מיליון", ex: "<b>מגה = מיליון:</b> אלף קילו." },
      { sym: "G", name: "ג'יגה", num: "1,000,000,000", word: "מיליארד", ex: "<b>ג'יגה = מיליארד:</b> אלף מגה." },
      { sym: "T", name: "טרה", num: "1,000,000,000,000", word: "טריליון", ex: "<b>טרה = טריליון:</b> אלף ג'יגה, כלומר אלף מיליארד." }
    ];
    const cells = [];
    for (let r = 0; r < 25; r++) for (let c = 0; c < 40; c++)
      cells.push(`<rect x="${20 + c * 12}" y="${14 + r * 12}" width="11" height="11" rx="1.5" class="${r + c === 0 ? "one" : ""}"/>`);
    const inner = `<g class="pf-grid">${cells.join("")}</g>
      <g class="pf-single"><rect x="200" y="94" width="120" height="120" rx="10" class="one"/></g>
      <text class="lbl pf-cap" x="260" y="338"></text>`;
    container.innerHTML = stage(svgWrap("0 0 520 350", inner, "רשת של אלף ריבועים"),
      `<div class="pc-task"></div>
       <ol class="un-ladder">${L.map((l, i) => `<li data-i="${i}"><b>${l.name}${l.sym ? ` (${l.sym})` : ""}</b><span dir="ltr">${l.num}</span></li>`).join("")}</ol>
       <div class="un-btns"><button type="button" class="btn small up">× 1,000</button><button type="button" class="btn ghost small down">÷ 1,000</button></div>
       <div class="pc-info" aria-live="polite"></div>`);
    const $ = s => container.querySelector(s);
    const grid = $(".pf-grid"), single = $(".pf-single"), cap = $(".pf-cap"), info = $(".pc-info"), up = $(".up"), down = $(".down");
    let at = 0, maxAt = 0;
    const update = taskLine($(".pc-task"), [
      { text: "לחצו על \"× 1,000\" עד מגה", k: 2 },
      { text: "המשיכו עד טרה", k: 4 }
    ], done, alreadyDone);
    function paint(anim) {
      const l = L[at];
      grid.style.display = at ? "" : "none"; single.style.display = at ? "none" : "";
      cap.textContent = at ? `1,000 ריבועים של ${L[at - 1].name} = ${l.name} אחד` : "1";
      if (anim && !reduced()) { grid.classList.remove("in"); void grid.getBoundingClientRect(); grid.classList.add("in"); }
      info.innerHTML = l.ex;
      container.querySelectorAll(".un-ladder li").forEach(li => li.classList.toggle("on", +li.dataset.i === at));
      up.disabled = at === L.length - 1; down.disabled = at === 0;
    }
    up.addEventListener("click", () => { if (at < L.length - 1) { at++; maxAt = Math.max(maxAt, at); paint(true); update(t => maxAt >= t.k); } });
    down.addEventListener("click", () => { if (at) { at--; paint(false); } });
    paint(false);
  };

  // ---------- 2. ביט ובית ----------
  Widgets["byte-unit"] = (container, cfg, done, alreadyDone) => {
    const bulbs = Array.from({ length: 8 }, (_, i) => `<button type="button" class="un-bit" data-i="${i}" aria-pressed="false" aria-label="ביט ${i + 1}"></button>`).join("");
    container.innerHTML = stage(box(`
        <div class="un-bits" dir="ltr">${bulbs}</div>
        <div class="un-eq"><span class="nb">0</span> ביטים דולקים · <b>8 ביטים = בית (Byte) אחד</b></div>
        <input type="text" class="un-word" maxlength="12" dir="auto" autocomplete="off" placeholder="הקלידו מילה…" aria-label="מילה">
        <div class="un-wordbytes" dir="auto"></div>
        <div class="un-eq un-sum"></div>`),
      `<div class="pc-task"></div><div class="pc-info" aria-live="polite">כל נורה היא <b>ביט (Bit)</b>: דולקת או כבויה, 1 או 0. לחצו על הנורות.</div>`);
    const $ = s => container.querySelector(s);
    const info = $(".pc-info"), word = $(".un-word"), wb = $(".un-wordbytes"), sum = $(".un-sum"), nb = $(".nb");
    const enc = new TextEncoder();
    let clicks = 0;
    const update = taskLine($(".pc-task"), [
      { text: "לחצו על כמה נורות", k: "bits" },
      { text: "הקלידו מילה באנגלית בת 4 אותיות", k: "word" },
      { text: "הוסיפו אות בעברית. כמה בתים היא תופסת?", k: "he" }
    ], done, alreadyDone);
    container.querySelectorAll(".un-bit").forEach(b => b.addEventListener("click", () => {
      const on = !b.classList.contains("on");
      b.classList.toggle("on", on); b.setAttribute("aria-pressed", on);
      nb.textContent = container.querySelectorAll(".un-bit.on").length;
      clicks++; update(t => t.k === "bits" && clicks >= 3);
    }));
    word.addEventListener("input", () => {
      const chars = Array.from(word.value);
      wb.innerHTML = chars.map(ch => {
        const n = enc.encode(ch).length;
        return `<span class="un-ch ${n > 1 ? "multi" : ""}"><b>${ch === " " ? "␣" : ch.replace(/[<&]/g, "")}</b><i>${"▮".repeat(n)}</i></span>`;
      }).join("");
      const bytes = enc.encode(word.value).length;
      sum.innerHTML = bytes ? `<b>${bytes}</b> בתים = <b>${bytes * 8}</b> ביטים` : "";
      const he = /[א-ת]/.test(word.value);
      info.innerHTML = he
        ? "כל ▮ הוא בית. אות באנגלית תופסת <b>בית אחד</b>, ואות בעברית <b>שני בתים</b>, כי יש הרבה יותר אותיות וסימנים מכמה שנכנס בבית אחד."
        : "כל ▮ הוא בית אחד, כלומר 8 ביטים. כל אות באנגלית היא בית אחד.";
      update(t => t.k === "word" ? /[A-Za-z]{4}/.test(word.value) : t.k === "he" ? he : false);
    });
  };

  // ---------- 3. כמה נכנס? ----------
  Widgets["storage"] = (container, cfg, done, alreadyDone) => {
    const PLACES = [
      { k: "ram", n: "RAM של ה-ESP32", b: 520 * KB },
      { k: "flash", n: "פלאש של ה-ESP32", b: 4 * MB },
      { k: "pcram", n: "RAM של מחשב נייד", b: 8 * GB },
      { k: "disk", n: "דיסק של מחשב נייד", b: 512 * GB }
    ];
    const ITEMS = [
      { k: "msg", n: "הודעה קצרה", icon: "💬", b: 100 },
      { k: "prog", n: "תוכנית MicroPython", icon: "📄", b: 2 * KB },
      { k: "photo", n: "תמונה מטלפון", icon: "🖼️", b: 3 * MB },
      { k: "movie", n: "סרט", icon: "🎬", b: 2 * GB }
    ];
    container.innerHTML = stage(box(`<div class="st-icons" aria-hidden="true"></div><div class="st-big"></div><div class="st-calc" dir="ltr"></div>`, "st-out"),
      `<div class="pc-task"></div>
       <div class="un-lbl">איפה שומרים?</div>
       <div class="seg seg2 st-place">${PLACES.map(p => `<button type="button" class="btn ghost small" data-k="${p.k}">${p.n}<small>${sizeTxt(p.b)}</small></button>`).join("")}</div>
       <div class="un-lbl">מה שומרים?</div>
       <div class="seg seg2 st-item">${ITEMS.map(x => `<button type="button" class="btn ghost small" data-k="${x.k}">${x.icon} ${x.n}<small>${sizeTxt(x.b)}</small></button>`).join("")}</div>`);
    const $ = s => container.querySelector(s);
    const icons = $(".st-icons"), big = $(".st-big"), calc = $(".st-calc");
    let place = PLACES[0], item = ITEMS[0];
    const tried = new Set();
    const update = taskLine($(".pc-task"), [
      { text: "בחרו את ה-RAM של ה-ESP32 ותמונה מטלפון", k: "ram/photo" },
      { text: "כמה תוכניות נכנסות בפלאש של ה-ESP32?", k: "flash/prog" },
      { text: "וכמה סרטים נכנסים בדיסק של מחשב נייד?", k: "disk/movie" }
    ], done, alreadyDone);
    function paint() {
      const n = Math.floor(place.b / item.b);
      container.querySelectorAll(".st-place .btn").forEach(b => b.classList.toggle("on", b.dataset.k === place.k));
      container.querySelectorAll(".st-item .btn").forEach(b => b.classList.toggle("on", b.dataset.k === item.k));
      icons.textContent = n ? item.icon.repeat(Math.min(n, 40)) + (n > 40 ? " …" : "") : "🚫";
      big.innerHTML = n
        ? `${(/^[A-Za-z]/.test(place.n) ? "ב-" : "ב") + place.n} נכנסים ${n > 999 ? "בערך " : ""}<b>${fmt(n > 999 ? roughly(n) : n)}</b> × ${item.n}`
        : `<b>לא נכנס אפילו אחד.</b> צריך מקום גדול פי ${Math.round(item.b / place.b)} בערך.`;
      calc.textContent = n ? `${sizeTxt(place.b)} ÷ ${sizeTxt(item.b)} ${n > 999 ? "≈ " + fmt(roughly(n)) : "= " + fmt(n)}` : `${sizeTxt(item.b)} ÷ ${sizeTxt(place.b)} ≈ ${Math.round(item.b / place.b)}`;
      tried.add(place.k + "/" + item.k);
      update(t => tried.has(t.k));
    }
    container.querySelectorAll(".st-place .btn").forEach(b => b.addEventListener("click", () => { place = PLACES.find(p => p.k === b.dataset.k); paint(); }));
    container.querySelectorAll(".st-item .btn").forEach(b => b.addEventListener("click", () => { item = ITEMS.find(x => x.k === b.dataset.k); paint(); }));
    paint();
  };

  // ---------- 4. הרץ: פעמים בשנייה ----------
  Widgets["hz"] = (container, cfg, done, alreadyDone) => {
    const JUMPS = [{ k: "k", label: "1kHz", n: 1e3 }, { k: "M", label: "1MHz", n: 1e6 }, { k: "esp", label: "240MHz", n: 240e6, sub: "הקצב של ה-ESP32" }];
    const inner = `<circle class="hz-glow" cx="260" cy="120" r="80"/><circle class="hz-led" cx="260" cy="120" r="46"/>
      <path d="M244 166 V220 M276 166 V236" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/>
      <text class="lbl hz-count" x="260" y="270"></text>`;
    container.innerHTML = stage(svgWrap("0 0 520 290", inner, "נורה מהבהבת"),
      `<div class="pc-task"></div>
       <button type="button" class="btn small go">▶ הפעלה</button>
       <label class="un-range">קצב: <input type="range" min="1" max="10" value="1" class="rate" aria-label="הבהובים בשנייה"> <b class="rv">1Hz</b></label>
       <div class="seg hz-jumps">${JUMPS.map(j => `<button type="button" class="btn ghost small" data-k="${j.k}">${j.label}${j.sub ? `<small>${j.sub}</small>` : ""}</button>`).join("")}</div>
       <div class="pc-info" aria-live="polite">הנורה תהבהב פעם אחת בכל שנייה: <b>הרץ אחד (1Hz)</b>. לחצו על "הפעלה".</div>`);
    const $ = s => container.querySelector(s);
    const led = $(".hz-led"), glow = $(".hz-glow"), count = $(".hz-count"), rate = $(".rate"), rv = $(".rv"), info = $(".pc-info"), go = $(".go");
    let timer = null, n = 0, on = false, hz = 1, jumped = null;
    const update = taskLine($(".pc-task"), [
      { text: "הפעילו את הנורה", k: "go" },
      { text: "הגבירו ל-10 הבהובים בשנייה", k: "10" },
      { text: "קפצו לקצב של ה-ESP32", k: "esp" }
    ], done, alreadyDone);
    const setLit = v => { led.classList.toggle("on", v); glow.classList.toggle("on", v); };
    function stop() { clearInterval(timer); timer = null; }
    function run() {
      stop(); jumped = null; led.classList.remove("steady"); glow.classList.remove("steady");
      container.querySelectorAll(".hz-jumps .btn").forEach(b => b.classList.remove("on"));
      timer = setInterval(() => {
        if (!live(container)) return stop();
        on = !on; setLit(on);
        if (on) { n++; count.textContent = `הבהובים: ${n}`; }
      }, 500 / hz);
    }
    go.addEventListener("click", () => {
      if (timer) { stop(); setLit(false); go.textContent = "▶ הפעלה"; return; }
      n = 0; run(); go.textContent = "⏸ עצירה"; update(t => t.k === "go");
    });
    rate.addEventListener("input", () => {
      hz = +rate.value; rv.textContent = `${hz}Hz`;
      info.innerHTML = `בקצב <b>${hz}Hz</b> הנורה מהבהבת ${hz} פעמים בכל שנייה.`;
      if (timer || jumped) { run(); go.textContent = "⏸ עצירה"; }
      if (hz === 10) update(t => t.k === "10");
    });
    container.querySelectorAll(".hz-jumps .btn").forEach(b => b.addEventListener("click", () => {
      const j = JUMPS.find(x => x.k === b.dataset.k);
      stop(); jumped = j; go.textContent = "▶ הפעלה";
      container.querySelectorAll(".hz-jumps .btn").forEach(x => x.classList.toggle("on", x === b));
      led.classList.add("steady"); glow.classList.add("steady"); setLit(true);
      count.textContent = `בשנייה אחת: ${fmt(j.n)}`;
      info.innerHTML = j.k === "esp"
        ? "בקצב <b>240MHz</b> יש 240 מיליון פעימות בכל שנייה. זה הקצב של השעון של ה-ESP32. העין רואה אור קבוע, כי היא לא מספיקה לראות את ההבהובים."
        : `בקצב <b>${j.label}</b> יש ${fmt(j.n)} הבהובים בכל שנייה. כבר מעל כמה עשרות הבהובים בשנייה העין לא מספיקה, והנורה נראית דולקת כל הזמן.`;
      if (j.k === "esp") update(t => t.k === "esp");
    }));
  };

  // ---------- 5. מהירות העברה: ביטים בשנייה ----------
  Widgets["bitrate"] = (container, cfg, done, alreadyDone) => {
    const FILES = [{ k: "msg", n: "הודעה קצרה", icon: "💬", b: 100 }, { k: "prog", n: "תוכנית", icon: "📄", b: 2 * KB }, { k: "photo", n: "תמונה", icon: "🖼️", b: 3 * MB }];
    const LINKS = [{ k: "cable", n: "כבל ל-Thonny", bps: 115200, txt: "115,200bps" }, { k: "bt", n: "Bluetooth", bps: 1e6, txt: "בערך 1Mbps" }, { k: "wifi", n: "WiFi", bps: 20e6, txt: "בערך 20Mbps" }];
    container.innerHTML = stage(box(`<div class="br-track"><div class="br-fill"></div><span class="br-file"></span></div>
        <div class="br-time"></div><div class="br-calc"></div>`, "br-out"),
      `<div class="pc-task"></div>
       <div class="un-lbl">מה שולחים?</div>
       <div class="seg seg2 br-files">${FILES.map(f => `<button type="button" class="btn ghost small" data-k="${f.k}">${f.icon} ${f.n}<small>${sizeTxt(f.b)}</small></button>`).join("")}</div>
       <div class="un-lbl">באיזו דרך?</div>
       <div class="seg seg2 br-links">${LINKS.map(l => `<button type="button" class="btn ghost small" data-k="${l.k}">${l.n}<small>${l.txt}</small></button>`).join("")}</div>
       <button type="button" class="btn small send">📤 שליחה</button>`);
    const $ = s => container.querySelector(s);
    const fill = $(".br-fill"), fileEl = $(".br-file"), timeEl = $(".br-time"), calc = $(".br-calc"), send = $(".send");
    let file = FILES[2], link = LINKS[0], raf = 0;
    const sent = new Set();
    const update = taskLine($(".pc-task"), [
      { text: "שלחו תמונה בכבל ל-Thonny", k: "photo/cable" },
      { text: "עכשיו שלחו אותה ב-WiFi", k: "photo/wifi" }
    ], done, alreadyDone);
    const secTxt = s => s < 1 ? "פחות משנייה" : Math.round(s) === 1 ? "שנייה אחת" : s < 60 ? `${Math.round(s)} שניות` : `${Math.round(s / 60)} דקות (${fmt(s)} שניות)`;
    function choose() {
      cancelAnimationFrame(raf); fill.style.width = "0%";
      container.querySelectorAll(".br-files .btn").forEach(b => b.classList.toggle("on", b.dataset.k === file.k));
      container.querySelectorAll(".br-links .btn").forEach(b => b.classList.toggle("on", b.dataset.k === link.k));
      fileEl.textContent = file.icon; fileEl.style.insetInlineEnd = "0%";
      timeEl.innerHTML = "לחצו על \"שליחה\".";
      calc.innerHTML = `${file.n}: ${sizeTxt(file.b)} = <b dir="ltr">${fmt(file.b * 8)}</b> ביטים (כל בית הוא 8 ביטים)<br>המהירות של ${link.n}: <b dir="ltr">${fmt(link.bps)}</b> ביטים בשנייה`;
    }
    send.addEventListener("click", () => {
      cancelAnimationFrame(raf);
      const real = file.b * 8 / link.bps, shown = Math.min(real, 6) * (reduced() ? .2 : 1) * 1000, t0 = performance.now();
      const fast = real > 6;
      (function frame(now) {
        if (!live(container)) return;
        const p = Math.min(1, (now - t0) / Math.max(shown, 1));
        fill.style.width = p * 100 + "%"; fileEl.style.insetInlineEnd = `calc(${p * 100}% - ${p * 28}px)`;
        timeEl.innerHTML = `⏱ ${secTxt(real * p)}${fast ? " <small>(מוצג מהר יותר)</small>" : ""}`;
        if (p < 1) { raf = requestAnimationFrame(frame); return; }
        timeEl.innerHTML = `✓ הגיע אחרי <b>${secTxt(real)}</b>`;
        sent.add(file.k + "/" + link.k);
        update(t => sent.has(t.k));
      })(t0);
    });
    container.querySelectorAll(".br-files .btn").forEach(b => b.addEventListener("click", () => { file = FILES.find(f => f.k === b.dataset.k); choose(); }));
    container.querySelectorAll(".br-links .btn").forEach(b => b.addEventListener("click", () => { link = LINKS.find(l => l.k === b.dataset.k); choose(); }));
    choose();
  };

  // ---------- 6. מפת החיבורים: מי מהיר ממי ----------
  Widgets["link-map"] = (container, cfg, done, alreadyDone) => {
    const LK = {
      cpu: { n: "מעבד ↔ RAM", bps: 7.7e9, txt: "מיליארדי ביטים בשנייה", note: "שניהם בתוך אותו שבב, קרובים מאוד. זה החיבור המהיר ביותר בכרטיס." },
      flash: { n: "שבב ↔ פלאש", bps: 1.6e8, txt: "מאה מיליון ביטים בשנייה ויותר", note: "מכאן השבב קורא את MicroPython ואת הקבצים שלכם." },
      wifi: { n: "WiFi", bps: 2e7, txt: "עשרות מיליוני ביטים בשנייה", note: "דרך האוויר. המהירות תלויה גם במרחק ובקירות." },
      bt: { n: "Bluetooth", bps: 1e6, txt: "בערך מיליון ביטים בשנייה", note: "חוסך בחשמל, ומתאים לכמויות קטנות של מידע." },
      i2c: { n: "שבב ↔ מסך או חיישן (I2C)", bps: 4e5, txt: "בדרך כלל 400,000 ביטים בשנייה", note: "שני חוטים בלבד. מספיק למסך קטן או לחיישן." },
      usb: { n: "כבל ל-Thonny", bps: 115200, txt: "115,200 ביטים בשנייה", note: "בחיבור הזה Thonny מדבר עם הכרטיס. תוכנית שמדפיסה הרבה עם <code>print</code> מחכה לו, ולכן היא מאטה." }
    };
    const times = r => r < 10 ? "פי כמה" : r < 100 ? "פי עשרות" : r < 1000 ? "פי מאות" : r < 1e4 ? "פי אלפים" : r < 1e5 ? "פי עשרות אלפים" : "פי מאות אלפים";
    const lk = (k, d, dashed) => part(k, `<path d="${d}" class="lk-hit"/><path d="${d}" class="lk ${dashed ? "air" : ""}"/>`, LK[k].n);
    const dev = (x, y, w, h, t, cls = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" class="dev ${cls}"/><text class="lbl ${cls ? "light" : ""}" x="${x + w / 2}" y="${y + h / 2 + 5}">${t}</text>`;
    const inner = `
      <rect x="210" y="110" width="190" height="140" rx="10" fill="#1e293b"/>
      <text class="lbl small light" x="305" y="240">השבב ESP32</text>
      ${dev(225, 140, 64, 56, "מעבד", "in")}${dev(321, 140, 64, 56, "RAM", "in")}
      ${dev(40, 145, 100, 50, "פלאש")}
      ${dev(460, 24, 120, 50, "נתב WiFi")}${dev(460, 155, 120, 50, "טלפון")}${dev(460, 286, 120, 50, "מסך קטן")}
      ${dev(30, 286, 150, 50, "מחשב + Thonny")}
      ${lk("cpu", "M289 168 H321")}
      ${lk("flash", "M140 170 H210")}
      ${lk("wifi", "M380 110 L460 60", true)}
      ${lk("bt", "M400 175 L460 180", true)}
      ${lk("i2c", "M380 250 L460 305")}
      ${lk("usb", "M180 311 H240 V250")}`;
    container.innerHTML = stage(svgWrap("0 10 600 340", inner, "החיבורים של הכרטיס", "pick-svg"),
      `<div class="pc-task"></div>
       <div class="pc-info" aria-live="polite">לחצו על הקווים: כל קו הוא חיבור שעובר בו מידע.</div>
       <div class="lm-ruler"></div>`);
    const $ = s => container.querySelector(s);
    const info = $(".pc-info"), ruler = $(".lm-ruler"), seen = new Set();
    const update = taskLine($(".pc-task"), [
      { text: "לחצו על כל 6 החיבורים", k: "all" },
      { text: "לחצו על החיבור האיטי ביותר", k: "slow" }
    ], done, alreadyDone);
    function paintRuler() {
      ruler.innerHTML = [...seen].sort((a, b) => LK[b].bps - LK[a].bps).map(k => {
        const w = Math.max(4, (Math.log10(LK[k].bps) - 4.5) / (10 - 4.5) * 100);
        return `<div class="lm-row"><span>${LK[k].n}</span><i style="width:${w}%"></i></div>`;
      }).join("");
    }
    onPick(container, k => {
      if (!LK[k]) return;
      const wasAll = seen.size === 6;
      seen.add(k);
      container.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("sel", x.dataset.k === k));
      const l = LK[k], r = LK.cpu.bps / l.bps;
      info.innerHTML = `<b>${l.n}</b><br>${l.txt}${k === "cpu" ? "" : `: ${times(r)} לאט מהחיבור בין המעבד ל-RAM`}.<br>${l.note}`;
      paintRuler();
      update(t => t.k === "all" ? seen.size === 6 : wasAll && k === "usb");
      if (seen.size === 6 && !wasAll) info.insertAdjacentHTML("beforeend", "<br>✓ ראיתם את כולם. בסרגל: מהמהיר לאיטי.");
    });
  };

  // ---------- 7. מילי ומיקרו ----------
  Widgets["small-units"] = (container, cfg, done, alreadyDone) => {
    const CMDS = [
      { k: "s", code: "time.sleep(1)", ms: 1000, txt: "שנייה אחת." },
      { k: "ms500", code: "time.sleep_ms(500)", ms: 500, txt: "500 אלפיות שנייה (ms) = חצי שנייה." },
      { k: "ms50", code: "time.sleep_ms(50)", ms: 50, txt: "50 אלפיות שנייה: הבזק קצר." },
      { k: "us", code: "time.sleep_us(500)", ms: .5, txt: "500 מיליוניות שנייה (µs) = חצי אלפית שנייה. העין בכלל לא רואה את זה." }
    ];
    const inner = `<circle class="hz-glow" cx="150" cy="110" r="70"/><circle class="hz-led" cx="150" cy="110" r="40"/>
      <path d="M136 150 V200 M164 150 V214" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/>
      <text class="lbl sm-out" x="380" y="105"></text><text class="lbl small sm-out2" x="380" y="135"></text>`;
    container.innerHTML = stage(svgWrap("0 0 520 240", inner, "נורה ושעון"),
      `<div class="pc-task"></div>
       <div class="un-cmds" dir="ltr">${CMDS.map(c => `<button type="button" class="btn ghost small" data-k="${c.k}"><code>${c.code}</code></button>`).join("")}</div>
       <button type="button" class="btn small react">⚡ בדיקת זמן תגובה</button>
       <div class="pc-info" aria-live="polite">לחצו על פקודה: הנורה תדלק בדיוק לזמן הזה.</div>`);
    const $ = s => container.querySelector(s);
    const led = $(".hz-led"), glow = $(".hz-glow"), out = $(".sm-out"), out2 = $(".sm-out2"), info = $(".pc-info"), react = $(".react");
    const ran = new Set();
    let state = "idle", t0 = 0, timer = 0;
    const update = taskLine($(".pc-task"), [
      { text: "הריצו את time.sleep_ms(500)", k: "ms500" },
      { text: "הריצו את time.sleep_us(500)", k: "us" },
      { text: "בדקו את זמן התגובה שלכם", k: "react" }
    ], done, alreadyDone);
    const setLit = v => { led.classList.toggle("on", v); glow.classList.toggle("on", v); };
    container.querySelectorAll(".un-cmds .btn").forEach(b => b.addEventListener("click", () => {
      const c = CMDS.find(x => x.k === b.dataset.k);
      clearTimeout(timer); state = "idle"; react.textContent = "⚡ בדיקת זמן תגובה";
      setLit(c.ms >= 1);
      timer = setTimeout(() => setLit(false), c.ms);
      out.textContent = c.ms >= 1 ? `${fmt(c.ms)}ms` : "500µs"; out2.textContent = c.ms >= 1 ? `${c.ms / 1000} שניות` : "0.0005 שניות";
      info.innerHTML = c.txt;
      ran.add(c.k); update(t => ran.has(t.k));
    }));
    react.addEventListener("click", () => {
      if (state === "idle") {
        state = "wait"; setLit(false); react.textContent = "⏳ חכו שהנורה תדלק…";
        out.textContent = ""; out2.textContent = "";
        info.innerHTML = "כשהנורה נדלקת, לחצו מיד על הכפתור.";
        timer = setTimeout(() => { if (!live(container)) return; state = "go"; setLit(true); t0 = performance.now(); react.textContent = "⚡ עכשיו!"; }, 1200 + Math.random() * 2000);
      } else if (state === "wait") {
        clearTimeout(timer); state = "idle"; react.textContent = "⚡ נסו שוב";
        info.innerHTML = "מוקדם מדי: הנורה עוד לא נדלקה.";
      } else {
        const ms = Math.round(performance.now() - t0);
        state = "idle"; setLit(false); react.textContent = "⚡ עוד פעם";
        out.textContent = `${fmt(ms)}ms`; out2.textContent = "זמן התגובה שלכם";
        info.innerHTML = `לקח לכם <b>${fmt(ms)} אלפיות שנייה</b>. בזמן הזה השעון של ה-ESP32 נותן בערך <b>${fmt(roughly(ms * 240000))}</b> פעימות.`;
        ran.add("react"); update(t => ran.has(t.k));
      }
    });
  };
})();
