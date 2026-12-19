// ===== שיעור: חיבור הכרטיס למחשב =====
// מנהל התקן (driver), בחירת הכרטיס והיציאה ב-Thonny, התקנת MicroPython על הכרטיס,
// ההמשך (חבילות, העלאת קבצים ו-main.py): ../thonny-files/.
// מבוסס על המצגת sources/התקנת חבילות מיקרופייתון thonny.pptx
// מנהל ההתקן: CP210x_Windows_Drivers.zip (ובו slabvcp.inf). המורה נותנת אותו לתלמידים.

LESSONS["thonny-board"] = {
  title: "חיבור הכרטיס למחשב",
  summary: "התקנתם מנהל התקן (Driver), חיברתם את Thonny לכרטיס, התקנתם עליו MicroPython והרצתם עליו שורה ראשונה.",
  steps: [
    { id: "intro", title: "מחברים את הכרטיס למחשב", blocks: [
      { type: "text", html: "מחברים את הכרטיס למחשב בכבל USB. מתקינים על המחשב מנהל התקן (Driver), כדי שהמחשב יוכל לתקשר עם הכרטיס. על הכרטיס נעבוד דרך Thonny." },
      { type: "example", title: "שלב א': התקנת מנהל התקן (Driver)", html: "תוכנה קטנה המאפשרת תקשורת בין Windows והכרטיס. עובדים ב-Windows, בינתיים בלי Thonny." },
      { type: "example", title: "שלב ב': סביבת העבודה Thonny", html: "עוברים ל-Thonny, שמאפשרת לכתוב תוכניות במחשב, לשלוח אותן לכרטיס, ולראות מה הוא עונה. תחילה מתקינים על הכרטיס MicroPython." },
      { type: "question", id: "intro-q1", kind: "choice", question: "חיברתם את הכבל, ו-Thonny לא מוצאת את הכרטיס. מה כנראה חסר?",
        choices: ["תוכנית שכתובה בפייתון", "חיבור לאינטרנט", "מנהל ההתקן (Driver) של שלב א'"], answer: "מנהל ההתקן (Driver) של שלב א'",
        explanation: "הכבל מעביר חשמל ונתונים, אבל בלי מנהל ההתקן Windows לא יודע לתקשר עם הכרטיס, וגם Thonny לא." }
    ]},

    { id: "driver-why", title: "למה צריך <span class='term'>מנהל התקן (Driver)</span>?", footnotes: [
        { term: "שבב (Chip)", html: "רכיב אלקטרוני קטן, ובתוכו מעגל חשמלי שלם. השבב שליד ה-USB הוא בדרך כלל <b>CP2102</b> (כמו בכרטיס שלנו) או <b>CH340</b>. השם כתוב עליו." },
        { term: "התקן (Device)", html: "חומרה שמחברים למחשב: עכבר, מקלדת, מדפסת, וגם הכרטיס שלנו." },
        { term: "מנהל התקן (Driver)", html: "תוכנה קטנה שמאפשרת ל-Windows לתקשר עם התקן מסוים. השמות דומים, אבל ההתקן הוא החומרה, ומנהל ההתקן הוא התוכנה." }
      ], blocks: [
      { type: "text", html: "על כרטיס ה-ESP32, ליד חיבור ה-USB, יש שבב<sup class=\"fn\">1</sup> (Chip) קטן שמתרגם בין ה-USB של המחשב לבין הכרטיס." },
      { type: "text", html: "Windows רואה את הכרטיס כ<b>התקן</b><sup class=\"fn\">2</sup> (Device). כדי שיידע לדבר איתו, מתקינים <b>מנהל התקן</b><sup class=\"fn\">3</sup> (Driver)." },
      { type: "tip", html: "בחלק מהמחשבים Windows בעברית, ובחלק באנגלית. לכן בהוראות כתוב כל שם בשתי השפות, למשל <b>תצוגה (View)</b>. ליד כל כותרת כתוב 📍 באיזו תוכנה עובדים עכשיו." },
      { type: "image", src: "images/usb-chip.svg", width: 320, alt: "איור של כרטיס ESP32, עם השבב שליד חיבור ה-USB מסומן" },
      { type: "question", into: ".block-image", id: "driver-why-q1", kind: "choice", question: "מה מנהל ההתקן (Driver) עושה?",
        choices: ["מטעין את הסוללה של הכרטיס", "מאפשר למחשב לתקשר עם השבב (Chip)", "כותב את התוכנית שלנו"], answer: "מאפשר למחשב לתקשר עם השבב (Chip)",
        explanation: "בלי מנהל התקן (Driver), המחשב לא יודע מה מחובר אליו, ו-Thonny לא תמצא את הכרטיס." }
    ]},

    { id: "driver-zip", title: "מורידים ומחלצים את הקובץ", footnotes: [
        { term: "קובץ ZIP וחילוץ (Extract)", html: "קובץ ZIP הוא כמה קבצים שארוזים יחד בקובץ אחד. חילוץ פותח אותו לתיקייה רגילה: קליק ימני על הקובץ ← <b>חלץ הכול (Extract All)</b>." },
        { term: "נתיב (Path)", html: "הכתובת של קובץ או תיקייה במחשב, למשל <code dir=\"ltr\">C:\\Users\\Public\\Downloads</code>." }
      ], blocks: [
      { type: "text", html: "מנהל ההתקן (Driver) הוא לא חלק מ-Thonny, ומתקינים אותו בנפרד, פעם אחת בכל מחשב. הוא נמצא בקובץ <code dir=\"ltr\">CP210x_Windows_Drivers.zip</code><sup class=\"fn\">1</sup>, שתקבלו מהמורה." },
      { type: "text", html: "<b>1.</b> הורידו את הקובץ. בדרך כלל הוא נשמר בתיקייה <b>הורדות (Downloads)</b>.<br><b>2.</b> קליק ימני על הקובץ ← <b>חלץ הכול (Extract All)</b> ← <b>חלץ (Extract)</b>. נפתחת תיקייה עם כל הקבצים." },
      { type: "example", title: "האם הנתיב (Path) חשוב?", html: "לא. אפשר לחלץ לכל תיקייה<sup class=\"fn\">2</sup>, אבל כדי שלא נצטרך לחפש, חלצו אל <code dir=\"ltr\">C:\\projects\\esp32</code>. חשוב להשאיר את כל הקבצים יחד, כי ההתקנה משתמשת בכמה מהם." },
      { type: "question", id: "driver-zip-q1", kind: "choice", question: "חבר חילץ רק את <code dir=\"ltr\">slabvcp.inf</code>, והעביר אותו לשולחן העבודה (Desktop). מה הבעיה?",
        choices: ["ההתקנה לא מוצאת את הקבצים שהיא צריכה", "אסור להתקין משולחן העבודה", "אין בעיה"], answer: "ההתקנה לא מוצאת את הקבצים שהיא צריכה",
        explanation: "המקום עצמו לא משנה. <code dir=\"ltr\">slabvcp.inf</code> הוא קובץ הוראות, והוא מפנה לקבצים אחרים שבתיקייה." }
    ]},

    { id: "driver-file", title: "מציגים את סיומות הקבצים", footnotes: [
        { term: "סיומת (File name extension)", html: "האותיות שאחרי הנקודה בסוף שם הקובץ, למשל <code>inf</code> או <code>py</code>. הן אומרות מה סוג הקובץ. Windows מסתיר אותן, אלא אם מבקשים להציג אותן." }
      ], blocks: [
      { type: "text", html: "בתיקייה שחילצתם, לחצו למעלה על <b>תצוגה (View)</b> ← <b>הצג (Show)</b>, וסמנו ✓ ליד <b>סיומות שמות קבצים (File name extensions)</b><sup class=\"fn\">1</sup>." },
      { type: "text", html: "הסיומת (Extension) היא האותיות שאחרי הנקודה. היא מסמנת באיזה סוג קובץ מדובר: <code>py</code> הוא קובץ פייתון, <code>txt</code> הוא קובץ טקסט." },
      { type: "image", src: "images/explorer-ext.svg", width: 520, alt: "איור: תפריט תצוגה בסייר הקבצים, עם סיומות שמות קבצים מסומן, והקובץ slabvcp.inf" },
      { type: "question", into: ".block-image", id: "driver-file-q1", kind: "choice", question: "מה הסיומת (Extension) מסמנת?",
        choices: ["את הגודל של הקובץ", "מי כתב את הקובץ", "באיזה סוג קובץ מדובר"], answer: "באיזה סוג קובץ מדובר",
        explanation: "עכשיו, כשרואים את הסיומות, אפשר למצוא את הקובץ הנכון גם כשיש כמה קבצים עם אותו שם." }
    ]},

    { id: "driver-inf", title: "מוצאים את קובץ ה-inf", footnotes: [
        { term: "קובץ inf", html: "קובץ הוראות שמסביר ל-Windows איך להתקין מנהל התקן. <code dir=\"ltr\">slabvcp.inf</code> מתאים לשבב CP2102. לשבב CH340 יש קובץ אחר, <code dir=\"ltr\">CH341SER.INF</code>." }
      ], blocks: [
      { type: "text", html: "בתיקייה שחילצתם, חפשו את הקובץ <code dir=\"ltr\">slabvcp.inf</code><sup class=\"fn\">1</sup>. הסמליל שלו הוא דף עם גלגל שיניים: <img class=\"inline-icon inf-icon\" src=\"images/inf-icon.png\" alt=\"דף עם גלגל שיניים\">" },
      { type: "text", html: "שימו לב: יש גם <code dir=\"ltr\">slabvcp.cat</code>. השם זהה, והסיומת שונה." },
      { type: "image", src: "images/inf-file.png", width: 480, alt: "סייר הקבצים: הקובץ slabvcp.inf מסומן, ומעליו slabvcp.cat" }
    ]},

    { id: "driver-a", title: "התקנה, דרך א'", blocks: [
      { type: "text", html: "1. לחצו קליק ימני על <code dir=\"ltr\">slabvcp.inf</code>.<br>2. בחרו <b>התקן (Install)</b>." },
      { type: "image", src: "images/inf-install.png", width: 440, alt: "התפריט של קליק ימני על slabvcp.inf, והעכבר על Install" },
      { type: "tip", html: "אין בתפריט <b>Install</b>? לחצו קודם על <b>הצג אפשרויות נוספות (Show more options)</b> בתחתית התפריט." }
    ]},

    { id: "driver-a2", title: "מאשרים את ההתקנה", blocks: [
      { type: "text", html: "3. בחלון שקופץ לחצו <b>פתח (Open)</b>. Windows מציג אזהרה כזו על קבצים שמקורם מחוץ למחשב. את הקובץ הזה קיבלתם מהמורה, ולכן אפשר לאשר." },
      { type: "text", html: "4. אם מופיעה עוד בקשת אישור, לחצו <b>כן (Yes)</b>." },
      { type: "image", src: "images/inf-warning.png", width: 440, alt: "חלון Open File - Security Warning עבור slabvcp.inf, עם הכפתורים Open ו-Cancel" },
      { type: "example", title: "ההתקנה הצליחה?", html: "<b>כן:</b> <a class=\"btn small\" href=\"?step=com-open\" data-step=\"com-open\">דלגו אל \"פותחים את מנהל ההתקנים\" ←</a><br><b>לא:</b> המשיכו לעמוד הבא, דרך ב'." }
    ]},

    { id: "driver-b", title: "התקנה, דרך ב' - רק אם לא הצלחתם. אחרת דלגו", footnotes: [
        { term: "מנהל ההתקנים (Device Manager)", html: "תוכנה של Windows שמציגה את כל ההתקנים שמחוברים למחשב, ומסמנת התקן שיש בו בעיה. לא להתבלבל: מנהל ההתקנים הוא חלק מ-Windows, ומנהל התקן (Driver) הוא תוכנה של התקן אחד." }
      ], blocks: [
      { type: "text", html: "<a class=\"btn small skip-b\" href=\"?step=com-open\" data-step=\"com-open\">ההתקנה כבר הצליחה? דלגו ←</a>" },
      { type: "text", html: "1. חברו את הכרטיס למחשב בכבל USB.<br>2. לחצו קליק ימני על כפתור <b>התחל (Start)</b> <img class=\"inline-icon\" src=\"images/start-icon.png\" alt=\"הסמליל של Windows\"> ובחרו <b>מנהל ההתקנים (Device Manager)</b><sup class=\"fn\">1</sup>.<br>3. חפשו את הכרטיס ברשימה, בדרך כלל תחת <b>התקנים אחרים (Other devices)</b>. הוא מופיע בשם של השבב שעליו, למשל <span dir=\"ltr\">CP2102 USB to UART Bridge Controller</span> או <span dir=\"ltr\">USB Serial</span>, עם סימן קריאה צהוב: Windows עוד לא מצא לו מנהל התקן." },
      { type: "image", src: "images/devmgr-other.svg", width: 520, alt: "איור של מנהל ההתקנים: תחת התקנים אחרים, CP2102 עם סימן קריאה צהוב" }
    ]},

    { id: "driver-b2", title: "התקנה, דרך ב': עדכון", blocks: [
      { type: "text", html: "4. קליק ימני על השורה של הכרטיס, זו עם סימן הקריאה ← <b>עדכן מנהל התקן (Update driver)</b>." },
      { type: "image", src: "images/devmgr-update.svg", width: 520, alt: "איור: התפריט של קליק ימני על ההתקן, עם עדכן מנהל התקן מסומן" },
      { type: "text", html: "5. בחרו <b>עיין במחשב שלי כדי לאתר מנהלי התקנים (Browse my computer for drivers)</b>.<br>6. לחצו <b>עיון (Browse)</b>, בחרו את התיקייה שחילצתם, ולחצו <b>הבא (Next)</b>." }
    ]},

    { id: "com-open", title: "פותחים את מנהל ההתקנים", blocks: [
      { type: "text", html: "מנהל ההתקן הותקן. עכשיו בודקים ש-Windows מזהה את הכרטיס:" },
      { type: "text", html: "<b>1.</b> חברו את הכרטיס למחשב.<br><b>2.</b> לחצו קליק ימני על כפתור <b>התחל (Start)</b> <img class=\"inline-icon\" src=\"images/start-icon.png\" alt=\"הסמליל של Windows\"> שבתחתית המסך.<br><b>3.</b> בחרו <b>מנהל ההתקנים (Device Manager)</b>." },
      { type: "image", src: "images/start-menu.png", width: 244, alt: "התפריט של קליק ימני על כפתור התחל, וחץ על Device Manager" }
    ]},

    { id: "com-ports", title: "מוצאים את היציאות (Ports)", footnotes: [
        { term: "יציאה (Port)", html: "הדרך שבה תוכנה במחשב מדברת עם התקן שמחובר אליו. Windows נותן לכל יציאה כזו שם: COM ואחריו מספר." }
      ], blocks: [
      { type: "text", html: "<b>4.</b> ברשימה, מצאו את <b>יציאות (COM ו-LPT)</b>, באנגלית <b dir=\"ltr\">Ports (COM &amp; LPT)</b><sup class=\"fn\">1</sup>.<br><b>5.</b> לחצו על החץ הקטן <span dir=\"ltr\">&gt;</span> שלידו, כדי לפתוח אותו." },
      { type: "tip", html: "אין ברשימה Ports? בדקו שהכרטיס מחובר, ושמנהל ההתקן (Driver) הותקן." },
      { type: "image", src: "images/devmgr-list.png", width: 236, alt: "חלון Device Manager, וחץ על השורה Ports (COM & LPT)" }
    ]},

    { id: "com", title: "מה מספר היציאה?", blocks: [
      { type: "text", html: "הכרטיס מופיע בשם של השבב שעליו: <b dir=\"ltr\">Silicon Labs CP210x USB to UART Bridge</b>. המספר שאחרי <b>COM</b> הוא מספר היציאה (Port) שלו. <b>רשמו אותו.</b>" },
      { type: "big", small: true, html: "המספר משתנה ממחשב למחשב, ולפעמים גם כשמחברים לשקע USB אחר." },
      { type: "image", src: "images/ports-open.png", width: 520, alt: "מתחת ל-Ports שלוש שורות: CP210x USB to UART Bridge (COM5), ושתי יציאות Bluetooth: COM3 ו-COM4" },
      { type: "question", into: ".block-image", id: "com-q1", kind: "choice", question: "בתמונה יש שלוש יציאות. מה מספר היציאה של הכרטיס?",
        choices: ["COM3", "COM4", "COM5"], answer: "COM5",
        hint: "חפשו את השם של השבב: CP210x.", explanation: "COM3 ו-COM4 הן יציאות של Bluetooth. השורה עם CP210x היא הכרטיס. אצלכם המספר יכול להיות אחר." }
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
    ]}
  ]
};

// באיזו תוכנה עובדים בכל עמוד: מוצג ליד הכותרת
(() => {
  const PLACES = {
    "📍 סייר הקבצים (File Explorer)": ["driver-zip", "driver-file", "driver-inf", "driver-a", "driver-a2"],
    "📍 מנהל ההתקנים (Device Manager)": ["driver-b", "driver-b2", "com-open", "com-ports", "com"],
    "📍 Thonny": ["configure", "interpreter", "firmware", "hello-board", "unplug"]
  };
  // שלב א' (מנהל ההתקן) ושלב ב' (Thonny), כמו בעמוד הפתיחה
  const all = LESSONS["thonny-board"].steps, b = all.findIndex(x => x.id === "configure");
  all.forEach((x, i) => { if (i) x.chapter = i < b ? "שלב א': מנהל התקן (Driver)" : "שלב ב': Thonny"; });
  for (const [name, ids] of Object.entries(PLACES))
    LESSONS["thonny-board"].steps.filter(x => ids.includes(x.id)).forEach(x => { x.titleNote = `<span class="place">${name}</span>${x.titleNote ? " " + x.titleNote : ""}`; });
})();
