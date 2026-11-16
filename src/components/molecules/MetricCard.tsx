import React from 'react';
import { Card, Badge } from '../atoms';
import { cn } from '@/lib/helpers';

export interface MetricCardProps {
  title: string;
  icon: React.ReactNode;
  value: string | number;
  unit?: string;
  pinLabel?: string;
  badgeText?: string;
  badgeVariant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'outline';
  subText?: string;
  highlight?: boolean;
  accentColor?: 'cyan' | 'amber' | 'emerald' | 'rose' | 'indigo';
  children?: React.ReactNode;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  icon,
  value,
  unit,
  pinLabel,
  badgeText,
  badgeVariant = 'default',
  subText,
  highlight = false,
  accentColor = 'cyan',
  children,
}) => {
  const accentBorder = {
    cyan: 'border-l-cyan-500',
    amber: 'border-l-amber-500',
    emerald: 'border-l-emerald-500',
    rose: 'border-l-rose-500',
    indigo: 'border-l-indigo-500',
  };

  return (
    <Card
      className={cn(
        'relative overflow-hidden border-l-4 transition-all duration-300 hover:border-slate-700/80',
        accentBorder[accentColor],
        highlight && 'bg-slate-900/90 shadow-lg shadow-cyan-950/20'
      )}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-slate-800/80 text-slate-300 border border-slate-700/50">
            {icon}
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              {title}
            </h3>
            {pinLabel && (
              <span className="text-[10px] font-mono text-slate-500 bg-slate-800/60 px-1.5 py-0.5 rounded">
                {pinLabel}
              </span>
            )}
          </div>
        </div>

        {badgeText && (
          <Badge variant={badgeVariant} dot={highlight}>
            {badgeText}
          </Badge>
        )}
      </div>

      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-3xl font-bold tracking-tight text-white font-mono">{value}</span>
        {unit && <span className="text-sm font-medium text-slate-400">{unit}</span>}
      </div>

      {subText && <p className="mt-1 text-xs text-slate-400 font-medium">{subText}</p>}

      {children && <div className="mt-4 pt-3 border-t border-slate-800/80">{children}</div>}
    </Card>
  );
};
