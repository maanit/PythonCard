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
    prev: [], next: "esp32-inside", keywords: ["CPU", "מעבד", "זיכרון", "RAM", "לוח אם", "קלט", "פלט", "ספק כוח", "ביט", "טלפון", "חומרה", "WiFi", "Bluetooth", "תקשורת"] },
  { id: "esp32-inside", title: "מה יש בתוך ה-ESP32", color: "#2563eb", steps: 12, ready: true,
    description: "נכנסים לכרטיס ולשבב: ליבות, שעון, RAM, פלאש, רגליים, רדיו, שבב USB ושינה עמוקה, ומשווים כל חלק לחלק במחשב.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="12" width="36" height="24" rx="3"/><path d="M10 30V18h4v10h4V18"/><rect x="22" y="16" width="16" height="16" rx="1"/><circle cx="30" cy="24" r="3"/></svg>`,
    prev: ["computer"], next: "hw-sw", keywords: ["ESP32", "WROOM", "מודול", "ליבה", "core", "MHz", "גביש", "RAM", "פלאש", "flash", "GPIO", "ADC", "WiFi", "Bluetooth", "אנטנה", "CP2102", "CH340", "UART", "שינה עמוקה", "deep sleep", "מיקרו-בקר"] },
  { id: "hw-sw", title: "חומרה, קושחה ותוכנה", color: "#0891b2", steps: 10, ready: true,
    description: "מה ההבדל בין חומרה, קושחה ותוכנה, מה עושה מערכת הפעלה, מה זה BIOS ו-UEFI, מה קורה כשמדליקים מחשב ואת ה-ESP32, ולמה צריך מנהלי התקן.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="32" height="8" rx="2"/><rect x="8" y="20" width="32" height="8" rx="2"/><rect x="8" y="32" width="32" height="8" rx="2"/></svg>`,
    prev: ["esp32-inside"], next: "electricity", keywords: ["חומרה", "תוכנה", "קושחה", "firmware", "hardware", "software", "מערכת הפעלה", "Windows", "Android", "BIOS", "UEFI", "ROM", "boot.py", "main.py", "BOOT", "מנהל התקן", "driver", "עדכון"] },
  { id: "electricity", title: "חשמל: מה צריך לדעת", color: "#10b981", steps: 13, ready: true,
    description: "מעגל סגור, מתח, זרם, התנגדות והספק, עם הדמיות שמשחקים בהן. מה זה קצר ואיזה נזק הוא עושה, והחשמל בבית.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M27 5 L12 27 h11 l-3 16 l16 -23 h-11 z"/></svg>`,
    prev: [], next: "build", keywords: ["מתח", "זרם", "התנגדות", "הספק", "וולט", "אמפר", "אוהם", "וואט", "נגד", "קצר", "מפסק", "לוח חשמל", "מעגל", "חוק אוהם", "סוללה", "GND"] },
  { id: "board-map", title: "איפה החור? השמות של החורים בלוח", color: "#0891b2", steps: 8, ready: true,
    description: "לכל חור בלוח החיבורים יש שם, כמו j13: אות לשורה ומספר לעמודה. מוצאים חורים, קוראים את השמות שלהם, ובודקים למה כל חור מחובר.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="8" width="36" height="32" rx="3"/><path d="M6 20h36M30 8v32"/><circle cx="30" cy="20" r="4" fill="#fff"/></svg>`,
    prev: [], next: "build", keywords: ["breadboard", "לוח חיבורים", "חור", "שורה", "עמודה", "אות", "מספר", "j13", "פס", "כתובת"] },
  { id: "build", title: "הרכבת הכרטיס", color: "#4e95d9", steps: 17, ready: true,
    description: "בונים מחשב קטן: ESP32, מסך, זמזם ולחצן על לוח חיבורים, ומבינים מה התפקיד של כל רגל.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="8" width="24" height="32" rx="3"/><path d="M6 14h6M6 20h6M6 26h6M6 32h6M36 14h6M36 20h6M36 26h6M36 32h6"/><rect x="18" y="14" width="12" height="10" rx="1"/></svg>`,
    prev: [], next: "thonny-install", keywords: ["breadboard", "לוח חיבורים", "מטריצה", "חוטים", "מסך", "זמזם", "לחצן", "GND", "3V3", "רגליים"] },
  { id: "build-center", title: "הרכבת הכרטיס: מהמרכז החוצה", color: "#4e95d9", steps: 15, ready: true,
    description: "אותה הרכבה, באותם חורים, בסדר שקל יותר לידיים: מתחילים מאמצע הלוח, ואת ה-ESP32 מכניסים בסוף.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="8" width="32" height="32" rx="3"/><circle cx="24" cy="24" r="3"/><path d="M24 17v-5M24 31v5M17 24h-5M31 24h5M21 14l3-3 3 3M21 34l3 3 3-3M14 21l-3 3 3 3M34 21l3 3-3 3"/></svg>`,
    prev: [], next: "thonny-install", keywords: ["breadboard", "לוח חיבורים", "מטריצה", "חוטים", "מסך", "זמזם", "לחצן", "GND", "3V3", "רגליים", "הרכבה", "סדר"] },
  { id: "thonny-install", title: "התקנת Thonny", color: "#6366f1", steps: 7, ready: true,
    description: "מורידים ומתקינים את Thonny, התוכנה שבה כותבים ומריצים פייתון, ומריצים שורה ראשונה.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M24 8v22M15 21l9 9 9-9M10 34v5h28v-5"/></svg>`,
    prev: [], next: "thonny-board", keywords: ["Thonny", "התקנה", "הורדה", "סביבת עבודה", "Shell", "Files", "print"] },
  { id: "thonny-board", title: "חיבור הכרטיס והתקנת חבילות", color: "#ec4899", steps: 15, ready: true,
    description: "מנהל התקן, בחירת הכרטיס ב-Thonny, התקנת MicroPython וחבילות על הכרטיס, והעלאת קבצים.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="10" width="20" height="28" rx="2"/><path d="M28 24h8M36 18v12h4V18z"/></svg>`,
    prev: ["thonny-install"], next: "thonny-modes", keywords: ["driver", "מנהל התקן", "COM", "CP2102", "CH340", "interpreter", "מפרש", "esptool", "חבילה", "ssd1306", "Manage packages", "lib", "Upload"] },
  { id: "thonny-modes", title: "עבודה עם הכרטיס ובלעדיו", color: "#14b8a6", steps: 8, ready: true,
    description: "מעבירים את Thonny בין עבודה על המחשב (Local Python 3) לעבודה על הכרטיס, ומה עושים כשהכרטיס לא מזוהה.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 18h24l-6-6M38 30H14l6 6"/></svg>`,
    prev: ["thonny-board"], next: "led-button", keywords: ["Local Python 3", "MicroPython", "מפרש", "interpreter", "port not found", "STOP", "turtle", "machine"] },
  { id: "led-button", title: "נורה ולחצן", color: "#0ea5e9", steps: 17, ready: true,
    description: "מדליקים נורות ומהבהבים, מחברים ללוח נורה כחולה ואדומה עם נגדים, וקוראים את הלחצן.",
    icon: `<svg viewBox="0 0 48 48" width="38" height="38" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 34h12M20 40h8M24 6a11 11 0 0 0-7 19.5c1.3 1.1 2 2.6 2 4.5h10c0-1.9.7-3.4 2-4.5A11 11 0 0 0 24 6z"/></svg>`,
    prev: ["build", "thonny-modes"], keywords: ["LED", "נורה", "לחצן", "Pin", "machine", "time", "sleep", "while", "if", "else", "PULL_UP", "נגד", "value"] }
];
