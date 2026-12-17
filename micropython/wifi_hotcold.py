# wifi_hotcold.py: גלאי WiFi "חם-קר" לכרטיס לפי "הרכבת הכרטיס"
# מסך ב-SDA=21, SCL=22. לחצן ב-4 (הצד השני ל-GND). זמזם ב-23.
# צריך את החבילה ssd1306 על הכרטיס (Tools > Manage packages).
# לא צריך סיסמה: הכרטיס רק מקשיב לרשתות, ולא מתחבר אליהן.
#
# איך משחקים:
# 1. הכרטיס סורק ומציג את הרשתות, מהחזקה לחלשה.
#    לחיצה קצרה: הרשת הבאה. לחיצה ארוכה (שנייה): בוחרים את הרשת.
# 2. חם-קר: הכרטיס סורק שוב ושוב. ככל שהנתב קרוב יותר, הפס ארוך
#    יותר והזמזם מצפצף יותר פעמים. לחיצה ארוכה: חזרה לרשימה.
#
# דלת יציאה: מחזיקים את הלחצן כשהכרטיס נדלק, והתוכנית לא מתחילה.

import network
from machine import Pin, PWM, SoftI2C
from ssd1306 import SSD1306_I2C
import time
import sys

button = Pin(4, Pin.IN, Pin.PULL_UP)      # לחוץ = 0
if button.value() == 0:                    # דלת היציאה
    print("WiFi: the button is pressed, not starting")
    sys.exit()

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)
buzzer = PWM(Pin(23))
buzzer.freq(1000)
buzzer.duty_u16(0)

wlan = network.WLAN(network.STA_IF)
wlan.active(True)


def show(lines, rssi=None):
    # כותבת עד 3 שורות, ומתחתן פס לפי עוצמת האות
    oled.fill(0)
    y = 0
    for s in lines:
        oled.text(s, 0, y)
        y = y + 12
    if rssi is not None:
        oled.fill_rect(0, 44, max(0, min(128, (rssi + 100) * 2)), 12, 1)
    oled.show()


def scan():
    # מחזירה רשימה של [שם, עוצמה], בלי כפילויות, מהחזקה לחלשה
    best = {}
    for net in wlan.scan():
        try:
            name = net[0].decode()
        except Exception:
            continue                       # שם שאי אפשר לקרוא
        if name == "":
            continue                       # רשת מוסתרת
        rssi = net[3]
        if name not in best or rssi > best[name]:
            best[name] = rssi
    nets = [[n, best[n]] for n in best]
    nets.sort(key=lambda x: x[1], reverse=True)
    return nets


def press():
    # מחכה שהלחצן ישתחרר. מחזירה 0 אם לא לחצו, 1 לקצרה, 2 לארוכה
    if button.value() == 1:
        return 0
    start = time.ticks_ms()
    while button.value() == 0:
        if time.ticks_diff(time.ticks_ms(), start) > 1000:
            show(["OK"])
            while button.value() == 0:
                time.sleep(0.02)
            return 2
        time.sleep(0.02)
    return 1


def beep(times):
    for b in range(times):
        buzzer.duty_u16(32768)
        time.sleep(0.05)
        buzzer.duty_u16(0)
        time.sleep(0.1)


def choose():
    # שלב 1: הרשימה. מחזירה את שם הרשת שבחרו
    show(["Scanning..."])
    nets = scan()
    while len(nets) == 0:
        show(["No networks", "Scanning again"])
        nets = scan()
    i = 0
    while True:
        name, rssi = nets[i]
        show([str(i + 1) + "/" + str(len(nets)) + "  " + str(rssi), name[:16]], rssi)
        p = press()
        if p == 1:
            i = (i + 1) % len(nets)
        if p == 2:
            return name
        time.sleep(0.05)


def hot_cold(name):
    # שלב 2: חם-קר, עד לחיצה ארוכה
    while True:
        rssi = -100                        # אם הרשת לא נמצאה
        for n, r in scan():
            if n == name:
                rssi = r
        show([name[:16], str(rssi)], rssi)
        beeps = (rssi + 90) // 10          # 0 רחוק, עד 6 צמוד לנתב
        beep(max(0, beeps))
        if press() == 2:
            return


while True:
    hot_cold(choose())
