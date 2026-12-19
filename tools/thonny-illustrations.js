// מייצר את איורי ה-SVG של שיעורי Thonny (topics/thonny-*/images/*.svg). הרצה: node tools/thonny-illustrations.js .
const fs = require("fs"), path = require("path");
const ROOT = process.argv[2];
const F = "Segoe UI, Arial, sans-serif", M = "Consolas, Menlo, monospace";
const HI = "#0ea5e9";
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${F}">
<rect width="${w}" height="${h}" fill="#f8fafc"/>
${body}
</svg>
`;
// טקסט רגיל (משמאל לימין)
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 13}" fill="${o.fill || "#1f2937"}"${o.bold ? ' font-weight="700"' : ""}${o.mono ? ` font-family="${M}"` : ""}${o.anchor ? ` text-anchor="${o.anchor}"` : ""}>${esc(s)}</text>`;
// טקסט עברי: מיושר לימין, ב-x
const h = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 13}" fill="${o.fill || "#1f2937"}"${o.bold ? ' font-weight="700"' : ""} direction="rtl" text-anchor="start">${esc(s)}</text>`;
const rect = (x, y, w, hh, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${o.rx ?? 4}" fill="${o.fill || "#fff"}" stroke="${o.stroke || "#cbd5e1"}" stroke-width="${o.sw || 1}"/>`;
const hi = (x, y, w, hh) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="6" fill="none" stroke="${HI}" stroke-width="3"/>`;
// תווית הסבר צבעונית (עברית)
const tag = (x, y, s, color = HI) => { const w = s.length * 7.4 + 20; return `<g><rect x="${x - w}" y="${y - 16}" width="${w}" height="24" rx="12" fill="${color}"/>${h(x - 10, y + 1, s, { fill: "#fff", bold: true, size: 13 })}</g>`; };
// שם באנגלית, באפור. right: x הוא הקצה הימני
const en = (x, y, s, right, o = {}) => t(x, y, s, { size: 12, fill: "#64748b", anchor: right ? "end" : undefined, bold: o.bold });
// שורה בתפריט: עברית מיושרת לימין ב-xr, אנגלית באפור משמאל ב-xl
const bi = (xr, xl, y, he, eng, bold) => h(xr, y, he, { bold }) + en(xl, y, eng, false, { bold });
const win = (x, y, w, hh, title, o = {}) => `<g><rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="8" fill="#fff" stroke="#94a3b8" filter="url(#sh)"/>
<path d="M${x} ${y + 8}a8 8 0 0 1 8-8h${w - 16}a8 8 0 0 1 8 8v20h-${w}z" fill="#eef2f7"/>
${o.rtl ? h(x + w - 12, y + 19, title, { size: 12, fill: "#334155" }) : t(x + 12, y + 19, title, { size: 12, fill: "#334155" })}
${o.rtl ? t(x + 12, y + 19, "✕", { size: 12, fill: "#64748b" }) : t(x + w - 20, y + 19, "✕", { size: 12, fill: "#64748b" })}</g>`;
const defs = `<defs><filter id="sh" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity=".15"/></filter></defs>`;

// ----- חלון Thonny -----
function thonny({ w = 640, hh = 400, code = [], shell = [], files = true, hiPlay = false, status = "Local Python 3", tags = [] }) {
  const x = 10, y = 10, W = w - 20, H = hh - 20;
  let s = defs + win(x, y, W, H, "Thonny");
  // תפריט
  s += ["File", "Edit", "View", "Run", "Tools", "Help"].map((m, i) => t(x + 14 + i * 46, y + 46, m, { size: 12 })).join("");
  // סרגל כלים
  const ty = y + 66;
  s += rect(x + 14, ty - 10, 14, 18, { rx: 2 }) + rect(x + 36, ty - 8, 18, 14, { rx: 2, fill: "#fcd34d", stroke: "#b45309" });
  s += `<circle cx="${x + 78}" cy="${ty}" r="10" fill="#22c55e"/><path d="M${x + 74} ${ty - 5}l9 5-9 5z" fill="#fff"/>`;
  if (hiPlay) s += `<circle cx="${x + 78}" cy="${ty}" r="15" fill="none" stroke="${HI}" stroke-width="3"/>`;
  s += `<polygon points="${x + 104},${ty - 10} ${x + 112},${ty - 10} ${x + 118},${ty - 4} ${x + 118},${ty + 4} ${x + 112},${ty + 10} ${x + 104},${ty + 10} ${x + 98},${ty + 4} ${x + 98},${ty - 4}" fill="#dc2626"/>${t(x + 108, ty + 3, "STOP", { size: 6, fill: "#fff", anchor: "middle", bold: true })}`;
  const top = y + 84, bottom = y + H - 24, fw = files ? 170 : 0;
  // קבצים
  if (files) {
    s += rect(x + 8, top, fw - 8, bottom - top, { rx: 3 }) + t(x + 16, top + 18, "Files", { size: 12, bold: true });
    s += t(x + 16, top + 40, "This computer", { size: 11, fill: "#1d4ed8" });
    ["projects", "hello.py", "blink.py"].forEach((f, i) => s += t(x + 24, top + 60 + i * 18, (i ? "📄 " : "📁 ") + f, { size: 11 }));
  }
  // עורך
  const ex = x + fw + 8, ew = W - fw - 16, shellH = 110, eh = bottom - top - shellH - 8;
  s += rect(ex, top, ew, eh, { rx: 3 });
  s += `<rect x="${ex + 1}" y="${top + 1}" width="30" height="${eh - 2}" fill="#f1f5f9"/>`;
  for (let i = 0; i < Math.min(8, Math.floor((eh - 10) / 18)); i++) s += t(ex + 22, top + 20 + i * 18, i + 1, { size: 11, fill: "#94a3b8", mono: true, anchor: "end" });
  code.forEach((c, i) => s += t(ex + 40, top + 20 + i * 18, c, { size: 13, mono: true, fill: "#1e3a8a" }));
  // Shell
  const sy = top + eh + 8;
  s += rect(ex, sy, ew, shellH, { rx: 3 }) + t(ex + 8, sy + 16, "Shell", { size: 12, bold: true });
  shell.forEach((l, i) => s += t(ex + 10, sy + 38 + i * 18, l.s ?? l, { size: 12, mono: true, fill: l.fill || "#111827" }));
  // שורת מצב
  s += t(x + W - 12, y + H - 8, status, { size: 11, fill: "#475569", anchor: "end" });
  // תוויות
  const pos = { files: [x + fw - 4, top + 150], editor: [ex + ew - 8, top + eh - 14], shell: [ex + ew - 8, sy + shellH - 14], play: [x + 230, ty + 4], status: [x + W - 12, y + H - 34] };
  tags.forEach(([k, s2]) => s += tag(pos[k][0], pos[k][1], s2));
  return svg(w, hh, s);
}

const files = {
  "thonny-install/images/thonny-window.svg": thonny({ code: ['print("שלום")'], shell: [">>> "],
    tags: [["files", "הקבצים"], ["editor", "כאן כותבים קוד"], ["shell", "כאן מופיעות התוצאות"]] }),

  "thonny-install/images/hello.svg": thonny({ code: ['print("שלום")'], hiPlay: true, shell: [">>> %Run hello.py", "שלום", ">>> "],
    tags: [["play", "הרצה"], ["shell", "התוצאה"]] }),

  "thonny-install/images/setup.svg": svg(520, 300, defs + win(10, 10, 500, 280, "Setup - Thonny") +
    `<rect x="11" y="38" width="150" height="251" fill="#dbeafe"/>` + t(86, 160, "Th", { size: 54, bold: true, fill: "#1e3a8a", anchor: "middle" }) +
    t(180, 74, "Welcome to the Thonny", { size: 17, bold: true }) + t(180, 98, "Setup Wizard", { size: 17, bold: true }) +
    t(180, 132, "This will install Thonny on your computer.", { size: 12, fill: "#475569" }) +
    t(180, 152, "Click Next to continue.", { size: 12, fill: "#475569" }) +
    rect(300, 246, 92, 28, { fill: "#2563eb", stroke: "#1d4ed8" }) + t(346, 265, "Next >", { size: 13, fill: "#fff", anchor: "middle" }) +
    rect(402, 246, 92, 28) + t(448, 265, "Cancel", { size: 13, anchor: "middle" }) + hi(296, 242, 100, 36) +
    tag(392, 226, "לוחצים כאן")),

  // ----- מנהל התקן -----
  "thonny-board/images/usb-chip.svg": svg(560, 260, defs +
    `<rect x="70" y="40" width="440" height="180" rx="10" fill="#1e293b"/>` +
    // שורות רגליים
    Array.from({ length: 19 }, (_, i) => `<circle cx="${100 + i * 21}" cy="56" r="4" fill="#eab308"/><circle cx="${100 + i * 21}" cy="204" r="4" fill="#eab308"/>`).join("") +
    `<rect x="40" y="108" width="44" height="44" rx="4" fill="#cbd5e1" stroke="#64748b"/>` + t(62, 135, "USB", { size: 11, anchor: "middle", bold: true }) +
    `<rect x="120" y="104" width="52" height="52" rx="3" fill="#0f172a" stroke="#475569"/>` + t(146, 134, "CP2102", { size: 9, fill: "#e2e8f0", anchor: "middle" }) +
    hi(112, 96, 68, 68) +
    `<rect x="300" y="80" width="190" height="100" rx="4" fill="#cbd5e1" stroke="#94a3b8"/>` + t(395, 136, "ESP32", { size: 18, bold: true, fill: "#334155", anchor: "middle" }) +
    tag(250, 250, "השבב שמתרגם בין USB לכרטיס") + `<path d="M146 238v-70" stroke="${HI}" stroke-width="3" marker-end="url(#a)"/>` +
    `<defs><marker id="a" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${HI}"/></marker></defs>`),

  // ----- מסכי Windows: כל שם בעברית (מימין) ובאנגלית (באפור, משמאל), כי בחלק מהמחשבים Windows באנגלית -----
  "thonny-board/images/explorer-ext.svg": svg(620, 320, defs + win(10, 10, 600, 300, "סייר הקבצים · File Explorer", { rtl: true }) +
    h(590, 54, "תצוגה", { size: 13, bold: true }) + en(540, 54, "View", true) +
    rect(330, 62, 270, 42, { fill: "#fff", stroke: "#94a3b8" }) + h(588, 88, "הצג") + en(556, 88, "Show", true) + t(342, 88, "◂", { size: 13 }) +
    rect(20, 76, 310, 94, { fill: "#fff", stroke: "#94a3b8" }) +
    bi(300, 34, 100, "חלונית ניווט", "Navigation pane") +
    bi(300, 34, 126, "סיומות שמות קבצים", "File name extensions") + t(314, 126, "✓", { size: 14, bold: true, fill: "#15803d", anchor: "middle" }) +
    bi(300, 34, 152, "פריטים מוסתרים", "Hidden items") +
    hi(24, 110, 302, 24) +
    t(380, 216, "📄 slabvcp.cat", { size: 13 }) + t(380, 240, "⚙ slabvcp.inf", { size: 13, bold: true }) + t(380, 264, "📄 SLAB_License.txt", { size: 13 }) +
    hi(372, 224, 140, 24) + tag(340, 242, "הקובץ שמחפשים")),

  "thonny-board/images/inf-install.svg": svg(560, 290, defs + win(10, 10, 540, 270, "סייר הקבצים · File Explorer", { rtl: true }) +
    t(40, 70, "⚙ slabvcp.inf", { size: 13, bold: true }) + `<rect x="32" y="54" width="130" height="24" rx="3" fill="#bfdbfe" opacity=".6"/>` +
    rect(130, 80, 340, 150, { fill: "#fff", stroke: "#94a3b8" }) +
    bi(456, 146, 108, "פתח", "Open") + bi(456, 146, 138, "התקן", "Install", true) + bi(456, 146, 168, "העתק", "Copy") +
    `<line x1="140" y1="182" x2="460" y2="182" stroke="#e2e8f0"/>` + bi(456, 146, 208, "הצג אפשרויות נוספות", "Show more options") +
    hi(136, 120, 328, 26) + tag(470, 262, "קליק ימני ← התקן")),

  "thonny-board/images/devmgr-other.svg": svg(600, 300, defs + win(10, 10, 580, 280, "מנהל ההתקנים · Device Manager", { rtl: true }) +
    bi(566, 30, 60, "▸ מקלדות", "Keyboards") + bi(566, 30, 86, "▸ עכברים והתקני הצבעה אחרים", "Mice and other pointing devices") +
    bi(566, 30, 112, "▸ סוללות", "Batteries") + bi(566, 30, 138, "▾ התקנים אחרים", "Other devices", true) +
    t(170, 166, "CP2102 USB to UART Bridge Controller", { size: 13 }) +
    `<path d="M520 152l10 18h-20z" fill="#facc15" stroke="#a16207"/>` + t(520, 168, "!", { size: 12, bold: true, anchor: "middle" }) +
    hi(162, 148, 378, 26) + bi(566, 30, 200, "▸ מתאמי רשת", "Network adapters") + bi(566, 30, 226, "▸ צגים", "Monitors") +
    tag(440, 268, "סימן קריאה צהוב: חסר מנהל התקן")),

  "thonny-board/images/devmgr-update.svg": svg(600, 290, defs + win(10, 10, 580, 270, "מנהל ההתקנים · Device Manager", { rtl: true }) +
    bi(566, 30, 60, "▾ התקנים אחרים", "Other devices", true) +
    t(170, 88, "CP2102 USB to UART Bridge Controller", { size: 13 }) + `<rect x="162" y="72" width="378" height="24" rx="3" fill="#bfdbfe" opacity=".6"/>` +
    rect(200, 100, 330, 150, { fill: "#fff", stroke: "#94a3b8" }) +
    bi(516, 214, 128, "עדכן מנהל התקן", "Update driver", true) + bi(516, 214, 158, "השבת התקן", "Disable device") +
    bi(516, 214, 188, "הסר התקן", "Uninstall device") + `<line x1="210" y1="202" x2="520" y2="202" stroke="#e2e8f0"/>` + bi(516, 214, 232, "מאפיינים", "Properties") +
    hi(206, 110, 318, 26) + tag(190, 128, "קליק ימני")),

  "thonny-board/images/devmgr-ports.svg": svg(600, 260, defs + win(10, 10, 580, 240, "מנהל ההתקנים · Device Manager", { rtl: true }) +
    bi(566, 30, 60, "▸ עכברים והתקני הצבעה אחרים", "Mice and other pointing devices") + bi(566, 30, 86, "▸ צגים", "Monitors") +
    bi(566, 30, 112, "▾ יציאות (COM ו-LPT)", "Ports (COM & LPT)", true) +
    t(530, 140, "Silicon Labs CP210x USB to UART Bridge (COM4)", { size: 13, anchor: "end" }) +
    hi(476, 122, 60, 26) + bi(566, 30, 174, "▸ מתאמי רשת", "Network adapters") +
    tag(560, 222, "מספר היציאה של הכרטיס")),

  "thonny-board/images/shell-board.svg": svg(600, 190, defs + win(10, 10, 580, 170, "Shell") +
    t(24, 60, "MicroPython v1.29.0 on ESP32", { size: 13, mono: true, fill: "#475569" }) +
    t(24, 82, 'Type "help()" for more information.', { size: 13, mono: true, fill: "#475569" }) +
    t(24, 112, '>>> print("שלום מהכרטיס")', { size: 14, mono: true }) + t(24, 136, "שלום מהכרטיס", { size: 14, mono: true, fill: "#15803d" }) +
    t(24, 160, ">>> ", { size: 14, mono: true }) + hi(16, 120, 150, 24) + tag(580, 140, "התשובה מהכרטיס")),

  // ----- מצבים -----
  "thonny-modes/images/corner.svg": svg(560, 250, defs + win(10, 10, 540, 230, "Thonny") +
    rect(20, 44, 520, 160, { rx: 3 }) + t(36, 70, "...", { size: 14, fill: "#94a3b8" }) +
    rect(250, 82, 290, 100, { fill: "#fff", stroke: "#94a3b8" }) +
    t(264, 106, "Local Python 3", { size: 13 }) + t(264, 132, "MicroPython (ESP32) • COM5", { size: 13 }) + t(526, 132, "✓", { size: 13, anchor: "end", fill: "#15803d", bold: true }) +
    `<line x1="256" y1="144" x2="534" y2="144" stroke="#e2e8f0"/>` + t(264, 168, "Configure interpreter...", { size: 13 }) +
    t(538, 226, "MicroPython (ESP32) • COM5", { size: 12, anchor: "end", fill: "#475569" }) + hi(352, 210, 192, 24) +
    tag(300, 228, "לוחצים כאן")),

  "thonny-modes/images/turtle.svg": svg(420, 300, defs + win(10, 10, 400, 280, "Python Turtle Graphics") +
    `<rect x="160" y="100" width="100" height="100" fill="none" stroke="#16a34a" stroke-width="3"/>` +
    `<g transform="translate(160 200) rotate(-90)" fill="#16a34a"><ellipse cx="0" cy="0" rx="9" ry="7"/><circle cx="11" cy="0" r="4"/><circle cx="-4" cy="-8" r="3"/><circle cx="-4" cy="8" r="3"/><circle cx="5" cy="-8" r="3"/><circle cx="5" cy="8" r="3"/></g>` +
    tag(400, 270, "חלון חדש על המחשב")),

  "thonny-modes/images/machine-error.svg": svg(600, 170, defs + win(10, 10, 580, 150, "Shell") +
    t(24, 62, ">>> from machine import Pin", { size: 14, mono: true }) +
    t(24, 90, "Traceback (most recent call last):", { size: 13, mono: true, fill: "#dc2626" }) +
    t(24, 114, "ModuleNotFoundError: No module named 'machine'", { size: 13, mono: true, fill: "#dc2626" }) +
    hi(16, 98, 420, 24))
};

