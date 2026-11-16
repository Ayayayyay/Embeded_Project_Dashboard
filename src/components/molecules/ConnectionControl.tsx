import React from 'react';
import { Button, Badge, StatusIndicator } from '../atoms';
import { ConnectionMode } from '@/lib/types/types';
import { Usb, Cpu, RefreshCw, AlertCircle, Play, Pause } from 'lucide-react';

export interface ConnectionControlProps {
  mode: ConnectionMode;
  onSetMode: (mode: ConnectionMode) => void;
  onConnectSerial: () => void;
  onDisconnectSerial: () => void;
  serialError: string | null;
  isSerialSupported: boolean;
  isPaused: boolean;
  onTogglePause: () => void;
}

export const ConnectionControl: React.FC<ConnectionControlProps> = ({
  mode,
  onSetMode,
  onConnectSerial,
  onDisconnectSerial,
  serialError,
  isSerialSupported,
  isPaused,
  onTogglePause,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-900/80 border border-slate-800 rounded-2xl backdrop-blur-md">
      {/* Status Mode Badge */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs">
          <StatusIndicator
            status={mode === 'DISCONNECTED' ? 'offline' : 'online'}
            pulse={!isPaused && mode !== 'DISCONNECTED'}
          />
          <span className="font-medium text-slate-300">
            {mode === 'SERIAL'
              ? 'ESP32 Hardware Connected'
              : mode === 'SIMULATOR'
              ? 'Simulator Active'
              : 'Disconnected'}
          </span>
          <Badge variant="outline" className="text-[10px] py-0 px-1.5">
            115200 baud
          </Badge>
          <Badge variant="outline" className="text-[10px] py-0 px-1.5">
            2000 ms
          </Badge>
        </div>

        {serialError && (
          <div className="flex items-center gap-1.5 text-xs text-rose-400 bg-rose-950/40 border border-rose-900/60 px-2.5 py-1 rounded-lg">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{serialError}</span>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Toggle Live Stream Pause */}
        {mode !== 'DISCONNECTED' && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onTogglePause}
            title={isPaused ? 'Resume stream' : 'Pause stream'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 mr-1" /> : <Pause className="w-3.5 h-3.5 mr-1" />}
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
        )}

        {/* Simulator Toggle */}
        <Button
          variant={mode === 'SIMULATOR' ? 'secondary' : 'outline'}
          size="sm"
          onClick={() => {
            if (mode === 'SERIAL') onDisconnectSerial();
            onSetMode(mode === 'SIMULATOR' ? 'DISCONNECTED' : 'SIMULATOR');
          }}
        >
          <Cpu className="w-3.5 h-3.5 mr-1 text-cyan-400" />
          {mode === 'SIMULATOR' ? 'Stop Simulator' : 'Run Simulator'}
        </Button>

        {/* Web Serial Connect Button */}
        {mode === 'SERIAL' ? (
          <Button variant="danger" size="sm" onClick={onDisconnectSerial}>
            <Usb className="w-3.5 h-3.5 mr-1" />
            Disconnect USB
          </Button>
        ) : (
          <Button
            variant="primary"
            size="sm"
            onClick={onConnectSerial}
            disabled={!isSerialSupported}
            title={!isSerialSupported ? 'Web Serial not supported in this browser (Use Chrome/Edge)' : 'Connect ESP32 via USB Serial'}
          >
            <Usb className="w-3.5 h-3.5 mr-1" />
            Connect ESP32
          </Button>
        )}
      </div>
    </div>
  );
};
