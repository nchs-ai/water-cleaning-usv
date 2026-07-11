# Dashboard

Web dashboard for the cleaning boat: live telemetry, water-quality trend chart,
garbage statistics, event log, and remote commands (`START / STOP / CK / RESET`).
Talks to the boat through the DFRobot Easy IoT HTTP API (2-second polling).

**Stack:** React 19 · TypeScript · Vite · Tailwind CSS 4 · Recharts.
The production build is a **single self-contained HTML file**
(`vite-plugin-singlefile`) — easy to open anywhere for demos.

> The UI text is currently in Chinese. Functionality is documented in English
> below; a full feature spec (Chinese) is in [`docs/features.zh.md`](docs/features.zh.md).

## Run

```bash
pnpm install
cp .env.example .env.local    # fill in your own values (see below)
pnpm dev                      # http://localhost:5173
pnpm build                    # emits dist/index.html (single file)
```

### Configuration (`.env.local`)

| Variable | Meaning |
|----------|---------|
| `VITE_DFROBOT_APP_AUTH_TOKEN` | Your Easy IoT app auth token. Log in at <https://iot.dfrobot.com.cn> and copy the `app_auth_token` sent to the `easyiot/login` endpoint (browser DevTools → Network). |
| `VITE_DFROBOT_TOPIC` | The topic identifier of your device, shown in the Easy IoT console. |

Both are optional:
- Without a token, the UI offers a **manual token input** once connection fails.
- Without any device at all, toggle **Demo mode** in the header — it plays a
  scripted scenario (cruise → water-quality drop → collection → resume) with
  simulated data, so the full UI can be exercised offline.

Never commit `.env.local`; it is gitignored.

## Structure

```
src/
├── App.tsx               # layout & top-level state wiring
├── hooks/
│   ├── useMqtt.ts        # Easy IoT login, message polling, command publish, state reducer
│   ├── useDemoFlow.ts    # scripted offline demo scenario
│   └── useNotifications.ts
├── components/           # cards, charts, gauges, banners, overlays, toasts
└── types/index.ts        # telemetry message schema (matches firmware events)
```

## Protocol

The dashboard understands the JSON event types published by the firmware
(`report`, `status`, `started`, `stopped`, `online`, `reconnected`,
`counters_reset`, `heartbeat`, `garbage_alert`, `garbage_detected`,
`cruising_resumed`, `water_quality`, `milestone`, `session_summary`,
`periodic_summary`, `network_event`). Water quality is judged from turbidity
(≤ 1600 → poor). Message schemas live in `src/types/index.ts`.
