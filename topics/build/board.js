// ===== שרטוטים לשיעור "הרכבת הכרטיס" =====
// לוח חיבורים (breadboard) עם ESP32, מסך, זמזם, לחצן וחוטים — הכול ב-SVG.
// הרכיבים:
//   Widgets["bb"]            — הלוח. config: parts, focus, explore, tasks, wires (שינויים לחוטים), caption,
//                              nums: "middle" (מספרי העמודות בתעלה; ברירת המחדל: בשני השוליים, כמו על הלוח שבכיתה),
//                              screen: "flappy" (המשחק על המסך), power: "battery" (כבל USB מסוללה ניידת לכרטיס)
//   Widgets["pin-side"]      — חוט הזכר-נקבה: הלוח מתהפך באנימציה (תלת-ממד), ורואים את הרגל 3V3 שתלויה באוויר
//   Widgets["esp-pins"]      — ה-ESP32 לבד, לחיצה על רגל מציגה את התפקיד שלה. config: tasks
//   Widgets["kit"]           — החלקים שבערכה, זה ליד זה בקנה מידה אמיתי. לחיצה על חלק מסבירה עליו
//   Widgets["esp-parts"]     — החלקים של כרטיס ה-ESP32
//   Widgets["button-inside"] — מה יש בתוך הלחצן. config: tasks (משימות קבועות: ללחוץ ולסובב)
// בשיעור "נורה ולחצן" מוסיפים ללוח: נורות (led-blue, led-red), נגדים (res-blue, res-red) וחוט אדמה לפס (gray).
//   ב-bb: lit: ["board", "blue", "red"] — נורות דולקות בשרטוט
// שמות חורים: אות שורה + מספר עמודה (h7). "T19" = הרגל ה-19 בשורה של ה-ESP32 שנשארת באוויר.

