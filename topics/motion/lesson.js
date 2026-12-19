// ===== שיעור 4: משהו זז =====
// המשך של ../draw/. תנועה = מוחקים, מציירים במקום אחר, מציגים. הקבצים: classroom/lesson4/. הרכיבים: motion.js.
// המהירות בסימולציה היא הערכה (כ-30 אלפיות שנייה לכל oled.show). על כרטיס אמיתי הקצב יכול להיות אחר.

LESSONS["motion"] = {
  title: "משהו זז",
  summary: "אתם יודעים להזיז ציור: מוחקים, מציירים במקום חדש ומציגים, שוב ושוב. שלטתם במהירות, החזרתם את הריבוע מקצה המסך, ובניתם משחק עם הלחצן.",
  steps: [
    { id: "film", title: "איך תמונה זזה?", footnotes: [
        { term: "הנפשה (Animation)", html: "תמונות עומדות שמתחלפות מהר, כך שנדמה לנו שמשהו זז." }
      ], blocks: [
      { type: "text", html: "סרט מצויר עשוי מתמונות עומדות<sup class=\"fn\">1</sup>. כאן יש 8 כאלה. עברו ביניהן לבד, ואז תנו להן להתחלף:" },
      { type: "widget", name: "mo-flip", gate: true, config: { tasks: [
        { text: "עברו אחת אחת על כל 8 התמונות", k: "hand" }, { text: "הריצו לאט, עד סוף הסרט", k: "slow" }, { text: "הריצו מהר", k: "fast" }] } },
      { type: "question", into: ".pc-panel", id: "film-q1", kind: "choice", question: "מה קורה באמת לנקודות של המסך בזמן שהריבוע \"זז\"?",
        choices: ["הן עוברות ממקום למקום", "הן נדלקות ונכבות, וכל אחת נשארת במקומה", "הן גדלות וקטנות"], answer: "הן נדלקות ונכבות, וכל אחת נשארת במקומה",
        explanation: "בכל תמונה דלוקות נקודות אחרות. כשהתמונות מתחלפות מהר, זה נראה לנו כמו תנועה." }
    ]},

    { id: "loop", title: "מוחקים, מציירים, מציגים", blocks: [
      { type: "text", html: "גם הכרטיס מחליף תמונות, בתוך לולאה. הריצו שורה אחר שורה, ועקבו אחרי <code dir=\"ltr\">x</code>:" },
      { type: "widget", name: "mo-steps", gate: true, config: { tasks: [
        { text: "הריצו סיבוב אחד, שורה אחר שורה", k: "one" }, { text: "המשיכו עד 3 סיבובים", k: "three" }] } },
      { type: "question", into: ".pc-panel", id: "loop-q1", kind: "number", question: "x מתחיל ב-0, ובכל סיבוב גדל ב-10. מה יהיה x אחרי 5 סיבובים שלמים?",
        answer: 50, hint: "השורה האחרונה בלולאה רצה 5 פעמים.",
        explanation: calcLines("5 סיבובים, ובכל אחד x גדל ב-10:", "\\(5 \\times 10 = 50\\)") }
    ]},

    { id: "trail", title: "נשאר שובל", blocks: [
      { type: "text", html: "השורה <code dir=\"ltr\">oled.fill(0)</code> מוחקת. מה קורה בלעדיה, או כשהיא במקום אחר?" },
      { type: "widget", name: "mo-run", gate: true, config: { id: "trail", tasks: [
        { text: "הוציאו את המחיקה (אין), וראו מה קורה", k: "none" }, { text: "שימו אותה לפני הלולאה. השובל נעלם?", k: "before" }, { text: "החזירו למקום שבו רואים ריבוע אחד", k: "in" }] } },
      { type: "question", into: ".pc-panel", id: "trail-q1", kind: "choice", question: "המחיקה הייתה לפני הלולאה, ובכל זאת נשאר שובל. למה?",
        choices: ["היא רצה פעם אחת, לפני שהיה מה למחוק", "היא מוחקת רק חצי מסך", "היא עובדת רק אחרי show"], answer: "היא רצה פעם אחת, לפני שהיה מה למחוק",
        explanation: "מה שכתוב לפני הלולאה רץ פעם אחת. כדי למחוק את הריבוע הקודם בכל סיבוב, המחיקה צריכה להיות בתוך הלולאה." }
    ]},

    { id: "move", title: "move.py: ריבוע זז", footnotes: [
        { term: "על הכרטיס", html: "הלולאה לא נגמרת לבד. עוצרים בכפתור העצירה האדום של Thonny. על הכרטיס צריכים להיות <code dir=\"ltr\">card.py</code>, <code dir=\"ltr\">pins.py</code> ו-<code dir=\"ltr\">ssd1306.py</code>, כמו ביישום <a href=\"../libraries/index.html\">ספריות</a>." }
      ], blocks: [
      { type: "text", html: "זו התוכנית המלאה. הריצו כאן, ואז העתיקו ל-Thonny והריצו על הכרטיס<sup class=\"fn\">1</sup>:" },
      { type: "widget", name: "mo-run", gate: true, config: { id: "move", tasks: [
        { text: "הריצו, וחכו שהריבוע יצא מהמסך", k: "out" }, { text: "חכו עד ש-x גדול מ-160", k: "far" }] } },
      { type: "question", into: ".pc-panel", id: "move-q1", kind: "choice", question: "למה הריבוע נעלם?",
        choices: ["התוכנית נעצרה", "x חזר ל-0", "הוא מצויר ב-x שאין במסך"], answer: "הוא מצויר ב-x שאין במסך",
        explanation: "הנקודה הימנית ביותר היא 127. התוכנית ממשיכה לרוץ ולצייר, אבל מחוץ למסך." }
    ]},

    { id: "speed", title: "speed.py: מהר ולאט", footnotes: [
        { term: "המתנה 0", html: "גם בלי המתנה הריבוע לא עובר ברגע. ל-<code dir=\"ltr\">oled.show()</code> לוקח זמן לשלוח למסך את כל הנקודות. הקצב על הכרטיס יכול להיות שונה מהקצב כאן." }
      ], blocks: [
      { type: "text", html: "שני מספרים קובעים את המהירות: כמה נקודות בכל צעד, וכמה שניות מחכים אחריו<sup class=\"fn\">1</sup>:" },
      { type: "widget", name: "mo-run", gate: true, config: { id: "speed", tasks: [
        { text: "עברו את המסך בפחות מ-2 שניות", k: "fast" }, { text: "עשו תנועה קופצנית: צעד גדול והמתנה ארוכה", k: "jumpy" }, { text: "עשו תנועה חלקה: צעד קטן והמתנה קצרה", k: "smooth" }] } },
      { type: "question", into: ".pc-panel", id: "speed-q1", kind: "number", question: "הצעד הוא 4. כמה צעדים צריך כדי לעבור 128 נקודות?",
        answer: 32, hint: "כמה פעמים 4 נכנס ב-128?", explanation: calcLines("מחלקים את הדרך בגודל הצעד:", "\\(128 \\div 4 = 32\\)") }
    ]},

    { id: "around", title: "around.py: חוזר מהצד השני", blocks: [
      { type: "text", html: "מוסיפים תנאי: אם <code dir=\"ltr\">x</code> עבר את 127, מחזירים אותו. (הורדנו את ההמתנה, כדי שהקוד יהיה קצר.)" },
      { type: "widget", name: "mo-run", gate: true, config: { id: "around", tasks: [
        { text: "הריצו, וחכו שהריבוע יחזור", k: "back" }, { text: "מצאו מספר שבו הוא נכנס לאט מהצד", k: "slide" }] } },
      { type: "question", into: ".pc-panel", id: "around-q1", kind: "choice", question: "הריבוע היה ברוחב 10. לאיזה x נחזיר ריבוע ברוחב 24, כדי שכולו ייכנס לאט?",
        choices: ["<span dir=\"ltr\">24</span>", "<span dir=\"ltr\">-24</span>", "<span dir=\"ltr\">-10</span>"], answer: "<span dir=\"ltr\">-24</span>",
        explanation: "x הוא הצד השמאלי של הריבוע. כדי שכל 24 הנקודות יהיו מחוץ למסך, מתחילים 24 נקודות לפני 0." }
    ]},

    { id: "bounce", title: "bounce.py: קופץ מהקיר", blocks: [
      { type: "text", html: "<code dir=\"ltr\">dx</code> הוא הצעד והכיוון: מספר חיובי הולך ימינה, ושלילי שמאלה. בקיר הופכים אותו:" },
      { type: "widget", name: "mo-run", gate: true, config: { id: "bounce", tasks: [
        { text: "הריצו. איפה הריבוע מסתובב?", k: "turn" }, { text: "מצאו מספר שבו הוא נוגע בקיר בדיוק", k: "exact" }] } },
      { type: "question", into: ".pc-panel", id: "bounce-q1", kind: "number", question: "ריבוע אחר, ברוחב 20. באיזה x הוא נוגע בקיר הימני?",
        answer: 108, hint: "x הוא הצד השמאלי של הריבוע. הצד הימני צריך להיות בסוף המסך.",
        explanation: calcLines("מרוחב המסך מורידים את רוחב הריבוע:", "\\(128 - 20 = 108\\)") }
    ]},

    { id: "ball", title: "ball.py: גם למעלה ולמטה", blocks: [
      { type: "text", html: "לגובה עושים אותו דבר, עם <code dir=\"ltr\">y</code> ו-<code dir=\"ltr\">dy</code>. כאן <code dir=\"ltr\">dy</code> מתחיל ב-0:" },
      { type: "widget", name: "mo-run", gate: true, config: { id: "ball", tasks: [
        { text: "גרמו לכדור לנוע באלכסון, עד שיפגע ברצפה", k: "diag" }, { text: "גרמו לו לנוע רק למעלה ולמטה", k: "down" }, { text: "עשו אלכסון תלול: dy גדול מ-dx", k: "steep" }] } },
      { type: "question", into: ".pc-panel", id: "ball-q1", kind: "choice", question: "לפני הפגיעה ברצפה <span dir=\"ltr\">dx = 2, dy = 1</span>. ומיד אחריה?",
        choices: ["<span dir=\"ltr\">dx = -2, dy = 1</span>", "<span dir=\"ltr\">dx = -2, dy = -1</span>", "<span dir=\"ltr\">dx = 2, dy = -1</span>"], answer: "<span dir=\"ltr\">dx = 2, dy = -1</span>",
        explanation: "הרצפה הופכת רק את הכיוון של הגובה. הכדור ממשיך ימינה, ועכשיו עולה." }
    ]},

    { id: "catch", title: "catch.py: לוחצים בזמן", footnotes: [
        { term: "while pressed(): pass", html: "מחכים עד שמשחררים את הלחצן. בלי זה, לחיצה אחת ארוכה נספרת הרבה פעמים." }
      ], blocks: [
      { type: "text", html: "עכשיו זה משחק. כאן רואים רק את החלק החדש בקוד<sup class=\"fn\">1</sup>, וכפתור ההעתקה מעתיק את כולו:" },
      { type: "widget", name: "mo-run", gate: true, config: { id: "catch", tasks: [
        { text: "הריצו, ולחצו פעם אחת כשהריבוע מחוץ למסגרת", k: "miss" }, { text: "עכשיו לחצו כשהוא בפנים: צברו 3 נקודות", k: "hit" }] } },
      { type: "question", into: ".pc-panel", id: "catch-q1", kind: "choice", question: "מקשים: המסגרת מתחילה ב-54 ורוחבה 20. איזה תנאי בודק שכל הריבוע (רוחב 10) בפנים?",
        choices: ["<span dir=\"ltr\">x &gt;= 54 and x &lt;= 64</span>", "<span dir=\"ltr\">x &gt;= 54 and x &lt;= 74</span>", "<span dir=\"ltr\">x &gt;= 49 and x &lt;= 69</span>"], answer: "<span dir=\"ltr\">x &gt;= 54 and x &lt;= 64</span>",
        explanation: calcLines("איפה המסגרת נגמרת:", "\\(54 + 20 = 74\\)", "x הוא הצד השמאלי של הריבוע, ולכן מורידים את הרוחב שלו:", "\\(74 - 10 = 64\\)") }
    ]},

    { id: "fix", title: "מה השתבש?", blocks: [
      { type: "text", html: "ארבע תוכניות עם תקלה. הסתכלו על המסך, קראו את הקוד, והתאימו תיקון:" },
      { type: "widget", name: "mo-fix", gate: true }
    ]},

    { id: "make", title: "התנועה שלכם", blocks: [
      { type: "text", html: "בחרו צורה, כיוון, צעד ומה קורה בקצה. הקוד נכתב לבד:" },
      { type: "widget", name: "mo-make", gate: true, config: { tasks: [
        { text: "שנו לפחות 3 דברים", k: "change" }, { text: "העתיקו את הקוד, והריצו אותו ב-Thonny", k: "copy" }] } }
    ]}
  ]
};
