import React from 'react';
import {
  Anchor,
  Navigation,
  Pause,
  Droplets,
  AlertTriangle,
  CheckCircle2,
  Wifi,
} from 'lucide-react';

interface StatusBannerProps {
  deviceState: string;
  turbidity: number;
  lastGarbageClass: string | null;
  isConnected: boolean;
  wifiRssi: number | null;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({
  deviceState,
  turbidity,
  lastGarbageClass,
  isConnected,
  wifiRssi,
}) => {
  if (!isConnected) {
    return (
      <div className="rounded-2xl border border-gray-500/20 bg-gray-900/50 backdrop-blur-xl px-5 py-3 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-gray-500/10 flex items-center justify-center">
          <Wifi className="w-5 h-5 text-gray-500" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-gray-400">等待连接设备...</p>
          <p className="text-xs text-gray-600 mt-0.5">请检查网络连接或点击连接按钮</p>
        </div>
      </div>
    );
  }

  const bannerConfigs: Record<string, {
    icon: React.ReactNode;
    bg: string;
    border: string;
    title: string;
    subtitle: string;
    glow?: string;
  }> = {
    idle: {
      icon: <Anchor className="w-5 h-5 text-blue-400" />,
      bg: 'bg-blue-950/40',
      border: 'border-blue-500/20',
      title: '系统待机中',
      subtitle: '所有执行器已停止，点击「启动巡航」开始工作',
    },
    cruising: {
      icon: <Navigation className="w-5 h-5 text-emerald-400" />,
      bg: 'bg-emerald-950/30',
      border: 'border-emerald-500/20',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.08)]',
      title: '正在巡航中',
      subtitle: `电机运转 · HuskyLens 识别中${wifiRssi !== null ? ` · 信号 ${wifiRssi} dBm` : ''}`,
    },
    collecting: {
      icon: lastGarbageClass === 'hazardous'
        ? <AlertTriangle className="w-5 h-5 text-red-400" />
        : <CheckCircle2 className="w-5 h-5 text-amber-400" />,
      bg: lastGarbageClass === 'hazardous' ? 'bg-red-950/40' : 'bg-amber-950/40',
      border: lastGarbageClass === 'hazardous' ? 'border-red-500/30' : 'border-amber-500/30',
      glow: lastGarbageClass === 'hazardous'
        ? 'shadow-[0_0_25px_rgba(239,68,68,0.1)]'
        : 'shadow-[0_0_25px_rgba(245,158,11,0.1)]',
      title: lastGarbageClass === 'hazardous' ? '⚠ 捕获有害垃圾' : '♻ 捕获可回收垃圾',
      subtitle: '打捞臂已抬起，电机已停止 · 请取走垃圾以恢复巡航',
    },
  };

  const config = bannerConfigs[deviceState] || bannerConfigs.idle;

  const showWaterWarning = turbidity <= 1600;

  return (
    <div className="space-y-2">
      <div className={`rounded-2xl border ${config.border} ${config.bg} ${config.glow || ''} backdrop-blur-xl px-5 py-3 flex items-center gap-4 transition-all duration-500`}>
        <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
          {config.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-200">{config.title}</p>
          <p className="text-xs text-gray-500 mt-0.5 truncate">{config.subtitle}</p>
        </div>
        {deviceState === 'cruising' && (
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-emerald-400 font-medium">运行中</span>
          </div>
        )}
        {deviceState === 'collecting' && (
          <div className="flex items-center gap-1.5 flex-shrink-0 animate-pulse">
            <Pause className="w-4 h-4 text-amber-400" />
            <span className="text-xs text-amber-400 font-medium">已暂停</span>
          </div>
        )}
      </div>

      {showWaterWarning && deviceState !== 'idle' && (
        <div className="rounded-xl border border-red-500/20 bg-red-950/30 backdrop-blur-xl px-4 py-2.5 flex items-center gap-3">
          <Droplets className="w-4 h-4 text-red-400 flex-shrink-0" />
          <p className="text-xs text-red-300">
            水质较差 · 浊度 {turbidity} (阈值 1600) · 请注意水域环境
          </p>
        </div>
      )}
    </div>
  );
};
