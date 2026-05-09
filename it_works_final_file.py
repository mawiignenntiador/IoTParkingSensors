import time
import board
import digitalio
import wifi
import socketpool
import ssl
import adafruit_requests
import os

# ---------------- WIFI SETUP ----------------
print("Connecting to WiFi...")

wifi.radio.connect(
    os.getenv("CIRCUITPY_WIFI_SSID"),
    os.getenv("CIRCUITPY_WIFI_PASSWORD")
)

print("Connected to WiFi!")
print("IP address:", wifi.radio.ipv4_address)

pool = socketpool.SocketPool(wifi.radio)
requests = adafruit_requests.Session(pool, ssl.create_default_context())

# ---------------- PI SERVER ----------------
PI_IP = os.getenv("PI_IP")
URL = f"http://{PI_IP}:5000/update"

SPOT_ID = os.getenv("SPOT_ID")

# ---------------- SENSOR SETUP ----------------
trig = digitalio.DigitalInOut(board.GP1)
trig.direction = digitalio.Direction.OUTPUT

echo = digitalio.DigitalInOut(board.GP0)
echo.direction = digitalio.Direction.INPUT

SAMPLE_INTERVAL = 0.5
TIMEOUT = 0.03

# NEW: hysteresis thresholds
OCCUPIED_THRESHOLD = 80
EMPTY_THRESHOLD = 100

OCCUPANCY_DELAY = 20

occupied = False
detection_start = None


def get_distance_cm():
    trig.value = False
    time.sleep(0.000002)
    trig.value = True
    time.sleep(0.00001)
    trig.value = False

    start = time.monotonic()
    while not echo.value:
        if time.monotonic() - start > TIMEOUT:
            return None

    pulse_start = time.monotonic()
    while echo.value:
        if time.monotonic() - pulse_start > TIMEOUT:
            return None
    pulse_end = time.monotonic()

    duration = pulse_end - pulse_start
    distance = (duration * 34300) / 2
    return distance


# NEW: smoothing function (uses your function internally)
def get_stable_distance(samples=5):
    readings = []

    for _ in range(samples):
        cm = get_distance_cm()
        if cm is not None and 2 < cm < 400:
            readings.append(cm)
        time.sleep(0.02)

    if not readings:
        return None

    return sum(readings) / len(readings)


def send_status(status):
    try:
        data = {
            "spot_id": SPOT_ID,
            "status": status
        }
        print("Sending:", data)
        response = requests.post(URL, json=data)
        response.close()
    except Exception as e:
        print("Failed to send:", e)


print("System started...")
print("---------------------------")

while True:
    # CHANGED: use stable readings
    cm = get_stable_distance()

    if cm is None:
        print("Invalid reading - skipping")
        time.sleep(SAMPLE_INTERVAL)
        continue

    print("Distance:", round(cm, 1), "cm")

    # NEW: hysteresis logic
    if occupied:
        something_detected = cm < EMPTY_THRESHOLD
    else:
        something_detected = cm < OCCUPIED_THRESHOLD

    if something_detected:
        if detection_start is None:
            detection_start = time.monotonic()

        elapsed = time.monotonic() - detection_start

        if not occupied and elapsed >= OCCUPANCY_DELAY:
            occupied = True
            print("OCCUPIED")
            send_status("occupied")

    else:
        if occupied:
            print("EMPTY")
            send_status("empty")

        detection_start = None
        occupied = False

    time.sleep(SAMPLE_INTERVAL)