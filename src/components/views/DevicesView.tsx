import React from 'react';
import { SubTabType } from '@/lib/types/navigation';
import { HardwareConfig, SensorReading } from '@/lib/types/types';
import { GatewayConfig } from '@/lib/types/gateway';
import {
  Radio,
  SlidersHorizontal,
  CheckCircle2,
  Thermometer,
  Droplets,
  Sun,
  Eye,
  RefreshCw,
  Cpu,
  Wifi,
} from 'lucide-react';

export interface DevicesViewProps {
  subTab?: SubTabType;
  config: HardwareConfig;
  currentReading: SensorReading | null;
  onSelectSubTab: (sub: SubTabType) => void;
  selectedGateway?: GatewayConfig;
}

export const DevicesView: React.FC<DevicesViewProps> = ({
  subTab = 'gateway',
  config,
  currentReading,
  onSelectSubTab,
  selectedGateway,
}) => {
  const activeNodeId = selectedGateway?.nodeId || 'Node_01';
  const activeName = selectedGateway?.name || 'ESP32 IoT Gateway Node';
  const activeLocation = selectedGateway?.location || 'Embedded Lab 302';
  const activeMac = selectedGateway?.macAddress || '24:6F:28:B0:9C:A4';
  const activePath = selectedGateway?.firebasePath || config.firebasePath || '/live_status/Node_01';
  const isOnline = selectedGateway ? selectedGateway.status === 'online' : true;

  return (
    <div className="space-y-4">
      {/* Subtab Bar (Gateway & Sensor Node only, node-group removed) */}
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

      {/* Subtab 1: Gateway */}
      {subTab === 'gateway' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
                  <Radio className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800">{activeName}</h3>
                  <p className="text-xs text-slate-500 font-mono">
                    ID: {activeNodeId} &bull; MAC: {activeMac} &bull; {activeLocation}
                  </p>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1 ${
                  isOnline
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> {isOnline ? 'Online' : 'Standby'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 my-5 text-xs">
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[11px] flex items-center gap-1">
                  <Cpu className="w-3 h-3" /> Hardware Model
                </span>
                <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                  {selectedGateway?.model || 'ESP32-WROOM-32D'}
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
                <span className="text-slate-400 block text-[11px] flex items-center gap-1">
                  <Wifi className="w-3 h-3" /> WiFi Protocol
                </span>
                <span className="font-semibold text-slate-700 font-mono mt-0.5 block">
                  802.11 b/g/n (2.4 GHz)
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[11px]">WiFi RSSI</span>
                <span className="font-semibold text-emerald-600 font-mono mt-0.5 block">
                  -52 dBm (Excellent)
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <span className="text-slate-400 block text-[11px]">RTDB Path</span>
                <span className="font-semibold text-blue-600 font-mono mt-0.5 block truncate">
                  /{activePath}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Firmware: <strong>{selectedGateway?.firmware || 'CEDT-ESP32-v1.2.0'}</strong>
              </span>
              <span className="font-mono text-emerald-600">● Realtime Sync Active</span>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Gateway Actions
            </h4>
            <button
              onClick={() => window.location.reload()}
              className="w-full py-2 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Ping Gateway
            </button>
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 leading-relaxed">
              <strong>Node Status:</strong> {activeNodeId} publishes JSON telemetry packets to
              Firebase Realtime Database every {config.intervalMs / 1000}s.
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Sensor Node */}
      {subTab === 'sensor-node' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* PIR Sensor Node */}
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

          {/* LDR Sensor Node */}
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

          {/* DHT11 Temp Sensor Node */}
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

          {/* DHT11 Humidity Sensor Node */}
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
      )}
    </div>
  );
};
