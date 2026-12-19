// ===== שיעור: חבילות ושמירה על הכרטיס =====
// המשך של ../thonny-board/. התקנת החבילה micropython-ssd1306, תוכנית ראשונה על המסך, וההבדל בין להריץ לבין לשמור על הכרטיס (main.py).
// מבוסס על המצגת sources/התקנת חבילות מיקרופייתון thonny.pptx

LESSONS["thonny-files"] = {
  title: "חבילות ושמירה על הכרטיס",
  summary: "התקנתם חבילה למסך, הרצתם תוכנית שכותבת עליו, ואתם יודעים מה ההבדל בין להריץ תוכנית לבין לשמור אותה על הכרטיס.",
  steps: [
    { id: "pkg-open", title: "פותחים את מנהל החבילות", blocks: [
      { type: "text", html: "<b>חבילה (Package)</b>, או ספרייה (Library), היא קוד שמישהו אחר כבר כתב, ואפשר להשתמש בו. כדי לכתוב על המסך שבכרטיס צריך את החבילה <code>micropython-ssd1306</code>." },
      { type: "text", html: "בתפריט העליון לחצו <b>Tools</b> ← <b>Manage packages...</b>" },
      { type: "image", src: "images/tools-menu.png", width: 460, alt: "תפריט Tools ב-Thonny, עם Manage packages מסומן" },
      { type: "question", id: "pkg-open-q1", kind: "choice", question: "Thonny מתקינה את החבילה במקום שבו הקוד רץ. מה צריך לבדוק לפני ההתקנה?",
        choices: ["שהמסך של הכרטיס דולק", "שהכרטיס מחובר, והמפרש הוא MicroPython (ESP32)", "שהמפרש הוא Local Python 3"], answer: "שהכרטיס מחובר, והמפרש הוא MicroPython (ESP32)",
        explanation: "כשהמפרש (Interpreter) הוא Local Python 3, החבילה מותקנת במחשב, והכרטיס לא מכיר אותה." }
    ]},

    { id: "pkg-search", title: "מחפשים חבילה", footnotes: [
        { term: "PyPI ו-micropython-lib", html: "אתרים שבהם מתכנתים מפרסמים חבילות לפייתון ול-MicroPython. Thonny מחפשת בהם בשבילכם." }
      ], blocks: [
      { type: "text", html: "בשורת החיפוש כתבו את השם, ולחצו <b>Search micropython-lib and PyPI</b><sup class=\"fn\">1</sup>:" },
      { type: "code", code: `
micropython-ssd1306` },
      { type: "image", src: "images/pkg-search.png", width: 460, alt: "חלון Manage packages עם micropython-ssd1306 בשורת החיפוש" }
    ]},

    { id: "pkg-install", title: "מתקינים את החבילה", blocks: [
      { type: "text", html: "ברשימת התוצאות לחצו על השורה הראשונה, <code>micropython-ssd1306</code>. בחלון שנפתח לחצו <b>Install</b>:" },
      { type: "image", src: "images/pkg-install.png", width: 460, alt: "פרטי החבילה micropython-ssd1306, עם כפתור Install",
        caption: "הכפתור <b>Install</b> בתחתית החלון." },
      { type: "tip", html: "בתוצאות יש כמה חבילות עם שם דומה. בדקו שבחרתם בדיוק <code>micropython-ssd1306</code>." }
    ]},

    { id: "pkg-done", title: "החבילה הותקנה", blocks: [
      { type: "image", src: "images/pkg-installed.png", width: 460, alt: "חלון Manage packages, ובצד שמאל micropython_ssd1306",
        caption: "בצד שמאל מופיעה עכשיו החבילה <code>micropython_ssd1306</code>." },
      { type: "text", html: "החבילה הותקנה <b>על הכרטיס</b>, בתיקייה <code>/lib</code> (כתוב בחלון: Target /lib). לחצו <b>Close</b>." },
      { type: "question", id: "pkg-done-q1", kind: "choice", question: "איפה נשמרה החבילה?",
        choices: ["במחשב, בתיקיית ההורדות", "באתר PyPI", "על הכרטיס, בתיקייה lib"], answer: "על הכרטיס, בתיקייה lib",
        explanation: "הקוד רץ על הכרטיס, ולכן גם החבילות צריכות להיות עליו." }
    ]},

    { id: "files", title: "קבצים במחשב וקבצים בכרטיס", blocks: [
      { type: "image", src: "images/files-panes.png", width: 330, alt: "חלון Files ב-Thonny: למעלה This computer, למטה MicroPython device",
        caption: "למעלה <b>This computer</b>: הקבצים במחשב שלכם. למטה <b>MicroPython device</b>: הקבצים על הכרטיס." },
      { type: "question", id: "files-q1", kind: "choice", question: "בתמונה, בחלק התחתון, יש תיקייה בשם lib. איפה היא נמצאת?",
        choices: ["במחשב", "על הכרטיס"], answer: "על הכרטיס",
        hint: "מה כתוב בכותרת של החלק התחתון?", explanation: "החלק התחתון, MicroPython device, מציג את הקבצים שעל הכרטיס. ב-lib נמצאת החבילה שהתקנו." }
    ]},

    { id: "hello-code", title: "HELLO WORLD: התוכנית", footnotes: [
        { term: "הקוד", html: "ארבע השורות שאחרי ה-<code>import</code> מחברות את המסך וכותבות עליו. ההסבר לכל שורה: ביישום \"עבודה עם הכרטיס ובלעדיו\"." }
      ], blocks: [
      { type: "text", html: "ההתקנה המינימלית הסתיימה: MicroPython והחבילה ssd1306 על הכרטיס. אפשר להריץ תוכנית ראשונה שכותבת על מסך הכרטיס. קודם מסתכלים עליה<sup class=\"fn\">1</sup>, ובעמוד הבא מריצים:" },
      { type: "row", items: [
      { type: "code", code: `
from machine import Pin, SoftI2C
from ssd1306 import SSD1306_I2C

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)
oled.text("HELLO WORLD", 0, 0)
oled.show()` },
      { type: "image", src: "images/oled-hello.svg", width: 300, alt: "איור: המסך הקטן של הכרטיס, ועליו HELLO WORLD" }
      ]},
      { type: "question", into: ".block-image", id: "hello-code-q1", kind: "choice", question: "מה חייב להיות מותקן על הכרטיס כדי שהתוכנית תרוץ?",
        choices: ["רק MicroPython", "MicroPython והחבילה ssd1306", "Thonny"], answer: "MicroPython והחבילה ssd1306",
        hint: "הסתכלו בשתי השורות הראשונות, שמתחילות ב-from.", explanation: "<code>machine</code> מגיעה עם MicroPython, ואת <code>ssd1306</code> התקנתם. זו ההתקנה המינימלית. Thonny מותקנת במחשב." }
    ]},

    { id: "run-hello", title: "HELLO WORLD: מריצים", blocks: [
      { type: "text", html: "<b>1.</b> חזרו לעמוד <a href=\"?step=hello-code\" data-step=\"hello-code\">HELLO WORLD: התוכנית</a>, ולחצו 📋 העתקה.<br><b>2.</b> ב-Thonny לחצו <b>File</b> ← <b>New</b>, והדביקו (<kbd>Ctrl</kbd>+<kbd>V</kbd>).<br><b>3.</b> לחצו ▶ (הרצה).<br><b>4.</b> Thonny שואלת איפה לשמור. בחרו <b>This computer</b>, וכתבו את השם <code dir=\"ltr\">helloWorld.py</code>.<br><b>5.</b> הסתכלו על מסך הכרטיס." },
      { type: "image", src: "images/save-where.png", width: 260, alt: "חלון של Thonny עם שני כפתורים: This computer ו-MicroPython device",
        caption: "כאן בוחרים <b>This computer</b>." },
      { type: "question", id: "run-hello-q1", kind: "choice", question: "הטקסט מופיע על מסך הכרטיס. איפה נמצא עכשיו הקובץ <code dir=\"ltr\">helloWorld.py</code>?",
        choices: ["במחשב", "על הכרטיס", "בשניהם"], answer: "במחשב",
        hint: "מה בחרתם כש-Thonny שאלה איפה לשמור?", explanation: "Thonny שלחה לכרטיס את הקוד כדי שיריץ אותו, אבל לא שמרה עליו קובץ. בעמוד הבא בודקים את זה." }
    ]},

    { id: "not-saved", title: "מנתקים ומחברים: מה נשאר?", footnotes: [
        { term: "זיכרון עבודה (RAM)", html: "הזיכרון שבו הכרטיס מחזיק תוכנית בזמן שהיא רצה. הוא נמחק כשאין חשמל." }
      ], blocks: [
      { type: "text", html: "נתקו את הכרטיס מהמחשב, וחברו אותו שוב. המסך ריק. לחצו <b>STOP</b>, והסתכלו בחלון Files:" },
      { type: "image", src: "images/files-framed.svg", width: 330, alt: "חלון Files: helloWorld.py מופיע למעלה, במחשב. למטה, על הכרטיס, יש רק lib ו-boot.py" },
      { type: "question", id: "not-saved-q1", kind: "choice", question: "למה HELLO WORLD לא חזר למסך?",
        choices: ["כי המסך התקלקל כשניתקנו", "כי צריך להתקין שוב את החבילה ssd1306", "כי התוכנית רצה על הכרטיס, אבל לא נשמרה עליו"], answer: "כי התוכנית רצה על הכרטיס, אבל לא נשמרה עליו",
        hint: "חפשו את helloWorld.py בחלק התחתון.", explanation: "כשלוחצים ▶, התוכנית נמצאת רק בזיכרון העבודה (RAM)<sup class=\"fn\">1</sup> של הכרטיס, והוא נמחק כשמנתקים. החבילה ssd1306 נשארה, כי היא נשמרה בתיקייה lib." }
    ]},

    { id: "upload", title: "העלאת קבצים לכרטיס", blocks: [
      { type: "text", html: "כדי שקובץ יישאר על הכרטיס, מעלים (Upload) אותו:<br>1. בחלק העליון (<b>This computer</b>) סמנו את <code dir=\"ltr\">helloWorld.py</code>. אפשר לסמן כמה קבצים יחד עם <kbd>Ctrl</kbd> או <kbd>Shift</kbd>.<br>2. קליק ימני ← <b dir=\"ltr\">Upload to /</b>." },
      { type: "image", src: "images/uploading.png", width: 480, alt: "Thonny מעלה 6 קבצים לכרטיס",
        caption: "חלון Uploading, כאן עם 6 קבצים. אחרי כמה שניות הקבצים יופיעו בחלק התחתון, MicroPython device." }
    ]},

    { id: "saved", title: "מריצים או שומרים?", footnotes: [
        { term: "זיכרון פלאש (Flash)", html: "הזיכרון שבו נשמרים הקבצים על הכרטיס. הוא לא נמחק כשמנתקים את החשמל, כמו דיסק-און-קי." }
      ], blocks: [
      { type: "text", html: "נתקו שוב את הכרטיס, חברו, ולחצו <b>STOP</b>. הפעם <code dir=\"ltr\">helloWorld.py</code> נשאר בחלק התחתון, MicroPython device." },
      { type: "example", title: "שתי פעולות שונות", html: "<b>▶ הרצה (Run)</b>: הקוד רץ על הכרטיס, ונעלם כשמנתקים.<br><b>העלאה (Upload)</b>: הקובץ נשמר בזיכרון הפלאש<sup class=\"fn\">1</sup> (Flash) של הכרטיס, ונשאר גם אחרי ניתוק." },
      { type: "question", id: "saved-q1", kind: "choice", question: "<code dir=\"ltr\">helloWorld.py</code> שמור על הכרטיס, אבל אחרי החיבור המסך עדיין ריק. למה?",
        choices: ["כי הקובץ נמחק כשניתקנו", "כי הקובץ שמור, אבל אף אחד לא הריץ אותו", "כי הכרטיס מריץ רק קבצים שנמצאים במחשב"], answer: "כי הקובץ שמור, אבל אף אחד לא הריץ אותו",
        explanation: "קובץ שמור לא רץ מעצמו, חוץ מקובץ אחד: אם שומרים את התוכנית על הכרטיס בשם <code dir=\"ltr\">main.py</code>, היא תרוץ ברגע שמחברים אותו לחשמל. זה העמוד הבא." }
    ]},

    { id: "main", title: "main.py: התוכנית רצה לבד", blocks: [
      { type: "text", html: "<b>1.</b> פתחו את <code dir=\"ltr\">helloWorld.py</code>, ולחצו <b>File</b> ← <b>Save as...</b><br><b>2.</b> בחרו <b>MicroPython device</b>.<br><b>3.</b> כתבו את השם <code dir=\"ltr\">main.py</code>, ולחצו <b>OK</b>.<br><b>4.</b> נתקו את הכרטיס, וחברו אותו לחשמל: למחשב, למטען או לסוללה ניידת." },
      { type: "image", src: "images/save-main.png", width: 420, alt: "חלון Save to MicroPython device, ובו שם הקובץ main.py",
        caption: "HELLO WORLD מופיע על המסך לבד, בלי ללחוץ ▶." },
      { type: "question", id: "main-q1", kind: "choice", question: "חיברתם את הכרטיס למטען, בלי מחשב. מה יקרה?",
        choices: ["HELLO WORLD יופיע על המסך", "המסך יישאר ריק, כי אין Thonny", "תופיע הודעת שגיאה"], answer: "HELLO WORLD יופיע על המסך",
        explanation: "<code dir=\"ltr\">main.py</code> שמור על הכרטיס, והכרטיס מריץ אותו ברגע שהוא מקבל חשמל. המחשב כבר לא נחוץ." }
    ]}
  ]
};

// בכל העמודים עובדים ב-Thonny: מוצג ליד הכותרת
LESSONS["thonny-files"].steps.forEach(x => { x.titleNote = `<span class="place">📍 Thonny</span>`; });
