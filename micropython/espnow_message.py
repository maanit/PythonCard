# espnow_message.py: שליחת הודעה מכרטיס לכרטיס (ESP-NOW)
# מסך ב-SDA=21, SCL=22. לחצן ב-4 (הצד השני ל-GND). זמזם ב-23.
# צריך את החבילה ssd1306 על הכרטיס (Tools > Manage packages).
# לא צריך רשת WiFi, נתב או סיסמה: הכרטיסים מדברים ישר זה עם זה.
#
# מריצים את אותה תוכנית על שני כרטיסים.
# - כשהתוכנית מתחילה, המסך מציג את הכתובת (MAC) של הכרטיס.
# - לחיצה על הלחצן שולחת את ההודעה MESSAGE.
# - כשמגיעה הודעה, הזמזם מצפצף והמסך מציג אותה.
#
# PEER = "" : ההודעה נשלחת לכל הכרטיסים שבסביבה (Broadcast).
# כדי לשלוח רק לכרטיס אחד, כותבים ב-PEER את הכתובת שעל המסך שלו,
# למשל PEER = "a1b2c3d4e5f6".
#
# דלת יציאה: מחזיקים את הלחצן כשהכרטיס נדלק, והתוכנית לא מתחילה.

import network
import espnow
import binascii
from machine import Pin, PWM, SoftI2C
from ssd1306 import SSD1306_I2C
import time
import sys

# --- אפשר לשנות ---
MESSAGE = "Hi!"          # עד 16 תווים באנגלית, כדי שייכנס בשורה במסך
PEER = ""                # הכתובת של הכרטיס השני, או "" לכולם

button = Pin(4, Pin.IN, Pin.PULL_UP)      # לחוץ = 0
if button.value() == 0:                    # דלת היציאה
    print("ESP-NOW: the button is pressed, not starting")
    sys.exit()

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)
buzzer = PWM(Pin(23))
buzzer.freq(1500)
buzzer.duty_u16(0)

# --- הרדיו ---
wlan = network.WLAN(network.STA_IF)
wlan.active(True)                          # מדליקים את הרדיו (בלי להתחבר לרשת)
e = espnow.ESPNow()
e.active(True)

my_mac = binascii.hexlify(wlan.config("mac")).decode()
print("My address:", my_mac)

if PEER == "":
    peer = b"\xff\xff\xff\xff\xff\xff"     # הכתובת "לכולם"
else:
    peer = binascii.unhexlify(PEER.replace(":", ""))
e.add_peer(peer)


def show(lines):
    oled.fill(0)
    y = 0
    for s in lines:
        oled.text(s, 0, y)
        y = y + 12
    oled.show()


def beep(times):
    for b in range(times):
        buzzer.duty_u16(32768)
        time.sleep(0.08)
        buzzer.duty_u16(0)
        time.sleep(0.08)


def home(last=""):
    show(["My address:", my_mac, "", "Button = send", last])


home()
sent = 0
while True:
    # --- שולחים ---
    if button.value() == 0:
        sent = sent + 1
        ok = e.send(peer, MESSAGE)
        if PEER == "":
            home("Sent to all " + str(sent))
        elif ok:
            home("Received " + str(sent))   # הכרטיס השני אישר שקיבל
        else:
            home("Not received")            # אין תשובה: כתובת לא נכונה, או שהוא כבוי
        while button.value() == 0:          # מחכים שישחררו את הלחצן
            time.sleep(0.02)

    # --- מקבלים ---
    host, msg = e.recv(50)                  # מחכים להודעה עד 50 אלפיות שנייה
    if msg:
        try:
            text = msg.decode()
        except Exception:
            text = "?"
        sender = binascii.hexlify(host).decode()
        show(["Message from", sender, "", text[:16]])
        beep(2)
        time.sleep(2)
        home()
