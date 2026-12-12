// ===== שיעור: עבודה עם הכרטיס ובלעדיו =====
// מחליפים מפרש ב-Thonny: Local Python 3 (על המחשב) או MicroPython (ESP32) (על הכרטיס).
// מבוסס על השקפים האחרונים במצגת sources/התקנת חבילות מיקרופייתון thonny.pptx

LESSONS["thonny-modes"] = {
  title: "עבודה עם הכרטיס ובלעדיו",
  summary: "אתם יודעים להעביר את Thonny בין עבודה על המחשב לעבודה על הכרטיס, ומה עושים כשהכרטיס לא מזוהה.",
  steps: [
    { id: "where", title: "איפה רץ הקוד?", footnotes: [
        { term: "מפרש (Interpreter)", html: "התוכנה שקוראת את הקוד ומבצעת אותו. ב-Thonny בוחרים מפרש, וכך בוחרים איפה הקוד ירוץ." }
      ], blocks: [
      { type: "text", html: "ל-Thonny יש שני מצבים, ובכל אחד מהם מפרש<sup class=\"fn\">1</sup> אחר:" },
      { type: "example", title: "שני מפרשים", html: "<b>Local Python 3</b>: הקוד רץ <b>על המחשב</b>. לא צריך כרטיס.<br><img class=\"inline-icon\" src=\"images/micropython-logo.png\" alt=\"הסמליל של MicroPython\"><b>MicroPython (ESP32)</b>: הקוד נשלח <b>לכרטיס</b> ורץ עליו. הכרטיס חייב להיות מחובר." },
      { type: "image", src: "images/corner.svg", width: 520, alt: "איור: הפינה הימנית התחתונה של Thonny, ורשימת המפרשים שנפתחת",
        caption: "המצב הנוכחי כתוב בפינה הימנית התחתונה של חלון Thonny. לחיצה עליו פותחת רשימה שבה אפשר להחליף." },
      { type: "question", id: "where-q1", kind: "choice", question: "אתם בבית, בלי כרטיס, ורוצים לתרגל פייתון. איזה מפרש תבחרו?",
        choices: ["Local Python 3", "MicroPython (ESP32)"], answer: "Local Python 3",
        explanation: "בלי כרטיס מריצים את הקוד על המחשב, עם Local Python 3." }
    ]},

    { id: "error", title: "port not found", footnotes: [
        { term: "יציאה (Port)", html: "הדרך שבה תוכנה במחשב מדברת עם התקן שמחובר אליו. ל-Windows שמות כמו COM4 או COM5. <span dir=\"ltr\">port not found</span> פירושו: היציאה לא נמצאה." }
      ], blocks: [
      { type: "image", src: "images/port-error.png", width: 640, alt: "Thonny עם השגיאה Unable to connect to COM5: port not found",
        caption: "בחלון Shell, באדום: <span dir=\"ltr\">Unable to connect to COM5: port not found</span><sup class=\"fn\">1</sup>." },
      { type: "question", id: "error-q1", kind: "choice", question: "מה גרם להודעה הזו?",
        choices: ["יש טעות בקוד", "Thonny מוגדרת לעבוד עם הכרטיס, אבל הכרטיס לא מחובר", "המחשב לא מחובר לאינטרנט"], answer: "Thonny מוגדרת לעבוד עם הכרטיס, אבל הכרטיס לא מחובר",
        hint: "port הוא היציאה שאליה מחובר הכרטיס.", explanation: "Thonny מנסה להתחבר לכרטיס ביציאה COM5 ולא מוצאת אותו. מחברים את הכרטיס, או עוברים לעבודה בלי כרטיס." }
    ]},

    { id: "to-local", title: "עוברים לעבודה בלי כרטיס", blocks: [
      { type: "text", html: "לחצו <b>Run</b> ← <b>Configure interpreter...</b> (או על הפינה הימנית התחתונה). בשורה העליונה בחרו <b>Local Python 3</b>, ולחצו <b>OK</b>." },
      { type: "image", src: "images/interpreter-local.png", width: 440, alt: "חלון Thonny options עם Local Python 3",
        caption: "את השורה Python executable לא משנים." }
    ]},

    { id: "turtle", title: "מריצים על המחשב", blocks: [
      { type: "text", html: "העתיקו לעורך את התוכנית הזו והריצו (▶). היא מציירת ריבוע בחלון חדש:" },
      { type: "row", items: [
      { type: "code", code: `
import turtle

t = turtle.Turtle()
t.shape("turtle")
t.color("green")
t.pensize(3)

for _ in range(4):
    t.forward(100)
    t.left(90)

turtle.done()` },
      { type: "image", src: "images/turtle.svg", width: 320, alt: "איור: חלון Python Turtle Graphics עם ריבוע ירוק" }
      ]},
      { type: "question", id: "turtle-q1", kind: "choice", question: "איפה הופיע הציור?",
        choices: ["על המסך של המחשב", "על המסך הקטן של הכרטיס"], answer: "על המסך של המחשב",
        explanation: "בחרנו Local Python 3, ולכן התוכנית רצה על המחשב. החבילה <code>turtle</code> קיימת רק בפייתון של המחשב." }
    ]},

    { id: "machine", title: "קוד שרץ רק על הכרטיס", footnotes: [
        { term: "מודול (Module)", html: "קוד מוכן שמביאים לתוכנית בעזרת <code>import</code>. <span dir=\"ltr\">No module named 'machine'</span> פירושו: אין מודול בשם <code>machine</code>." }
      ], blocks: [
      { type: "text", html: "עכשיו, כשהמפרש הוא עדיין Local Python 3, נסו להריץ:" },
      { type: "code", code: `
from machine import Pin` },
      { type: "image", src: "images/machine-error.svg", width: 560, alt: "איור של חלון Shell עם השגיאה No module named machine",
        caption: "ב-Shell תופיע שגיאה באדום<sup class=\"fn\">1</sup>." },
      { type: "question", id: "machine-q1", kind: "choice", question: "למה המחשב לא מכיר את <code>machine</code>?",
        choices: ["כי <code>machine</code> שולט ברגליים של הכרטיס, וקיים רק ב-MicroPython", "כי יש טעות כתיב", "כי צריך חיבור לאינטרנט"], answer: "כי <code>machine</code> שולט ברגליים של הכרטיס, וקיים רק ב-MicroPython",
        explanation: "קוד שמשתמש ברגליים, במסך או בזמזם של הכרטיס רץ רק כשהמפרש הוא MicroPython (ESP32)." }
    ]},

    { id: "to-board", title: "חוזרים לכרטיס", blocks: [
      { type: "text", html: "חברו את הכרטיס. ב-<b>Configure interpreter</b> בחרו שוב <b>MicroPython (ESP32)</b>, ותחת <b>Port or WebREPL</b> את היציאה של הכרטיס. לחצו <b>OK</b>." },
      { type: "image", src: "images/interpreter-esp32.png", width: 440, alt: "חלון Thonny options עם MicroPython (ESP32) ויציאת COM" },
      { type: "text", html: "ב-Shell יופיע <code>&gt;&gt;&gt;</code>, והקוד ירוץ שוב על הכרטיס." }
    ]},

    { id: "stop", title: "הכרטיס לא מזוהה אחרי חיבור מחדש", blocks: [
      { type: "text", html: "אם ניתקתם את הכרטיס וחיברתם אותו שוב, לפעמים Thonny לא מתחברת אליו: הכפתור ▶ אפור." },
      { type: "image", src: "images/toolbar-stuck.png", width: 420, alt: "סרגל הכלים של Thonny כשהכפתור ▶ אפור" },
      { type: "text", html: "לחצו על <b>STOP</b> (העיגול האדום). Thonny תתחבר מחדש, והכפתור ▶ יהיה שוב ירוק:" },
      { type: "image", src: "images/toolbar-ready.png", width: 420, alt: "סרגל הכלים של Thonny כשהכפתור ▶ ירוק" },
      { type: "question", id: "stop-q1", kind: "choice", question: "חיברתם מחדש את הכרטיס, והכפתור ▶ אפור. מה עושים?",
        choices: ["מתקינים מחדש את Thonny", "לוחצים STOP", "מתקינים מחדש את MicroPython על הכרטיס"], answer: "לוחצים STOP",
        explanation: "STOP מפעיל מחדש את החיבור לכרטיס. זה הצעד הראשון כשמשהו נתקע." }
    ]},

    { id: "summary", title: "סיכום", blocks: [
      { type: "question", id: "summary-q1", kind: "multi", question: "אילו תוכניות ירוצו רק כשהמפרש הוא MicroPython (ESP32)? סמנו את כל התשובות הנכונות.",
        choices: ["תוכנית שמדליקה נורה ברגל 2", "תוכנית שמציירת ריבוע עם turtle", "תוכנית שכותבת על המסך הקטן של הכרטיס", "<code>print(\"שלום\")</code>"],
        answer: ["תוכנית שמדליקה נורה ברגל 2", "תוכנית שכותבת על המסך הקטן של הכרטיס"],
        hint: "מה צריך את הרגליים או את המסך של הכרטיס?",
        explanation: "נורה ומסך מחוברים לכרטיס, ולכן צריך MicroPython (ESP32). turtle רץ רק על המחשב, ו-<code>print</code> עובד בשני המצבים." }
    ]}
  ]
};
