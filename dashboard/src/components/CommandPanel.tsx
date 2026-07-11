import React, { useState } from 'react';
import { GlassCard } from './GlassCard';
import { Play, Square, RefreshCw, Search, Send, Terminal } from 'lucide-react';

interface CommandPanelProps {
  onSendCommand: (cmd: string) => Promise<boolean>;
  isLoading: boolean;
  deviceState: string;
}

export const CommandPanel: React.FC<CommandPanelProps> = ({ onSendCommand, isLoading, deviceState }) => {
  const [lastSent, setLastSent] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const stateLabel = deviceState === 'collecting'
    ? '正在执行打捞'
    : deviceState === 'cruising'
      ? '正在巡航'
      : '待机可执行';

  const handleSend = async (cmd: string, label: string) => {
    setLastSent(cmd);
    setFeedback(null);
    const ok = await onSendCommand(cmd);
    setFeedback(ok ? `✓ ${label} 已发送` : `✗ ${label} 发送失败`);
    setTimeout(() => setFeedback(null), 3000);
  };

  const commands = [
    {
      cmd: 'START',
      label: '启动巡航',
      description: '让设备进入自动巡航',
      icon: <Play className="w-4 h-4" />,
      color: 'from-emerald-500/20 to-emerald-600/10 border-emerald-500/30 hover:border-emerald-400/50 text-emerald-400',
      disabled: deviceState === 'cruising' || deviceState === 'collecting',
    },
    {
      cmd: 'STOP',
      label: '停止巡航',
      description: '立即停止当前巡航动作',
      icon: <Square className="w-4 h-4" />,
      color: 'from-red-500/20 to-red-600/10 border-red-500/30 hover:border-red-400/50 text-red-400',
      disabled: deviceState === 'idle',
    },
    {
      cmd: 'CK',
      label: '查询状态',
      description: '获取最新运行状态快照',
      icon: <Search className="w-4 h-4" />,
      color: 'from-ocean-500/20 to-ocean-600/10 border-ocean-500/30 hover:border-ocean-400/50 text-ocean-400',
      disabled: false,
    },
    {
      cmd: 'RESET',
      label: '清零计数',
      description: '重置当前垃圾计数',
      icon: <RefreshCw className="w-4 h-4" />,
      color: 'from-amber-500/20 to-amber-600/10 border-amber-500/30 hover:border-amber-400/50 text-amber-400',
      disabled: false,
    },
  ];

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-ocean-400" />
          <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">指令控制</h3>
        </div>
        <span className="text-[11px] text-gray-500 px-2 py-1 rounded-lg border border-white/[0.08] bg-white/[0.02]">
          {stateLabel}
        </span>
      </div>

      <div className="space-y-2.5">
        {commands.map(({ cmd, label, description, icon, color, disabled }) => (
          <button
            key={cmd}
            onClick={() => handleSend(cmd, label)}
            disabled={isLoading || disabled}
            className={`
              w-full relative flex items-center justify-between gap-3 px-4 py-3 rounded-xl border
              bg-gradient-to-br ${color}
              font-medium text-sm
              transition-all duration-200 text-left
              disabled:opacity-30 disabled:cursor-not-allowed
              active:scale-95
            `}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/[0.06] flex items-center justify-center">
                {isLoading && lastSent === cmd ? (
                  <Send className="w-4 h-4 animate-pulse" />
                ) : (
                  icon
                )}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-[11px] text-gray-400 truncate">{description}</p>
              </div>
            </div>
            <span className="text-[10px] text-gray-500">{cmd}</span>
          </button>
        ))}
      </div>

      {feedback && (
        <div className={`mt-3 text-xs text-center py-1.5 rounded-lg animate-slide-in ${
          feedback.startsWith('✓') ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'
        }`}>
          {feedback}
        </div>
      )}
    </GlassCard>
  );
};
