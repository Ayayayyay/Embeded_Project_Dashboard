import React from 'react';
import { Button, Badge, StatusIndicator } from '../atoms';
import { ConnectionStatus } from '@/lib/types/types';
import { RefreshCw, AlertCircle, Play, Pause } from 'lucide-react';
import { FIREBASE_NODE_PATH } from '@/lib/constants/sensor.constants';

export interface ConnectionControlProps {
  status: ConnectionStatus;
  firebaseError: string | null;
  lastUpdated: string | null;
  isPaused: boolean;
  onTogglePause: () => void;
  onReconnect: () => void;
}

export const ConnectionControl: React.FC<ConnectionControlProps> = ({
  status,
  firebaseError,
  lastUpdated,
  isPaused,
  onTogglePause,
  onReconnect,
}) => {
  const getStatusDisplay = () => {
    switch (status) {
      case 'CONNECTED':
        return {
          indicator: 'online' as const,
          text: 'Firebase RTDB: Node_01 Online',
          pulse: !isPaused,
        };
      case 'CONNECTING':
        return {
          indicator: 'warning' as const,
          text: 'Connecting to Firebase RTDB...',
          pulse: true,
        };
      case 'ERROR':
        return {
          indicator: 'alert' as const,
          text: 'Firebase Connection Error',
          pulse: false,
        };
      case 'DISCONNECTED':
      default:
        return {
          indicator: 'offline' as const,
          text: 'Disconnected',
          pulse: false,
        };
    }
  };

  const currentDisplay = getStatusDisplay();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-900/80 border border-slate-800 rounded-2xl backdrop-blur-md">
      {/* Status Mode Badge */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
          <StatusIndicator
            status={currentDisplay.indicator}
            pulse={currentDisplay.pulse}
          />
          <span className="font-medium text-slate-300">
            {currentDisplay.text}
          </span>
          <Badge variant="outline" className="text-[10px] py-0 px-1.5 text-cyan-400 border-cyan-800/60 font-mono">
            /{FIREBASE_NODE_PATH}
          </Badge>
          <Badge variant="outline" className="text-[10px] py-0 px-1.5">
            2000 ms
          </Badge>
          {lastUpdated && (
            <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
              Last: {lastUpdated}
            </span>
          )}
        </div>

        {firebaseError && (
          <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-950/40 border border-rose-900/60 px-2.5 py-1 rounded-lg">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{firebaseError}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Toggle Live Stream Pause */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onTogglePause}
          title={isPaused ? 'Resume stream' : 'Pause stream'}
        >
          {isPaused ? <Play className="w-3.5 h-3.5 mr-1" /> : <Pause className="w-3.5 h-3.5 mr-1" />}
          {isPaused ? 'Resume' : 'Pause'}
        </Button>

        {/* Reconnect / Refresh Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onReconnect}
          title="Reconnect to Firebase Realtime Database"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1 text-cyan-400" />
          Reconnect
        </Button>
      </div>
    </div>
  );
};
