// ⚠ נוצר אוטומטית מ-dev/engine/js/progress.js (node ../engine/sync.js). לא לערוך כאן: עורכים ב-dev/engine ומסנכרנים. engine:de2ece990c2e
// ===== שמירת התקדמות =====
// כרגע ההתקדמות נשמרת בדפדפן של התלמיד (localStorage).
// כשהאתר יהפוך לדינמי, נחליף רק את הקובץ הזה בשמירה בשרת (למשל Supabase),
// עם אותן פונקציות. הן כבר אסינכרוניות, כך ששאר האתר לא ישתנה.

const Progress = {
  _key: "pycard-progress-v2",

  _read() {
    try { return JSON.parse(localStorage.getItem(this._key)) || {}; }
    catch { return {}; }
  },
  _write(all) {
    try { localStorage.setItem(this._key, JSON.stringify(all)); } catch {}
  },
  _topic(all, topicId) {
    return all[topicId] || (all[topicId] = { steps: [], questions: [] });
  },

  // מחזירה { steps: [מזהי שלבים שהושלמו], questions: [מזהי שאלות שנענו] }
  async load(topicId) {
    const t = this._read()[topicId];
    return t ? { steps: [...t.steps], questions: [...t.questions] } : { steps: [], questions: [] };
  },

  async completeStep(topicId, stepId) {
    const all = this._read(), t = this._topic(all, topicId);
    if (!t.steps.includes(stepId)) t.steps.push(stepId);
    this._write(all);
  },

  async answerQuestion(topicId, questionId) {
    const all = this._read(), t = this._topic(all, topicId);
    if (!t.questions.includes(questionId)) t.questions.push(questionId);
    this._write(all);
  },

  async reset(topicId) {
    const all = this._read();
    delete all[topicId];
    this._write(all);
  }
};
