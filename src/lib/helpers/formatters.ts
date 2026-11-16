import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLightStatus(percent: number): { label: string; color: string } {
  if (percent < 25) {
    return { label: 'Dim / Dark', color: 'text-indigo-400 bg-indigo-950/60 border-indigo-800/60' };
  } else if (percent < 65) {
    return { label: 'Ambient / Normal', color: 'text-amber-400 bg-amber-950/60 border-amber-800/60' };
  } else {
    return { label: 'Bright / Direct', color: 'text-yellow-300 bg-yellow-950/60 border-yellow-700/60' };
  }
}

export function formatTempStatus(temp: number): { label: string; color: string } {
  if (temp < 22) {
    return { label: 'Cool', color: 'text-sky-400 bg-sky-950/60 border-sky-800/60' };
  } else if (temp <= 30) {
    return { label: 'Comfortable', color: 'text-emerald-400 bg-emerald-950/60 border-emerald-800/60' };
  } else {
    return { label: 'Warm / High', color: 'text-rose-400 bg-rose-950/60 border-rose-800/60' };
  }
}

export function formatHumidityStatus(humidity: number): { label: string; color: string } {
  if (humidity < 40) {
    return { label: 'Dry', color: 'text-amber-400 bg-amber-950/60 border-amber-800/60' };
  } else if (humidity <= 70) {
    return { label: 'Optimal', color: 'text-cyan-400 bg-cyan-950/60 border-cyan-800/60' };
  } else {
    return { label: 'High Moisture', color: 'text-blue-400 bg-blue-950/60 border-blue-800/60' };
  }
}

export function formatUptime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins < 60) {
    return `${mins}m ${secs.toString().padStart(2, '0')}s`;
  }
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours}h ${remMins.toString().padStart(2, '0')}m`;
}
