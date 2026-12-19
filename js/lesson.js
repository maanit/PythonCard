// ⚠ נוצר אוטומטית מ-dev/engine/js/lesson.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:c2e08f2887fd
// ===== מנוע השיעור =====
// כל שלב הוא עמוד נפרד וקצר. עוברים בין עמודים בכפתורים "הקודם" / "הבא",
// וכל עמוד נפתח מלמעלה.
// בתוך עמוד, התוכן נחשף בהדרגה: מה שבא אחרי שאלה או משימה מופיע רק אחרי שפותרים אותן.
// כך התלמידים מתנסים וחושבים לפני שהם רואים הסבר או תשובה.
// ליד כותרת השלב (רק בעמוד, לא בפס השלבים): icon — תמונה קטנה, titleNote — הערה קצרה באותיות קטנות.
// הערות שוליים: בשלב footnotes: [{ term, html }], ובטקסט מסמנים את המושג ב-<sup class="fn">1</sup>. מוצגות מתחת לכפתורים, מההתחלה.
// כל יישום נמצא בתיקייה משלו: topics/<id>/index.html, ושם מוגדר window.TOPIC_ID.

(async function () {
  const topicId = window.TOPIC_ID;
  const topic = await DataSource.getTopic(topicId);
  const lesson = await DataSource.getLesson(topicId);
  const progress = await Progress.load(topicId);

  let steps = lesson.steps;   // במצב הערות: עם העריכות של המורה (המקור, lesson.steps, לא משתנה)
  let view = lesson;
  // מצב הערות: הכל מוצג בלי לענות, וההתקדמות לא נשמרת (ראו js/notes.js)
  const preview = typeof Notes !== "undefined" && Notes.enabled;
  if (typeof Notes !== "undefined") Notes.init(lesson.title);
  if (preview) { view = Notes.applyEdits(topicId, lesson); steps = view.steps; }
  const completed = new Set(progress.steps);
  const answered = new Set(progress.questions);

  if (topic && topic.color) document.documentElement.style.setProperty("--topic", topic.color);
  document.title = lesson.title + " | PythonCard";
  document.getElementById("lesson-title").innerHTML = view.title;
  if (typeof Site !== "undefined" && Site.teacherGuide) Site.teacherGuide(topicId, document.getElementById("stage"));
  if (typeof Site !== "undefined") Site.approve(document.getElementById("lesson-title"), { key: "topic:" + topicId, label: lesson.title, hash: () => Approvals.topicHash(topicId), place: "append" });
  document.getElementById("crumb-title").innerHTML = view.title;

  const stepper = document.getElementById("stepper");
  const stage = document.getElementById("stage");
  // ?step=<id> — הגיעו לעמוד הזה מהחיפוש, ולכן הוא פתוח גם אם עוד לא השלימו את הקודמים
  const jump = steps.findIndex(s => s.id === new URLSearchParams(location.search).get("step"));
  const unlocked = i => preview || i === 0 || i === jump || completed.has(steps[i - 1].id);

  // השלב הראשון שעוד לא הושלם
  let current = steps.findIndex(s => !completed.has(s.id));
  if (current === -1) current = 0;
  if (jump >= 0) current = jump;

  // טקסט נקי (בלי HTML ובלי סימוני נוסחה) לתיאור הערות
  const plain = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/\\[()\[\]]/g, "").replace(/\\/g, "").replace(/\s+/g, " ").trim();
  const TYPE_NAMES = { big: "כותרת מודגשת", text: "טקסט", tip: "טיפ", example: "מסגרת הסבר", code: "קוד", question: "שאלה", widget: "רכיב אינטראקטיבי",
    image: "תמונה", images: "תמונות", links: "קישורים ליישומים", row: "שורה" };
  function blockSnippet(b) {
    if (b.type === "question") return plain(b.question);
    if (b.type === "widget") return b.name;
    if (b.type === "image") return plain(b.caption || b.alt);
    if (b.type === "images" || b.type === "links") return b.items.map(x => plain(x.caption || x.title)).join(" | ");
    if (b.type === "row") return b.items.map(blockSnippet).join(" | ");
    return plain(b.html);
  }

  // ----- מצב הערות: כפתור ✏️ לעריכת הטקסט (js/notes.js) -----
  // step: השלב (או null — השיעור עצמו). fields: [{ path, label, html }], path בתוך השלב
  function editable(el, meta, step, fields) {
    const src = step ? lesson.steps.find(s => s.id === step.id) : lesson;
    Notes.attachEdit(el, { topic: topicId, ...meta }, fields.filter(f => f.html).map(f => ({
      ...f, path: step ? `${step.id}:${f.path}` : f.path, source: Notes.readText(src, f.path) })));
  }

  // ----- פס השלבים -----
  function drawStepper() {
    stepper.innerHTML = steps.map((s, i) => {
      const cls = [completed.has(s.id) ? "done" : "", i === current ? "current" : "", unlocked(i) ? "" : "locked"].join(" ");
      return `<button type="button" class="step-pill ${cls}" data-i="${i}" ${unlocked(i) ? "" : "disabled"} title="${plain(s.title)}">
                <span class="step-num">${completed.has(s.id) ? "✓" : i + 1}</span>
                <span class="step-name">${s.title}</span>
              </button>`;
    }).join("");
    renderMath(stepper);
    stepper.querySelectorAll(".step-pill").forEach(b => b.addEventListener("click", () => go(Number(b.dataset.i))));
    const cur = stepper.querySelector(".current");
    if (cur) stepper.scrollLeft = cur.offsetLeft - stepper.clientWidth / 2 + cur.clientWidth / 2;

    const doneCount = steps.filter(s => completed.has(s.id)).length;
    document.getElementById("lesson-progress").style.width = Math.round(doneCount / steps.length * 100) + "%";
    document.getElementById("lesson-progress-label").textContent = `${doneCount}/${steps.length}`;
  }

  function figure(f) {
    return `<figure class="figure" ${f.width ? `style="max-width:${f.width}px"` : ""}>
      <img src="${f.src}" alt="${plain(f.alt)}" loading="lazy">
      ${f.caption ? `<figcaption>${f.caption}</figcaption>` : ""}</figure>`;
  }

  // ----- בניית בלוק אחד -----
  // מחזירה { el, gate }. gate = true אם צריך להשלים את הבלוק לפני שממשיכים.
  function renderBlock(block, stepDone, onPass) {
    const el = document.createElement("div");
    el.className = "block block-" + block.type;
    let gate = false;

    if (block.type === "text") el.innerHTML = block.html;
    // משפט מודגש באותיות גדולות. small: true — גופן קטן יותר, למשפט ארוך. color — צבע האותיות (למשל "#1d4ed8")
    else if (block.type === "big") { el.innerHTML = block.html; if (block.small) el.classList.add("small"); if (block.color) el.style.color = block.color; }
    // warn: true — אזהרה: אדום ובאותיות גדולות
    else if (block.type === "tip") { el.innerHTML = `<div class="tip-icon">${block.warn ? "⚠️" : "💡"}</div><div>${block.html}</div>`; if (block.warn) el.classList.add("warn"); }
    else if (block.type === "example") el.innerHTML = `<div class="example-title">${block.title || "דוגמה"}</div><div>${block.html}</div>`;
    // קוד פייתון: block.code (טקסט רגיל), block.title (לא חובה). עם כפתור העתקה
    else if (block.type === "code") {
      const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      el.innerHTML = `${block.title ? `<div class="code-title">${block.title}</div>` : ""}<pre dir="ltr"><code>${esc(block.code.replace(/^\n+|\s+$/g, ""))}</code></pre><button type="button" class="btn ghost small code-copy">📋 העתקה</button>`;
      el.querySelector(".code-copy").addEventListener("click", e => {
        navigator.clipboard.writeText(block.code.trim()).then(() => { e.target.textContent = "✓ הועתק"; setTimeout(() => { e.target.textContent = "📋 העתקה"; }, 1500); }).catch(() => {});
      });
    }
    else if (block.type === "image") el.innerHTML = figure(block);
    else if (block.type === "images") el.innerHTML = `<div class="figure-row">${block.items.map(figure).join("")}</div>`;
    else if (block.type === "links") el.innerHTML = `
        <div class="links-title">${block.title || "יישומים לתרגול"}</div>
        <div class="links">${block.items.map(l => `
          <a class="app-card app-${(l.app || "").toLowerCase()}" href="${l.href}" target="_blank" rel="noopener">
            ${l.img ? `<img src="${l.img}" alt="" loading="lazy">` : ""}
            <div><span class="app-name">${l.app || ""}</span><b>${l.title}</b><span class="app-text">${l.text || ""}</span></div>
            <span class="app-open">פתיחה ↗</span>
          </a>`).join("")}</div>`;
    else if (block.type === "question") {
      const before = !preview && (answered.has(block.id) || stepDone);
      gate = !before && !block.optional;   // optional: שאלת בונוס, אפשר לסיים בלי לענות עליה
      el.appendChild(createQuestion(block, id => {
        if (!preview) { answered.add(id); Progress.answerQuestion(topicId, id); }
        onPass();
      }, before));
    }
    else if (block.type === "widget") {
      gate = !!block.gate && !stepDone;
      const fn = Widgets[block.name];
      let fired = false;
      el._build = () => fn
        ? fn(el, block.config || {}, () => { if (!fired) { fired = true; if (gate) onPass(); } }, stepDone && !preview)
        : (el.textContent = "רכיב לא מוכר: " + block.name);
    }
    else if (block.type === "row") {
      // כמה בלוקים זה לצד זה (בטלפון: אחד מתחת לשני)
      let pending = 0;
      const children = block.items.map(b => renderBlock(b, stepDone, () => { if (--pending === 0) onPass(); }));
      children.forEach(c => { if (c.gate) pending++; el.appendChild(c.el); });
      gate = pending > 0;
      el._build = () => children.forEach(c => c.el._build && c.el._build());
    }
    return { el, gate };
  }

  // ----- עמוד של שלב -----
  function showStep(i) {
    const step = steps[i];
    const stepDone = completed.has(step.id);
    stage.innerHTML = "";

    const card = document.createElement("article");
    card.className = "step-card";
    card.innerHTML = `
      <div class="step-kicker">${step.chapter ? step.chapter + " · " : ""}שלב ${i + 1} מתוך ${steps.length}</div>
      <h2 class="step-title">${step.title}${step.icon ? ` <img class="title-icon" src="${step.icon}" alt="">` : ""}${step.titleNote ? ` <span class="title-note">${step.titleNote}</span>` : ""}</h2>
      <div class="blocks"></div>
      <div class="step-nav">
        <button type="button" class="btn ghost prev" ${i === 0 ? "hidden" : ""}>→ הקודם</button>
        <span class="gate-msg"></span>
        <button type="button" class="btn next" disabled></button>
      </div>
      ${step.footnotes ? `<aside class="footnotes"><ol>${step.footnotes.map(f => `<li><b>${f.term}</b>: ${f.html}</li>`).join("")}</ol></aside>` : ""}`;
    stage.appendChild(card);
    renderMath(card.querySelector(".step-title"));
    if (step.footnotes) renderMath(card.querySelector(".footnotes"));
    if (typeof Site !== "undefined") Site.approve(card.querySelector(".step-kicker"), {
      key: `step:${topicId}/${step.id}`, label: `${lesson.title}, שלב ${i + 1}`, hash: () => Approvals.hash(lesson.steps[i]), place: "append" });
    if (preview) {
      const at = `שלב ${i + 1} (${plain(step.title)})`;
      const title = card.querySelector(".step-title"), notes = card.querySelector(".footnotes");
      const tMeta = { ref: step.id, where: `${at}: כותרת השלב`, snippet: plain(step.title), order: i * 100 };
      Notes.attach(title, tMeta);
      editable(title, tMeta, step, [{ path: "title", label: "כותרת השלב", html: step.title }, { path: "titleNote", label: "ההערה ליד הכותרת", html: step.titleNote },
        { path: "chapter", label: "שם הפרק (מעל הכותרת, רק בעמוד הזה)", html: step.chapter }]);
      if (notes) {
        const nMeta = { ref: `${step.id} / הערות שוליים`, where: `${at}: הערות שוליים`, snippet: step.footnotes.map(f => plain(f.term)).join(", "), order: i * 100 + 99 };
        Notes.attach(notes, nMeta);
        editable(notes, nMeta, step, step.footnotes.flatMap((f, k) => [{ path: `footnotes.${k}.term`, label: `הערה ${k + 1}: המושג`, html: f.term }, { path: `footnotes.${k}.html`, label: `הערה ${k + 1}: ההסבר`, html: f.html }]));
      }
    }

    const blocksEl = card.querySelector(".blocks");
    // בתחילת השיעור: קישור לחומר קודם
    if (i === 0 && topic && topic.prev && topic.prev.length) {
      const links = topic.prev.filter(id => typeof Site === "undefined" || Site.isVisible(id))
        .map(id => TOPICS.find(t => t.id === id)).filter(Boolean)
        .map(t => `<a href="../${t.id}/index.html">${t.title}</a>`).join(" · ");
      if (links) blocksEl.insertAdjacentHTML("beforebegin", `<div class="prereq">📚 חומר קודם, למי שרוצה לחזור: ${links}</div>`);
    }
    // חומר קודם באתר אחר (ext ב-topics.js, והכתובת של האתר ב-SITE.external)
    if (i === 0 && topic && topic.ext && topic.ext.length && typeof SITE !== "undefined") {
      const base = typeof Site !== "undefined" ? Site.root : "../../";
      const links = topic.ext.filter(x => (SITE.external || {})[x.site] !== undefined)
        .map(x => `<a href="${base}${SITE.external[x.site]}${x.path}" target="_blank" rel="noopener">${x.title} ↗</a>`).join(" · ");
      if (links) blocksEl.insertAdjacentHTML("beforebegin", `<div class="prereq">🔌 לפני שמתחילים, כדאי להכיר את היישום: ${links}</div>`);
    }
    const next = card.querySelector(".next");
    const gateMsg = card.querySelector(".gate-msg");
    const last = i === steps.length - 1;
    next.textContent = last ? "סיום השיעור" : "הבא ←";
    card.querySelector(".prev").addEventListener("click", () => go(i - 1));
    next.addEventListener("click", () => last ? finish() : go(i + 1));

    let idx = 0;
    function revealMore() {
      while (idx < step.blocks.length) {
        const block = step.blocks[idx];
        const { el, gate } = renderBlock(block, stepDone, revealMore);
        idx++;
        el.classList.add("appear");
        // into: בורר CSS של מקום בתוך בלוק קודם בעמוד (למשל ".pc-panel": שאלה בלוח הצד של הרכיב, כדי שלא צריך לגלול).
        // אם אין מקום כזה — הבלוק נכנס כרגיל, מתחת לקודם
        const host = block.into && [...blocksEl.querySelectorAll(block.into)].pop();
        if (host) el.classList.add("in-host");
        (host || blocksEl).appendChild(el);
        if (el._build) el._build();
        renderMath(el);
        if (preview) {
          const meta = {
            ref: `${step.id} / בלוק ${idx}${block.id ? " / " + block.id : ""}${block.name ? " / " + block.name : ""}`,
            where: `שלב ${i + 1} (${plain(step.title)}), ${TYPE_NAMES[block.type] || block.type} (בלוק ${idx})`,
            snippet: blockSnippet(block).slice(0, 60), order: i * 100 + idx };
          Notes.attach(el, meta);
          editable(el, meta, step, Notes.blockFields(block, `blocks.${idx - 1}`));
        }
        if (gate && !preview) {
          gateMsg.textContent = "השלימו את המשימה או השאלה כדי להמשיך";
          if (idx > 1) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
        if (idx > 1 && !preview && !stepDone) el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      // כל העמוד הושלם
      gateMsg.textContent = "";
      next.disabled = false;
      if (!preview && !completed.has(step.id)) {
        completed.add(step.id);
        Progress.completeStep(topicId, step.id);
        drawStepper();
        next.classList.add("glow");
      }
    }
    revealMore();
  }

  function go(i) {
    if (i < 0 || i >= steps.length || !unlocked(i)) return;
    if (preview && !Notes.canLeave()) return;   // יש עריכת טקסט פתוחה שעוד לא נשמרה
    current = i;
    drawStepper();
    showStep(i);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // קישור בתוך התוכן לעמוד אחר באותו שיעור: <a href="?step=r2" data-step="r2">
  stage.addEventListener("click", e => {
    const a = e.target.closest("a[data-step]");
    const i = a ? steps.findIndex(s => s.id === a.dataset.step) : -1;
    if (i >= 0 && unlocked(i)) { e.preventDefault(); go(i); }
  });

  const nextTopic = topic && topic.next && (typeof Site === "undefined" || Site.isVisible(topic.next))
    ? TOPICS.find(t => t.id === topic.next && t.ready) : null;

  // מצב ניהול: קובץ HTML אחד של היישום הזה, להטמעה בגוגל סייט (js/single-file.js, כמו בדף הניהול)
  function googleSites(action) {
    const status = stage.querySelector(".gs-status"), btns = stage.querySelectorAll("[data-gs]");
    if (location.protocol === "file:") { status.textContent = "צריך לפתוח את האתר דרך Live Server (לא ישירות מהקובץ)."; return; }
    btns.forEach(b => b.disabled = true);
    status.textContent = "בונה את הקובץ…";
    const lib = window.SingleFile ? Promise.resolve() : new Promise((ok, bad) => {
      const s = document.createElement("script");
      s.src = Site.root + "js/single-file.js"; s.onload = ok; s.onerror = () => bad(new Error("לא נמצא js/single-file.js"));
      document.head.appendChild(s);
    });
    const built = lib.then(() => SingleFile.build(SingleFile.browserIo(Site.root), topicId));
    // העתקה: מתחילים עוד בזמן הלחיצה (יש דפדפנים שמרשים להעתיק רק אז), והקוד נכנס ללוח כשהבנייה מסתיימת
    const copied = action === "copy" && (window.ClipboardItem
      ? navigator.clipboard.write([new ClipboardItem({ "text/plain": built.then(r => new Blob([r.html], { type: "text/plain" })) })])
      : built.then(r => navigator.clipboard.writeText(r.html)));
    if (copied) copied.catch(() => {});
    built.then(async r => {
      const kb = Math.round(new Blob([r.html]).size / 1024);
      if (action === "copy") { await copied; status.textContent = `✓ הקוד הועתק (${kb} KB). עכשיו מדביקים אותו בגוגל סייט (Ctrl+V).`; }
      else {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([r.html], { type: "text/html" })); a.download = r.name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 60000);
        status.textContent = `✓ הקובץ ${r.name} ירד (${kb} KB).`;
      }
    }).catch(e => {
      status.textContent = action === "copy" && e && e.name === "NotAllowedError"
        ? "הדפדפן לא הרשה להעתיק. נסו שוב, או השתמשו ב\"הורדת הקובץ\"." : "לא הצלחתי לבנות את הקובץ: " + (e && e.message || e);
    }).finally(() => btns.forEach(b => b.disabled = false));
  }

  function finish() {
    if (preview && !Notes.canLeave()) return;
    stage.innerHTML = `
      <article class="step-card finish">
        <div class="confetti">${"<i></i>".repeat(24)}</div>
        <div class="finish-emoji">🏆</div>
        <h2>סיימתם את השיעור</h2>
        <p>${view.summary || ""}</p>
        <div class="finish-actions">
          ${nextTopic ? `<a class="btn" href="../${nextTopic.id}/index.html">להמשך: ${nextTopic.title} ←</a>` : ""}
          <a class="btn ${nextTopic ? "ghost" : ""}" href="../../index.html${typeof Site !== "undefined" ? "?page=" + Site.pageOf(topicId) : ""}">חזרה לנושאים</a>
          ${typeof Site !== "undefined" && Site.teacher ? `<a class="btn ghost" href="../../worksheets/index.html#${topicId}">דפי עבודה להדפסה</a>` : ""}
          <button type="button" class="btn ghost again">לתחילת השיעור</button>
        </div>
        ${typeof Site !== "undefined" && Site.admin ? `<div class="gs-export">
          <b>🌐 היישום הזה לגוגל סייט</b>
          <div class="gs-btns"><button type="button" class="btn" data-gs="copy">📋 העתקת הקוד</button><button type="button" class="btn ghost" data-gs="download">⬇ הורדת הקובץ</button></div>
          <p class="gs-status muted small-text" aria-live="polite">בגוגל סייט: הוספה (Insert) ← הטמעה (Embed) ← הטמעת קוד (Embed code), ומדביקים.</p>
        </div>` : ""}
      </article>`;
    renderMath(stage);
    if (preview) {
      Notes.attach(stage.querySelector(".finish h2"), { ref: "סיום", where: "עמוד הסיום: הכותרת", order: 1e6 });
      const sum = { ref: "סיום / סיכום", where: "עמוד הסיום: הסיכום", order: 1e6 + 1 };
      Notes.attach(stage.querySelector(".finish p"), sum);
      editable(stage.querySelector(".finish p"), sum, null, [{ path: "summary", label: "הסיכום", html: view.summary }]);
      Notes.attach(stage.querySelector(".finish-actions"), { ref: "סיום / כפתורים", where: "עמוד הסיום: הכפתורים והקישורים", snippet: "", order: 1e6 + 2 });
    }
    stage.querySelector(".again").addEventListener("click", () => go(0));
    stage.querySelectorAll("[data-gs]").forEach(b => b.addEventListener("click", () => googleSites(b.dataset.gs)));
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  document.getElementById("to-start").addEventListener("click", () => go(0));

  // ----- איפוס -----
  document.getElementById("reset").addEventListener("click", async () => {
    const b = document.getElementById("reset");
    if (!b.dataset.armed) {
      b.dataset.armed = "1";
      b.textContent = "בטוח? לחצו שוב לאיפוס";
      setTimeout(() => { delete b.dataset.armed; b.textContent = "איפוס התקדמות"; }, 3000);
      return;
    }
    await Progress.reset(topicId);
    location.reload();
  });

  if (preview) {
    const head = document.getElementById("lesson-title");
    const meta = { ref: "כותרת השיעור", where: "כותרת השיעור", order: -1 };
    const editTitle = () => editable(head, meta, null, [{ path: "title", label: "כותרת השיעור", html: view.title }]);
    editTitle();
    // אחרי שמירה או ביטול של עריכה: מציגים מחדש את העמוד, באותו מקום בגלילה
    Notes.onEdits = () => {
      const y = window.scrollY, atEnd = !!stage.querySelector(".finish");
      view = Notes.applyEdits(topicId, lesson); steps = view.steps;
      const approve = head.querySelector(".ap-btn");
      head.innerHTML = view.title;
      if (approve) head.appendChild(approve);
      document.getElementById("crumb-title").innerHTML = view.title;
      editTitle();
      drawStepper();
      atEnd ? finish() : showStep(current);
      window.scrollTo({ top: y, behavior: "instant" });
    };
  }

  go(current);
})();
