import React from 'react';

export interface StatItemProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}

export const StatItem: React.FC<StatItemProps> = ({ label, value, icon }) => {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
      {icon && (
        <div className="p-2 rounded-lg bg-slate-800/60 text-slate-400">
          {icon}
        </div>
      )}
      <div>
        <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">{label}</p>
        <p className="text-sm font-semibold text-slate-100 font-mono mt-0.5">{value}</p>
      </div>
    </div>
  );
};
