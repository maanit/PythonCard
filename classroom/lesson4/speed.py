# speed.py: change STEP and WAIT. How fast is the square?
# Needed on the card: card.py, pins.py, ssd1306.py. To stop: the red Stop button

from card import *

STEP = 2
WAIT = 0.02

x = 0
while True:
    oled.fill(0)
    oled.fill_rect(x, 27, 10, 10, 1)
    oled.show()
    x = x + STEP
    time.sleep(WAIT)