(function () {
  const P = 20;                                   // גודל משבצת אחת (המרחק בין שני חורים) בפיקסלים של ה-SVG
  const u = v => +(v * P).toFixed(1);
  const COL_X = c => 2 + c;
  const ROW_Y = { j: 3.6, i: 4.6, h: 5.6, g: 6.6, f: 7.6, e: 10.6, d: 11.6, c: 12.6, b: 13.6, a: 14.6 };
  const RAIL_Y = { TN: 1.0, TP: 2.0, BN: 16.2, BP: 17.2 };
  const RAIL_COLS = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30];
  const AIR_Y = ROW_Y.j - 10;                     // השורה השנייה של רגלי ה-ESP32 (באוויר)
  const BOARD = { x0: 0.3, x1: 34.4, y0: 0, y1: 18.3 };
  const ESP = { x0: COL_X(1) - 2.4, x1: COL_X(19) + 1.0, y0: AIR_Y - 0.5, y1: ROW_Y.j + 0.5 };
  const SCR_CX = COL_X(26.5);
  const SCR = { x0: SCR_CX - 5.37, x1: SCR_CX + 5.37, y0: ROW_Y.f - 0.7, y1: ROW_Y.f - 0.7 + 10.9 };
  const BUZ = { cx: COL_X(23.5), cy: ROW_Y.j, r: 2.36 };
  const BTN = { cx: COL_X(2), cy: (ROW_Y.a + ROW_Y.d) / 2, s: 2.4 };
  // הנורות בשיעור "נורה ולחצן": נגד מעל התעלה (מ-f אל e), והנורה מ-a אל פס המינוס התחתון
  const LEDS = { blue: { col: 5, color: "#2563eb", glow: "#60a5fa", pin: "G2", name: "הנורה הכחולה" },
                 red:  { col: 11, color: "#dc2626", glow: "#f87171", pin: "G18", name: "הנורה האדומה" } };

  // רגלי ה-ESP32, משמאל לימין (חיבור ה-USB משמאל)
  const BOTTOM = ["CLK", "SD0", "SD1", "G15", "G2", "G0", "G4", "G16", "G17", "G5", "G18", "G19", "GND", "G21", "RX", "TX", "G22", "G23", "GND"];
  const TOP = ["V5", "CMD", "SD3", "SD2", "G13", "GND", "G12", "G14", "G27", "G26", "G25", "G33", "G32", "G35", "G34", "VN", "VP", "EN", "3V3"];

  const CAT = {
    used:    { color: "#0ea5e9", name: "בשימוש בשיעור הזה" },
    power:   { color: "#dc2626", name: "חשמל" },
    gnd:     { color: "#111827", name: "אדמה (GND)" },
    gpio:    { color: "#16a34a", name: "רגל רגילה (GPIO)" },
    special: { color: "#7c3aed", name: "משפיעה על ההדלקה" },
    avoid:   { color: "#9ca3af", name: "לא מחברים" }
  };
  const flash = { cat: "avoid", text: "מחוברת לזיכרון של הכרטיס (Flash). לא מחברים אליה כלום." };
  const gpio = n => ({ cat: "gpio", text: `רגל רגילה (GPIO ${n}). התוכנית יכולה להדליק ולכבות אותה, או לקרוא ממנה.` });
  const PIN_INFO = {
    "3V3": { cat: "used", text: "חשמל של 3.3 וולט יוצא מכאן. בשיעור הזה: החוט הזכר-נקבה מביא ממנה חשמל למסך." },
    "V5":  { cat: "power", text: "5 וולט, ישר מכבל ה-USB. לא נשתמש בה. שימו לב לא לחבר אליה את המסך בטעות." },
    "GND": { cat: "gnd", text: "אדמה (מינוס): נקודת האפס של החשמל. כל רכיב צריך חיבור לאדמה כדי שיהיה מסלול סגור לחשמל." },
    "EN":  { cat: "special", text: "איפוס (Enable). כשמחברים אותה לאדמה, הכרטיס מתאפס. הכפתור EN / RST שעל הכרטיס עושה בדיוק את זה." },
    "VP":  { cat: "gpio", text: "GPIO 36. רגל לקריאה בלבד: אפשר למדוד בה מתח, אבל לא להדליק דרכה." },
    "VN":  { cat: "gpio", text: "GPIO 39. רגל לקריאה בלבד: אפשר למדוד בה מתח, אבל לא להדליק דרכה." },
    "G34": { cat: "gpio", text: "GPIO 34. רגל לקריאה בלבד: אפשר למדוד בה מתח, אבל לא להדליק דרכה." },
    "G35": { cat: "gpio", text: "GPIO 35. רגל לקריאה בלבד: אפשר למדוד בה מתח, אבל לא להדליק דרכה." },
    "G32": gpio(32), "G33": gpio(33), "G25": gpio(25), "G26": gpio(26), "G27": gpio(27), "G14": gpio(14), "G13": gpio(13),
    "G12": { cat: "special", text: "GPIO 12. אם היא מקבלת חשמל ברגע שהכרטיס נדלק, הוא לא יעלה כמו שצריך. עדיף להשתמש ברגל אחרת." },
    "SD2": flash, "SD3": flash, "CMD": flash, "CLK": flash, "SD0": flash, "SD1": flash,
    "G15": { cat: "special", text: "GPIO 15. רגל רגילה, אבל היא משפיעה על ההודעות שהכרטיס שולח כשהוא נדלק." },
    "G2":  { cat: "special", text: "GPIO 2. בהרבה כרטיסים מחוברת אליה הנורה הקטנה שעל הכרטיס. היא משפיעה גם על טעינת תוכנה." },
    "G0":  { cat: "special", text: "GPIO 0. מחוברת לכפתור BOOT. אם היא מחוברת לאדמה כשהכרטיס נדלק, הכרטיס מחכה לתוכנה חדשה במקום להריץ את התוכנית." },
    "G4":  { cat: "used", text: "GPIO 4. בשיעור הזה: החוט הכחול מחבר אותה ללחצן. התוכנית בודקת בה אם הלחצן לחוץ." },
    "G16": gpio(16), "G17": gpio(17), "G18": gpio(18), "G19": gpio(19),
    "G5":  { cat: "special", text: "GPIO 5. רגל רגילה ברוב המקרים, עם השפעה קטנה על ההדלקה." },
    "G21": { cat: "used", text: "GPIO 21. בשיעור הזה: החוט הירוק מחבר אותה ל-SDA של המסך. דרכה עוברים הנתונים: מה לצייר." },
    "RX":  { cat: "avoid", text: "GPIO 3. דרכה הכרטיס מקבל מידע מהמחשב (למשל תוכנית חדשה) דרך כבל ה-USB. לא מחברים אליה כלום." },
    "TX":  { cat: "avoid", text: "GPIO 1. דרכה הכרטיס שולח מידע למחשב דרך כבל ה-USB. לא מחברים אליה כלום." },
    "G22": { cat: "used", text: "GPIO 22. בשיעור הזה: החוט הצהוב מחבר אותה ל-SCL של המסך. היא נותנת את הקצב: מתי לקרוא כל פיסת מידע." },
    "G23": { cat: "used", text: "GPIO 23. בשיעור הזה: החוט האדום מחבר אותה לרגל ה-+ של הזמזם. באמצעותה שולטים על הזמזם." }
  };

  // החוטים: מאיפה, לאן, ונקודת עזר לקימור
  const WIRES = {
    blue:   { color: "#2563eb", name: "החוט הכחול",       from: "h7",  to: "e1",  c: [3.6, 6.4],  role: "מחבר את G4 ללחצן" },
    green:  { color: "#16a34a", name: "החוט הירוק",       from: "h14", to: "g28", c: [23, 9.7] ,  role: "נתונים למסך: G21 אל SDA" },
    yellow: { color: "#eab308", name: "החוט הצהוב",       from: "h17", to: "g27", c: [24, 8.8] ,  role: "קצב למסך: G22 אל SCL" },
    red:    { color: "#dc2626", name: "החוט האדום",       from: "h18", to: "g22", c: [22, 7.0],   role: "צלילים: G23 אל רגל הפלוס של הזמזם" },
    black:  { color: "#1f2937", name: "החוט השחור",       from: "h13", to: "e3",  c: [11, 11.6],  role: "אדמה ללחצן: GND אל הצד השני של הלחצן" },
    white:  { color: "#f8fafc", name: "החוט הלבן",        from: "h19", to: "g25", c: [24, 7.9],   role: "אדמה למסך ולזמזם: GND אל עמודה 25" },
    mf:     { color: "#8b5a2b", name: "החוט הזכר-נקבה",   from: "T19", to: "g26", c: [33.5, -3],  role: "חשמל למסך: 3V3 אל VCC" },
    gray:   { color: "#9ca3af", name: "החוט הנוסף",       from: "g13", to: "R:BN:14", c: [16, 12.5], role: "אדמה לפס המינוס התחתון: GND אל הפס" }
  };
  const PART_NAMES = { esp: "כרטיס ה-ESP32", screen: "המסך", buzzer: "הזמזם", button: "הלחצן",
    battery: "סוללה ניידת", usb: "כבל USB",
    "led-blue": "הנורה הכחולה", "led-red": "הנורה האדומה", "res-blue": "הנגד של הנורה הכחולה", "res-red": "הנגד של הנורה האדומה" };
  const LEGS = {
    esp:    [],
    // d: מה הרגל עושה
    screen: [{ h: "f25", t: "רגל GND של המסך", d: "אדמה (מינוס) למסך" }, { h: "f26", t: "רגל VCC של המסך", d: "מכאן המסך מקבל חשמל (3.3 וולט)" },
             { h: "f27", t: "רגל SCL של המסך", d: "הקצב: אומרת למסך מתי לקרוא כל פיסת מידע" }, { h: "f28", t: "רגל SDA של המסך", d: "הנתונים: מה לצייר על המסך" }],
    buzzer: [{ h: "j22", t: "רגל הפלוס של הזמזם", d: "דרכה התוכנית שולטת על הזמזם" }, { h: "j25", t: "רגל המינוס של הזמזם", d: "אדמה (מינוס) לזמזם" }],
    button: [{ h: "a1", t: "רגל של הלחצן" }, { h: "d1", t: "רגל של הלחצן" }, { h: "a3", t: "רגל של הלחצן" }, { h: "d3", t: "רגל של הלחצן" }]
  };
  const TAGS = { esp: ["j1", "j19"], screen: ["f25", "f28"], buzzer: ["j22", "j25"], button: ["a1", "d3"] };
  Object.entries(LEDS).forEach(([k, l]) => {
    LEGS["led-" + k] = [{ h: "a" + l.col, t: `הרגל הארוכה (+) של ${l.name}`, d: "דרכה נכנס החשמל לנורה" },
                        { h: `R:BN:${l.col}`, t: `הרגל הקצרה (−) של ${l.name}`, d: "דרכה החשמל יוצא אל פס המינוס, ומשם לאדמה" }];
    LEGS["res-" + k] = [{ h: "f" + l.col, t: "רגל של הנגד", d: `מחוברת לרגל ${l.pin} של ה-ESP32` },
                        { h: "e" + l.col, t: "רגל של הנגד", d: `מחוברת לרגל הארוכה של ${l.name}` }];
    TAGS["led-" + k] = [];                         // תווית הייתה מסתירה את הנורה
    TAGS["res-" + k] = ["f" + l.col];
  });

  // ----- עזרים -----
  function holeXY(id) {
    if (id[0] === "T") return [COL_X(+id.slice(1)), AIR_Y];
    if (id[0] === "R") { const [, rail, c] = id.split(":"); return [COL_X(+c) + 0.5, RAIL_Y[rail]]; }
    return [COL_X(+id.slice(1)), ROW_Y[id[0]]];
  }
  function groupOf(id) {
    if (id.startsWith("R")) return id.split(":")[1];                       // פסים: R:TN:12
    if (id[0] === "T") return "air" + id.slice(1);
    return ("fghij".includes(id[0]) ? "T" : "B") + id.slice(1);
  }
  const ltr = s => `<b class="hole">${s}</b>`;
  // השורות שבשוליים (R:TN:12): "שורת המינוס העליונה". במילים, כי "ה-+" מתהפך בטקסט עברי
  const railName = id => `שורת ה${id.includes("N") ? "מינוס" : "פלוס"} ${id.startsWith("R:T") ? "העליונה" : "התחתונה"}`;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  // ----- ציור: הלוח -----
  // edges: המספרים בשוליים, מעל שורה j ומתחת לשורה a (כמו על הלוח שבכיתה), ולא בתעלה שבאמצע. "bottom": רק מתחת לשורה a
  function drawBreadboard(holes, edges = false) {
    let s = `<rect x="${u(BOARD.x0)}" y="${u(BOARD.y0)}" width="${u(BOARD.x1 - BOARD.x0)}" height="${u(BOARD.y1 - BOARD.y0)}" rx="${u(0.4)}" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>`;
    // התעלה באמצע
    s += `<rect x="${u(BOARD.x0 + 0.3)}" y="${u(ROW_Y.f + 0.75)}" width="${u(BOARD.x1 - BOARD.x0 - 0.6)}" height="${u(ROW_Y.e - ROW_Y.f - 1.5)}" fill="#e2e8f0"/>`;
    // קווי הפסים
    const line = (y, col) => `<line x1="${u(1.4)}" x2="${u(33.4)}" y1="${u(y)}" y2="${u(y)}" stroke="${col}" stroke-width="1.6"/>`;
    s += line(0.45, "#2563eb") + line(2.55, "#dc2626") + line(15.65, "#2563eb") + line(17.75, "#dc2626");
    const sign = (x, y, t, col) => `<text x="${u(x)}" y="${u(y)}" class="bb-sign" fill="${col}">${t}</text>`;
    s += sign(0.9, RAIL_Y.TN + 0.2, "−", "#2563eb") + sign(0.9, RAIL_Y.TP + 0.2, "+", "#dc2626")
       + sign(0.9, RAIL_Y.BN + 0.2, "−", "#2563eb") + sign(0.9, RAIL_Y.BP + 0.2, "+", "#dc2626")
       + sign(33.8, RAIL_Y.TN + 0.2, "−", "#2563eb") + sign(33.8, RAIL_Y.TP + 0.2, "+", "#dc2626")
       + sign(33.8, RAIL_Y.BN + 0.2, "−", "#2563eb") + sign(33.8, RAIL_Y.BP + 0.2, "+", "#dc2626");
    // אותיות השורות ומספרי העמודות
    for (const r in ROW_Y) {
      s += `<text x="${u(1.6)}" y="${u(ROW_Y[r] + 0.15)}" class="bb-label">${r}</text>`;
      s += `<text x="${u(33.2)}" y="${u(ROW_Y[r] + 0.15)}" class="bb-label">${r}</text>`;
    }
    for (let c = 1; c <= 30; c++) {
      if (!(c === 1 || c % 5 === 0 || holes)) continue;
      const ys = edges === "bottom" ? [ROW_Y.a + 0.66] : edges ? [ROW_Y.j - 0.5, ROW_Y.a + 0.66] : [(ROW_Y.f + ROW_Y.e) / 2 + 0.17];
      ys.forEach(y => { s += `<text x="${u(COL_X(c))}" y="${u(y)}" class="bb-num ${c === 1 || c % 5 === 0 ? "major" : ""}">${c}</text>`; });
    }
    // החורים
    const hole = (id, x, y) => holes
      ? `<g class="bb-hole" data-h="${id}" data-g="${groupOf(id)}"><rect class="hit" x="${u(x - 0.5)}" y="${u(y - 0.5)}" width="${P}" height="${P}"/><rect class="h" x="${u(x - 0.22)}" y="${u(y - 0.22)}" width="${u(0.44)}" height="${u(0.44)}" rx="1.5"/></g>`
      : `<rect class="h" fill="#64748b" x="${u(x - 0.22)}" y="${u(y - 0.22)}" width="${u(0.44)}" height="${u(0.44)}" rx="1.5"/>`;
    for (const r in ROW_Y) for (let c = 1; c <= 30; c++) s += hole(r + c, COL_X(c), ROW_Y[r]);
    for (const rail in RAIL_Y) RAIL_COLS.forEach(c => { s += hole(`R:${rail}:${c}`, COL_X(c) + 0.5, RAIL_Y[rail]); });
    return s;
  }

  // ----- ציור: ה-ESP32 -----
  // mode: "board" (רגליים זהובות), "cat" (רגליים צבועות לפי תפקיד)
  function drawEsp(mode, cls = "", lit = false) {
    const midY = (AIR_Y + ROW_Y.j) / 2;
    let s = `<g class="part ${cls}" data-part="esp">`;
    s += `<rect x="${u(ESP.x0 - 0.9)}" y="${u(midY - 1.0)}" width="${u(2.6)}" height="${u(2.0)}" rx="2" fill="#cbd5e1" stroke="#64748b"/>`;   // USB
    s += `<rect x="${u(ESP.x0)}" y="${u(ESP.y0)}" width="${u(ESP.x1 - ESP.x0)}" height="${u(ESP.y1 - ESP.y0)}" rx="${u(0.35)}" fill="#1f2937" stroke="#0f172a" stroke-width="1.5"/>`;
    s += `<rect x="${u(ESP.x0 - 0.9)}" y="${u(midY - 1.0)}" width="${u(1.8)}" height="${u(2.0)}" rx="2" fill="#cbd5e1" stroke="#64748b"/>`;
    // כפתורים EN ו-BOOT
    const btn = (y, t) => `<rect x="${u(ESP.x0 + 0.5)}" y="${u(y - 0.5)}" width="${u(1.1)}" height="${u(1.0)}" rx="2" fill="#e5e7eb"/><circle cx="${u(ESP.x0 + 1.05)}" cy="${u(y)}" r="${u(0.3)}" fill="#374151"/><text x="${u(ESP.x0 + 2.0)}" y="${u(y + 0.15)}" class="esp-small start">${t}</text>`;
    s += btn(AIR_Y + 2.4, "EN / RST") + btn(ROW_Y.j - 2.4, "BOOT");
    // שבבים קטנים ונורה
    s += `<rect x="${u(5.2)}" y="${u(midY - 1.0)}" width="${u(2.2)}" height="${u(2.0)}" fill="#111827" stroke="#4b5563"/>`;
    s += `<rect x="${u(8.2)}" y="${u(midY - 2.6)}" width="${u(1.4)}" height="${u(0.8)}" fill="#111827" stroke="#4b5563"/>`;
    // כשהנורה דולקת: הקו שבתוך הכרטיס, מהנורה אל הרגל G2 (הנורה עצמה נמצאת מעל G4, וזה מבלבל)
    if (lit) s += `<path d="M${u(8.8)} ${u(midY + 2.4)} V${u(ROW_Y.j - 1.85)} H${u(COL_X(5))} V${u(ROW_Y.j - 1.6)}" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linejoin="round"/>`;
    if (lit) s += `<circle class="led-halo" cx="${u(8.8)}" cy="${u(midY + 2.4)}" r="${u(1.1)}" fill="#38bdf8" opacity=".45"/>`;
    s += `<circle cx="${u(8.8)}" cy="${u(midY + 2.4)}" r="${u(0.25)}" fill="${lit ? "#e0f2fe" : "#38bdf8"}"/>`;
    // המודול עם הכיסוי המתכתי והאנטנה
    const mx0 = ESP.x1 - 10.4, mx1 = ESP.x1 - 0.2, my0 = midY - 3.5, my1 = midY + 3.5;
    s += `<rect x="${u(mx0)}" y="${u(my0)}" width="${u(mx1 - mx0)}" height="${u(my1 - my0)}" fill="#0f172a" stroke="#334155"/>`;
    s += `<rect x="${u(mx0 + 0.3)}" y="${u(my0 + 0.3)}" width="${u(7.2)}" height="${u(my1 - my0 - 0.6)}" rx="3" fill="#cbd5e1" stroke="#94a3b8"/>`;
    s += `<text x="${u(mx0 + 3.9)}" y="${u(midY + 0.25)}" class="esp-chip">ESP32</text>`;
    s += `<path d="M${u(mx1 - 2.2)} ${u(my0 + 0.8)} h${u(1.4)} v${u(1)} h${u(-1.4)} v${u(1)} h${u(1.4)} v${u(1)} h${u(-1.4)} v${u(1)} h${u(1.4)} v${u(1)} h${u(-1.4)}" fill="none" stroke="#d4a017" stroke-width="2"/>`;
    // הרגליים
    const pin = (row, i, x, y) => {
      const label = row === "B" ? BOTTOM[i] : TOP[i];
      const info = PIN_INFO[label];
      const fill = mode === "cat" ? CAT[info.cat].color : "#d4a017";
      const ly = row === "B" ? y - 1.0 : y + 1.15;
      return `<g class="esp-pin" data-pin="${row}${i + 1}" data-label="${label}">
        <rect class="hit" x="${u(x - 0.5)}" y="${u(row === "B" ? y - 1.6 : y - 0.6)}" width="${P}" height="${u(2.2)}"/>
        <rect x="${u(x - 0.3)}" y="${u(y - 0.3)}" width="${u(0.6)}" height="${u(0.6)}" rx="1.5" fill="${fill}" stroke="${mode === "cat" ? "#fff" : "#a16207"}" stroke-width="${mode === "cat" ? 1.2 : 0.8}"/>
        <text x="${u(x)}" y="${u(ly)}" class="esp-label">${label}</text></g>`;
    };
    for (let i = 0; i < 19; i++) { s += pin("B", i, COL_X(i + 1), ROW_Y.j); s += pin("T", i, COL_X(i + 1), AIR_Y); }
    return s + `</g>`;
  }

  // ----- ציור: המסך -----
  function drawScreen(cls = "", text) {
    let s = `<g class="part ${cls}" data-part="screen">`;
    s += `<rect x="${u(SCR.x0)}" y="${u(SCR.y0)}" width="${u(SCR.x1 - SCR.x0)}" height="${u(SCR.y1 - SCR.y0)}" rx="${u(0.3)}" fill="#1e3a8a" stroke="#172554" stroke-width="1.5"/>`;
    [[SCR.x0 + 0.6, SCR.y0 + 0.6], [SCR.x1 - 0.6, SCR.y0 + 0.6], [SCR.x0 + 0.6, SCR.y1 - 0.6], [SCR.x1 - 0.6, SCR.y1 - 0.6]]
      .forEach(([x, y]) => { s += `<circle cx="${u(x)}" cy="${u(y)}" r="${u(0.35)}" fill="#e2e8f0"/>`; });
    s += `<rect x="${u(SCR.x0 + 0.4)}" y="${u(ROW_Y.f + 1.5)}" width="${u(SCR.x1 - SCR.x0 - 0.8)}" height="${u(6.9)}" fill="#020617"/>`;
    s += `<rect x="${u(SCR.x0 + 0.9)}" y="${u(ROW_Y.f + 2.1)}" width="${u(SCR.x1 - SCR.x0 - 1.8)}" height="${u(5.0)}" fill="#0b1120" stroke="#1e293b"/>`;
    if (text === "flappy") s += drawFlappy();
    else if (text) s += `<text x="${u(SCR_CX)}" y="${u(ROW_Y.f + 4.9)}" class="scr-text">${text}</text>`;
    s += `<rect x="${u(SCR_CX - 2)}" y="${u(SCR.y1 - 1.5)}" width="${u(4)}" height="${u(0.9)}" rx="3" fill="#c2410c"/>`;
    ["GND", "VCC", "SCL", "SDA"].forEach((t, i) => {
      const x = COL_X(25 + i);
      s += `<g class="leg" data-leg="f${25 + i}"><rect class="hit" x="${u(x - 0.5)}" y="${u(ROW_Y.f - 0.5)}" width="${P}" height="${u(1.9)}"/>`;
      s += `<rect x="${u(x - 0.3)}" y="${u(ROW_Y.f - 0.3)}" width="${u(0.6)}" height="${u(0.6)}" rx="1.5" fill="#d4a017" stroke="#a16207" stroke-width=".8"/>`;
      s += `<text x="${u(x)}" y="${u(ROW_Y.f + 1.0)}" class="scr-label">${t}</text></g>`;
    });
    return s + `</g>`;
  }

  // המשחק Flappy על המסך: ציפור, צינורות וקרקע (במסך של צבע אחד)
  function drawFlappy() {
    const x0 = SCR.x0 + 0.9, x1 = SCR.x1 - 0.9, y0 = ROW_Y.f + 2.1, y1 = y0 + 5.0, c = "#7dd3fc";
    const R = (x, y, w, h) => `<rect x="${u(x)}" y="${u(y)}" width="${u(w)}" height="${u(h)}" fill="${c}"/>`;
    const pipe = (x, gapTop, gapBot) => R(x, y0, 0.9, gapTop - y0) + R(x - 0.15, gapTop - 0.4, 1.2, 0.4)
      + R(x, gapBot, 0.9, y1 - 0.35 - gapBot) + R(x - 0.15, gapBot, 1.2, 0.4);
    const bx = x0 + 2.2, by = y0 + 2.4;
    return `<g class="flappy">${pipe(x0 + 4.6, y0 + 1.6, y0 + 3.4)}${pipe(x0 + 7.4, y0 + 1.0, y0 + 2.8)}
      ${R(x0, y1 - 0.3, x1 - x0, 0.15)}
      <circle cx="${u(bx)}" cy="${u(by)}" r="${u(0.55)}" fill="${c}"/>
      <circle cx="${u(bx + 0.22)}" cy="${u(by - 0.18)}" r="${u(0.12)}" fill="#0b1120"/>
      <path d="M${u(bx + 0.45)} ${u(by)} l${u(0.45)} ${u(0.12)} l${u(-0.45)} ${u(0.14)}z" fill="${c}"/>
      <path d="M${u(bx - 0.5)} ${u(by + 0.05)} q${u(-0.35)} ${u(-0.4)} ${u(-0.1)} ${u(-0.55)}" stroke="#0b1120" stroke-width="1.2" fill="none"/>
      <text x="${u(x0 + 0.3)}" y="${u(y0 + 0.85)}" class="scr-small">Flappy</text></g>`;
  }

  // ----- ציור: סוללה ניידת וכבל USB אל הכרטיס (משמאל ל-ESP32) -----
  const BANK = { x0: -8.6, x1: -4.4, y0: -6.6, y1: 6.4 };
  function drawPower(cls = "") {
    const midY = (AIR_Y + ROW_Y.j) / 2, py = 1.0;    // py: גובה השקע של הסוללה
    const cable = `M${u(-2.3)} ${u(midY)} C${u(-3.6)} ${u(midY)} ${u(-2.6)} ${u(py)} ${u(-3.4)} ${u(py)}`;
    let s = `<g class="part ${cls}" data-part="battery">`;
    s += `<rect x="${u(BANK.x0)}" y="${u(BANK.y0)}" width="${u(BANK.x1 - BANK.x0)}" height="${u(BANK.y1 - BANK.y0)}" rx="${u(0.6)}" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>`;
    s += `<path d="M${u(-6.2)} ${u(-3.6)} l${u(-1.2)} ${u(2.2)} h${u(1.0)} l${u(-0.6)} ${u(2.0)} l${u(1.8)} ${u(-2.6)} h${u(-1.0)} l${u(0.6)} ${u(-1.6)}z" fill="#facc15"/>`;
    [0, 1, 2, 3].forEach(i => { s += `<circle cx="${u(-7.6 + i * 0.75)}" cy="${u(4.6)}" r="${u(0.22)}" fill="#4ade80"/>`; });
    s += `</g><g class="part ${cls}" data-part="usb">`;
    s += `<path d="${cable}" fill="none" stroke="#475569" stroke-width="${u(0.5)}" stroke-linecap="round"/><path d="${cable}" fill="none" stroke="#e5e7eb" stroke-width="${u(0.34)}" stroke-linecap="round"/>`;
    s += `<rect x="${u(-4.5)}" y="${u(py - 0.6)}" width="${u(1.3)}" height="${u(1.2)}" rx="2" fill="#e5e7eb" stroke="#64748b"/>`;      // התקע הגדול בסוללה
    s += `<rect x="${u(-2.4)}" y="${u(midY - 0.55)}" width="${u(2.2)}" height="${u(1.1)}" rx="4" fill="#e5e7eb" stroke="#64748b"/>`;  // התקע הקטן בכרטיס
    return s + `</g>`;
  }

  // ----- ציור: הזמזם -----
  function drawBuzzer(cls = "") {
    const { cx, cy, r } = BUZ;
    return `<g class="part ${cls}" data-part="buzzer">
      <circle cx="${u(cx)}" cy="${u(cy)}" r="${u(r)}" fill="#111827" stroke="#000" stroke-width="1.5"/>
      <circle cx="${u(cx)}" cy="${u(cy)}" r="${u(r * 0.68)}" fill="none" stroke="#374151" stroke-width="2"/>
      <circle cx="${u(cx)}" cy="${u(cy)}" r="${u(0.35)}" fill="#000" stroke="#4b5563"/>
      <text x="${u(cx - 1.5)}" y="${u(cy - 0.55)}" class="buz-plus">+</text></g>`;
  }

  // ----- ציור: הלחצן -----
  function drawButton(cls = "") {
    const { cx, cy, s: sz } = BTN;
    let s = `<g class="part ${cls}" data-part="button">`;
    [["a", 1], ["d", 1], ["a", 3], ["d", 3]].forEach(([r, c]) => {
      const x = COL_X(c), y = ROW_Y[r], toward = r === "a" ? -1 : 1;
      s += `<rect x="${u(x - 0.25)}" y="${u(Math.min(y, y + toward * 0.9))}" width="${u(0.5)}" height="${u(0.9)}" fill="#94a3b8"/>`;
    });
    s += `<rect x="${u(cx - sz / 2)}" y="${u(cy - sz / 2)}" width="${u(sz)}" height="${u(sz)}" rx="2" fill="#374151" stroke="#111827" stroke-width="1.5"/>`;
    s += `<circle cx="${u(cx)}" cy="${u(cy)}" r="${u(0.8)}" fill="#111827" stroke="#6b7280" stroke-width="1.5"/>`;
    return s + `</g>`;
  }

  // ----- ציור: נגד (680 אוהם: כחול, אפור, חום, זהב) מעל התעלה -----
  function drawResistor(k, cls = "") {
    const x = COL_X(LEDS[k].col), y0 = ROW_Y.f, y1 = ROW_Y.e, ym = (y0 + y1) / 2;
    let s = `<g class="part ${cls}" data-part="res-${k}">`;
    s += `<line x1="${u(x)}" x2="${u(x)}" y1="${u(y0)}" y2="${u(y1)}" stroke="#94a3b8" stroke-width="${u(0.14)}"/>`;
    s += `<rect x="${u(x - 0.42)}" y="${u(ym - 1.0)}" width="${u(0.84)}" height="${u(2.0)}" rx="${u(0.3)}" fill="#e7d3a8" stroke="#a8916a" stroke-width="1"/>`;
    ["#2563eb", "#6b7280", "#7c4a1e"].forEach((c, i) => { s += `<rect x="${u(x - 0.42)}" y="${u(ym - 0.75 + i * 0.4)}" width="${u(0.84)}" height="${u(0.2)}" fill="${c}"/>`; });
    s += `<rect x="${u(x - 0.42)}" y="${u(ym + 0.5)}" width="${u(0.84)}" height="${u(0.2)}" fill="#ca8a04"/>`;
    [y0, y1].forEach(y => { s += `<rect x="${u(x - 0.2)}" y="${u(y - 0.2)}" width="${u(0.4)}" height="${u(0.4)}" rx="1.5" fill="#64748b"/>`; });
    return s + `</g>`;
  }

  // ----- ציור: נורה (LED) מלמעלה: רגל ארוכה בשורה a, רגל קצרה בפס המינוס -----
  function drawLed(k, cls = "", lit = false) {
    const l = LEDS[k], [ax, ay] = holeXY("a" + l.col), [cx, cy] = holeXY(`R:BN:${l.col}`);
    const mx = (ax + cx) / 2, my = (ay + cy) / 2;
    let s = `<g class="part ${cls}" data-part="led-${k}">`;
    [[ax, ay], [cx, cy]].forEach(([x, y]) => { s += `<rect x="${u(x - 0.2)}" y="${u(y - 0.2)}" width="${u(0.4)}" height="${u(0.4)}" rx="1.5" fill="#64748b"/>`; });
    if (lit) s += `<circle class="led-halo" cx="${u(mx)}" cy="${u(my)}" r="${u(2.2)}" fill="${l.glow}" opacity=".5"/>`;
    // גוף הנורה: עיגול עם צד ישר ליד הרגל הקצרה
    const r = 0.95;
    s += `<path d="M${u(mx - r)} ${u(my)} A${u(r)} ${u(r)} 0 1 1 ${u(mx + r)} ${u(my)} L${u(mx + r)} ${u(my + 0.55)} L${u(mx - r)} ${u(my + 0.55)} Z" fill="${lit ? l.glow : l.color}" stroke="${l.color}" stroke-width="1.5" opacity="${lit ? 1 : 0.85}"/>`;
    s += `<circle cx="${u(mx - 0.3)}" cy="${u(my - 0.35)}" r="${u(0.22)}" fill="#fff" opacity=".7"/>`;
    return s + `</g>`;
  }

  // ----- ציור: חוט -----
  // חוט מרגל שבאוויר (T) לא עובר דרך הכרטיס (לא בכל כרטיס יש שם חור): הוא יוצא מתחת לקצה של הכרטיס.
  // הקצה עם החור עצמו מוסתר מתחת לכרטיס, ורואים אותו רק כשהופכים את הלוח (pin-side).
  const edgeXY = id => id[0] === "T" ? [ESP.x1 + 0.1, AIR_Y] : holeXY(id);
  function drawWire(id, w, cls = "") {
    const [ax, ay] = edgeXY(w.from), [bx, by] = edgeXY(w.to);
    const c = w.c || [(ax + bx) / 2, (ay + by) / 2 + 3];
    const d = `M${u(ax)} ${u(ay)} Q${u(c[0])} ${u(c[1])} ${u(bx)} ${u(by)}`;
    const end = (x, y) => `<rect x="${u(x - 0.3)}" y="${u(y - 0.3)}" width="${u(0.6)}" height="${u(0.6)}" rx="2" fill="#374151" stroke="${w.color === "#f8fafc" ? "#64748b" : w.color}" stroke-width="2"/>`;
    return `<g class="wire ${cls}" data-wire="${id}">
      <path class="wire-hit" d="${d}"/>
      <path class="wire-glow" d="${d}"/>
      <path d="${d}" fill="none" stroke="${w.color === "#f8fafc" ? "#64748b" : "#0f172a"}" stroke-width="${u(0.42)}" stroke-linecap="round" opacity="${w.color === "#f8fafc" ? 1 : 0.35}"/>
      <path d="${d}" fill="none" stroke="${w.color}" stroke-width="${u(0.3)}" stroke-linecap="round"/>
      ${w.from[0] === "T" ? "" : end(ax, ay)}${w.to[0] === "T" ? "" : end(bx, by)}</g>`;
  }

  function tag(id) {
    const [x, y] = holeXY(id);
    // התווית לא מכסה כתובים: בשורה f היא מעל (מתחת יש שמות רגלי המסך), ובשורה j מתחת (מעל יש את ה-+ של הזמזם)
    // בפס: התווית באותה שורה, משמאל לחור (מעל או מתחת היא נראתה כאילו היא על הפס השכן)
    const rail = id[0] === "R";
    const below = id[0] === "T" ? false : "abcdej".includes(id[0]);
    const ty = rail ? y : below ? y + 1.05 : y - 1.05;
    const tx = rail ? x - 1.0 : x;
    const label = id[0] === "T" ? TOP[+id.slice(1) - 1] : rail ? (id.includes("N") ? "−" : "+") : id;
    const w = 0.42 * label.length + 0.5;
    return `<g class="tag"><rect x="${u(tx - w / 2)}" y="${u(ty - 0.42)}" width="${u(w)}" height="${u(0.84)}" rx="4"/><text x="${u(tx)}" y="${u(ty + 0.2)}">${label}</text></g>`;
  }

  // ----- תיאור של חור: מה מחובר אליו -----
  function describe(id, parts, wires) {
    const g = groupOf(id);
    const things = [], roles = [];
    if (g[0] === "T" && parts.includes("esp")) {
      const c = +g.slice(1);
      if (c <= 19) { things.push(`רגל ${ltr(BOTTOM[c - 1])} של ה-ESP32`); roles.push(`${ltr(BOTTOM[c - 1])}: ${PIN_INFO[BOTTOM[c - 1]].text}`); }
    }
    parts.forEach(p => (LEGS[p] || []).forEach(l => { if (groupOf(l.h) === g) { things.push(l.h[0] === "R" ? l.t : `${l.t} (${ltr(l.h)})`); if (l.d) roles.push(`${l.t}: ${l.d}.`); } }));
    Object.entries(wires).forEach(([wid, w]) => [w.from, w.to].forEach(h => { if (h[0] !== "T" && groupOf(h) === g) things.push(h[0] === "R" ? w.name : `${w.name} (${ltr(h)})`); }));
    const name = id.startsWith("R") ? `חור ב${railName(id)}` : `החור ${ltr(id)}`;
    if (!things.length) return `${name}. אין עדיין שום דבר מחובר ${id.startsWith("R") ? "לשורה הזו" : "לעמודה הזו"}.`;
    return `${name} מחובר ל: ${[...new Set(things)].join(" · ")}` + roles.map(r => `<br>${r}`).join("");
  }

  // ----- רכיב: הלוח -----
  Widgets["bb"] = (container, cfg, done, alreadyDone) => {
    const parts = cfg.parts === "all" ? ["esp", "screen", "buzzer", "button"] : (cfg.parts || []);
    // "all" = ההרכבה הבסיסית בלבד. החוט האפור שייך לשיעור "נורה ולחצן" ומוסיפים אותו שם במפורש
    const wireIds = cfg.parts === "all" ? Object.keys(WIRES).filter(id => id !== "gray") : (cfg.wires || []);
    const wires = {};
    wireIds.forEach(id => { wires[id] = Object.assign({}, WIRES[id], (cfg.change || {})[id] || {}); });
    const focus = cfg.focus || [];
    const cls = id => focus.length ? (focus.includes(id) ? "focus" : "dim") : "";

    // בלי ה-ESP32 (וחוט הזכר-נקבה שעולה אליו) אין צורך במקום מעל הלוח
    const above = parts.includes("esp") || wireIds.includes("mf");
    const left = cfg.power ? BANK.x0 - 0.6 : -1.4;
    const vb = cfg.view || (above ? [left, AIR_Y - 1.3, 34.9 - left, BOARD.y1 - AIR_Y + 1.8] : [-1.4, -0.6, 36.3, BOARD.y1 + 1.1]);
    let svg = `<svg viewBox="${vb.map(u).join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(cfg.caption || "לוח החיבורים")}">`;
    // המספרים בשני השוליים, כמו על הלוח שבכיתה. אלה שמעל שורה j מוסתרים מתחת ל-ESP32, ולכן כשהוא על הלוח מציירים רק את אלה שלמטה
    svg += drawBreadboard(true, cfg.nums !== "middle" && (parts.includes("esp") ? "bottom" : true));
    if (parts.includes("button")) svg += drawButton(cls("button"));
    if (parts.includes("screen")) svg += drawScreen(cls("screen"), cfg.screen || cfg.screenText);
    if (cfg.power) svg += drawPower();
    if (parts.includes("esp")) svg += drawEsp("board", cls("esp"), (cfg.lit || []).includes("board"));
    if (parts.includes("buzzer")) svg += drawBuzzer(cls("buzzer"));
    const lit = cfg.lit || [];
    Object.keys(LEDS).forEach(k => {
      if (parts.includes("res-" + k)) svg += drawResistor(k, cls("res-" + k));
      if (parts.includes("led-" + k)) svg += drawLed(k, cls("led-" + k), lit.includes(k));
    });
    Object.entries(wires).forEach(([id, w]) => { svg += drawWire(id, w, cls(id)); });
    // strips: פסי מתכת שמסומנים מההתחלה (למשל "T18" — עמודה 18 בחצי העליון, "TP" — פס ה-+ העליון). נעלמים בלחיצה הראשונה
    if (cfg.strips) svg += `<g class="bb-strips">${cfg.strips.map(g => {
      const [x0, y0, x1, y1] = RAIL_Y[g] !== undefined
        ? [COL_X(RAIL_COLS[0]) + 0.5, RAIL_Y[g], COL_X(RAIL_COLS[RAIL_COLS.length - 1]) + 0.5, RAIL_Y[g]]
        : [COL_X(+g.slice(1)), g[0] === "T" ? ROW_Y.f : ROW_Y.a, COL_X(+g.slice(1)), g[0] === "T" ? ROW_Y.j : ROW_Y.e];
      return `<rect x="${u(Math.min(x0, x1) - 0.45)}" y="${u(Math.min(y0, y1) - 0.45)}" width="${u(Math.abs(x1 - x0) + 0.9)}" height="${u(Math.abs(y1 - y0) + 0.9)}" rx="${u(0.45)}"/>`;
    }).join("")}</g>`;
    focus.forEach(f => {
      if (wires[f]) { svg += tag(wires[f].from) + tag(wires[f].to); }
      else (TAGS[f] || []).forEach(h => { svg += tag(h); });
    });
    svg += `</svg>`;

    // ההסבר מעל הלוח: כך רואים אותו בלי לגלול, גם כשהלוח גבוה
    container.innerHTML = `<div class="bb-info" aria-live="polite">${cfg.hint || (cfg.explore ? "לחצו על חור בלוח." : "לחצו על חור, רגל, רכיב או חוט כדי לראות מה הוא.")}</div>
      <div class="bb-wrap" dir="ltr">${svg}</div>`;
    const svgEl = container.querySelector("svg");
    const info = container.querySelector(".bb-info");

    const update = cfg.tasks ? missionList(container, cfg.tasks, done, alreadyDone) : null;
    if (!cfg.tasks) done();

    function light(group) {
      svgEl.querySelectorAll(".bb-hole.hl").forEach(h => h.classList.remove("hl"));
      if (group) svgEl.querySelectorAll(`.bb-hole[data-g="${group}"]`).forEach(h => h.classList.add("hl"));
    }

    if (cfg.strips) cfg.strips.forEach(g => svgEl.querySelectorAll(`.bb-hole[data-g="${g}"]`).forEach(h => h.classList.add("hl")));

    svgEl.addEventListener("click", e => {
      const strips = svgEl.querySelector(".bb-strips");
      if (strips && e.target.closest(".bb-hole, .esp-pin, .wire, .part")) strips.remove();
      const hit = { hole: null, group: null, pin: null, wire: null, part: null };
      const wireEl = e.target.closest(".wire"), pinEl = e.target.closest(".esp-pin"), holeEl = e.target.closest(".bb-hole"), partEl = e.target.closest(".part");
      const legEl = e.target.closest(".leg");
      // החוט שנבחר בולט, והשאר מתעמעמים
      svgEl.querySelectorAll(".wire.sel").forEach(w => w.classList.remove("sel"));
      if (wireEl) wireEl.classList.add("sel");
      svgEl.classList.toggle("has-sel", !!wireEl);
      if (wireEl) {
        const w = wires[wireEl.dataset.wire];
        hit.wire = wireEl.dataset.wire;
        const fromName = w.from[0] === "T" ? `מהרגל ${ltr(TOP[+w.from.slice(1) - 1])} (בשורה שבאוויר)` : `מ-${ltr(w.from)}`;
        const toName = w.to[0] === "R" ? `פס ה-${w.to.includes("N") ? "−" : "+"} ${w.to.startsWith("R:B") ? "התחתון" : "העליון"}` : ltr(w.to);
        info.innerHTML = `<span class="sw" style="background:${w.color}"></span> <b>${w.name}</b>: ${fromName} אל ${toName}. ${w.role}.`;
        light(null);
      } else if (pinEl) {
        const label = pinEl.dataset.label, row = pinEl.dataset.pin[0], col = +pinEl.dataset.pin.slice(1);
        hit.pin = label;
        if (row === "B") { hit.group = "T" + col; light(hit.group); }
        else light(null);
        info.innerHTML = `רגל ${ltr(label)}: ${PIN_INFO[label].text}` + (row === "B" ? ` החורים ${ltr("f" + col)} עד ${ltr("i" + col)} מחוברים אליה.` : "");
      } else if (legEl) {
        // רגל של רכיב (למשל של המסך): מה היא עושה, ואילו חורים מחוברים אליה
        const h = legEl.dataset.leg, l = Object.values(LEGS).flat().find(x => x.h === h);
        hit.hole = h; hit.group = groupOf(h);
        light(hit.group);
        info.innerHTML = `<b>${l.t}</b> (${ltr(h)}): ${l.d}. החורים שנדלקו מחוברים אליה.`;
      } else if (holeEl) {
        hit.hole = holeEl.dataset.h; hit.group = holeEl.dataset.g;
        light(hit.group);
        info.innerHTML = cfg.explore
          ? `${hit.hole.startsWith("R") ? "חור ב" + railName(hit.hole) : "החור " + ltr(hit.hole)}. החורים שנדלקו מחוברים אליו מתחת ללוח.`
          : describe(hit.hole, parts, wires);
      } else if (partEl) {
        hit.part = partEl.dataset.part;
        light(null);
        const legs = (LEGS[hit.part] || []).map(l => l.h[0] === "R" ? "פס המינוס התחתון" : ltr(l.h)).join(", ");
        const extra = hit.part === "battery" ? ": נותנת לכרטיס חשמל דרך כבל ה-USB. במקומה אפשר לחבר את הכבל למחשב."
          : hit.part === "usb" ? ": הקצה הקטן בכרטיס, והקצה הגדול בסוללה. דרכו הכרטיס מקבל חשמל."
          : hit.part.startsWith("led-") ? " הרגל הארוכה (+) בשורה " + ltr("a") + ", והקצרה (−) בפס המינוס." : hit.part.startsWith("res-") ? " לנגד אין כיוון: אפשר להכניס אותו הפוך." : "";
        info.innerHTML = `<b>${PART_NAMES[hit.part]}</b>${legs ? ": הרגליים ב" + legs : hit.part === "esp" ? ": הרגליים בשורה " + ltr("j") + ", בחורים 1 עד 19" : ""}.${extra}`;
      } else return;
      if (update) update(t => check(t, hit));
    });
  };

  function check(t, hit) {
    if (t.group === "top") return !!hit.group && hit.group[0] === "T" && !hit.group.startsWith("air");
    if (t.group === "bottom") return !!hit.group && hit.group[0] === "B" && !hit.group.startsWith("BN") && !hit.group.startsWith("BP");
    if (t.group === "rail") return ["TN", "TP", "BN", "BP"].includes(hit.group);
    if (t.group) return hit.group === t.group;
    if (t.pin) return hit.pin === t.pin;
    if (t.wire) return hit.wire === t.wire;
    if (t.hole) return hit.hole === t.hole;
    return false;
  }

  // ----- רכיב: רגלי ה-ESP32 -----
  Widgets["esp-pins"] = (container, cfg, done, alreadyDone) => {
    const vb = [ESP.x0 - 1.2, AIR_Y - 1.0, ESP.x1 - ESP.x0 + 1.6, ROW_Y.j - AIR_Y + 2.0];
    container.innerHTML = `<div class="bb-wrap esp-only" dir="ltr"><svg viewBox="${vb.map(u).join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="רגלי ה-ESP32">${drawEsp("cat")}</svg></div>
      <div class="pin-legend">${Object.values(CAT).map(c => `<span><i style="background:${c.color}"></i>${c.name}</span>`).join("")}</div>
      <div class="bb-info" aria-live="polite">לחצו על רגל כדי לראות מה התפקיד שלה.</div>`;
    const info = container.querySelector(".bb-info");
    const update = cfg.tasks ? missionList(container, cfg.tasks, done, alreadyDone) : null;
    if (!cfg.tasks) done();
    let sel = null;
    container.querySelector("svg").addEventListener("click", e => {
      const pinEl = e.target.closest(".esp-pin");
      if (!pinEl) return;
      if (sel) sel.classList.remove("sel");
      sel = pinEl; sel.classList.add("sel");
      const label = pinEl.dataset.label, p = PIN_INFO[label];
      info.innerHTML = `<span class="sw" style="background:${CAT[p.cat].color}"></span> רגל ${ltr(label)} · ${CAT[p.cat].name}<br>${p.text}`;
      if (update) update(t => t.pin === label);
    });
  };

  // ----- עזר: שרטוט שלוחצים על החלקים שלו -----
  // items: [{ k, name, text, hit: [[x, y, רוחב, גובה], ...] }] — המלבנים שלוחצים עליהם, ביחידות של משבצת
  // bubble: להציג את ההסבר גם בבלון מעל החלק שנבחר
  function pickPicture(container, vb, inner, items, intro, cls = "", bubble = false) {
    container.innerHTML = `<div class="bb-wrap pick-wrap ${cls}" dir="ltr"><svg viewBox="${vb.map(u).join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(items.map(i => i.name).join(", "))}">${inner}
      ${items.map(it => `<g class="pick" data-k="${it.k}">${it.hit.map(([x, y, w, h]) => `<rect x="${u(x)}" y="${u(y)}" width="${u(w)}" height="${u(h)}" rx="6"/>`).join("")}</g>`).join("")}</svg>${bubble ? `<div class="pick-bubble" dir="rtl" hidden></div>` : ""}</div>
      <div class="pick-names">${items.map(it => `<button type="button" class="pick-btn" data-k="${it.k}">${it.name}</button>`).join("")}</div>
      <div class="bb-info" aria-live="polite">${intro}</div>`;
    const info = container.querySelector(".bb-info");
    const wrap = container.querySelector(".pick-wrap"), bub = container.querySelector(".pick-bubble");
    let current = null;
    // הבלון: מעל החלק, ואם אין מקום — מתחתיו. החץ מצביע על אמצע החלק
    function place() {
      if (!bub || !current) return;
      const g = wrap.querySelector(`.pick[data-k="${current.k}"]`);
      const wr = wrap.getBoundingClientRect(), r = g.getBoundingClientRect();
      bub.innerHTML = `<b>${current.name}</b><br>${current.text}`;
      bub.hidden = false;
      const bw = bub.offsetWidth, bh = bub.offsetHeight, cx = r.left + r.width / 2 - wr.left;
      const left = Math.max(4, Math.min(wr.width - bw - 4, cx - bw / 2));
      const above = r.top - wr.top - bh - 12 >= 0;
      const top = above ? r.top - wr.top - bh - 10 : Math.min(r.bottom - wr.top + 10, wr.height - bh);
      bub.classList.toggle("below", !above);
      bub.style.left = left + "px";
      bub.style.top = top + "px";
      bub.style.setProperty("--arrow", Math.max(14, Math.min(bw - 14, cx - left)) + "px");
    }
    if (bub) window.addEventListener("resize", place);
    container.addEventListener("click", e => {
      const el = e.target.closest("[data-k]");
      if (!el) {
        if (bub && e.target.closest(".pick-wrap")) bub.hidden = true;   // לחיצה על מקום ריק סוגרת את הבלון
        return;
      }
      const it = items.find(i => i.k === el.dataset.k);
      current = it;
      container.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("sel", x.dataset.k === it.k));
      info.innerHTML = `<b>${it.name}</b>: ${it.text}`;
      place();
    });
  }

  // ----- רכיב: החלקים של כרטיס ה-ESP32 -----
  Widgets["esp-parts"] = (container) => {
    const midY = (AIR_Y + ROW_Y.j) / 2, mx0 = ESP.x1 - 10.4, mx1 = ESP.x1 - 0.2;
    const items = [
      { k: "chip", name: "השבב ESP32", hit: [[mx0, midY - 3.5, mx1 - mx0 - 2.4, 7]],
        text: "המחשב עצמו: מעבד שמריץ את התוכנית, זיכרון, ורכיב רדיו ל-WiFi ול-Bluetooth. הכול מוסתר מתחת למכסה המתכת." },
      { k: "antenna", name: "אנטנה", hit: [[mx1 - 2.4, midY - 3.5, 2.4, 7]],
        text: "פס מתכת מפותל. דרכו הכרטיס שולח ומקבל אותות WiFi ו-Bluetooth." },
      { k: "pins", name: "רגליים (פינים)", hit: [[ESP.x0 + 0.2, AIR_Y - 0.6, ESP.x1 - ESP.x0 - 1.0, 2.0], [ESP.x0 + 0.2, ROW_Y.j - 1.4, ESP.x1 - ESP.x0 - 1.0, 2.0]],
        text: "38 רגליים, 19 בכל צד. ליד כל רגל מודפס השם שלה. דרכן מחברים לכרטיס רכיבים: נורה, לחצן, זמזם (באזר) או חיישן." },
      { k: "led", name: "נורה קטנה", hit: [[8.3, midY + 1.9, 1.0, 1.0]],
        text: `נורה קטנה (LED) שעל הכרטיס. בכרטיסים רבים היא מחוברת לרגל ${ltr("2")}, והתוכנית יכולה להדליק ולכבות אותה. בשיעור הזה נדליק אותה.` },
      { k: "usb", name: "שקע USB", hit: [[ESP.x0 - 1.0, midY - 1.1, 2.8, 2.2]],
        text: "לכאן מחברים את הכבל למחשב. דרכו הכרטיס מקבל חשמל, ודרכו נעביר אליו תוכניות." },
      { k: "serial", name: "שבב התקשורת", hit: [[5.0, midY - 1.2, 2.6, 2.4]],
        text: "מתרגם בין חיבור ה-USB של המחשב לבין השבב ESP32. בזכותו המחשב והכרטיס יכולים להעביר ביניהם תוכניות והודעות." },
      { k: "reg", name: "מייצב מתח", hit: [[8.0, midY - 2.8, 1.8, 1.2]],
        text: "מוריד את 5 הוולט שמגיעים מה-USB ל-3.3 וולט, המתח שהשבב ESP32 עובד בו." },
      { k: "en", name: "כפתור EN / RST", hit: [[ESP.x0 + 0.4, AIR_Y + 1.8, 4.0, 1.2]],
        text: "מאתחל את הכרטיס: התוכנית מתחילה לרוץ מההתחלה. בחלק מהכרטיסים כתוב עליו EN, ובחלק RST." },
      { k: "boot", name: "כפתור BOOT", hit: [[ESP.x0 + 0.4, ROW_Y.j - 3.0, 3.0, 1.2]],
        text: "משמש כשטוענים לכרטיס תוכנה חדשה מהמחשב (למשל את MicroPython עצמה). בעבודה רגילה לא לוחצים עליו." }
    ];
    pickPicture(container, [ESP.x0 - 1.2, AIR_Y - 1.0, ESP.x1 - ESP.x0 + 1.6, ROW_Y.j - AIR_Y + 2.0], drawEsp("board"), items,
      "לחצו על חלק בשרטוט, או על השם שלו, כדי לקרוא מה הוא עושה.", "esp-only");
  };

  // ----- רכיב: מה יש בערכה -----
  // כל החלקים זה ליד זה, באותו קנה מידה: משבצת אחת = 2.54 מ"מ (המרחק בין שני חורים בלוח)
  const WIRE_CM = 10;                             // אורך חוט בערכה, בס"מ
  Widgets["kit"] = (container) => {
    const at = (dx, dy, inner) => `<g transform="translate(${u(dx)} ${u(dy)})">${inner}</g>`;
    const cm = v => v / 0.254;                    // ס"מ ← משבצות
    const R = (x, y, w, h, fill, extra = "") => `<rect x="${u(x)}" y="${u(y)}" width="${u(w)}" height="${u(h)}" fill="${fill}" ${extra}/>`;
    // חוט: פין (או חור) בכל קצה, ראש פלסטיק שחור, והחוט עצמו
    const L = cm(WIRE_CM);
    const wire = (y, color, female) => {
      const x0 = 0.5, x1 = x0 + L, outline = color === "#f8fafc" ? `<path d="M${u(x0 + 7)} ${u(y)} Q${u(x0 + L / 2)} ${u(y + 0.8)} ${u(x1 - 7)} ${u(y)}" fill="none" stroke="#94a3b8" stroke-width="${u(0.4)}"/>` : "";
      return `${outline}<path d="M${u(x0 + 7)} ${u(y)} Q${u(x0 + L / 2)} ${u(y + 0.8)} ${u(x1 - 7)} ${u(y)}" fill="none" stroke="${color}" stroke-width="${u(0.28)}" stroke-linecap="round"/>
        ${R(x0, y - 0.12, 2.4, 0.24, "#d4a017")}${R(x0 + 2.2, y - 0.5, 5.4, 1.0, "#111827", 'rx="2"')}
        ${female ? R(x1 - 7.6, y - 0.5, 7.6, 1.0, "#111827", 'rx="2"') + `<circle cx="${u(x1 - 0.4)}" cy="${u(y)}" r="${u(0.18)}" fill="#64748b"/>`
                 : R(x1 - 7.6, y - 0.5, 5.4, 1.0, "#111827", 'rx="2"') + R(x1 - 2.4, y - 0.12, 2.4, 0.24, "#d4a017")}`;
    };
    const mm = ["#2563eb", "#16a34a", "#eab308", "#dc2626", "#1f2937", "#f8fafc"];
    const WY = 35;                                // השורה של החוטים
    // כבל USB: תקע USB-A (אל המחשב) משמאל, כבל קצר, תקע USB-C (אל הכרטיס) מימין
    const cable = `M${u(35.4)} ${u(26.5)} C${u(39)} ${u(26.5)} ${u(40)} ${u(28.2)} ${u(43)} ${u(28.2)} C${u(46)} ${u(28.2)} ${u(45)} ${u(26.5)} ${u(48.5)} ${u(26.5)}`;
    const usb = `${R(24.5, 25.6, 4.7, 1.8, "#cbd5e1", 'stroke="#64748b"')}${R(29.2, 24.9, 6.2, 3.2, "#e5e7eb", 'rx="4" stroke="#94a3b8"')}
      <path d="${cable}" fill="none" stroke="#94a3b8" stroke-width="${u(0.45)}"/><path d="${cable}" fill="none" stroke="#e5e7eb" stroke-width="${u(0.33)}"/>
      ${R(48.5, 25.3, 3.8, 2.4, "#e5e7eb", 'rx="4" stroke="#94a3b8"')}${R(52.3, 26.0, 2.6, 1.0, "#cbd5e1", 'rx="9" stroke="#64748b"')}`;

    const inner = at(0, 0, drawBreadboard(false, true))
      + at(37.5, 1 - ESP.y0, drawEsp("board"))
      + at(0.5 - SCR.x0, 21 - SCR.y0, drawScreen(""))
      + at(14.5 - BUZ.cx, 26.45 - BUZ.cy, drawBuzzer(""))
      + at(20.5 - BTN.cx, 26.45 - BTN.cy, drawButton(""))
      + usb
      + mm.map((c, i) => wire(WY + i * 1.2, c)).join("")
      + wire(WY + 7.4, "#8b5a2b", true);

    const items = [
      { k: "esp", name: "כרטיס ESP32", hit: [[37.0, 0.6, 23.1, 11.8]],
        text: "המחשב הקטן: מעבד, זיכרון ו-WiFi על כרטיס אחד. יש לו 38 רגליים, בשתי שורות של 19, ואליהן מחברים את שאר החלקים." },
      { k: "bb", name: "לוח חיבורים", hit: [[0.1, -0.2, 34.5, 18.7]],
        text: "לוח עם הרבה חורים. מתחת לחורים יש פסי מתכת שמחברים אותם, ולכן אפשר לחבר רכיבים זה לזה בלי הלחמה. בשלב הבא נראה איך זה עובד." },
      { k: "screen", name: "מסך", hit: [[0.2, 20.7, 11.3, 11.5]],
        text: "מסך קטן (OLED) עם 4 רגליים. התוכנית תכתוב ותצייר עליו." },
      { k: "buzzer", name: "זמזם (באזר)", hit: [[11.6, 23.5, 5.8, 5.9]],
        text: "משמיע צפצופים וצלילים לפי האותות שהתוכנית שולחת לו. יש לו רגל + ורגל −, ולכן חשוב באיזה כיוון מכניסים אותו." },
      { k: "button", name: "לחצן", hit: [[18.6, 23.5, 3.8, 5.9]],
        text: "לחצן קטן עם 4 רגליים. התוכנית יכולה לבדוק אם הוא לחוץ, ולהגיב." },
      { k: "usb", name: "כבל USB", hit: [[24.0, 24.4, 31.4, 4.6]],
        text: "מחבר את הכרטיס למחשב: בקצה הגדול תקע USB רגיל (אל המחשב), ובקצה הקטן תקע <span class=\"nw\">USB-C</span> (אל הכרטיס). בהתחלה הכבל רק מספק לכרטיס חשמל מהמחשב. בהמשך הוא גם מעביר נתונים: תוכניות מהמחשב אל הכרטיס, והודעות מהכרטיס אל המחשב." },
      { k: "mm", name: "6 חוטי זכר-זכר", hit: [[0, WY - 0.8, L + 1, 7.6]],
        text: "בשני הקצוות יש פין, שנכנס לחור בלוח. הצבעים: כחול, ירוק, צהוב, אדום, שחור ולבן. לחשמל לא משנה באיזה צבע החוט. אבל כולנו נחבר כל חיבור בחוט באותו צבע, וכך יהיה קל לעזור זה לזה ולמצוא טעויות." },
      { k: "mf", name: "חוט זכר-נקבה", hit: [[0, WY + 6.8, L + 1, 1.3]],
        text: "בקצה אחד פין, ובקצה השני חור. את החור מלבישים על רגל של ה-ESP32 שלא נמצאת בתוך הלוח." }
    ];
    pickPicture(container, [-0.5, -0.8, 61.4, 44.5], inner, items, "", "", true);   // ההוראה בכותרת העמוד (titleNote)
  };

  // ----- רכיב: מה יש בתוך הלחצן -----
  Widgets["button-inside"] = (container, cfg, done, alreadyDone) => {
    const tasks = cfg.tasks || [{ text: "לחצו על הלחצן והחזיקו (לחיצה על הכפתור העגול)", id: "press" }, { text: "סובבו את הלחצן ברבע סיבוב, ולחצו עליו שוב", id: "rotate" }];
    container.innerHTML = `<div class="btn-inside" dir="ltr"><svg viewBox="0 0 320 260" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="הלחצן מבפנים"></svg></div>
      <div class="btn-inside-ctrl"><button type="button" class="btn ghost small rot">⟳ סיבוב ברבע</button></div>
      <div class="bb-info" aria-live="polite"></div>`;
    const svg = container.querySelector("svg"), info = container.querySelector(".bb-info");
    const update = missionList(container, tasks, done, alreadyDone);
    let rotated = false, pressed = false, pressedRotated = false;

    function draw() {
      // שתי עמודות בלוח: קווים מקווקווים מתחת ללחצן
      const colX = rotated ? [65, 255] : [120, 200];   // העמודות שבהן הרגליים נמצאות
      let s = colX.map((x, i) => `<line x1="${x}" x2="${x}" y1="10" y2="250" stroke="${i ? "#1f2937" : "#2563eb"}" stroke-width="3" stroke-dasharray="6 6" opacity=".5"/>
        <text x="${x}" y="14" class="bi-col" fill="${i ? "#1f2937" : "#2563eb"}">${i ? "GND" : "G4"}</text>`).join("");
      s += `<g transform="rotate(${rotated ? 90 : 0} 160 135)">`;
      // רגליים: יוצאות מלמעלה ומלמטה
      [[120, 40], [200, 40], [120, 230], [200, 230]].forEach(([x, y]) => { s += `<rect x="${x - 8}" y="${y - 15}" width="16" height="30" rx="3" fill="#94a3b8"/>`; });
      s += `<rect x="85" y="55" width="150" height="160" rx="10" fill="#374151" stroke="#111827" stroke-width="3"/>`;
      // שני פסי המתכת
      const on = pressed ? "#0ea5e9" : "#cbd5e1";
      s += `<rect x="112" y="40" width="16" height="190" rx="4" fill="${on}" opacity=".95"/>`;
      s += `<rect x="192" y="40" width="16" height="190" rx="4" fill="${on}" opacity=".95"/>`;
      s += `<circle class="plunger" cx="160" cy="135" r="${pressed ? 40 : 44}" fill="${pressed ? "#1f2937" : "#111827"}" stroke="#6b7280" stroke-width="4"/>`;
      if (pressed) s += `<rect x="120" y="125" width="80" height="20" rx="5" fill="#0ea5e9"/>`;
      s += `</g>`;
      svg.innerHTML = s;
      const both = rotated;   // בסיבוב, כל פס מחבר את שתי העמודות
      if (both) info.innerHTML = `אחרי הסיבוב, כל פס מתכת עובר מעמודה לעמודה. עכשיו ${ltr("G4")} ו-${ltr("GND")} מחוברות <b>תמיד</b>, גם בלי ללחוץ, והתוכנית תחשוב שהלחצן לחוץ כל הזמן.`;
      else info.innerHTML = pressed
        ? `לוחצים: הגשר באמצע נוגע בשני הפסים, ועכשיו ${ltr("G4")} מחוברת ל-${ltr("GND")}. כך התוכנית יודעת שלחצו.`
        : `כל פס מתכת מחבר שתי רגליים באותה עמודה. כשלא לוחצים, אין חיבור בין העמודה של ${ltr("G4")} לעמודה של ${ltr("GND")}.`;
    }
    const plungerDown = e => {
      if (!e.target.closest(".plunger")) return;
      pressed = true; draw();
      if (rotated) pressedRotated = true;
      update(t => t.id === "press" || (t.id === "rotate" && pressedRotated));
    };
    const up = () => { if (pressed) { pressed = false; draw(); } };
    svg.addEventListener("pointerdown", plungerDown);
    svg.addEventListener("pointerup", up);
    svg.addEventListener("pointerleave", up);
    container.querySelector(".rot").addEventListener("click", () => { rotated = !rotated; draw(); });
    draw();
  };

  // ----- רכיב: חוט הזכר-נקבה: הופכים את הלוח -----
  // אנימציה בתלת-ממד: הלוח מסתובב חצי סיבוב ונוטה אל המסתכל, ואז רואים את שורת הרגליים שתלויה באוויר.
  // הרגליים מצוירות על "וילון" שתלוי מתחת לשורה שבאוויר (בניצב ללוח). לחיצה על הקצה עם החור מלבישה אותו על 3V3.
  // config: bb (ההגדרות של הלוח)
  Widgets["pin-side"] = (container, cfg, done, alreadyDone) => {
    container.innerHTML = `<div class="flip-ctrl"><button type="button" class="btn small flip-btn">🔄 הפכו שוב</button></div><div class="flip-board"></div>`;
    const holder = container.querySelector(".flip-board"), btn = container.querySelector(".flip-btn");
    Widgets["bb"](holder, Object.assign({ parts: "all", focus: ["mf"] }, cfg.bb || {}), () => {}, true);
    const info = holder.querySelector(".bb-info"), wrap = holder.querySelector(".bb-wrap"), svgEl = wrap.querySelector("svg");
    const update = missionList(container, [{ text: "לחצו על הקצה עם החור כדי להלביש אותו על הרגל 3V3", id: "on" }], done, alreadyDone);
    const vb = svgEl.getAttribute("viewBox").split(" ").map(v => +v / P);
    const CH = 8.6;                                          // גובה הווילון, במשבצות
    wrap.classList.add("flip-scene");
    wrap.insertAdjacentHTML("beforeend", `<div class="curtain"><svg viewBox="${u(vb[0])} 0 ${u(vb[2])} ${u(CH)}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg></div>`);
    const cur = wrap.querySelector(".curtain"), cs = cur.querySelector("svg");
    // הטקסט בווילון הפוך במראה, כי רואים את הווילון מהצד האחורי שלו
    const mtext = (x, y, t, cls) => `<text x="${u(x)}" y="${u(y)}" class="${cls}" transform="translate(${u(2 * x)} 0) scale(-1 1)">${t}</text>`;
    const x19 = COL_X(19), x1 = COL_X(1);
    let onPin = false, conY = 4.6;
    function draw() {
      let s = `<rect x="${u(x1 - 0.5)}" y="0" width="${u(x19 - x1 + 1)}" height="${u(1)}" fill="#111827"/>`;
      for (let c = 1; c <= 19; c++) s += `<rect x="${u(COL_X(c) - 0.13)}" y="${u(1)}" width="${u(0.26)}" height="${u(2.8)}" fill="#d4a017"/>`;
      if (!onPin) s += `<circle class="ps-pulse" cx="${u(x19)}" cy="${u(2.4)}" r="${u(1.1)}" fill="none" stroke="#0ea5e9" stroke-width="4"/>`;
      s += `<g class="tag"><rect x="${u(x19 - 3.6)}" y="${u(1.9)}" width="${u(2.2)}" height="${u(1)}" rx="4"/>${mtext(x19 - 2.5, 2.65, "3V3", "")}</g>`;
      s += `<g class="tag warn"><rect x="${u(x1 + 1.3)}" y="${u(1.9)}" width="${u(1.8)}" height="${u(1)}" rx="4"/>${mtext(x1 + 2.2, 2.65, "V5", "")}</g>`;
      const cb = conY + 2.4, d = `M${u(x19)} ${u(cb)} C${u(x19)} ${u(cb + 1.4)} ${u(x19 + 1.8)} ${u(cb + 1.4)} ${u(x19 + 1.8)} ${u(cb - 1)} S${u(ESP.x1 + 0.1)} ${u(1.2)} ${u(ESP.x1 + 0.1)} 0`;   // עולה מחוץ לכרטיס, לא דרכו
      s += `<path d="${d}" fill="none" stroke="#5b3a1a" stroke-width="${u(0.42)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#8b5a2b" stroke-width="${u(0.3)}" stroke-linecap="round"/>`;
      s += `<g class="ps-con"><rect x="${u(x19 - 1.4)}" y="${u(conY - 0.6)}" width="${u(2.8)}" height="${u(3.6)}" fill="transparent"/>
        <rect x="${u(x19 - 0.42)}" y="${u(conY)}" width="${u(0.84)}" height="${u(2.4)}" rx="3" fill="#111827" stroke="#8b5a2b" stroke-width="2"/></g>`;
      cs.innerHTML = s;
    }
    // הווילון תלוי מהשורה שבאוויר: המיקום שלו נמדד לפי הלוח שעוד לא הסתובב
    function place() {
      const w = svgEl.clientWidth, k = w / u(vb[2]), cst = getComputedStyle(wrap);   // ל-SVG אין offsetTop
      cur.style.left = parseFloat(cst.paddingLeft) + "px";
      cur.style.top = (parseFloat(cst.paddingTop) + u(AIR_Y - vb[1]) * k) + "px";
      cur.style.width = w + "px";
    }
    const say = h => { info.innerHTML = h; };
    let flipped = false;
    function flip(on) {
      flipped = on;
      place();
      wrap.classList.toggle("flipped", on);
      wrap.style.marginBottom = on ? -Math.round(wrap.offsetHeight * 0.2) + "px" : "";   // ראו flip-scene.flipped ב-board.css
      btn.textContent = on ? "🔄 הפכו בחזרה" : "🔄 הפכו את הלוח";
      say(on ? `הלוח מסתובב ונוטה אליכם. עכשיו רואים את מה שהכרטיס מסתיר מלמעלה: שורת הרגליים שתלויה באוויר. ${ltr("3V3")} בקצה, ובקצה השני ${ltr("V5")}. לחצו על הקצה עם החור.`
              : `מלמעלה רואים רק את השם ${ltr("3V3")}. הפין עצמו תלוי מתחת לכרטיס, ולכן הופכים את הלוח כדי לראות אותו.`);
    }
    function slide() {
      if (onPin || !flipped) return;
      onPin = true;
      const from = conY, to = 1.3, t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / 700);
        conY = from + (to - from) * (1 - Math.pow(1 - k, 3));
        draw();
        if (k < 1) requestAnimationFrame(step);
        else say(`הקצה עם החור מולבש על ${ltr("3V3")}, והפין שבקצה השני בחור ${ltr("g26")}. הופכים את הלוח בחזרה בזהירות, כדי שהחוט לא ייצא.`);
      };
      requestAnimationFrame(step);
      update(t => t.id === "on");
    }
    cs.addEventListener("click", e => { if (e.target.closest(".ps-con")) slide(); });
    btn.addEventListener("click", () => flip(!flipped));
    window.addEventListener("resize", place);
    draw(); flip(false);
    // האנימציה מתחילה לבד, כשהלוח נראה על המסך
    const io = new IntersectionObserver(es => {
      if (es.some(x => x.isIntersecting)) { io.disconnect(); setTimeout(() => flip(true), 900); }
    }, { threshold: 0.5 });
    io.observe(wrap);
  };
})();
