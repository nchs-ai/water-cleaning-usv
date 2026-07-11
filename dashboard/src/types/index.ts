// MQTT message from the API
export interface MqttMessage {
  _id: string;
  message: string;
  topic: string;
  created: string;
}

// Base telemetry
export interface TelemetryBase {
  type: string;
  state?: string;
  uptime?: number;
}

export type TelemetryMessage =
  | SystemReport
  | StatusMessage
  | HeartbeatMessage
  | GarbageAlertMessage
  | WaterQualityMessage
  | MilestoneMessage
  | SessionSummaryMessage
  | PeriodicSummaryMessage
  | NetworkEventMessage
  | GenericEvent;

export interface GenericEvent extends TelemetryBase {
  type: string;
  [key: string]: unknown;
}

export interface SystemReport extends TelemetryBase {
  type: 'report';
  state: string;
  turbidity: number;
  waterQuality: string;
  hazardous: number;
  recyclable: number;
  total: number;
  uptime: number;
  totalRunSec: number;
  wifiRSSI: number;
}

export interface StatusMessage extends TelemetryBase {
  type: 'status' | 'started' | 'stopped' | 'online' | 'reconnected' | 'counters_reset';
  state: string;
  turbidity?: number;
  waterQuality?: string;
  hazardous?: number;
  recyclable?: number;
  total?: number;
  uptime: number;
}

export interface HeartbeatMessage extends TelemetryBase {
  type: 'heartbeat';
  state: string;
  turbidity: number;
  wq: string;
  total: number;
  uptime: number;
  rssi: number;
}

export interface GarbageAlertMessage extends TelemetryBase {
  type: 'garbage_alert' | 'garbage_detected';
  state?: string;
  class: string;
  hazardous: number;
  recyclable: number;
  total: number;
  turbidity: number;
  uptime?: number;
}

export interface WaterQualityMessage extends TelemetryBase {
  type: 'water_quality';
  state: string;
  from: string;
  to: string;
  direction: string;
  turbidity: number;
  uptime: number;
}

export interface MilestoneMessage extends TelemetryBase {
  type: 'milestone';
  count: number;
  hazardous: number;
  recyclable: number;
  uptime: number;
}

export interface SessionSummaryMessage extends TelemetryBase {
  type: 'session_summary';
  durationSec: number;
  sesHazardous: number;
  sesRecyclable: number;
  sesTotal: number;
  turbAvg: number;
  turbMin: number;
  turbMax: number;
  totalHazardous: number;
  totalRecyclable: number;
  totalAll: number;
}

export interface PeriodicSummaryMessage extends TelemetryBase {
  type: 'periodic_summary';
  turbidity: number;
  wq: string;
  sessionSec: number;
  sesHaz: number;
  sesRec: number;
  turbAvg: number;
  turbMin: number;
  turbMax: number;
  totalHaz: number;
  totalRec: number;
  total: number;
  rssi: number;
}

export interface NetworkEventMessage extends TelemetryBase {
  type: 'network_event';
  event: string;
  rssi: number;
  uptime: number;
}

export interface SystemState {
  deviceState: string;
  isRunning: boolean;
  turbidity: number;
  waterQuality: string;
  hazardousCount: number;
  recyclableCount: number;
  totalCount: number;
  uptimeSec: number;
  totalRunSec: number;
  wifiRssi: number | null;
  sessionDurationSec: number;
  sessionHazardous: number;
  sessionRecyclable: number;
  sessionTotal: number;
  turbidityAvg: number;
  turbidityMin: number;
  turbidityMax: number;
  lastGarbageClass: string | null;
  lastMilestone: number | null;
  lastHeartbeatAt: string | null;
  lastNetworkEvent: string | null;
  waterQualityFrom: string | null;
  waterQualityTo: string | null;
  waterQualityDirection: string | null;
  lastUpdate: string | null;
}

export interface MessagesResponse {
  code: number;
  data: MqttMessage[];
}

export interface PublishResponse {
  code: number;
  message?: string;
}
