# espnow_message.py: send a message from card to card (ESP-NOW)
# Screen: SDA=21, SCL=22. Button: 4 (other side to GND). Buzzer: 23.
# Needs the ssd1306 package on the card (Tools > Manage packages).
# No WiFi network, router or password: the cards talk directly to each other.
#
# Run the same program on two cards.
# - At the start, the screen shows the address (MAC) of the card.
# - Pressing the button sends MESSAGE.
# - When a message arrives, the buzzer beeps and the screen shows it.
#
# PEER = "" : the message goes to all the cards around (Broadcast).
# To send to one card only, write in PEER the address shown on its screen,
# for example PEER = "a1b2c3d4e5f6".
#
# Exit door: hold the button while the card turns on, and the program does not start.

import network
import espnow
import binascii
from machine import Pin, PWM, SoftI2C
from ssd1306 import SSD1306_I2C
import time
import sys

# --- You can change these ---
MESSAGE = "Hi!"          # up to 16 English letters, to fit in one line
PEER = ""                # the address of the other card, or "" for everyone

button = Pin(4, Pin.IN, Pin.PULL_UP)      # pressed = 0
if button.value() == 0:                    # the exit door
    print("ESP-NOW: the button is pressed, not starting")
    sys.exit()

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)
buzzer = PWM(Pin(23))
buzzer.freq(1500)
buzzer.duty_u16(0)

# --- The radio ---
wlan = network.WLAN(network.STA_IF)
wlan.active(True)                          # turn on the radio (without joining a network)
e = espnow.ESPNow()
e.active(True)

my_mac = binascii.hexlify(wlan.config("mac")).decode()
print("My address:", my_mac)

if PEER == "":
    peer = b"\xff\xff\xff\xff\xff\xff"     # the address of "everyone"
else:
    peer = binascii.unhexlify(PEER.replace(":", ""))
e.add_peer(peer)


def show(lines):
    oled.fill(0)
    y = 0
    for s in lines:
        oled.text(s, 0, y)
        y = y + 12
    oled.show()


def beep(times):
    for b in range(times):
        buzzer.duty_u16(32768)
        time.sleep(0.08)
        buzzer.duty_u16(0)
        time.sleep(0.08)


def home(last=""):
    show(["My address:", my_mac, "", "Button = send", last])


home()
sent = 0
while True:
    # --- Send ---
    if button.value() == 0:
        sent = sent + 1
        ok = e.send(peer, MESSAGE)
        if PEER == "":
            home("Sent to all " + str(sent))
        elif ok:
            home("Received " + str(sent))   # the other card confirmed
        else:
            home("Not received")            # no answer: wrong address, or the card is off
        while button.value() == 0:          # wait until the button is released
            time.sleep(0.02)

    # --- Receive ---
    host, msg = e.recv(50)                  # wait for a message, up to 50 milliseconds
    if msg:
        try:
            text = msg.decode()
        except Exception:
            text = "?"
        sender = binascii.hexlify(host).decode()
        show(["Message from", sender, "", text[:16]])
        beep(2)
        time.sleep(2)
        home()
