// ===== שיעור: חשמל: מה צריך לדעת =====
// המושגים הבסיסיים: מעגל סגור, מתח, זרם, התנגדות, חוק אוהם, הספק, קצר, טור ומקביל, LED ונגד,
// והחשמל ברגליים של ה-ESP32. בכל עמוד רכיב אחד, עם המשימות והשאלה בתוכו, כדי שלא יהיה צריך לגלול.
// הרכיבים נמצאים ב-electricity.js.

LESSONS["electricity"] = {
  title: "חשמל: מה צריך לדעת",
  summary: "אתם יודעים מה זה מעגל סגור, מתח, זרם, התנגדות והספק, ואיך הם קשורים. אתם יודעים למה צריך נגד עם LED, מה זה קצר, ומה ההבדל בין טור למקביל.",
  steps: [
    { id: "circuit", title: "מעגל חשמלי", blocks: [
      { type: "text", html: "במעגל יש <b>סוללה</b>, <b>נורה</b> ו<b>מתג</b>, ו<b>חוטים</b> שמחברים ביניהם." },
      { type: "widget", name: "ex-switch", gate: true }
    ]},

    { id: "closed", title: "סגור או פתוח?", blocks: [
      { type: "text", html: "באילו מעגלים הנורה תידלק? נחשו, ואחר כך בדקו." },
      { type: "widget", name: "ex-predict", gate: true }
    ]},

    { id: "voltage", title: "מתח (וולט)", blocks: [
      { type: "text", html: "אפשר לחשוב על חשמל כמו על מים בצינור. <b>מתח</b> הוא כמו גובה המים במיכל: ככל שהם גבוהים יותר, הם דוחפים חזק יותר." },
      { type: "widget", name: "ex-voltage", gate: true },
      { type: "tip", warn: true, html: "בשקע שבקיר יש 230 וולט. לא מחברים אליו שום דבר מהערכה." }
    ]},

    { id: "current", title: "זרם (אמפר)", blocks: [
      { type: "text", html: "היחידה של זרם היא <b>אמפר (A)</b>. זרמים קטנים מודדים ב<b>מיליאמפר (mA)</b>: <span dir=\"ltr\">1A = 1000mA</span>." },
      { type: "widget", name: "ex-current", gate: true }
    ]},

    { id: "resistance", title: "התנגדות (אוהם)", blocks: [
      { type: "text", html: "<b>נגד</b> הוא רכיב שמקשה על החשמל לעבור. ההתנגדות נמדדת ב<b>אוהם (Ω)</b>, והפסים הצבעוניים על הנגד מראים כמה אוהם יש בו." },
      { type: "widget", name: "ex-resist", gate: true }
    ]},

    { id: "ohm", title: "חוק אוהם", blocks: [
      { type: "text", html: "מתח גבוה יותר: זרם גדול יותר. התנגדות גדולה יותר: זרם קטן יותר. חוק אוהם אומר בדיוק כמה." },
      { type: "widget", name: "ex-ohm", gate: true }
    ]},

    { id: "power", title: "הספק (וואט)", blocks: [
      { type: "text", html: "מחשבים הספק כך: מתח כפול זרם. ככל שההספק גדול יותר, המכשיר עושה יותר עבודה, וגם צורך יותר חשמל." },
      { type: "widget", name: "ex-power", gate: true }
    ]},

    { id: "short", title: "קצר חשמלי", blocks: [
      { type: "text", html: "מה קורה כשחוט מחבר את שני הצדדים של הנורה?" },
      { type: "widget", name: "ex-short", gate: true },
      { type: "tip", warn: true, html: "קצר מחמם חוטים וסוללות, ויכול לגרום לשריפה. לפני שמחברים את הכרטיס, בודקים שאין חוט ישיר בין 3V3 (או 5V) ל-GND." }
    ]},

    { id: "series", title: "טור ומקביל", blocks: [
      { type: "text", html: "אפשר לחבר שתי נורות בשתי דרכים. מה קורה כשמוציאים אחת?" },
      { type: "widget", name: "ex-series", gate: true }
    ]},

    { id: "led", title: "נורת LED ונגד", blocks: [
      { type: "text", html: "<b>LED</b> היא נורה קטנה שצורכת מעט חשמל. יש לה שתי רגליים: הארוכה היא הפלוס (+). ל-LED צריך לחבר נגד." },
      { type: "widget", name: "ex-led", gate: true },
      { type: "tip", warn: true, html: "LED מחברים תמיד עם נגד, למשל 220Ω. בלי נגד ה-LED נשרף, ואפשר לקלקל גם את הרגל של הכרטיס." }
    ]},

    { id: "pin", title: "החשמל בכרטיס", blocks: [
      { type: "text", html: "רגל של ה-ESP32 היא מקור חשמל שהתוכנית מדליקה ומכבה. בדוגמה מחוברים לרגל <code>G2</code> נגד ו-LED. (בהרבה כרטיסים גם הנורה המובנית מחוברת לרגל 2.)" },
      { type: "widget", name: "ex-pin", gate: true }
    ]},

    { id: "summary", title: "סיכום: מושגים ויחידות", blocks: [
      { type: "widget", name: "ex-match", gate: true }
    ]}
  ]
};
