# ball.py: change dx and dy at the start, and make the ball move up and down
# Needed on the card: card.py, pins.py, ssd1306.py. To stop: the red Stop button

from card import *

x = 64
y = 20
dx = 2
dy = 0
while True:
    oled.fill(0)
    oled.fill_rect(x, y, 6, 6, 1)
    oled.show()
    x = x + dx
    y = y + dy
    if x <= 0 or x >= 122:
        dx = -dx
    if y <= 0 or y >= 58:
        dy = -dy
