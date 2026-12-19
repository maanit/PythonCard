# catch.py: a game. Press the button when the square is in the frame
# Needed on the card: card.py, pins.py, ssd1306.py. To stop: the red Stop button

from card import *

x = 0
dx = 2
score = 0
while True:
    oled.fill(0)
    oled.text(str(score), 0, 0, 1)
    oled.rect(49, 22, 30, 20, 1)
    oled.fill_rect(x, 27, 10, 10, 1)
    oled.show()
    x = x + dx
    if x <= 0 or x >= 118:
        dx = -dx
    if pressed():
        if x >= 49 and x <= 69:
            score = score + 1
            beep(1000, 50)
        else:
            beep(200, 200)
        while pressed():
            pass
