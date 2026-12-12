<div dir="rtl">

# PythonCard: הנחיות לעבודה על הפרויקט

ההנחיות המשותפות לכל הפרויקטים (תשתית, מצבי ניהול והערות, פדגוגיה, עיצוב, סגנון, בדיקות לפני סיום) נמצאות ב-`../CLAUDE.md`. כאן רק מה שייחודי ל-PythonCard.

אתר הדרכה לתכנות כרטיס **ESP32** ב-**MicroPython**. המנוע הועתק מ-MyMath.

## מבנה
- `engine.json` — ההגדרות של הפרויקט למנוע המשותף. קובצי המנוע ב-`js/` וב-`css/style.css` נוצרים מ-`dev/engine` ולא עורכים אותם כאן (ראו `../CLAUDE.md`). עיצוב ייחודי לפרויקט: `css/project.css`.
- `js/` — המנוע: `lesson.js` (כולל בלוק `code`), `practice.js`, `widgets.js`, `site.js`, `search.js`, `notes.js`, `progress.js`, `data-source.js`, `approvals.js`, `admin-approvals.js`, `file-save.js`.
- מפתחות השמירה בדפדפן מתחילים ב-`pycard-`.
- `tools/thonny-illustrations.js` — האיורים של מסכי Thonny.
- **חסר:** דף ניהול (`admin.html`) כמו ב-MyMath וב-SWonHW, וכפתור בו ליצירת הקובץ לגוגל סייט.

## בלוקים בשיעור
`text`, `big` (`small`, `color`), `tip` (`warn: true` — אזהרה באדום ובאותיות גדולות), `example`, `image`, `question` (`kind`: `choice`, `multi`, `number`, `open`), `widget`, ו-`code`:
```js
{ type: "code", title: "לא חובה", code: `
from machine import Pin
led = Pin(2, Pin.OUT)` }
```

## פדגוגיה ייחודית
- התנסות לפני תשובה = קודם מריצים קוד על הכרטיס (או מסתכלים על התוצאה), ואחר כך שואלים.
- שינוי קטן בכל פעם: בכל עמוד משנים שורה או שתיים בקוד הקודם.

## דיוק טכני
- כל קוד באתר צריך לרוץ על ESP32 עם MicroPython. כשלא בטוחים — לבדוק בתיעוד הרשמי של MicroPython ל-ESP32.
- מספרי רגליים (פינים) משתנים בין כרטיסים. כשהקוד תלוי ברגל מסוימת (למשל הנורה המובנית ברגל 2), לכתוב את זה במפורש.
- חומרה שמחברים: לציין רכיבים, נגדים וחיבורים, ולהזהיר לפני חיבור שעלול לשרוף רכיב.

## יישום חדש
ליצור `topics/<id>/` לפי `topics/blink/`, ולהוסיף ל-`topics/topics.js` ול-`site.js` (אחרי אישור רשימת העמודים, לפי ההנחיות המשותפות).

## גרסה לגוגל סייט (קובץ אחד)
`node tools/build-single.js` בונה את כל האתר לקובץ `dist/pythoncard.html`. הכלי רק קורא את קבצי האתר. אחרי כל שינוי באתר בונים מחדש ומדביקים שוב.

</div>
