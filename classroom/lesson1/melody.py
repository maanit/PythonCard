# melody.py: הזמזם (רגל 23) מנגן רשימה של צלילים
# כל מספר ברשימה הוא צליל. מספר גדול יותר = צליל גבוה יותר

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
