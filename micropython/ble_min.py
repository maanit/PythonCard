import bluetooth
import time

ble = bluetooth.BLE()
ble.active(True)

def found(event, data):
    if event == 5:                          # 5 = נמצא מכשיר
        print(bytes(data[1]).hex(), data[3])

ble.irq(found)
ble.gap_scan(5000)                          # מקשיבים 5 שניות
time.sleep(6)
