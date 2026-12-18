# ble_name_oled.py: כמו ble_name.py, ועל המסך כתוב DISCOVER ME והשם.
# צריך את החבילה ssd1306 על הכרטיס (Tools > Manage packages).
import bluetooth
from machine import Pin, SoftI2C
from ssd1306 import SSD1306_I2C

NAME = "YourName"                    # כתבו כאן שם באנגלית
print(NAME)

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)
oled.text("DISCOVER ME", 0, 0)
oled.text(NAME, 0, 16)
oled.show()
 
ble = bluetooth.BLE()
ble.active(True)
ble.gap_advertise(100000, bytes([len(NAME) + 1, 9]) + NAME.encode())
