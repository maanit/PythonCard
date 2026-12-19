# bounce.py: the square turns around too late. Fix the number 127
# Needed on the card: card.py, pins.py, ssd1306.py. To stop: the red Stop button

from card import *

x = 0
dx = 2
while True:
    oled.fill(0)
    oled.fill_rect(x, 27, 10, 10, 1)
    oled.show()
    x = x + dx
    if x <= 0 or x >= 127:
        dx = -dx
        beep(800, 20)
