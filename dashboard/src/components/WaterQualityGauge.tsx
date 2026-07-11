import React from 'react';
import { GlassCard } from './GlassCard';
import { Droplets } from 'lucide-react';

interface WaterQualityGaugeProps {
  turbidity: number;
  waterQuality: string;
}

export const WaterQualityGauge: React.FC<WaterQualityGaugeProps> = ({ turbidity, waterQuality }) => {
  const isGood = waterQuality === 'good';
  const maxTurb = 4095;
  const percentage = Math.min((turbidity / maxTurb) * 100, 100);
  const threshold = (1600 / maxTurb) * 100;

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Droplets className="w-5 h-5 text-ocean-400" />
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">水质监测</h3>
      </div>

      <div className="flex items-center justify-center my-6">
        <div className="relative w-40 h-40">
          {/* Background ring */}
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
            <circle
              cx="60" cy="60" r="50" fill="none"
              stroke={isGood ? '#34d399' : '#f87171'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${percentage * 3.14} ${314 - percentage * 3.14}`}
              className="transition-all duration-1000"
            />
            {/* Threshold marker */}
            <circle
              cx="60" cy="60" r="50" fill="none"
              stroke="rgba(251,191,36,0.4)"
              strokeWidth="2"
              strokeDasharray={`1 ${314 - 1}`}
              strokeDashoffset={`${-(threshold * 3.14)}`}
              className="-rotate-0"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-3xl font-bold ${isGood ? 'text-emerald-400' : 'text-red-400'}`}>
              {turbidity}
            </span>
            <span className="text-xs text-gray-500 mt-1">浊度值</span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isGood ? 'bg-emerald-400' : 'bg-red-400'}`} />
          <span className={`text-sm font-medium ${isGood ? 'text-emerald-400' : 'text-red-400'}`}>
            {isGood ? '水质良好' : '水质较差'}
          </span>
        </div>
        <span className="text-xs text-gray-500">阈值: 1600</span>
      </div>
    </GlassCard>
  );
};
