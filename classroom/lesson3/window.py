# window.py: a window in a full rectangle. Why can't we see it? Fix the color
# Needed on the card: card.py, pins.py, ssd1306.py

from card import *

oled.fill(0)
oled.fill_rect(34, 7, 60, 50, 1)
oled.fill_rect(54, 22, 20, 20, 1)
oled.show()
