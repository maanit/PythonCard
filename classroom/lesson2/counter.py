# counter.py: כמה פעמים לחצו על הלחצן?
# צריך על הכרטיס: ssd1306.py, pins.py ו-card.py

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
