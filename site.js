// ===== הגדרות האתר: דפים, ואילו יישומים מוצגים בכל דף =====
// pages  — דפי האתר, לפי הסדר בתפריט העליון. topics: היישומים בדף, לפי הסדר.
// hidden — יישומים מוסתרים: לא מופיעים באף דף.

const SITE = {
  "pages": [
    { "id": "start", "title": "צעדים ראשונים", "topics": ["computer", "units", "esp32-inside", "hw-sw", "electricity", "build", "build-center", "thonny-install", "thonny-board", "thonny-files", "thonny-modes", "pin-map", "py-mp", "first-programs", "libraries", "draw", "motion", "led-button", "i2c-scan", "wifi-scan"] }
  ],
  "hidden": ["board-map"],
  "external": { "swonhw": "../SWonHW/" }
};
