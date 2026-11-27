import React from 'react';
import { BirdCameraCard } from '../organisms/BirdCameraCard';

export interface MLdetectViewProps {
  className?: string;
}

export const MLdetectView: React.FC<MLdetectViewProps> = ({ className = '' }) => {
  return (
    <div className={`space-y-5 ${className}`}>
      {/* Live Bird-Detection Camera & Edge-AI Telemetry */}
      <BirdCameraCard />
    </div>
  );
};

export default MLdetectView;
