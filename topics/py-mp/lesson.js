// ===== שיעור: פייתון מול MicroPython =====
// השפה זהה, הספריות שונות. משווים פלט, קלט וזמן, ומתרגמים תוכנית מהמחשב לכרטיס. הרכיבים: twin.js.
// איפה רץ הקוד ואיך מחליפים מפרש ב-Thonny: ../thonny-modes/. בלי נורות.

(function () {
  const C = s => `<code dir="ltr">${s}</code>`;
  LESSONS["py-mp"] = {
    title: "פייתון מול MicroPython",
    summary: "אתם יודעים מה זהה בפייתון של המחשב ושל הכרטיס, מה שונה, ואיך מתרגמים תוכנית מאחד לשני.",
    steps: [
      { id: "same", title: "אותה שפה", blocks: [
        { type: "text", html: "MicroPython הוא פייתון לכרטיסים קטנים. האם תוכנית שכתבתם במחשב תעבוד גם בכרטיס? בדקו:" },
        { type: "widget", name: "twin", gate: true, config: { tasks: [
          { text: "הריצו במחשב", k: "pc" }, { text: "הריצו את אותה תוכנית בכרטיס", k: "mp" }, { text: "בחרו תוכנית אחרת, והריצו בשניהם", k: "other" }] } },
        { type: "question", into: ".tw-q", id: "same-q1", kind: "choice", question: `מריצים במחשב ${C("from machine import Pin")}. מה יקרה?`,
          choices: ["הרגליים של המחשב יידלקו", "תופיע שגיאה: אין ספרייה כזו", "זה יעבוד כמו בכרטיס"], answer: "תופיע שגיאה: אין ספרייה כזו",
          explanation: `השפה זהה, אבל הספריות לא. ${C("machine")} שולטת ברגליים של הכרטיס, ולכן היא קיימת רק ב-MicroPython.` }
      ]},

      { id: "where", title: "איפה זה ירוץ?", footnotes: [
          { term: "ספרייה (Library)", html: "קובץ עם פקודות מוכנות. משתמשים בו בעזרת <code dir=\"ltr\">import</code>." }
        ], blocks: [
        { type: "text", html: "פקודות של השפה עובדות בשני המקומות. ספרייה<sup class=\"fn\">1</sup> יכולה להיות רק באחד מהם. מיינו:" },
        { type: "widget", name: "sort", gate: true, config: { cats: ["מחשב", "כרטיס"], hint: "האם זה צריך חלון או רמקול של מחשב, או רגליים של כרטיס?", items: [
          { name: "print", icon: "💬", ans: ["מחשב", "כרטיס"], why: "בשניהם הטקסט מופיע ב-Shell." },
          { name: "turtle", icon: "🐢", ans: ["מחשב"], why: "היא פותחת חלון ציור, ובכרטיס אין חלונות." },
          { name: "machine", icon: "🔌", ans: ["כרטיס"], why: "היא שולטת ברגליים." },
          { name: "sleep", icon: "⏳", ans: ["מחשב", "כרטיס"], why: "ההמתנה בשניות זהה בשניהם." },
          { name: "winsound", icon: "🔊", ans: ["מחשב"], why: "היא משתמשת ברמקול, וקיימת רק ב-Windows." },
          { name: "sleep_ms", icon: "⏱️", ans: ["כרטיס"], why: "תוספת של MicroPython, להמתנה באלפיות שנייה." },
          { name: "randint", icon: "🎲", ans: ["מחשב", "כרטיס"], why: "מספר אקראי, מהספרייה random. היא קיימת בשניהם." }
        ]}},
        { type: "question", into: ".sorter", id: "where-q1", kind: "choice", question: `חבר כתב משחק עם ${C("turtle")}. איך מעבירים אותו לכרטיס?`,
          choices: ["מציירים מחדש, עם פקודות של המסך הקטן", `מעלים את הקובץ, ו-${C("turtle")} תעבוד`, "אי אפשר לכתוב משחקים בכרטיס"], answer: "מציירים מחדש, עם פקודות של המסך הקטן",
          explanation: "הלולאות והתנאים יכולים להישאר. מתחלפות פקודות הציור, וגם הקלט: לחצן במקום מקלדת." }
      ]},

      { id: "output", title: "פלט: מסך וצליל", footnotes: [
          { term: "oled", html: "כך קוראים בקוד למסך הקטן. לפני כן מכינים אותו בכמה שורות, שנכיר ביישום על ספריות." },
          { term: "PWM", html: "Pulse Width Modulation: הדלקה וכיבוי מהירים מאוד של רגל. כך הכרטיס מרטיט את הזמזם." }
        ], blocks: [
        { type: "text", html: "אותה מטרה, קוד אחר. במסך הקטן משתמשים ב-oled<sup class=\"fn\">1</sup>, ובזמזם ב-PWM<sup class=\"fn\">2</sup>:" },
        { type: "widget", name: "pair", gate: true, config: { id: "output" } },
        { type: "question", into: ".tw-q", id: "output-q1", kind: "choice", question: `כתבתם ${C('print("Hi")')} בתוכנית של הכרטיס. איפה תופיע המילה?`,
          choices: ["על המסך הקטן", "בשום מקום", "ב-Shell של Thonny"], answer: "ב-Shell של Thonny",
          explanation: `הכרטיס שולח את הטקסט למחשב. כדי לכתוב על המסך הקטן צריך ${C("oled.text")} ו-${C("oled.show")}.` }
      ]},

      { id: "input", title: "קלט: מקלדת ולחצן", blocks: [
        { type: "text", html: `${C("input")} עוצרת ומחכה. ${C("button.value()")} בודקת רגע אחד: 1 כשלא לוחצים, 0 כשלוחצים. הריצו את שתיהן:` },
        { type: "widget", name: "pair", gate: true, config: { id: "input" } },
        { type: "question", into: ".tw-q", id: "input-q1", kind: "choice", question: `מוחקים את ${C("while True")}. מה יקרה כשנלחץ על הלחצן אחרי כמה שניות?`,
          choices: ["התוכנית תגיב כרגיל", "התוכנית לא תגיב", "הכרטיס יתקלקל"], answer: "התוכנית לא תגיב",
          explanation: "בלי הלולאה הכרטיס בודק את הלחצן פעם אחת, מיד בהתחלה, והתוכנית נגמרת. הלולאה בודקת שוב ושוב." }
      ]},

      { id: "time", title: "זמן", footnotes: [
          { term: "אלפית שנייה (Millisecond, ms)", html: "1,000 אלפיות שנייה הן שנייה אחת." }
        ], blocks: [
        { type: "text", html: "בכרטיס נוח לעבוד באלפיות שנייה<sup class=\"fn\">1</sup>, כי דברים קורים מהר. השוו:" },
        { type: "widget", name: "pair", gate: true, config: { id: "time" } },
        { type: "question", into: ".tw-q", id: "time-q1", kind: "choice", question: `כמה זמן מחכה ${C("time.sleep_ms(1500)")}?`,
          choices: ["שנייה וחצי", "15 שניות", "1,500 שניות"], answer: "שנייה וחצי",
          explanation: `1,500 אלפיות הן 1.5 שניות. אפשר לכתוב גם ${C("time.sleep(1.5)")}.` }
      ]},

      { id: "translate", title: "מתרגמים תוכנית", blocks: [
        { type: "text", html: "התוכנית מחכה, מצפצפת וכותבת הודעה. תרגמו אותה לכרטיס, שורה אחרי שורה:" },
        { type: "widget", name: "trans", gate: true },
        { type: "question", into: ".tw-q", id: "translate-q1", kind: "choice", question: `שכחתם את ${C("buzzer.deinit()")}. מה יקרה?`,
          choices: ["לא יהיה צליל", "הצליל לא ייפסק אחרי 200 אלפיות שנייה", "הצליל יהיה גבוה יותר"], answer: "הצליל לא ייפסק אחרי 200 אלפיות שנייה",
          explanation: `${C("winsound.Beep")} משתיקה לבד. בכרטיס אתם מדליקים את הזמזם, ואתם מכבים אותו.` }
      ]},

      { id: "table", title: "הטבלה המלאה", blocks: [
        { type: "widget", name: "cheat", gate: true }
      ]}
    ]
  };
})();
