# card.py: הכנת הרכיבים של הכרטיס, ופקודות קצרות
# שומרים על הכרטיס (MicroPython device), ליד pins.py ו-ssd1306.py
# בכל תוכנית: from card import *

from machine import Pin, PWM, SoftI2C
import time
from pins import *     # המספרים של הרגליים

# --- הרכיבים ---
button = Pin(BUTTON_PIN, Pin.IN, Pin.PULL_UP)   # לחוץ = 0

buzzer = PWM(Pin(BUZZER_PIN))
buzzer.duty_u16(0)                              # שקט בהתחלה

i2c = SoftI2C(sda=Pin(SDA_PIN), scl=Pin(SCL_PIN))
try:
    from ssd1306 import SSD1306_I2C
    oled = SSD1306_I2C(128, 64, i2c)
    oled.fill(0)
    oled.show()
except ImportError:
    oled = None
    print("ssd1306.py is missing: upload it to the card, or Tools > Manage packages > ssd1306")
except OSError:
    oled = None
    print("Screen not found: check the green, yellow, 3V3 and GND wires")


# --- פעולות עזר ---
def pressed():
    """True כשהלחצן לחוץ"""
    return button.value() == 0


def beep(freq=1000, ms=100):
    """צליל בתדר freq (הרץ) למשך ms אלפיות שנייה"""
    buzzer.freq(freq)
    buzzer.duty_u16(32768)
    time.sleep_ms(ms)
    buzzer.duty_u16(0)


def show(text, x=0, y=0):
    """מנקה את המסך ומציג טקסט"""
    if oled:
        oled.fill(0)
        oled.text(text, x, y)
        oled.show()
