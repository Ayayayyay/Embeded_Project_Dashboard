import React from 'react';
import { BirdCameraCard } from '../organisms/BirdCameraCard';
import { TurretOperationPanel } from '../organisms/TurretOperationPanel';
import { Ina219PowerCards } from '../molecules/Ina219PowerCards';
import { Vl53DistanceCard } from '../molecules/Vl53DistanceCard';
import { Node02Reading } from '@/lib/types/telemetry';
import { ConnectionStatus } from '@/lib/types/types';

export interface MLdetectViewProps {
  className?: string;
  node02Reading?: Node02Reading | null;
  node02Status?: ConnectionStatus;
  node02LastUpdated?: string | null;
}

export const MLdetectView: React.FC<MLdetectViewProps> = ({
  className = '',
  node02Reading = null,
  node02Status = 'CONNECTING',
  node02LastUpdated = null,
}) => {
  return (
    <div className={`space-y-5 ${className}`}>
      {/* 1. Primary Operational View: Live Bird-Detection Camera & Edge-AI */}
      <BirdCameraCard />

      {/* 2. Active Turret & Safety Decision Status (live_status/Node_02) */}
      <TurretOperationPanel
        turret={node02Reading?.turret ?? null}
        decision={node02Reading?.decision ?? null}
        uptimeSec={node02Reading?.uptimeSec ?? null}
        connectionStatus={node02Status}
        lastUpdated={node02LastUpdated}
      />

      {/* 3. Hardware Sensor Strip: VL53L0X Distance + INA219 Power Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Vl53DistanceCard
          distanceCm={node02Reading ? node02Reading.distanceCm : null}
          isValid={node02Reading?.isDistanceValid ?? false}
          timestamp={node02LastUpdated}
          variant="compact"
        />
        <Ina219PowerCards
          ina219={node02Reading?.ina219 ?? null}
          timestamp={node02LastUpdated}
          variant="compact"
        />
      </div>
    </div>
  );
};

export default MLdetectView;

