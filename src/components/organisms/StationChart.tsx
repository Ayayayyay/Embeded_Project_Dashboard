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
import {
  Settings,
  X,
  Download,
  TrendingUp,
  BarChart2,
  LineChart as LineChartIcon,
} from 'lucide-react';
import { SensorReading } from '@/lib/types/types';

export interface StationChartProps {
  title: string;
  data: SensorReading[];
  metricType: 'temp-hum' | 'light' | 'pir';
  onClose?: () => void;
}

export const StationChart: React.FC<StationChartProps> = ({
  title,
  data,
  metricType,
  onClose,
}) => {
  const [chartMode, setChartMode] = useState<'area' | 'line'>('area');
  const [showSettings, setShowSettings] = useState(false);
  const [dataPointsLimit, setDataPointsLimit] = useState(30);

  const displayData = data.slice(-dataPointsLimit);

  const handleExportCSV = () => {
    if (displayData.length === 0) return;
    const headers = ['Timestamp', 'Temperature_C', 'Humidity_pct', 'Light_pct', 'PIR_State'];
    const rows = displayData.map((d) => [
      d.timestamp,
      d.temperature,
      d.humidity,
      d.lightPercent,
      d.pir,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${metricType}_telemetry.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
      {/* SenseCAP Chart Header (Box 7) */}
      <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-100 gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm font-bold text-slate-800">
            {title}
          </span>
          <span className="text-slate-400 text-xs">✎</span>
        </div>

        {/* Header Tools */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          {/* Legend marker */}
          <div className="hidden sm:flex items-center gap-3 mr-2 font-mono text-[11px]">
            {metricType === 'temp-hum' && (
              <>
                <span className="flex items-center gap-1 text-sky-600">
                  <span className="w-2 h-2 rounded-full border border-sky-600 bg-white" />
                  Temp (°C)
                </span>
                <span className="flex items-center gap-1 text-indigo-600">
                  <span className="w-2 h-2 rounded-full border border-indigo-600 bg-white" />
                  Humidity (%)
                </span>
              </>
            )}
            {metricType === 'light' && (
              <span className="flex items-center gap-1 text-amber-600">
                <span className="w-2 h-2 rounded-full border border-amber-600 bg-white" />
                Light (%)
              </span>
            )}
            {metricType === 'pir' && (
              <span className="flex items-center gap-1 text-emerald-600">
                <span className="w-2 h-2 rounded-full border border-emerald-600 bg-white" />
                Motion (1/0)
              </span>
            )}
          </div>

          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-1 px-2 py-0.5 rounded hover:bg-slate-100 text-slate-600 text-xs transition-colors"
            title="Chart Settings"
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Chart Settings</span>
          </button>

          <button
            onClick={() => setChartMode(chartMode === 'area' ? 'line' : 'area')}
            className="p-1 rounded hover:bg-slate-100 text-slate-500"
            title={`Switch to ${chartMode === 'area' ? 'Line' : 'Area'} chart`}
          >
            {chartMode === 'area' ? (
              <LineChartIcon className="w-3.5 h-3.5" />
            ) : (
              <BarChart2 className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            onClick={handleExportCSV}
            className="p-1 rounded hover:bg-slate-100 text-slate-500"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              title="Close card"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Settings Bar */}
      {showSettings && (
        <div className="py-2 px-3 my-2 bg-slate-50 rounded border border-slate-200 text-xs flex items-center justify-between">
          <span className="text-slate-600 font-medium">Points to display:</span>
          <div className="flex gap-2">
            {[15, 30, 50, 100].map((num) => (
              <button
                key={num}
                onClick={() => setDataPointsLimit(num)}
                className={`px-2 py-0.5 rounded text-xs ${
                  dataPointsLimit === num
                    ? 'bg-blue-600 text-white font-medium'
                    : 'bg-white border text-slate-600 hover:bg-slate-100'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chart Canvas */}
      <div className="w-full h-52 sm:h-60 mt-3">
        {displayData.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
            <TrendingUp className="w-8 h-8 mb-2 text-slate-300 stroke-1" />
            Waiting for live telemetry packets...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'area' ? (
              <AreaChart data={displayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="humGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="lightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="timestamp"
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '0.5rem',
                    fontSize: '11px',
                    color: '#1e293b',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />

                {metricType === 'temp-hum' && (
                  <>
                    <Area
                      type="monotone"
                      dataKey="temperature"
                      name="Temperature (°C)"
                      stroke="#0284c7"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#tempGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="humidity"
                      name="Humidity (%)"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#humGrad)"
                    />
                  </>
                )}

                {metricType === 'light' && (
                  <Area
                    type="monotone"
                    dataKey="lightPercent"
                    name="Light (%)"
                    stroke="#d97706"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#lightGrad)"
                  />
                )}
              </AreaChart>
            ) : (
              <LineChart data={displayData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="timestamp"
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={10}
                  tickLine={false}
                  axisLine={{ stroke: '#e2e8f0' }}
                  domain={[0, 100]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '0.5rem',
                    fontSize: '11px',
                    color: '#1e293b',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />

                {metricType === 'temp-hum' && (
                  <>
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      name="Temperature (°C)"
                      stroke="#0284c7"
                      strokeWidth={2}
                      dot={{ r: 2 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="humidity"
                      name="Humidity (%)"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      dot={{ r: 2 }}
                    />
                  </>
                )}

                {metricType === 'light' && (
                  <Line
                    type="monotone"
                    dataKey="lightPercent"
                    name="Light (%)"
                    stroke="#d97706"
                    strokeWidth={2}
                    dot={{ r: 2 }}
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
