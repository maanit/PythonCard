// ===== שיעור: התקנת Thonny =====
// מורידים ומתקינים את Thonny, מריצים שורה ראשונה על המחשב, ופותחים את חלונות Files ו-Shell.
// מבוסס על המצגת sources/התקנת סביבת עבודה.pptx

LESSONS["thonny-install"] = {
  title: "התקנת Thonny",
  summary: "התקנתם את Thonny, הרצתם בו שורת פייתון ראשונה על המחשב, ופתחתם את חלונות הקבצים וה-Shell.",
  steps: [
    { id: "what", title: "מה זה Thonny?", footnotes: [
        { term: "עורך (Editor)", html: "החלון שבו כותבים את הקוד, כמו מעבד תמלילים לתוכניות." },
        { term: "Shell", html: "החלון שבו מופיעות התוצאות של התוכנית. אפשר גם להקליד בו פקודה ולהריץ אותה מיד." }
      ], blocks: [
      { type: "text", html: "<b>Thonny</b> היא תוכנה שבה כותבים תוכניות בפייתון ומריצים אותן. היא חינמית, ויש לה גרסה ל-Windows ולמק. בחלון שלה יש <b>עורך</b><sup class=\"fn\">1</sup> ו-<b>Shell</b><sup class=\"fn\">2</sup>." },
      { type: "image", src: "images/thonny-window.svg", width: 640, alt: "איור של חלון Thonny: קבצים משמאל, עורך באמצע, Shell למטה",
        caption: "בהמשך נחבר אליה את כרטיס ה-ESP32: כותבים את הקוד במחשב, ו-Thonny שולחת אותו לכרטיס." },
      { type: "question", id: "what-q1", kind: "choice", question: "בשביל מה נשתמש ב-Thonny?",
        choices: ["כדי לחבר את הכרטיס לחשמל", "כדי לכתוב קוד ולהריץ אותו, במחשב ובכרטיס", "כדי לגלוש באינטרנט"], answer: "כדי לכתוב קוד ולהריץ אותו, במחשב ובכרטיס",
        explanation: "Thonny היא סביבת עבודה לפייתון: כותבים בה קוד ומריצים אותו." }
    ]},

    { id: "download", title: "הורדה", footnotes: [
        { term: "GitHub", html: "אתר שבו מתכנתים שומרים ומפרסמים קוד ותוכנות. המתכנתים של Thonny מפרסמים בו את הגרסאות שלה." }
      ], blocks: [
      { type: "text", html: "פתחו את דף ההורדות של Thonny באתר GitHub<sup class=\"fn\">1</sup>:<br><a href=\"https://github.com/thonny/thonny/releases/latest\" target=\"_blank\" rel=\"noopener\" dir=\"ltr\">github.com/thonny/thonny/releases/latest</a>" },
      { type: "image", src: "images/github-release.png", width: 640, alt: "דף הגרסה של Thonny באתר GitHub",
        caption: "בראש הדף כתוב מספר הגרסה. <b>גללו למטה</b> עד הכותרת Assets." }
    ]},

    { id: "file", title: "איזה קובץ להוריד?", footnotes: [
        { term: "ARM", html: "סוג של מעבד, נפוץ בטלפונים ובחלק מהמחשבים הניידים החדשים. ברוב המחשבים בבית הספר המעבד אחר (x64). אם אתם לא בטוחים, בחרו <code>x64.exe</code>." }
      ], blocks: [
      { type: "image", src: "images/assets.png", width: 640, alt: "רשימת הקבצים להורדה תחת Assets",
        caption: "הקבצים תחת Assets. מספר הגרסה אצלכם יכול להיות אחר." },
      { type: "text", html: "למחשב Windows רגיל: הקובץ שמסתיים ב-<code>x64.exe</code>.<br>למחשב Windows עם מעבד ARM<sup class=\"fn\">1</sup> (נדיר): הקובץ שמסתיים ב-<code>arm64.exe</code>.<br>למק: קובץ שמסתיים ב-<code>.pkg</code>." },
      { type: "question", id: "file-q1", kind: "choice", question: "איזה קובץ מורידים למחשב Windows רגיל?",
        choices: ["thonny-...-x64.exe", "thonny-...-x64.pkg", "Source code (zip)"], answer: "thonny-...-x64.exe",
        hint: "קבצים של Windows מסתיימים ב-exe.", explanation: "קובץ <code>.exe</code> הוא תוכנת התקנה של Windows. קובץ <code>.pkg</code> מיועד למק." }
    ]},

    { id: "install", title: "התקנה", blocks: [
      { type: "text", html: "פתחו את הקובץ שהורדתם. בכל חלון לחצו <b>Next</b>, ובסוף <b>Install</b>." },
      { type: "image", src: "images/setup.svg", width: 460, alt: "איור של חלון ההתקנה של Thonny, עם הכפתור Next מסומן" },
      { type: "tip", html: "אם כבר מותקנת אצלכם גרסה ישנה של Thonny (גרסה 4), הסירו אותה קודם, ורק אחר כך התקינו את החדשה." },
      { type: "text", html: "בסוף ההתקנה יופיע סמליל של Thonny בתפריט <b>התחל (Start)</b>. פתחו את התוכנה. אם מופיע חלון של בחירת שפה, אשרו אותו." }
    ]},

    { id: "hello", title: "שורה ראשונה", blocks: [
      { type: "text", html: "בעורך של Thonny כתבו את השורה הזו, או העתיקו אותה:" },
      { type: "code", code: `
print("שלום")` },
      { type: "image", src: "images/hello.svg", width: 600, alt: "איור: הכפתור הירוק ▶ מסומן, והתוצאה בחלון Shell",
        caption: "לחצו על הכפתור הירוק ▶ (או על F5). Thonny תבקש לשמור את הקובץ: תנו לו שם, למשל <code>hello.py</code>." },
      { type: "question", id: "hello-q1", kind: "choice", question: "מה הופיע בחלון Shell?",
        choices: ["print(\"שלום\")", "שלום", "שום דבר"], answer: "שלום",
        hint: "<code>print</code> מדפיסה את מה שכתוב בתוך הסוגריים.", explanation: "<code>print</code> מדפיסה את הטקסט שבתוך המירכאות, בלי המירכאות." }
    ]},

    { id: "views", title: "חלונות Files ו-Shell", blocks: [
      { type: "text", html: "בתפריט העליון לחצו על <b>View</b>, ובדקו שיש סימן ✓ ליד <b>Files</b> וליד <b>Shell</b>. אם אין, לחצו עליהם." },
      { type: "image", src: "images/view-menu.png", width: 420, alt: "תפריט View ב-Thonny, עם סימון ליד Files וליד Shell",
        caption: "חלון Files מציג את הקבצים. חלון Shell מציג את התוצאות של התוכנית." },
      { type: "question", id: "views-q1", kind: "choice", question: "באיזה חלון מופיע מה שהתוכנית מדפיסה?",
        choices: ["Files", "Shell", "View"], answer: "Shell",
        explanation: "התוצאות של <code>print</code> מופיעות בחלון Shell." }
    ]}
  ]
};
