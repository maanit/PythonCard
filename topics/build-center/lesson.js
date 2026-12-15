// ===== שיעור: הרכבת הכרטיס מהמרכז החוצה =====
// אותה הרכבה בדיוק כמו ב"הרכבת הכרטיס" (אותם חורים ואותם חוטים), בסדר אחר, למי שקשה לו עם הצפיפות על הלוח:
// קודם המסך והחוטים שליד התעלה, אחר כך הלחצן והזמזם שבשוליים, ובסוף ה-ESP32 וחוט הזכר-נקבה.
// השרטוטים: ../build/board.js. עמודי ההסבר (ערכה, לוח, רגליים, צבעים) ועמודי הסיום נלקחים מ-../build/lesson.js,
// כך ששינוי בהם שם מגיע גם לכאן.

(function () {
  const H = s => `<b class="hole">${s}</b>`;              // שם של חור או רגל, תמיד משמאל לימין
  const W = (c, t) => `<span class="sw" style="background:${c}"></span> <b>${t}</b>`;
  const from = id => LESSONS["build"].steps.find(s => s.id === id);
  const WIRES6 = ["green", "yellow", "red", "white", "blue", "black"];

  LESSONS["build-center"] = {
    title: "הרכבת הכרטיס: מהמרכז החוצה",
    summary: "בניתם מחשב קטן: ESP32, מסך, זמזם ולחצן על לוח חיבורים. בניתם מהמרכז החוצה, כך שתמיד היה מקום לאצבעות, ואתם יודעים מה התפקיד של כל רגל שחיברתם.",
    steps: [
      from("kit"),
      from("names"),
      from("breadboard"),
      from("breadboard-check"),
      from("pins"),
      from("colors"),

      { id: "screen", title: "מתחילים מהמרכז: המסך", blocks: [
        { type: "text", html: "בונים מהמרכז החוצה: קודם מה שליד התעלה שבאמצע הלוח, אחר כך מה שבשוליים. את ה-ESP32, הרכיב הגדול, מכניסים בסוף. כך תמיד יש מקום לאצבעות." },
        { type: "text", html: `הניחו את הלוח כך שעמודה 1 משמאל ושורה ${H("j")} למעלה. החזיקו את המסך ישר, עם הרגליים למעלה, והכניסו אותן לשורה ${H("f")}, בחורים ${H("25")} עד ${H("28")}: ${H("GND")} נכנסת ל-${H("f25")}, ו-${H("SDA")} ל-${H("f28")}.` },
        { type: "widget", name: "bb", gate: true, config: { parts: ["screen"], focus: ["screen"], tasks: [
          { text: `לחצו על הרגל ${H("SDA")} של המסך`, hole: "f28" }
        ]}},
        { type: "tip", html: "החזיקו את המסך בשוליים, לא בזכוכית." },
        { type: "question", id: "bc-screen-q1", kind: "choice", question: `באיזה חור נמצאת הרגל ${H("VCC")} של המסך?`, choices: ["f25", "f26", "f27", "f28"].map(H), answer: H("f26"),
          hint: "הסדר על המסך: GND, VCC, SCL, SDA. GND בחור f25.", explanation: "GND ב-f25, ולכן VCC, הרגל שלידה, ב-f26." }
      ]},

      { id: "wires-screen", title: "הירוק והצהוב: המסך", blocks: [
        { type: "text", html: `ה-ESP32 עוד לא על הלוח, אבל כבר ידוע איפה יהיו הרגליים שלו: בשורה ${H("j")}, בעמודות 1 עד 19. כל חוט נכנס לשורה ${H("h")}, בעמודה של הרגל שהוא צריך.` },
        { type: "text", html: `<ul>
          <li>${W("#16a34a", "הירוק")}: מ-${H("h14")} (כאן תהיה ${H("G21")}) אל ${H("g28")} (מעל ${H("SDA")}).</li>
          <li>${W("#eab308", "הצהוב")}: מ-${H("h17")} (כאן תהיה ${H("G22")}) אל ${H("g27")} (מעל ${H("SCL")}).</li></ul>` },
        { type: "widget", name: "bb", config: { parts: ["screen"], wires: ["green", "yellow"], focus: ["green", "yellow"] } },
        { type: "question", id: "bc-screen-wires-q1", kind: "choice", question: `איזה חוט יוביל את הנתונים (${H("SDA")})?`, choices: ["הירוק", "הצהוב"], answer: "הירוק",
          hint: "הסתכלו לאן מגיע כל חוט.", explanation: "הירוק מגיע ל-g28, מעל רגל SDA של המסך. הצהוב יוביל את הקצב (SCL)." }
      ]},

      { id: "wires-red-white", title: "האדום והלבן: לזמזם ולאדמה", blocks: [
        { type: "text", html: "הזמזם ייכנס רק אחר כך, אבל את החוטים שלו מכניסים כבר עכשיו, כשיש סביבם מקום." },
        { type: "text", html: `<ul>
          <li>${W("#dc2626", "האדום")}: מ-${H("h18")} (כאן תהיה ${H("G23")}) אל ${H("g22")}.</li>
          <li>${W("#f8fafc", "הלבן")}: מ-${H("h19")} (כאן תהיה ${H("GND")}) אל ${H("g25")}, העמודה של ${H("GND")} של המסך.</li></ul>` },
        { type: "widget", name: "bb", config: { parts: ["screen"], wires: ["green", "yellow", "red", "white"], focus: ["red", "white"] } },
        { type: "question", id: "bc-red-q1", kind: "choice", question: `אחר כך רגל הפלוס של הזמזם תיכנס לחור ${H("j22")}. האם היא תהיה מחוברת לחוט האדום?`, choices: ["כן", "לא"], answer: "כן",
          hint: `באיזו עמודה ${H("g22")}? ובאיזה חצי של הלוח?`, explanation: "g22 ו-j22 בעמודה 22, בחצי העליון, ולכן הם מחוברים." }
      ]},

      { id: "wires-button", title: "הכחול והשחור: מעל התעלה", blocks: [
        { type: "text", html: "שני החוטים האלה עוברים מעל התעלה, אל החצי התחתון. שם יהיה הלחצן." },
        { type: "text", html: `<ul>
          <li>${W("#2563eb", "הכחול")}: מ-${H("h7")} (כאן תהיה ${H("G4")}) אל ${H("e1")}.</li>
          <li>${W("#1f2937", "השחור")}: מ-${H("h13")} (כאן תהיה ${H("GND")}) אל ${H("e3")}.</li></ul>` },
        { type: "widget", name: "bb", config: { parts: ["screen"], wires: WIRES6, focus: ["blue", "black"] } },
        { type: "question", id: "bc-blue-q1", kind: "choice", question: `בלי החוט הכחול, האם החורים ${H("h7")} ו-${H("e1")} היו מחוברים?`, choices: ["כן", "לא"], answer: "לא",
          hint: "הם בחצאים שונים של הלוח, ובעמודות שונות.", explanation: "התעלה מפרידה בין החצאים, והם גם בעמודות שונות. רק החוט מחבר ביניהם." }
      ]},

      { id: "button", title: "הלחצן", blocks: [
        { type: "text", html: "ללחצן יש 4 רגליים, שיוצאות משני צדדים שלו. בתוכו יש שני פסי מתכת, וכל פס מחבר שתי רגליים. כשלוחצים, גשר באמצע מחבר את שני הפסים." },
        { type: "widget", name: "button-inside", gate: true },
        { type: "text", html: `לכן הכיוון חשוב. הכניסו את הלחצן כך שהרגליים יוצאות למעלה ולמטה: שתי רגליים בחורים ${H("d1")} ו-${H("d3")}, ממש מתחת לחוטים, ושתיים בחורים ${H("a1")} ו-${H("a3")}. לחצו עד שהלחצן יושב צמוד ללוח.` },
        { type: "widget", name: "bb", config: { parts: ["screen", "button"], wires: WIRES6, focus: ["button"] } },
        { type: "question", id: "bc-button-q1", kind: "choice", question: "כשלא לוחצים על הלחצן, האם עמודה 1 ועמודה 3 מחוברות?", choices: ["כן", "לא"], answer: "לא",
          hint: "כל פס מתכת נמצא בעמודה אחת.", explanation: "כל פס מתכת נמצא כולו בעמודה אחת. רק לחיצה מחברת בין עמודה 1 לעמודה 3." }
      ]},

      { id: "buzzer", title: "הזמזם", blocks: [
        { type: "text", html: `לזמזם יש רגל פלוס (${H("+")}) ורגל מינוס (${H("−")}). רגל הפלוס ארוכה יותר, וסימן ${H("+")} מודפס לידה, על המדבקה ועל הזמזם עצמו.` },
        { type: "text", html: `הכניסו את הזמזם לשורה ${H("j")}, בשוליים העליונים: רגל הפלוס לחור ${H("j22")}, ורגל המינוס לחור ${H("j25")}. הרגליים נכנסות לעמודות של החוט האדום ושל הלבן. אחר כך אפשר להוריד את המדבקה.` },
        { type: "widget", name: "bb", config: { parts: ["screen", "button", "buzzer"], wires: WIRES6, focus: ["buzzer"] } },
        { type: "question", id: "bc-buzzer-q1", kind: "choice", question: "איזה חוט נותן אדמה לרגל המינוס של הזמזם?", choices: ["הלבן", "השחור", "האדום"], answer: "הלבן",
          hint: "באיזו עמודה רגל המינוס? איזה חוט נכנס לעמודה הזו?", explanation: "רגל המינוס ב-j25, והחוט הלבן ב-g25: אותה עמודה, אותו חצי. הלבן נותן אדמה גם למסך." }
      ]},

      { id: "esp", title: "בסוף: ה-ESP32", blocks: [
        { type: "text", html: "החזיקו את ה-ESP32 כשחיבור ה-USB פונה שמאלה." },
        { type: "text", html: `הכניסו את שורת הרגליים הקרובה אליכם לשורה ${H("j")}, בחורים ${H("1")} עד ${H("19")}. השורה השנייה של הרגליים נשארת באוויר, מעל הפס שבשוליים. לחצו בעדינות ובאופן שווה, עד שהרגליים נכנסות עד הסוף. החוטים כבר מחכים בשורה ${H("h")}, מתחת לרגליים.` },
        { type: "widget", name: "bb", gate: true, config: { parts: ["esp", "screen", "button", "buzzer"], wires: WIRES6, focus: ["esp"], tasks: [
          { text: `לחצו על חור שמחובר לרגל ${H("G4")}`, group: "T7" }
        ]}},
        { type: "question", id: "bc-esp-q1", kind: "choice", question: `איזה חוט מחובר עכשיו לרגל ${H("G4")}?`, choices: ["הכחול", "הירוק", "השחור"], answer: "הכחול",
          hint: "G4 בעמודה 7. איזה חוט נכנס ל-h7?", explanation: "החוט הכחול נכנס ל-h7, בעמודה של G4, ומחבר אותה ללחצן." }
      ]},

      from("wire-power"),
      from("play")
    ]
  };
})();
