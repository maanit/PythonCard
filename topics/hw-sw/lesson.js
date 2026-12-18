// ===== שיעור: חומרה, קושחה ותוכנה =====
// המשך ל"מה יש בתוך ה-ESP32": חומרה ותוכנה, קושחה ועדכון קושחה, מערכת הפעלה, BIOS/UEFI, מה קורה כשמדליקים
// מחשב ואת ה-ESP32, ומנהלי התקן. בלי קוד לכתוב (רק קוד לקרוא).
// הרכיבים האינטראקטיביים נמצאים ב-layers.js (ומשתמשים בעזרים של ../esp32-inside/esp.js).

(function () {
  const CHIP = `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="9" y="9" width="22" height="22" rx="3" fill="#94a3b8" stroke="#334155" stroke-width="2"/>
    <path d="M14 4v5M20 4v5M26 4v5M14 31v5M20 31v5M26 31v5M4 14h5M4 20h5M4 26h5M31 14h5M31 20h5M31 26h5" stroke="#334155" stroke-width="2"/></svg>`;

  LESSONS["hw-sw"] = {
    title: "חומרה, קושחה ותוכנה",
    summary: "אתם יודעים מה ההבדל בין חומרה לתוכנה, מה זו קושחה ולמה לא מנתקים באמצע עדכון, מה עושה מערכת הפעלה ואיך היא מחלקת את הזמן, מה קורה כשמדליקים מחשב ואת ה-ESP32, ולמה צריך מנהלי התקן.",
    steps: [
      { id: "hw-sw", title: "חומרה ותוכנה", blocks: [
        { type: "text", html: "<b>חומרה</b> (Hardware): החלקים שאפשר לגעת בהם. <b>תוכנה</b> (Software): הוראות שאומרות לחומרה מה לעשות. מיינו:" },
        { type: "widget", name: "sort", gate: true, config: { cats: ["חומרה", "תוכנה"], hint: "אפשר לגעת בזה? אם כן, זו חומרה.", items: [
          { name: "מקלדת", icon: "⌨️", ans: ["חומרה"] },
          { name: "Thonny", icon: "🐍", ans: ["תוכנה"] },
          { name: "כרטיס ESP32", icon: CHIP, ans: ["חומרה"] },
          { name: "main.py", icon: "📄", ans: ["תוכנה"] },
          { name: "משחק בטלפון", icon: "🎮", ans: ["תוכנה"] },
          { name: "זמזם", icon: "🔊", ans: ["חומרה"] },
          { name: "Windows", icon: "🪟", ans: ["תוכנה"] },
          { name: "כבל USB", icon: "🔌", ans: ["חומרה"] }
        ]}},
        { type: "question", into: ".sorter", id: "hw-sw-q1", kind: "choice", question: "הורדתם משחק חדש לטלפון. מה השתנה בטלפון?",
          choices: ["החומרה", "התוכנה", "גם החומרה וגם התוכנה"], answer: "התוכנה",
          explanation: "הטלפון נשאר אותו טלפון. נוספו לו הוראות חדשות, כלומר תוכנה." }
      ]},

      { id: "same-hw", title: "אותה חומרה, תוכנה אחרת", blocks: [
        { type: "text", html: "על אותו כרטיס, עם אותה נורה ואותו לחצן, אפשר להריץ תוכניות שונות. נסו שלוש:" },
        { type: "widget", name: "programs", gate: true },
        { type: "question", into: ".pc-panel", id: "same-hw-q1", kind: "choice", question: "מה השתנה בין שלוש הפעמים?",
          choices: ["הכרטיס", "החוטים", "התוכנית"], answer: "התוכנית",
          explanation: "החומרה נשארה אותה חומרה. רק ההוראות השתנו, וההתנהגות של הכרטיס השתנתה איתן." }
      ]},

      { id: "firmware", title: "קושחה (Firmware)", blocks: [
        { type: "text", html: "<b>קושחה</b> היא תוכנה שנמצאת בתוך מכשיר, בזיכרון שלו, ומפעילה אותו. בדרך כלל לא רואים אותה, ומעדכנים אותה רק לפעמים." },
        { type: "widget", name: "cards-pick", gate: true, config: { need: 4, intro: "בכל המכשירים האלה יש קושחה. לחצו על מכשיר.", items: [
          { k: "remote", icon: "📺", name: "שלט של טלוויזיה", text: "יש בו שבב קטן. הקושחה שלו בודקת איזה כפתור נלחץ, ושולחת את הקוד שלו, ברוב השלטים באור אינפרא-אדום שהעין לא רואה." },
          { k: "wash", icon: "🧺", name: "מכונת כביסה", text: "הקושחה מפעילה את התוכניות: מתי להכניס מים, כמה לסובב, מתי לסחוט." },
          { k: "keyboard", icon: "⌨️", name: "מקלדת", text: "גם במקלדת יש שבב עם קושחה. היא מגלה איזה מקש נלחץ, ושולחת את המספר שלו למחשב." },
          { k: "router", icon: "📶", name: "נתב WiFi", text: "הקושחה מנהלת את הרשת בבית. מדי פעם יוצא לה עדכון, למשל כדי לתקן בעיות אבטחה." },
          { k: "pc", icon: "🖥️", name: "לוח אם של מחשב", text: "הקושחה של לוח האם נקראת UEFI (פעם: BIOS). היא רצה ראשונה כשמדליקים את המחשב. נכיר אותה בהמשך." },
          { k: "esp", icon: CHIP, name: "ESP32", text: "MicroPython, שמתקינים על הכרטיס, הוא הקושחה שלו. היא שמורה בפלאש, ומריצה את התוכניות שאתם כותבים." }
        ]}},
        { type: "question", into: ".pc-panel", id: "firmware-q1", kind: "choice", question: "מה ההבדל בין קושחה לבין תוכנית כמו <code>main.py</code>?",
          choices: ["קושחה מפעילה את המכשיר עצמו, ומעדכנים אותה רק לפעמים", "קושחה היא חומרה", "אין הבדל"], answer: "קושחה מפעילה את המכשיר עצמו, ומעדכנים אותה רק לפעמים",
          explanation: "שתיהן תוכנה. MicroPython (הקושחה) מתקינים פעם אחת, והוא מריץ את <code>main.py</code>, שאותו משנים כל הזמן." }
      ]},

      { id: "fw-update", title: "עדכון קושחה", blocks: [
        { type: "text", html: "מה קורה כשמעדכנים קושחה, ומה קורה אם העדכון נקטע באמצע?" },
        { type: "widget", name: "fw-update", gate: true },
        { type: "question", into: ".pc-panel", id: "fw-update-q1", kind: "choice", question: "למה כשמעדכנים טלפון כתוב \"אל תכבו את המכשיר\"?",
          choices: ["כי העדכון ימחק את התמונות", "כי המסך עלול להישרף", "כי עדכון שנקטע עלול להשאיר את המכשיר בלי תוכנה שמפעילה אותו"], answer: "כי עדכון שנקטע עלול להשאיר את המכשיר בלי תוכנה שמפעילה אותו",
          explanation: "הקושחה הישנה נמחקת, והחדשה עוד לא נכתבה עד הסוף. ב-ESP32 תוכנית ההתקנה שב-ROM מצילה את המצב, אבל לא בכל מכשיר יש דרך כזו." }
      ]},

      { id: "os", title: "מערכת הפעלה", blocks: [
        { type: "text", html: "<b>מערכת הפעלה</b> היא התוכנה שמנהלת את המחשב, ומריצה את כל התוכנות האחרות." },
        { type: "widget", name: "layers", gate: true },
        { type: "question", into: ".pc-panel", id: "os-q1", kind: "choice", question: "מה מהבאים הוא מערכת הפעלה?",
          choices: ["Android", "Thonny", "Chrome"], answer: "Android",
          explanation: "Android היא מערכת ההפעלה של הרבה טלפונים. Thonny ו-Chrome הן תוכנות שרצות על מערכת הפעלה." }
      ]},

      { id: "time", title: "מערכת ההפעלה מחלקת את הזמן", blocks: [
        { type: "text", html: "במחשב פתוחות הרבה תוכנות, וליבות יש רק כמה. איך כולן רצות? נניח שיש ליבה אחת:" },
        { type: "widget", name: "timeslice", gate: true },
        { type: "question", into: ".pc-panel", id: "time-q1", kind: "choice", question: "למה נראה שכל התוכנות רצות יחד, גם כשיש ליבה אחת?",
          choices: ["כי כל תוכנה רצה על מסך אחר", "כי מערכת ההפעלה מחליפה ביניהן מהר מאוד", "כי הן לא צריכות את הליבה"], answer: "כי מערכת ההפעלה מחליפה ביניהן מהר מאוד",
          explanation: "כל תוכנה מקבלת את הליבה לזמן קצר מאוד. ההחלפות מהירות כל כך, שלא רואים את העצירות. כשיש כמה ליבות, כמה תוכנות באמת רצות באותו רגע." }
      ]},

      { id: "uefi", title: "BIOS ו-UEFI", footnotes: [
        { term: "BIOS", html: "Basic Input/Output System. השם הישן של הקושחה של לוח האם. היום יש במחשבים UEFI, אבל הרבה אנשים עדיין קוראים לה BIOS." }
      ], blocks: [
        { type: "text", html: "מי מפעיל את מערכת ההפעלה? הקושחה של לוח האם: <b>UEFI</b> (פעם: BIOS<sup class=\"fn\">1</sup>)." },
        { type: "widget", name: "pc-boot", gate: true },
        { type: "question", into: ".pc-panel", id: "uefi-q1", kind: "choice", question: "איפה שמורה קושחת ה-UEFI?",
          choices: ["בדיסק, יחד עם Windows", "ב-RAM", "בשבב זיכרון על לוח האם"], answer: "בשבב זיכרון על לוח האם",
          explanation: "ה-UEFI עבד גם בלי הדיסק, כי הוא שמור בשבב על לוח האם. ב-RAM הוא לא יכול להיות: ה-RAM ריק כשמדליקים את המחשב." }
      ]},

      { id: "esp-boot", title: "כשמדליקים את ה-ESP32", footnotes: [
        { term: "ROM", html: "Read Only Memory: זיכרון שאפשר רק לקרוא ממנו. מה שכתוב בו נקבע במפעל, ואי אפשר למחוק אותו." }
      ], blocks: [
        { type: "text", html: "גם ב-ESP32 יש סדר הדלקה. בשבב יש ROM<sup class=\"fn\">1</sup>, ובו התוכנית הראשונה שרצה. סדרו את השלבים:" },
        { type: "widget", name: "order", gate: true, config: {
          title: "ESP32",
          items: ["מגיע חשמל מה-USB", "התוכנית שב-ROM רצה", "היא טוענת מהפלאש את MicroPython", "MicroPython מריץ את boot.py", "MicroPython מריץ את main.py"],
          side: { title: "מחשב", items: ["מגיע חשמל מספק הכוח", "ה-UEFI רץ משבב על לוח האם", "הוא טוען מהדיסק את Windows", "Windows עולה", "התוכנות שלכם רצות"] },
          done: "✓ זה הסדר. בפשטות: ב-ESP32 יש עוד שלב קטן באמצע, וזה דומה מאוד למחשב."
        }},
        { type: "question", into: ".ord-cols", id: "esp-boot-q1", kind: "choice", question: "מה קורה כשמחזיקים את לחצן BOOT בזמן שהכרטיס מתאתחל?",
          choices: ["main.py נמחק", "התוכנית שב-ROM מחכה לקושחה חדשה", "ה-WiFi נדלק"], answer: "התוכנית שב-ROM מחכה לקושחה חדשה",
          explanation: "התוכנית שב-ROM לא מפעילה את MicroPython, אלא מחכה שהמחשב ישלח קושחה חדשה. כך מתקינים קושחה, גם כשהקושחה שבפלאש לא עובדת. בהרבה כרטיסים Thonny עושה את זה לבד, בלי ללחוץ." }
      ]},

      { id: "driver", title: "מנהלי התקן", blocks: [
        { type: "text", html: "כדי ש-Thonny ידבר עם הכרטיס, מתקינים מנהל התקן לשבב ה-USB (ביישום <a href=\"../thonny-board/index.html\">חיבור הכרטיס</a>). אבל לא רק הכרטיס צריך מנהל התקן:" },
        { type: "widget", name: "driver", gate: true },
        { type: "question", into: ".pc-panel", id: "driver-q1", kind: "choice", question: "באיזו שכבה נמצא מנהל ההתקן?",
          choices: ["בחומרה: הוא רכיב בתוך המכשיר", "במערכת ההפעלה", "בתוכנות: הוא חלק מ-Thonny"], answer: "במערכת ההפעלה",
          explanation: "מנהל ההתקן מותקן במערכת ההפעלה. כך כל התוכנות יכולות להשתמש במכשיר, בלי לדעת איך בדיוק הוא בנוי. לפעמים Windows מתקין אותו לבד, ולפעמים צריך להתקין אותו." }
      ]},

      { id: "summary", title: "סיכום: מי זה מי", blocks: [
        { type: "text", html: "התאימו כל מושג לדוגמה שלו." },
        { type: "widget", name: "match", gate: true, config: {
          title: ["מושג", "דוגמה"],
          left: ["חומרה", "תוכנה", "מערכת הפעלה", "קושחה", "מנהל התקן", "ROM"],
          right: ["מעבד, מקלדת, כרטיס ESP32", "Thonny, משחק, main.py", "Windows, Android", "UEFI במחשב, MicroPython ב-ESP32", "תוכנה שמלמדת את Windows לדבר עם CP2102", "זיכרון שאי אפשר למחוק, עם התוכנית הראשונה"],
          done: "✓ התאמתם את כולם. בכל מחשב, גדול או קטן, יש חומרה, ועליה שכבות של תוכנה: קושחה, ולפעמים מערכת הפעלה, ותוכנות."
        }}
      ]}
    ]
  };
})();
