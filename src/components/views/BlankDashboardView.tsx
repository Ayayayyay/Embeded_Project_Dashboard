import React, { useState } from 'react';
import {
  Radio,
  Plus,
  Trash2,
  Play,
  Pause,
  RefreshCw,
  Terminal,
  Code2,
  Layers,
  ChevronDown,
  ChevronUp,
  Cpu,
  Sparkles,
} from 'lucide-react';
import { SensorReading, SystemStats, ConnectionStatus } from '@/lib/types/types';
import { GatewayConfig } from '@/lib/types/gateway';
import { GatewaySelector } from '../molecules/GatewaySelector';

export interface BlankDashboardViewProps {
  currentReading: SensorReading | null;
  rawPayload: Record<string, any> | null;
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

export const BlankDashboardView: React.FC<BlankDashboardViewProps> = ({
  currentReading,
  rawPayload,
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
  const [showJsonRaw, setShowJsonRaw] = useState(false);
  const isConnected = connectionStatus === 'CONNECTED';
  const detectedKeys = rawPayload ? Object.keys(rawPayload) : [];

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
          2. FIREBASE CONNECTION & DYNAMIC PAYLOAD INSPECTOR
         ======================================================== */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800">
                Connected Node: {selectedGateway.name} ({selectedGateway.nodeId})
              </h3>
              <p className="text-[11px] font-mono text-slate-500">
                Firebase RTDB Path: <span className="text-blue-600 font-semibold">/{selectedGateway.firebasePath}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono text-[11px] text-slate-400">
              Packets: <strong className="text-slate-700">{stats.totalReadings}</strong>
            </span>
            <button
              onClick={() => setShowJsonRaw(!showJsonRaw)}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>{showJsonRaw ? 'Hide JSON' : 'View Raw JSON'}</span>
              {showJsonRaw ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Dynamic Keys Received from Firebase */}
        <div className="mt-3.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Detected Dynamic Sensors / Keys ({detectedKeys.length})</span>
          </div>

          {detectedKeys.length === 0 ? (
            <div className="py-4 text-center text-xs text-slate-400 italic bg-slate-50 rounded-lg border border-slate-100">
              Listening to Firebase RTDB path <strong>/{selectedGateway.firebasePath}</strong>... Waiting for incoming packet from ESP32.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {detectedKeys.map((key) => {
                const val = rawPayload ? rawPayload[key] : null;
                const displayVal = typeof val === 'object' ? JSON.stringify(val) : String(val);
                return (
                  <div
                    key={key}
                    className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100/80 border border-slate-200/80 transition-all"
                  >
                    <div className="text-[10px] font-mono text-slate-400 uppercase truncate" title={key}>
                      {key}
                    </div>
                    <div className="text-sm font-mono font-bold text-slate-800 truncate mt-0.5" title={displayVal}>
                      {displayVal}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Raw JSON Expandable Preview */}
        {showJsonRaw && (
          <div className="mt-4 pt-3 border-t border-slate-100">
            <div className="text-[10px] font-mono text-slate-400 mb-1">Live Firebase Payload Snapshot:</div>
            <pre className="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-lg overflow-x-auto max-h-60">
              {rawPayload ? JSON.stringify(rawPayload, null, 2) : '/* No payload received yet */'}
            </pre>
          </div>
        )}
      </div>

      {/* ========================================================
          3. USER CUSTOM UI CANVAS (Blank Workspace Area)
             Build your custom dashboard UI components inside here!
         ======================================================== */}
      <div className="bg-white rounded-xl border-2 border-dashed border-slate-300 p-8 sm:p-12 text-center shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-4">
          <Layers className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-800">
          Custom Canvas: {selectedGateway.name}
        </h3>
        <p className="text-xs text-slate-500 max-w-lg mx-auto mt-1.5 leading-relaxed">
          This template is currently a blank canvas connected to{' '}
          <code className="text-blue-600 font-mono bg-blue-50 px-1 py-0.5 rounded">
            /{selectedGateway.firebasePath}
          </code>
          . You can now build and customize your own sensor cards, charts, or controls in this view!
        </p>

        <div className="mt-5 p-3 max-w-md mx-auto bg-slate-50 border border-slate-200 rounded-lg text-left text-[11px] font-mono text-slate-600 space-y-1">
          <div className="text-slate-400 font-bold mb-1">// Available Live Data in Scope:</div>
          <div>• rawPayload: {detectedKeys.length} dynamic keys active</div>
          <div>• history: {history.length} recorded frames</div>
          <div>• lastUpdated: {lastUpdated || 'null'}</div>
          <div>• isConnected: {String(isConnected)}</div>
        </div>

        {/* =======================================================
            USER CODE INSERTION POINT:
            You can drop your custom components and widgets right here!
           ======================================================= */}
      </div>
    </div>
  );
};
