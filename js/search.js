// ⚠ נוצר אוטומטית מ-dev/engine/js/search.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:f2ed489e7417
// ===== חיפוש באתר =====
// נטען רק כשפותחים את החיפוש (ראו renderNav ב-js/site.js).
// מחפש בשמות היישומים ובתוכן השיעורים: כותרות העמודים, ההסברים והשאלות. לא מחפש בתשובות וברמזים.
// את השיעורים מקבלים דרך DataSource, ולכן יישום חדש נכנס לחיפוש בלי לשנות כאן כלום.
// מילים נוספות ליישום: השדה keywords ב-topics/topics.js

const Search = (() => {
  const FINAL = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  // אותו אורך כמו המקור, כדי שאפשר יהיה לסמן את ההתאמה בטקסט המקורי
  const norm = s => s.toLowerCase().replace(/[ךםןףץ]/g, c => FINAL[c]).replace(/[־–—]/g, "-").replace(/[״”“]/g, '"').replace(/[׳’]/g, "'");
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // טקסט נקי: בלי ציורים ותגיות. נוסחאות נשארות משמאל לימין גם בתוך משפט בעברית
  const plain = h => String(h || "").replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/<[^>]+>/g, " ").replace(/&quot;/g, '"')
    .replace(/\\[([]([\s\S]*?)\\[)\]]/g, (_, f) => "⁦" + f.replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2").replace(/\\cdot/g, "·").replace(/\\[a-zA-Z]+|\\[;, ]/g, " ").replace(/[{}\\]/g, "").trim() + "⁩")
    .replace(/\s+/g, " ").trim()
    .replace(/⁦[^⁩]*⁩/g, f => f.replace(/ /g, " "));   // נוסחה לא נשברת בין שורות

  const flat = blocks => blocks.flatMap(b => b.type === "row" ? flat(b.items) : [b]);

  // רשימת כל העמודים: נבנית פעם אחת, בחיפוש הראשון
  let index = null;
  const build = () => index || (index = Promise.all(TOPICS.filter(t => t.ready && Site.isVisible(t.id)).map(async t => {
    const top = { topic: t, title: t.title, texts: [t.description], extra: (t.keywords || []).join(" ") };
    try {
      const lesson = await DataSource.getLesson(t.id);
      return [top, ...lesson.steps.map((s, i) => {
        const blocks = flat(s.blocks);
        return {
          topic: t, step: s.id, n: i + 1, title: plain(s.title),
          texts: blocks.flatMap(b => b.type === "question" ? [plain(b.question)] : b.type === "text" || b.type === "big" ? [plain(b.html)] : b.type === "links" ? b.items.map(l => l.title) : []),
          // מסגרות סיכום נמצאות בחיפוש אבל לא מוצגות בתוצאות, כדי לא לגלות מסקנות מראש
          extra: blocks.filter(b => b.type === "example" || b.type === "tip").map(b => plain((b.title || "") + " " + b.html)).join(" ")
        };
      })];
    } catch { return [top]; }
  })).then(a => a.flat()));

  // "הרביעים" מוצא גם "רביעים": אם המילה עצמה לא נמצאה, מנסים בלי אות שימוש בהתחלה
  const forms = w => w.length > 3 && /^[הובלמשכ]/.test(w) ? [w, w.slice(1)] : [w];

  function find(list, query) {
    const words = norm(query).replace(/[֑-ׇ]/g, "").split(/\s+/).filter(Boolean).map(forms);
    if (!words.length) return [];
    return list.map(p => {
      const title = norm(p.title), body = norm(p.texts.join(" ")), extra = norm(p.extra);
      let score = p.step ? 0 : 2;
      const hits = [];
      for (const w of words) {
        const at = w.map((f, i) => (title.includes(f) ? 10 : body.includes(f) ? 4 : extra.includes(f) ? 2 : 0) - (i ? .5 : 0));
        const best = Math.max(...at);
        if (best <= 0) return null;      // כל המילים צריכות להופיע בעמוד
        score += best; hits.push(w[at.indexOf(best)]);
      }
      return { p, score, hits };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 20);
  }

  // מסמן את המילים שנמצאו
  function mark(text, hits) {
    const n = norm(text), on = new Array(text.length).fill(false);
    hits.forEach(h => { for (let i = n.indexOf(h); i >= 0; i = n.indexOf(h, i + h.length)) on.fill(true, i, i + h.length); });
    let out = "";
    for (let i = 0; i < text.length;) {
      let j = i; while (j < text.length && on[j] === on[i]) j++;
      out += on[i] ? `<mark>${esc(text.slice(i, j))}</mark>` : esc(text.slice(i, j));
      i = j;
    }
    return out;
  }
  function snippet({ p, hits }) {
    const t = p.texts.find(x => hits.some(h => norm(x).includes(h)));
    if (!t) return "";
    const at = Math.max(0, Math.min(...hits.map(h => norm(t).indexOf(h)).filter(i => i >= 0)));
    const from = at > 60 ? t.indexOf(" ", at - 45) + 1 : 0, end = t.length > from + 130 ? t.lastIndexOf(" ", from + 130) : t.length;
    return (from ? "… " : "") + mark(t.slice(from, end), hits) + (end < t.length ? " …" : "");
  }

  const link = p => `${Site.root}topics/${p.topic.id}/index.html${p.step ? "?step=" + encodeURIComponent(p.step) : ""}`;

  function open() {
    if (document.querySelector(".search-box")) return;
    const before = document.activeElement, box = document.createElement("div");
    box.className = "search-box";
    box.innerHTML = `<div class="search-panel" role="dialog" aria-modal="true" aria-label="חיפוש באתר">
      <div class="search-top"><input type="search" placeholder="מה מחפשים? למשל: רביעים" aria-label="חיפוש" autocomplete="off" enterkeyhint="search"><button type="button" class="icon-btn" aria-label="סגירה">✕</button></div>
      <div class="search-results" aria-live="polite"></div></div>`;
    document.body.appendChild(box);
    const input = box.querySelector("input"), out = box.querySelector(".search-results");
    const close = () => { box.remove(); if (before) before.focus(); };
    let last = 0;

    async function run() {
      const me = ++last, q = input.value.trim();
      if (q.length < 2) { out.innerHTML = `<div class="s-note">כתבו לפחות שתי אותיות.</div>`; return; }
      const list = await build();
      if (me !== last) return;      // כבר הוקלד משהו חדש
      const res = find(list, q);
      out.innerHTML = res.length
        ? `<div class="s-note">${res.length === 1 ? "תוצאה אחת" : res.length + " תוצאות"}</div>` + res.map(r => `<a class="s-hit" style="--c:${r.p.topic.color}" href="${link(r.p)}">
            <b>${mark(r.p.title, r.hits)}</b><small>${r.p.step ? `${esc(r.p.topic.title)} · שלב ${r.p.n}` : "יישום"}</small>${snippet(r)}</a>`).join("")
        : `<div class="s-note">לא מצאנו "${esc(q)}". נסו מילה אחרת או קצרה יותר.</div>`;
    }
    input.addEventListener("input", run);
    box.querySelector(".icon-btn").addEventListener("click", close);
    box.addEventListener("click", e => { if (e.target === box) close(); });
    box.addEventListener("keydown", e => {
      const hits = [...out.querySelectorAll(".s-hit")], i = hits.indexOf(document.activeElement);
      if (e.key === "Escape") close();
      else if (e.key === "ArrowDown" && hits.length) { e.preventDefault(); hits[Math.min(i + 1, hits.length - 1)].focus(); }
      else if (e.key === "ArrowUp" && i >= 0) { e.preventDefault(); (hits[i - 1] || input).focus(); }
      else if (e.key === "Enter" && e.target === input && hits[0]) hits[0].click();
      else if (e.key === "Tab") {      // המיקוד נשאר בתוך חלון החיפוש
        const all = [...box.querySelectorAll("input, button, a")], end = e.shiftKey ? all[0] : all[all.length - 1];
        if (document.activeElement === end) { e.preventDefault(); (e.shiftKey ? all[all.length - 1] : all[0]).focus(); }
      }
    });
    run();
    input.focus();
    build();
  }
  return { open, build, find };
})();
