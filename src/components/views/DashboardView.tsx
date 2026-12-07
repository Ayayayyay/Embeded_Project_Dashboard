import React from 'react';
import {
  Thermometer,
  Droplets,
  Sun,
  Eye,
  Radio,
  Activity,
  Gauge,
  Play,
  Pause,
  RefreshCw,
  ChevronRight,
} from 'lucide-react';
import { SensorReading, SystemStats, ConnectionStatus } from '@/lib/types/types';
import { Node02Reading, Node02Stats } from '@/lib/types/telemetry';
import { StationSensorCard } from '../molecules/StationSensorCard';
import { StationChart } from '../organisms/StationChart';
import { Ina219PowerCards } from '../molecules/Ina219PowerCards';
import { Vl53DistanceCard } from '../molecules/Vl53DistanceCard';
import { TurretOperationPanel } from '../organisms/TurretOperationPanel';
import { Node02Chart } from '../organisms/Node02Chart';

export interface DashboardViewProps {
  // Node_01 (Environment Sensor Node)
  currentReading: SensorReading | null;
  history: SensorReading[];
  stats: SystemStats;
  lastUpdated: string | null;
  connectionStatus: ConnectionStatus;
  // Node_02 (Turret & Power Node)
  node02Reading: Node02Reading | null;
  node02History: Node02Reading[];
  node02Stats: Node02Stats;
  node02LastUpdated: string | null;
  node02Status: ConnectionStatus;
  // Unified stream controls
  isPaused: boolean;
  onTogglePause: () => void;
  onReconnect: () => void;
  onNavigateToTab?: (tab: 'devices' | 'data') => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentReading,
  history,
  stats,
  lastUpdated,
  connectionStatus,
  node02Reading,
  node02History,
  node02Stats,
  node02LastUpdated,
  node02Status,
  isPaused,
  onTogglePause,
  onReconnect,
  onNavigateToTab,
}) => {
  const isPirDetected = currentReading?.pir === 'DETECTED';
  const temp = currentReading ? currentReading.temperature : 0;
  const hum = currentReading ? currentReading.humidity : 0;
  const lightPercent = currentReading ? currentReading.lightPercent : 0;
  const ldrRaw = currentReading ? currentReading.ldrRaw : 0;
  const hasDhtError = currentReading?.hasDhtError ?? false;

  const isNode01Connected = connectionStatus === 'CONNECTED';
  const isNode02Connected = node02Status === 'CONNECTED';

  const getComfortAssessment = () => {
    if (!currentReading) {
      return { label: 'Awaiting Telemetry', color: 'bg-slate-100 text-slate-600 border-slate-200' };
    }
    if (temp >= 21 && temp <= 27 && hum >= 40 && hum <= 65) {
      return { label: 'Optimal Comfort', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    }
    if (temp > 32 || (temp > 28 && hum > 70)) {
      return { label: 'Heat Alert', color: 'bg-rose-50 text-rose-700 border-rose-200' };
    }
    if (hum > 75) {
      return { label: 'High Humidity', color: 'bg-amber-50 text-amber-700 border-amber-200' };
    }
    if (temp < 18) {
      return { label: 'Cool Climate', color: 'bg-sky-50 text-sky-700 border-sky-200' };
    }
    return { label: 'Normal', color: 'bg-blue-50 text-blue-700 border-blue-200' };
  };

  const getLightLevelAssessment = () => {
    if (lightPercent > 70) return { label: 'Bright Daylight', desc: 'Direct / High light level' };
    if (lightPercent >= 25) return { label: 'Ambient Indoor', desc: 'Normal indoor illumination' };
    return { label: 'Dim / Dark', desc: 'Low ambient light condition' };
  };

  const comfort = getComfortAssessment();
  const lightLevel = getLightLevelAssessment();

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. UNIFIED DASHBOARD HEADER & STREAM CONTROLS
         ======================================================== */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold text-slate-800 leading-tight">
              Bird_Shooter Telemetry Dashboard
            </h1>
            <p className="text-[11px] text-slate-500">
              Unified Realtime View &bull; Environment Node (Node_01) &amp; Turret / Power Node (Node_02)
            </p>
          </div>
        </div>

        {/* Right: Dual-Node Live Status & Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Node_01 Status Pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isNode01Connected
                  ? isPaused
                    ? 'bg-amber-400'
                    : 'bg-emerald-500 animate-pulse'
                  : 'bg-rose-500'
              }`}
            />
            <span className="font-mono font-semibold text-slate-700">Node_01</span>
            {lastUpdated && (
              <span className="text-[10px] font-mono text-slate-400 hidden xl:inline">
                ({lastUpdated})
              </span>
            )}
          </div>

          {/* Node_02 Status Pill */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isNode02Connected
                  ? isPaused
                    ? 'bg-amber-400'
                    : 'bg-emerald-500 animate-pulse'
                  : 'bg-rose-500'
              }`}
            />
            <span className="font-mono font-semibold text-slate-700">Node_02</span>
            {node02LastUpdated && (
              <span className="text-[10px] font-mono text-slate-400 hidden xl:inline">
                ({node02LastUpdated})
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
            {isPaused ? (
              <Play className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <Pause className="w-3.5 h-3.5 text-slate-600" />
            )}
            <span>{isPaused ? 'Resume' : 'Pause'}</span>
          </button>

          {/* Reconnect All */}
          <button
            onClick={onReconnect}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
            title="Reconnect all Firebase RTDB streams"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Quick link to Devices */}
          {onNavigateToTab && (
            <button
              onClick={() => onNavigateToTab('devices')}
              className="px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Devices</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ========================================================
          2. SYSTEM & OPERATION OVERVIEW (Turret/Decision + Climate)
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <TurretOperationPanel
            turret={node02Reading?.turret ?? null}
            decision={node02Reading?.decision ?? null}
            uptimeSec={node02Reading?.uptimeSec ?? null}
            connectionStatus={node02Status}
            lastUpdated={node02LastUpdated}
          />
        </div>

        {/* Climate & Comfort Summary Card (Node_01) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
                  <Gauge className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Climate &amp; Comfort</h4>
                  <p className="text-[10px] font-mono text-slate-400">Node_01 Summary</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${comfort.color}`}>
                {comfort.label}
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Light Condition</span>
                <span className="font-semibold text-slate-700">
                  {lightLevel.label} ({lightPercent.toFixed(0)}%)
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-slate-50">
                <span className="text-slate-500">Temp Range</span>
                <span className="font-mono font-semibold text-slate-700">
                  {stats.minTemperature < 100 ? `${stats.minTemperature}°` : '--'} ~{' '}
                  {stats.maxTemperature > 0 ? `${stats.maxTemperature}°C` : '--'}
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

          <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] font-mono text-slate-400 flex items-center justify-between">
            <span className="truncate">{lightLevel.desc}</span>
            <span className="text-slate-600 font-semibold shrink-0">DHT11 + LDR</span>
          </div>
        </div>
      </div>

      {/* ========================================================
          3. ENVIRONMENT SENSOR NODE (Node_01) — Cards & Trend Charts
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Node_01 Sensor Cards (2x2) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-800">Environment Sensor Node</h2>
                <span className="text-[11px] text-slate-400 font-mono">(Node_01)</span>
              </div>
              <span className="text-[10px] font-mono text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                /live_status/Node_01
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <StationSensorCard
                title="Air Temperature"
                value={hasDhtError ? 'ERR' : temp.toFixed(1)}
                unit="°C"
                icon={<Thermometer className="w-5 h-5 text-sky-600" />}
                pinId="(GPIO 18 / DHT11)"
                timestamp={lastUpdated || undefined}
              />

              <StationSensorCard
                title="Air Humidity"
                value={hasDhtError ? 'ERR' : hum.toFixed(1)}
                unit="%RH"
                icon={<Droplets className="w-5 h-5 text-indigo-600" />}
                pinId="(GPIO 18 / DHT11)"
                timestamp={lastUpdated || undefined}
              />

              <StationSensorCard
                title="Light Intensity"
                value={lightPercent.toFixed(1)}
                unit="%"
                icon={<Sun className="w-5 h-5 text-amber-500" />}
                pinId={`(GPIO 32 / LDR ${ldrRaw})`}
                timestamp={lastUpdated || undefined}
              />

              <StationSensorCard
                title="PIR Motion"
                value={currentReading ? currentReading.pir : '--'}
                icon={
                  <Eye
                    className={`w-5 h-5 ${isPirDetected ? 'text-rose-600' : 'text-emerald-600'}`}
                  />
                }
                pinId="(GPIO 27 / PIR)"
                timestamp={lastUpdated || undefined}
                isAlert={isPirDetected}
                alertText={isPirDetected ? 'MOTION' : undefined}
              />
            </div>
          </div>

          <div className="mt-5 pt-3.5 border-t border-slate-100 grid grid-cols-3 text-center text-xs text-slate-500">
            <div>
              <div className="font-semibold text-slate-700 font-mono">
                {stats.avgTemperature > 0 ? `${stats.avgTemperature}°C` : '--'}
              </div>
              <div className="text-[10px] text-slate-400">Avg Temp</div>
            </div>
            <div>
              <div className="font-semibold text-slate-700 font-mono">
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

        {/* Right: Node_01 Trend Graphs */}
        <div className="lg:col-span-7 space-y-4">
          <StationChart
            title="Environment Node (Node_01): Temperature & Humidity"
            data={history}
            metricType="temp-hum"
          />
          <StationChart
            title="Environment Node (Node_01): Light Intensity"
            data={history}
            metricType="light"
          />
        </div>
      </div>

      {/* ========================================================
          4. TURRET & POWER NODE (Node_02) — INA219, VL53L0X & Charts
         ======================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: INA219 + VL53L0X */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-violet-600" />
                <h2 className="text-sm font-bold text-slate-800">Power &amp; Ranging Node</h2>
                <span className="text-[11px] text-slate-400 font-mono">(Node_02)</span>
              </div>
              <span className="text-[10px] font-mono text-violet-700 bg-violet-50 border border-violet-200 px-2 py-0.5 rounded">
                /live_status/Node_02
              </span>
            </div>

            <Ina219PowerCards
              ina219={node02Reading?.ina219 ?? null}
              timestamp={node02LastUpdated}
              variant="full"
            />

            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-3 text-center text-xs text-slate-500">
              <div>
                <div className="font-semibold font-mono text-slate-700">
                  {node02Stats.totalReadings > 0 ? `${node02Stats.avgVoltageV} V` : '--'}
                </div>
                <div className="text-[10px] text-slate-400">Avg Voltage</div>
              </div>
              <div>
                <div className="font-semibold font-mono text-slate-700">
                  {node02Stats.totalReadings > 0 ? `${node02Stats.avgCurrentMa} mA` : '--'}
                </div>
                <div className="text-[10px] text-slate-400">Avg Current</div>
              </div>
              <div>
                <div className="font-semibold font-mono text-violet-700">
                  {node02Stats.totalReadings > 0 ? `${node02Stats.peakPowerMw.toFixed(1)} mW` : '--'}
                </div>
                <div className="text-[10px] text-slate-400">Peak Power</div>
              </div>
            </div>
          </div>

          <Vl53DistanceCard
            distanceCm={node02Reading ? node02Reading.distanceCm : null}
            isValid={node02Reading?.isDistanceValid ?? false}
            timestamp={node02LastUpdated}
            variant="full"
          />
        </div>

        {/* Right: Node_02 Trend Graphs */}
        <div className="lg:col-span-7 space-y-4">
          <Node02Chart
            title="Turret & Power Node (Node_02): INA219 Power & Current"
            data={node02History}
            metricType="power"
          />
          <Node02Chart
            title="Turret & Power Node (Node_02): VL53L0X ToF Distance"
            data={node02History}
            metricType="distance"
          />
        </div>
      </div>
    </div>
  );
};
