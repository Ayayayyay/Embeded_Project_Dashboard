import React from 'react';
import { SubTabType } from '@/lib/types/navigation';
import { ConnectionStatus, HardwareConfig, SensorReading } from '@/lib/types/types';
import { Node02Reading } from '@/lib/types/telemetry';
import { DEFAULT_GATEWAYS } from '@/lib/constants/sensor.constants';
import {
  Radio,
  SlidersHorizontal,
  CheckCircle2,
  Thermometer,
  Droplets,
  Sun,
  Eye,
  Cpu,
  Wifi,
  Zap,
  Ruler,
  Crosshair,
  ShieldCheck,
  ShieldAlert,
  Clock,
} from 'lucide-react';

export interface DevicesViewProps {
  subTab?: SubTabType;
  config: HardwareConfig;
  currentReading: SensorReading | null;
  node01Status?: ConnectionStatus;
  node02Reading?: Node02Reading | null;
  node02Status?: ConnectionStatus;
  onSelectSubTab: (sub: SubTabType) => void;
}

function formatUptime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

export const DevicesView: React.FC<DevicesViewProps> = ({
  subTab = 'gateway',
  config,
  currentReading,
  node01Status = 'CONNECTING',
  node02Reading = null,
  node02Status = 'CONNECTING',
  onSelectSubTab,
}) => {
  const node01Meta = DEFAULT_GATEWAYS[0];
  const node02Meta = DEFAULT_GATEWAYS[1];

  const isNode01Online = node01Status === 'CONNECTED';
  const isNode02Online = node02Status === 'CONNECTED';
  const isSafe = node02Reading?.decision.is_safe ?? true;

  return (
    <div className="space-y-5">
      {/* Subtab Bar */}
      <div className="bg-white rounded-lg border border-slate-200 p-1 flex items-center gap-1 shadow-xs max-w-xs">
        <button
          onClick={() => onSelectSubTab('gateway')}
          className={`flex-1 py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'gateway'
              ? 'bg-[#1890ff] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          Gateway
        </button>
        <button
          onClick={() => onSelectSubTab('sensor-node')}
          className={`flex-1 py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'sensor-node'
              ? 'bg-[#1890ff] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Sensor Node
        </button>
      </div>

      {/* ========================================================
          Subtab 1: Gateway (Both Node_01 & Node_02 Profiles)
         ======================================================== */}
      {subTab === 'gateway' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {/* Node 01: Environment Sensor Node */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                    <Radio className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{node01Meta.name}</h3>
                    <p className="text-xs text-slate-500 font-mono">
                      ID: {node01Meta.nodeId} &bull; MAC: {node01Meta.macAddress}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shrink-0 ${
                    isNode01Online
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isNode01Online ? 'Online' : 'Connecting'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 text-[11px] flex items-center gap-1">
                    <Cpu className="w-3 h-3" /> Hardware
                  </span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    {node01Meta.model}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">Baud Rate</span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    {config.baudRate} bps
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">Sampling Interval</span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    {config.intervalMs} ms
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 text-[11px] flex items-center gap-1">
                    <Wifi className="w-3 h-3" /> WiFi Protocol
                  </span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    802.11 b/g/n
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">Channels</span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    DHT11, LDR, PIR
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">RTDB Path</span>
                  <span className="font-semibold text-blue-600 font-mono mt-0.5 block truncate">
                    /{node01Meta.firebasePath}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Firmware: <strong>{node01Meta.firmware}</strong>
              </span>
              <span className={`font-mono ${isNode01Online ? 'text-emerald-600' : 'text-slate-400'}`}>
                ● {isNode01Online ? 'Realtime Sync Active' : 'Waiting for telemetry'}
              </span>
            </div>
          </div>

          {/* Node 02: Turret & Power Node */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center text-violet-600 shrink-0">
                    <Crosshair className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">{node02Meta.name}</h3>
                    <p className="text-xs text-slate-500 font-mono">
                      ID: {node02Meta.nodeId} &bull; MAC: {node02Meta.macAddress}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 shrink-0 ${
                    isNode02Online
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isNode02Online ? 'Online' : 'Connecting'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 my-4 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 text-[11px] flex items-center gap-1">
                    <Cpu className="w-3 h-3" /> Hardware
                  </span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    {node02Meta.model}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">I2C Sensors</span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    INA219 + VL53L0X
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">Actuators</span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    Pan/Tilt + Laser
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 text-[11px] flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Board Uptime
                  </span>
                  <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                    {node02Reading ? formatUptime(node02Reading.uptimeSec) : '--'}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">Safety Status</span>
                  <span
                    className={`font-semibold font-mono mt-0.5 block ${
                      isSafe ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {node02Reading ? node02Reading.decision.safety_status : '--'}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <span className="text-slate-400 block text-[11px]">RTDB Path</span>
                  <span className="font-semibold text-violet-600 font-mono mt-0.5 block truncate">
                    /{node02Meta.firebasePath}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Firmware: <strong>{node02Meta.firmware}</strong>
              </span>
              <span className={`font-mono ${isNode02Online ? 'text-emerald-600' : 'text-slate-400'}`}>
                ● {isNode02Online ? 'Realtime Sync Active' : 'Waiting for telemetry'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          Subtab 2: Sensor Node (Node_01 + Node_02 Sensors)
         ======================================================== */}
      {subTab === 'sensor-node' && (
        <div className="space-y-6">
          {/* Group 1: Environment Sensor Node (Node_01) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Environment Sensor Node (Node_01) &bull; /live_status/Node_01
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* PIR Sensor */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-rose-500" />
                    PIR Motion Sensor
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    GPIO {config.pirPin}
                  </span>
                </div>
                <div className="my-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Model:</span>
                    <span className="font-mono font-medium text-slate-800">HC-SR501</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Signal:</span>
                    <span className="font-mono font-medium text-slate-800">Digital Input</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Current State:</span>
                    <span className="font-mono font-bold text-rose-600">
                      {currentReading ? currentReading.pir : '--'}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  Detection range: up to 7m, 120° cone
                </div>
              </div>

              {/* LDR Sensor */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Sun className="w-4 h-4 text-amber-500" />
                    LDR Light Sensor
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    GPIO {config.ldrPin}
                  </span>
                </div>
                <div className="my-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>ADC Channel:</span>
                    <span className="font-mono font-medium text-slate-800">ADC1 (12-bit)</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Raw Inverted:</span>
                    <span className="font-mono font-medium text-slate-800">
                      {currentReading?.ldrRaw ?? '--'} / 4095
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Intensity:</span>
                    <span className="font-mono font-bold text-amber-600">
                      {currentReading?.lightPercent.toFixed(1) ?? '--'}%
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  Photoresistor with pull-down divider
                </div>
              </div>

              {/* DHT11 Temp */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Thermometer className="w-4 h-4 text-sky-500" />
                    DHT11 Temperature
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    GPIO {config.dhtPin}
                  </span>
                </div>
                <div className="my-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Sensor Type:</span>
                    <span className="font-mono font-medium text-slate-800">{config.dhtType}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Range:</span>
                    <span className="font-mono font-medium text-slate-800">0°C - 50°C</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Current Temp:</span>
                    <span className="font-mono font-bold text-sky-600">
                      {currentReading?.temperature.toFixed(1) ?? '--'} °C
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  Accuracy: ±2.0°C resolution
                </div>
              </div>

              {/* DHT11 Humidity */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Droplets className="w-4 h-4 text-indigo-500" />
                    DHT11 Humidity
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    GPIO {config.dhtPin}
                  </span>
                </div>
                <div className="my-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Sensor Type:</span>
                    <span className="font-mono font-medium text-slate-800">{config.dhtType}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Range:</span>
                    <span className="font-mono font-medium text-slate-800">20% - 90% RH</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Current Hum:</span>
                    <span className="font-mono font-bold text-indigo-600">
                      {currentReading?.humidity.toFixed(1) ?? '--'} %RH
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  Accuracy: ±5% RH resolution
                </div>
              </div>
            </div>
          </div>

          {/* Group 2: Turret & Power Node (Node_02) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Turret &amp; Power Node (Node_02) &bull; /live_status/Node_02
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* INA219 Power Monitor */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-500" />
                    INA219 Power Monitor
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    I2C
                  </span>
                </div>
                <div className="my-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Bus Voltage:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {node02Reading ? `${node02Reading.ina219.bus_voltage_v.toFixed(2)} V` : '--'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Current:</span>
                    <span className="font-mono font-bold text-sky-600">
                      {node02Reading ? `${node02Reading.ina219.current_ma.toFixed(1)} mA` : '--'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Power Draw:</span>
                    <span className="font-mono font-bold text-violet-600">
                      {node02Reading ? `${node02Reading.ina219.power_mw.toFixed(1)} mW` : '--'}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  High-side DC current &amp; voltage monitor
                </div>
              </div>

              {/* VL53L0X Distance Sensor */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Ruler className="w-4 h-4 text-teal-600" />
                    VL53L0X ToF Sensor
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                    I2C
                  </span>
                </div>
                <div className="my-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Method:</span>
                    <span className="font-mono font-medium text-slate-800">940nm Laser ToF</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Status:</span>
                    <span className="font-mono font-medium text-slate-800">
                      {node02Reading
                        ? node02Reading.isDistanceValid
                          ? 'In Range'
                          : 'Out of Range'
                        : '--'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Distance:</span>
                    <span className="font-mono font-bold text-teal-600">
                      {node02Reading
                        ? node02Reading.isDistanceValid
                          ? `${node02Reading.distanceCm.toFixed(1)} cm`
                          : 'Out of Range (-1)'
                        : '--'}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  Range: up to 200 cm optical ranging
                </div>
              </div>

              {/* Pan/Tilt Laser Turret */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Crosshair className="w-4 h-4 text-indigo-600" />
                    Pan/Tilt Laser Turret
                  </span>
                  <span className="font-mono text-[11px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">
                    {node02Reading?.turret.state ?? 'STANDBY'}
                  </span>
                </div>
                <div className="my-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Laser Diode:</span>
                    <span
                      className={`font-mono font-bold ${
                        node02Reading?.turret.laser_on ? 'text-rose-600' : 'text-slate-600'
                      }`}
                    >
                      {node02Reading ? (node02Reading.turret.laser_on ? 'ON' : 'OFF') : '--'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Pan Angle:</span>
                    <span className="font-mono font-medium text-slate-800">
                      {node02Reading ? `${node02Reading.turret.pan_deg}°` : '--'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Tilt Angle:</span>
                    <span className="font-mono font-medium text-slate-800">
                      {node02Reading ? `${node02Reading.turret.tilt_deg}°` : '--'}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  2-Axis servo gimbal + laser module
                </div>
              </div>

              {/* Safety Interlock Decision */}
              <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    {isSafe ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-rose-600" />
                    )}
                    Safety Interlock
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold px-1.5 py-0.5 rounded ${
                      isSafe
                        ? 'text-emerald-700 bg-emerald-50'
                        : 'text-rose-700 bg-rose-50'
                    }`}
                  >
                    {node02Reading?.decision.safety_status ?? '--'}
                  </span>
                </div>
                <div className="my-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>is_safe:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {node02Reading ? String(node02Reading.decision.is_safe) : '--'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>should_work:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {node02Reading ? String(node02Reading.decision.should_work) : '--'}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Reason:</span>
                    <span
                      className="font-mono font-semibold text-slate-700 truncate max-w-[120px]"
                      title={node02Reading?.decision.reason}
                    >
                      {node02Reading?.decision.reason ?? '--'}
                    </span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400">
                  Automated safety interlock decision
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
