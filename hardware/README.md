# Hardware

- **`hull-laser-cutting.lcpx`** — laser-cutting project file for the boat hull
  and structural parts (open with [LaserMaker](https://www.lasermaker.com.cn/)).
- **`bom.zh.md`** — full bill of materials (Chinese): every sensor/module with
  model number, specs, price, and purchase/wiki links. Mostly DFRobot Gravity
  ecosystem parts; estimated total **~¥1,905**.

Component summary (details and alternatives in `bom.zh.md`):

| Subsystem | Parts |
|-----------|-------|
| Main controller | UNIHIKER K10 (target) / mPython board 掌控板 (current firmware), MBT0014 IO expansion |
| Vision | HuskyLens SEN0305 |
| Water quality | Turbidity SEN0554, Dissolved oxygen SEN0237, TDS SEN0244, ORP SEN0165 |
| Navigation | GNSS TEL0157, waterproof ultrasonic SEN0312 |
| Propulsion | 2 × FIT0492 gear motors, DRI0009 (L298N) driver |
| Cleaning | SER0006 servo + detachable net |
| Signaling | DFR0605 RGB LED |

Cost breakdown:

![Hardware cost breakdown](../docs/figures/Fig_HardwareCost_Detailed.png)
