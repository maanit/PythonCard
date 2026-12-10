// ===== רשימת היישומים באתר =====
// כדי להוסיף יישום: מוסיפים כאן אובייקט, ויוצרים לו תיקייה topics/<id>/ עם index.html, lesson.js ו-images/
// ready: false → הכרטיס יוצג כ"בקרוב".
// prev: יישומים שכדאי ללמוד קודם. next: היישום הבא (קישור בסוף השיעור).
// steps: מספר העמודים בשיעור (לפס ההתקדמות בדף הבית). מעדכנים כשמוסיפים עמודים.
// keywords: מילים נוספות שהחיפוש ימצא (לא חובה)

const TOPICS = [
  { id: "computer", title: "מה יש בתוך מחשב", color: "#8b5cf6", steps: 9, ready: true,
    description: "מעבד, זיכרון, לוח אם, קלט, פלט ומקור כוח: מה יש בתוך מחשב, בטלפון ובכרטיס ה-ESP32.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="14" width="20" height="20" rx="2"/><rect x="20" y="20" width="8" height="8"/><path d="M19 8v6M24 8v6M29 8v6M19 34v6M24 34v6M29 34v6M8 19h6M8 24h6M8 29h6M34 19h6M34 24h6M34 29h6"/></svg>`,
    prev: [], next: "electricity", keywords: ["CPU", "מעבד", "זיכרון", "RAM", "לוח אם", "קלט", "פלט", "ספק כוח", "ביט", "טלפון", "חומרה", "WiFi", "Bluetooth", "תקשורת"] },
  { id: "electricity", title: "חשמל: מה צריך לדעת", color: "#10b981", steps: 12, ready: true,
    description: "מעגל סגור, מתח, זרם, התנגדות והספק, עם הדמיות שמשחקים בהן. גם קצר, טור ומקביל, ולמה ל-LED צריך נגד.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M27 5 L12 27 h11 l-3 16 l16 -23 h-11 z"/></svg>`,
    prev: [], next: "build", keywords: ["מתח", "זרם", "התנגדות", "הספק", "וולט", "אמפר", "אוהם", "וואט", "נגד", "LED", "קצר", "טור", "מקביל", "מעגל", "חוק אוהם", "סוללה", "GND"] },
  { id: "build", title: "הרכבת הכרטיס", color: "#f59e0b", steps: 15, ready: true,
    description: "בונים מחשב קטן: ESP32, מסך, זמזם ולחצן על לוח חיבורים, ומבינים מה התפקיד של כל רגל.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="8" width="24" height="32" rx="3"/><path d="M6 14h6M6 20h6M6 26h6M6 32h6M36 14h6M36 20h6M36 26h6M36 32h6"/><rect x="18" y="14" width="12" height="10" rx="1"/></svg>`,
    prev: [], next: "blink", keywords: ["breadboard", "לוח חיבורים", "מטריצה", "חוטים", "מסך", "זמזם", "לחצן", "GND", "3V3", "רגליים"] },
  { id: "blink", title: "נורה מהבהבת", color: "#0ea5e9", steps: 3, ready: true,
    description: "התוכנית הראשונה על ה-ESP32: מדליקים ומכבים נורה.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 34h12M20 40h8M24 6a11 11 0 0 0-7 19.5c1.3 1.1 2 2.6 2 4.5h10c0-1.9.7-3.4 2-4.5A11 11 0 0 0 24 6z"/></svg>`,
    prev: [], keywords: ["LED", "Pin", "machine", "time", "sleep"] }
];
