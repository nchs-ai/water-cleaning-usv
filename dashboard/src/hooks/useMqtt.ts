import { useState, useCallback, useRef, useEffect } from 'react';
import type {
  MqttMessage,
  TelemetryMessage,
  SystemReport,
  StatusMessage,
  HeartbeatMessage,
  GarbageAlertMessage,
  WaterQualityMessage,
  MilestoneMessage,
  SessionSummaryMessage,
  PeriodicSummaryMessage,
  NetworkEventMessage,
  SystemState,
  MessagesResponse,
  PublishResponse
} from '@/types';

const EASYIOT_LOGIN_URL = 'https://api.dfrobot.work/easyiot/login';
// Credentials are read from Vite env vars only — copy .env.example to .env.local
// and fill in your own values. Never hardcode tokens in source.
const importMetaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
const APP_AUTH_TOKEN = (importMetaEnv?.VITE_DFROBOT_APP_AUTH_TOKEN || '').trim();

interface EasyIotLoginResponse {
  code?: number;
  message?: string;
  msg?: string;
  data?: {
    token?: string;
  };
  token?: string;
}

// Easy IoT topic identifier of your device (see .env.example).
const TOPIC = (importMetaEnv?.VITE_DFROBOT_TOPIC || '').trim();

const initialState: SystemState = {
  deviceState: 'unknown',
  isRunning: false,
  turbidity: 0,
  waterQuality: 'good',
  hazardousCount: 0,
  recyclableCount: 0,
  totalCount: 0,
  uptimeSec: 0,
  totalRunSec: 0,
  wifiRssi: null,
  sessionDurationSec: 0,
  sessionHazardous: 0,
  sessionRecyclable: 0,
  sessionTotal: 0,
  turbidityAvg: 0,
  turbidityMin: 0,
  turbidityMax: 0,
  lastGarbageClass: null,
  lastMilestone: null,
  lastHeartbeatAt: null,
  lastNetworkEvent: null,
  waterQualityFrom: null,
  waterQualityTo: null,
  waterQualityDirection: null,
  lastUpdate: null
};

const getWaterQualityByTurbidity = (turbidity: number) => (turbidity <= 1600 ? 'bad' : 'good');

const getTokenFromLoginResponse = (payload: EasyIotLoginResponse) => {
  if (typeof payload?.token === 'string' && payload.token) {
    return payload.token;
  }

  if (typeof payload?.data?.token === 'string' && payload.data.token) {
    return payload.data.token;
  }

  return null;
};

export interface TurbidityDataPoint {
  time: string;
  value: number;
}

