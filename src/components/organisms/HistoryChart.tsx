import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card, Button } from '../atoms';
import { SensorReading } from '@/lib/types/types';
import { TrendingUp } from 'lucide-react';

export interface HistoryChartProps {
  data: SensorReading[];
}

type MetricKey = 'all' | 'temperature' | 'humidity' | 'lightPercent';

export const HistoryChart: React.FC<HistoryChartProps> = ({ data }) => {
  const [selectedMetric, setSelectedMetric] = useState<MetricKey>('all');

  return (
    <Card className="p-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold tracking-wide text-white">
            Live Sensor Telemetry Trend
          </h2>
          <span className="text-xs font-mono text-slate-500">
            ({data.length} data points &bull; 2s interval)
          </span>
        </div>

        {/* Metric Selector Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
          <Button
            variant={selectedMetric === 'all' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setSelectedMetric('all')}
          >
            All
          </Button>
          <Button
            variant={selectedMetric === 'temperature' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setSelectedMetric('temperature')}
          >
            Temp (°C)
          </Button>
          <Button
            variant={selectedMetric === 'humidity' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setSelectedMetric('humidity')}
          >
            Humidity (%)
          </Button>
          <Button
            variant={selectedMetric === 'lightPercent' ? 'secondary' : 'ghost'}
            size="sm"
            onClick={() => setSelectedMetric('lightPercent')}
          >
            Light (%)
          </Button>
        </div>
      </div>

      <div className="w-full h-72">
        {data.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-slate-500">
            Waiting for incoming sensor telemetry...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="humGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="lightGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis
                dataKey="timestamp"
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
              />
              <YAxis
                stroke="#64748b"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: '#334155' }}
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '0.75rem',
                  fontSize: '12px',
                  color: '#f8fafc',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)',
                }}
              />

              {(selectedMetric === 'all' || selectedMetric === 'temperature') && (
                <Area
                  type="monotone"
                  dataKey="temperature"
                  name="Temperature (°C)"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#tempGradient)"
                />
              )}

              {(selectedMetric === 'all' || selectedMetric === 'humidity') && (
                <Area
                  type="monotone"
                  dataKey="humidity"
                  name="Humidity (%)"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#humGradient)"
                />
              )}

              {(selectedMetric === 'all' || selectedMetric === 'lightPercent') && (
                <Area
                  type="monotone"
                  dataKey="lightPercent"
                  name="Light (%)"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#lightGradient)"
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};
