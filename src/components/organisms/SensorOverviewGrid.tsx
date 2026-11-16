import React from 'react';
import { SensorReading } from '@/lib/types/types';
import { MetricCard } from '../molecules';
import {
  formatLightStatus,
  formatTempStatus,
  formatHumidityStatus,
} from '@/lib/helpers';
import { Eye, Sun, Thermometer, Droplets, ShieldAlert } from 'lucide-react';

export interface SensorOverviewGridProps {
  currentReading: SensorReading | null;
}

export const SensorOverviewGrid: React.FC<SensorOverviewGridProps> = ({ currentReading }) => {
  const isPirDetected = currentReading?.pir === 'DETECTED';
  const ldrPercent = currentReading ? currentReading.lightPercent : 0;
  const ldrRaw = currentReading ? currentReading.ldrRaw : 0;
  const temp = currentReading ? currentReading.temperature : 0;
  const hum = currentReading ? currentReading.humidity : 0;
  const hasDhtError = currentReading?.hasDhtError ?? false;

  const lightStatus = formatLightStatus(ldrPercent);
  const tempStatus = formatTempStatus(temp);
  const humStatus = formatHumidityStatus(hum);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. PIR Motion Sensor */}
      <MetricCard
        title="PIR Motion Sensor"
        pinLabel="GPIO 27"
        icon={<Eye className="w-4 h-4" />}
        value={currentReading ? currentReading.pir : '--'}
        badgeText={isPirDetected ? 'MOTION ALERT' : 'NORMAL'}
        badgeVariant={isPirDetected ? 'danger' : 'success'}
        highlight={isPirDetected}
        accentColor={isPirDetected ? 'rose' : 'emerald'}
        subText={
          isPirDetected
            ? 'Motion activity currently detected'
            : 'No active motion in detection zone'
        }
      >
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Digital Input</span>
          <span
            className={`font-mono font-medium ${
              isPirDetected ? 'text-rose-400 font-bold' : 'text-slate-400'
            }`}
          >
            State: {isPirDetected ? 'HIGH (1)' : 'LOW (0)'}
          </span>
        </div>
      </MetricCard>

      {/* 2. LDR Light Sensor */}
      <MetricCard
        title="LDR Light Intensity"
        pinLabel="GPIO 32 (ADC1)"
        icon={<Sun className="w-4 h-4" />}
        value={ldrPercent.toFixed(1)}
        unit="%"
        badgeText={lightStatus.label}
        badgeVariant={ldrPercent > 65 ? 'warning' : 'info'}
        accentColor="amber"
        subText={`Raw Inverted: ${ldrRaw} / 4095`}
      >
        <div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-amber-400 h-1.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, ldrPercent))}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
            <span>0% (Dark)</span>
            <span>100% (Bright)</span>
          </div>
        </div>
      </MetricCard>

      {/* 3. DHT11 Temperature */}
      <MetricCard
        title="DHT11 Temperature"
        pinLabel="GPIO 18"
        icon={<Thermometer className="w-4 h-4" />}
        value={hasDhtError ? 'ERR' : temp.toFixed(1)}
        unit={hasDhtError ? undefined : '°C'}
        badgeText={hasDhtError ? 'SENSOR ERROR' : tempStatus.label}
        badgeVariant={hasDhtError ? 'danger' : 'info'}
        accentColor="cyan"
        subText={
          hasDhtError
            ? 'Failed to read DHT11'
            : `Fahrenheit: ${((temp * 9) / 5 + 32).toFixed(1)} °F`
        }
      >
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Operating Range</span>
          <span className="text-slate-400 font-mono">0°C - 50°C (±2°C)</span>
        </div>
      </MetricCard>

      {/* 4. DHT11 Humidity */}
      <MetricCard
        title="DHT11 Humidity"
        pinLabel="GPIO 18"
        icon={<Droplets className="w-4 h-4" />}
        value={hasDhtError ? 'ERR' : hum.toFixed(1)}
        unit={hasDhtError ? undefined : '%'}
        badgeText={hasDhtError ? 'SENSOR ERROR' : humStatus.label}
        badgeVariant={hasDhtError ? 'danger' : 'info'}
        accentColor="indigo"
        subText={hasDhtError ? 'Failed to read DHT11' : 'Relative Ambient Humidity'}
      >
        <div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-cyan-400 h-1.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, hum))}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
            <span>20% (Dry)</span>
            <span>90% (Humid)</span>
          </div>
        </div>
      </MetricCard>
    </div>
  );
};
