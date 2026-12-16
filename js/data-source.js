// ⚠ נוצר אוטומטית מ-dev/engine/js/data-source.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:76fabce42af0
// ===== מקור הנתונים של האתר =====
// כל הדפים מקבלים נושאים ושיעורים רק דרך DataSource.
// כרגע הנתונים נטענים מהקבצים topics/topics.js ו-topics/<id>/lesson.js.
// בעתיד (אתר דינמי) נחליף רק את גוף הפונקציות כאן בקריאה לשרת,
// למשל: return (await supabase.from("lessons").select("*").eq("id", id)).data
// הפונקציות כבר אסינכרוניות (async), כך ששאר הקוד לא יצטרך להשתנות.

const LESSONS = {};

// פתרון או הסבר, כל שלב בשורה נפרדת: calcLines("מילים", "\\(חישוב\\)", ...)
// שורה שכולה חישוב (בלי עברית) מקבלת calc-math: ממורכזת, משמאל לימין ובצבע אחר. לא כותבים "טקסט: \\(חישוב\\)" באותה שורה —
// הנקודתיים נקראות כמו חילוק, והקריאה קופצת מימין לשמאל ובחזרה.
function calcLines(...ls) {
  const isMath = l => /^\\\(/.test(l) && /\\\)$/.test(l) && !/[\u0590-\u05FF]/.test(l);
  return `<div class="calc-lines">${ls.map(l => `<div${isMath(l) ? ' class="calc-math"' : ""}>${l}</div>`).join("")}</div>`;
}

const DataSource = {
  base: document.currentScript.src.replace(/js\/data-source\.js.*$/, ""),

  async getTopics() {
    return TOPICS;
  },

  async getTopic(id) {
    return TOPICS.find(t => t.id === id);
  },

  async getLesson(id) {
    if (!LESSONS[id]) {
      await new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = this.base + "topics/" + id + "/lesson.js";
        s.onload = resolve;
        s.onerror = () => reject(new Error("השיעור לא נמצא: " + id));
        document.head.appendChild(s);
      });
    }
    return LESSONS[id];
  }
};
