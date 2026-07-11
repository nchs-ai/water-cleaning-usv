import { useEffect, useState, useCallback, useRef } from 'react';
import { useMqtt } from '@/hooks/useMqtt';
import { useNotifications } from '@/hooks/useNotifications';
import { useDemoFlow } from '@/hooks/useDemoFlow';
import { GlassCard } from '@/components/GlassCard';
import { MetricCard } from '@/components/MetricCard';
import { WaterQualityGauge } from '@/components/WaterQualityGauge';
import { TurbidityChart } from '@/components/TurbidityChart';
import { GarbageStats } from '@/components/GarbageStats';
import { CommandPanel } from '@/components/CommandPanel';
import { EventLog } from '@/components/EventLog';
import { DeviceVisual } from '@/components/DeviceVisual';
import { CollectingOverlay } from '@/components/CollectingOverlay';
import { NotificationToast } from '@/components/NotificationToast';
import { StatusBanner } from '@/components/StatusBanner';
import {
  Waves,
  AlertTriangle,
  Recycle,
  Timer,
  Loader2,
  Shield,
  Zap,
  BarChart3,
  Radio,
  Signal,
  Activity,
  Eye,
  EyeOff,
  Sparkles,
  Bot,
} from 'lucide-react';

function App() {
  const {
    messages,
    systemState,
    turbidityHistory,
    isLoading,
    error,
    isAuthenticated,
    needsManualAuthToken,
    setAuthToken,
    sendCommand,
    startPolling,
    stopPolling,
  } = useMqtt();

  const { notifications, dismiss, processMessages } = useNotifications();

  const [isConnecting, setIsConnecting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [manualTokenInput, setManualTokenInput] = useState('');
  const [isManualTokenVisible, setIsManualTokenVisible] = useState(false);
  const [overlayDismissed, setOverlayDismissed] = useState(false);
  const prevMessagesLenRef = useRef(0);
  const hasSkippedInitialHistoryRef = useRef(false);

  const {
    isDemoRunning,
    demoState,
    demoMessages,
    demoTurbidityHistory,
    startDemoFlow,
    stopDemoFlow,
  } = useDemoFlow({
    baseTotalRunSec: systemState.totalRunSec,
    processMessages,
  });

  // Reset the manual dismissal whenever the device leaves the collecting state
  // so subsequent garbage events always show the overlay again
  useEffect(() => {
    setOverlayDismissed(false);
  }, [systemState.deviceState, demoState?.deviceState]);

  // Track message changes and push notifications
  useEffect(() => {
    if (!hasSkippedInitialHistoryRef.current) {
      if (messages.length > 0) {
        prevMessagesLenRef.current = messages.length;
        hasSkippedInitialHistoryRef.current = true;
      }
      return;
    }

    if (messages.length > prevMessagesLenRef.current) {
      const newCount = messages.length - prevMessagesLenRef.current;
      const newMessages = messages.slice(0, newCount);
      processMessages(newMessages);
    }
    prevMessagesLenRef.current = messages.length;
  }, [messages, processMessages]);

  const handleConnect = useCallback(async () => {
    setIsConnecting(true);
    await startPolling();
    setIsPolling(true);
    setIsConnecting(false);
  }, [startPolling]);

  const handleDisconnect = useCallback(() => {
    stopPolling();
    setIsPolling(false);
  }, [stopPolling]);

  const handleSubmitManualToken = useCallback(() => {
    const ok = setAuthToken(manualTokenInput);
    if (ok) {
      setManualTokenInput('');
      setIsManualTokenVisible(false);
      startPolling();
      setIsPolling(true);
    }
  }, [manualTokenInput, setAuthToken, startPolling]);

  // Auto-connect on mount
  useEffect(() => {
    handleConnect();
    return () => { stopPolling(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const viewState = demoState ?? systemState;
  const viewMessages = isDemoRunning ? demoMessages : messages;
  const viewTurbidityHistory = isDemoRunning ? demoTurbidityHistory : turbidityHistory;
  const isConnected = isDemoRunning ? true : (isPolling && isAuthenticated);

  const isCollecting = viewState.deviceState === 'collecting' && !overlayDismissed;
  const isWaterBad = viewState.turbidity <= 1600;
  const waterQualityValue = isWaterBad ? 'bad' : 'good';
  const uptimeLabel = viewState.uptimeSec > 3600
    ? `${Math.floor(viewState.uptimeSec / 3600)}h`
    : viewState.uptimeSec > 60
      ? `${Math.floor(viewState.uptimeSec / 60)}m`
      : `${viewState.uptimeSec}s`;
  const waterQualityLabel = isWaterBad ? '较差' : '良好';
  const waterQualityTone = isWaterBad ? 'text-red-400' : 'text-emerald-400';
  const turbidityTone = isWaterBad ? 'text-red-400' : 'text-emerald-400';
  const turbidityLabel = isWaterBad ? '水质较差' : '水质良好';
  const lastGarbageLabel = viewState.lastGarbageClass
    ? viewState.lastGarbageClass === 'hazardous' ? '有害垃圾' : '可回收垃圾'
    : '暂无';

  return (
    <div className="min-h-screen text-white">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-ocean-500/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/5 rounded-full blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-blue-500/3 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2" />
      </div>

      <CollectingOverlay
        visible={isCollecting}
        garbageClass={viewState.lastGarbageClass}
        hazardousCount={viewState.hazardousCount}
        recyclableCount={viewState.recyclableCount}
        totalCount={viewState.totalCount}
        onDismiss={() => setOverlayDismissed(true)}
      />

      <NotificationToast
        notifications={notifications}
        onDismiss={dismiss}
      />

      <div className="relative z-10 max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-5">
        <header>
          <GlassCard className="px-5 sm:px-6 py-5 sm:py-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="relative">
                  <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-ocean-400 to-cyan-600 flex items-center justify-center transition-shadow duration-500 ${
                    isCollecting
                      ? 'shadow-[0_0_30px_rgba(245,158,11,0.4)]'
                      : 'shadow-[0_0_30px_rgba(14,165,233,0.3)]'
                  }`}>
                    <Waves className="w-6 h-6 text-white" />
                  </div>
                  {isPolling && (
                    <div className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-[#0c1222]">
                      <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-50" />
                    </div>
                  )}
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white via-ocean-200 to-ocean-400 bg-clip-text text-transparent">
                    无废智能水质巡航清洁小船
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    物联网远程可视化控制平台
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs ${isConnected ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-gray-600/40 bg-gray-500/10 text-gray-400'}`}>
                      <Radio className="w-3.5 h-3.5" />
                      {isConnected ? '实时监控中' : '连接断开'}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs ${!isWaterBad ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-red-500/30 bg-red-500/10 text-red-300'}`}>
                      <Shield className="w-3.5 h-3.5" />
                      水质 {waterQualityLabel}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-300 text-xs">
                      <Zap className="w-3.5 h-3.5" />
                      最近检出 {lastGarbageLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 min-w-[280px]">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2">
                    <p className="text-[11px] text-gray-500">总检测量</p>
                    <p className="text-base font-semibold text-ocean-200">{viewState.totalCount} 件</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2">
                    <p className="text-[11px] text-gray-500">信号强度</p>
                    <p className="text-base font-semibold text-cyan-300">
                      {viewState.wifiRssi !== null ? `${viewState.wifiRssi} dBm` : '--'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      if (isDemoRunning) {
                        stopDemoFlow(true);
                      } else {
                        setOverlayDismissed(false);
                        startDemoFlow();
                      }
                    }}
                    className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border whitespace-nowrap inline-flex items-center gap-2 ${
                      isDemoRunning
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-300 hover:bg-amber-500/20'
                        : 'border-cyan-500/40 bg-cyan-500/12 text-cyan-300 hover:bg-cyan-500/20'
                    }`}
                  >
                    {isDemoRunning ? <Bot className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    {isDemoRunning ? '停止演示' : '开始演示'}
                  </button>
                  <button
                    onClick={isPolling ? handleDisconnect : handleConnect}
                    disabled={isConnecting || isDemoRunning}
                    className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 border ${
                      isPolling
                        ? 'border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                        : 'border-ocean-500/30 bg-ocean-500/10 text-ocean-400 hover:bg-ocean-500/20'
                    } disabled:opacity-50`}
                  >
                    {isConnecting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        连接中...
                      </span>
                    ) : isPolling ? '断开连接' : '连接设备'}
                  </button>
                  {error && (
                    <span className="text-xs text-red-300 bg-red-500/10 px-3 py-2 rounded-xl border border-red-500/20 whitespace-nowrap">
                      {error}
                    </span>
                  )}
                </div>
                {needsManualAuthToken && (
                  <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-3">
                    <p className="text-xs text-amber-200 mb-2">检测到 Token 失效，请输入新的 auth token</p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="flex-1 flex items-center rounded-lg border border-white/15 bg-black/20 px-3 py-2 focus-within:border-ocean-400/60">
                        <input
                          type={isManualTokenVisible ? 'text' : 'password'}
                          value={manualTokenInput}
                          onChange={(e) => setManualTokenInput(e.target.value)}
                          placeholder="请输入新的 auth token"
                          className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-gray-500 outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setIsManualTokenVisible(prev => !prev)}
                          className="ml-2 inline-flex items-center gap-1 text-xs text-gray-300 hover:text-ocean-200"
                        >
                          {isManualTokenVisible ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              隐藏
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              显示
                            </>
                          )}
                        </button>
                      </div>
                      <button
                        onClick={handleSubmitManualToken}
                        disabled={!manualTokenInput.trim()}
                        className="px-4 py-2 rounded-lg border border-ocean-500/40 bg-ocean-500/20 text-ocean-200 text-sm font-medium hover:bg-ocean-500/30 disabled:opacity-50"
                      >
                        更新 Token
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </GlassCard>
        </header>

        <StatusBanner
          deviceState={viewState.deviceState}
          turbidity={viewState.turbidity}
          lastGarbageClass={viewState.lastGarbageClass}
          isConnected={isConnected}
          wifiRssi={viewState.wifiRssi}
        />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
          <div className="xl:col-span-4 2xl:col-span-3 space-y-5 xl:sticky xl:top-6">
            <DeviceVisual
              deviceState={viewState.deviceState}
              wifiRssi={viewState.wifiRssi}
              uptimeSec={viewState.uptimeSec}
              lastUpdate={viewState.lastUpdate}
              isConnected={isConnected}
            />
            <CommandPanel
              onSendCommand={isDemoRunning ? async () => false : sendCommand}
              isLoading={isLoading || isDemoRunning}
              deviceState={viewState.deviceState}
            />
          </div>

          <div className="xl:col-span-8 2xl:col-span-9 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
              <MetricCard
                icon={<AlertTriangle className="w-5 h-5" />}
                label="有害垃圾"
                value={viewState.hazardousCount}
                unit="件"
                color="text-red-400"
                subtitle="累计检出"
              />
              <MetricCard
                icon={<Recycle className="w-5 h-5" />}
                label="可回收垃圾"
                value={viewState.recyclableCount}
                unit="件"
                color="text-emerald-400"
                subtitle="累计检出"
              />
              <MetricCard
                icon={<BarChart3 className="w-5 h-5" />}
                label="浊度值"
                value={viewState.turbidity}
                color={turbidityTone}
                subtitle={turbidityLabel}
              />
              <MetricCard
                icon={<Timer className="w-5 h-5" />}
                label="运行时长"
                value={uptimeLabel}
                color="text-ocean-400"
                subtitle={`总计 ${viewState.hazardousCount + viewState.recyclableCount} 件`}
              />
            </div>

            <GlassCard className="px-5 sm:px-6 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Activity className="w-4 h-4 text-ocean-400" />
                    <span className="text-xs text-gray-400">设备状态</span>
                  </div>
                  <p className="text-sm font-semibold text-ocean-200">{viewState.deviceState || 'unknown'}</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Shield className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs text-gray-400">水质等级</span>
                  </div>
                  <p className={`text-sm font-semibold ${waterQualityTone}`}>{waterQualityLabel}</p>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Signal className="w-4 h-4 text-amber-300" />
                    <span className="text-xs text-gray-400">网络与链路</span>
                  </div>
                  <p className={`text-sm font-semibold ${isConnected ? 'text-emerald-300' : 'text-red-300'}`}>
                    {isConnected ? 'MQTT 在线' : 'MQTT 离线'}
                  </p>
                </div>
              </div>
            </GlassCard>

            <div className="grid grid-cols-1 2xl:grid-cols-12 gap-5">
              <div className="2xl:col-span-8">
                <TurbidityChart data={viewTurbidityHistory} />
              </div>
              <div className="2xl:col-span-4">
                <WaterQualityGauge
                  turbidity={viewState.turbidity}
                  waterQuality={waterQualityValue}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 2xl:grid-cols-12 gap-5">
              <div className="2xl:col-span-8">
                <EventLog messages={viewMessages} />
              </div>
              <div className="2xl:col-span-4">
                <GarbageStats
                  hazardous={viewState.hazardousCount}
                  recyclable={viewState.recyclableCount}
                  total={viewState.totalCount}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
