# ble_names_oled.py: כמו ble_names.py, ועל המסך כתוב ON YOUR CONSOLE (הרשימה מופיעה ב-Shell).
# צריך את החבילה ssd1306 על הכרטיס (Tools > Manage packages).
# הכרטיס מקשיב 5 שניות, ואז מדפיס ב-Shell רשימה: שם המכשיר, פס לפי עוצמת האות, וכמה הוא קרוב.
# רוב המכשירים לא משדרים את השם שלהם (טלפונים, ושעונים שמחוברים לטלפון). אז כתוב "בלי שם".
# את עוצמת האות מציגים כפס ולא כמספר, כי ליד עברית Thonny מציג -46 כ-46-.
# כל שורה מתחילה בעברית, כדי שכל השורות ייקראו מימין לשמאל, גם כשהשם באנגלית.

import bluetooth
import time
from machine import Pin, SoftI2C
from ssd1306 import SSD1306_I2C

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)
oled.text("ON YOUR CONSOLE", 0, 0)
oled.show()

ble = bluetooth.BLE()
ble.active(True)

devices = {}                                # כתובת -> [עוצמה, שם]


def get_name(adv):
    # השם מסתתר בתוך ההודעה שהמכשיר משדר
    i = 0
    while i + 1 < len(adv):
        size = adv[i]
        kind = adv[i + 1]
        if size == 0:
            break
        if kind == 8 or kind == 9:          # 8, 9 = כאן כתוב השם
            try:
                return bytes(adv[i + 2:i + 1 + size]).decode()
            except Exception:
                return ""
        i = i + 1 + size
    return ""


def found(event, data):
    if event == 5:                          # 5 = שמענו מכשיר
        addr = bytes(data[1])
        rssi = data[3]
        name = get_name(bytes(data[4]))
        if addr not in devices:
            devices[addr] = [rssi, ""]
        devices[addr][0] = max(devices[addr][0], rssi)
        if name:
            devices[addr][1] = name


def how_close(rssi):
    if rssi >= -60:
        return "קרוב מאוד"
    if rssi >= -75:
        return "קרוב"
    if rssi >= -90:
        return "רחוק"
    return "רחוק מאוד"


ble.irq(found)
print("מקשיבים 5 שניות...")
ble.gap_scan(5000, 30000, 30000, True)      # True = מבקשים מכל מכשיר גם את השם שלו
time.sleep(6)

items = sorted(devices.values(), reverse=True)   # מהקרוב לרחוק
print("נמצאו", len(items), "מכשירים:")
n = 1
for rssi, name in items:
    if name == "":
        name = "בלי שם"
    bar = "#" * max(1, (rssi + 105) // 5)        # פס: ככל שהאות חזק יותר, הפס ארוך יותר
    print("מכשיר", str(n) + ":", how_close(rssi), "|", bar, "|", name)
    n = n + 1
