# counter.py: how many times was the button pressed?
# Needed on the card: ssd1306.py, pins.py, card.py

from card import *

count = 0
show("Press!")

while True:
    if pressed():
        count = count + 1
        show("Count: " + str(count))
        beep(880, 100)
        while pressed():
            time.sleep(0.02)
    time.sleep(0.02)
