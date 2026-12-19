// ===== שיעור 1: התוכניות הראשונות =====
// מניחים שהכול מותקן (Thonny במחשב, MicroPython על הכרטיס): המורה מלמדת את ההתקנה במצגת שלה. מריצים צפצוף אחד, ואז תוכניות מוכנות מ-Classroom
// שלא צריכות ספריות להורדה. הקבצים: classroom/lesson1/. הרכיבים: prog.js, thonny.js.
// בכרטיס יש רק לחצן (4), זמזם (23) ומסך (21, 22). אין נורות, גם לא זו שעל ה-ESP32.
// הדרך הארוכה, עם תמונות ומנהל התקן: ../thonny-board/.

LESSONS["first-programs"] = {
  title: "התוכניות הראשונות על הכרטיס",
  summary: "הורדתם תוכניות מ-Classroom, הרצתם ושיניתם אותן, ושמרתם תוכנית שרצה גם בלי מחשב. בשיעור הבא: ספריות, והמסך.",
  steps: [
    { id: "hello", title: "הכרטיס עונה", footnotes: [
        { term: "Shell", html: "החלון התחתון ב-Thonny. כותבים בו פקודה אחת, לוחצים Enter, והכרטיס עונה מיד." }
      ], blocks: [
      { type: "text", html: "חברו את הכרטיס ופתחו את Thonny. ב-Shell<sup class=\"fn\">1</sup> כותבים אחרי שלושת החצים. נסו כאן, ואז כתבו את אותן פקודות ב-Thonny:" },
      { type: "widget", name: "shell", gate: true, config: { id: "hello", tasks: [
        { text: "הדפיסו את המילה Hello", k: "print(\"Hello\")" }, { text: "בקשו מהכרטיס לחשב <span dir=\"ltr\">2 + 3</span>", k: "2 + 3" }] } },
      { type: "question", into: ".pc-panel", id: "hello-q1", kind: "choice", question: "מי חישב את התרגיל?",
        choices: ["המחשב", "הכרטיס", "האינטרנט"], answer: "הכרטיס",
        explanation: "המחשב רק שלח את התרגיל לכרטיס, והציג את התשובה שחזרה." }
    ]},

    { id: "beep", title: "התוכנית הראשונה: צפצוף", footnotes: [
        { term: "PWM", html: "Pulse Width Modulation: הדלקה וכיבוי מהירים מאוד של רגל. כך הכרטיס מרטיט את הזמזם." }
      ], blocks: [
      { type: "text", html: "התוכנית מפעילה את הזמזם ברגל 23 בעזרת PWM<sup class=\"fn\">1</sup>. נסו כאן, ואז כתבו אותה בחלק העליון של Thonny ולחצו ▶:" },
      { type: "widget", name: "prog", gate: true, config: { id: "beep", tasks: [
        { text: "הריצו את התוכנית", k: "end" }, { text: "שנו את גובה הצליל, והריצו שוב", k: "rerun" }] } },
      { type: "question", into: ".pc-panel", id: "beep-q1", kind: "choice", question: "רוצים צפצוף ארוך יותר. איזה מספר משנים?",
        choices: ["את 0.5", "את 23", "את 880"], answer: "את 0.5",
        explanation: "<code dir=\"ltr\">time.sleep(0.5)</code> אומרת לחכות חצי שנייה לפני שמשתיקים. 23 הוא מספר הרגל, ו-880 קובע את גובה הצליל." }
    ]},

    { id: "trouble", title: "לא עובד? מוצאים את הסיבה", blocks: [
      { type: "text", html: "אצלכם הכול עבד? מעולה. כך עוזרים לחברים. התאימו לכל בעיה מה לנסות:" },
      { type: "widget", name: "match", gate: true, config: { title: ["מה קורה", "מה לנסות"],
        left: ["אין שלושה חצים ב-Shell", "Device is busy", "אין צפצוף, ואין הודעת שגיאה", "SyntaxError"],
        right: ["לבדוק שהכבל מחובר היטב בשני הצדדים", "ללחוץ STOP: תוכנית אחרת עוד רצה", "לבדוק את החוט האדום ואת מספר הרגל", "לתקן את השורה שמספרה כתוב בהודעה"],
        notes: ["אחר כך לוחצים STOP, והחצים חוזרים.", "לא עזר? מנתקים את הכבל ומחברים שוב.", "החוט האדום של הזמזם ברגל 23, וגם בקוד כתוב 23.", "בדרך כלל חסר סוגר, גרש או נקודתיים."],
        done: "✓ השגיאה כתובה ב-Shell. תמיד כדאי לקרוא אותה עד הסוף." } }
    ]},

    { id: "download", title: "מ-Classroom אל Thonny", blocks: [
      { type: "text", html: "לא חייבים להקליד הכול. הורידו מ-Classroom את הקובץ <code dir=\"ltr\">beeps.py</code>, ופתחו אותו ב-Thonny:" },
      { type: "widget", name: "thonny", gate: true, config: { id: "open" } },
      { type: "question", into: ".pc-panel", id: "download-q1", kind: "choice", question: "הרצתם את beeps.py. איפה נמצא הקובץ?",
        choices: ["במחשב, בתיקייה הורדות", "על הכרטיס", "בתוך הזמזם"], answer: "במחשב, בתיקייה הורדות",
        explanation: "כפתור ההרצה שולח את הקוד לכרטיס, אבל לא שומר עליו את הקובץ. בסוף השיעור נשמור אותו על הכרטיס." }
    ]},

    { id: "beeps", title: "beeps.py: קצב משלכם", footnotes: [
        { term: "while True", html: "לולאה שלא נגמרת. השורות המוזחות שמתחתיה חוזרות שוב ושוב, עד שלוחצים STOP. הזמזם ממשיך גם אחרי STOP? לחצו על הלחצן EN שעל הכרטיס." }
      ], blocks: [
      { type: "text", html: "הזמזם מצפצף ושותק בתוך לולאה<sup class=\"fn\">1</sup>. <code dir=\"ltr\">time.sleep</code> אומרת כמה שניות לחכות. נסו כאן, ואז שנו את הקובץ ב-Thonny:" },
      { type: "widget", name: "prog", gate: true, config: { id: "beeps", tasks: [
        { text: "הריצו, וראו איזו שורה פועלת", k: "run" }, { text: "עצרו עם STOP", k: "stop" }, { text: "שנו מספר והריצו שוב", k: "rerun" }] } },
      { type: "question", into: ".pc-panel", id: "beeps-q1", kind: "choice", question: "רוצים צפצוף קצר, ואחריו שקט ארוך. מה בוחרים?",
        choices: ["צפצוף 2, שקט 0.1", "צפצוף 0.1, שקט 0.1", "צפצוף 0.1, שקט 2"], answer: "צפצוף 0.1, שקט 2",
        explanation: "ההמתנה הראשונה קובעת כמה זמן הזמזם מצפצף, והשנייה כמה זמן הוא שותק." }
    ]},

    { id: "button", title: "button.py: פעמון דלת", footnotes: [
        { term: "0 כשלוחצים", html: "הלחצן מחבר את רגל 4 לאדמה (GND), ולכן לחיצה נותנת 0. בלי לחיצה מקבלים 1." }
      ], blocks: [
      { type: "text", html: "פתחו את <code dir=\"ltr\">button.py</code>. הפקודה <code dir=\"ltr\">if</code> בודקת אם הלחצן לחוץ<sup class=\"fn\">1</sup>, ו-<code dir=\"ltr\">else</code> אומרת מה לעשות אם לא:" },
      { type: "widget", name: "prog", gate: true, config: { id: "button", tasks: [
        { text: "הריצו את התוכנית", k: "run" }, { text: "לחצו על הלחצן והחזיקו", k: "press" }, { text: "החליפו 0 ב-1, והריצו שוב", k: "rerun" }, { text: "לחצו שוב. מה השתנה?", k: "press" }] } },
      { type: "question", into: ".pc-panel", id: "button-q1", kind: "choice", question: "כתוב <code dir=\"ltr\">== 1</code>. מתי הזמזם מצפצף?",
        choices: ["רק כשלוחצים", "כשלא לוחצים", "תמיד"], answer: "כשלא לוחצים",
        explanation: "בלי לחיצה הערך הוא 1, והתנאי מתקיים. כשלוחצים הערך הוא 0, והזמזם שותק." }
    ]},

    { id: "melody", title: "melody.py: מנגינה בזמזם", footnotes: [
        { term: "תדר (Frequency)", html: "כמה פעמים בשנייה הזמזם רוטט, ביחידות הרץ (Hz). יותר רטט בשנייה = צליל גבוה יותר." }
      ], blocks: [
      { type: "text", html: "כל מספר ברשימה <code dir=\"ltr\">notes</code> הוא תדר<sup class=\"fn\">1</sup> של צליל. הלולאה <code dir=\"ltr\">for</code> מנגנת אותם אחד אחרי השני. שנו את הצלילים כאן, ואז בקובץ שלכם:" },
      { type: "widget", name: "prog", gate: true, config: { id: "melody", tasks: [
        { text: "הריצו את המנגינה עד הסוף", k: "end" }, { text: "החליפו צלילים או קצב, והריצו שוב", k: "rerun" }] } },
      { type: "question", into: ".pc-panel", id: "melody-q1", kind: "choice", question: "איזה צליל הוא הגבוה ביותר?",
        choices: ["523", "392", "262"], answer: "523",
        explanation: "523 רטיטות בשנייה. המספר הגדול ביותר נותן את הצליל הגבוה ביותר." }
    ]},

    { id: "reaction", title: "reaction.py: כמה אתם מהירים?", footnotes: [
        { term: "random", html: "בוחרת מספר אקראי. <code dir=\"ltr\">randint(2, 5)</code> נותנת 2, 3, 4 או 5, ולכן אי אפשר לדעת מתי יבוא הצפצוף." },
        { term: "אלפית שנייה (Millisecond)", html: "1,000 אלפיות שנייה הן שנייה אחת." }
      ], blocks: [
      { type: "text", html: "כששומעים צפצוף, לוחצים. <code dir=\"ltr\">random</code><sup class=\"fn\">1</sup> קובעת כמה לחכות, והכרטיס מודד את הזמן באלפיות שנייה<sup class=\"fn\">2</sup>. התאמנו כאן, ושחקו על הכרטיס:" },
      { type: "widget", name: "prog", gate: true, config: { id: "reaction", tasks: [{ text: "הריצו, חכו לצפצוף ולחצו על הלחצן", k: "end" }] } },
      { type: "question", into: ".pc-panel", id: "reaction-q1", kind: "choice", question: "מחזיקים את הלחצן עוד לפני הצפצוף. איזה זמן יתקבל?",
        choices: ["5 שניות", "הודעת שגיאה", "בערך 0"], answer: "בערך 0",
        explanation: "הלחצן כבר לחוץ, ולכן הלולאה נגמרת מיד. בשיעור הבא התוכנית תגלה את הרמאות." }
    ]},

    { id: "main", title: "רץ גם בלי מחשב", blocks: [
      { type: "text", html: "כדי שהכרטיס יריץ תוכנית לבד, שומרים אותה עליו בשם <code dir=\"ltr\">main.py</code>. (לחזור ל-Thonny: מחברים למחשב ולוחצים STOP.)" },
      { type: "widget", name: "thonny", gate: true, config: { id: "main" } },
      { type: "question", into: ".pc-panel", id: "main-q1", kind: "choice", question: "על הכרטיס שמור button.py, ואין main.py. מה יקרה כשמחברים סוללה?",
        choices: ["הפעמון יעבוד כרגיל", "התוכנית לא תתחיל לבד", "הקובץ יימחק"], answer: "התוכנית לא תתחיל לבד",
        explanation: "בהדלקה הכרטיס מריץ רק את <code dir=\"ltr\">main.py</code>." }
    ]}
  ]
};
