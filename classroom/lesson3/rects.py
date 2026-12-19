# rects.py: a rectangle: x, y, width, height. For a full one: fill_rect
# Needed on the card: card.py, pins.py, ssd1306.py

from card import *

oled.fill(0)
oled.rect(10, 8, 30, 30, 1)
oled.show()
