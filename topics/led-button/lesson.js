// ===== שיעור: נורה ולחצן =====
// מתחילים מהכרטיס המורכב (השיעור "הרכבת הכרטיס"). מדליקים את הנורה שעל הכרטיס, מהבהבים, מוסיפים ללוח נורה כחולה ואדומה
// עם נגדים, קוראים את הלחצן, והלחצן מדליק את הנורה. בסוף (לא חובה): מתג שמדליק ומכבה בלחיצות.
// השרטוט של הלוח: ../build/board.js (רכיב bb). ההדמיות: sim.js (רכיבים: led-sim, pullup, led-parts).

(function () {
  const H = s => `<b class="hole">${s}</b>`;              // שם של חור או רגל, תמיד משמאל לימין
  const W = (c, t) => `<span class="sw" style="background:${c}"></span> <b>${t}</b>`;
  const BASE = ["esp", "screen", "buzzer", "button"];
  const WIRES = ["blue", "green", "yellow", "red", "black", "white", "mf"];
  const VIEW = [-0.6, -0.4, 23, 19.2];                     // רק החלק השמאלי של הלוח (עמודות 1 עד 20), בהגדלה

  LESSONS["led-button"] = {
    title: "נורה ולחצן",
    summary: "כתבתם תוכניות שמדליקות נורות, מהבהבות בקצב שבחרתם וקוראות לחצן. אתם יודעים למה לחצן שמחובר לאדמה נותן 0, ואיך <code>if</code> מחליטה מה לעשות.",
    steps: [

      { id: "intro", title: "מה נבנה היום", blocks: [
        { type: "text", html: "בשיעור הזה נכתוב תוכניות לשני רכיבים: <b>נורה</b>, שהתוכנית מדליקה ומכבה, ו<b>לחצן</b>, שהתוכנית בודקת אם לוחצים עליו. נתחיל בנורה הקטנה שעל הכרטיס, ובהמשך נוסיף ללוח עוד שתי נורות." },
        { type: "row", items: [
        { type: "widget", name: "bb", gate: true, config: { parts: "all", view: VIEW, lit: ["board"], tasks: [
          { text: `לחצו על הרגל ${H("G2")}: הנורה שעל הכרטיס מחוברת אליה, דרך הקו התכול`, pin: "G2" },
          { text: `לחצו על הרגל ${H("G4")}: אליה מחובר הלחצן`, pin: "G4" }] } },
        { type: "question", id: "intro-q1", kind: "choice", question: "מי מהם רכיב קלט, ומי רכיב פלט?",
          choices: ["הנורה: פלט. הלחצן: קלט", "הנורה: קלט. הלחצן: פלט", "שניהם רכיבי פלט"], answer: "הנורה: פלט. הלחצן: קלט",
          hint: "רכיב קלט מכניס מידע לכרטיס. רכיב פלט הוא מה שהכרטיס מפעיל.", explanation: "הלחצן מכניס מידע (לחצו או לא), והכרטיס מפעיל את הנורה." }]}
      ]},

      { id: "on", title: "מדליקים את הנורה", footnotes: [
        { term: "<code>Pin.OUT</code>", html: "רגל של יציאה (Output): התוכנית שולחת דרכה חשמל החוצה, אל הנורה." }
      ], blocks: [
        { type: "tip", html: "חברו את הכרטיס ל-Thonny. אם תוכנית רצה על הכרטיס, לחצו <b>STOP</b>. מופיעה ההודעה <code dir=ltr>Device is busy</code>? כנראה שעל הכרטיס עוד אין MicroPython: מתקינים אותו ביישום \"חיבור הכרטיס והתקנת חבילות\"." },
        { type: "text", html: "ב-Shell של Thonny כתבו את שתי השורות שבחלון השחור (Enter אחרי כל שורה). השורה השנייה מגדירה את רגל 2 כרגל של יציאה<sup class=\"fn\">1</sup>. אחר כך כתבו <code>led.on()</code>, ואחר כך <code>led.off()</code>. אפשר לנסות גם כאן, בלחיצה על הפקודות:" },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "shell-led", show: ["board"] } },
        { type: "question", id: "on-q1", kind: "choice", question: "חיברתם נורה אחרת, לרגל 5. איזו שורה צריך לשנות?", choices: ["led.on()", "led = Pin(2, Pin.OUT)", "from machine import Pin"].map(c => `<code dir="ltr">${c}</code>`), answer: `<code dir="ltr">led = Pin(2, Pin.OUT)</code>`,
          hint: "באיזו שורה כתוב מספר הרגל?", explanation: "השורה הזו קובעת באיזו רגל <code>led</code> משתמשת. אחרי ששינינו בה את 2 ל-5, <code>led.on()</code> מדליקה את הנורה שברגל 5." }
      ]},

      { id: "value", title: "1 ו-0", blocks: [
        { type: "text", html: "אפשר להדליק ולכבות גם במספרים. נסו ב-Shell, או כאן:" },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "shell-value", show: ["board"] } },
        { type: "question", id: "value-q1", kind: "choice", question: "מה עושה <code>led.value(1)</code>?", choices: ["מדליקה את הנורה", "מכבה את הנורה", "מחכה שנייה אחת"], answer: "מדליקה את הנורה",
          hint: "נסו אותה בהדמיה.", explanation: "1: ברגל 2 יש 3.3 וולט, והנורה דולקת. 0: אין ברגל מתח, והנורה כבויה." }
      ]},

      { id: "blink", title: "נורה מהבהבת", footnotes: [
        { term: "<code>time.sleep</code>", html: "עוצרת את התוכנית לזמן שכתוב בסוגריים, בשניות. <code>time.sleep(0.5)</code> מחכה חצי שנייה." },
        { term: "לולאה (Loop)", html: "חלק בתוכנית שחוזר על עצמו. <code>while True:</code> חוזרת בלי סוף על השורות שמתחתיה (אלה שמוזזות פנימה), עד שלוחצים STOP." }
      ], blocks: [
        { type: "text", html: "כדי שהנורה תהבהב: מדליקים, מחכים<sup class=\"fn\">1</sup>, מכבים, מחכים, וחוזרים שוב ושוב בלולאה<sup class=\"fn\">2</sup>. את התוכנית כותבים בחלון העריכה של Thonny (החלון הגדול), ומריצים ב-▶." },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "blink", show: ["board"] } },
        { type: "question", id: "blink-q1", kind: "number", question: "כשזמן ההמתנה 0.5, כמה פעמים בשנייה הנורה נדלקת?", answer: 1,
          hint: "הדלקה אחת וכיבוי אחד לוקחים יחד 0.5 + 0.5 שניות.", explanation: "סיבוב אחד של הלולאה לוקח שנייה אחת, ובכל סיבוב הנורה נדלקת פעם אחת." }
      ]},

      { id: "rhythm", title: "קצב משלכם", blocks: [
        { type: "text", html: "עכשיו יש שני מספרים שונים: כמה זמן הנורה דולקת, וכמה זמן היא כבויה. נסו כמה צירופים, וגם על הכרטיס." },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "rhythm", show: ["board"] } },
        { type: "question", id: "rhythm-q1", kind: "choice", question: "דולקת 0.1, כבויה 0.9. איך נראית הנורה?",
          choices: ["רוב הזמן כבויה, ונדלקת לרגע", "רוב הזמן דולקת, ונכבית לרגע", "דולקת וכבויה זמן שווה"], answer: "רוב הזמן כבויה, ונדלקת לרגע",
          hint: "בכל שנייה: כמה זמן דולקת, וכמה כבויה?", explanation: "בכל שנייה היא דולקת עשירית שנייה בלבד, וכבויה 9 עשיריות." }
      ]},

      { id: "parts", title: "נורה ונגד", footnotes: [
        { term: "LED", html: "נורה קטנה שהחשמל עובר בה רק בכיוון אחד. ראשי תיבות באנגלית של \"דיודה פולטת אור\". גם הנורה שעל הכרטיס היא LED." }
      ], blocks: [
        { type: "text", html: "עכשיו נוסיף ללוח שתי נורות LED<sup class=\"fn\">1</sup>, כחולה ואדומה, ולכל נורה נגד. הכירו אותם:" },
        { type: "widget", name: "led-parts", gate: true },
        { type: "tip", warn: true, html: "לא מחברים נורה בלי נגד. בלי נגד עובר בה זרם גדול מדי, והנורה או הרגל של הכרטיס עלולות להישרף." },
        { type: "question", id: "parts-q1", kind: "choice", question: "הכנסתם את הנורה הפוך: הרגל הארוכה לכיוון האדמה. מה יקרה?",
          choices: ["הנורה לא תידלק", "הנורה תידלק כרגיל", "הנורה תישרף"], answer: "הנורה לא תידלק",
          hint: "באיזה כיוון החשמל עובר בנורה?", explanation: "החשמל עובר בנורה רק מהרגל הארוכה לקצרה. אם היא הפוכה, היא לא נדלקת ולא נהרסת: מוציאים אותה ומכניסים בכיוון הנכון." }
      ]},

      { id: "gnd-wire", title: "חוט אדמה לפס", blocks: [
        { type: "text", html: `שתי הנורות יתחברו לאדמה דרך פס המינוס (${H("−")}) התחתון. קודם מחברים את הפס ל-${H("GND")}: קצה אחד של חוט נוסף לחור ${H("g13")}, מתחת לרגל ${H("GND")} שבאמצע, והקצה השני לחור בפס המינוס התחתון, ליד עמודה 14. בשרטוט החוט אפור, אבל אפשר להשתמש בכל חוט זכר-זכר.` },
        { type: "row", items: [
        { type: "widget", name: "bb", config: { parts: BASE, wires: [...WIRES, "gray"], view: VIEW, focus: ["gray"] } },
        { type: "question", id: "gnd-q1", kind: "choice", question: "אחרי שמחברים את החוט, למה מחוברים כל החורים בפס המינוס התחתון?",
          choices: [H("GND"), H("G2"), "לשום דבר"], answer: H("GND"),
          hint: "כל החורים בפס מחוברים זה לזה מתחת ללוח.", explanation: "החוט מחבר את הפס ל-GND. כל רכיב שנכניס לפס מחובר עכשיו לאדמה." }]}
      ]},

      { id: "blue", title: "הנורה הכחולה", blocks: [
        { type: "text", html: `<ul>
          <li><b>הנגד:</b> רגל אחת לחור ${H("f5")} (העמודה של ${H("G2")}), והשנייה לחור ${H("e5")}, מעבר לתעלה.</li>
          <li><b>הנורה הכחולה:</b> הרגל הארוכה (+) לחור ${H("a5")}, והקצרה (−) לפס המינוס, ממש מתחתיה.</li></ul>
          אחר כך הריצו שוב את התוכנית שמהבהבת. לחצו על הנורה ועל הנגד בשרטוט כדי לראות לאן הם מחוברים.` },
        { type: "row", items: [
        { type: "widget", name: "bb", config: { parts: [...BASE, "res-blue", "led-blue"], wires: [...WIRES, "gray"], view: VIEW, focus: ["res-blue", "led-blue"] } },
        { type: "question", id: "blue-q1", kind: "choice", question: "למה הנורה הכחולה מהבהבת יחד עם הנורה שעל הכרטיס?",
          choices: ["שתיהן מחוברות לרגל 2", "הנורה הכחולה מקבלת חשמל מהנורה שעל הכרטיס", "כל הנורות על הלוח מהבהבות יחד"], answer: "שתיהן מחוברות לרגל 2",
          hint: `לאיזו רגל מחובר הנגד?`, explanation: `הנגד מחובר לעמודה 5, של ${H("G2")}. כש-<code>led.on()</code> נותנת 3.3 וולט ברגל 2, שתי הנורות נדלקות. הכחולה לא נדלקת? בדקו שהרגל הארוכה בחור ${H("a5")}.` }]}
      ]},

      { id: "red", title: "הנורה האדומה", blocks: [
        { type: "text", html: `את הנורה האדומה מחברים באותה דרך, בעמודה 11, של הרגל ${H("G18")}:<ul>
          <li><b>הנגד:</b> מ-${H("f11")} אל ${H("e11")}.</li>
          <li><b>הנורה האדומה:</b> הרגל הארוכה לחור ${H("a11")}, והקצרה לפס המינוס.</li></ul>` },
        { type: "row", items: [
        { type: "widget", name: "bb", config: { parts: [...BASE, "res-blue", "led-blue", "res-red", "led-red"], wires: [...WIRES, "gray"], view: VIEW, focus: ["res-red", "led-red"] } },
        { type: "question", id: "red-q1", kind: "choice", question: "באיזה מספר רגל התוכנית תשתמש כדי להדליק את הנורה האדומה?",
          choices: ["2", "11", "18"], answer: "18",
          hint: "איזו רגל של ה-ESP32 נמצאת בעמודה 11?", explanation: `עמודה 11 היא מספר העמודה בלוח. הרגל של ה-ESP32 בעמודה הזו היא ${H("G18")}, ולכן בקוד כותבים <code>Pin(18, Pin.OUT)</code>.` }]}
      ]},

      { id: "two", title: "שתי נורות", blocks: [
        { type: "text", html: "בתוכנית הזו יש רגל חדשה, <code>red</code>, ברגל 18. העתיקו אותה ל-Thonny והריצו." },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "alt", show: ["board", "blue", "red"] } },
        { type: "question", id: "two-q1", kind: "choice", question: "איזה שינוי יגרום לכל הנורות להידלק ולהיכבות יחד?",
          choices: ["להחליף בין <code>red.off()</code> ל-<code>red.on()</code>", "למחוק את שתי השורות <code>time.sleep(0.5)</code>", "לשנות את 18 ל-2"], answer: "להחליף בין <code>red.off()</code> ל-<code>red.on()</code>",
          hint: "מה עושה האדומה כשהכחולה נדלקת?", explanation: "אחרי ההחלפה, <code>red.on()</code> בא יחד עם <code>led.on()</code>, ו-<code>red.off()</code> יחד עם <code>led.off()</code>. שינוי 18 ל-2 לא יעזור: הנורה האדומה מחוברת לרגל 18, ואף אחד לא ידליק אותה." }
      ]},

      { id: "read", title: "קוראים את הלחצן", footnotes: [
        { term: "<code>Pin.IN</code>", html: "רגל של כניסה (Input): התוכנית בודקת אם יש בה מתח. 1: יש מתח. 0: אין." },
        { term: "<code>Pin.PULL_UP</code>", html: "נסביר בעמוד הבא." }
      ], blocks: [
        { type: "text", html: "עכשיו הלחצן. ב-Shell מגדירים את רגל 4 כרגל של כניסה<sup class=\"fn\">1</sup>, עם <code>PULL_UP</code><sup class=\"fn\">2</sup>, ובודקים את הערך שלה: פעם כשהלחצן לא לחוץ, ופעם כשהוא לחוץ. על הכרטיס: החזיקו את הלחצן ביד אחת, ולחצו Enter ביד השנייה." },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "shell-button", show: ["button"] } },
        { type: "question", id: "read-q1", kind: "choice", question: "מה התקבל כשהלחצן היה לחוץ?", choices: ["0", "1"], answer: "0",
          hint: "הריצו את <code>button.value()</code> כשהלחצן לחוץ.", explanation: "לחוץ: 0. לא לחוץ: 1. הפוך ממה שאולי ציפיתם. בעמוד הבא נראה למה." }
      ]},

      { id: "pullup", title: "למה 0 כשלוחצים?", footnotes: [
        { term: "<code>Pin.PULL_UP</code>", html: "מחבר, בתוך השבב, נגד בין הרגל לבין 3.3 וולט. כך, כשהלחצן לא לחוץ, יש ברגל 3.3 וולט, והערך 1." }
      ], blocks: [
        { type: "text", html: `החוט הכחול מחבר את ${H("G4")} ללחצן, והשחור מחבר את הצד השני של הלחצן ל-${H("GND")}. <code>Pin.PULL_UP</code><sup class="fn">1</sup> מוסיף נגד בתוך השבב. לחצו על הלחצן במעגל והחזיקו:` },
        { type: "widget", name: "pullup", gate: true },
        { type: "question", id: "pullup-q1", kind: "choice", question: `כשהלחצן לחוץ, הרגל ${H("G4")} מחוברת ישר ל...`, choices: [H("GND"), H("3V3"), H("G2")], answer: H("GND"),
          hint: "לאן מוביל החוט השחור?", explanation: "הלחיצה מחברת את הרגל לאדמה, ולכן המתח בה 0 וגם הערך 0. כשלא לוחצים, הנגד שבתוך השבב מביא לרגל 3.3 וולט, והערך 1." }
      ]},

      { id: "print", title: "בודקים את הלחצן כל הזמן", blocks: [
        { type: "text", html: "התוכנית הזו בודקת את הלחצן שוב ושוב, ומדפיסה את הערך ב-Shell. הריצו, ולחצו על הלחצן." },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "print", show: ["button"] } },
        { type: "question", id: "print-q1", kind: "number", question: "כמה פעמים בשנייה התוכנית בודקת את הלחצן?", answer: 10,
          hint: "כמה זמן מחכים בכל סיבוב של הלולאה?", explanation: "בכל סיבוב מחכים 0.1 שנייה, ולכן יש 10 סיבובים בשנייה." }
      ]},

      { id: "if", title: "הלחצן מדליק את הנורה", footnotes: [
        { term: "<code>if</code> ו-<code>else</code>", html: "<code>if</code> (אם): אם התנאי נכון, התוכנית מבצעת את השורות שמתחתיו. אחרת (<code>else</code>), היא מבצעת את השורות שמתחת ל-<code>else</code>." },
        { term: "<code>==</code>", html: "בודק אם שני דברים שווים. <code>=</code> אחד נותן שם לערך (<code>led = ...</code>). <code>==</code> שואל: האם שווה?" }
      ], blocks: [
        { type: "text", html: "במקום להדפיס, התוכנית מחליטה: אם<sup class=\"fn\">1</sup> הלחצן לחוץ (הערך שווה<sup class=\"fn\">2</sup> ל-0), מדליקים. אחרת, מכבים." },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "if", show: ["board", "blue", "button"] } },
        { type: "question", id: "if-q1", kind: "choice", question: "באיזו שורה התוכנית בודקת אם הלחצן לחוץ?",
          choices: ["if button.value() == 0:", "led.on()", "time.sleep(0.1)"].map(c => `<code dir="ltr">${c}</code>`), answer: `<code dir="ltr">if button.value() == 0:</code>`,
          hint: "חפשו את השורה עם <code>==</code>.", explanation: "<code>if</code> בודקת אם הערך של הלחצן שווה ל-0. רק אם כן, היא מגיעה ל-<code>led.on()</code>." }
      ]},

      { id: "invert", title: "הפוך", blocks: [
        { type: "text", html: "בתוכנית הקודמת החליפו בין <code>led.on()</code> ל-<code>led.off()</code>:" },
        { type: "code", code: `
    if button.value() == 0:
        led.off()
    else:
        led.on()` },
        { type: "question", id: "invert-q1", kind: "choice", question: "נחשו: מה יקרה עכשיו?",
          choices: ["הנורה דולקת, ונכבית כשלוחצים", "הנורה נדלקת כשלוחצים, כמו קודם", "הנורה לא נדלקת אף פעם"], answer: "הנורה דולקת, ונכבית כשלוחצים",
          hint: "מה קורה כשהלחצן לא לחוץ?", explanation: "כשלא לוחצים, התוכנית מגיעה ל-<code>else</code> ומדליקה. כשלוחצים, היא מכבה. בדקו:" },
        { type: "widget", name: "led-sim", config: { prog: "if-inv", show: ["board", "blue", "button"] } }
      ]},

      { id: "toggle-bad", title: "מתג: ניסיון ראשון", titleNote: "לא חובה", footnotes: [
        { term: "משתנה", html: "שם ששומר ערך. <code>state</code> שומר אם הנורה צריכה להיות דולקת (1) או כבויה (0). <code>state = 1 - state</code> הופך אותו: 1 נהיה 0, ו-0 נהיה 1." }
      ], blocks: [
        { type: "text", html: "רוצים שלחיצה אחת תדליק את הנורה, והלחיצה הבאה תכבה, כמו מתג של אור. הנה ניסיון ראשון, עם משתנה<sup class=\"fn\">1</sup>:" },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "toggle-bad", show: ["board", "button"] } },
        { type: "question", id: "toggle-bad-q1", kind: "choice", open: true, optional: true, question: "מה קרה כשהחזקתם את הלחצן?",
          choices: ["הנורה הבהבה", "הנורה נשארה דולקת", "לא שמתי לב"],
          hint: "החזיקו את הלחצן שנייה שלמה, ושימו לב לנורה.",
          responses: { "הנורה הבהבה": "בדיוק.", "הנורה נשארה דולקת": "נסו להחזיק שוב, שנייה שלמה, ושימו לב לנורה.", "לא שמתי לב": "נסו שוב: החזיקו את הלחצן שנייה שלמה." },
          explanation: "כל עוד הלחצן לחוץ, בכל סיבוב של הלולאה (10 פעמים בשנייה) התוכנית רואה 0 והופכת את הנורה. לכן היא מהבהבת, וכשעוזבים היא נשארת דולקת או כבויה, במקרה." }
      ]},

      { id: "toggle", title: "מתג: מחכים לשחרור", titleNote: "לא חובה", blocks: [
        { type: "text", html: "התיקון: אחרי שהופכים את הנורה, מחכים שישחררו את הלחצן. הוספנו שתי שורות: <code>while button.value() == 0:</code> ו-<code>time.sleep(0.05)</code>." },
        { type: "widget", name: "led-sim", gate: true, config: { prog: "toggle", show: ["board", "button"] } },
        { type: "question", id: "toggle-q1", kind: "choice", optional: true, question: "מה עושות שתי השורות שהוספנו?",
          choices: ["מחכות עד שמשחררים את הלחצן", "מדליקות את הנורה", "בודקות את הלחצן פעם אחת בלבד"], answer: "מחכות עד שמשחררים את הלחצן",
          hint: "<code>while</code> חוזרת על השורה שמתחתיה כל עוד התנאי נכון.", explanation: "כל עוד הלחצן לחוץ (הערך 0), הלולאה הקטנה רק מחכה. כך כל לחיצה הופכת את הנורה פעם אחת בלבד." }
      ]}
    ]
  };
})();