export function useMqtt() {
  const [token, setToken] = useState<string | null>(null);
  const [messages, setMessages] = useState<MqttMessage[]>([]);
  const [systemState, setSystemState] = useState<SystemState>(initialState);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [needsManualAuthToken, setNeedsManualAuthToken] = useState(false);
  const [turbidityHistory, setTurbidityHistory] = useState<TurbidityDataPoint[]>([]);

  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastMessageIdRef = useRef<string | null>(null);
  const tokenRef = useRef<string | null>(null);

  const markAuthExpired = useCallback((message: string) => {
    setIsAuthenticated(false);
    setNeedsManualAuthToken(true);
    setError(message);
  }, []);

  const setAuthToken = useCallback((nextToken: string) => {
    const normalized = nextToken.trim();
    if (!normalized) {
      setError('请输入有效的 auth token');
      return false;
    }

    setToken(normalized);
    tokenRef.current = normalized;
    setIsAuthenticated(true);
    setNeedsManualAuthToken(false);
    setError(null);
    return true;
  }, []);

  const login = useCallback(async () => {
    if (!APP_AUTH_TOKEN) {
      markAuthExpired('未配置 VITE_DFROBOT_APP_AUTH_TOKEN（见 .env.example），请配置后重试或手动输入 auth token');
      return null;
    }
    try {
      setError(null);
      const response = await fetch(EASYIOT_LOGIN_URL, {
        method: "POST",
        headers: {
          "accept": "application/json, text/plain, */*",
          "content-type": "application/json;charset=UTF-8",
        },
        body: JSON.stringify({ app_auth_token: APP_AUTH_TOKEN })
      });

      if (!response.ok) {
        throw new Error('登录失败');
      }

      const data: EasyIotLoginResponse = await response.json();
      if (typeof data.code === 'number' && data.code !== 0) {
        throw new Error(data.message || data.msg || '登录失败');
      }

      const nextToken = getTokenFromLoginResponse(data);
      if (!nextToken) {
        throw new Error('登录响应缺少 token');
      }

      setAuthToken(nextToken);
      return nextToken;
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
      setIsAuthenticated(false);
      return null;
    }
  }, [setAuthToken, markAuthExpired]);

  const parseSystemState = useCallback((newMessages: MqttMessage[]) => {
    newMessages.forEach(msg => {
      try {
        const data = JSON.parse(msg.message) as TelemetryMessage;

        // Extract turbidity from any message that has it
        const turbVal = (data as any).turbidity;
        if (typeof turbVal === 'number') {
          const timeStr = new Date(msg.created).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
          setTurbidityHistory(prev => {
            const next = [...prev, { time: timeStr, value: turbVal }];
            return next.slice(-30);
          });
        }

        setSystemState(prev => {
          const stateFromMsg = (data as any).state;
          const deviceState = stateFromMsg || prev.deviceState;

          if (data.type === 'report') {
            const report = data as SystemReport;
            return {
              ...prev,
              deviceState,
              isRunning: report.state === 'cruising' || report.state === 'collecting',
              turbidity: report.turbidity,
              waterQuality: getWaterQualityByTurbidity(report.turbidity),
              hazardousCount: report.hazardous,
              recyclableCount: report.recyclable,
              totalCount: report.total,
              uptimeSec: report.uptime,
              totalRunSec: report.totalRunSec ?? prev.totalRunSec,
              wifiRssi: report.wifiRSSI ?? prev.wifiRssi,
              lastUpdate: msg.created
            };
          }

          if (['started', 'stopped', 'online', 'reconnected', 'counters_reset', 'status'].includes(data.type)) {
            const status = data as StatusMessage;
            const nextTurbidity = typeof status.turbidity === 'number' ? status.turbidity : prev.turbidity;
            return {
              ...prev,
              deviceState,
              isRunning: status.state === 'cruising' || status.state === 'collecting',
              turbidity: nextTurbidity,
              waterQuality: getWaterQualityByTurbidity(nextTurbidity),
              hazardousCount: status.hazardous ?? prev.hazardousCount,
              recyclableCount: status.recyclable ?? prev.recyclableCount,
              totalCount: status.total ?? prev.totalCount,
              uptimeSec: status.uptime ?? prev.uptimeSec,
              lastUpdate: msg.created
            };
          }

          if (data.type === 'heartbeat') {
            const heartbeat = data as HeartbeatMessage;
            return {
              ...prev,
              deviceState,
              isRunning: heartbeat.state === 'cruising' || heartbeat.state === 'collecting',
              turbidity: heartbeat.turbidity,
              waterQuality: getWaterQualityByTurbidity(heartbeat.turbidity),
              totalCount: heartbeat.total,
              uptimeSec: heartbeat.uptime,
              wifiRssi: heartbeat.rssi,
              lastHeartbeatAt: msg.created,
              lastUpdate: msg.created
            };
          }

          if (data.type === 'garbage_alert' || data.type === 'garbage_detected') {
            const alert = data as GarbageAlertMessage;
            return {
              ...prev,
              deviceState: deviceState || 'collecting',
              lastGarbageClass: alert.class,
              hazardousCount: alert.hazardous,
              recyclableCount: alert.recyclable,
              totalCount: alert.total,
              turbidity: alert.turbidity,
              waterQuality: getWaterQualityByTurbidity(alert.turbidity),
              lastUpdate: msg.created
            };
          }

          if (data.type === 'cruising_resumed') {
            const nextTurbidity = typeof (data as any).turbidity === 'number'
              ? (data as any).turbidity
              : prev.turbidity;
            return {
              ...prev,
              deviceState: 'cruising',
              isRunning: true,
              turbidity: nextTurbidity,
              waterQuality: getWaterQualityByTurbidity(nextTurbidity),
              hazardousCount: (data as any).hazardous ?? prev.hazardousCount,
              recyclableCount: (data as any).recyclable ?? prev.recyclableCount,
              totalCount: (data as any).total ?? prev.totalCount,
              uptimeSec: (data as any).uptime ?? prev.uptimeSec,
              lastUpdate: msg.created
            };
          }

          if (data.type === 'water_quality') {
            const quality = data as WaterQualityMessage;
            const nextWaterQuality = getWaterQualityByTurbidity(quality.turbidity);
            const nextDirection = prev.waterQuality === nextWaterQuality
              ? 'stable'
              : nextWaterQuality === 'bad'
                ? 'deteriorating'
                : 'improving';
            return {
              ...prev,
              deviceState,
              waterQuality: nextWaterQuality,
              waterQualityFrom: prev.waterQuality,
              waterQualityTo: nextWaterQuality,
              waterQualityDirection: nextDirection,
              turbidity: quality.turbidity,
              lastUpdate: msg.created
            };
          }

          if (data.type === 'milestone') {
            const milestone = data as MilestoneMessage;
            return {
              ...prev,
              deviceState,
              lastMilestone: milestone.count,
              hazardousCount: milestone.hazardous,
              recyclableCount: milestone.recyclable,
              totalCount: milestone.hazardous + milestone.recyclable,
              uptimeSec: milestone.uptime,
              lastUpdate: msg.created
            };
          }

          if (data.type === 'session_summary') {
            const summary = data as SessionSummaryMessage;
            return {
              ...prev,
              deviceState,
              sessionDurationSec: summary.durationSec,
              sessionHazardous: summary.sesHazardous,
              sessionRecyclable: summary.sesRecyclable,
              sessionTotal: summary.sesTotal,
              turbidityAvg: summary.turbAvg,
              turbidityMin: summary.turbMin,
              turbidityMax: summary.turbMax,
              hazardousCount: summary.totalHazardous,
              recyclableCount: summary.totalRecyclable,
              totalCount: summary.totalAll,
              lastUpdate: msg.created
            };
          }

          if (data.type === 'periodic_summary') {
            const summary = data as PeriodicSummaryMessage;
            return {
              ...prev,
              deviceState,
              turbidity: summary.turbidity,
              waterQuality: getWaterQualityByTurbidity(summary.turbidity),
              sessionDurationSec: summary.sessionSec,
              sessionHazardous: summary.sesHaz,
              sessionRecyclable: summary.sesRec,
              sessionTotal: summary.sesHaz + summary.sesRec,
              turbidityAvg: summary.turbAvg,
              turbidityMin: summary.turbMin,
              turbidityMax: summary.turbMax,
              hazardousCount: summary.totalHaz,
              recyclableCount: summary.totalRec,
              totalCount: summary.total,
              wifiRssi: summary.rssi,
              lastUpdate: msg.created
            };
          }

          if (data.type === 'network_event') {
            const network = data as NetworkEventMessage;
            return {
              ...prev,
              deviceState,
              lastNetworkEvent: network.event,
              wifiRssi: network.rssi,
              uptimeSec: network.uptime,
              lastUpdate: msg.created
            };
          }

          const nextTurbidity = typeof (data as any).turbidity === 'number'
            ? (data as any).turbidity
            : prev.turbidity;
          return {
            ...prev,
            deviceState,
            turbidity: nextTurbidity,
            waterQuality: getWaterQualityByTurbidity(nextTurbidity),
            hazardousCount: (data as any).hazardous ?? prev.hazardousCount,
            recyclableCount: (data as any).recyclable ?? prev.recyclableCount,
            totalCount: (data as any).total ?? prev.totalCount,
            uptimeSec: (data as any).uptime ?? prev.uptimeSec,
            lastUpdate: msg.created
          };
        });
      } catch {
        // not JSON — ignore
      }
    });
  }, []);

  const fetchMessages = useCallback(async (authToken: string) => {
    try {
      const response = await fetch("https://api.dfrobot.work/easyiot/apiv3/messages/search", {
        method: "POST",
        headers: {
          "accept": "application/json, text/plain, */*",
          "content-type": "application/json;charset=UTF-8",
          "authorization": authToken,
        },
        body: JSON.stringify({ topic: TOPIC, count: 20 })
      });

      if (!response.ok) {
        if (response.status === 401) {
          markAuthExpired('Token 已过期，请输入新的 auth token');
          throw new Error('TOKEN_EXPIRED');
        }
        throw new Error('获取消息失败');
      }

      const data: MessagesResponse = await response.json();

      if (data.code === 0 && data.data) {
        const newMessages = data.data.filter(msg =>
          !lastMessageIdRef.current || msg._id > lastMessageIdRef.current
        );

        if (newMessages.length > 0) {
          setMessages(prev => {
            const combined = [...newMessages, ...prev];
            const unique = combined.filter((msg, index, self) =>
              index === self.findIndex(m => m._id === msg._id)
            );
            return unique.slice(0, 100);
          });
          lastMessageIdRef.current = data.data[0]._id;
          parseSystemState(newMessages);
        }
      }

      return data;
    } catch (err) {
      console.error('获取消息失败:', err);
      throw err;
    }
  }, [parseSystemState, markAuthExpired]);

  const sendCommand = useCallback(async (command: string) => {
    const currentToken = tokenRef.current;
    if (!currentToken) {
      setError('未登录');
      return false;
    }

    setIsLoading(true);
    try {
      const response = await fetch("https://api.dfrobot.work/easyiot/apiv3/publish", {
        method: "POST",
        headers: {
          "accept": "application/json, text/plain, */*",
          "content-type": "application/json;charset=UTF-8",
          "authorization": currentToken,
        },
        body: JSON.stringify({ topic: TOPIC, message: command })
      });

      if (!response.ok) {
        if (response.status === 401) {
          markAuthExpired('Token 已过期，请输入新的 auth token');
          throw new Error('TOKEN_EXPIRED');
        }
        throw new Error('发送失败');
      }

      const data: PublishResponse = await response.json();
      return data.code === 0;
    } catch (err) {
      setError(err instanceof Error ? err.message : '发送失败');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [markAuthExpired]);

  const startPolling = useCallback(async () => {
    if (pollingRef.current) return;

    let currentToken = tokenRef.current || token;
    if (!currentToken) {
      currentToken = await login();
      if (!currentToken) return;
    }

    try {
      await fetchMessages(currentToken);
    } catch (err) {
      if (err instanceof Error && err.message === 'TOKEN_EXPIRED') {
        return;
      }
      // ignore initial fetch error
    }

    pollingRef.current = setInterval(async () => {
      const t = tokenRef.current;
      if (!t) return;
      try {
        await fetchMessages(t);
      } catch (err) {
        if (err instanceof Error && err.message === 'TOKEN_EXPIRED') {
          return;
        }
        const newToken = await login();
        if (newToken) {
          try { await fetchMessages(newToken); } catch { /* ignore */ }
        }
      }
    }, 2000);
  }, [token, login, fetchMessages]);

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => { stopPolling(); };
  }, [stopPolling]);

  return {
    messages,
    systemState,
    turbidityHistory,
    isLoading,
    error,
    isAuthenticated,
    needsManualAuthToken,
    login,
    setAuthToken,
    sendCommand,
    startPolling,
    stopPolling,
    fetchMessages
  };
}
