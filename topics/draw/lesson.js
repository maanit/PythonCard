// ===== שיעור 3: מציירים על המסך =====
// המשך של ../libraries/ (על הכרטיס כבר נמצאים card.py, pins.py ו-ssd1306.py). בלי תנועה ובלי לחצן: אלה ביישום הבא.
// הקבצים: classroom/lesson3/. הרכיבים: oled.js (מסך מדומה), והגופן font8x8.js.

LESSONS["draw"] = {
  title: "מציירים על המסך",
  summary: "אתם יודעים למצוא כל נקודה במסך לפי x ו-y, ולצייר נקודות, קווים, מלבנים וטקסט. ציירתם ציור משלכם, ויש לכם הקוד שמציג אותו על הכרטיס.",
  steps: [
    { id: "dots", title: "המסך עשוי מנקודות", footnotes: [
        { term: "פיקסל (Pixel)", html: "נקודה אחת במסך. במסך שלנו כל פיקסל דלוק או כבוי." }
      ], blocks: [
      { type: "text", html: "כל ציור ואות במסך של הכרטיס עשויים מנקודות קטנות: פיקסלים<sup class=\"fn\">1</sup>. הציצו דרך הזכוכית המגדלת:" },
      { type: "widget", name: "ol-zoom", gate: true, config: { tasks: [
        { text: "הזיזו את הזכוכית אל המילה HELLO", k: "move" }, { text: "הדליקו 3 נקודות", k: "on3" }, { text: "כבו נקודה אחת", k: "off" }] } },
      { type: "question", into: ".pc-panel", id: "dots-q1", kind: "choice", question: "במסך 128 נקודות לרוחב ו-64 לגובה. כמה נקודות יש בו?",
        choices: ["192", "8,192", "128"], answer: "8,192", hint: "64 שורות, ובכל שורה 128 נקודות.",
        explanation: calcLines("64 שורות, ובכל שורה 128 נקודות:", "\\(64 \\times 128 = 8{,}192\\)") }
    ]},

    { id: "address", title: "לכל נקודה יש כתובת", blocks: [
      { type: "text", html: "<code dir=\"ltr\">x</code> אומר כמה ימינה, ו-<code dir=\"ltr\">y</code> אומר כמה למטה. לחצו במקומות שונים, ועקבו אחרי המספרים:" },
      { type: "widget", name: "ol-point", gate: true, config: { tasks: [
        { text: "לחצו על הפינה השמאלית העליונה", at: [0, 0], why: "כאן מתחילים לספור: <span dir=\"ltr\">(0, 0)</span>." },
        { text: "לחצו קרוב לצד ימין", x: 110, why: "הלכתם ימינה, ו-x גדל." },
        { text: "לחצו קרוב לתחתית", y: 52, why: "ירדתם למטה, ו-y גדל." }] } },
      { type: "question", into: ".pc-panel", id: "address-q1", kind: "choice", question: "במה המסך שונה ממערכת הצירים שבשיעורי מתמטיקה?",
        choices: ["x גדל כשהולכים שמאלה", "אין בו x, רק y", "y גדל כשיורדים למטה"], answer: "y גדל כשיורדים למטה",
        explanation: "במתמטיקה y גדל כלפי מעלה. במסך מתחילים לספור מהפינה השמאלית העליונה, ולכן y גדל כלפי מטה." }
    ]},

    { id: "find", title: "מוצאים את הנקודה", blocks: [
      { type: "text", html: "כותבים קודם את x ואחר כך את y: <code dir=\"ltr\">(x, y)</code>. נסו לנחש את המקום לפני שלוחצים:" },
      { type: "widget", name: "ol-point", gate: true, config: { info: "אם תלחצו רחוק מדי, תקבלו כיוון.", tasks: [
        { text: "סמנו את הנקודה <span dir=\"ltr\">(100, 10)</span>", at: [100, 10], why: "100 ימינה, ורק 10 למטה." },
        { text: "סמנו את הנקודה <span dir=\"ltr\">(10, 50)</span>", at: [10, 50], why: "10 ימינה ו-50 למטה." },
        { text: "סמנו את אמצע המסך", at: [64, 32], why: "חצי מ-128 הוא 64, וחצי מ-64 הוא 32." },
        { text: "סמנו את הפינה הימנית התחתונה", at: [127, 63], why: "זו הנקודה האחרונה: <span dir=\"ltr\">(127, 63)</span>." }] } },
      { type: "question", into: ".pc-panel", id: "find-q1", kind: "choice", question: "יש 128 נקודות ברוחב. למה ה-x של האחרונה הוא 127?",
        choices: ["כי מתחילים לספור מ-0", "כי נקודה אחת תמיד כבויה", "כי המסגרת מסתירה את האחרונה"], answer: "כי מתחילים לספור מ-0",
        explanation: "מ-0 עד 127 יש 128 מספרים. כך גם ב-<code dir=\"ltr\">range(128)</code> בפייתון." }
    ]},

    { id: "pixel", title: "pixel.py: נקודה ראשונה על הכרטיס", footnotes: [
        { term: "from card import *", html: "מביאה את המסך המוכן, <code dir=\"ltr\">oled</code>, מהספרייה של הכרטיס. על הכרטיס צריכים להיות <code dir=\"ltr\">card.py</code>, <code dir=\"ltr\">pins.py</code> ו-<code dir=\"ltr\">ssd1306.py</code>, כמו ביישום <a href=\"../libraries/index.html\">ספריות</a>." }
      ], blocks: [
      { type: "text", html: "<code dir=\"ltr\">oled.pixel(x, y, 1)</code> מדליקה נקודה אחת<sup class=\"fn\">1</sup>. שנו את המספרים, ואז העתיקו את הקוד ל-Thonny והריצו על הכרטיס:" },
      { type: "widget", name: "ol-code", gate: true, config: { id: "pixel", tasks: [
        { text: "הזיזו את הנקודה לאזור השמאלי התחתון", k: "move" }, { text: "כבו את הנקודה: צבע 0", k: "off" }] } },
      { type: "question", into: ".pc-panel", id: "pixel-q1", kind: "choice", question: "מה עושה <code dir=\"ltr\">oled.pixel(127, 0, 1)</code>?",
        choices: ["מדליקה 127 נקודות", "מדליקה את הפינה הימנית העליונה", "מכבה את הפינה השמאלית התחתונה"], answer: "מדליקה את הפינה הימנית העליונה",
        explanation: "127 הוא הכי ימינה, 0 הוא הכי למעלה, והצבע 1 הוא דלוק." }
    ]},

    { id: "show", title: "ציירתי, ולא רואים כלום", blocks: [
      { type: "text", html: "פקודות הציור כותבות בזיכרון של הכרטיס, ולא על המסך. הריצו שורה אחר שורה, ועקבו אחרי שתי התמונות:" },
      { type: "widget", name: "ol-steps", gate: true, config: { tasks: [
        { text: "הריצו את כל השורות, עד שהציור מופיע על המסך", k: "end" }, { text: "בחרו \"אין\" ליד <span dir=\"ltr\">oled.fill(0)</span>, והריצו שוב הכול", k: "nofill" }] } },
      { type: "question", into: ".pc-panel", id: "show-q1", kind: "choice", question: "התוכנית רצה בלי הודעת שגיאה, אבל הציור לא הופיע. מה כנראה חסר?",
        choices: ['<span dir="ltr">oled.fill(0)</span>', '<span dir="ltr">import time</span>', '<span dir="ltr">oled.show()</span>'], answer: '<span dir="ltr">oled.show()</span>',
        explanation: "בלי <code dir=\"ltr\">show</code> הציור נשאר בזיכרון. בלי <code dir=\"ltr\">fill(0)</code> הציור מופיע, אבל יחד עם מה שהיה קודם." }
    ]},

    { id: "line", title: "lines.py: קו", blocks: [
      { type: "text", html: "קו צריך התחלה וסוף: <code dir=\"ltr\">oled.line(x1, y1, x2, y2, 1)</code>. גררו את העיגולים שעל המסך, או שנו את המספרים:" },
      { type: "widget", name: "ol-code", gate: true, config: { id: "line", tasks: [
        { text: "מתחו קו מהפינה השמאלית העליונה לימנית התחתונה", k: "diag" }, { text: "הזיזו את הקו השני, כך שייצא X על כל המסך", k: "x" }] } },
      { type: "question", into: ".pc-panel", id: "line-q1", kind: "choice", question: "איזו פקודה מציירת קו ישר לרוחב, באמצע הגובה?",
        choices: ["<span dir=\"ltr\">oled.line(0, 32, 127, 32, 1)</span>", "<span dir=\"ltr\">oled.line(32, 0, 32, 63, 1)</span>", "<span dir=\"ltr\">oled.line(0, 0, 127, 63, 1)</span>"], answer: "<span dir=\"ltr\">oled.line(0, 32, 127, 32, 1)</span>",
        explanation: "בקו לרוחב ה-y לא משתנה: 32 בהתחלה ו-32 בסוף. רק x משתנה, מ-0 עד 127." }
    ]},

    { id: "rect", title: "rects.py: מלבן, ריק ומלא", blocks: [
      { type: "text", html: "במלבן כותבים את <b>הפינה השמאלית העליונה</b>, ואחריה רוחב וגובה: <code dir=\"ltr\">oled.rect(x, y, <bdi>רוחב</bdi>, <bdi>גובה</bdi>, 1)</code>" },
      { type: "widget", name: "ol-code", gate: true, config: { id: "rect", tasks: [
        { text: "מלאו את המלבן: fill_rect", k: "fill" }, { text: "שנו לרוחב 40 ולגובה 20", k: "size" }, { text: "שימו אותו בדיוק באמצע המסך. חשבו את x ואת y", k: "mid" }] } },
      { type: "question", into: ".pc-panel", id: "rect-q1", kind: "number", question: "מלבן אחר, ברוחב 28, צריך להיות באמצע הרוחב של המסך. מה ה-x שלו?",
        answer: 50, hint: "כמה נקודות נשארות פנויות? חצי מהן בכל צד.",
        explanation: calcLines("כמה נקודות פנויות נשארות ברוחב:", "\\(128 - 28 = 100\\)", "חצי מהן בצד שמאל:", "\\(100 \\div 2 = 50\\)") }
    ]},

    { id: "hole", title: "window.py: צבע 0 מוחק", blocks: [
      { type: "text", html: "הצבע <code dir=\"ltr\">0</code> מכבה נקודות. כך מציירים חלון בתוך מלבן מלא. כאן יש חלון, אבל לא רואים אותו. מה צריך לשנות?" },
      { type: "widget", name: "ol-code", gate: true, config: { id: "hole", tasks: [
        { text: "גרמו לחלון להופיע", k: "hole" }, { text: "עכשיו החליפו את סדר השורות. מה קרה?", k: "order" }] } },
      { type: "question", into: ".pc-panel", id: "hole-q1", kind: "choice", question: "למה הסדר משנה?",
        choices: ["צבע 0 עובד רק בשורה הראשונה", "הכרטיס מצייר קודם את הצורות הקטנות", "מה שמציירים אחרון מכסה את מה שצויר לפניו"], answer: "מה שמציירים אחרון מכסה את מה שצויר לפניו",
        explanation: "הכרטיס מבצע את השורות לפי הסדר, כמו מדבקות שמדביקים אחת על השנייה." }
    ]},

    { id: "text", title: "frame_text.py: טקסט בתוך מסגרת", blocks: [
      { type: "text", html: "כל אות תופסת 8 על 8 נקודות. ב-<code dir=\"ltr\">oled.text</code> כותבים איפה מתחילה המילה. המסגרת: מ-<code dir=\"ltr\">(24, 20)</code>, רוחב 80, גובה 24:" },
      { type: "widget", name: "ol-code", gate: true, config: { id: "text", tasks: [
        { text: "שימו את HELLO באמצע המסגרת", k: "mid" }, { text: "החליפו ל-HI, ושימו גם אותה באמצע", k: "hi" }] } },
      { type: "question", into: ".pc-panel", id: "text-q1", kind: "number", question: "מה הרוחב של המילה <span dir=\"ltr\">PYTHON</span> על המסך, בנקודות?",
        answer: 48, hint: "ספרו את האותיות. כל אחת ברוחב 8.", explanation: calcLines("6 אותיות, כל אחת ברוחב 8:", "\\(6 \\times 8 = 48\\)") }
    ]},

    { id: "match", title: "מה צייר הקוד?", blocks: [
      { type: "text", html: "ארבעה קטעי קוד וארבעה ציורים. קראו את הקוד, דמיינו את הציור, ולחצו עליו:" },
      { type: "widget", name: "ol-match", gate: true },
      { type: "question", into: ".pc-panel", id: "match-q1", kind: "choice", question: "רואים מלבן מלא, בלי המילה OK. איפה הטעות?<code dir=\"ltr\" class=\"ol-q\">oled.fill_rect(40, 20, 40, 20, 1)<br>oled.text(\"OK\", 52, 26, 1)</code>",
        choices: ["המילה נמצאת מחוץ למסך", "המילה באותו צבע כמו המלבן", "אי אפשר לכתוב בתוך מלבן"], answer: "המילה באותו צבע כמו המלבן",
        explanation: "גם המלבן וגם המילה בצבע 1. כותבים את המילה בצבע 0: <code dir=\"ltr\">oled.text(\"OK\", 52, 26, 0)</code>" }
    ]},

    { id: "make", title: "הציור שלכם", blocks: [
      { type: "text", html: "ציירו בית, פרצוף, סמל או כל דבר אחר. הקוד נכתב לבד, ואפשר להריץ אותו על הכרטיס:" },
      { type: "widget", name: "ol-make", gate: true, config: { tasks: [
        { text: "ציירו לפחות 3 צורות", k: "three" }, { text: "הוסיפו טקסט", k: "text" }, { text: "העתיקו את הקוד, והריצו אותו ב-Thonny", k: "copy" }] } }
    ]}
  ]
};
