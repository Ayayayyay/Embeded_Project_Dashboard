import React from 'react';
import { Activity, RotateCcw } from 'lucide-react';
import { Button } from '../atoms';

export interface HeaderProps {
  onResetStats: () => void;
  title?: string;
}

export const Header: React.FC<HeaderProps> = ({
  onResetStats,
  title = 'ESP32 IoT Sensor Dashboard',
}) => {
  return (
    <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
      <div className="flex items-center gap-3">
        <div className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
          <Activity className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            PIR Motion &bull; LDR Ambient Light &bull; DHT11 Temperature & Humidity
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <Button variant="outline" size="sm" onClick={onResetStats}>
          <RotateCcw className="w-3.5 h-3.5 mr-1 text-slate-400" />
          Reset Metrics
        </Button>
      </div>
    </header>
  );
};
