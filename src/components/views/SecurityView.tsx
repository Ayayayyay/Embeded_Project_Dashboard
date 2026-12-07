import React, { useState } from 'react';
import { SubTabType } from '@/lib/types/navigation';
import { ConnectionStatus } from '@/lib/types/types';
import {
  KeyRound,
  Database,
  Copy,
  Check,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { FIREBASE_NODE_PATH } from '@/lib/constants/sensor.constants';

export interface SecurityViewProps {
  subTab?: string;
  connectionStatus: ConnectionStatus;
  firebaseError: string | null;
  onReconnect: () => void;
  onSelectSubTab: (sub: any) => void;
}

export const SecurityView: React.FC<SecurityViewProps> = ({
  subTab = 'api-keys',
  connectionStatus,
  firebaseError,
  onReconnect,
  onSelectSubTab,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const apiKey = 'sk_live_sensecap_esp32_79234f9a0c114e21b8';

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* Subtab Bar */}
      <div className="bg-white rounded-lg border border-slate-200 p-1 flex items-center gap-1 shadow-xs max-w-md">
        <button
          onClick={() => onSelectSubTab('api-keys')}
          className={`flex-1 py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'api-keys'
              ? 'bg-[#1890ff] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          Access API Keys
        </button>
        <button
          onClick={() => onSelectSubTab('firebase')}
          className={`flex-1 py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'firebase'
              ? 'bg-[#1890ff] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Firebase Config
        </button>
      </div>

      {/* Subtab 1: Access API Keys */}
      {subTab === 'api-keys' && (
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800">SenseCAP Access API Keys</h3>
              <p className="text-xs text-slate-400">Manage developer API keys to query ESP32 telemetry programmatically</p>
            </div>
            <button
              onClick={() => alert('New key generated')}
              className="px-3 py-1.5 rounded-lg bg-[#1890ff] hover:bg-[#096dd9] text-white text-xs font-semibold transition-colors"
            >
              + Create New Key
            </button>
          </div>

          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-slate-800 block">Default ESP32 Telemetry Read Key</span>
                <span className="text-[11px] text-slate-500 font-mono">Created: 2026-11-16 &bull; Scope: Read-Only</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <code className="px-2.5 py-1 bg-white border border-slate-300 rounded text-xs font-mono text-slate-700 flex-1 sm:flex-none">
                  {apiKey.slice(0, 15)}••••••••••••••••
                </code>
                <button
                  onClick={() => copyToClipboard(apiKey, 'main-key')}
                  className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded text-xs text-slate-700 flex items-center gap-1 transition-colors"
                >
                  {copiedKey === 'main-key' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                  )}
                  <span>{copiedKey === 'main-key' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900 space-y-2">
            <h4 className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              API Security Best Practices
            </h4>
            <p className="text-slate-600 leading-relaxed">
              Do not share your secret API key in publicly accessible code repositories. Use environment variables like <code className="bg-white px-1 py-0.5 rounded border border-blue-200 font-mono text-[11px]">VITE_FIREBASE_API_KEY</code>.
            </p>
          </div>
        </div>
      )}

      {/* Subtab 2: Firebase Config */}
      {subTab === 'firebase' && (
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Firebase Realtime Database Integration</h3>
              <p className="text-xs text-slate-400">Endpoint configuration for the live ESP32 hardware telemetry stream</p>
            </div>
            <button
              onClick={onReconnect}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
              Test Connection
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[11px]">Target Node Path</span>
              <span className="font-mono font-bold text-slate-800 text-sm mt-1 block">/{FIREBASE_NODE_PATH}</span>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-slate-400 block text-[11px]">Connection Status</span>
              <span
                className={`font-bold text-sm mt-1 block ${
                  connectionStatus === 'CONNECTED' ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                ● {connectionStatus}
              </span>
            </div>
          </div>

          {firebaseError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              <strong>Error:</strong> {firebaseError}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
