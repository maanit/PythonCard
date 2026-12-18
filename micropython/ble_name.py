import bluetooth

NAME = "Noa-card"                    # כתבו כאן שם באנגלית

ble = bluetooth.BLE()
ble.active(True)
ble.gap_advertise(100000, bytes([len(NAME) + 1, 9]) + NAME.encode())
