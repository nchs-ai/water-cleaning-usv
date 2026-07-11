import React from 'react';
import { GlassCard } from './GlassCard';
import { StatusBadge } from './StatusBadge';
import { Wifi, WifiOff, Clock, Zap, Ship, Radio } from 'lucide-react';

interface DeviceVisualProps {
  deviceState: string;
  wifiRssi: number | null;
  uptimeSec: number;
  lastUpdate: string | null;
  isConnected: boolean;
}

function formatUptime(sec: number): string {
  if (sec <= 0) return '0s';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function rssiToQuality(rssi: number | null): { label: string; bars: number; color: string } {
  if (rssi === null) return { label: '较好', bars: 3, color: 'text-green-400' };
  if (rssi >= -50) return { label: '极好', bars: 4, color: 'text-emerald-400' };
  if (rssi >= -65) return { label: '良好', bars: 3, color: 'text-green-400' };
  if (rssi >= -75) return { label: '一般', bars: 2, color: 'text-yellow-400' };
  if (rssi >= -85) return { label: '较弱', bars: 1, color: 'text-orange-400' };
  return { label: '很弱', bars: 1, color: 'text-red-400' };
}

/* Top-down boat silhouette SVG */
const BoatSilhouette: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 64 96" fill="none" className={className}>
    <path
      d="M32 4 C28 4, 18 18, 16 32 L16 68 C16 78, 22 92, 32 92 C42 92, 48 78, 48 68 L48 32 C46 18, 36 4, 32 4Z"
      fill="currentColor"
      fillOpacity="0.12"
      stroke="currentColor"
      strokeOpacity="0.5"
      strokeWidth="1.5"
    />
    <path d="M32 16 L32 52" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
    <circle cx="32" cy="42" r="5" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1" />
    <path d="M24 62 L40 62" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" strokeLinecap="round" />
    <path d="M26 68 L38 68" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

/* WiFi signal strength bars */
const SignalBars: React.FC<{ bars: number; color: string }> = ({ bars, color }) => (
  <div className="flex items-end gap-[3px] h-3.5">
    {[1, 2, 3, 4].map(i => (
      <div
        key={i}
        className={`w-[3px] rounded-full transition-colors duration-300 ${
          i <= bars ? color.replace('text-', 'bg-') : 'bg-white/10'
        }`}
        style={{ height: `${40 + i * 15}%` }}
      />
    ))}
  </div>
);

export const DeviceVisual: React.FC<DeviceVisualProps> = ({ deviceState, wifiRssi, uptimeSec, lastUpdate, isConnected }) => {
  const isCruising = deviceState === 'cruising';
  const isCollecting = deviceState === 'collecting';
  const isIdle = deviceState === 'idle';
  const rssiInfo = rssiToQuality(wifiRssi);

  return (
    <GlassCard className={`p-0 overflow-hidden transition-all duration-700 ${
      isCollecting
        ? 'border-amber-500/30 shadow-[0_0_40px_rgba(245,158,11,0.12)]'
        : isCruising
          ? 'border-emerald-500/25 shadow-[0_0_40px_rgba(16,185,129,0.1)]'
          : 'border-ocean-500/15'
    }`}>

      {/* ─── Radar / Sonar visualization area ─── */}
      <div className="relative h-56 flex items-center justify-center overflow-hidden">
        {/* Subtle grid lines */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />

        {/* Radial gradient backdrop */}
        <div className={`absolute inset-0 transition-all duration-700 ${
          isCollecting
            ? 'bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.08)_0%,transparent_70%)]'
            : isCruising
              ? 'bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.08)_0%,transparent_70%)]'
              : 'bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.05)_0%,transparent_70%)]'
        }`} />

        {/* Animated concentric rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[80, 120, 160].map((size) => (
            <div
              key={size}
              className={`absolute rounded-full border transition-colors duration-700 ${
                isCollecting
                  ? 'border-amber-400/[0.07]'
                  : isCruising
                    ? 'border-emerald-400/[0.07]'
                    : 'border-ocean-400/[0.05]'
              }`}
              style={{ width: size, height: size }}
            />
          ))}
        </div>

        {/* Radar sweep arm — only when cruising */}
        {isCruising && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-40 h-40 rounded-full animate-radar" style={{ transformOrigin: 'center' }}>
              <div className="absolute top-1/2 left-1/2 w-1/2 h-0.5 origin-left"
                style={{
                  background: 'linear-gradient(90deg, rgba(16,185,129,0.4), transparent)',
                }}
              />
            </div>
          </div>
        )}

        {/* Expanding sonar pulse rings */}
        {(isCruising || isCollecting) && (
          <>
            <div className={`absolute rounded-full animate-ripple ${
              isCollecting ? 'border border-amber-400/25' : 'border border-emerald-400/20'
            }`} style={{ width: 50, height: 50 }} />
            <div className={`absolute rounded-full animate-ripple ${
              isCollecting ? 'border border-amber-400/15' : 'border border-emerald-400/12'
            }`} style={{ width: 50, height: 50, animationDelay: '0.75s' }} />
          </>
        )}

        {/* Central boat */}
        <div className={`relative z-10 transition-all duration-500 ${isCruising ? 'animate-float' : ''}`}>
          {/* Glow behind the boat */}
          <div className={`absolute -inset-4 rounded-full blur-xl transition-colors duration-700 ${
            isCollecting
              ? 'bg-amber-400/15'
              : isCruising
                ? 'bg-emerald-400/10'
                : 'bg-ocean-400/8'
          } ${isIdle ? 'animate-glow-breathe' : ''}`} />

          <BoatSilhouette className={`relative w-14 h-20 transition-colors duration-500 ${
            isCollecting
              ? 'text-amber-400'
              : isCruising
                ? 'text-emerald-400'
                : 'text-ocean-400'
          } ${isCruising ? 'animate-boat-drift' : ''} ${isCollecting ? 'animate-pulse' : ''}`} />

          {/* Collecting indicator */}
          {isCollecting && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-500/50 flex items-center justify-center animate-bounce">
                <Zap className="w-3 h-3 text-amber-400" />
              </div>
            </div>
          )}
        </div>

        {/* Wave lines at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-12 overflow-hidden">
          <svg className="absolute bottom-0 w-full" viewBox="0 0 400 40" preserveAspectRatio="none" style={{ height: 40 }}>
            <path
              d="M0 28 C50 20, 100 36, 150 28 C200 20, 250 36, 300 28 C350 20, 400 36, 400 28 L400 40 L0 40Z"
              className={`transition-colors duration-700 ${
                isCollecting ? 'fill-amber-900/20' : 'fill-ocean-900/25'
              }`}
            />
            <path
              d="M0 32 C60 24, 120 38, 180 32 C240 24, 300 38, 360 32 C380 28, 400 34, 400 32 L400 40 L0 40Z"
              className={`transition-colors duration-700 ${
                isCollecting ? 'fill-amber-950/25' : 'fill-ocean-950/30'
              }`}
            />
          </svg>
        </div>

        {/* Header overlay — top-left name, top-right badge */}
        <div className="absolute top-4 left-5 right-5 flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Ship className={`w-4 h-4 ${
              isCollecting ? 'text-amber-400' : 'text-ocean-400'
            }`} />
            <span className="text-sm font-semibold text-white/90 tracking-wide">清洁船 Alpha</span>
          </div>
          <StatusBadge state={deviceState} />
        </div>
      </div>

      {/* ─── Content area beneath visualization ─── */}
      <div className="relative z-10 px-5 pb-5 pt-3 space-y-3">

        {/* State-specific message */}
        {isCollecting && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 animate-slide-in">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <p className="text-xs text-amber-200/90 font-medium tracking-wide">检测到垃圾 · 等待取走</p>
          </div>
        )}
        {isCruising && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-emerald-500/8 border border-emerald-500/15">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <p className="text-xs text-emerald-200/80 font-medium tracking-wide">正在巡航搜索垃圾…</p>
          </div>
        )}
        {isIdle && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-ocean-500/5 border border-ocean-500/10">
            <div className="w-1.5 h-1.5 rounded-full bg-ocean-400/60" />
            <p className="text-xs text-ocean-300/60 font-medium tracking-wide">待机中 · 等待启动指令</p>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2">
          {/* WiFi */}
          <div className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <div className="flex items-center gap-1.5">
              {isConnected ? (
                <Wifi className={`w-3.5 h-3.5 ${rssiInfo.color}`} />
              ) : (
                <WifiOff className="w-3.5 h-3.5 text-red-400" />
              )}
              <SignalBars bars={rssiInfo.bars} color={rssiInfo.color} />
            </div>
            <span className="text-[10px] text-gray-500 leading-none">
              {wifiRssi !== null ? `${wifiRssi} dBm` : '—'}
            </span>
            <span className={`text-[10px] font-semibold leading-none ${rssiInfo.color}`}>{rssiInfo.label}</span>
          </div>

          {/* Uptime */}
          <div className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <Clock className="w-3.5 h-3.5 text-ocean-400" />
            <span className="text-[10px] text-gray-500 leading-none">运行时间</span>
            <span className="text-[10px] font-semibold text-ocean-300 leading-none">{formatUptime(uptimeSec)}</span>
          </div>

          {/* MQTT */}
          <div className="flex flex-col items-center gap-1.5 py-2.5 px-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
            <div className="relative">
              <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-400' : 'text-red-400'}`} />
              {isConnected && (
                <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
            </div>
            <span className="text-[10px] text-gray-500 leading-none">MQTT</span>
            <span className={`text-[10px] font-semibold leading-none ${isConnected ? 'text-emerald-400' : 'text-red-400'}`}>
              {isConnected ? '已连接' : '离线'}
            </span>
          </div>
        </div>

        {/* Timestamp */}
        {lastUpdate && (
          <p className="text-[10px] text-gray-600 text-center pt-1">
            最后更新: {new Date(lastUpdate).toLocaleString('zh-CN')}
          </p>
        )}
      </div>
    </GlassCard>
  );
};
