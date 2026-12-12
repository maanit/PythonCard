// ⚠ נוצר אוטומטית מ-dev/engine/js/admin.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:b8ef9d94fda6
// ===== דף ניהול: חלוקת היישומים לדפים, הצגה והסתרה =====
// עורכים עותק של SITE, ובלחיצה על "שמירה" כותבים קובץ site.js חדש.
// בדפדפנים שתומכים בזה (Chrome, Edge) נפתח חלון לבחירת המקום: בוחרים את site.js בתיקייה PythonCard ומחליפים אותו.
// בדפדפנים אחרים הקובץ יורד, ומעתיקים אותו ידנית לתיקייה PythonCard.
// בעתיד (אתר דינמי) השמירה תהיה למסד הנתונים, וההרשאה תהיה עם סיסמה.

(() => {
  const clone = o => JSON.parse(JSON.stringify(o));
  const fresh = () => { const s = clone(SITE); s.hidden = s.hidden || []; return s; };
  let state = fresh();
  const topic = id => TOPICS.find(t => t.id === id) || { id, title: id };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const dirty = () => JSON.stringify(state) !== JSON.stringify(fresh());
  const status = msg => { document.getElementById("status").innerHTML = msg || (dirty() ? "יש שינויים שלא נשמרו" : ""); };
  const swap = (list, i, j) => { if (j >= 0 && j < list.length) [list[i], list[j]] = [list[j], list[i]]; };

  function draw() {
    Site.renderNav("");

    // ----- דפים -----
    document.getElementById("pages").innerHTML = state.pages.map((p, i) => `
      <div class="admin-row" data-i="${i}">
        <input type="text" class="answer-input page-name" value="${esc(p.title)}" aria-label="שם הדף">
        <span class="muted small-text">${p.topics.length} יישומים</span>
        <button type="button" class="icon-btn" data-a="up" title="למעלה">▲</button>
        <button type="button" class="icon-btn" data-a="down" title="למטה">▼</button>
        <button type="button" class="icon-btn" data-a="del" title="מחיקת הדף (היישומים לא נמחקים)">🗑</button>
      </div>`).join("");
    document.querySelectorAll("#pages .admin-row").forEach(row => {
      const i = Number(row.dataset.i);
      row.querySelector(".page-name").addEventListener("input", e => { state.pages[i].title = e.target.value; status(); });
      row.querySelector(".page-name").addEventListener("change", draw);
      row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
        if (b.dataset.a === "up") swap(state.pages, i, i - 1);
        if (b.dataset.a === "down") swap(state.pages, i, i + 1);
        if (b.dataset.a === "del") {
          const p = state.pages[i];
          if (p.topics.length && !confirm(`למחוק את הדף "${p.title}"? היישומים שבו לא יימחקו.`)) return;
          state.pages.splice(i, 1);
        }
        draw();
      }));
    });

    // ----- מה מופיע בכל דף -----
    document.getElementById("topics").innerHTML = state.pages.map((p, pi) => {
      const missing = TOPICS.filter(t => !p.topics.includes(t.id));
      return `<div class="admin-group" data-p="${pi}"><h3>${esc(p.title)}</h3>
        ${p.topics.length ? p.topics.map((id, ti) => {
          const t = topic(id), hid = state.hidden.includes(id);
          return `<div class="admin-row topic-row ${hid ? "is-hidden" : ""}" data-t="${ti}">
            <span class="topic-name">${esc(t.title)}${t.ready === false ? ' <span class="badge">בקרוב</span>' : ""}${hid ? ' <span class="badge">מוסתר</span>' : ""}</span>
            <button type="button" class="icon-btn" data-a="up" title="למעלה">▲</button>
            <button type="button" class="icon-btn" data-a="down" title="למטה">▼</button>
            <button type="button" class="icon-btn" data-a="remove" title="הוצאה מהדף">✕</button>
          </div>`;
        }).join("") : `<p class="muted small-text">אין יישומים בדף הזה.</p>`}
        ${missing.length ? `<div class="admin-add">
          <select aria-label="יישום להוספה"><option value="">+ הוספת יישום לדף…</option>
            ${missing.map(t => `<option value="${t.id}">${esc(t.title)}</option>`).join("")}</select></div>` : ""}
      </div>`;
    }).join("");
    document.querySelectorAll("#topics .admin-group").forEach(gr => {
      const p = state.pages[Number(gr.dataset.p)];
      gr.querySelectorAll(".topic-row").forEach(row => {
        const ti = Number(row.dataset.t);
        row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
          if (b.dataset.a === "up") swap(p.topics, ti, ti - 1);
          if (b.dataset.a === "down") swap(p.topics, ti, ti + 1);
          if (b.dataset.a === "remove") p.topics.splice(ti, 1);
          draw();
        }));
      });
      const sel = gr.querySelector(".admin-add select");
      if (sel) sel.addEventListener("change", () => { if (sel.value) { p.topics.push(sel.value); draw(); } });
    });

    // ----- כל היישומים: הצגה / הסתרה -----
    document.getElementById("all-topics").innerHTML = TOPICS.map(t => {
      const hid = state.hidden.includes(t.id);
      const where = state.pages.filter(p => p.topics.includes(t.id)).map(p => esc(p.title));
      return `<div class="admin-row topic-row ${hid ? "is-hidden" : ""}" data-id="${t.id}">
        <button type="button" class="icon-btn eye" title="${hid ? "מוסתר: לחצו להצגה" : "מוצג: לחצו להסתרה"}">${hid ? "🚫" : "👁"}</button>
        <span class="topic-name">${esc(t.title)}${t.ready === false ? ' <span class="badge">בקרוב</span>' : ""}</span>
        <span class="muted small-text">${where.length ? "מופיע ב: " + where.join(", ") : "לא מופיע באף דף"}</span>
      </div>`;
    }).join("");
    document.querySelectorAll("#all-topics .topic-row").forEach(row => row.querySelector(".eye").addEventListener("click", () => {
      const id = row.dataset.id;
      state.hidden = state.hidden.includes(id) ? state.hidden.filter(x => x !== id) : [...state.hidden, id];
      draw();
    }));
    status();
  }

  document.getElementById("add-page").addEventListener("click", () => {
    let n = state.pages.length + 1, id;
    do { id = "page" + n++; } while (state.pages.some(p => p.id === id));
    state.pages.push({ id, title: "דף חדש", topics: [] });
    draw();
    const inputs = document.querySelectorAll(".page-name");
    inputs[inputs.length - 1].select();
  });

  document.getElementById("revert").addEventListener("click", () => { state = fresh(); draw(); });

  // ----- שמירה -----
  function fileText() {
    const pages = state.pages.map(p => `    { "id": ${JSON.stringify(p.id)}, "title": ${JSON.stringify(p.title.trim())}, "topics": ${JSON.stringify(p.topics)} }`).join(",\n");
    return `// ===== הגדרות האתר: דפים, ואילו יישומים מוצגים בכל דף =====
// את הקובץ הזה עורכים בנוחות מדף הניהול: admin.html
// pages  — דפי האתר, לפי הסדר בתפריט העליון. topics: היישומים בדף, לפי הסדר.
//          יישום יכול להופיע ביותר מדף אחד.
// hidden   — יישומים מוסתרים: לא מופיעים באף דף.
// external — אתרים אחרים שאפשר להפנות אליהם (ext ב-topics.js). הנתיב יחסי לתיקייה הראשית של האתר הזה.

const SITE = {
  "pages": [
${pages}
  ],
  "hidden": ${JSON.stringify(state.hidden)},
  "external": ${JSON.stringify(SITE.external || {})}
};
`;
  }

  async function save(forceChoose) {
    if (!state.pages.length) { status("צריך לפחות דף אחד."); return; }
    if (state.pages.some(p => !p.title.trim())) { status("לכל דף צריך להיות שם."); return; }
    const text = fileText();
    if (await FileSave.save("site.js", text, status, forceChoose)) {
      SITE.pages = clone(state.pages); SITE.hidden = clone(state.hidden);
      status(`✓ נשמר ב-site.js. <a href="index.html">לדף הבית</a> (רעננו עם Ctrl+F5)
        · <button type="button" class="link-btn" id="rechoose">בחירת קובץ אחר</button>`);
      document.getElementById("rechoose").addEventListener("click", () => save(true));
    }
  }
  document.getElementById("save").addEventListener("click", () => save(false));

  window.addEventListener("beforeunload", e => { if (dirty()) { e.preventDefault(); e.returnValue = ""; } });
  draw();
})();
