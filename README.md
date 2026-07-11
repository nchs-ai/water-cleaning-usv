# Zero-Waste Intelligent Water-Quality Cruising Cleaning Boat

Archived project. A low-cost autonomous surface vehicle (USV) prototype for
cleaning floating garbage and monitoring water quality in small and medium-sized
calm water bodies — campus ponds, community lakes, park water features, and urban
canals. Developed for a student science-and-technology competition (the National
Middle-School Students' Water Science & Technology Invention Contest).

The project is experimental. This repository preserves the firmware, web
dashboard, hardware files, and research materials of the prototype. It targets
scenarios where commercial cleaning USVs are too large and too expensive
(typically ¥100k–300k); the whole prototype is built from off-the-shelf hardware
and consumer-grade sensors for a bill of materials of about **¥2,000**.

> **This is not a free/open-source project.** No use, copying, modification,
> distribution, or secondary development of the source code, assets, or documents
> is permitted without prior written permission from the rights holder. See
> [LICENSE](LICENSE).
>
> **本项目不是自由项目。** 未经权利人书面许可，禁止使用源码、复制、修改、分发或进行二次开发。详见 [LICENSE](LICENSE)。

> All documents are written in Chinese; English summaries live alongside the code
> and in this README. See [`docs/`](docs/) for the full research report.

## Highlights

- **Modular design** — four cooperating modules: water-quality sensing, AI garbage
  recognition, cleaning execution, and a data platform, tied together by a layered
  control architecture.
- **Zero-code vision** — a HuskyLens AI camera classifies floating objects
  (hazardous vs. recyclable) without training a custom model.
- **Remote telemetry & control** — the boat publishes telemetry over MQTT to
  DFRobot Easy IoT; a React dashboard visualizes state and sends commands.
- **Documented prototype** — full BOM, firmware, and dashboard included; ~¥2,000 total.

## Repository layout

| Path | What's inside |
|------|---------------|
| [`firmware/`](firmware/) | Boat controller firmware (Arduino C++ for the DFRobot mPython board / 掌控板 with the IO-BOX motor expansion). State machine, sensors, motors, servo, HuskyLens, MQTT. |
| [`dashboard/`](dashboard/) | React + TypeScript + Vite web dashboard for live telemetry, water-quality charts, and remote commands. Includes an offline demo mode. |
| [`hardware/`](hardware/) | Bill of materials and the hull laser-cutting file. |
| [`docs/`](docs/) | Research report, module design docs, survey instrument and (simulated) data, figures, and the scripts that generate them. |
| [`_private/`](_private/) | **Not included in the repository.** Competition submissions, personal media, installers, third-party repos, and old drafts. Excluded from git — see below. |

## System architecture

```
                    ┌─────────────────────────────────────┐
                    │        Boat (edge controller)        │
                    │                                      │
  Turbidity ─────▶  │  Sensing ──┐                         │
  HuskyLens ─────▶  │  Vision ───┼─▶ State machine ─┬─▶ Motors (differential drive)
  GNSS/IMU ──────▶  │  Nav ──────┘   IDLE/CRUISE/    ├─▶ Servo (net / gate)
                    │                COLLECT         └─▶ OLED status screen
                    │                    │                 │
                    └────────────────────┼─────────────────┘
                                         │ MQTT (DFRobot Easy IoT)
                                         ▼
                    ┌─────────────────────────────────────┐
                    │   Web dashboard (React + Vite)       │
                    │   telemetry · charts · commands      │
                    └─────────────────────────────────────┘
```

The firmware runs a cooperative state machine (`IDLE → CRUISING → COLLECTING`),
reads turbidity and HuskyLens classifications on fixed schedules, drives the
motors and servo, and publishes JSON telemetry events over MQTT. The dashboard
polls Easy IoT's HTTP API, reconstructs system state, and issues the four
commands `START / STOP / CK / RESET`.

## Quick start

### Firmware
See [`firmware/README.md`](firmware/README.md). In short: open `firmware/main.cpp`
in Mind+ (or Arduino IDE with the DFRobot libraries), fill in your Wi-Fi and Easy
IoT credentials at the top of the file, and flash the mPython board (掌控板).

### Dashboard
```bash
cd dashboard
pnpm install
cp .env.example .env.local   # then fill in your Easy IoT token + topic
pnpm dev
```
No hardware? Just run it and use **Demo mode** for a full simulated walkthrough.
See [`dashboard/README.md`](dashboard/README.md).

## Bill of materials

Full component list with models, specs, and prices is in
[`hardware/bom.zh.md`](hardware/bom.zh.md). Core components:

| Module | Component | Model |
|--------|-----------|-------|
| Main board | UNIHIKER K10 | — |
| Vision | HuskyLens AI camera | SEN0305 |
| Water quality | Turbidity / DO / TDS / ORP | SEN0554 / SEN0237 / SEN0244 / SEN0165 |
| Positioning | GNSS (GPS + BDS) | TEL0157 |
| Propulsion | DC gear motors ×2 + driver | FIT0492 / DRI0009 |
| Cleaning | Servo + net | SER0006 |

Estimated total: **~¥1,905**.

> Note: the BOM lists the UNIHIKER K10 as the target main controller; the current
> firmware in `firmware/main.cpp` runs on the mPython board (掌控板) with the
> IO-BOX expansion. Migrating to the K10 / UNIHIKER architecture is described in
> [`docs/zh/upgrade-roadmap.md`](docs/zh/upgrade-roadmap.md).

## Security note

All credentials in this repository are placeholders. Before running, supply your
own Wi-Fi and DFRobot Easy IoT credentials:
- Firmware: edit the `MQTT_*` / `WIFI_*` constants at the top of `firmware/main.cpp`.
- Dashboard: copy `dashboard/.env.example` to `dashboard/.env.local` and fill it in.

Never commit real tokens. `.env.local` and the `_private/` directory are gitignored.

## License

Copyright © 2026 **Nanchang High School（南昌中学）**. All rights reserved —
**this repository is not open source**. The materials are
provided for archival reference only. No use, copying, modification, distribution,
redistribution, commercial or non-commercial use, deployment, or secondary
development is permitted without prior written permission from the rights holder.
See [LICENSE](LICENSE) for the full terms (English and 中文).

The research documents under `docs/` are the authors' own work; third-party
reference materials are **not** included in this repository.

## Acknowledgements

Built on the [DFRobot](https://www.dfrobot.com) Gravity ecosystem, UNIHIKER,
and HuskyLens. These third-party platforms retain their own respective licenses.
