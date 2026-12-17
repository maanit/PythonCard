// ===== שיעור: איך הכרטיס יודע מה מחובר אליו? =====
// המסך מחובר בשני חוטים (SDA, SCL), ולכל רכיב על החוטים יש כתובת. סריקה (i2c.scan) מגלה מי עונה.
// הזמזם מצפצף כשהמסך נמצא, רגליים הפוכות בקוד — לא נמצא כלום, כותבים על המסך, ולבסוף: ללחצן אין כתובת.
// הרכיבים: scan.js (bus, scan-sim).

(function () {
  LESSONS["i2c-scan"] = {
    title: "איך הכרטיס יודע מה מחובר אליו?",
    summary: "גיליתם שלכל רכיב על החוטים SDA ו-SCL יש כתובת, ושסריקה (<code dir=ltr>i2c.scan()</code>) מוצאת את הרכיבים שעונים, אבל רק ברגליים שכתובות בקוד. כתבתם על המסך, וראיתם שללחצן אין כתובת: תוכנית לא יכולה לדעת אם הוא מחובר.",
    steps: [

      { id: "addr", title: "לכל רכיב יש כתובת", footnotes: [
        { term: "I2C", html: "ראשי תיבות של Inter-Integrated Circuit: חיבור בין שבבים. קוראים לו \"איי-טו-סי\". מחברים בו רכיבים בשני חוטים בלבד." }
      ], blocks: [
        { type: "text", html: "המסך מחובר לכרטיס בחיבור I2C<sup class=\"fn\">1</sup>, בשני חוטים: SDA ו-SCL. לאותם שני חוטים אפשר לחבר כמה רכיבים, ולכל אחד יש <b>כתובת (Address)</b>: מספר שרק הוא עונה לו." },
        { type: "widget", name: "bus", gate: true, config: { mode: "tour" } },
        { type: "question", id: "addr-q1", kind: "choice", question: "כל הרכיבים שומעים כל הודעה. איך רכיב יודע שההודעה בשבילו?",
          choices: ["לכל רכיב יש חוט משלו", "בתחילת ההודעה יש כתובת, ורק הרכיב עם הכתובת הזו עונה", "כל הרכיבים עונים לכל הודעה"],
          answer: "בתחילת ההודעה יש כתובת, ורק הרכיב עם הכתובת הזו עונה",
          hint: "מה קרה כששלחתם הודעה ל-118?", explanation: "כולם מחוברים לאותם שני חוטים. כל רכיב בודק את הכתובת שבתחילת ההודעה, ועונה רק אם היא שלו." }
      ]},

      { id: "scan", title: "סריקה: מי עונה?", blocks: [
        { type: "text", html: "תוכנית לא יודעת מראש אילו רכיבים מחוברים. כדי לגלות, היא קוראת לכל כתובת, אחת אחרי השנייה, ורושמת מי ענה. זו <b>סריקה (Scan)</b>." },
        { type: "widget", name: "bus", gate: true, config: { mode: "scan" } },
        { type: "question", id: "scan-q1", kind: "choice", question: "איך הסריקה מגלה שרכיב מחובר?",
          choices: ["היא רואה את החוטים שמחוברים לכרטיס", "היא מודדת כמה חשמל עובר ברגל", "הרכיב עונה כשקוראים לכתובת שלו"],
          answer: "הרכיב עונה כשקוראים לכתובת שלו",
          hint: "מה קרה בכתובת 60?", explanation: "התוכנית לא רואה חוטים. היא רק שולחת קריאות ומחכה לתשובות. רכיב שלא ענה, מבחינתה לא קיים." }
      ]},

      { id: "code", title: "הסריקה בקוד", footnotes: [
        { term: "<code dir=ltr>SoftI2C</code>", html: "הכלי של MicroPython לחיבור I2C. <code dir=ltr>sda=Pin(21)</code>: חוט הנתונים ברגל 21. <code dir=ltr>scl=Pin(22)</code>: השעון ברגל 22." },
        { term: "<code dir=ltr>0x3c</code>", html: "אותו מספר, 60, כתוב בבסיס 16 (הקסדצימלי, Hexadecimal). כך כתובות מופיעות בהרבה הוראות של רכיבים." }
      ], blocks: [
        { type: "tip", html: "חברו את הכרטיס ל-Thonny. אם תוכנית רצה על הכרטיס, לחצו <b>STOP</b>. מופיעה ההודעה <code dir=ltr>Device is busy</code>? כנראה שעל הכרטיס עוד אין MicroPython: מתקינים אותו ביישום \"חיבור הכרטיס והתקנת חבילות\"." },
        { type: "text", html: "ב-Shell של Thonny כתבו את שתי השורות שבחלון השחור. השנייה אומרת באילו רגליים נמצאים SDA ו-SCL<sup class=\"fn\">1</sup>. אחר כך כתבו <code dir=ltr>i2c.scan()</code>, ואחריה <code dir=ltr>hex(60)</code><sup class=\"fn\">2</sup>. אפשר לנסות גם כאן:" },
        { type: "widget", name: "scan-sim", gate: true, config: { prog: "shell-scan" } },
        { type: "question", id: "code-q1", kind: "choice", question: "מה מחזירה <code dir=ltr>i2c.scan()</code>?",
          choices: ["רשימה של הכתובות שענו", "את מספר הרכיבים שמחוברים", "את מספרי הרגליים של המסך"], answer: "רשימה של הכתובות שענו",
          hint: "מה הופיע בתוך הסוגריים המרובעים?", explanation: "<code dir=ltr>[60]</code> היא רשימה עם כתובת אחת: המסך. אם היו מחוברים שלושה רכיבים, היו ברשימה שלוש כתובות." }
      ]},

      { id: "beep", title: "צפצוף כשהמסך נמצא", footnotes: [
        { term: "<code dir=ltr>60 in found</code>", html: "בודקת אם 60 נמצא ברשימה <code dir=ltr>found</code>. התשובה: כן (True) או לא (False)." },
        { term: "<code dir=ltr>PWM</code>", html: "מדליקה ומכבה את הרגל מהר מאוד, וכך הזמזם רוטט ומשמיע צליל. <code dir=ltr>freq(1000)</code>: אלף פעמים בשנייה. <code dir=ltr>duty_u16(32768)</code>: הרגל דולקת חצי מהזמן, והזמזם מצפצף. <code dir=ltr>duty_u16(0)</code>: שקט." }
      ], blocks: [
        { type: "text", html: "התוכנית הזו סורקת, ואם הכתובת 60 ברשימה<sup class=\"fn\">1</sup>, הזמזם מצפצף<sup class=\"fn\">2</sup>. העתיקו אותה לחלון העריכה של Thonny, והריצו ב-▶." },
        { type: "widget", name: "scan-sim", gate: true, config: { prog: "beep" } },
        { type: "question", id: "beep-q1", kind: "choice", question: "אילו שורות רצות רק אם המסך נמצא?",
          choices: ["כל השורות בתוכנית", "רק <code dir=ltr>print(found)</code>", "ארבע השורות שמוזזות פנימה, מתחת ל-<code dir=ltr>if</code>"],
          answer: "ארבע השורות שמוזזות פנימה, מתחת ל-<code dir=ltr>if</code>",
          hint: "אילו שורות שייכות ל-<code dir=ltr>if</code>?", explanation: "השורות שמוזזות פנימה מתחת ל-<code dir=ltr>if</code> רצות רק כשהתנאי נכון. <code dir=ltr>print(found)</code> רצה תמיד, גם כשהרשימה ריקה." }
      ]},

      { id: "swap", title: "רגליים הפוכות", blocks: [
        { type: "text", html: "בשורה של <code dir=ltr>SoftI2C</code> בתוכנית, החליפו בין 21 ל-22. החוטים נשארים במקום." },
        { type: "question", id: "swap-q1", kind: "choice", open: true, question: "נחשו: מה יודפס?",
          choices: ["<code dir=ltr>[60]</code>", "<code dir=ltr>[]</code>", "<code dir=ltr>[22]</code>"],
          responses: { "<code dir=ltr>[60]</code>": "בדקו בהדמיה ובכרטיס.", "<code dir=ltr>[]</code>": "בדקו בהדמיה ובכרטיס.", "<code dir=ltr>[22]</code>": "בדקו בהדמיה ובכרטיס." } },
        { type: "widget", name: "scan-sim", gate: true, config: { prog: "beep", swap: true, tasks: [
          { id: "swap", text: "לחצו על ⇄ כדי להחליף בין 21 ל-22" }, { id: "run-swapped", text: "הריצו, וחכו לסוף ההרצה" }] } },
        { type: "question", id: "swap-q2", kind: "choice", question: "למה הרשימה ריקה?",
          choices: ["המסך התקלקל", "התוכנית מחפשת את המסך רק ברגליים שכתובות בקוד", "הזמזם הפריע למסך"],
          answer: "התוכנית מחפשת את המסך רק ברגליים שכתובות בקוד",
          hint: "מה השתנה: החוטים או הקוד?", explanation: "התוכנית לא רואה את החוטים. היא שולחת את ההודעות ברגליים שכתבתם לה, ושם החוטים לא מתאימים. תוכנית יכולה לחפש את המסך: לסרוק בכמה זוגות של רגליים, עד שמישהו עונה. בסוף החזירו את 21 ו-22 למקום." }
      ]},

      { id: "hello", title: "כותבים על המסך", footnotes: [
        { term: "<code dir=ltr>SSD1306_I2C</code>", html: "מהחבילה <code dir=ltr>ssd1306</code>, שהתקנתם ביישום \"חיבור הכרטיס והתקנת חבילות\". <code dir=ltr>128, 64</code>: גודל המסך בנקודות. <code dir=ltr>found[0]</code>: הכתובת הראשונה ברשימה, 60." },
        { term: "<code dir=ltr>oled.text</code>", html: "כותבת טקסט, ואחריו שני מספרים: כמה נקודות מהשמאל, וכמה מלמעלה. <code dir=ltr>oled.show()</code> שולחת את כל מה שנכתב אל המסך." }
      ], blocks: [
        { type: "text", html: "עכשיו אנחנו יודעים איפה המסך ומה הכתובת שלו, ואפשר לכתוב עליו<sup class=\"fn\">1</sup> בעזרת <code dir=ltr>oled.text</code><sup class=\"fn\">2</sup>. המסך כותב רק אותיות באנגלית, מספרים וסימנים." },
        { type: "widget", name: "scan-sim", gate: true, config: { prog: "hello" } },
        { type: "question", id: "hello-q1", kind: "choice", question: "מה יקרה אם נמחק את השורה <code dir=ltr>oled.show()</code>?",
          choices: ["המסך יישאר ריק", "הטקסט יופיע כרגיל", "יופיע רק <code dir=ltr>Found!</code>"], answer: "המסך יישאר ריק",
          hint: "מה עושה <code dir=ltr>oled.show()</code>?", explanation: "<code dir=ltr>oled.text</code> רק מכינה את הציור בזיכרון של הכרטיס. <code dir=ltr>oled.show()</code> שולחת אותו למסך, בכתובת 60. בלעדיה שום דבר לא נשלח." }
      ]},

      { id: "button", title: "ולחצן?", blocks: [
        { type: "text", html: "ללחצן אין כתובת, והוא לא יכול לענות לסריקה. התוכנית יכולה רק לבדוק את המתח ברגל 4: 1 או 0. התוכנית הזו מציגה את הערך על המסך." },
        { type: "widget", name: "scan-sim", gate: true, config: { prog: "button" } },
        { type: "question", id: "button-q1", kind: "choice", question: "החוט הכחול נפל. האם התוכנית יכולה לדעת את זה?",
          choices: ["כן: היא תציג שגיאה", "כן: היא תציג 0", "לא: היא רואה 1, כמו לחצן שלא לוחצים עליו"],
          answer: "לא: היא רואה 1, כמו לחצן שלא לוחצים עליו",
          hint: "מה הופיע על המסך כשהחוט היה מנותק?", explanation: "<code dir=ltr>PULL_UP</code> נותן לרגל 4 מתח, כל עוד שום דבר לא מחבר אותה לאדמה. לחצן שלא לוחצים עליו וחוט שנפל נראים לתוכנית אותו דבר: 1. מסך אפשר למצוא בסריקה. לחצן לא." }
      ]}
    ]
  };
})();
