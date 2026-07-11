import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { GlassCard } from './GlassCard';
import { Trash2 } from 'lucide-react';

interface GarbageStatsProps {
  hazardous: number;
  recyclable: number;
  total: number;
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900/95 border border-white/10 rounded-lg px-3 py-2 shadow-xl backdrop-blur-sm">
        <p className="text-sm font-medium" style={{ color: payload[0].payload.fill }}>
          {payload[0].name}: {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

export const GarbageStats: React.FC<GarbageStatsProps> = ({ hazardous, recyclable, total }) => {
  const data = [
    { name: '有害垃圾', value: hazardous || 0, fill: '#f87171' },
    { name: '可回收垃圾', value: recyclable || 0, fill: '#34d399' },
  ].filter(d => d.value > 0);

  const emptyData = [{ name: '暂无', value: 1, fill: 'rgba(255,255,255,0.05)' }];

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-2 mb-4">
        <Trash2 className="w-5 h-5 text-ocean-400" />
        <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">垃圾分类统计</h3>
      </div>

      <div className="flex items-center gap-6">
        <div className="w-32 h-32 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data.length > 0 ? data : emptyData}
                cx="50%"
                cy="50%"
                innerRadius={32}
                outerRadius={52}
                paddingAngle={data.length > 1 ? 5 : 0}
                dataKey="value"
                stroke="none"
              >
                {(data.length > 0 ? data : emptyData).map((entry, index) => (
                  <Cell key={index} fill={entry.fill} />
                ))}
              </Pie>
              {data.length > 0 && <Tooltip content={<CustomTooltip />} />}
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <span className="text-sm text-gray-400">有害垃圾</span>
            </div>
            <span className="text-lg font-bold text-red-400">{hazardous}</span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="text-sm text-gray-400">可回收垃圾</span>
            </div>
            <span className="text-lg font-bold text-emerald-400">{recyclable}</span>
          </div>
          <div className="border-t border-white/[0.06] pt-2 mt-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">总计</span>
              <span className="text-xl font-bold text-ocean-400">{total}</span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
