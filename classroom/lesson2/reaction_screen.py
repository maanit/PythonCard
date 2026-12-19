# reaction_screen.py: משחק התגובה, עם מסך, צפצוף ושיא
# צריך על הכרטיס: ssd1306.py, pins.py ו-card.py

from card import *
import random

best = 9999

while True:
    show("Wait...")
    time.sleep(random.randint(2, 5))
    if pressed():
        show("Too early!")
        time.sleep(2)
        continue
    show("NOW!")
    start = time.ticks_ms()
    beep(1000, 50)
    while not pressed():
        pass
    score = time.ticks_diff(time.ticks_ms(), start)
    best = min(best, score)
    show(str(score) + " ms")
    time.sleep(2)
    show("Best: " + str(best))
    time.sleep(2)
