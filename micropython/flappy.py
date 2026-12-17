# flappy.py: המשחק Flappy לכרטיס לפי "הרכבת הכרטיס"
# מסך ב-SDA=21, SCL=22. לחצן ב-4 (הצד השני ל-GND). זמזם ב-23.
# צריך את החבילה ssd1306 על הכרטיס (Tools > Manage packages).
# כדי שהמשחק יתחיל לבד כשהכרטיס נדלק: שומרים אותו על הכרטיס בשם main.py
# דלת יציאה: מחזיקים את הלחצן כשהכרטיס נדלק, והמשחק לא מתחיל.

from machine import Pin, PWM, SoftI2C
from ssd1306 import SSD1306_I2C
import random
import time
import sys

# --- הרכיבים ---
button = Pin(4, Pin.IN, Pin.PULL_UP)      # לחוץ = 0
if button.value() == 0:                    # דלת היציאה
    print("Flappy: the button is pressed, not starting")
    sys.exit()

i2c = SoftI2C(sda=Pin(21), scl=Pin(22), freq=400000)
oled = SSD1306_I2C(128, 64, i2c)
buzzer = PWM(Pin(23))
buzzer.duty_u16(0)

# --- אפשר לשנות ---
# המהירויות בנקודות (פיקסלים) לשנייה. במסך 128 נקודות לרוחב ו-64 לגובה.
GRAVITY = 220      # כמה מהר הציפור מאיצה כלפי מטה
FLAP = -75         # מהירות הקפיצה (מספר שלילי = למעלה)
MAX_FALL = 80      # המהירות הכי גדולה בנפילה
SPEED = 35         # המהירות של הצינורות
GAP = 28           # גובה הפתח בין הצינורות
PIPE_W = 10        # רוחב צינור
SPACE = 64         # המרחק בין צינור לצינור
FRAME_MS = 30      # כמה זמן נמשכת כל תמונה, לכל הפחות (אלפיות שנייה)

BIRD_X = 24
BIRD = [            # הציפור: 1 = נקודה דולקת
    "0111000",
    "1011100",
    "1111111",
    "0111110",
    "0011100",
]

beep_off_at = 0


def beep(freq, ms):
    """צפצוף שלא עוצר את המשחק: מדליקים עכשיו, ומכבים בעוד ms"""
    global beep_off_at
    buzzer.freq(freq)
    buzzer.duty_u16(32768)
    beep_off_at = time.ticks_add(time.ticks_ms(), ms)


def beep_update():
    if beep_off_at and time.ticks_diff(time.ticks_ms(), beep_off_at) >= 0:
        buzzer.duty_u16(0)


def draw_bird(y):
    for row in range(len(BIRD)):
        for col in range(len(BIRD[row])):
            if BIRD[row][col] == "1":
                oled.pixel(BIRD_X + col, int(y) + row, 1)


def new_pipe(x):
    top = 6 + random.getrandbits(6) % (64 - GAP - 14)   # איפה מתחיל הפתח
    return [x, top, False]                               # [מיקום, ראש הפתח, כבר קיבלנו עליו נקודה?]


def hit(y, pipes):
    if y < 0 or y + len(BIRD) > 63:                      # תקרה או רצפה
        return True
    for x, top, _ in pipes:
        if x < BIRD_X + 7 and x + PIPE_W > BIRD_X:        # הצינור בגובה הציפור
            if y < top or y + len(BIRD) > top + GAP:
                return True
    return False


def wait_press():
    """מחכה ללחיצה חדשה (קודם שישחררו, ואז שילחצו)"""
    while button.value() == 0:
        time.sleep_ms(10)
    while button.value() == 1:
        time.sleep_ms(10)


def screen(lines):
    oled.fill(0)
    for i in range(len(lines)):
        oled.text(lines[i], 0, i * 12 + 4)
    oled.show()


def play():
    y = 28.0
    vy = 0.0
    last = time.ticks_ms()
    pipes = [new_pipe(128), new_pipe(128 + SPACE)]
    score = 0
    was_pressed = False
    while True:
        start = time.ticks_ms()
        dt = time.ticks_diff(start, last) / 1000      # כמה שניות עברו מהתמונה הקודמת
        last = start
        if dt > 0.1:
            dt = 0.1

        # הלחצן: קופצים רק ברגע הלחיצה, לא כל עוד מחזיקים
        pressed = button.value() == 0
        if pressed and not was_pressed:
            vy = FLAP
            beep(1200, 30)
        was_pressed = pressed

        # תנועה
        vy = min(vy + GRAVITY * dt, MAX_FALL)
        y += vy * dt
        for p in pipes:
            p[0] -= SPEED * dt
            if not p[2] and p[0] + PIPE_W < BIRD_X:       # עברנו את הצינור
                p[2] = True
                score += 1
                beep(1800, 60)
        if pipes[0][0] + PIPE_W < 0:                       # צינור יצא מהמסך
            pipes.pop(0)
            pipes.append(new_pipe(pipes[-1][0] + SPACE))

        if hit(y, pipes):
            return score

        # ציור
        oled.fill(0)
        for x, top, _ in pipes:
            oled.fill_rect(int(x), 0, PIPE_W, top, 1)
            oled.fill_rect(int(x), top + GAP, PIPE_W, 64 - top - GAP, 1)
        draw_bird(y)
        oled.fill_rect(104, 0, 24, 9, 0)
        oled.text(str(score), 106, 1)
        oled.show()

        beep_update()
        rest = FRAME_MS - time.ticks_diff(time.ticks_ms(), start)
        if rest > 0:
            time.sleep_ms(rest)


# --- המשחק ---
best = 0
screen(["Flappy", "", "Press the", "button"])
wait_press()
while True:
    score = play()
    beep(300, 300)
    if score > best:
        best = score
    screen(["Game over", "Score: " + str(score), "Best:  " + str(best), "Press to play"])
    time.sleep_ms(300)
    beep_update()
    time.sleep_ms(500)                 # כדי שלחיצה מהמשחק לא תתחיל מיד משחק חדש
    wait_press()
