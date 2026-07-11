import React from 'react';
import { GlassCard } from './GlassCard';

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit?: string;
  color?: string;
  subtitle?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({ icon, label, value, unit, color = 'text-ocean-400', subtitle }) => {
  return (
    <GlassCard className="p-5 min-h-[132px]">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-gray-400">{label}</p>
          <div className="flex items-baseline gap-1.5">
            <span className={`text-3xl font-bold leading-none ${color}`}>{value}</span>
            {unit && <span className="text-sm text-gray-500">{unit}</span>}
          </div>
          {subtitle && <p className="text-xs text-gray-500 truncate">{subtitle}</p>}
        </div>
        <div className={`p-2.5 rounded-xl border border-white/[0.08] bg-white/[0.04] ${color}`}>
          {icon}
        </div>
      </div>
    </GlassCard>
  );
};
