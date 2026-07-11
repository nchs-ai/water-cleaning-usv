import React from 'react';

interface StatusBadgeProps {
  state: string;
}

const stateConfig: Record<string, { label: string; color: string; bgColor: string; dotColor: string }> = {
  idle: { label: '待机', color: 'text-blue-300', bgColor: 'bg-blue-500/10 border-blue-500/30', dotColor: 'bg-blue-400' },
  cruising: { label: '巡航中', color: 'text-emerald-300', bgColor: 'bg-emerald-500/10 border-emerald-500/30', dotColor: 'bg-emerald-400' },
  collecting: { label: '打捞中', color: 'text-amber-300', bgColor: 'bg-amber-500/15 border-amber-500/40', dotColor: 'bg-amber-400' },
  unknown: { label: '未知', color: 'text-gray-400', bgColor: 'bg-gray-500/10 border-gray-500/30', dotColor: 'bg-gray-400' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ state }) => {
  const config = stateConfig[state] || stateConfig.unknown;
  const isActive = state === 'cruising' || state === 'collecting';
  const isCollecting = state === 'collecting';

  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium border ${config.bgColor} ${config.color} ${
      isCollecting ? 'shadow-[0_0_15px_rgba(245,158,11,0.2)] animate-pulse' : ''
    }`}>
      <span className="relative flex h-2.5 w-2.5">
        {isActive && (
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${config.dotColor}`} />
        )}
        <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${config.dotColor}`} />
      </span>
      {config.label}
    </span>
  );
};
