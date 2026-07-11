import { useCallback, useEffect, useRef, useState } from 'react';
import type { MqttMessage, SystemState } from '@/types';

export interface TurbidityDataPoint {
  time: string;
  value: number;
}

interface UseDemoFlowOptions {
  baseTotalRunSec: number;
  processMessages: (messages: MqttMessage[]) => void;
}

interface UseDemoFlowResult {
  isDemoRunning: boolean;
  demoState: SystemState | null;
  demoMessages: MqttMessage[];
  demoTurbidityHistory: TurbidityDataPoint[];
  startDemoFlow: () => void;
  stopDemoFlow: (resetToLive?: boolean) => void;
}

export function useDemoFlow(options: UseDemoFlowOptions): UseDemoFlowResult {
  const { baseTotalRunSec, processMessages } = options;

  const [isDemoRunning, setIsDemoRunning] = useState(false);
  const [demoState, setDemoState] = useState<SystemState | null>(null);
  const [demoMessages, setDemoMessages] = useState<MqttMessage[]>([]);
  const [demoTurbidityHistory, setDemoTurbidityHistory] = useState<TurbidityDataPoint[]>([]);

  const demoTimeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const demoTickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const demoMsgSeqRef = useRef(0);

  const clearDemoTimers = useCallback(() => {
    demoTimeoutsRef.current.forEach(clearTimeout);
    demoTimeoutsRef.current = [];
    if (demoTickRef.current) {
      clearInterval(demoTickRef.current);
      demoTickRef.current = null;
    }
  }, []);

  const pushDemoMessage = useCallback((payload: Record<string, unknown>) => {
    demoMsgSeqRef.current += 1;
    const msg: MqttMessage = {
      _id: `demo-${Date.now()}-${demoMsgSeqRef.current}`,
      topic: 'demo-flow',
      created: new Date().toISOString(),
      message: JSON.stringify(payload),
    };
    setDemoMessages(prev => [msg, ...prev].slice(0, 60));
    processMessages([msg]);
  }, [processMessages]);

  const appendDemoTurbidity = useCallback((value: number) => {
    const label = new Date().toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setDemoTurbidityHistory(prev => [...prev, { time: label, value }].slice(-30));
  }, []);

  const stopDemoFlow = useCallback((resetToLive = false) => {
    clearDemoTimers();
    setIsDemoRunning(false);
    if (resetToLive) {
      setDemoState(null);
      setDemoMessages([]);
      setDemoTurbidityHistory([]);
    }
  }, [clearDemoTimers]);

  const startDemoFlow = useCallback(() => {
    clearDemoTimers();

    const now = new Date().toISOString();
    const base: SystemState = {
      deviceState: 'idle',
      isRunning: false,
      turbidity: 1710,
      waterQuality: 'good',
      hazardousCount: 3,
      recyclableCount: 6,
      totalCount: 9,
      uptimeSec: 0,
      totalRunSec: baseTotalRunSec,
      wifiRssi: -58,
      sessionDurationSec: 0,
      sessionHazardous: 0,
      sessionRecyclable: 0,
      sessionTotal: 0,
      turbidityAvg: 1710,
      turbidityMin: 1660,
      turbidityMax: 1780,
      lastGarbageClass: null,
      lastMilestone: null,
      lastHeartbeatAt: now,
      lastNetworkEvent: 'demo_started',
      waterQualityFrom: 'good',
      waterQualityTo: 'good',
      waterQualityDirection: 'stable',
      lastUpdate: now,
    };

    setDemoState(base);
    setDemoMessages([]);
    setDemoTurbidityHistory([]);
    setIsDemoRunning(true);

    appendDemoTurbidity(1710);
    appendDemoTurbidity(1698);
    appendDemoTurbidity(1725);
    pushDemoMessage({ type: 'online', state: 'idle', uptime: 0 });

    demoTickRef.current = setInterval(() => {
      setDemoState(prev => {
        if (!prev) return prev;
        const nextUptime = prev.uptimeSec + 1;
        return {
          ...prev,
          uptimeSec: nextUptime,
          totalRunSec: prev.totalRunSec + (prev.isRunning ? 1 : 0),
          sessionDurationSec: prev.sessionDurationSec + (prev.isRunning ? 1 : 0),
          lastHeartbeatAt: new Date().toISOString(),
        };
      });
    }, 1000);

    const schedule = (delayMs: number, fn: () => void) => {
      const timer = setTimeout(fn, delayMs);
      demoTimeoutsRef.current.push(timer);
    };

    schedule(1200, () => {
      setDemoState(prev => prev ? {
        ...prev,
        deviceState: 'cruising',
        isRunning: true,
        lastUpdate: new Date().toISOString(),
      } : prev);
      pushDemoMessage({ type: 'started', state: 'cruising', uptime: 1 });
    });

    schedule(2400, () => {
      const nextTurbidity = 1620;
      setDemoState(prev => prev ? {
        ...prev,
        turbidity: nextTurbidity,
        waterQuality: 'good',
        wifiRssi: -61,
        turbidityMin: Math.min(prev.turbidityMin, nextTurbidity),
        turbidityMax: Math.max(prev.turbidityMax, nextTurbidity),
        lastUpdate: new Date().toISOString(),
      } : prev);
      appendDemoTurbidity(nextTurbidity);
      pushDemoMessage({ type: 'report', state: 'cruising', turbidity: nextTurbidity, hazardous: 3, recyclable: 6, total: 9, uptime: 3 });
    });

    schedule(3900, () => {
      const nextTurbidity = 1480;
      setDemoState(prev => prev ? {
        ...prev,
        turbidity: nextTurbidity,
        waterQuality: 'bad',
        waterQualityFrom: 'good',
        waterQualityTo: 'bad',
        waterQualityDirection: 'deteriorating',
        lastUpdate: new Date().toISOString(),
      } : prev);
      appendDemoTurbidity(nextTurbidity);
      pushDemoMessage({ type: 'water_quality', state: 'cruising', from: 'good', to: 'bad', direction: 'deteriorating', turbidity: nextTurbidity, uptime: 4 });
    });

    schedule(5200, () => {
      setDemoState(prev => prev ? {
        ...prev,
        deviceState: 'collecting',
        isRunning: false,
        lastGarbageClass: 'hazardous',
        hazardousCount: prev.hazardousCount + 1,
        totalCount: prev.totalCount + 1,
        sessionHazardous: prev.sessionHazardous + 1,
        sessionTotal: prev.sessionTotal + 1,
        turbidity: 1455,
        turbidityMin: Math.min(prev.turbidityMin, 1455),
        lastUpdate: new Date().toISOString(),
      } : prev);
      appendDemoTurbidity(1455);
      pushDemoMessage({ type: 'garbage_alert', state: 'collecting', class: 'hazardous', hazardous: 4, recyclable: 6, total: 10, turbidity: 1455 });
    });

    schedule(7600, () => {
      setDemoState(prev => prev ? {
        ...prev,
        deviceState: 'cruising',
        isRunning: true,
        wifiRssi: -64,
        lastUpdate: new Date().toISOString(),
      } : prev);
      pushDemoMessage({ type: 'cruising_resumed', state: 'cruising', class: 'hazardous', hazardous: 4, recyclable: 6, total: 10 });
    });

    schedule(9400, () => {
      const nextTurbidity = 1735;
      setDemoState(prev => prev ? {
        ...prev,
        turbidity: nextTurbidity,
        waterQuality: 'good',
        waterQualityFrom: 'bad',
        waterQualityTo: 'good',
        waterQualityDirection: 'improving',
        turbidityMax: Math.max(prev.turbidityMax, nextTurbidity),
        lastUpdate: new Date().toISOString(),
      } : prev);
      appendDemoTurbidity(nextTurbidity);
      pushDemoMessage({ type: 'water_quality', state: 'cruising', from: 'bad', to: 'good', direction: 'improving', turbidity: nextTurbidity, uptime: 9 });
    });

    schedule(11200, () => {
      setDemoState(prev => prev ? {
        ...prev,
        deviceState: 'collecting',
        isRunning: false,
        lastGarbageClass: 'recyclable',
        recyclableCount: prev.recyclableCount + 1,
        totalCount: prev.totalCount + 1,
        sessionRecyclable: prev.sessionRecyclable + 1,
        sessionTotal: prev.sessionTotal + 1,
        turbidity: 1685,
        lastUpdate: new Date().toISOString(),
      } : prev);
      appendDemoTurbidity(1685);
      pushDemoMessage({ type: 'garbage_detected', state: 'collecting', class: 'recyclable', hazardous: 4, recyclable: 7, total: 11, turbidity: 1685 });
    });

    schedule(13600, () => {
      setDemoState(prev => prev ? {
        ...prev,
        deviceState: 'cruising',
        isRunning: true,
        lastMilestone: 11,
        lastUpdate: new Date().toISOString(),
      } : prev);
      pushDemoMessage({ type: 'milestone', state: 'cruising', count: 11, hazardous: 4, recyclable: 7, uptime: 13 });
      pushDemoMessage({ type: 'cruising_resumed', state: 'cruising', class: 'recyclable', hazardous: 4, recyclable: 7, total: 11 });
    });

    schedule(15800, () => {
      setDemoState(prev => prev ? {
        ...prev,
        deviceState: 'idle',
        isRunning: false,
        lastUpdate: new Date().toISOString(),
      } : prev);
      pushDemoMessage({ type: 'stopped', state: 'idle', uptime: 16 });
    });
  }, [appendDemoTurbidity, baseTotalRunSec, clearDemoTimers, pushDemoMessage]);

  useEffect(() => {
    return () => clearDemoTimers();
  }, [clearDemoTimers]);

  return {
    isDemoRunning,
    demoState,
    demoMessages,
    demoTurbidityHistory,
    startDemoFlow,
    stopDemoFlow,
  };
}