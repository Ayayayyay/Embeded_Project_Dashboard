import { useEffect, useState, useCallback, useRef } from 'react';
import { ref, onValue, off } from 'firebase/database';
import { db } from '../firebase';
import { FIREBASE_NODE02_PATH, MAX_HISTORY_POINTS } from '../constants/sensor.constants';
import { ConnectionStatus } from '../types/types';
import { Node02Reading, Node02Stats } from '../types/telemetry';

const INITIAL_STATS: Node02Stats = {
  totalReadings: 0,
  avgVoltageV: 0,
  avgCurrentMa: 0,
  avgPowerMw: 0,
  peakPowerMw: 0,
  minDistanceCm: null,
  maxDistanceCm: null,
};

function toNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number' && !Number.isNaN(val)) return val;
  if (typeof val === 'string' && val.trim() !== '' && !Number.isNaN(Number(val))) {
    return Number(val);
  }
  return fallback;
}

function parseNode02Payload(rawData: any): Node02Reading {
  const raw = typeof rawData === 'object' && rawData !== null ? rawData : {};
  const decisionRaw = raw.decision ?? {};
  const sensorsRaw = raw.sensors ?? {};
  const inaRaw = sensorsRaw.ina219 ?? {};
  const turretRaw = raw.turret ?? {};

  const distanceCm = toNumber(sensorsRaw.distance_cm, -1);
  const isDistanceValid = distanceCm >= 0;

  return {
    timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
    decision: {
      is_safe: Boolean(decisionRaw.is_safe ?? true),
      reason: String(decisionRaw.reason ?? 'UNKNOWN'),
      safety_status: String(decisionRaw.safety_status ?? 'UNKNOWN'),
      should_work: Boolean(decisionRaw.should_work ?? false),
    },
    distanceCm,
    isDistanceValid,
    ina219: {
      bus_voltage_v: toNumber(inaRaw.bus_voltage_v, 0),
      current_ma: toNumber(inaRaw.current_ma, 0),
      power_mw: toNumber(inaRaw.power_mw, 0),
    },
    turret: {
      laser_on: Boolean(turretRaw.laser_on ?? false),
      pan_deg: toNumber(turretRaw.pan_deg, 90),
      state: String(turretRaw.state ?? 'STANDBY'),
      tilt_deg: toNumber(turretRaw.tilt_deg, 0),
    },
    uptimeSec: toNumber(raw.uptime_sec, 0),
    raw,
  };
}

export function useNode02Data(nodePath: string = FIREBASE_NODE02_PATH) {
  const [currentReading, setCurrentReading] = useState<Node02Reading | null>(null);
  const [history, setHistory] = useState<Node02Reading[]>([]);
  const [stats, setStats] = useState<Node02Stats>(INITIAL_STATS);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('CONNECTING');
  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [subscriptionKey, setSubscriptionKey] = useState<number>(0);

  const isPausedRef = useRef<boolean>(false);
  isPausedRef.current = isPaused;

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setStats(INITIAL_STATS);
  }, []);

  const reconnect = useCallback(() => {
    setConnectionStatus('CONNECTING');
    setFirebaseError(null);
    setSubscriptionKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    setConnectionStatus('CONNECTING');
    setFirebaseError(null);
    const nodeRef = ref(db, nodePath);

    const unsubscribe = onValue(
      nodeRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const reading = parseNode02Payload(snapshot.val());
          setCurrentReading(reading);
          setConnectionStatus('CONNECTED');
          setLastUpdated(reading.timestamp);
          setFirebaseError(null);

          if (!isPausedRef.current) {
            setHistory((prev) => [...prev, reading].slice(-MAX_HISTORY_POINTS));
            setStats((prev) => {
              const nextTotal = prev.totalReadings + 1;
              const avgVoltageV =
                prev.totalReadings === 0
                  ? reading.ina219.bus_voltage_v
                  : +(
                      (prev.avgVoltageV * prev.totalReadings + reading.ina219.bus_voltage_v) /
                      nextTotal
                    ).toFixed(2);
              const avgCurrentMa =
                prev.totalReadings === 0
                  ? reading.ina219.current_ma
                  : +(
                      (prev.avgCurrentMa * prev.totalReadings + reading.ina219.current_ma) /
                      nextTotal
                    ).toFixed(2);
              const avgPowerMw =
                prev.totalReadings === 0
                  ? reading.ina219.power_mw
                  : +(
                      (prev.avgPowerMw * prev.totalReadings + reading.ina219.power_mw) /
                      nextTotal
                    ).toFixed(2);
              const peakPowerMw = Math.max(prev.peakPowerMw, reading.ina219.power_mw);

              let minDistanceCm = prev.minDistanceCm;
              let maxDistanceCm = prev.maxDistanceCm;
              if (reading.isDistanceValid) {
                minDistanceCm =
                  minDistanceCm === null
                    ? reading.distanceCm
                    : Math.min(minDistanceCm, reading.distanceCm);
                maxDistanceCm =
                  maxDistanceCm === null
                    ? reading.distanceCm
                    : Math.max(maxDistanceCm, reading.distanceCm);
              }

              return {
                totalReadings: nextTotal,
                avgVoltageV,
                avgCurrentMa,
                avgPowerMw,
                peakPowerMw,
                minDistanceCm,
                maxDistanceCm,
              };
            });
          }
        } else {
          setConnectionStatus('CONNECTING');
        }
      },
      (error) => {
        console.error('[useNode02Data] Firebase RTDB error:', error);
        setConnectionStatus('ERROR');
        setFirebaseError(error.message);
      }
    );

    return () => {
      off(nodeRef);
      unsubscribe();
    };
  }, [nodePath, subscriptionKey]);

  return {
    currentReading,
    history,
    stats,
    connectionStatus,
    firebaseError,
    lastUpdated,
    isPaused,
    togglePause,
    clearHistory,
    reconnect,
  };
}
