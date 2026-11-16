import React from 'react';
import { cn } from '@/lib/helpers';

export interface StatusIndicatorProps {
  status: 'online' | 'offline' | 'warning' | 'alert';
  pulse?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  pulse = true,
  size = 'md',
  className,
}) => {
  const sizeMap = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
  };

  const colorMap = {
    online: 'bg-emerald-400',
    offline: 'bg-slate-500',
    warning: 'bg-amber-400',
    alert: 'bg-rose-500',
  };

  return (
    <span className={cn('relative inline-flex items-center justify-center', className)}>
      {pulse && status !== 'offline' && (
        <span
          className={cn(
            'absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping',
            colorMap[status]
          )}
        />
      )}
      <span className={cn('relative inline-flex rounded-full', sizeMap[size], colorMap[status])} />
    </span>
  );
};
