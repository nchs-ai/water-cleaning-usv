import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { GlassCard } from './GlassCard';
import { Activity } from 'lucide-react';
import type { TurbidityDataPoint } from '@/hooks/useMqtt';

interface TurbidityChartProps {
  data: TurbidityDataPoint[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    const isGood = val > 1600;
    return (
      <div className="bg-gray-900/95 border border-white/10 rounded-lg px-3 py-2 shadow-xl backdrop-blur-sm">
        <p className="text-xs text-gray-400">{label}</p>
        <p className={`text-sm font-bold ${isGood ? 'text-emerald-400' : 'text-red-400'}`}>
          浊度: {val}
        </p>
      </div>
    );
  }
  return null;
};

export const TurbidityChart: React.FC<TurbidityChartProps> = ({ data }) => {
  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-ocean-400" />
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">浊度趋势</h3>
        </div>
        <span className="text-xs text-gray-500">{data.length} 个数据点</span>
      </div>

      <div className="h-[220px]">
        {data.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="turbGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis
                dataKey="time"
                stroke="rgba(255,255,255,0.15)"
                tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
                tickLine={false}
              />
              <YAxis
                stroke="rgba(255,255,255,0.15)"
                tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }}
                tickLine={false}
                domain={[0, 4095]}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={1600} stroke="rgba(251,191,36,0.5)" strokeDasharray="5 5" label={{ value: '阈值', fill: 'rgba(251,191,36,0.6)', fontSize: 10, position: 'right' }} />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#38bdf8"
                strokeWidth={2}
                fill="url(#turbGradient)"
                dot={false}
                activeDot={{ r: 4, fill: '#38bdf8', stroke: '#0c4a6e', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-600 text-sm">
            等待数据中...
          </div>
        )}
      </div>
    </GlassCard>
  );
};
