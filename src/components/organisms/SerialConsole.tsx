import React, { useState } from 'react';
import { Card, Button, Badge } from '../atoms';
import { TelemetryLogEntry } from '@/lib/types/types';
import { Terminal, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { FIREBASE_NODE_PATH } from '@/lib/constants/sensor.constants';

export interface SerialConsoleProps {
  logs: TelemetryLogEntry[];
  onClear: () => void;
}

export const SerialConsole: React.FC<SerialConsoleProps> = ({ logs, onClear }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <Card className="p-4 overflow-hidden border-slate-800">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            ESP32 Firebase Realtime Stream
          </h3>
          <Badge variant="outline" className="text-[10px] font-mono text-cyan-400 border-cyan-900/60">
            /{FIREBASE_NODE_PATH}
          </Badge>
          <Badge variant="outline" className="text-[10px] font-mono">
            {logs.length} events
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onClear} title="Clear terminal logs">
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            Clear
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(!isOpen)}
            title={isOpen ? 'Collapse console' : 'Expand console'}
          >
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {isOpen && (
        <div className="mt-3 bg-slate-950 rounded-xl p-3 font-mono text-xs max-h-48 overflow-y-auto space-y-1 border border-slate-800/60">
          {logs.length === 0 ? (
            <div className="text-slate-600 italic">No incoming telemetry logs...</div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                <span className="text-slate-500 select-none text-[10px] shrink-0 mt-0.5">
                  [{log.timestamp}]
                </span>
                <span
                  className={
                    log.type === 'error'
                      ? 'text-rose-400 font-bold'
                      : log.type === 'info'
                      ? 'text-cyan-400'
                      : 'text-emerald-300'
                  }
                >
                  {log.rawText}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </Card>
  );
};
