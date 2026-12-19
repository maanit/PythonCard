# frame_text.py: put the word in the middle of the frame. Each letter is 8 x 8
# Needed on the card: card.py, pins.py, ssd1306.py

from card import *

oled.fill(0)
oled.rect(24, 20, 80, 24, 1)
oled.text("HELLO", 0, 0, 1)
oled.show()
