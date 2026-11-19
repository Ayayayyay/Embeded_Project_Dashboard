import React from 'react';

export interface StationSensorCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  pinId: string;
  timestamp?: string;
  isAlert?: boolean;
  alertText?: string;
}

export const StationSensorCard: React.FC<StationSensorCardProps> = ({
  title,
  value,
  unit,
  icon,
  pinId,
  timestamp,
  isAlert = false,
  alertText,
}) => {
  return (
    <div
      className={`bg-white rounded-lg border transition-all duration-200 p-4 flex flex-col justify-between shadow-xs hover:shadow-md ${
        isAlert
          ? 'border-rose-400 bg-rose-50/20'
          : 'border-slate-200 hover:border-blue-400'
      }`}
    >
      {/* Sensor Icon Header */}
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600">
          {icon}
        </div>
        {alertText && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-300 animate-pulse">
            {alertText}
          </span>
        )}
      </div>

      {/* Main Value Display */}
      <div className="my-3 text-center">
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight font-sans">
            {value}
          </span>
          {unit && (
            <span className="text-xs sm:text-sm font-semibold text-slate-500">
              {unit}
            </span>
          )}
        </div>
        <div className="text-xs font-semibold text-slate-700 mt-1">{title}</div>
        <div className="text-[11px] font-mono text-slate-400 mt-0.5">
          {pinId}
        </div>
      </div>

      {/* Footer Status Bar (SenseCAP style) */}
      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="text-emerald-700 font-medium">Online</span>
        </div>
        <span className="font-mono text-slate-400 text-[10px] truncate max-w-[130px]">
          {timestamp || 'Realtime'}
        </span>
      </div>
    </div>
  );
};
