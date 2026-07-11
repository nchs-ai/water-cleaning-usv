import React, { useEffect, useState } from 'react';
import {
  Wifi,
  Play,
  Square,
  AlertTriangle,
  RefreshCw,
  Droplets,
  Recycle,
  Radio,
  CheckCircle2,
  XCircle,
  ArrowRightLeft,
  Sparkles,
  X,
} from 'lucide-react';

export interface ToastNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'error' | 'critical';
  timestamp: number;
  garbageClass?: string;
  extra?: Record<string, unknown>;
}

interface NotificationToastProps {
  notifications: ToastNotification[];
  onDismiss: (id: string) => void;
}

const severityConfig = {
  info: {
    border: 'border-ocean-500/40',
    bg: 'bg-ocean-950/90',
    iconBg: 'bg-ocean-500/20',
    titleColor: 'text-ocean-300',
    glow: 'shadow-[0_0_30px_rgba(14,165,233,0.15)]',
    progressColor: 'bg-ocean-400',
  },
  success: {
    border: 'border-emerald-500/40',
    bg: 'bg-emerald-950/90',
    iconBg: 'bg-emerald-500/20',
    titleColor: 'text-emerald-300',
    glow: 'shadow-[0_0_30px_rgba(16,185,129,0.15)]',
    progressColor: 'bg-emerald-400',
  },
  warning: {
    border: 'border-amber-500/40',
    bg: 'bg-amber-950/90',
    iconBg: 'bg-amber-500/20',
    titleColor: 'text-amber-300',
    glow: 'shadow-[0_0_30px_rgba(245,158,11,0.15)]',
    progressColor: 'bg-amber-400',
  },
  error: {
    border: 'border-red-500/40',
    bg: 'bg-red-950/90',
    iconBg: 'bg-red-500/20',
    titleColor: 'text-red-300',
    glow: 'shadow-[0_0_30px_rgba(239,68,68,0.15)]',
    progressColor: 'bg-red-400',
  },
  critical: {
    border: 'border-red-500/60',
    bg: 'bg-red-950/95',
    iconBg: 'bg-red-500/30',
    titleColor: 'text-red-200',
    glow: 'shadow-[0_0_50px_rgba(239,68,68,0.25)]',
    progressColor: 'bg-red-500',
  },
};

function getTypeIcon(type: string, garbageClass?: string): React.ReactNode {
  switch (type) {
    case 'online':
      return <Wifi className="w-5 h-5 text-emerald-400" />;
    case 'reconnected':
      return <Wifi className="w-5 h-5 text-yellow-400" />;
    case 'started':
      return <Play className="w-5 h-5 text-emerald-400" />;
    case 'stopped':
      return <Square className="w-5 h-5 text-red-400" />;
    case 'garbage_detected':
    case 'garbage_alert':
      return garbageClass === 'hazardous'
        ? <AlertTriangle className="w-5 h-5 text-red-400" />
        : <Recycle className="w-5 h-5 text-emerald-400" />;
    case 'cruising_resumed':
      return <CheckCircle2 className="w-5 h-5 text-ocean-400" />;
    case 'counters_reset':
      return <RefreshCw className="w-5 h-5 text-purple-400" />;
    case 'water_quality':
      return <Droplets className="w-5 h-5 text-cyan-400" />;
    case 'water_quality_bad':
      return <XCircle className="w-5 h-5 text-red-400" />;
    case 'water_quality_good':
      return <Sparkles className="w-5 h-5 text-emerald-400" />;
    case 'network_event':
      return <ArrowRightLeft className="w-5 h-5 text-blue-400" />;
    case 'milestone':
      return <Sparkles className="w-5 h-5 text-purple-400" />;
    default:
      return <Radio className="w-5 h-5 text-gray-400" />;
  }
}

const SingleToast: React.FC<{ notification: ToastNotification; onDismiss: (id: string) => void }> = ({
  notification,
  onDismiss,
}) => {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(100);
  const config = severityConfig[notification.severity];
  const duration = notification.severity === 'critical' ? 8000 : 5000;

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));

    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        clearInterval(timer);
        setVisible(false);
        setTimeout(() => onDismiss(notification.id), 400);
      }
    }, 50);

    return () => clearInterval(timer);
  }, [notification.id, notification.severity, duration, onDismiss]);

  const handleDismiss = () => {
    setVisible(false);
    setTimeout(() => onDismiss(notification.id), 400);
  };

  return (
    <div
      className={`relative w-[380px] rounded-2xl border ${config.border} ${config.bg} ${config.glow} backdrop-blur-xl overflow-hidden transition-all duration-400 ${
        visible
          ? 'opacity-100 translate-x-0 scale-100'
          : 'opacity-0 translate-x-8 scale-95'
      }`}
    >
      {/* Top accent line */}
      <div className={`absolute top-0 inset-x-0 h-px ${config.progressColor} opacity-60`} />

      <div className="p-4">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className={`flex-shrink-0 w-10 h-10 rounded-xl ${config.iconBg} flex items-center justify-center`}>
            {getTypeIcon(notification.type, notification.garbageClass)}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h4 className={`text-sm font-bold ${config.titleColor}`}>
                {notification.title}
              </h4>
              <button
                onClick={handleDismiss}
                className="flex-shrink-0 p-1 rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-3.5 h-3.5 text-gray-500" />
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1 leading-relaxed">
              {notification.message}
            </p>
            <span className="text-[10px] text-gray-600 mt-1.5 block">
              {new Date(notification.timestamp).toLocaleTimeString('zh-CN')}
            </span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 inset-x-0 h-0.5 bg-white/5">
        <div
          className={`h-full ${config.progressColor} opacity-60 transition-all duration-100 ease-linear`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};

export const NotificationToast: React.FC<NotificationToastProps> = ({ notifications, onDismiss }) => {
  return (
    <div className="fixed top-4 right-4 z-[90] flex flex-col gap-3 pointer-events-none">
      {notifications.map(n => (
        <div key={n.id} className="pointer-events-auto">
          <SingleToast notification={n} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
};
