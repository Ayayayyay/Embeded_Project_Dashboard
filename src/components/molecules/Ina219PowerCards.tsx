import React from 'react';
import { Zap, Activity, Gauge } from 'lucide-react';
import { Node02Ina219 } from '@/lib/types/telemetry';

export interface Ina219PowerCardsProps {
  ina219: Node02Ina219 | null;
  timestamp?: string | null;
  variant?: 'full' | 'compact';
  className?: string;
}

export const Ina219PowerCards: React.FC<Ina219PowerCardsProps> = ({
  ina219,
  timestamp,
  variant = 'full',
  className = '',
}) => {
  const voltage = ina219 ? ina219.bus_voltage_v : null;
  const current = ina219 ? ina219.current_ma : null;
  const power = ina219 ? ina219.power_mw : null;

  const isCompact = variant === 'compact';

  const items = [
    {
      label: 'Bus Voltage',
      shortLabel: 'Voltage',
      value: voltage !== null ? voltage.toFixed(2) : '--',
      unit: 'V',
      sub: 'INA219 Bus',
      icon: <Zap className={isCompact ? 'w-4 h-4 text-amber-500' : 'w-5 h-5 text-amber-500'} />,
      iconBg: 'bg-amber-50 border-amber-200',
      valueColor: 'text-slate-900',
    },
    {
      label: 'Load Current',
      shortLabel: 'Current',
      value: current !== null ? current.toFixed(1) : '--',
      unit: 'mA',
      sub: 'INA219 Shunt',
      icon: <Activity className={isCompact ? 'w-4 h-4 text-sky-600' : 'w-5 h-5 text-sky-600'} />,
      iconBg: 'bg-sky-50 border-sky-200',
      valueColor: 'text-slate-900',
    },
    {
      label: 'Power Draw',
      shortLabel: 'Power',
      value: power !== null ? power.toFixed(1) : '--',
      unit: 'mW',
      sub: 'INA219 Active',
      icon: <Gauge className={isCompact ? 'w-4 h-4 text-violet-600' : 'w-5 h-5 text-violet-600'} />,
      iconBg: 'bg-violet-50 border-violet-200',
      valueColor: 'text-slate-900',
    },
  ];

  if (isCompact) {
    return (
      <div className={`bg-white rounded-xl border border-slate-200 p-4 shadow-xs ${className}`}>
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">INA219 Power Monitor</h4>
              <p className="text-[10px] font-mono text-slate-400">I2C Power Telemetry</p>
            </div>
          </div>
          {timestamp && (
            <span className="text-[10px] font-mono text-slate-400">{timestamp}</span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {items.map((item) => (
            <div
              key={item.label}
              className="rounded-lg bg-slate-50 border border-slate-200/80 p-2.5 flex flex-col justify-between"
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-[11px] font-medium text-slate-500 truncate">
                  {item.shortLabel}
                </span>
                {item.icon}
              </div>
              <div className="flex items-baseline gap-1">
                <span className={`text-lg font-bold font-mono tracking-tight ${item.valueColor}`}>
                  {item.value}
                </span>
                <span className="text-[11px] font-medium text-slate-500">{item.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-3 gap-3.5 ${className}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-slate-200/90 bg-slate-50/40 hover:border-slate-300 hover:bg-white p-4 transition-all duration-200 flex flex-col justify-between"
        >
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <div className="text-xs font-semibold text-slate-700 leading-tight">{item.label}</div>
              <div className="text-[10px] font-mono text-slate-400 mt-0.5">{item.sub}</div>
            </div>
            <div
              className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${item.iconBg}`}
            >
              {item.icon}
            </div>
          </div>

          <div className="flex items-baseline gap-1.5 my-1">
            <span className={`text-2xl font-bold font-mono tracking-tight ${item.valueColor}`}>
              {item.value}
            </span>
            <span className="text-xs font-semibold text-slate-500">{item.unit}</span>
          </div>

          <div className="mt-2 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-mono flex items-center justify-between">
            <span>INA219</span>
            <span>{timestamp || 'Awaiting data'}</span>
          </div>
        </div>
      ))}
    </div>
  );
};