// ----- צילום רשימת הקבצים עם מסגרת מהבהבת סביב הקובץ ל-Windows רגיל (x64.exe) -----
{
  const png = fs.readFileSync(path.join(ROOT, "topics/thonny-install/images/assets.png")).toString("base64");
  files["thonny-install/images/assets-framed.svg"] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1198 514" width="1198" height="514" font-family="${F}">
<image href="data:image/png;base64,${png}" width="1198" height="514"/>
<rect x="14" y="296" width="1176" height="42" rx="8" fill="none" stroke="${HI}" stroke-width="6">
  <animate attributeName="stroke-opacity" values="1;0.2;1" dur="1.6s" repeatCount="indefinite"/>
  <animate attributeName="stroke-width" values="6;10;6" dur="1.6s" repeatCount="indefinite"/>
</rect>
<g><rect x="330" y="299" width="250" height="36" rx="18" fill="${HI}"/>
<text x="566" y="324" font-size="20" font-weight="700" fill="#fff" direction="rtl" text-anchor="start">למחשב Windows רגיל</text></g>
</svg>
`;
}

// ----- צילום חלון Files עם מסגרות: הקובץ במחשב, ומה שיש על הכרטיס -----
{
  const png = fs.readFileSync(path.join(ROOT, "topics/thonny-board/images/files-panes.png")).toString("base64");
  files["thonny-board/images/files-framed.svg"] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 278 324" width="278" height="324" font-family="${F}">
<image href="data:image/png;base64,${png}" width="278" height="324"/>
<rect x="14" y="168" width="106" height="20" rx="5" fill="none" stroke="${HI}" stroke-width="2.5"/>
<rect x="4" y="246" width="196" height="50" rx="5" fill="none" stroke="${HI}" stroke-width="2.5"/>
<g><rect x="126" y="168" width="72" height="20" rx="10" fill="${HI}"/><text x="162" y="182" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">במחשב יש</text></g>
<g><rect x="100" y="260" width="94" height="22" rx="11" fill="${HI}"/><text x="147" y="275" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">על הכרטיס אין</text></g>
</svg>
`;
}

