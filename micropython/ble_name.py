import bluetooth

NAME = "YourName"                    # כתבו כאן שם באנגלית
print(NAME)
 
ble = bluetooth.BLE()
ble.active(True)
ble.gap_advertise(100000, bytes([len(NAME) + 1, 9]) + NAME.encode())
