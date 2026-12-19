# lines.py: two lines. Change the numbers and make a big X
# Needed on the card: card.py, pins.py, ssd1306.py

from card import *

oled.fill(0)
oled.line(20, 10, 60, 40, 1)
oled.line(80, 30, 110, 30, 1)
oled.show()
