# button.py: פעמון דלת. הזמזם מצפצף כל עוד הלחצן לחוץ
# הלחצן ברגל 4, הזמזם ברגל 23

from machine import Pin, PWM
import time

buzzer = PWM(Pin(23), freq=880, duty_u16=0)
button = Pin(4, Pin.IN, Pin.PULL_UP)

while True:
    if button.value() == 0:
        buzzer.duty_u16(20000)
    else:
        buzzer.duty_u16(0)
    time.sleep(0.02)
