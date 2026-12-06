import React from 'react';
import { Ruler, AlertTriangle, CheckCircle2 } from 'lucide-react';

export interface Vl53DistanceCardProps {
  distanceCm: number | null;
  isValid: boolean;
  timestamp?: string | null;
  maxRangeCm?: number;
  variant?: 'full' | 'compact';
  className?: string;
}

export const Vl53DistanceCard: React.FC<Vl53DistanceCardProps> = ({
  distanceCm,
  isValid,
  timestamp,
  maxRangeCm = 200,
  variant = 'full',
  className = '',
}) => {
  const hasData = distanceCm !== null;
  const clampedPercent =
    hasData && isValid ? Math.min(100, Math.max(0, (distanceCm / maxRangeCm) * 100)) : 0;

  const getRangeStatus = () => {
    if (!hasData) {
      return {
        label: 'Awaiting Data',
        badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
        barClass: 'bg-slate-300',
      };
    }
    if (!isValid || distanceCm < 0) {
      return {
        label: 'Out of Range',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        barClass: 'bg-amber-400',
      };
    }
    if (distanceCm <= 30) {
      return {
        label: 'Close Target',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
        barClass: 'bg-rose-500',
      };
    }
    if (distanceCm <= 100) {
      return {
        label: 'Mid Range',
        badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
        barClass: 'bg-blue-500',
      };
    }
    return {
      label: 'Far Range',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      barClass: 'bg-emerald-500',
    };
  };

  const rangeStatus = getRangeStatus();
  const isCompact = variant === 'compact';

  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between ${
        isCompact ? 'p-4' : 'p-4 sm:p-5'
      } ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3 gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-600">
            <Ruler className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">VL53L0X ToF Distance</h4>
            <p className="text-[10px] font-mono text-slate-400">Laser Ranging Sensor</p>
          </div>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${rangeStatus.badgeClass}`}
        >
          {hasData && !isValid ? (
            <AlertTriangle className="w-3 h-3" />
          ) : (
            <CheckCircle2 className="w-3 h-3" />
          )}
          {rangeStatus.label}
        </span>
      </div>

      {/* Main Value */}
      <div className="flex items-baseline justify-between gap-2 my-1">
        <div className="flex items-baseline gap-1.5">
          {hasData && isValid ? (
            <>
              <span className="text-2xl sm:text-3xl font-bold font-mono tracking-tight text-slate-900">
                {distanceCm.toFixed(1)}
              </span>
              <span className="text-xs font-semibold text-slate-500">cm</span>
            </>
          ) : (
            <>
              <span className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-slate-400">
                {hasData ? 'Out of Range' : '--'}
              </span>
              {hasData && (
                <span className="text-[11px] font-mono text-slate-400">(raw: {distanceCm})</span>
              )}
            </>
          )}
        </div>
        {timestamp && (
          <span className="text-[10px] font-mono text-slate-400">{timestamp}</span>
        )}
      </div>

      {/* Proximity Progress Bar */}
      <div className="mt-3">
        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden border border-slate-200/70">
          <div
            className={`h-full rounded-full transition-all duration-300 ${rangeStatus.barClass}`}
            style={{ width: `${hasData && isValid ? clampedPercent : 0}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
          <span>0 cm</span>
          <span>{Math.round(maxRangeCm / 2)} cm</span>
          <span>{maxRangeCm} cm</span>
        </div>
      </div>
    </div>
  );
};
