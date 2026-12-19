# wifi_hotcold.py: a "hot and cold" WiFi detector, for our card
# Screen: SDA=21, SCL=22. Button: 4 (other side to GND). Buzzer: 23.
# Needs the ssd1306 package on the card (Tools > Manage packages).
# No password needed: the card only listens to networks, and does not join them.
#
# How to play:
# 1. The card scans and shows the networks, from strong to weak.
#    Short press: next network. Long press (one second): choose the network.
# 2. Hot and cold: the card scans again and again. Closer to the router = a longer
#    bar and more beeps. Long press: back to the list.
#
# Exit door: hold the button while the card turns on, and the program does not start.

import network
from machine import Pin, PWM, SoftI2C
from ssd1306 import SSD1306_I2C
import time
import sys

button = Pin(4, Pin.IN, Pin.PULL_UP)      # pressed = 0
if button.value() == 0:                    # the exit door
    print("WiFi: the button is pressed, not starting")
    sys.exit()

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)
buzzer = PWM(Pin(23))
buzzer.freq(1000)
buzzer.duty_u16(0)

wlan = network.WLAN(network.STA_IF)
wlan.active(True)


def show(lines, rssi=None):
    # Writes up to 3 lines, and below them a signal bar
    oled.fill(0)
    y = 0
    for s in lines:
        oled.text(s, 0, y)
        y = y + 12
    if rssi is not None:
        oled.fill_rect(0, 44, max(0, min(128, (rssi + 100) * 2)), 12, 1)
    oled.show()


def scan():
    # Returns a list of [name, signal], without duplicates, from strong to weak
    best = {}
    for net in wlan.scan():
        try:
            name = net[0].decode()
        except Exception:
            continue                       # a name that cannot be read
        if name == "":
            continue                       # a hidden network
        rssi = net[3]
        if name not in best or rssi > best[name]:
            best[name] = rssi
    nets = [[n, best[n]] for n in best]
    nets.sort(key=lambda x: x[1], reverse=True)
    return nets


def press():
    # Waits until the button is released. Returns 0 for no press, 1 for short, 2 for long
    if button.value() == 1:
        return 0
    start = time.ticks_ms()
    while button.value() == 0:
        if time.ticks_diff(time.ticks_ms(), start) > 1000:
            show(["OK"])
            while button.value() == 0:
                time.sleep(0.02)
            return 2
        time.sleep(0.02)
    return 1


def beep(times):
    for b in range(times):
        buzzer.duty_u16(32768)
        time.sleep(0.05)
        buzzer.duty_u16(0)
        time.sleep(0.1)


def choose():
    # Step 1: the list. Returns the name of the chosen network
    show(["Scanning..."])
    nets = scan()
    while len(nets) == 0:
        show(["No networks", "Scanning again"])
        nets = scan()
    i = 0
    while True:
        name, rssi = nets[i]
        show([str(i + 1) + "/" + str(len(nets)) + "  " + str(rssi), name[:16]], rssi)
        p = press()
        if p == 1:
            i = (i + 1) % len(nets)
        if p == 2:
            return name
        time.sleep(0.05)


def hot_cold(name):
    # Step 2: hot and cold, until a long press
    while True:
        rssi = -100                        # if the network was not found
        for n, r in scan():
            if n == name:
                rssi = r
        show([name[:16], str(rssi)], rssi)
        beeps = (rssi + 90) // 10          # 0 = far, up to 6 = next to the router
        beep(max(0, beeps))
        if press() == 2:
            return


while True:
    hot_cold(choose())
