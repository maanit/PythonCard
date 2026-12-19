// ===== שיעור 2: ספריות =====
// המשך של ../first-programs/. מה זו ספרייה, מה כבר נמצא ב-MicroPython ומה צריך להעלות לכרטיס, ושלוש תוכניות שמשתמשות בספריות.
// הקבצים: classroom/lesson2/ ו-classroom/libraries/. הרכיבים: ../first-programs/prog.js ו-thonny.js, וגם sort מ-../computer/computer.js.
// התקנת ספרייה מהאינטרנט (Manage packages): ../thonny-files/. כתובות I2C: ../i2c-scan/.

LESSONS["libraries"] = {
  title: "ספריות: קבצים שמוסיפים לכרטיס",
  summary: "אתם יודעים מה זו ספרייה, אילו ספריות כבר נמצאות ב-MicroPython, ואיך מעלים ספרייה לכרטיס. כתבתם על המסך ובניתם משחק עם צליל ושיא.",
  steps: [
    { id: "what", title: "מה זו ספרייה?", footnotes: [
        { term: "ספרייה (Library)", html: "קובץ עם פקודות מוכנות שמישהו כבר כתב. נקראת גם מודול (Module) או חבילה (Package)." },
        { term: "import", html: "\"להביא\": הפקודה שמביאה ספרייה אל התוכנית. כבר השתמשתם בה: <code dir=\"ltr\">import time</code>." }
      ], blocks: [
      { type: "text", html: "ספרייה<sup class=\"fn\">1</sup> היא קובץ של פקודות מוכנות. מביאים אותה עם <code dir=\"ltr\">import</code><sup class=\"fn\">2</sup>, והתוכנית שלנו נעשית קצרה. מה מסתתר מאחורי כל שורה?" },
      { type: "widget", name: "peek", gate: true },
      { type: "question", into: ".pc-panel", id: "what-q1", kind: "choice", question: "למה כדאי להשתמש בספרייה?",
        choices: ["היא מחליפה את הכרטיס", "לא צריך לכתוב שוב קוד שכבר כתבו", "בלעדיה אי אפשר לצפצף"], answer: "לא צריך לכתוב שוב קוד שכבר כתבו",
        explanation: "כותבים ובודקים את הפקודות פעם אחת, ומשתמשים בהן בהרבה תוכניות." }
    ]},

    { id: "where", title: "כבר על הכרטיס, או צריך להעלות?", blocks: [
      { type: "text", html: "חלק מהספריות מגיעות יחד עם MicroPython. אחרות הן קבצים שמעלים לכרטיס. מיינו: מה כבר עבד בשיעור הקודם בלי להעלות כלום?" },
      { type: "widget", name: "sort", gate: true, config: { cats: ["כבר ב-MicroPython", "קובץ שמעלים"], hint: "מה הגיע בהתקנה של MicroPython, ומה כתבו במיוחד למסך או לכרטיס שלנו?", items: [
        { name: "time", icon: "⏱️", ans: ["כבר ב-MicroPython"], why: "זמן והמתנות." },
        { name: "machine", icon: "🔌", ans: ["כבר ב-MicroPython"], why: "הרגליים של הכרטיס." },
        { name: "ssd1306", icon: "📺", ans: ["קובץ שמעלים"], why: "הספרייה של המסך. ssd1306 הוא שם השבב שבמסך." },
        { name: "random", icon: "🎲", ans: ["כבר ב-MicroPython"], why: "מספרים אקראיים." },
        { name: "card", icon: "🧰", ans: ["קובץ שמעלים"], why: "הפקודות הקצרות של הכרטיס שלנו." },
        { name: "pins", icon: "📍", ans: ["קובץ שמעלים"], why: "לאיזו רגל מחובר כל רכיב." }
      ] } },
      { type: "question", into: ".sorter", id: "where-q1", kind: "choice", question: "למה <code dir=\"ltr\">card</code> לא מגיעה עם MicroPython?",
        choices: ["היא נכתבה במיוחד לכרטיס שבנינו", "היא גדולה מדי", "היא לא כתובה בפייתון"], answer: "היא נכתבה במיוחד לכרטיס שבנינו",
        explanation: "היא מכינה את הלחצן, הזמזם והמסך של הכרטיס שלנו. לאיזו רגל מחובר כל אחד מהם כתוב בקובץ <code dir=\"ltr\">pins.py</code>. בכרטיסים אחרים הרכיבים והחיבורים שונים." }
    ]},

    { id: "error", title: "מה קורה כשהספרייה חסרה?", footnotes: [
        { term: "ImportError", html: "שגיאת import: התוכנית ביקשה ספרייה, והכרטיס לא מצא אותה. no module named פירושו: אין מודול בשם הזה." }
      ], blocks: [
      { type: "text", html: "הורידו מ-Classroom את הקבצים של שיעור 2, ופתחו את <code dir=\"ltr\">hello_screen.py</code>. עוד לא העליתם ספריות. מה יקרה כשתריצו?" },
      { type: "widget", name: "prog", gate: true, config: { id: "missing", tasks: [
        { text: "הריצו, וקראו את ההודעה ב-Shell", k: "error" }, { text: "בחרו שהספרייה על הכרטיס, והריצו שוב", k: "ok" }] } },
      { type: "question", into: ".pc-panel", id: "error-q1", kind: "choice", question: "כתוב: <span dir=\"ltr\">no module named 'ssd1306'</span><sup class=\"fn\">1</sup>. מה עושים?",
        choices: ["מחליפים את המסך", "מוחקים את שורת ה-import", "מעלים לכרטיס את ssd1306.py"], answer: "מעלים לכרטיס את ssd1306.py",
        explanation: "ההודעה אומרת בדיוק איזה קובץ חסר על הכרטיס." }
    ]},

    { id: "upload", title: "מעלים את הספריות לכרטיס", blocks: [
      { type: "text", html: "שלושת הקבצים <code dir=\"ltr\">card.py</code>, <code dir=\"ltr\">pins.py</code> ו-<code dir=\"ltr\">ssd1306.py</code> צריכים להיות <b>על הכרטיס</b>, כי שם הקוד רץ. אם תוכנית רצה, קודם לוחצים STOP. עשו כל צעד גם ב-Thonny שלכם:" },
      { type: "widget", name: "thonny", gate: true, config: { id: "upload" } },
      { type: "question", into: ".pc-panel", id: "upload-q1", kind: "choice", question: "ניתקתם את הכרטיס, ומחר תחברו אותו שוב. צריך להעלות את הספריות מחדש?",
        choices: ["כן, בכל פעם", "לא, הן שמורות על הכרטיס", "רק אם מחליפים כבל"], answer: "לא, הן שמורות על הכרטיס",
        explanation: "קבצים נשמרים בפלאש (Flash), גם בלי חשמל. רק התקנה מחדש של MicroPython מוחקת אותם." }
    ]},

    { id: "needs", title: "מה צריך להיות על הכרטיס?", footnotes: [
        { term: "התוכנית עצמה", html: "אותה לא חייבים להעלות: פותחים אותה מהמחשב ולוחצים ▶." },
        { term: "<code dir=\"ltr\">ssd1306.py</code>", html: "התקנתם את ssd1306 דרך <b>Manage packages</b>? היא כבר על הכרטיס, ולא צריך להעלות גם את הקובץ." }
      ], blocks: [
      { type: "text", html: "לא כל תוכנית צריכה ספריות. מסתכלים על שורות ה-<code dir=\"ltr\">import</code> שבראש התוכנית: אם כתוב <code dir=\"ltr\">from card import *</code>, על הכרטיס חייבים להיות <code dir=\"ltr\">card.py</code> והקבצים שהיא משתמשת בהם." },
      { type: "text", html: `<table class="need-table">
        <tr><th>התוכנית<sup class="fn">1</sup></th><th>מה צריך על הכרטיס</th></tr>
        <tr><td><b>שיעור 1:</b> <code dir="ltr">beeps.py</code>, <code dir="ltr">button.py</code>, <code dir="ltr">melody.py</code>, <code dir="ltr">reaction.py</code></td><td>שום קובץ</td></tr>
        <tr><td><b>שיעור 2:</b> <code dir="ltr">hello_screen.py</code></td><td><code dir="ltr">ssd1306.py</code><sup class="fn">2</sup></td></tr>
        <tr><td><b>שיעור 2:</b> <code dir="ltr">counter.py</code>, <code dir="ltr">reaction_screen.py</code></td><td><code dir="ltr">card.py</code>, <code dir="ltr">pins.py</code>, <code dir="ltr">ssd1306.py</code></td></tr>
      </table>` },
      { type: "question", id: "needs-q1", kind: "choice", question: "<code dir=\"ltr\">button.py</code> עובדת, אבל <code dir=\"ltr\">counter.py</code> נעצרת: <span dir=\"ltr\">no module named 'card'</span>. הקובץ <code dir=\"ltr\">card.py</code> נמצא במחשב. מה עושים?",
        choices: ["מעלים לכרטיס את counter.py", "מתקינים מחדש את MicroPython", "מעלים לכרטיס את card.py"], answer: "מעלים לכרטיס את card.py",
        explanation: "הקוד רץ על הכרטיס, ושם הוא מחפש את הספרייה. <code dir=\"ltr\">button.py</code> לא משתמשת ב-card, ולכן היא עובדת בלעדיה." }
    ]},

    { id: "screen", title: "hello_screen.py: כותבים על המסך", footnotes: [
        { term: "השורות במסך", html: "במסך 128 נקודות לרוחב ו-64 לגובה. כל אות היא ריבוע של 8 נקודות, ולכן נכנסות 16 אותיות בשורה, באנגלית בלבד." }
      ], blocks: [
      { type: "text", html: "ב-<code dir=\"ltr\">oled.text</code> כותבים מה להציג, כמה ימינה וכמה למטה<sup class=\"fn\">1</sup>. <code dir=\"ltr\">oled.show()</code> מציגה את הכול על המסך:" },
      { type: "widget", name: "prog", gate: true, config: { id: "screen", tasks: [
        { text: "הריצו את התוכנית", k: "end" }, { text: "שנו טקסט או מקום, והריצו שוב", k: "rerun" }] } },
      { type: "question", into: ".pc-panel", id: "screen-q1", kind: "choice", question: "מחקתם את השורה <code dir=\"ltr\">oled.show()</code>. מה יופיע על המסך?",
        choices: ["הטקסט החדש לא יופיע", "הטקסט יופיע הפוך", "הודעת שגיאה על המסך"], answer: "הטקסט החדש לא יופיע",
        explanation: "<code dir=\"ltr\">oled.text</code> כותבת רק בזיכרון של הכרטיס. <code dir=\"ltr\">oled.show</code> שולחת את הזיכרון אל המסך." }
    ]},

    { id: "card", title: "card.py: הספרייה של הכרטיס שלנו", footnotes: [
        { term: "from card import *", html: "מביאה את כל הפקודות שבקובץ <code dir=\"ltr\">card.py</code>, וגם את <code dir=\"ltr\">time</code> ואת <code dir=\"ltr\">Pin</code>." }
      ], blocks: [
      { type: "text", html: "עם <code dir=\"ltr\">from card import *</code><sup class=\"fn\">1</sup> מקבלים שלוש פקודות קצרות. נסו כאן, ואז ב-Shell של הכרטיס:" },
      { type: "widget", name: "shell", gate: true, config: { id: "card", tasks: [
        { text: "כתבו על המסך", k: "show(\"Hi!\")" }, { text: "השמיעו צפצוף", k: "beep(880, 300)" }, { text: "בדקו את הלחצן בלי ללחוץ", k: "pressed()" }, { text: "החזיקו את הלחצן, ובדקו שוב", k: "pressed():down" }] } },
      { type: "question", into: ".pc-panel", id: "card-q1", kind: "choice", question: "מה מקבלים מ-<code dir=\"ltr\">pressed()</code> כשהלחצן לחוץ?",
        choices: ["0", "880", "True"], answer: "True",
        explanation: "True פירושו \"נכון, לוחצים\". הרגל עצמה עדיין נותנת 0, והספרייה מתרגמת את זה בשבילנו." }
    ]},

    { id: "pins", title: "pins.py: מה מחובר לאן", footnotes: [
        { term: "מיפוי (Mapping)", html: "רשימה שמתאימה בין שני דברים. כאן: בין רכיב לבין מספר הרגל שלו. SDA ו-SCL הן שתי הרגליים של המסך." }
      ], blocks: [
      { type: "text", html: "<code dir=\"ltr\">card.py</code> זהה בכל הכרטיסים. המיפוי<sup class=\"fn\">1</sup> של הרגליים נמצא בקובץ נפרד, <code dir=\"ltr\">pins.py</code>. פתחו אותו ב-Thonny, והשוו לחיבורים בכרטיס שלכם:" },
      { type: "code", code: `
BUTTON_PIN = 4
BUZZER_PIN = 23
SDA_PIN    = 21
SCL_PIN    = 22` },
      { type: "question", id: "pins-q1", kind: "choice", question: "חיברתם את הזמזם לרגל 25 במקום 23. מה משנים?",
        choices: ["את המספר בכל אחת מהתוכניות", "את BUZZER_PIN בקובץ pins.py", "את הפקודה beep בקובץ card.py"], answer: "את BUZZER_PIN בקובץ pins.py",
        explanation: "משנים מספר אחד במקום אחד, ומעלים שוב את <code dir=\"ltr\">pins.py</code> לכרטיס. כל התוכניות שמשתמשות ב-<code dir=\"ltr\">card</code> יעבדו עם הרגל החדשה." }
    ]},

    { id: "counter", title: "counter.py: סופרים לחיצות", blocks: [
      { type: "text", html: "התוכנית זוכרת במשתנה <code dir=\"ltr\">count</code> כמה פעמים לחצו. אחרי כל לחיצה היא מחכה שישחררו את הלחצן:" },
      { type: "widget", name: "prog", gate: true, config: { id: "counter", tasks: [
        { text: "הריצו, ולחצו על הלחצן 3 פעמים", k: "count3" }, { text: "שנו בכמה מוסיפים, והריצו שוב", k: "rerun" }] } },
      { type: "question", into: ".pc-panel", id: "counter-q1", kind: "choice", question: "מה היה קורה בלי <code dir=\"ltr\">while pressed()</code>?",
        choices: ["לחיצה אחת הייתה נספרת שוב ושוב", "הזמזם היה שותק", "המסך היה נמחק"], answer: "לחיצה אחת הייתה נספרת שוב ושוב",
        explanation: "הלולאה הגדולה חוזרת שוב ושוב. כל עוד הלחצן לחוץ, היא הייתה מוסיפה עוד לחיצה. אפשר למחוק את שתי השורות ולבדוק." }
    ]},

    { id: "game", title: "reaction_screen.py: המשחק המלא", blocks: [
      { type: "text", html: "משחק התגובה מהשיעור הקודם, הפעם עם מסך, צפצוף ושיא. מי שלוחץ לפני NOW נתפס:" },
      { type: "widget", name: "prog", gate: true, config: { id: "game", tasks: [
        { text: "הריצו, חכו ל-NOW ולחצו", k: "score" }, { text: "שחקו עוד סיבוב", k: "twice" }] } },
      { type: "question", into: ".pc-panel", id: "game-q1", kind: "open", question: "מה הייתם מוסיפים למשחק? כתבו רעיון, ונסו לשנות שורה אחת בקובץ." }
    ]}
  ]
};
