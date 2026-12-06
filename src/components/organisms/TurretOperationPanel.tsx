import React from 'react';
import {
  Crosshair,
  ShieldCheck,
  ShieldAlert,
  Radio,
  Power,
  Compass,
  Clock,
} from 'lucide-react';
import { Node02Decision, Node02Turret } from '@/lib/types/telemetry';
import { ConnectionStatus } from '@/lib/types/types';

export interface TurretOperationPanelProps {
  turret: Node02Turret | null;
  decision: Node02Decision | null;
  uptimeSec?: number | null;
  connectionStatus?: ConnectionStatus;
  lastUpdated?: string | null;
  className?: string;
}

function formatUptime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}h ${m}m ${s}s`;
  return `${m}m ${s}s`;
}

export const TurretOperationPanel: React.FC<TurretOperationPanelProps> = ({
  turret,
  decision,
  uptimeSec,
  connectionStatus = 'CONNECTING',
  lastUpdated,
  className = '',
}) => {
  const isSafe = decision?.is_safe ?? true;
  const shouldWork = decision?.should_work ?? false;
  const safetyStatus = decision?.safety_status ?? 'UNKNOWN';
  const reason = decision?.reason ?? '--';

  const turretState = turret?.state ?? 'STANDBY';
  const laserOn = turret?.laser_on ?? false;
  const panDeg = turret?.pan_deg ?? 90;
  const tiltDeg = turret?.tilt_deg ?? 0;

  const isConnected = connectionStatus === 'CONNECTED';

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${className}`}>
      {/* 1. Turret Actuator Status */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3 gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-600">
                <Crosshair className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">Turret Operation</h4>
                <p className="text-[10px] font-mono text-slate-400">Node_02 Pan/Tilt &amp; Laser</p>
              </div>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase ${
                turretState === 'STANDBY'
                  ? 'bg-slate-100 text-slate-700 border-slate-200'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200'
              }`}
            >
              {turretState}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {/* Laser Status */}
            <div
              className={`rounded-lg border p-2.5 flex flex-col justify-between ${
                laserOn
                  ? 'bg-rose-50 border-rose-200'
                  : 'bg-slate-50 border-slate-200/80'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Laser</span>
                <Power className={`w-3.5 h-3.5 ${laserOn ? 'text-rose-600' : 'text-slate-400'}`} />
              </div>
              <div
                className={`text-sm font-bold font-mono mt-1 ${
                  laserOn ? 'text-rose-600' : 'text-slate-600'
                }`}
              >
                {laserOn ? 'ON' : 'OFF'}
              </div>
            </div>

            {/* Pan Angle */}
            <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-2.5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Pan</span>
                <Compass className="w-3.5 h-3.5 text-blue-500" />
              </div>
              <div className="text-sm font-bold font-mono text-slate-800 mt-1">
                {turret ? `${panDeg}°` : '--'}
              </div>
            </div>

            {/* Tilt Angle */}
            <div className="rounded-lg bg-slate-50 border border-slate-200/80 p-2.5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Tilt</span>
                <Compass className="w-3.5 h-3.5 text-teal-500" />
              </div>
              <div className="text-sm font-bold font-mono text-slate-800 mt-1">
                {turret ? `${tiltDeg}°` : '--'}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] font-mono text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Uptime: {uptimeSec !== undefined && uptimeSec !== null ? formatUptime(uptimeSec) : '--'}
          </span>
          <span className={isConnected ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
            {isConnected ? `Synced ${lastUpdated || ''}` : 'Connecting...'}
          </span>
        </div>
      </div>

      {/* 2. Safety & Decision Engine */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3 gap-2">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg border flex items-center justify-center ${
                  isSafe
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                    : 'bg-rose-50 border-rose-200 text-rose-600'
                }`}
              >
                {isSafe ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <ShieldAlert className="w-4 h-4" />
                )}
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">Safety &amp; Decision</h4>
                <p className="text-[10px] font-mono text-slate-400">Interlock Controller</p>
              </div>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase ${
                isSafe
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              {safetyStatus}
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <span className="text-slate-500">Operation Permitted</span>
              <span
                className={`px-2 py-0.5 rounded font-mono text-[11px] font-bold ${
                  shouldWork
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {shouldWork ? 'ACTIVE (TRUE)' : 'HOLD (FALSE)'}
              </span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-slate-500">Decision Reason</span>
              <span
                className="font-mono font-semibold text-slate-800 text-[11px] bg-slate-100 px-2 py-0.5 rounded truncate max-w-[190px]"
                title={reason}
              >
                {reason}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] font-mono text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Radio className="w-3 h-3 text-blue-500" />
            /live_status/Node_02
          </span>
          <span className={isSafe ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
            is_safe: {String(isSafe)}
          </span>
        </div>
      </div>
    </div>
  );
};