// ----- המסך הקטן של הכרטיס -----
files["thonny-board/images/oled-hello.svg"] = svg(320, 210, defs +
  `<rect x="20" y="15" width="280" height="180" rx="12" fill="#1e3a8a"/><rect x="36" y="44" width="248" height="130" rx="4" fill="#020617"/>` +
  [100, 140, 180, 220].map(x => `<circle cx="${x}" cy="29" r="5" fill="#cbd5e1"/>`).join("") +
  t(46, 70, "HELLO WORLD", { size: 24, mono: true, bold: true, fill: "#7dd3fc" }));

// ----- הסרת גרסה ישנה: הגדרות ← אפליקציות מותקנות -----
files["thonny-install/images/uninstall.svg"] = svg(600, 300, defs + win(10, 10, 580, 280, "הגדרות · Settings", { rtl: true }) +
  bi(566, 30, 58, "אפליקציות › אפליקציות מותקנות", "Apps › Installed apps", true) +
  rect(30, 78, 540, 46, { fill: "#f8fafc" }) +
  `<rect x="528" y="88" width="28" height="28" rx="6" fill="#fff" stroke="#334155"/>` + t(542, 108, "Th", { size: 14, bold: true, anchor: "middle" }) +
  t(516, 98, "Thonny", { size: 14, bold: true, anchor: "end" }) + t(516, 116, "4.1", { size: 11, fill: "#64748b", anchor: "end" }) +
  t(56, 106, "⋯", { size: 20, bold: true, anchor: "middle" }) + hi(38, 86, 36, 30) +
  rect(40, 128, 280, 92, { fill: "#fff", stroke: "#94a3b8" }) +
  bi(306, 54, 158, "שנה", "Modify") + bi(306, 54, 196, "הסר התקנה", "Uninstall", true) + hi(46, 178, 268, 28) +
  tag(560, 196, "לוחצים על ⋯ ואז על הסר התקנה") +
  rect(30, 232, 540, 40, { fill: "#f8fafc" }) + t(516, 257, "...", { size: 14, fill: "#94a3b8", anchor: "end" }));

for (const [rel, s] of Object.entries(files)) {
  fs.writeFileSync(path.join(ROOT, "topics", rel), s);
  console.log(rel);
}
