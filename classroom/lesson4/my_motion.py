# my_motion.py: your own motion. Paste your code from the app here
# Needed on the card: card.py, pins.py, ssd1306.py. To stop: the red Stop button

from card import *

x = 0
while True:
    oled.fill(0)

    # Draw here, and use x

    oled.show()
    x = x + 2
