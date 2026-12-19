# pixel.py: one dot on the screen
# Needed on the card: card.py, pins.py, ssd1306.py

from card import *

oled.fill(0)
oled.pixel(64, 32, 1)
oled.show()
