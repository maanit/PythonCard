# Example: press the button, hear a beep, and see how many times you pressed
from card import *

count = 0
show("Press!")
while True:
    if pressed():
        count += 1
        beep(880, 100)
        show("Count: " + str(count))
        while pressed():          # wait until the button is released
            time.sleep_ms(20)
    time.sleep_ms(20)
