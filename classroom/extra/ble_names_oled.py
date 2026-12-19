# ble_names_oled.py: like ble_names.py, and the screen shows ON YOUR CONSOLE (the list is in the Shell).
# Needs the ssd1306 package on the card (Tools > Manage packages).
# The card listens for 5 seconds, then prints a list in the Shell: device name, signal bar, and how close it is.
# Most devices do not send their name (phones, and watches connected to a phone). Then the list says "no name" in Hebrew.
# The signal is shown as a bar and not as a number, because next to Hebrew Thonny shows -46 as 46-.
# Every printed line starts in Hebrew, so that all lines read from right to left, even when the name is in English.

import bluetooth
import time
from machine import Pin, SoftI2C
from ssd1306 import SSD1306_I2C

i2c = SoftI2C(sda=Pin(21), scl=Pin(22))
oled = SSD1306_I2C(128, 64, i2c)
oled.text("ON YOUR CONSOLE", 0, 0)
oled.show()

ble = bluetooth.BLE()
ble.active(True)

devices = {}                                # address -> [signal, name]


def get_name(adv):
    # The name is hidden inside the message that the device sends
    i = 0
    while i + 1 < len(adv):
        size = adv[i]
        kind = adv[i + 1]
        if size == 0:
            break
        if kind == 8 or kind == 9:          # 8, 9 = the name is here
            try:
                return bytes(adv[i + 2:i + 1 + size]).decode()
            except Exception:
                return ""
        i = i + 1 + size
    return ""


def found(event, data):
    if event == 5:                          # 5 = heard a device
        addr = bytes(data[1])
        rssi = data[3]
        name = get_name(bytes(data[4]))
        if addr not in devices:
            devices[addr] = [rssi, ""]
        devices[addr][0] = max(devices[addr][0], rssi)
        if name:
            devices[addr][1] = name


def how_close(rssi):
    if rssi >= -60:
        return "קרוב מאוד"
    if rssi >= -75:
        return "קרוב"
    if rssi >= -90:
        return "רחוק"
    return "רחוק מאוד"


ble.irq(found)
print("מקשיבים 5 שניות...")
ble.gap_scan(5000, 30000, 30000, True)      # True = also ask each device for its name
time.sleep(6)

items = sorted(devices.values(), reverse=True)   # from near to far
print("נמצאו", len(items), "מכשירים:")
n = 1
for rssi, name in items:
    if name == "":
        name = "בלי שם"
    bar = "#" * max(1, (rssi + 105) // 5)        # bar: a stronger signal makes a longer bar
    print("מכשיר", str(n) + ":", how_close(rssi), "|", bar, "|", name)
    n = n + 1
