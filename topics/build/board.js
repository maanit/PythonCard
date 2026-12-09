// ===== שרטוטים לשיעור "הרכבת הכרטיס" =====
// לוח חיבורים (breadboard) עם ESP32, מסך, זמזם, לחצן וחוטים — הכול ב-SVG.
// הרכיבים:
//   Widgets["bb"]            — הלוח. config: parts, focus, explore, tasks, wires (שינויים לחוטים), caption
//   Widgets["esp-pins"]      — ה-ESP32 לבד, לחיצה על רגל מציגה את התפקיד שלה. config: tasks
//   Widgets["kit"]           — החלקים שבערכה
//   Widgets["button-inside"] — מה יש בתוך הלחצן. config: tasks (משימות קבועות: ללחוץ ולסובב)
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

  // רגלי ה-ESP32, משמאל לימין (חיבור ה-USB משמאל)
  const BOTTOM = ["CLK", "SD0", "SD1", "G15", "G2", "G0", "G4", "G16", "G17", "G5", "G18", "G19", "GND", "G21", "RX", "TX", "G22", "G23", "GND"];
  const TOP = ["V5", "CMD", "SD3", "SD2", "G13", "GND", "G12", "G14", "G27", "G26", "G25", "G33", "G32", "G35", "G34", "VN", "VP", "EN", "3V3"];

  const CAT = {
    used:    { color: "#f59e0b", name: "בשימוש בשיעור הזה" },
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
    "EN":  { cat: "special", text: "איפוס (Enable). כשמחברים אותה לאדמה, הכרטיס מתאפס. הכפתור EN שעל הכרטיס עושה בדיוק את זה." },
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
    "G23": { cat: "used", text: "GPIO 23. בשיעור הזה: החוט האדום מחבר אותה לרגל ה-+ של הזמזם. דרכה התוכנית משמיעה צלילים." }
  };

  // החוטים: מאיפה, לאן, ונקודת עזר לקימור
  const WIRES = {
    blue:   { color: "#2563eb", name: "החוט הכחול",       from: "h7",  to: "e1",  c: [3.6, 6.4],  role: "מחבר את G4 ללחצן" },
    green:  { color: "#16a34a", name: "החוט הירוק",       from: "h14", to: "g28", c: [23, 9.7] ,  role: "נתונים למסך: G21 אל SDA" },
    yellow: { color: "#eab308", name: "החוט הצהוב",       from: "h17", to: "g27", c: [24, 8.8] ,  role: "קצב למסך: G22 אל SCL" },
    red:    { color: "#dc2626", name: "החוט האדום",       from: "h18", to: "g22", c: [22, 7.0],   role: "צלילים: G23 אל רגל הפלוס של הזמזם" },
    black:  { color: "#1f2937", name: "החוט השחור",       from: "h13", to: "e3",  c: [11, 11.6],  role: "אדמה ללחצן: GND אל הצד השני של הלחצן" },
    white:  { color: "#f8fafc", name: "החוט הלבן",        from: "h19", to: "g25", c: [24, 7.9],   role: "אדמה למסך ולזמזם: GND אל עמודה 25" },
    mf:     { color: "#8b5a2b", name: "החוט הזכר-נקבה",   from: "T19", to: "g26", c: [33.5, -3],  role: "חשמל למסך: 3V3 אל VCC" }
  };
  const PART_NAMES = { esp: "כרטיס ה-ESP32", screen: "המסך", buzzer: "הזמזם", button: "הלחצן" };
  const LEGS = {
    esp:    [],
    screen: [{ h: "f25", t: "רגל GND של המסך" }, { h: "f26", t: "רגל VCC של המסך" }, { h: "f27", t: "רגל SCL של המסך" }, { h: "f28", t: "רגל SDA של המסך" }],
    buzzer: [{ h: "j22", t: "רגל הפלוס של הזמזם" }, { h: "j25", t: "רגל המינוס של הזמזם" }],
    button: [{ h: "a1", t: "רגל של הלחצן" }, { h: "d1", t: "רגל של הלחצן" }, { h: "a3", t: "רגל של הלחצן" }, { h: "d3", t: "רגל של הלחצן" }]
  };
  const TAGS = { esp: ["j1", "j19"], screen: ["f25", "f28"], buzzer: ["j22", "j25"], button: ["a1", "d3"] };

  // ----- עזרים -----
  function holeXY(id) {
    if (id[0] === "T") return [COL_X(+id.slice(1)), AIR_Y];
    return [COL_X(+id.slice(1)), ROW_Y[id[0]]];
  }
  function groupOf(id) {
    if (id.startsWith("R")) return id.split(":")[1];                       // פסים: R:TN:12
    if (id[0] === "T") return "air" + id.slice(1);
    return ("fghij".includes(id[0]) ? "T" : "B") + id.slice(1);
  }
  const ltr = s => `<b class="hole">${s}</b>`;
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  // ----- ציור: הלוח -----
  function drawBreadboard(holes) {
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
      if (c === 1 || c % 5 === 0 || holes) s += `<text x="${u(COL_X(c))}" y="${u((ROW_Y.f + ROW_Y.e) / 2 + 0.17)}" class="bb-num ${c === 1 || c % 5 === 0 ? "major" : ""}">${c}</text>`;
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
  function drawEsp(mode, cls = "") {
    const midY = (AIR_Y + ROW_Y.j) / 2;
    let s = `<g class="part ${cls}" data-part="esp">`;
    s += `<rect x="${u(ESP.x0 - 0.9)}" y="${u(midY - 1.0)}" width="${u(2.6)}" height="${u(2.0)}" rx="2" fill="#cbd5e1" stroke="#64748b"/>`;   // USB
    s += `<rect x="${u(ESP.x0)}" y="${u(ESP.y0)}" width="${u(ESP.x1 - ESP.x0)}" height="${u(ESP.y1 - ESP.y0)}" rx="${u(0.35)}" fill="#1f2937" stroke="#0f172a" stroke-width="1.5"/>`;
    s += `<rect x="${u(ESP.x0 - 0.9)}" y="${u(midY - 1.0)}" width="${u(1.8)}" height="${u(2.0)}" rx="2" fill="#cbd5e1" stroke="#64748b"/>`;
    // כפתורים EN ו-BOOT
    const btn = (y, t) => `<rect x="${u(ESP.x0 + 0.5)}" y="${u(y - 0.5)}" width="${u(1.1)}" height="${u(1.0)}" rx="2" fill="#e5e7eb"/><circle cx="${u(ESP.x0 + 1.05)}" cy="${u(y)}" r="${u(0.3)}" fill="#374151"/><text x="${u(ESP.x0 + 2.0)}" y="${u(y + 0.15)}" class="esp-small start">${t}</text>`;
    s += btn(AIR_Y + 2.4, "EN") + btn(ROW_Y.j - 2.4, "BOOT");
    // שבבים קטנים ונורה
    s += `<rect x="${u(5.2)}" y="${u(midY - 1.0)}" width="${u(2.2)}" height="${u(2.0)}" fill="#111827" stroke="#4b5563"/>`;
    s += `<rect x="${u(8.2)}" y="${u(midY - 2.6)}" width="${u(1.4)}" height="${u(0.8)}" fill="#111827" stroke="#4b5563"/>`;
    s += `<circle cx="${u(8.8)}" cy="${u(midY + 2.4)}" r="${u(0.25)}" fill="#38bdf8"/>`;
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
    if (text) s += `<text x="${u(SCR_CX)}" y="${u(ROW_Y.f + 4.9)}" class="scr-text">${text}</text>`;
    s += `<rect x="${u(SCR_CX - 2)}" y="${u(SCR.y1 - 1.5)}" width="${u(4)}" height="${u(0.9)}" rx="3" fill="#c2410c"/>`;
    ["GND", "VCC", "SCL", "SDA"].forEach((t, i) => {
      const x = COL_X(25 + i);
      s += `<rect x="${u(x - 0.3)}" y="${u(ROW_Y.f - 0.3)}" width="${u(0.6)}" height="${u(0.6)}" rx="1.5" fill="#d4a017" stroke="#a16207" stroke-width=".8"/>`;
      s += `<text x="${u(x)}" y="${u(ROW_Y.f + 1.0)}" class="scr-label">${t}</text>`;
    });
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

  // ----- ציור: חוט -----
  function drawWire(id, w, cls = "") {
    const [ax, ay] = holeXY(w.from), [bx, by] = holeXY(w.to);
    const c = w.c || [(ax + bx) / 2, (ay + by) / 2 + 3];
    const d = `M${u(ax)} ${u(ay)} Q${u(c[0])} ${u(c[1])} ${u(bx)} ${u(by)}`;
    const end = (x, y, female) => female
      ? `<rect x="${u(x - 0.38)}" y="${u(y - 0.75)}" width="${u(0.76)}" height="${u(1.5)}" rx="2" fill="#111827" stroke="${w.color}" stroke-width="2"/>`
      : `<rect x="${u(x - 0.3)}" y="${u(y - 0.3)}" width="${u(0.6)}" height="${u(0.6)}" rx="2" fill="#374151" stroke="${w.color === "#f8fafc" ? "#64748b" : w.color}" stroke-width="2"/>`;
    return `<g class="wire ${cls}" data-wire="${id}">
      <path class="wire-hit" d="${d}"/>
      <path class="wire-glow" d="${d}"/>
      <path d="${d}" fill="none" stroke="${w.color === "#f8fafc" ? "#64748b" : "#0f172a"}" stroke-width="${u(0.42)}" stroke-linecap="round" opacity="${w.color === "#f8fafc" ? 1 : 0.35}"/>
      <path d="${d}" fill="none" stroke="${w.color}" stroke-width="${u(0.3)}" stroke-linecap="round"/>
      ${end(ax, ay, w.from[0] === "T")}${end(bx, by, w.to[0] === "T")}</g>`;
  }

  function tag(id) {
    const [x, y] = holeXY(id);
    const below = id[0] === "T" ? false : "abcde".includes(id[0]) || id[0] === "f";
    const ty = below ? y + 1.05 : y - 1.05;
    const label = id[0] === "T" ? TOP[+id.slice(1) - 1] : id;
    const w = 0.42 * label.length + 0.5;
    return `<g class="tag"><rect x="${u(x - w / 2)}" y="${u(ty - 0.42)}" width="${u(w)}" height="${u(0.84)}" rx="4"/><text x="${u(x)}" y="${u(ty + 0.2)}">${label}</text></g>`;
  }

  // ----- תיאור של חור: מה מחובר אליו -----
  function describe(id, parts, wires) {
    const g = groupOf(id);
    const things = [];
    if (g[0] === "T" && parts.includes("esp")) {
      const c = +g.slice(1);
      if (c <= 19) things.push(`רגל ${ltr(BOTTOM[c - 1])} של ה-ESP32`);
    }
    parts.forEach(p => (LEGS[p] || []).forEach(l => { if (groupOf(l.h) === g) things.push(`${l.t} (${ltr(l.h)})`); }));
    Object.entries(wires).forEach(([wid, w]) => [w.from, w.to].forEach(h => { if (h[0] !== "T" && groupOf(h) === g) things.push(`${w.name} (${ltr(h)})`); }));
    const name = id.startsWith("R") ? `חור בפס ${id.includes("N") ? "−" : "+"}` : `החור ${ltr(id)}`;
    if (!things.length) return `${name}. אין עדיין שום דבר מחובר ${id.startsWith("R") ? "לפס הזה" : "לעמודה הזו"}.`;
    return `${name} מחובר ל: ${[...new Set(things)].join(" · ")}`;
  }

  // ----- רכיב: הלוח -----
  Widgets["bb"] = (container, cfg, done, alreadyDone) => {
    const parts = cfg.parts === "all" ? ["esp", "screen", "buzzer", "button"] : (cfg.parts || []);
    const wireIds = cfg.parts === "all" ? Object.keys(WIRES) : (cfg.wires || []);
    const wires = {};
    wireIds.forEach(id => { wires[id] = Object.assign({}, WIRES[id], (cfg.change || {})[id] || {}); });
    const focus = cfg.focus || [];
    const cls = id => focus.length ? (focus.includes(id) ? "focus" : "dim") : "";

    const vb = cfg.view || [-1.4, AIR_Y - 1.3, 36.3, BOARD.y1 - AIR_Y + 1.8];
    let svg = `<svg viewBox="${vb.map(u).join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(cfg.caption || "לוח החיבורים")}">`;
    svg += drawBreadboard(true);
    if (parts.includes("button")) svg += drawButton(cls("button"));
    if (parts.includes("screen")) svg += drawScreen(cls("screen"), cfg.screenText);
    if (parts.includes("esp")) svg += drawEsp("board", cls("esp"));
    if (parts.includes("buzzer")) svg += drawBuzzer(cls("buzzer"));
    Object.entries(wires).forEach(([id, w]) => { svg += drawWire(id, w, cls(id)); });
    focus.forEach(f => {
      if (wires[f]) { svg += tag(wires[f].from) + tag(wires[f].to); }
      else (TAGS[f] || []).forEach(h => { svg += tag(h); });
    });
    svg += `</svg>`;

    container.innerHTML = `<div class="bb-wrap" dir="ltr">${svg}</div>
      <div class="bb-info" aria-live="polite">${cfg.hint || (cfg.explore ? "לחצו על חור בלוח." : "לחצו על חור, רגל, רכיב או חוט כדי לראות מה הוא.")}</div>`;
    const svgEl = container.querySelector("svg");
    const info = container.querySelector(".bb-info");

    const update = cfg.tasks ? missionList(container, cfg.tasks, done, alreadyDone) : null;
    if (!cfg.tasks) done();

    function light(group) {
      svgEl.querySelectorAll(".bb-hole.hl").forEach(h => h.classList.remove("hl"));
      if (group) svgEl.querySelectorAll(`.bb-hole[data-g="${group}"]`).forEach(h => h.classList.add("hl"));
    }

    svgEl.addEventListener("click", e => {
      const hit = { hole: null, group: null, pin: null, wire: null, part: null };
      const wireEl = e.target.closest(".wire"), pinEl = e.target.closest(".esp-pin"), holeEl = e.target.closest(".bb-hole"), partEl = e.target.closest(".part");
      if (wireEl) {
        const w = wires[wireEl.dataset.wire];
        hit.wire = wireEl.dataset.wire;
        const fromName = w.from[0] === "T" ? `מהרגל ${ltr(TOP[+w.from.slice(1) - 1])} (בשורה שבאוויר)` : `מ-${ltr(w.from)}`;
        info.innerHTML = `<span class="sw" style="background:${w.color}"></span> <b>${w.name}</b>: ${fromName} אל ${ltr(w.to)}. ${w.role}.`;
        light(null);
      } else if (pinEl) {
        const label = pinEl.dataset.label, row = pinEl.dataset.pin[0], col = +pinEl.dataset.pin.slice(1);
        hit.pin = label;
        if (row === "B") { hit.group = "T" + col; light(hit.group); }
        else light(null);
        info.innerHTML = `רגל ${ltr(label)}: ${PIN_INFO[label].text}` + (row === "B" ? ` החורים ${ltr("f" + col)} עד ${ltr("i" + col)} מחוברים אליה.` : "");
      } else if (holeEl) {
        hit.hole = holeEl.dataset.h; hit.group = holeEl.dataset.g;
        light(hit.group);
        info.innerHTML = cfg.explore
          ? `${hit.hole.startsWith("R") ? "חור בפס" : "החור " + ltr(hit.hole)}. החורים שנדלקו מחוברים אליו מתחת ללוח.`
          : describe(hit.hole, parts, wires);
      } else if (partEl) {
        hit.part = partEl.dataset.part;
        light(null);
        const legs = (LEGS[hit.part] || []).map(l => ltr(l.h)).join(", ");
        info.innerHTML = `<b>${PART_NAMES[hit.part]}</b>${legs ? ": הרגליים בחורים " + legs : hit.part === "esp" ? ": הרגליים בשורה " + ltr("j") + ", בחורים 1 עד 19" : ""}.`;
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

  // ----- רכיב: מה יש בערכה -----
  Widgets["kit"] = (container) => {
    const box = (vb, inner, label) => `<svg viewBox="${vb.map(u).join(" ")}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${inner}</svg>`;
    const wireSvg = (color, female) => {
      const d = `M${u(1)} ${u(3)} C${u(4)} ${u(-1)} ${u(8)} ${u(5.5)} ${u(11)} ${u(1.5)}`;
      const male = (x, y) => `<rect x="${u(x - 0.7)}" y="${u(y - 0.35)}" width="${u(1.4)}" height="${u(0.7)}" rx="2" fill="#111827"/><rect x="${u(x - 1.3)}" y="${u(y - 0.1)}" width="${u(0.6)}" height="${u(0.2)}" fill="#d4a017"/>`;
      const maleR = (x, y) => `<rect x="${u(x - 0.7)}" y="${u(y - 0.35)}" width="${u(1.4)}" height="${u(0.7)}" rx="2" fill="#111827"/><rect x="${u(x + 0.7)}" y="${u(y - 0.1)}" width="${u(0.6)}" height="${u(0.2)}" fill="#d4a017"/>`;
      const fem = (x, y) => `<rect x="${u(x - 0.9)}" y="${u(y - 0.4)}" width="${u(1.8)}" height="${u(0.8)}" rx="2" fill="#111827"/><circle cx="${u(x + 0.6)}" cy="${u(y)}" r="${u(0.15)}" fill="#64748b"/>`;
      const stroke = color === "#f8fafc" ? `<path d="${d}" fill="none" stroke="#94a3b8" stroke-width="${u(0.32)}"/>` : "";
      return `${stroke}<path d="${d}" fill="none" stroke="${color}" stroke-width="${u(0.22)}" stroke-linecap="round"/>${male(1, 3)}${female ? fem(11, 1.5) : maleR(11, 1.5)}`;
    };
    const mm = ["#2563eb", "#16a34a", "#eab308", "#dc2626", "#1f2937", "#f8fafc"];
    const mmSvg = mm.map((c, i) => `<g transform="translate(0 ${u(i * 0.9)})">${wireSvg(c)}</g>`).join("");
    const usb = `<path d="M${u(2.5)} ${u(2)} C${u(6)} ${u(-1)} ${u(6)} ${u(6)} ${u(10)} ${u(3)}" fill="none" stroke="#e5e7eb" stroke-width="${u(0.5)}"/>
      <path d="M${u(2.5)} ${u(2)} C${u(6)} ${u(-1)} ${u(6)} ${u(6)} ${u(10)} ${u(3)}" fill="none" stroke="#94a3b8" stroke-width="1"/>
      <rect x="${u(0)}" y="${u(1.3)}" width="${u(2.6)}" height="${u(1.4)}" rx="2" fill="#f1f5f9" stroke="#94a3b8"/><rect x="${u(-0.9)}" y="${u(1.5)}" width="${u(1)}" height="${u(1)}" fill="#cbd5e1" stroke="#64748b"/>
      <rect x="${u(10)}" y="${u(2.5)}" width="${u(1.6)}" height="${u(1)}" rx="2" fill="#f1f5f9" stroke="#94a3b8"/><rect x="${u(11.5)}" y="${u(2.7)}" width="${u(0.6)}" height="${u(0.6)}" fill="#cbd5e1" stroke="#64748b"/>`;
    const items = [
      { svg: box([ESP.x0 - 1.2, AIR_Y - 1.0, ESP.x1 - ESP.x0 + 1.6, ROW_Y.j - AIR_Y + 2.0], drawEsp("board"), "ESP32"), name: "כרטיס ESP32", text: "המחשב הקטן. יש לו 38 רגליים, בשתי שורות." },
      { svg: box([0, -0.3, 34.8, 18.9], drawBreadboard(false), "לוח חיבורים"), name: "לוח חיבורים", text: "מחברים עליו רכיבים בלי הלחמה." },
      { svg: box([SCR.x0 - 0.3, SCR.y0 - 0.8, SCR.x1 - SCR.x0 + 0.6, SCR.y1 - SCR.y0 + 1.1], drawScreen(""), "מסך"), name: "מסך OLED", text: "מסך קטן עם 4 רגליים." },
      { svg: box([BUZ.cx - 3, BUZ.cy - 3, 6, 6], drawBuzzer(""), "זמזם"), name: "זמזם", text: "משמיע צפצופים. יש לו רגל + ורגל −." },
      { svg: box([BTN.cx - 2.6, BTN.cy - 2.6, 5.2, 5.2], drawButton(""), "לחצן"), name: "לחצן", text: "כפתור קטן עם 4 רגליים." },
      { svg: box([-1, -0.5, 14, 9], mmSvg, "חוטי זכר-זכר"), name: "6 חוטי זכר-זכר", text: "בשני הקצוות יש פין: כחול, ירוק, צהוב, אדום, שחור ולבן." },
      { svg: box([-1, -0.5, 14, 5], wireSvg("#8b5a2b", true), "חוט זכר-נקבה"), name: "חוט זכר-נקבה", text: "בקצה אחד פין, ובקצה השני חור." },
      { svg: box([-1.5, -0.5, 14.5, 5], usb, "כבל USB"), name: "כבל USB", text: "מחבר את הכרטיס למחשב ונותן לו חשמל." }
    ];
    container.innerHTML = `<div class="kit-grid">${items.map(it => `<div class="kit-card"><div class="kit-pic" dir="ltr">${it.svg}</div><b>${it.name}</b><span>${it.text}</span></div>`).join("")}</div>`;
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
      const on = pressed ? "#f59e0b" : "#cbd5e1";
      s += `<rect x="112" y="40" width="16" height="190" rx="4" fill="${on}" opacity=".95"/>`;
      s += `<rect x="192" y="40" width="16" height="190" rx="4" fill="${on}" opacity=".95"/>`;
      s += `<circle class="plunger" cx="160" cy="135" r="${pressed ? 40 : 44}" fill="${pressed ? "#1f2937" : "#111827"}" stroke="#6b7280" stroke-width="4"/>`;
      if (pressed) s += `<rect x="120" y="125" width="80" height="20" rx="5" fill="#f59e0b"/>`;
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
})();
