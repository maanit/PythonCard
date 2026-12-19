# hello_screen.py: write on the screen
# Needed on the card: ssd1306.py
# The screen shows English letters only, up to 16 in a line

from machine import Pin, SoftI2C
from ssd1306 import SSD1306_I2C

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)

oled.fill(0)
oled.text("Hello!", 0, 0)
oled.text("I am ESP32", 0, 16)
oled.show()
