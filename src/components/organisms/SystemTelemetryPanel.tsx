import React from 'react';
import { Card } from '../atoms';
import { StatItem } from '../molecules';
import { SystemStats, HardwareConfig } from '@/lib/types/types';
import { formatUptime } from '@/lib/helpers';
import { Cpu, Clock, Activity, Flame, ShieldAlert, Cloud } from 'lucide-react';

export interface SystemTelemetryPanelProps {
  stats: SystemStats;
  config: HardwareConfig;
}

export const SystemTelemetryPanel: React.FC<SystemTelemetryPanelProps> = ({ stats, config }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Session Telemetry */}
      <Card className="p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          Session Telemetry
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <StatItem
            label="Total Packets"
            value={stats.totalReadings}
            icon={<Cpu className="w-4 h-4" />}
          />
          <StatItem
            label="Active Uptime"
            value={formatUptime(stats.uptimeSeconds)}
            icon={<Clock className="w-4 h-4" />}
          />
          <StatItem
            label="Avg Temp"
            value={stats.avgTemperature > 0 ? `${stats.avgTemperature} °C` : '--'}
            icon={<Flame className="w-4 h-4" />}
          />
          <StatItem
            label="Last Motion"
            value={stats.lastMotionTime || 'None detected'}
            icon={<ShieldAlert className="w-4 h-4" />}
          />
        </div>
      </Card>

      {/* Hardware Pin Mapping & Firebase Config */}
      <Card className="p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-emerald-400" />
          ESP32 Hardware & Cloud Target
        </h3>
        <div className="space-y-2 text-xs font-mono">
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">PIR Motion (Digital In)</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-cyan-300 font-bold">
              GPIO {config.pirPin}
            </span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">LDR Light (Analog ADC1)</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold">
              GPIO {config.ldrPin}
            </span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400">DHT11 Temp & Hum (Digital)</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-indigo-300 font-bold">
              GPIO {config.dhtPin}
            </span>
          </div>
          <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950/60 border border-slate-800">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Cloud className="w-3.5 h-3.5 text-cyan-400" /> Firebase RTDB Target
            </span>
            <span className="px-2 py-0.5 rounded bg-cyan-950/50 text-cyan-300 border border-cyan-800/50 font-bold">
              {config.firebasePath || '/live_status/Node_01'} ({config.intervalMs}ms)
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};
