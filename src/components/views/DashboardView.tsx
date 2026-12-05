import React from 'react';
import {
  Thermometer,
  Droplets,
  Sun,
  Eye,
  Radio,
  Plus,
  Maximize2,
  X,
  Layers,
  Wifi,
  Activity,
  Gauge,
  Clock,
  Play,
  Pause,
  RefreshCw,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { SensorReading, SystemStats, ConnectionStatus } from '@/lib/types/types';
import { GatewayConfig } from '@/lib/types/gateway';
import { StationSensorCard } from '../molecules/StationSensorCard';
import { StationChart } from '../organisms/StationChart';
import { GatewaySelector } from '../molecules/GatewaySelector';

export interface DashboardViewProps {
  currentReading: SensorReading | null;
  history: SensorReading[];
  stats: SystemStats;
  lastUpdated: string | null;
  connectionStatus: ConnectionStatus;
  isPaused: boolean;
  onTogglePause: () => void;
  onReconnect: () => void;
  gateways: GatewayConfig[];
  selectedGateway: GatewayConfig;
  onSelectGateway: (gw: GatewayConfig) => void;
  onAddNewGateway?: () => void;
  onDeleteGateway?: (gw: GatewayConfig) => void;
  onNavigateToTab?: (tab: 'devices' | 'data') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentReading,
  history,
  stats,
  lastUpdated,
  connectionStatus,
  isPaused,
  onTogglePause,
  onReconnect,
  gateways,
  selectedGateway,
  onSelectGateway,
  onAddNewGateway,
  onDeleteGateway,
  onNavigateToTab,
}) => {
  const isPirDetected = currentReading?.pir === 'DETECTED';
  const temp = currentReading ? currentReading.temperature : 0;
  const hum = currentReading ? currentReading.humidity : 0;
  const lightPercent = currentReading ? currentReading.lightPercent : 0;
  const ldrRaw = currentReading ? currentReading.ldrRaw : 0;
  const hasDhtError = currentReading?.hasDhtError ?? false;
  const isConnected = connectionStatus === 'CONNECTED';

  // Environmental Comfort Index calculation
  const getComfortAssessment = () => {
    if (!currentReading) return { label: 'Awaiting Telemetry', level: 'normal', color: 'bg-slate-100 text-slate-600' };
    if (temp >= 21 && temp <= 27 && hum >= 40 && hum <= 65) {
      return { label: 'Optimal Comfort', level: 'optimal', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
    if (temp > 32 || (temp > 28 && hum > 70)) {
      return { label: 'Heat Alert (Warm)', level: 'warning', color: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
    if (hum > 75) {
      return { label: 'High Humidity', level: 'warning', color: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    if (temp < 18) {
      return { label: 'Cool Climate', level: 'info', color: 'bg-sky-50 text-sky-700 border-sky-200' };
    }
    return { label: 'Comfortable / Normal', level: 'normal', color: 'bg-blue-50 text-blue-700 border-blue-200' };
  };

  // Ambient Light level assessment
  const getLightLevelAssessment = () => {
    if (lightPercent > 70) return { label: 'Bright Daylight', desc: 'Direct / High light level' };
    if (lightPercent >= 25) return { label: 'Ambient Indoor', desc: 'Normal office / lab illumination' };
    return { label: 'Dim / Dark', desc: 'Low ambient light condition' };
  };

  const comfort = getComfortAssessment();
  const lightLevel = getLightLevelAssessment();

  return (
    <div className="space-y-5">
      {/* ========================================================
          1. DASHBOARD CONTROL BAR (Gateway Switcher + Stream Controls)
         ======================================================== */}
      <div className="bg-white rounded-xl border border-slate-200 p-3 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        {/* Left: Gateway Selector Dropdown */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
              Active Dashboard Gateway
            </span>
            <GatewaySelector
              gateways={gateways}
              selectedGateway={selectedGateway}
              onSelectGateway={onSelectGateway}
              onAddNewGateway={onAddNewGateway}
              onDeleteGateway={onDeleteGateway}
              variant="header"
            />
          </div>
        </div>

        {/* Right: Stream State & Quick Action Controls */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Live Status Pill */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                isConnected
                  ? isPaused
                    ? 'bg-amber-400'
                    : 'bg-emerald-500 animate-pulse'
                  : 'bg-rose-500'
              }`}
            />
            <span className="font-semibold text-slate-700">
              {isConnected
                ? isPaused
                  ? 'Stream Paused'
                  : 'Realtime Synced'
                : 'Offline'}
            </span>
            {lastUpdated && (
              <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
                ({lastUpdated})
              </span>
            )}
          </div>

          {/* Pause / Resume button */}
          <button
            onClick={onTogglePause}
            className={`px-3 py-1.5 rounded-lg border flex items-center gap-1.5 text-xs font-semibold transition-colors ${
              isPaused
                ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
            title={isPaused ? 'Resume live updates' : 'Pause live stream'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-amber-600" /> : <Pause className="w-3.5 h-3.5 text-slate-600" />}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          {/* Reconnect / Refresh button */}
          <button
            onClick={onReconnect}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
            title="Reconnect to Firebase RTDB"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Quick Add Gateway / Node */}
          {onAddNewGateway && (
            <button
              onClick={onAddNewGateway}
              className="flex items-center gap-1.5 bg-[#1890ff] hover:bg-[#096dd9] text-white px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition-colors"
              title="Add Gateway or Node"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Node</span>
            </button>
          )}

          {/* Delete Active Gateway / Node */}
          {onDeleteGateway && (
            <button
              onClick={() => onDeleteGateway(selectedGateway)}
              className="flex items-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition-colors"
              title={`Delete node ${selectedGateway.nodeId}`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Node</span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================================
          2. USEFUL & NECESSARY METRIC CARDS (Replacing Monitoring & Motion Alert)
             Card 1: Active Gateway & Device Fleet Summary
             Card 2: Environmental Comfort & Climate Analysis
             Card 3: Telemetry Stream & Signal Diagnostics
         ======================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Active Gateway & Hardware Profile */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <Radio className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">Gateway Profile</span>
              </div>
              <div className="flex items-center gap-2.5">
                {onDeleteGateway && (
                  <button
                    onClick={() => onDeleteGateway(selectedGateway)}
                    className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:underline transition-colors"
                    title={`Delete node ${selectedGateway.nodeId}`}
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete Node</span>
                  </button>
                )}
                <button
                  onClick={() => onNavigateToTab?.('devices')}
                  className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-0.5"
                >
                  Devices <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Hardware Model</span>
                <span className="font-semibold font-mono text-slate-800">{selectedGateway.model}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Active Sensors</span>
                <span className="font-semibold text-emerald-600 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  4 Channels Active
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500">RTDB Path</span>
                <span className="font-mono text-blue-600 text-[11px] truncate max-w-[160px]">
                  /{selectedGateway.firebasePath}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between font-mono">
            <span>MAC: {selectedGateway.macAddress.slice(0, 8)}...</span>
            <span className="text-emerald-600 font-semibold">Ready</span>
          </div>
        </div>

        {/* Card 2: Environmental Comfort & Climate Analysis */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <Gauge className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">Climate & Comfort Index</span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${comfort.color}`}>
                {comfort.label}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Light Condition</span>
                <span className="font-semibold text-slate-700">{lightLevel.label} ({lightPercent.toFixed(0)}%)</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Temp Range Today</span>
                <span className="font-mono font-semibold text-slate-700">
                  {stats.minTemperature < 100 ? `${stats.minTemperature}°` : '--'} ~ {stats.maxTemperature > 0 ? `${stats.maxTemperature}°C` : '--'}
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500">Avg Humidity</span>
                <span className="font-mono font-semibold text-indigo-600">
                  {stats.avgHumidity > 0 ? `${stats.avgHumidity}% RH` : '--'}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span className="truncate">{lightLevel.desc}</span>
            <span className="font-medium text-slate-600 shrink-0">DHT11 + LDR</span>
          </div>
        </div>

        {/* Card 3: Telemetry Stream & Signal Performance */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                  <Wifi className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-800">Telemetry Diagnostics</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                -52 dBm (Strong)
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Packets Synced</span>
                <span className="font-mono font-bold text-slate-800">{stats.totalReadings} packets</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Sampling Rate</span>
                <span className="font-mono font-semibold text-slate-700">2.0s (0.50 Hz)</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-slate-500">Session Uptime</span>
                <span className="font-mono font-semibold text-blue-600">
                  {Math.floor(stats.uptimeSeconds / 60)}m {stats.uptimeSeconds % 60}s
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between font-mono">
            <span>Latency: &lt;150ms</span>
            <span className="text-emerald-600 font-semibold">0% Loss</span>
          </div>
        </div>
      </div>


      {/* ========================================================
          3. MAIN SENSOR GRID & TREND CHARTS
             Left: Station Sensor Cards (2x2 Grid)
             Right: Historical Charts (Temp/Hum & Light)
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Station Sensor Grid */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            {/* Station Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-800">
                  {selectedGateway.shortName || selectedGateway.name} Sensors
                </h2>
                <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                  ({selectedGateway.nodeId})
                </span>
              </div>

              <div className="flex items-center gap-1 text-slate-400">
                <button
                  onClick={onAddNewGateway}
                  className="p-1 rounded hover:bg-slate-100 hover:text-slate-700 transition-colors"
                  title="Add sensor probe"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 4 Sensor Cards in 2x2 Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* 1. Air Temperature */}
              <StationSensorCard
                title="Air Temperature"
                value={hasDhtError ? 'ERR' : temp.toFixed(1)}
                unit="°C"
                icon={<Thermometer className="w-5 h-5 text-sky-600" />}
                pinId="(GPIO 18 / DHT11)"
                timestamp={lastUpdated || undefined}
              />

              {/* 2. Air Humidity */}
              <StationSensorCard
                title="Air Humidity"
                value={hasDhtError ? 'ERR' : hum.toFixed(1)}
                unit="%RH"
                icon={<Droplets className="w-5 h-5 text-indigo-600" />}
                pinId="(GPIO 18 / DHT11)"
                timestamp={lastUpdated || undefined}
              />

              {/* 3. Light Intensity */}
              <StationSensorCard
                title="Light Intensity"
                value={lightPercent.toFixed(1)}
                unit="%"
                icon={<Sun className="w-5 h-5 text-amber-500" />}
                pinId={`(GPIO 32 / LDR ${ldrRaw})`}
                timestamp={lastUpdated || undefined}
              />

              {/* 4. PIR Motion Sensor */}
              <StationSensorCard
                title="PIR Motion"
                value={currentReading ? currentReading.pir : '--'}
                icon={<Eye className={`w-5 h-5 ${isPirDetected ? 'text-rose-600' : 'text-emerald-600'}`} />}
                pinId="(GPIO 27 / PIR)"
                timestamp={lastUpdated || undefined}
                isAlert={isPirDetected}
                alertText={isPirDetected ? 'MOTION' : undefined}
              />
            </div>
          </div>

          {/* Quick Station Stats Bar at bottom */}
          <div className="mt-5 pt-3.5 border-t border-slate-100 grid grid-cols-3 text-center text-xs text-slate-500">
            <div>
              <div className="font-semibold text-slate-700">
                {stats.avgTemperature > 0 ? `${stats.avgTemperature}°C` : '--'}
              </div>
              <div className="text-[10px] text-slate-400">Avg Temp</div>
            </div>
            <div>
              <div className="font-semibold text-slate-700">
                {stats.avgHumidity > 0 ? `${stats.avgHumidity}%` : '--'}
              </div>
              <div className="text-[10px] text-slate-400">Avg Hum</div>
            </div>
            <div>
              <div className="font-semibold text-slate-700 font-mono">{stats.totalReadings}</div>
              <div className="text-[10px] text-slate-400">Packets</div>
            </div>
          </div>
        </div>

        {/* Right Column: Trend Graphs */}
        <div className="lg:col-span-7 space-y-4">
          {/* Chart 1: Temperature & Humidity Trend */}
          <StationChart
            title={`${selectedGateway.shortName || selectedGateway.name}: Temperature & Humidity`}
            data={history}
            metricType="temp-hum"
          />

          {/* Chart 2: Light Intensity Trend */}
          <StationChart
            title={`${selectedGateway.shortName || selectedGateway.name}: Light Intensity`}
            data={history}
            metricType="light"
          />
        </div>
      </div>
    </div>
  );
};
