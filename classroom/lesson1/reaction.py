# reaction.py: משחק תגובה. כששומעים צפצוף, לוחצים על הלחצן כמה שיותר מהר
# הלחצן ברגל 4, הזמזם ברגל 23. הזמן מופיע ב-Shell

from machine import Pin, PWM
import time, random

buzzer = PWM(Pin(23), freq=880, duty_u16=0)
button = Pin(4, Pin.IN, Pin.PULL_UP)

print("מוכנים? חכו לצפצוף")
time.sleep(random.randint(2, 5))

buzzer.duty_u16(20000)
start = time.ticks_ms()
while button.value() == 1:
    pass
end = time.ticks_ms()
buzzer.deinit()
print("אלפיות שנייה:", time.ticks_diff(end, start))
