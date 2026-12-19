// ===== צעדים על צילומי מסך אמיתיים של Thonny =====
//   Widgets["thonny"] — config: id (ראו FLOWS). בכל צעד צילום מסך, ומסגרת כחולה על המקום שלוחצים עליו. לחיצה — לצעד הבא.
// התמונות: images/ (הנתיב דרך ../first-programs, כי גם "ספריות" משתמש ברכיב). כל צעד ב-FLOWS: img (צילום), size (הגודל שלו בפיקסלים; קטן מהתמונה = מציגים רק את החלק העליון),
//   at [x, y, רוחב, גובה] — המסגרת (אפשר כמה), say (מה עושים), info (הסבר קצר, לא חובה). במקום img אפשר scene (ציור).
// דורש: prog.js

(function () {
  const WIN = [920, 657];
  const scene = (a, hot, b) => `<div class="th-scene">${a}<button type="button" class="th-cable">${hot}</button>${b}</div>`;
  const CARD = `<span class="th-mini">ESP32</span>`;

  const FLOWS = {
    open: [
      { img: "../first-programs/images/empty.png", size: WIN, at: [[58, 108, 46, 46]], say: "ב-Thonny לחצו על התיקייה (פתיחה)" },
      { img: "../first-programs/images/ask-open.png", size: [414, 330], at: [[20, 77, 374, 108]], say: "לחצו This computer: הקובץ נמצא במחשב", info: "בחלון שנפתח, היכנסו לתיקייה הורדות (Downloads) ובחרו את beeps.py." },
      { img: "../first-programs/images/beeps.png", size: WIN, at: [[170, 108, 46, 46]], say: "הקוד נפתח. לחצו על ההרצה", info: "הזמזם מצפצף שוב ושוב. לעצור: הכפתור האדום STOP." }
    ],
    main: [
      { img: "../first-programs/images/button.png", size: WIN, at: [[6, 62, 54, 34]], say: "הקובץ button.py פתוח. לחצו על File", info: "אם תוכנית רצה עכשיו, קודם לוחצים STOP." },
      { img: "../first-programs/images/file-menu.png", size: WIN, at: [[6, 353, 438, 36]], say: "לחצו על Save as" },
      { img: "../first-programs/images/ask-open.png", size: [414, 330], at: [[20, 203, 374, 108]], say: "לחצו MicroPython device: שומרים על הכרטיס" },
      { img: "../first-programs/images/save-as.png", size: [840, 388], at: [[172, 312, 116, 44], [314, 312, 236, 44]], say: "כתבו את השם main.py, ולחצו OK", info: "כשהכרטיס נדלק, הוא מריץ את main.py. השם חייב להיות בדיוק זה." },
      { scene: scene(`<span>🔋</span>`, "🔌 לחבר", CARD + `<span>🔔</span>`), say: "נתקו מהמחשב, וחברו לסוללה ניידת או למטען", info: "לחצו על הלחצן שעל הכרטיס: הפעמון עובד בלי מחשב." }
    ],
    upload: [
      { img: "../first-programs/images/hello.png", size: WIN, at: [[142, 62, 62, 34]], say: "לחצו על View" },
      { img: "../first-programs/images/view-menu.png", size: WIN, at: [[138, 174, 384, 36]], say: "לחצו על Files: נפתח חלון הקבצים" },
      { img: "../first-programs/images/files-sel.png", size: WIN, at: [[12, 293, 264, 40], [12, 368, 264, 40]], say: "סמנו את card.py, pins.py ו-ssd1306.py (עם Ctrl), ואז קליק ימני", info: "בצילום אין pins.py, אבל אצלכם הוא ברשימה: סמנו גם אותו. למעלה הקבצים שבמחשב (This computer). למטה הקבצים שעל הכרטיס (MicroPython device)." },
      { img: "../first-programs/images/upload-menu.png", size: WIN, at: [[108, 550, 370, 36]], say: "לחצו על Upload to /" },
      { img: "../first-programs/images/files-done.png", size: WIN, at: [[12, 490, 264, 114]], say: "בודקים: הקבצים מופיעים גם למטה, על הכרטיס", info: "אצלכם צריכים להיות שלושה: card.py, pins.py ו-ssd1306.py." }
    ]
  };

  Widgets["thonny"] = (container, cfg, done, alreadyDone) => {
    const F = FLOWS[cfg.id];
    container.innerHTML = `<div class="pc-stage pgs th">
      <div class="th-view" dir="ltr"></div>
      <div class="pc-panel"><div class="th-say" aria-live="polite"></div><div class="pc-info"></div>
        <div class="th-nav"><button type="button" class="btn small th-next">עשיתי, הלאה ←</button><button type="button" class="btn ghost small th-back">→ צעד אחורה</button></div></div></div>`;
    const $ = s => container.querySelector(s);
    const view = $(".th-view"), say = $(".th-say"), info = $(".pc-info"), next = $(".th-next"), back = $(".th-back");
    let n = alreadyDone ? F.length - 1 : 0, fin = !!alreadyDone, fired = false;
    const show = () => {
      const s = F[n];
      if (s.img) {
        const [w, h] = s.size;
        view.innerHTML = `<div class="th-shot" style="--w:${w};--h:${h}"><img src="${s.img}" alt="צילום מסך של Thonny">${s.at.map(([x, y, bw, bh]) =>
          `<button type="button" class="th-hot" aria-label="${s.say}" style="left:${x / w * 100}%;top:${y / h * 100}%;width:${bw / w * 100}%;height:${bh / h * 100}%"></button>`).join("")}</div>`;
      } else view.innerHTML = s.scene;
      say.innerHTML = fin ? `<span class="tl-done">✓ סיימתם את כל ${F.length} הצעדים</span>` : `<b>${n + 1}/${F.length}</b> ${s.say}`;
      info.innerHTML = fin ? (s.info || "") : s.info || "עשו את זה גם ב-Thonny שלכם, ואז לחצו על המסגרת הכחולה.";
      back.hidden = n === 0; next.hidden = fin;
    };
    const go = () => {
      if (n < F.length - 1) n++;
      else { fin = true; if (!fired) { fired = true; done(); } }
      show();
    };
    view.addEventListener("click", e => { if (!fin && e.target.closest(".th-hot, .th-cable")) go(); });
    next.addEventListener("click", go);
    back.addEventListener("click", () => { fin = false; n--; show(); });
    show();
  };
})();
