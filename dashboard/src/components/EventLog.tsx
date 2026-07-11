import React, { useMemo } from 'react';
import { GlassCard } from './GlassCard';
import {
  ScrollText,
  AlertTriangle,
  Play,
  Square,
  Wifi,
  RefreshCw,
  Droplets,
  Eye,
  Radio,
  Package,
  CheckCircle2,
  Recycle,
  Sparkles,
} from 'lucide-react';
import type { MqttMessage } from '@/types';

interface EventLogProps {
  messages: MqttMessage[];
}

interface TypeConfig {
  icon: React.ReactNode;
  color: string;
  label: string;
  bgAccent?: string;
}

const typeConfig: Record<string, TypeConfig> = {
  online: { icon: <Wifi className="w-3.5 h-3.5" />, color: 'text-emerald-400', label: '上线', bgAccent: 'bg-emerald-500/5' },
  started: { icon: <Play className="w-3.5 h-3.5" />, color: 'text-emerald-400', label: '启动巡航', bgAccent: 'bg-emerald-500/5' },
  stopped: { icon: <Square className="w-3.5 h-3.5" />, color: 'text-red-400', label: '停止巡航', bgAccent: 'bg-red-500/5' },
  garbage_detected: { icon: <AlertTriangle className="w-3.5 h-3.5" />, color: 'text-amber-400', label: '检测到垃圾', bgAccent: 'bg-amber-500/8' },
  garbage_alert: { icon: <AlertTriangle className="w-3.5 h-3.5" />, color: 'text-amber-400', label: '垃圾警报', bgAccent: 'bg-amber-500/8' },
  cruising_resumed: { icon: <CheckCircle2 className="w-3.5 h-3.5" />, color: 'text-ocean-400', label: '恢复巡航', bgAccent: 'bg-ocean-500/5' },
  counters_reset: { icon: <RefreshCw className="w-3.5 h-3.5" />, color: 'text-purple-400', label: '计数清零', bgAccent: 'bg-purple-500/5' },
  water_quality: { icon: <Droplets className="w-3.5 h-3.5" />, color: 'text-cyan-400', label: '水质变化', bgAccent: 'bg-cyan-500/5' },
  report: { icon: <Eye className="w-3.5 h-3.5" />, color: 'text-gray-400', label: '状态报告' },
  reconnected: { icon: <Wifi className="w-3.5 h-3.5" />, color: 'text-yellow-400', label: '重新连接', bgAccent: 'bg-yellow-500/5' },
  heartbeat: { icon: <Radio className="w-3.5 h-3.5" />, color: 'text-gray-500', label: '心跳' },
  milestone: { icon: <Sparkles className="w-3.5 h-3.5" />, color: 'text-purple-400', label: '里程碑', bgAccent: 'bg-purple-500/5' },
  network_event: { icon: <Wifi className="w-3.5 h-3.5" />, color: 'text-blue-400', label: '网络事件' },
};

interface ParsedEvent {
  id: string;
  type: string;
  config: TypeConfig;
  time: string;
  detail: string;
  raw: string;
  isImportant: boolean;
  garbageClass?: string;
}

const importantTypes = new Set([
  'online', 'started', 'stopped', 'garbage_detected', 'garbage_alert',
  'cruising_resumed', 'water_quality', 'milestone', 'counters_reset', 'reconnected',
]);

