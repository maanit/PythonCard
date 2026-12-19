# melody.py: the buzzer (pin 23) plays a list of notes
# Each number in the list is a note. Bigger number = higher note

from machine import Pin, PWM
import time

notes = [262, 330, 392, 523]

buzzer = PWM(Pin(23), freq=262, duty_u16=0)

for note in notes:
    buzzer.freq(note)
    buzzer.duty_u16(20000)
    time.sleep(0.3)
    buzzer.duty_u16(0)
    time.sleep(0.05)

buzzer.deinit()
