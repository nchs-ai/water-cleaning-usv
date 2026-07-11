# Documentation

Research and design documents for the project. **Content is in Chinese** (the
project originated as a Chinese student research project); this index summarizes
each file in English.

## `zh/` — reports & design docs (Chinese)

| File | Contents |
|------|----------|
| [`project-report.md`](zh/project-report.md) | Full research report: background, requirements survey, system design, experiments (water quality 99.2% data completeness, 86.7% recognition accuracy at 1–2 m, ~83% cleaning success), discussion. Bilingual abstract. |
| [`upgrade-roadmap.md`](zh/upgrade-roadmap.md) | Planned upgrade to the UNIHIKER/K10 architecture: GNSS+IMU fusion navigation, vector differential steering, peristaltic-pump collection. |
| [`survey-questionnaire.md`](zh/survey-questionnaire.md) | Questionnaire used for the needs survey. |
| [`survey-data-simulated.md`](zh/survey-data-simulated.md) | 100 questionnaire responses — **simulated data generated for analysis practice**, as noted in the file header. |
| [`sensor-selection-notes.md`](zh/sensor-selection-notes.md) | Water-quality sensor research notes (turbidity, DO, TDS, ORP). |
| [`case-studies.md`](zh/case-studies.md) | Analysis of existing water-cleaning robots and how they informed the design. |
| `modules/` | Per-module design docs: [`water-quality`](zh/modules/water-quality.md), [`garbage-recognition`](zh/modules/garbage-recognition.md), [`cleaning`](zh/modules/cleaning.md), [`data-platform`](zh/modules/data-platform.md), and the [`system-integration`](zh/modules/system-integration.md) design. |

## `figures/`

Figures and tables referenced by the report (`Fig1`–`Fig10`, `Table*`), the
hardware-cost breakdown, and `mermaid/` diagram sources.

## `data/`

Datasets used by the module docs and figure scripts (CSV/JSON: water-quality
time series, recognition trials, cleaning operations, GPS track). Generated/
simulated for the report's analysis pipeline. Rendered charts are not stored
here — regenerate them with `scripts/generate_charts_and_data.py`.

## `scripts/`

Python (matplotlib) scripts that generate the figures, tables, and datasets:

- `generate_figures.py`, `generate_tables.py` — paper figures/tables (write to a
  `paper_figures/` output directory; adjust paths if you rerun them — outputs are
  committed under `figures/`).
- `generate_charts_and_data.py` — module-level charts + CSV datasets (`data/`).
- `generate_cost_figure.py` — hardware-cost breakdown pie chart.

They require Python 3 with `matplotlib`/`numpy` and a CJK font (SimHei) for the
Chinese labels.
