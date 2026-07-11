import { useState, useCallback, useRef } from 'react';
import type { ToastNotification } from '@/components/NotificationToast';
import type { MqttMessage } from '@/types';

let notifCounter = 0;

function createNotification(
  type: string,
  title: string,
  message: string,
  severity: ToastNotification['severity'],
  garbageClass?: string,
  extra?: Record<string, unknown>
): ToastNotification {
  notifCounter += 1;
  return {
    id: `notif-${Date.now()}-${notifCounter}`,
    type,
    title,
    message,
    severity,
    timestamp: Date.now(),
    garbageClass,
    extra,
  };
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<ToastNotification[]>([]);
  const processedRef = useRef<Set<string>>(new Set());

  const dismiss = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const addNotification = useCallback((notif: ToastNotification) => {
    setNotifications(prev => [notif, ...prev].slice(0, 6));
  }, []);

  const processMessages = useCallback((messages: MqttMessage[]) => {
    // Process from oldest to newest
    const sorted = [...messages].sort((a, b) => a._id.localeCompare(b._id));

    for (const msg of sorted) {
      if (processedRef.current.has(msg._id)) continue;
      processedRef.current.add(msg._id);

      // Keep the set from growing too large
      if (processedRef.current.size > 200) {
        const arr = Array.from(processedRef.current);
        processedRef.current = new Set(arr.slice(-100));
      }

      try {
        const data = JSON.parse(msg.message);
        const type = data.type;
        if (!type) continue;

        // Skip report and heartbeat – they are routine
        if (type === 'report' || type === 'heartbeat' || type === 'periodic_summary') continue;

        let notif: ToastNotification | null = null;

        switch (type) {
          case 'online':
            notif = createNotification(
              'online',
              '设备上线',
              '清洁船已成功连接到系统，准备就绪',
              'success'
            );
            break;

          case 'reconnected':
            notif = createNotification(
              'reconnected',
              '网络重连成功',
              '设备已重新连接至 MQTT 服务器',
              'warning'
            );
            break;

          case 'started':
            notif = createNotification(
              'started',
              '巡航已启动',
              '清洁船已进入巡航模式，电机运转中，正在搜索垃圾',
              'success'
            );
            break;

          case 'stopped':
            notif = createNotification(
              'stopped',
              '巡航已停止',
              '清洁船已切换至待机模式，所有执行器已停止',
              'info'
            );
            break;

          case 'garbage_detected':
          case 'garbage_alert': {
            const cls = data.class;
            const isHaz = cls === 'hazardous';
            notif = createNotification(
              type,
              isHaz ? '⚠ 检测到有害垃圾' : '♻ 检测到可回收垃圾',
              isHaz
                ? `打捞臂已抬起，等待取走有害垃圾。累计: 有害 ${data.hazardous} / 可回收 ${data.recyclable}`
                : `打捞臂已抬起，等待取走可回收垃圾。累计: 有害 ${data.hazardous} / 可回收 ${data.recyclable}`,
              isHaz ? 'critical' : 'warning',
              cls
            );
            break;
          }

          case 'cruising_resumed': {
            const wasCls = data.class;
            const wasHaz = wasCls === 'hazardous';
            notif = createNotification(
              'cruising_resumed',
              '已恢复巡航',
              `${wasHaz ? '有害' : '可回收'}垃圾已取走，清洁船恢复自动巡航`,
              'success',
              wasCls
            );
            break;
          }

          case 'counters_reset':
            notif = createNotification(
              'counters_reset',
              '计数已清零',
              '所有垃圾统计计数器已重置为零',
              'info'
            );
            break;

          case 'water_quality': {
            // data.direction may be absent if the device doesn't send it;
            // fall back to comparing the 'to' field so severity is always correct.
            const dir: string = data.direction || (data.to === 'bad' ? 'deteriorating' : 'improving');
            const isDeteriorating = dir === 'deteriorating';
            notif = createNotification(
              isDeteriorating ? 'water_quality_bad' : 'water_quality_good',
              isDeteriorating ? '水质恶化警告' : '水质已改善',
              isDeteriorating
                ? `水质从 "${data.from === 'good' ? '良好' : '较差'}" 变为 "${data.to === 'good' ? '良好' : '较差'}"，浊度: ${data.turbidity}`
                : `水质从 "${data.from === 'good' ? '良好' : '较差'}" 恢复为 "${data.to === 'good' ? '良好' : '较差'}"，浊度: ${data.turbidity}`,
              isDeteriorating ? 'error' : 'success'
            );
            break;
          }

          case 'milestone':
            notif = createNotification(
              'milestone',
              `🎉 里程碑达成`,
              `累计打捞 ${data.count} 件垃圾！有害: ${data.hazardous}，可回收: ${data.recyclable}`,
              'success'
            );
            break;

          case 'network_event':
            notif = createNotification(
              'network_event',
              '网络事件',
              `${data.event}，RSSI: ${data.rssi} dBm`,
              'info'
            );
            break;

          case 'session_summary':
            notif = createNotification(
              'session_summary',
              '会话统计',
              `本次会话: ${data.sesTotal ?? 0} 件垃圾，持续 ${Math.round((data.durationSec ?? 0) / 60)} 分钟`,
              'info'
            );
            break;

          default:
            break;
        }

        if (notif) {
          addNotification(notif);
        }
      } catch {
        // not JSON
      }
    }
  }, [addNotification]);

  return {
    notifications,
    dismiss,
    processMessages,
    addNotification,
  };
}
