import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Download, BarChart2, LineChart as LineChartIcon } from 'lucide-react';
import { Node02Reading } from '@/lib/types/telemetry';

export interface Node02ChartProps {
  title: string;
  data: Node02Reading[];
  metricType: 'power' | 'distance';
}

export const Node02Chart: React.FC<Node02ChartProps> = ({ title, data, metricType }) => {
  const [chartMode, setChartMode] = useState<'area' | 'line'>('area');

  const chartData = data.map((d) => ({
    timestamp: d.timestamp,
    voltage: d.ina219.bus_voltage_v,
    current: d.ina219.current_ma,
    power: d.ina219.power_mw,
    distance: d.isDistanceValid ? d.distanceCm : null,
  }));

  const handleExportCSV = () => {
    if (data.length === 0) return;
    const headers = [
      'Timestamp',
      'BusVoltage_V',
      'Current_mA',
      'Power_mW',
      'Distance_cm',
      'TurretState',
      'LaserOn',
      'SafetyStatus',
    ];
    const rows = data.map((d) => [
      d.timestamp,
      d.ina219.bus_voltage_v,
      d.ina219.current_ma,
      d.ina219.power_mw,
      d.distanceCm,
      d.turret.state,
      d.turret.laser_on,
      d.decision.safety_status,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `node02_${metricType}_telemetry.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-100 gap-2">
        <span className="text-xs sm:text-sm font-bold text-slate-800">{title}</span>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <div className="hidden sm:flex items-center gap-3 mr-2 font-mono text-[11px]">
            {metricType === 'power' ? (
              <>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-violet-500 inline-block" />
                  Power (mW)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-xs bg-sky-500 inline-block" />
                  Current (mA)
                </span>
              </>
            ) : (
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-teal-500 inline-block" />
                VL53L0X (cm)
              </span>
            )}
          </div>

          <button
            onClick={() => setChartMode(chartMode === 'area' ? 'line' : 'area')}
            className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
            title={chartMode === 'area' ? 'Switch to Line Chart' : 'Switch to Area Chart'}
          >
            {chartMode === 'area' ? (
              <LineChartIcon className="w-3.5 h-3.5" />
            ) : (
              <BarChart2 className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            onClick={handleExportCSV}
            className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="h-52 w-full mt-3">
        {chartData.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">
            Waiting for Node_02 telemetry packets...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'area' ? (
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="powerGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="currentGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="distGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="timestamp" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '11px',
                  }}
                />
                {metricType === 'power' ? (
                  <>
                    <Area
                      type="monotone"
                      dataKey="power"
                      name="Power (mW)"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="url(#powerGrad)"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="current"
                      name="Current (mA)"
                      stroke="#0ea5e9"
                      strokeWidth={2}
                      fill="url(#currentGrad)"
                      isAnimationActive={false}
                    />
                  </>
                ) : (
                  <Area
                    type="monotone"
                    dataKey="distance"
                    name="Distance (cm)"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    fill="url(#distGrad)"
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                )}
              </AreaChart>
            ) : (
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="timestamp" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    fontSize: '11px',
                  }}
                />
                {metricType === 'power' ? (
                  <>
                    <Line
                      type="monotone"
                      dataKey="power"
                      name="Power (mW)"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="current"
                      name="Current (mA)"
                      stroke="#0ea5e9"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </>
                ) : (
                  <Line
                    type="monotone"
                    dataKey="distance"
                    name="Distance (cm)"
                    stroke="#14b8a6"
                    strokeWidth={2}
                    dot={false}
                    connectNulls={false}
                    isAnimationActive={false}
                  />
                )}
              </LineChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
