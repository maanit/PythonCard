// ===== שיעור: גלאי WiFi: חם-קר =====
// הכרטיס שומע רשתות WiFi ומודד את עוצמת האות (RSSI). סורקים בקוד, מציגים את הרשתות על המסך, בוחרים רשת בלחצן,
// ובונים גלאי חם-קר: הזמזם מצפצף יותר ככל שמתקרבים לנתב. בסוף: מה מחליש את האות.
// הרכיבים: wifi.js (wifi-map, rssi-sort, wifi-sim).

(function () {
  LESSONS["wifi-scan"] = {
    title: "גלאי WiFi: חם-קר",
    summary: "סרקתם רשתות WiFi עם <code dir=ltr>wlan.scan()</code>, הצגתם אותן על המסך, בחרתם רשת בלחצן, ובניתם גלאי שמצפצף יותר ככל שמתקרבים לנתב. אתם יודעים ש-RSSI קרוב ל-0 הוא אות חזק, ושמרחק, קירות ומתכת מחלישים את האות.",
    steps: [

      { id: "hear", title: "הכרטיס שומע רשתות", footnotes: [
        { term: "נתב (Router)", html: "המכשיר שיוצר את רשת ה-WiFi. הוא משדר כל הזמן גלי רדיו, ודרכו מתחברים לאינטרנט." }
      ], blocks: [
        { type: "text", html: "נתב<sup class=\"fn\">1</sup> WiFi משדר כל הזמן גלי רדיו. לכרטיס יש אנטנה ורדיו, כמו לטלפון: הוא שומע את הנתבים שבסביבה, ומודד כמה חזק האות של כל אחד. גררו את הכרטיס בכיתה:" },
        { type: "widget", name: "wifi-map", gate: true, config: { tasks: [
          { k: "near", text: "גררו את הכרטיס קרוב לנתב, עד 4 פסים" },
          { k: "far", text: "גררו אותו לצד השני של הכיתה" }] } },
        { type: "question", id: "hear-q1", kind: "choice", question: "מה קורה לאות כשמתרחקים מהנתב?",
          choices: ["הוא מתחזק", "הוא נחלש", "הוא לא משתנה"], answer: "הוא נחלש",
          hint: "כמה פסים היו ליד הנתב, וכמה בצד השני?", explanation: "גלי הרדיו מתפזרים לכל הכיוונים, ולכן ככל שמתרחקים, מגיע לכרטיס פחות מהם." }
      ]},

      { id: "rssi", title: "עוצמת האות במספרים", footnotes: [
        { term: "RSSI", html: "ראשי תיבות של Received Signal Strength Indicator: מדד העוצמה של האות שנקלט. בטלפון רואים אותו כפסים, והכרטיס נותן אותו כמספר." }
      ], blocks: [
        { type: "text", html: "את עוצמת האות מודדים במספר שנקרא RSSI<sup class=\"fn\">1</sup>. המספרים שליליים: ליד הנתב בערך \\(-40\\), ורחוק ממנו \\(-80\\) ואפילו פחות. סדרו את הרשתות:" },
        { type: "widget", name: "rssi-sort", gate: true },
        { type: "question", id: "rssi-q1", kind: "choice", question: "איזה מהמספרים האלה הוא האות החזק ביותר?",
          choices: ["\\(-75\\)", "\\(-62\\)", "\\(-50\\)"], answer: "\\(-50\\)",
          hint: "איזה מספר הכי קרוב ל-0?", explanation: "\\(-50\\) הכי קרוב ל-0, ולכן האות שלו הכי חזק. \\(-75\\) הכי רחוק מ-0: הכי חלש." }
      ]},

      { id: "scan-code", title: "הסריקה בקוד", footnotes: [
        { term: "<code dir=ltr>network.WLAN(network.STA_IF)</code>", html: "הרדיו של ה-WiFi. STA_IF: תחנה (Station), כמו טלפון שמחפש רשתות. <code dir=ltr>wlan.active(True)</code> מדליקה את הרדיו." },
        { term: "<code dir=ltr>len</code>", html: "מחזירה כמה פריטים יש ברשימה." }
      ], blocks: [
        { type: "tip", html: "חברו את הכרטיס ל-Thonny. אם תוכנית רצה על הכרטיס, לחצו <b>STOP</b>. מופיעה ההודעה <code dir=ltr>Device is busy</code>? כנראה שעל הכרטיס עוד אין MicroPython: מתקינים אותו ביישום \"חיבור הכרטיס והתקנת חבילות\"." },
        { type: "text", html: "ב-Shell של Thonny כתבו את שלוש השורות שבחלון השחור<sup class=\"fn\">1</sup>, ואחר כך <code dir=ltr>wlan.scan()</code>. הסריקה לוקחת כשתי שניות. אפשר לנסות גם כאן:" },
        { type: "widget", name: "wifi-sim", gate: true, config: { prog: "shell-scan" } },
        { type: "question", id: "scan-code-q1", kind: "choice", question: "לכל רשת יש בסוגריים כמה פרטים. איזה מהם הוא עוצמת האות?",
          choices: ["הראשון: <code dir=ltr>b'Classroom'</code>", "השלישי: <code dir=ltr>6</code>", "הרביעי: <code dir=ltr>-48</code>"],
          answer: "הרביעי: <code dir=ltr>-48</code>",
          hint: "עוצמת האות היא מספר שלילי.", explanation: "הפרטים לפי הסדר: השם, הכתובת של הנתב, הערוץ (Channel), עוצמת האות, סוג האבטחה, והאם הרשת מוסתרת. ההתחלה תמיד מ-0, ולכן עוצמת האות היא <code dir=ltr>net[3]</code>." }
      ]},

      { id: "list", title: "הרשתות על המסך", footnotes: [
        { term: "<code dir=ltr>for net in nets[:6]</code>", html: "עוברת על הרשימה, ובכל סיבוב <code dir=ltr>net</code> היא רשת אחת. <code dir=ltr>[:6]</code>: רק 6 הרשתות הראשונות, כי יותר לא נכנס במסך." },
        { term: "<code dir=ltr>decode()</code>", html: "השם שמור כבתים (bytes), ולכן הוא מופיע עם <code dir=ltr>b</code>. <code dir=ltr>decode()</code> הופכת אותו לטקסט." }
      ], blocks: [
        { type: "text", html: "התוכנית סורקת, ואז כותבת כל רשת בשורה משלה<sup class=\"fn\">1</sup>: עוצמת האות, ואחריה השם<sup class=\"fn\">2</sup>. העתיקו אותה ל-Thonny והריצו." },
        { type: "widget", name: "wifi-sim", gate: true, config: { prog: "list" } },
        { type: "question", id: "list-q1", kind: "choice", question: "מה עושה <code dir=ltr>y = y + 10</code>?",
          choices: ["מורידה את השורה הבאה 10 נקודות למטה", "מוסיפה 10 רשתות", "מחכה 10 שניות"], answer: "מורידה את השורה הבאה 10 נקודות למטה",
          hint: "איפה מופיע <code dir=ltr>y</code> בשורה של <code dir=ltr>oled.text</code>?", explanation: "<code dir=ltr>y</code> הוא הגובה של השורה. בכל סיבוב הוא גדל ב-10, ולכן כל רשת נכתבת מתחת לקודמת." }
      ]},

      { id: "choose", title: "בוחרים רשת בלחצן", footnotes: [
        { term: "<code dir=ltr>%</code>", html: "השארית בחילוק. <code dir=ltr>(i + 1) % len(nets)</code>: אחרי הרשת האחרונה חוזרים לרשת הראשונה (0)." },
        { term: "<code dir=ltr>fill_rect</code>", html: "מציירת מלבן מלא: מאיפה (שמאל, למעלה), רוחב וגובה. הרוחב כאן הוא <code dir=ltr>(rssi + 100) * 2</code>: ככל שהאות חזק יותר, הפס ארוך יותר." }
      ], blocks: [
        { type: "text", html: "כל לחיצה על הלחצן עוברת לרשת הבאה<sup class=\"fn\">1</sup>. על המסך: השם, עוצמת האות, ופס<sup class=\"fn\">2</sup>." },
        { type: "widget", name: "wifi-sim", gate: true, config: { prog: "choose", fold: true } },
        { type: "question", id: "choose-q1", kind: "choice", question: "לאיזו רשת יהיה פס ארוך יותר?",
          choices: ["רשת עם \\(-80\\)", "רשת עם \\(-50\\)", "לשתיהן פס באותו אורך"], answer: "רשת עם \\(-50\\)",
          hint: "חשבו את <code dir=ltr>(rssi + 100) * 2</code> לשתיהן.", explanation: "ל-\\(-50\\): \\((-50 + 100) \\times 2 = 100\\) נקודות. ל-\\(-80\\): \\((-80 + 100) \\times 2 = 40\\) נקודות." }
      ]},

      { id: "hot-cold", title: "חם-קר", footnotes: [
        { term: "<code dir=ltr>//</code>", html: "חילוק בלי שארית. <code dir=ltr>(rssi + 90) // 10</code>: ליד הנתב (\\(-40\\)) יוצא 5 צפצופים, ורחוק (\\(-85\\)) יוצא 0." },
        { term: "<code dir=ltr>for b in range(beeps)</code>", html: "חוזרת על השורות שמתחתיה <code dir=ltr>beeps</code> פעמים." }
      ], blocks: [
        { type: "text", html: "התוכנית סורקת שוב ושוב, ומחפשת רשת אחת לפי השם. ככל שהאות חזק יותר, מספר הצפצופים<sup class=\"fn\">1</sup> גדל, והזמזם מצפצף אותם בלולאה<sup class=\"fn\">2</sup>. ב-Thonny כתבו ב-<code dir=ltr>NAME</code> את השם של רשת שמצאתם, והסתובבו לאט בכיתה: כל סריקה לוקחת כשתי שניות." },
        { type: "widget", name: "wifi-sim", gate: true, config: { prog: "hotcold", fold: true } },
        { type: "question", id: "hot-cold-q1", kind: "choice", question: "על המסך מופיע \\(-100\\), ואין צפצופים. מה כנראה קרה?",
          choices: ["הכרטיס צמוד לנתב", "הרשת לא נמצאה בסריקה, למשל כי יש טעות בשם", "הזמזם התקלקל"], answer: "הרשת לא נמצאה בסריקה, למשל כי יש טעות בשם",
          hint: "מה הערך של <code dir=ltr>rssi</code> לפני הסריקה?", explanation: "בתחילת כל סיבוב <code dir=ltr>rssi = -100</code>. הוא משתנה רק אם נמצאה רשת עם השם שב-<code dir=ltr>NAME</code>, בדיוק, כולל אותיות גדולות וקטנות." }
      ]},

      { id: "walls", title: "מה מחליש את האות?", blocks: [
        { type: "text", html: "לא רק המרחק משנה. גררו את הכרטיס אל מאחורי הקיר, ואחר כך אל מאחורי ארון המתכת:" },
        { type: "widget", name: "wifi-map", gate: true, config: { walls: true, start: { x: 200, y: 200 }, tasks: [
          { k: "wall", text: "גררו את הכרטיס כך שהקיר יהיה בינו לבין הנתב" },
          { k: "cab", text: "עכשיו כך שארון המתכת יהיה ביניהם" }] } },
        { type: "question", id: "walls-q1", kind: "choice", question: "הגלאי מצפצף פחות, אבל לא התרחקתם מהנתב. מה יכולה להיות הסיבה?",
          choices: ["יש ביניכם קיר או ארון מתכת", "הכרטיס התחמם", "הלחצן לחוץ"], answer: "יש ביניכם קיר או ארון מתכת",
          hint: "מה ראיתם במפה?", explanation: "קירות מחלישים את גלי הרדיו, ומתכת חוסמת אותם כמעט לגמרי. גם אנשים שעומדים בדרך מחלישים קצת את האות. לכן במשחק חם-קר כדאי לזוז לאט, ולשים לב גם למה שבין הכרטיס לנתב." }
      ]}
    ]
  };
})();
