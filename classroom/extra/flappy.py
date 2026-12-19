# flappy.py: the game Flappy, for our card
# Screen: SDA=21, SCL=22. Button: 4 (other side to GND). Buzzer: 23.
# Needs the ssd1306 package on the card (Tools > Manage packages).
# To start the game when the card turns on: save it on the card as main.py
# Exit door: hold the button while the card turns on, and the game does not start.

from machine import Pin, PWM, SoftI2C
from ssd1306 import SSD1306_I2C
import random
import time
import sys

# --- The parts ---
button = Pin(4, Pin.IN, Pin.PULL_UP)      # pressed = 0
if button.value() == 0:                    # the exit door
    print("Flappy: the button is pressed, not starting")
    sys.exit()

i2c = SoftI2C(sda=Pin(21), scl=Pin(22), freq=400000)
oled = SSD1306_I2C(128, 64, i2c)
buzzer = PWM(Pin(23))
buzzer.duty_u16(0)

# --- You can change these ---
# Speeds are in pixels per second. The screen is 128 pixels wide and 64 high.
GRAVITY = 220      # how fast the bird speeds up while falling
FLAP = -75         # jump speed (negative number = up)
MAX_FALL = 80      # the fastest fall
SPEED = 35         # speed of the pipes
GAP = 28           # height of the gap between the pipes
PIPE_W = 10        # width of a pipe
SPACE = 64         # distance between pipes
FRAME_MS = 30      # shortest time for each picture (milliseconds)

BIRD_X = 24
BIRD = [            # the bird: 1 = pixel on
    "0111000",
    "1011100",
    "1111111",
    "0111110",
    "0011100",
]

beep_off_at = 0


def beep(freq, ms):
    """A beep that does not stop the game: on now, off after ms"""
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
    top = 6 + random.getrandbits(6) % (64 - GAP - 14)   # where the gap starts
    return [x, top, False]                               # [position, top of the gap, already got a point for it?]


def hit(y, pipes):
    if y < 0 or y + len(BIRD) > 63:                      # ceiling or floor
        return True
    for x, top, _ in pipes:
        if x < BIRD_X + 7 and x + PIPE_W > BIRD_X:        # the pipe is next to the bird
            if y < top or y + len(BIRD) > top + GAP:
                return True
    return False


def wait_press():
    """Wait for a new press (first release, then press)"""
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
        dt = time.ticks_diff(start, last) / 1000      # seconds since the last picture
        last = start
        if dt > 0.1:
            dt = 0.1

        # The button: jump only at the moment of pressing, not while holding
        pressed = button.value() == 0
        if pressed and not was_pressed:
            vy = FLAP
            beep(1200, 30)
        was_pressed = pressed

        # Movement
        vy = min(vy + GRAVITY * dt, MAX_FALL)
        y += vy * dt
        for p in pipes:
            p[0] -= SPEED * dt
            if not p[2] and p[0] + PIPE_W < BIRD_X:       # passed the pipe
                p[2] = True
                score += 1
                beep(1800, 60)
        if pipes[0][0] + PIPE_W < 0:                       # a pipe left the screen
            pipes.pop(0)
            pipes.append(new_pipe(pipes[-1][0] + SPACE))

        if hit(y, pipes):
            return score

        # Drawing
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


# --- The game ---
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
    time.sleep_ms(500)                 # so that a press from the game does not start a new game at once
    wait_press()
