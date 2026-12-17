// ===== שיעור: חיבור הכרטיס והתקנת חבילות =====
// מנהל התקן (driver), בחירת הכרטיס והיציאה ב-Thonny, התקנת MicroPython על הכרטיס,
// התקנת החבילה micropython-ssd1306 והעלאת קבצים לכרטיס.
// מבוסס על המצגת sources/התקנת חבילות מיקרופייתון thonny.pptx
// TODO: להוסיף קישור להורדת מנהל ההתקן (עמוד driver-file). כרגע כתוב שמקבלים אותו מהמורה.

LESSONS["thonny-board"] = {
  title: "חיבור הכרטיס והתקנת חבילות",
  summary: "התקנתם מנהל התקן, חיברתם את Thonny לכרטיס, התקנתם עליו MicroPython וחבילה למסך, והעליתם אליו קבצים.",
  steps: [
    { id: "driver-why", title: "למה צריך מנהל התקן?", footnotes: [
        { term: "שבב (Chip)", html: "רכיב אלקטרוני קטן, ובתוכו מעגל חשמלי שלם." },
        { term: "התקן (Device)", html: "חומרה שמחברים למחשב: עכבר, מקלדת, מדפסת, וגם הכרטיס שלנו." },
        { term: "מנהל התקן (Driver)", html: "תוכנה קטנה שמלמדת את Windows לדבר עם התקן מסוים. השמות דומים, אבל ההתקן הוא החומרה, ומנהל ההתקן הוא התוכנה." }
      ], blocks: [
      { type: "text", html: "על כרטיס ה-ESP32, ליד חיבור ה-USB, יש שבב<sup class=\"fn\">1</sup> קטן שמתרגם בין ה-USB של המחשב לבין הכרטיס. ברוב הכרטיסים זה שבב <b>CP2102</b> או <b>CH340</b>. השם כתוב על השבב." },
      { type: "image", src: "images/usb-chip.svg", width: 420, alt: "איור של כרטיס ESP32, עם השבב שליד חיבור ה-USB מסומן" },
      { type: "text", html: "Windows רואה את הכרטיס כ<b>התקן</b><sup class=\"fn\">2</sup> (Device). כדי שיידע לדבר איתו, מתקינים <b>מנהל התקן</b><sup class=\"fn\">3</sup> (Driver)." },
      { type: "tip", html: "בחלק מהמחשבים Windows בעברית, ובחלק באנגלית. לכן בהוראות כתוב כל שם בשתי השפות, למשל <b>תצוגה (View)</b>. חפשו את השם בשפה של המחשב שלכם." },
      { type: "question", id: "driver-why-q1", kind: "choice", question: "מה מנהל ההתקן עושה?",
        choices: ["מלמד את המחשב לדבר עם השבב שעל הכרטיס", "מטעין את הסוללה של הכרטיס", "כותב את התוכנית שלנו"], answer: "מלמד את המחשב לדבר עם השבב שעל הכרטיס",
        explanation: "בלי מנהל התקן, המחשב לא יודע מה מחובר אליו, ו-Thonny לא תמצא את הכרטיס." }
    ]},

    { id: "driver-file", title: "מוצאים את קובץ ה-inf", footnotes: [
        { term: "קובץ ZIP וחילוץ (Extract)", html: "קובץ ZIP הוא כמה קבצים שארוזים יחד בקובץ אחד. חילוץ פותח אותו לתיקייה רגילה: קליק ימני על הקובץ ← <b>חלץ הכול (Extract All)</b>." },
        { term: "סיומת (File name extension)", html: "האותיות שאחרי הנקודה בסוף שם הקובץ, למשל <code>inf</code> או <code>py</code>. הן אומרות מה סוג הקובץ. Windows מסתיר אותן, אלא אם מבקשים להציג אותן." },
        { term: "קובץ inf", html: "קובץ הוראות שמסביר ל-Windows איך להתקין מנהל התקן." }
      ], blocks: [
      { type: "tip", html: "את מנהל ההתקן תקבלו מהמורה, בקובץ ZIP<sup class=\"fn\">1</sup>. חלצו אותו לתיקייה." },
      { type: "text", html: "בתיקייה שחילצתם, לחצו למעלה על <b>תצוגה (View)</b> ← <b>הצג (Show)</b>, וסמנו ✓ ליד <b>סיומות שמות קבצים (File name extensions)</b><sup class=\"fn\">2</sup>." },
      { type: "text", html: "עכשיו חפשו קובץ שמסתיים ב-<code>.inf</code><sup class=\"fn\">3</sup>, למשל <code dir=\"ltr\">silabser.inf</code> או <code dir=\"ltr\">CH341SER.INF</code>. בדרך כלל הסמליל שלו הוא דף עם גלגל שיניים קטן." },
      { type: "image", src: "images/explorer-ext.svg", width: 520, alt: "איור: תפריט תצוגה בסייר הקבצים, עם סיומות שמות קבצים מסומן, והקובץ silabser.inf" },
      { type: "question", id: "driver-file-q1", kind: "choice", question: "למה מפעילים את הצגת הסיומות?",
        choices: ["כדי לראות איזה קובץ מסתיים ב-inf", "כדי שהקובץ ירוץ מהר יותר", "כדי לחלץ את קובץ ה-ZIP"], answer: "כדי לראות איזה קובץ מסתיים ב-inf",
        explanation: "בלי הסיומות, כמה קבצים בתיקייה נראים עם אותו שם, וקשה לדעת מי מהם קובץ ה-inf." }
    ]},

    { id: "driver-a", title: "התקנה, דרך א'", blocks: [
      { type: "text", html: "1. לחצו קליק ימני על קובץ ה-<code>.inf</code>.<br>2. בחרו <b>התקן (Install)</b>.<br>3. אשרו את החלון שקופץ." },
      { type: "image", src: "images/inf-install.svg", width: 460, alt: "איור: התפריט של קליק ימני על silabser.inf, עם התקן מסומן" },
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
      { type: "text", html: "חברו את הכרטיס ופתחו את <b>מנהל ההתקנים (Device Manager)</b>. פתחו את <b>יציאות (COM ו-LPT)</b>, באנגלית <b dir=\"ltr\">Ports (COM &amp; LPT)</b>. אחרי שמנהל ההתקן הותקן, הכרטיס מופיע שם:" },
      { type: "image", src: "images/devmgr-ports.svg", width: 520, alt: "איור של מנהל ההתקנים: תחת יציאות, Silicon Labs CP210x USB to UART Bridge (COM4)" },
      { type: "text", html: "המספר שאחרי <b>COM</b> הוא מספר היציאה<sup class=\"fn\">1</sup> של הכרטיס. הוא משתנה ממחשב למחשב, ולפעמים גם כשמחברים לשקע USB אחר. רשמו אותו." },
      { type: "question", id: "com-q1", kind: "choice", question: "חבר שלכם חיבר כרטיס ומצא COM5, ואצלכם כתוב COM4. מה זה אומר?",
        choices: ["אחד הכרטיסים שבור", "זה תקין: המספר משתנה בין מחשבים", "צריך להתקין שוב את מנהל ההתקן"], answer: "זה תקין: המספר משתנה בין מחשבים",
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
      { type: "question", id: "interpreter-q1", kind: "choice", question: "אין ברשימת היציאות אף שורה עם COM. מה כדאי לבדוק?",
        choices: ["שהכרטיס מחובר ושמנהל ההתקן הותקן", "שיש חיבור לאינטרנט", "שהקובץ נשמר"], answer: "שהכרטיס מחובר ושמנהל ההתקן הותקן",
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
      { type: "question", id: "hello-board-q1", kind: "choice", question: "איפה רצה השורה הזו?",
        choices: ["במחשב", "בכרטיס ה-ESP32"], answer: "בכרטיס ה-ESP32",
        explanation: "בחרנו מפרש MicroPython (ESP32), ולכן Thonny שולחת את הקוד לכרטיס, והכרטיס שולח בחזרה את התוצאה." }
    ]},

    { id: "pkg-search", title: "מחפשים חבילה", footnotes: [
        { term: "PyPI ו-micropython-lib", html: "אתרים שבהם מתכנתים מפרסמים חבילות לפייתון ול-MicroPython. Thonny מחפשת בהם בשבילכם." }
      ], blocks: [
      { type: "text", html: "<b>חבילה</b> (ספרייה) היא קוד שמישהו אחר כבר כתב, ואפשר להשתמש בו. כדי לכתוב על המסך שבכרטיס נצטרך את החבילה <code>micropython-ssd1306</code>." },
      { type: "text", html: "בתפריט העליון לחצו <b>Tools</b> ← <b>Manage packages...</b>. בשורת החיפוש כתבו את השם, ולחצו <b>Search micropython-lib and PyPI</b><sup class=\"fn\">1</sup>:" },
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
        choices: ["במחשב, בתיקיית ההורדות", "על הכרטיס, בתיקייה lib", "באתר PyPI"], answer: "על הכרטיס, בתיקייה lib",
        explanation: "הקוד רץ על הכרטיס, ולכן גם החבילות צריכות להיות עליו." }
    ]},

    { id: "files", title: "קבצים במחשב וקבצים בכרטיס", blocks: [
      { type: "image", src: "images/files-panes.png", width: 380, alt: "חלון Files ב-Thonny: למעלה This computer, למטה MicroPython device",
        caption: "למעלה <b>This computer</b>: הקבצים במחשב שלכם. למטה <b>MicroPython device</b>: הקבצים על הכרטיס." },
      { type: "question", id: "files-q1", kind: "choice", question: "בתמונה, בחלק התחתון, יש תיקייה בשם lib. איפה היא נמצאת?",
        choices: ["במחשב", "על הכרטיס"], answer: "על הכרטיס",
        hint: "מה כתוב בכותרת של החלק התחתון?", explanation: "החלק התחתון, MicroPython device, מציג את הקבצים שעל הכרטיס. ב-lib נמצאת החבילה שהתקנו." }
    ]},

    { id: "upload", title: "העלאת קבצים לכרטיס", blocks: [
      { type: "text", html: "1. בחלק העליון (<b>This computer</b>) היכנסו לתיקייה שבה נמצאים הקבצים.<br>2. סמנו את הקבצים. אפשר לסמן כמה קבצים יחד עם <kbd>Ctrl</kbd> או <kbd>Shift</kbd>.<br>3. קליק ימני ← <b dir=\"ltr\">Upload to /</b>." },
      { type: "image", src: "images/uploading.png", width: 560, alt: "Thonny מעלה 6 קבצים לכרטיס",
        caption: "חלון Uploading. אחרי כמה שניות הקבצים יופיעו בחלק התחתון, MicroPython device." }
    ]}
  ]
};
