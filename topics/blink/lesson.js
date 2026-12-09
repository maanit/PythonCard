// ===== שיעור: נורה מהבהבת =====
// יישום לדוגמה, כדי לבדוק שהמנוע עובד. התוכן עוד לא עבר אישור.

LESSONS["blink"] = {
  title: "נורה מהבהבת",
  summary: "כתבתם תוכנית ראשונה בפייתון שמדליקה ומכבה נורה על ה-ESP32.",
  steps: [
    { id: "b1", title: "מה זה ESP32?", blocks: [
      { type: "text", html: "<b>ESP32</b> הוא מחשב קטן על כרטיס אחד. אפשר לכתוב לו תוכניות בשפה <b>MicroPython</b>, גרסה של פייתון לכרטיסים קטנים." },
      { type: "text", html: "לכרטיס יש <b>רגליים</b> (פינים). לכל רגל יש מספר, ואפשר לחבר אליה נורה, כפתור או חיישן." },
      { type: "question", id: "b1q1", kind: "choice", question: "באיזו שפה נכתוב תוכניות ל-ESP32 באתר הזה?", choices: ["MicroPython", "Scratch", "Excel"], answer: "MicroPython",
        hint: "קראו שוב את הפסקה הראשונה.", explanation: "MicroPython היא גרסה של פייתון שמתאימה לכרטיסים קטנים." }
    ]},
    { id: "b2", title: "מדליקים נורה", blocks: [
      { type: "text", html: "בכרטיסים רבים יש נורה קטנה שמחוברת לרגל 2. התוכנית הזו מדליקה אותה:" },
      { type: "code", code: `
from machine import Pin

led = Pin(2, Pin.OUT)
led.on()` },
      { type: "question", id: "b2q1", kind: "choice", question: "איזו שורה מדליקה את הנורה?", choices: ["led.on()", "from machine import Pin", "led = Pin(2, Pin.OUT)"], answer: "led.on()",
        hint: "on באנגלית: דלוק.", explanation: "השורה <code>led = Pin(2, Pin.OUT)</code> רק מגדירה את הרגל. <code>led.on()</code> מדליקה." }
    ]},
    { id: "b3", title: "נורה מהבהבת", blocks: [
      { type: "text", html: "כדי שהנורה תהבהב, מדליקים, מחכים, מכבים, מחכים, וחוזרים שוב ושוב:" },
      { type: "code", code: `
from machine import Pin
import time

led = Pin(2, Pin.OUT)
while True:
    led.on()
    time.sleep(0.5)
    led.off()
    time.sleep(0.5)` },
      { type: "question", id: "b3q1", kind: "number", question: "כמה פעמים בשנייה הנורה נדלקת בתוכנית הזו?", answer: 1,
        hint: "הדלקה אחת וכיבוי אחד לוקחים יחד 0.5 + 0.5 שניות.", explanation: "סיבוב אחד של הלולאה לוקח שנייה אחת, ובכל סיבוב הנורה נדלקת פעם אחת." }
    ]}
  ]
};
