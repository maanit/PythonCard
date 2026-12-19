// ===== שיעור: חיבור הכרטיס והתקנת חבילות =====
// מנהל התקן (driver), בחירת הכרטיס והיציאה ב-Thonny, התקנת MicroPython על הכרטיס,
// התקנת החבילה micropython-ssd1306 והעלאת קבצים לכרטיס.
// מבוסס על המצגת sources/התקנת חבילות מיקרופייתון thonny.pptx
// מנהל ההתקן: CP210x_Windows_Drivers.zip (ובו slabvcp.inf). המורה נותנת אותו לתלמידים.

LESSONS["thonny-board"] = {
  title: "חיבור הכרטיס והתקנת חבילות",
  summary: "התקנתם מנהל התקן, חיברתם את Thonny לכרטיס, התקנתם עליו MicroPython וחבילה למסך, ואתם יודעים מה ההבדל בין להריץ תוכנית לבין לשמור אותה על הכרטיס.",
  steps: [
    { id: "driver-why", title: "למה צריך מנהל התקן?", footnotes: [
        { term: "שבב (Chip)", html: "רכיב אלקטרוני קטן, ובתוכו מעגל חשמלי שלם. השבב שליד ה-USB הוא בדרך כלל <b>CP2102</b> (כמו בכרטיס שלנו) או <b>CH340</b>. השם כתוב עליו." },
        { term: "התקן (Device)", html: "חומרה שמחברים למחשב: עכבר, מקלדת, מדפסת, וגם הכרטיס שלנו." },
        { term: "מנהל התקן (Driver)", html: "תוכנה קטנה שמאפשרת ל-Windows לתקשר עם התקן מסוים. השמות דומים, אבל ההתקן הוא החומרה, ומנהל ההתקן הוא התוכנה." }
      ], blocks: [
      { type: "text", html: "על כרטיס ה-ESP32, ליד חיבור ה-USB, יש שבב<sup class=\"fn\">1</sup> (Chip) קטן שמתרגם בין ה-USB של המחשב לבין הכרטיס." },
      { type: "text", html: "Windows רואה את הכרטיס כ<b>התקן</b><sup class=\"fn\">2</sup> (Device). כדי שיידע לדבר איתו, מתקינים <b>מנהל התקן</b><sup class=\"fn\">3</sup> (Driver)." },
      { type: "tip", html: "בחלק מהמחשבים Windows בעברית, ובחלק באנגלית. לכן בהוראות כתוב כל שם בשתי השפות, למשל <b>תצוגה (View)</b>." },
      { type: "image", src: "images/usb-chip.svg", width: 420, alt: "איור של כרטיס ESP32, עם השבב שליד חיבור ה-USB מסומן" },
      { type: "question", into: ".block-image", id: "driver-why-q1", kind: "choice", question: "מה מנהל ההתקן (Driver) עושה?",
        choices: ["מטעין את הסוללה של הכרטיס", "מאפשר למחשב לתקשר עם השבב (Chip)", "כותב את התוכנית שלנו"], answer: "מאפשר למחשב לתקשר עם השבב (Chip)",
        explanation: "בלי מנהל התקן (Driver), המחשב לא יודע מה מחובר אליו, ו-Thonny לא תמצא את הכרטיס." }
    ]},

    { id: "driver-file", title: "מוצאים את קובץ ה-inf", footnotes: [
        { term: "קובץ ZIP וחילוץ (Extract)", html: "קובץ ZIP הוא כמה קבצים שארוזים יחד בקובץ אחד. חילוץ פותח אותו לתיקייה רגילה: קליק ימני על הקובץ ← <b>חלץ הכול (Extract All)</b>." },
        { term: "סיומת (File name extension)", html: "האותיות שאחרי הנקודה בסוף שם הקובץ, למשל <code>inf</code> או <code>py</code>. הן אומרות מה סוג הקובץ. Windows מסתיר אותן, אלא אם מבקשים להציג אותן." },
        { term: "קובץ inf", html: "קובץ הוראות שמסביר ל-Windows איך להתקין מנהל התקן. <code dir=\"ltr\">slabvcp.inf</code> מתאים לשבב CP2102. לשבב CH340 יש קובץ אחר, <code dir=\"ltr\">CH341SER.INF</code>." }
      ], blocks: [
      { type: "tip", html: "מנהל ההתקן (Driver) הוא לא חלק מ-Thonny, ומתקינים אותו בנפרד, פעם אחת בכל מחשב. תקבלו מהמורה את הקובץ <code dir=\"ltr\">CP210x_Windows_Drivers.zip</code><sup class=\"fn\">1</sup>. חלצו (Extract) אותו לתיקייה (Folder)." },
      { type: "text", html: "בתיקייה שחילצתם, לחצו למעלה על <b>תצוגה (View)</b> ← <b>הצג (Show)</b>, וסמנו ✓ ליד <b>סיומות שמות קבצים (File name extensions)</b><sup class=\"fn\">2</sup>." },
      { type: "text", html: "עכשיו חפשו את הקובץ <code dir=\"ltr\">slabvcp.inf</code><sup class=\"fn\">3</sup>. בדרך כלל הסמליל שלו הוא דף עם גלגל שיניים קטן." },
      { type: "image", src: "images/explorer-ext.svg", width: 520, alt: "איור: תפריט תצוגה בסייר הקבצים, עם סיומות שמות קבצים מסומן, והקובץ slabvcp.inf" },
      { type: "question", into: ".block-image", id: "driver-file-q1", kind: "choice", question: "למה מציגים את הסיומות (Extensions)?",
        choices: ["כדי שהקובץ ירוץ מהר יותר", "כדי לחלץ את קובץ ה-ZIP", "כדי לראות איזה קובץ מסתיים ב-inf"], answer: "כדי לראות איזה קובץ מסתיים ב-inf",
        explanation: "בתיקייה יש גם <code dir=\"ltr\">slabvcp.inf</code> וגם <code dir=\"ltr\">slabvcp.cat</code>. בלי הסיומות שניהם נראים <code>slabvcp</code>." }
    ]},

    { id: "driver-a", title: "התקנה, דרך א'", blocks: [
      { type: "text", html: "1. לחצו קליק ימני על <code dir=\"ltr\">slabvcp.inf</code>.<br>2. בחרו <b>התקן (Install)</b>.<br>3. אשרו את החלון שקופץ." },
      { type: "image", src: "images/inf-install.svg", width: 460, alt: "איור: התפריט של קליק ימני על slabvcp.inf, עם התקן מסומן" },
      { type: "tip", html: "ב-Windows 11, אם אין בתפריט <b>Install</b>, לחצו קודם על <b>הצג אפשרויות נוספות (Show more options)</b> בתחתית התפריט." },
      { type: "text", html: "אם ההתקנה הצליחה, דלגו לעמוד \"מה מספר היציאה?\". אם לא, עברו לדרך ב'." }
    ]},

    { id: "driver-b", title: "התקנה, דרך ב'", footnotes: [
        { term: "מנהל ההתקנים (Device Manager)", html: "תוכנה של Windows שמציגה את כל ההתקנים שמחוברים למחשב, ומסמנת התקן שיש בו בעיה. לא להתבלבל: מנהל ההתקנים הוא חלק מ-Windows, ומנהל התקן (Driver) הוא תוכנה של התקן אחד." }
      ], blocks: [
      { type: "text", html: "1. חברו את הכרטיס למחשב בכבל USB.<br>2. לחצו קליק ימני על כפתור <b>התחל (Start)</b> ובחרו <b>מנהל ההתקנים (Device Manager)</b><sup class=\"fn\">1</sup>.<br>3. חפשו את הכרטיס ברשימה, בדרך כלל תחת <b>התקנים אחרים (Other devices)</b>. הוא מופיע בשם של השבב שעליו, למשל <span dir=\"ltr\">CP2102 USB to UART Bridge Controller</span> או <span dir=\"ltr\">USB Serial</span>, עם סימן קריאה צהוב: Windows עוד לא מצא לו מנהל התקן." },
      { type: "image", src: "images/devmgr-other.svg", width: 520, alt: "איור של מנהל ההתקנים: תחת התקנים אחרים, CP2102 עם סימן קריאה צהוב" }
    ]},

    { id: "driver-b2", title: "התקנה, דרך ב': עדכון", blocks: [
      { type: "text", html: "4. קליק ימני על השורה של הכרטיס, זו עם סימן הקריאה ← <b>עדכן מנהל התקן (Update driver)</b>." },
      { type: "image", src: "images/devmgr-update.svg", width: 520, alt: "איור: התפריט של קליק ימני על ההתקן, עם עדכן מנהל התקן מסומן" },
      { type: "text", html: "5. בחרו <b>עיין במחשב שלי כדי לאתר מנהלי התקנים (Browse my computer for drivers)</b>.<br>6. לחצו <b>עיון (Browse)</b>, בחרו את התיקייה שחילצתם, ולחצו <b>הבא (Next)</b>." }
    ]},

    { id: "com", title: "מה מספר היציאה?", footnotes: [
        { term: "יציאה (Port)", html: "הדרך שבה תוכנה במחשב מדברת עם התקן שמחובר אליו. Windows נותן לכל יציאה כזו שם: COM ואחריו מספר." }
      ], blocks: [
      { type: "text", html: "חברו את הכרטיס ופתחו את <b>מנהל ההתקנים (Device Manager)</b>. פתחו את <b>יציאות (COM ו-LPT)</b>, באנגלית <b dir=\"ltr\">Ports (COM &amp; LPT)</b>. אחרי שמנהל ההתקן (Driver) הותקן, הכרטיס מופיע שם." },
      { type: "text", html: "המספר שאחרי <b>COM</b> הוא מספר היציאה<sup class=\"fn\">1</sup> (Port) של הכרטיס. הוא משתנה ממחשב למחשב, ולפעמים גם כשמחברים לשקע USB אחר. רשמו אותו." },
      { type: "image", src: "images/devmgr-ports.svg", width: 520, alt: "איור של מנהל ההתקנים: תחת יציאות, Silicon Labs CP210x USB to UART Bridge (COM4)" },
      { type: "question", into: ".block-image", id: "com-q1", kind: "choice", question: "חבר שלכם חיבר כרטיס ומצא COM5, ואצלכם כתוב COM4. מה זה אומר?",
        choices: ["אחד הכרטיסים שבור", "זה תקין: המספר משתנה בין מחשבים", "צריך להתקין שוב את מנהל ההתקן (Driver)"], answer: "זה תקין: המספר משתנה בין מחשבים",
        explanation: "Windows נותן מספר לכל התקן שמתחבר. לכל מחשב יש מספור משלו." }
    ]},

    { id: "configure", title: "מגדירים את Thonny לכרטיס", blocks: [
      { type: "text", html: "פתחו את Thonny. בתפריט העליון לחצו <b>Run</b> ← <b>Configure interpreter...</b>" },
      { type: "image", src: "images/run-menu.png", width: 360, alt: "תפריט Run ב-Thonny, ובראשו Configure interpreter",
        caption: "אפשר גם ללחוץ על שם המפרש בפינה הימנית התחתונה של החלון." },
      { type: "text", html: "<b>מפרש (interpreter)</b> הוא התוכנה שמריצה את הקוד. כאן בוחרים איפה הקוד ירוץ: במחשב או בכרטיס." }
    ]},

    { id: "interpreter", title: "בוחרים כרטיס ויציאה", blocks: [
      { type: "image", src: "images/interpreter-esp32.png", width: 460, alt: "חלון Thonny options, לשונית Interpreter, עם MicroPython (ESP32) ויציאת COM",
        caption: "למעלה: <b>MicroPython (ESP32)</b>. למטה, תחת Port or WebREPL: היציאה של הכרטיס." },
      { type: "text", html: "בחרו בשורה העליונה <b>MicroPython (ESP32)</b>. תחת <b>Port or WebREPL</b> בחרו את השורה שמסתיימת במספר ה-COM שרשמתם. לחצו <b>OK</b>." },
      { type: "question", id: "interpreter-q1", kind: "choice", question: "אין ברשימת היציאות (Ports) אף שורה עם COM. מה כדאי לבדוק?",
        choices: ["שהכרטיס מחובר ושמנהל ההתקן (Driver) הותקן", "שיש חיבור לאינטרנט", "שהקובץ נשמר"], answer: "שהכרטיס מחובר ושמנהל ההתקן (Driver) הותקן",
        explanation: "היציאה מופיעה רק כשהכרטיס מחובר וכש-Windows מזהה אותו. יש כבלי USB שמעבירים רק חשמל ולא נתונים: אם הכול מותקן ועדיין אין יציאה, נסו כבל אחר." }
    ]},

    { id: "firmware", title: "התקנת MicroPython על הכרטיס", footnotes: [
        { term: "MicroPython <img class=\"inline-icon\" src=\"images/micropython-logo.png\" alt=\"הסמליל של MicroPython\">", html: "גרסה של פייתון לכרטיסים קטנים. כשהיא מותקנת על הכרטיס, הוא יודע להריץ קוד בפייתון." }
      ], blocks: [
      { type: "text", html: "על הכרטיס שבערכה מותקן המשחק Flappy, ולא MicroPython<sup class=\"fn\">1</sup>. בלי MicroPython, Thonny לא יכול לדבר עם הכרטיס: ב-Shell מופיעות שורות שמתחילות ב-<code dir=ltr>ets</code>, ואחריהן ההודעה <code dir=ltr>Device is busy</code>. לכן מתקינים MicroPython, מאותו חלון: לחצו למטה על <b>Install or update MicroPython (esptool)</b>, בחרו כמו בתמונה, ולחצו <b>Install</b>." },
      { type: "image", src: "images/esptool.png", width: 400, alt: "חלון Install MicroPython (esptool)",
        caption: "ב-Target port בוחרים את היציאה שלכם. אם ההתקנה לא מתחילה, החזיקו את כפתור <b>BOOT</b> שעל הכרטיס ולחצו Install שוב." },
      { type: "tip", warn: true, html: "ההתקנה מוחקת את כל מה שיש על הכרטיס, גם את המשחק Flappy. אל תנתקו את הכבל עד שההתקנה מסתיימת." }
    ]},

    { id: "hello-board", title: "שלום מהכרטיס", blocks: [
      { type: "text", html: "אחרי ההתקנה לחצו <b>OK</b>. בחלון Shell יופיעו שורה שמתחילה ב-<code>MicroPython</code> והסימן <code>&gt;&gt;&gt;</code>. מה שכותבים עכשיו ב-Shell רץ על הכרטיס." },
      { type: "text", html: "כתבו ב-Shell, אחרי <code>&gt;&gt;&gt;</code>, ולחצו Enter:" },
      { type: "code", code: `
print("שלום מהכרטיס")` },
      { type: "image", src: "images/shell-board.svg", width: 560, alt: "איור של חלון Shell: השורה print והתשובה שלום מהכרטיס" },
      { type: "question", into: ".block-image", id: "hello-board-q1", kind: "choice", question: "איפה רצה השורה הזו?",
        choices: ["במחשב", "בכרטיס ה-ESP32"], answer: "בכרטיס ה-ESP32",
        explanation: "בחרנו מפרש (Interpreter) MicroPython (ESP32), ולכן Thonny שולחת את הקוד לכרטיס, והכרטיס שולח בחזרה את התוצאה." }
    ]},

    { id: "unplug", title: "ומה קורה בלי הכרטיס?", footnotes: [
        { term: "<span dir=\"ltr\">port not found</span>", html: "היציאה (Port) לא נמצאה. Thonny מחפשת את הכרטיס ביציאה שבחרנו, למשל COM5, ואין שם כלום." }
      ], blocks: [
      { type: "text", html: "אמנם זה נראה כמו תוכנית פייתון שרצה על המחשב. בדקו: נתקו את הכרטיס מהמחשב, ונסו להריץ שוב את השורה. עכשיו תופיע ב-Shell הודעת שגיאה:" },
      { type: "image", src: "images/port-error.png", width: 420, alt: "חלון Thonny בלי כרטיס מחובר. ב-Shell כתוב Unable to connect to COM5: port not found",
        caption: "<span dir=\"ltr\">Unable to connect to COM5: port not found</span><sup class=\"fn\">1</sup>. אצלכם המספר יכול להיות אחר." },
      { type: "question", id: "unplug-q1", kind: "choice", question: "מה הניסוי הזה מראה?",
        choices: ["שיש טעות בשורה שכתבנו", "שצריך להתקין שוב את Thonny", "שהקוד רץ על הכרטיס, ולא על המחשב"], answer: "שהקוד רץ על הכרטיס, ולא על המחשב",
        explanation: "השורה לא השתנתה, רק הכרטיס חסר. המחשב שולח את הקוד, והכרטיס מריץ אותו. חברו שוב את הכרטיס ולחצו <b>STOP</b>, עד שיופיע <code>&gt;&gt;&gt;</code>." }
    ]},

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

    { id: "run-hello", title: "HELLO WORLD על מסך הכרטיס", footnotes: [
        { term: "הקוד", html: "ארבע השורות שאחרי ה-<code>import</code> מחברות את המסך וכותבות עליו. ההסבר לכל שורה: ביישום \"עבודה עם הכרטיס ובלעדיו\"." }
      ], blocks: [
      { type: "text", html: "לחצו <b>File</b> ← <b>New</b>, העתיקו את התוכנית<sup class=\"fn\">1</sup>, ולחצו ▶. Thonny תשאל איפה לשמור: בחרו <b>This computer</b>, בשם <code dir=\"ltr\">helloWorld.py</code>." },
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
      { type: "question", into: ".block-image", id: "run-hello-q1", kind: "choice", question: "הטקסט מופיע על מסך הכרטיס. איפה נמצא עכשיו הקובץ <code dir=\"ltr\">helloWorld.py</code>?",
        choices: ["במחשב", "על הכרטיס", "בשניהם"], answer: "במחשב",
        hint: "מה בחרתם כש-Thonny שאלה איפה לשמור?", explanation: "הקובץ נשמר רק במחשב. Thonny שלחה לכרטיס את הקוד כדי שיריץ אותו, אבל לא שמרה עליו קובץ. בעמוד הבא בודקים את זה." }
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
        explanation: "קובץ שמור לא רץ מעצמו. כדי להריץ אותו פותחים אותו ולוחצים ▶. קובץ אחד רץ לבד בכל הדלקה: זה ששמו <code dir=\"ltr\">main.py</code>. עליו לומדים ביישום \"התוכניות הראשונות\"." }
    ]}
  ]
};