export const EventLog: React.FC<EventLogProps> = ({ messages }) => {
  const events = useMemo<ParsedEvent[]>(() => {
    return messages.slice(0, 50).map(msg => {
      let type = 'unknown';
      let detail = msg.message;
      let garbageClass: string | undefined;

      try {
        const data = JSON.parse(msg.message);
        type = data.type || 'unknown';

        if (type === 'garbage_detected' || type === 'garbage_alert') {
          const cls = data.class === 'hazardous' ? '有害' : '可回收';
          garbageClass = data.class;
          detail = `发现${cls}垃圾！累计: 有害 ${data.hazardous} / 可回收 ${data.recyclable} / 总计 ${data.total}`;
        } else if (type === 'water_quality') {
          const dir = data.direction === 'deteriorating' ? '⬇ 恶化' : '⬆ 改善';
          const from = data.from === 'good' ? '良好' : '较差';
          const to = data.to === 'good' ? '良好' : '较差';
          detail = `水质${dir}: ${from} → ${to} (浊度: ${data.turbidity})`;
        } else if (type === 'report') {
          const st = data.state === 'idle' ? '待机' : data.state === 'cruising' ? '巡航' : data.state === 'collecting' ? '打捞' : data.state;
          detail = `[${st}] 浊度:${data.turbidity} 有害:${data.hazardous} 可回收:${data.recyclable} 总:${data.total}`;
        } else if (type === 'started') {
          detail = '✅ 系统已启动巡航模式，电机运转中';
        } else if (type === 'stopped') {
          detail = '⏹ 系统已停止，所有执行器已关闭';
        } else if (type === 'online') {
          detail = '🟢 设备已上线，系统准备就绪';
        } else if (type === 'reconnected') {
          detail = '🔄 网络重连成功，恢复通信';
        } else if (type === 'counters_reset') {
          detail = '🔢 垃圾计数已清零归位';
        } else if (type === 'cruising_resumed') {
          const clsStr = data.class === 'hazardous' ? '有害' : '可回收';
          garbageClass = data.class;
          detail = `✅ ${clsStr}垃圾已取走，恢复自动巡航`;
        } else if (type === 'heartbeat') {
          detail = `浊度:${data.turbidity} 总计:${data.total} RSSI:${data.rssi}dBm`;
        } else if (type === 'milestone') {
          detail = `🎉 达成里程碑: 第 ${data.count} 件! 有害:${data.hazardous} 可回收:${data.recyclable}`;
        } else if (type === 'session_summary') {
          detail = `📊 会话: ${data.sesTotal ?? 0} 件, 持续 ${Math.round((data.durationSec ?? 0) / 60)}m`;
        } else {
          detail = JSON.stringify(data).slice(0, 80);
        }
      } catch {
        detail = msg.message.slice(0, 80);
      }

      const config = typeConfig[type] || { icon: <Radio className="w-3.5 h-3.5" />, color: 'text-gray-500', label: type };
      const time = new Date(msg.created).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      return {
        id: msg._id,
        type,
        config,
        time,
        detail,
        raw: msg.message,
        isImportant: importantTypes.has(type),
        garbageClass,
      };
    });
  }, [messages]);

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ScrollText className="w-5 h-5 text-ocean-400" />
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">事件日志</h3>
        </div>
        <span className="text-xs text-gray-500">{messages.length} 条</span>
      </div>

      <div className="space-y-1 max-h-[400px] overflow-y-auto pr-1">
        {events.length === 0 ? (
          <div className="text-center text-gray-600 py-8 text-sm">等待事件...</div>
        ) : (
          events.map((evt, i) => (
            <div
              key={evt.id}
              className={`flex items-start gap-3 px-3 py-2.5 rounded-lg transition-colors hover:bg-white/[0.03] ${
                i === 0 ? 'animate-slide-in' : ''
              } ${evt.config.bgAccent && evt.isImportant ? evt.config.bgAccent : ''} ${
                i === 0 ? 'bg-white/[0.02]' : ''
              }`}
            >
              {/* Left accent bar for important events */}
              {evt.isImportant && (
                <div className={`w-0.5 self-stretch rounded-full flex-shrink-0 ${
                  evt.type === 'garbage_detected' || evt.type === 'garbage_alert'
                    ? evt.garbageClass === 'hazardous' ? 'bg-red-400' : 'bg-amber-400'
                    : evt.type === 'water_quality'
                      ? 'bg-cyan-400'
                      : evt.type === 'started' || evt.type === 'online' || evt.type === 'cruising_resumed'
                        ? 'bg-emerald-400'
                        : evt.type === 'stopped'
                          ? 'bg-red-400'
                          : 'bg-purple-400'
                }`} />
              )}

              <div className={`mt-0.5 flex-shrink-0 ${evt.config.color}`}>
                {/* Special icons for garbage class */}
                {(evt.type === 'garbage_detected' || evt.type === 'garbage_alert') && evt.garbageClass === 'recyclable'
                  ? <Recycle className="w-3.5 h-3.5" />
                  : evt.config.icon
                }
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`text-xs font-semibold ${evt.config.color}`}>
                    {evt.config.label}
                  </span>
                  {evt.isImportant && (
                    <Package className="w-2.5 h-2.5 text-gray-600" />
                  )}
                  <span className="text-[10px] text-gray-600">{evt.time}</span>
                </div>
                <p className="text-xs text-gray-400 truncate">{evt.detail}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </GlassCard>
  );
};
