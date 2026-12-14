# דוגמה: לוחצים על הלחצן, שומעים צפצוף ורואים כמה פעמים לחצו
from card import *

count = 0
show("Press!")
while True:
    if pressed():
        count += 1
        beep(880, 100)
        show("Count: " + str(count))
        while pressed():          # מחכים שישחררו את הלחצן
            time.sleep_ms(20)
    time.sleep_ms(20)
