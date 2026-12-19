# beeps.py: הזמזם (רגל 23) מצפצף שוב ושוב
# לעצור: כפתור STOP ב-Thonny. אם הצפצוף נמשך: הלחצן EN שעל הכרטיס

from machine import Pin, PWM
import time

buzzer = PWM(Pin(23), freq=880, duty_u16=0)

while True:
    buzzer.duty_u16(20000)
    time.sleep(0.2)
    buzzer.duty_u16(0)
    time.sleep(0.8)
