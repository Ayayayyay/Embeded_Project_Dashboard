import React from 'react';
import { cn } from '@/lib/helpers';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className, glow = false, ...props }) => {
  return (
    <div
      className={cn(
        'relative bg-slate-900/70 border border-slate-800/80 rounded-2xl backdrop-blur-md p-5 transition-all shadow-sm',
        glow && 'border-cyan-500/30 shadow-[0_0_20px_-5px_rgba(6,182,212,0.15)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
