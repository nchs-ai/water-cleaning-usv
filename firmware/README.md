# Firmware

Single-file Arduino C++ firmware (`main.cpp`) for the boat's onboard controller.

**Target hardware:** DFRobot **mPython board（掌控板, ESP32）** with the **IO-BOX
motor expansion**, plus:

| Peripheral | Interface | Purpose |
|------------|-----------|---------|
| HuskyLens AI camera | I²C (object-classification mode) | Classifies floating objects: background / hazardous / recyclable (IDs 1–3) |
| Turbidity sensor | Analog on `P1` | Water-quality estimation (4 grades by thresholds 800 / 1600 / 2500) |
| 2 × DC motors | IO-BOX motor driver | Differential propulsion |
| Servo | `P8` | Raises/lowers the collection net |
| Onboard OLED | — | Live status: state, turbidity, counters, water quality |
| Onboard buttons | A / B | Local start / stop |

## Behavior

A non-blocking cooperative scheduler (no `delay()` in the main loop) runs three
periodic jobs — sensors (200 ms), screen (500 ms), vision (200 ms) — plus a
network state machine with automatic Wi-Fi/MQTT reconnection.

Business state machine:

```
IDLE ──START──▶ CRUISING ──garbage detected──▶ COLLECTING
  ▲                │  ▲                            │
  └─────STOP───────┘  └────garbage removed─────────┘
```

- **CRUISING** — motors on, servo down, HuskyLens scanning.
- **COLLECTING** — motors stop, servo raises the net, waits until the object is
  taken away, then resumes cruising and increments the hazardous/recyclable counters.

## MQTT interface (DFRobot Easy IoT)

Commands (subscribe): `START` · `STOP` · `CK` (full status query) · `RESET` (zero counters)

Published JSON events (`type` field): `online`, `started`, `stopped`,
`garbage_detected`, `cruising_resumed`, `counters_reset`, `water_quality`,
`report`, `reconnected` — consumed by the [dashboard](../dashboard/).

## Build & flash

1. Install [Mind+](https://mindplus.cc) (V1.7+ / 2.x) — or use the Arduino IDE
   with the DFRobot board package and libraries `MPython`, `DFRobot_Iot`,
   `IOBOX_Motor`, `DFRobot_Servo`, `DFRobot_HuskyLens`.
2. **Configure credentials** — edit the placeholder constants near the top of
   `main.cpp` (`WIFI_SSID`, `WIFI_PASS`, `MQTT_KEY`, `MQTT_DEVID`, `MQTT_PASS`,
   `topics[0]`). Get the Easy IoT values from your account at
   <https://iot.dfrobot.com.cn>. Do not commit real credentials.
3. Train HuskyLens object-classification IDs: 1 = background, 2 = hazardous
   garbage, 3 = recyclable garbage (a few seconds of on-device learning each).
4. Connect the board over USB and upload.

> The planned migration to the UNIHIKER K10 (GNSS + IMU navigation, vector
> thrusters, peristaltic pump) is described in
> [`../docs/zh/upgrade-roadmap.md`](../docs/zh/upgrade-roadmap.md) (Chinese).
