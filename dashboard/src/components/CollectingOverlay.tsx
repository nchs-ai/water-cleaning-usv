import React, { useEffect, useState, useCallback } from 'react';
import { AlertTriangle, Recycle, Trash2, ArrowDown, Hand, Sparkles, X } from 'lucide-react';

interface CollectingOverlayProps {
  visible: boolean;
  garbageClass: string | null;
  hazardousCount: number;
  recyclableCount: number;
  totalCount: number;
  onDismiss?: () => void;
}

export const CollectingOverlay: React.FC<CollectingOverlayProps> = ({
  visible,
  garbageClass,
  hazardousCount,
  recyclableCount,
  totalCount,
  onDismiss,
}) => {
  const [show, setShow] = useState(false);
  const [pulsePhase, setPulsePhase] = useState(0);

  useEffect(() => {
    if (visible) {
      requestAnimationFrame(() => setShow(true));
    } else {
      setShow(false);
    }
  }, [visible]);

  const handleDismiss = useCallback(() => {
    // Trigger exit animation first, then notify parent
    setShow(false);
    setTimeout(() => onDismiss?.(), 650);
  }, [onDismiss]);

  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      setPulsePhase(p => (p + 1) % 3);
    }, 800);
    return () => clearInterval(interval);
  }, [visible]);

  if (!visible && !show) return null;

  const isHazardous = garbageClass === 'hazardous';
  const typeLabel = isHazardous ? '有害垃圾' : '可回收垃圾';
  const typeIcon = isHazardous
    ? <AlertTriangle className="w-16 h-16" />
    : <Recycle className="w-16 h-16" />;
  const accentColor = isHazardous ? 'red' : 'emerald';

  const colorClasses = {
    red: {
      gradient: 'from-red-950/98 via-red-900/95 to-gray-950/98',
      iconBg: 'from-red-500/30 to-red-600/20',
      iconBorder: 'border-red-500/50',
      iconText: 'text-red-400',
      iconShadow: 'shadow-[0_0_80px_rgba(239,68,68,0.3)]',
      pulseBorder: 'border-red-500/30',
      titleText: 'from-red-300 to-red-500',
      subtitleBg: 'bg-red-500/10 border-red-500/30',
      subtitleText: 'text-red-300',
      statBg: 'bg-red-500/10 border-red-500/20',
      ring: 'border-red-500/20',
      ring2: 'border-red-500/10',
      ring3: 'border-red-500/5',
      particle: 'bg-red-400',
      promptBg: 'from-red-500/20 to-red-600/10 border-red-500/30',
      promptText: 'text-red-300',
      arrowText: 'text-red-400',
      dotBg: 'bg-red-400',
    },
    emerald: {
      gradient: 'from-emerald-950/98 via-emerald-900/95 to-gray-950/98',
      iconBg: 'from-emerald-500/30 to-emerald-600/20',
      iconBorder: 'border-emerald-500/50',
      iconText: 'text-emerald-400',
      iconShadow: 'shadow-[0_0_80px_rgba(16,185,129,0.3)]',
      pulseBorder: 'border-emerald-500/30',
      titleText: 'from-emerald-300 to-emerald-500',
      subtitleBg: 'bg-emerald-500/10 border-emerald-500/30',
      subtitleText: 'text-emerald-300',
      statBg: 'bg-emerald-500/10 border-emerald-500/20',
      ring: 'border-emerald-500/20',
      ring2: 'border-emerald-500/10',
      ring3: 'border-emerald-500/5',
      particle: 'bg-emerald-400',
      promptBg: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30',
      promptText: 'text-emerald-300',
      arrowText: 'text-emerald-400',
      dotBg: 'bg-emerald-400',
    },
  };

  const c = colorClasses[accentColor];

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center transition-all duration-700 ${
        show ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div className={`absolute inset-0 bg-gradient-to-br ${c.gradient} backdrop-blur-xl`} />

      {/* Manual close button */}
      <button
        type="button"
        onClick={handleDismiss}
        title="关闭全屏提示"
        className={`absolute top-5 right-5 z-20 flex items-center gap-2 px-4 py-2.5 rounded-xl border ${
          isHazardous
            ? 'border-red-500/40 bg-red-500/15 text-red-300 hover:bg-red-500/25'
            : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
        } text-sm font-medium transition-colors`}
      >
        <X className="w-4 h-4" />
        关闭提示
      </button>

      {/* Animated concentric rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className={`absolute w-[500px] h-[500px] rounded-full border ${c.ring} animate-[ping_3s_ease-in-out_infinite]`} />
        <div className={`absolute w-[650px] h-[650px] rounded-full border ${c.ring2} animate-[ping_3s_ease-in-out_infinite_0.5s]`} />
        <div className={`absolute w-[800px] h-[800px] rounded-full border ${c.ring3} animate-[ping_3s_ease-in-out_infinite_1s]`} />
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className={`absolute w-1.5 h-1.5 rounded-full ${c.particle} opacity-20`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${3 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className={`relative z-10 flex flex-col items-center text-center px-6 max-w-xl transition-all duration-700 ${
        show ? 'translate-y-0 scale-100' : 'translate-y-8 scale-95'
      }`}>

        {/* Main icon container */}
        <div className="relative mb-8">
          {/* Outer pulse ring */}
          <div className={`absolute -inset-6 rounded-full border-2 ${c.pulseBorder} animate-ping`} />
          <div className={`absolute -inset-12 rounded-full border ${c.pulseBorder} opacity-50 animate-[ping_2s_ease-in-out_infinite_0.3s]`} />

          {/* Icon circle */}
          <div className={`relative w-32 h-32 rounded-full bg-gradient-to-br ${c.iconBg} border-2 ${c.iconBorder} ${c.iconShadow} flex items-center justify-center animate-pulse`}>
            <div className={c.iconText}>
              {typeIcon}
            </div>
          </div>

          {/* Sparkle decorations */}
          <Sparkles className={`absolute -top-2 -right-2 w-6 h-6 ${c.iconText} animate-pulse opacity-70`} />
          <Sparkles className={`absolute -bottom-1 -left-3 w-5 h-5 ${c.iconText} animate-pulse opacity-50`} style={{ animationDelay: '0.5s' }} />
        </div>

        {/* Status text */}
        <div className="space-y-4 mb-8">
          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border ${c.subtitleBg}`}>
            <Trash2 className={`w-4 h-4 ${c.subtitleText}`} />
            <span className={`text-sm font-medium ${c.subtitleText}`}>垃圾检测中</span>
          </div>

          <h1 className={`text-5xl sm:text-6xl font-black bg-gradient-to-r ${c.titleText} bg-clip-text text-transparent leading-tight`}>
            {typeLabel}
          </h1>

          <p className="text-lg text-gray-300/80 max-w-md">
            系统已停止巡航，打捞臂已抬起
          </p>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-4 mb-10">
          <div className={`flex flex-col items-center px-5 py-3 rounded-2xl border ${c.statBg}`}>
            <span className="text-2xl font-bold text-red-400">{hazardousCount}</span>
            <span className="text-xs text-gray-400 mt-0.5">有害</span>
          </div>
          <div className={`flex flex-col items-center px-5 py-3 rounded-2xl border ${c.statBg}`}>
            <span className="text-2xl font-bold text-emerald-400">{recyclableCount}</span>
            <span className="text-xs text-gray-400 mt-0.5">可回收</span>
          </div>
          <div className={`flex flex-col items-center px-5 py-3 rounded-2xl border ${c.statBg}`}>
            <span className="text-2xl font-bold text-ocean-400">{totalCount}</span>
            <span className="text-xs text-gray-400 mt-0.5">总计</span>
          </div>
        </div>

        {/* Action prompt */}
        <div className={`relative bg-gradient-to-br ${c.promptBg} border rounded-2xl px-8 py-5 w-full max-w-md`}>
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <Hand className={`w-6 h-6 ${c.promptText} animate-bounce`} />
              <span className={`text-lg font-bold ${c.promptText}`}>请取走垃圾</span>
            </div>
            <p className="text-sm text-gray-400">
              取走垃圾后，系统将自动恢复巡航
            </p>

            {/* Animated arrows */}
            <div className="flex items-center gap-1 mt-2">
              {[0, 1, 2].map(i => (
                <ArrowDown
                  key={i}
                  className={`w-5 h-5 transition-all duration-300 ${c.arrowText} ${
                    pulsePhase === i ? 'opacity-100 translate-y-0.5' : 'opacity-30'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Scanning line effect */}
          <div className="absolute inset-x-0 top-0 h-full rounded-2xl overflow-hidden pointer-events-none">
            <div
              className={`absolute inset-x-0 h-px bg-gradient-to-r from-transparent ${
                isHazardous ? 'via-red-400/50' : 'via-emerald-400/50'
              } to-transparent`}
              style={{
                animation: 'scan 2s ease-in-out infinite',
                top: '0',
              }}
            />
          </div>
        </div>

        {/* Bottom pulsing dots */}
        <div className="flex items-center gap-2 mt-6">
          {[0, 1, 2].map(i => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full ${c.dotBg} transition-opacity duration-500`}
              style={{ opacity: pulsePhase === i ? 1 : 0.2 }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
