import React from 'react';
import { cn } from '@/lib/helpers';

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {}

export const Label: React.FC<LabelProps> = ({ children, className, ...props }) => {
  return (
    <label
      className={cn('text-xs font-semibold text-slate-400 uppercase tracking-wider', className)}
      {...props}
    >
      {children}
    </label>
  );
};
