// ⚠ נוצר אוטומטית מ-dev/engine/js/ai.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:3d43ee895a75
// ===== תגובה לתשובות פתוחות =====
// שאלה פתוחה (kind: "open") יכולה לקבל תגובה שמתייחסת למה שהתלמיד כתב.
//
// שתי דרכים:
// 1. בינה מלאכותית (AI): כשיהיה לאתר צד שרת, ממלאים כאן את AI_ENDPOINT בכתובת של פונקציה בשרת
//    שמעבירה את התשובה ל-Claude ומחזירה { reply: "..." }.
//    את מפתח ה-API שומרים רק בשרת, אף פעם לא בקוד של האתר (אחרת כל אחד יכול לראות אותו).
// 2. בינתיים (כש-AI_ENDPOINT ריק): תגובה לפי מילים בתשובה, לפי הכללים שבקובץ השיעור (q.ai.rules).

const AI_ENDPOINT = "";   // למשל: "https://<project>.supabase.co/functions/v1/feedback"

const AI = {
  async respond(q, answer) {
    const ai = q.ai || {};
    if (AI_ENDPOINT) {
      try {
        const r = await fetch(AI_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: q.question, answer, context: ai.context || "", goal: q.response || "" })
        });
        const data = await r.json();
        if (data && data.reply) return data.reply;
      } catch { /* אם השרת לא זמין, ממשיכים לתגובה לפי כללים */ }
    }
    return this.byRules(ai, answer, q.response);
  },

  // מחפשת בתשובה מילים מהכללים, ומחברת את התגובות המתאימות + משפט הסיכום (q.response)
  byRules(ai, answer, closing) {
    const text = answer.replace(/[֑-ׇ]/g, "");   // בלי ניקוד
    const parts = [];
    for (const rule of ai.rules || []) {
      const hit = rule.digits ? /\d/.test(text)
        : rule.all ? rule.all.every(w => text.includes(w))
        : (rule.any || []).some(w => text.includes(w));
      if (hit) {
        const num = (text.match(/-?\d+/) || [""])[0];
        parts.push(rule.reply.replace("{n}", num));
        if (rule.stop || parts.length >= (ai.max || 2)) break;
      }
    }
    if (!parts.length && ai.fallback) parts.push(ai.fallback);
    if (closing) parts.push(closing);
    return parts.join(" ");
  }
};
