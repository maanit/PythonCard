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
    { id: "circuit", title: "מעגל חשמלי", blocks: [
      { type: "text", html: "במעגל יש <b>סוללה</b>, <b>נורה</b>, <b>מתג</b> וחוטים." },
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

    { id: "current", title: "זרם (A)", blocks: [
      { type: "text", html: "המונים סופרים כמה אלקטרונים עוברים בכל שנייה." },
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

    { id: "board", title: "החשמל בכרטיס", blocks: [
      { type: "text", html: "על הכרטיס מחוברים <b>לחצן</b> (בין G4 ל-GND) ו<b>זמזם</b> (בין G23 ל-GND)." },
      { type: "widget", name: "ex-board" }
    ]},

    { id: "board-short", title: "קצר בכרטיס", blocks: [
      { type: "text", html: "על לוח החיבורים קל לטעות בחור אחד. מה קורה אם חוט מחבר בטעות את 3V3 ל-GND?" },
      { type: "widget", name: "ex-bshort" },
      { type: "tip", warn: true, html: "לפני שמחברים את הכרטיס: בודקים שאין חוט בין 3V3 ל-GND." }
    ]},

    { id: "home", title: "החשמל בבית", blocks: [
      { type: "text", html: "גם בבית יש מעגלים, בדיוק כמו עם סוללה." },
      { type: "widget", name: "ex-home" },
      { type: "tip", warn: true, html: "בקיר יש 230 וולט. לא פותחים שקע, מתג או מכשיר מחובר." }
    ]},

    { id: "breaker", title: "מפסק וקצר בבית", blocks: [
      { type: "text", html: "בלוח החשמל יש <b>מפסק</b>, שמגן על החוטים בקיר." },
      { type: "widget", name: "ex-breaker" },
      { type: "tip", warn: true, html: "מפסק שקופץ, או כבל פגום: קוראים למבוגר." }
    ]},

    { id: "summary", title: "סיכום: מושגים ויחידות", blocks: [
      { type: "widget", name: "ex-match" }
    ]}
  ]
};
