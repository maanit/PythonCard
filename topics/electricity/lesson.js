// ===== שיעור: חשמל: מה צריך לדעת =====
// המושגים הבסיסיים: מעגל סגור, מתח, זרם, התנגדות, חוק אוהם והספק. אחר כך קצר והנזק שהוא עושה,
// החשמל בכרטיס (לחצן וזמזם), ובסוף המעגל בבית, שבנוי כמו מעגל הסוללה.
// בכל עמוד רכיב אחד, עם המשימות והשאלה בתוכו, כדי שלא יהיה צריך לגלול.
// אפשר לעבור לעמוד הבא גם בלי להשלים את המשימות (לרכיבים אין gate).
// הרכיבים נמצאים ב-electricity.js. הזרם תמיד באמפר (A), עם מספרים קטנים.

LESSONS["electricity"] = {
  title: "חשמל: מה צריך לדעת",
  summary: "אתם יודעים מה זה מעגל סגור, מתח, זרם, התנגדות והספק, ואיך הם קשורים. אתם יודעים מה זה קצר ואיזה נזק הוא עושה, ושהמעגל בבית בנוי כמו מעגל עם סוללה.",
  steps: [
    { id: "circuit", title: "מעגל חשמלי", footnotes: [
      { term: "מתג (Switch)", html: "רכיב שסוגר ופותח את המעגל, כמו מתג האור שבקיר." }
    ], blocks: [
      { type: "text", html: "במעגל יש <b>סוללה</b>, <b>נורה</b>, <b>מתג</b><sup class=\"fn\">1</sup> וחוטים." },
      { type: "widget", name: "ex-switch" }
    ]},

    { id: "closed", title: "סגור או פתוח?", blocks: [
      { type: "text", html: "באילו מעגלים הנורה תידלק? נחשו, ואחר כך בדקו." },
      { type: "widget", name: "ex-predict" }
    ]},

    { id: "voltage", title: "מתח (V)", blocks: [
      { type: "text", html: "חשמל דומה למים בצינור. <b>מתח</b> הוא כמו גובה המים במיכל: ככל שהוא גבוה יותר, הדחיפה חזקה יותר." },
      { type: "widget", name: "ex-voltage" },
      { type: "tip", warn: true, html: "בשקע שבקיר יש 230 וולט. לא מחברים אליו שום דבר מהערכה." }
    ]},

    { id: "current", title: "זרם (A)", footnotes: [
      { term: "אלקטרונים", html: "חלקיקים זעירים שנמצאים בכל חומר. כשהם זזים לאורך חוט, עובר בו זרם חשמלי." }
    ], blocks: [
      { type: "text", html: "המונים סופרים כמה אלקטרונים<sup class=\"fn\">1</sup> עוברים בכל שנייה." },
      { type: "widget", name: "ex-current" }
    ]},

    { id: "resistance", title: "התנגדות (Ω)", blocks: [
      { type: "text", html: "<b>נגד</b> מקשה על החשמל לעבור. ההתנגדות נמדדת ב<b>אוהם (Ω)</b>." },
      { type: "widget", name: "ex-resist" }
    ]},

    { id: "ohm", title: "חוק אוהם", blocks: [
      { type: "text", html: "יותר מתח: יותר זרם. יותר התנגדות: פחות זרם." },
      { type: "widget", name: "ex-ohm" }
    ]},

    { id: "power", title: "הספק (W)", blocks: [
      { type: "text", html: "הספק = מתח × זרם." },
      { type: "widget", name: "ex-power" }
    ]},

    { id: "short", title: "קצר חשמלי", blocks: [
      { type: "text", html: "מה קורה כשחוט מחבר את שני הצדדים של הנורה?" },
      { type: "widget", name: "ex-short" },
      { type: "tip", warn: true, html: "לא מחברים חוט ישירות בין שני הצדדים של סוללה." }
    ]},

    { id: "board", title: "החשמל בכרטיס", footnotes: [
      { term: "G4, G23 ו-GND", html: "שמות של רגליים בכרטיס ה-ESP32. GND (אדמה, Ground) היא הרגל שאליה החשמל חוזר, כמו המינוס של סוללה." },
      { term: "זמזם (Buzzer)", html: "רכיב שמשמיע צפצוף כשעובר בו חשמל." }
    ], blocks: [
      { type: "text", html: "על הכרטיס מחוברים <b>לחצן</b> (בין G4 ל-GND<sup class=\"fn\">1</sup>) ו<b>זמזם</b><sup class=\"fn\">2</sup> (בין G23 ל-GND)." },
      { type: "widget", name: "ex-board" }
    ]},

    { id: "board-short", title: "קצר בכרטיס", footnotes: [
      { term: "לוח חיבורים (Breadboard)", html: "לוח עם חורים, שמחברים בו רכיבים וחוטים בלי הלחמה. נכיר אותו בשיעור \"הרכבת הכרטיס\"." },
      { term: "3V3", html: "רגל בכרטיס שנותנת 3.3 וולט, כמו הפלוס של סוללה." }
    ], blocks: [
      { type: "text", html: "על לוח החיבורים<sup class=\"fn\">1</sup> קל לטעות בחור אחד. מה קורה אם חוט מחבר בטעות את 3V3<sup class=\"fn\">2</sup> ל-GND?" },
      { type: "widget", name: "ex-bshort" },
      { type: "tip", warn: true, html: "לפני שמחברים את הכרטיס: בודקים שאין חוט בין 3V3 ל-GND." }
    ]},

    { id: "home", title: "החשמל בבית", blocks: [
      { type: "text", html: "גם בבית יש מעגלים, בדיוק כמו עם סוללה." },
      { type: "widget", name: "ex-home" },
      { type: "tip", warn: true, html: "בקיר יש 230 וולט. לא פותחים שקע, מתג או מכשיר מחובר." }
    ]},

    { id: "breaker", title: "מפסק וקצר בבית", footnotes: [
      { term: "לוח החשמל", html: "הארון בבית שאליו מגיע החשמל מבחוץ. משם הוא מתחלק לחדרים." },
      { term: "מפסק (Circuit breaker)", html: "מתג אוטומטי: כשעובר בחוט זרם גדול מדי, הוא קופץ ומנתק את החשמל." }
    ], blocks: [
      { type: "text", html: "בלוח החשמל<sup class=\"fn\">1</sup> יש <b>מפסק</b><sup class=\"fn\">2</sup>, שמגן על החוטים בקיר." },
      { type: "widget", name: "ex-breaker" },
      { type: "tip", warn: true, html: "מפסק שקופץ, או כבל פגום: קוראים למבוגר." }
    ]},

    { id: "summary", title: "סיכום: מושגים ויחידות", blocks: [
      { type: "widget", name: "ex-match" }
    ]}
  ]
};
