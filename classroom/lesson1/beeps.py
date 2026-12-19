# beeps.py: the buzzer (pin 23) beeps again and again
# To stop: the STOP button in Thonny. Still beeping? Press EN on the card

from machine import Pin, PWM
import time

buzzer = PWM(Pin(23), freq=880, duty_u16=0)

while True:
    buzzer.duty_u16(20000)
    time.sleep(0.2)
    buzzer.duty_u16(0)
    time.sleep(0.8)
