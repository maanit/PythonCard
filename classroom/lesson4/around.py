# around.py: the square comes back. Change the last number: make it enter slowly
# Needed on the card: card.py, pins.py, ssd1306.py. To stop: the red Stop button

from card import *

x = 0
while True:
    oled.fill(0)
    oled.fill_rect(x, 27, 10, 10, 1)
    oled.show()
    x = x + 2
    if x > 127:
        x = 0
