import React from 'react';
import { useSensorData } from '@/lib/hooks';
import { useHardwareConfigQuery } from '@/services/sensors';
import { Header, ConnectionControl } from '@/components/molecules';
import {
  SensorOverviewGrid,
  HistoryChart,
  SerialConsole,
  SystemTelemetryPanel,
} from '@/components/organisms';
import { AlertTriangle, Bell } from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const {
    currentReading,
    history,
    connectionMode,
    serialLogs,
    stats,
    isPaused,
    serial,
    setConnectionMode,
    clearLogs,
    togglePause,
    resetStats,
  } = useSensorData();

  const { data: hardwareConfig } = useHardwareConfigQuery();

  const isMotionActive = currentReading?.pir === 'DETECTED';

  return (
    <div className="space-y-6">
      {/* 1. Official Header */}
      <Header onResetStats={resetStats} />

      {/* 2. Connection Bar (Web Serial USB / Simulator) */}
      <ConnectionControl
        mode={connectionMode}
        onSetMode={setConnectionMode}
        onConnectSerial={serial.connect}
        onDisconnectSerial={serial.disconnect}
        serialError={serial.error}
        isSerialSupported={serial.isSupported}
        isPaused={isPaused}
        onTogglePause={togglePause}
      />

      {/* 3. Motion Detection Alert Banner */}
      {isMotionActive && (
        <div className="flex items-center justify-between p-3.5 bg-rose-950/40 border border-rose-800/80 rounded-2xl animate-pulse">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400">
              <Bell className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-rose-300">
                PIR Motion Detected on GPIO 27!
              </h4>
              <p className="text-xs text-rose-400/80">
                Active human/object presence recorded at {currentReading?.timestamp}
              </p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-rose-900/60 text-rose-200 border border-rose-700/60">
            HIGH STATE (1)
          </span>
        </div>
      )}

      {/* 4. Core Sensor Gauges (PIR, LDR, DHT11 Temp, DHT11 Hum) */}
      <SensorOverviewGrid currentReading={currentReading} />

      {/* 5. Live Telemetry Trend History Graph */}
      <HistoryChart data={history} />

      {/* 6. Hardware Pinout & Session Telemetry */}
      {hardwareConfig && (
        <SystemTelemetryPanel stats={stats} config={hardwareConfig} />
      )}

      {/* 7. ESP32 Serial Stream Monitor */}
      <SerialConsole logs={serialLogs} onClear={clearLogs} />
    </div>
  );
};
