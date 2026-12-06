import React, { useState } from 'react';
import { SubTabType } from '@/lib/types/navigation';
import { SensorReading, TelemetryLogEntry } from '@/lib/types/types';
import { Node02Reading } from '@/lib/types/telemetry';
import {
  TableProperties,
  LineChart as LineChartIcon,
  Terminal,
  Download,
  Trash2,
  Search,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export interface DataViewProps {
  subTab?: SubTabType;
  history: SensorReading[];
  node02History?: Node02Reading[];
  logs: TelemetryLogEntry[];
  onClearLogs: () => void;
  onSelectSubTab: (sub: SubTabType) => void;
  onClearHistory: () => void;
}

export const DataView: React.FC<DataViewProps> = ({
  subTab = 'table',
  history,
  node02History = [],
  logs,
  onClearLogs,
  onSelectSubTab,
  onClearHistory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const filteredHistory = history.filter((item) =>
    item.timestamp.includes(searchTerm) || item.pir.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredHistory.length / pageSize));
  const paginatedData = [...filteredHistory].reverse().slice((page - 1) * pageSize, page * pageSize);

  const handleExportCSV = () => {
    if (history.length === 0) return;
    const headers = ['Timestamp', 'PIR_State', 'LDR_Raw', 'Light_Percent', 'Temperature_C', 'Humidity_Percent'];
    const rows = history.map((h) => [
      h.timestamp,
      h.pir,
      h.ldrRaw,
      h.lightPercent,
      h.temperature,
      h.humidity,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `esp32_sensor_data_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportNode02CSV = () => {
    if (node02History.length === 0) return;
    const headers = [
      'Timestamp',
      'BusVoltage_V',
      'Current_mA',
      'Power_mW',
      'Distance_cm',
      'TurretState',
      'Pan_deg',
      'Tilt_deg',
      'LaserOn',
      'SafetyStatus',
    ];
    const rows = node02History.map((h) => [
      h.timestamp,
      h.ina219.bus_voltage_v,
      h.ina219.current_ma,
      h.ina219.power_mw,
      h.distanceCm,
      h.turret.state,
      h.turret.pan_deg,
      h.turret.tilt_deg,
      h.turret.laser_on,
      h.decision.safety_status,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `node02_telemetry_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const node02ChartData = node02History.map((d) => ({
    timestamp: d.timestamp,
    voltage: d.ina219.bus_voltage_v,
    current: d.ina219.current_ma,
    power: d.ina219.power_mw,
    distance: d.isDistanceValid ? d.distanceCm : null,
  }));

  const handleClearTable = () => {
    if (history.length === 0) return;
    if (window.confirm('Are you sure you want to clear all sensor history data?')) {
      onClearHistory();
      setSearchTerm('');
      setPage(1);
    }
  };

  return (
    <div className="space-y-4">
      {/* Subtab Bar */}
      <div className="bg-white rounded-lg border border-slate-200 p-1 flex items-center gap-1 shadow-xs max-w-md">
        <button
          onClick={() => onSelectSubTab('table')}
          className={`flex-1 py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'table'
              ? 'bg-[#1890ff] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <TableProperties className="w-3.5 h-3.5" />
          Table
        </button>
        <button
          onClick={() => onSelectSubTab('graph')}
          className={`flex-1 py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'graph'
              ? 'bg-[#1890ff] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <LineChartIcon className="w-3.5 h-3.5" />
          Graph
        </button>
        <button
          onClick={() => onSelectSubTab('stream')}
          className={`flex-1 py-1.5 px-3 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
            subTab === 'stream'
              ? 'bg-[#1890ff] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          Live Stream
        </button>
      </div>

      {/* Subtab 1: Table */}
      {subTab === 'table' && (
        <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-800">Telemetry Data Table</h3>
              <p className="text-xs text-slate-400">Total {history.length} logged records</p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-60">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter timestamp / PIR..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 outline-none focus:border-blue-500"
                />
              </div>

              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1890ff] hover:bg-[#096dd9] text-white text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
              <button
                onClick={handleClearTable}
                disabled={history.length === 0}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-white text-xs font-semibold transition-all ${
                  history.length === 0
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-rose-600 hover:bg-rose-700 active:scale-95'
                }`}
                title={history.length === 0 ? 'No records to clear' : 'Clear all sensor history records'}
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Table
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3">Air Temp</th>
                  <th className="py-2.5 px-3">Humidity</th>
                  <th className="py-2.5 px-3">Light (LDR)</th>
                  <th className="py-2.5 px-3">Raw ADC</th>
                  <th className="py-2.5 px-3">PIR Motion</th>
                  <th className="py-2.5 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 font-sans italic">
                      No telemetry records available yet.
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3 text-slate-800 font-semibold">{item.timestamp}</td>
                      <td className="py-2.5 px-3 text-sky-600">{item.temperature.toFixed(1)} °C</td>
                      <td className="py-2.5 px-3 text-indigo-600">{item.humidity.toFixed(1)} %</td>
                      <td className="py-2.5 px-3 text-amber-600">{item.lightPercent.toFixed(1)} %</td>
                      <td className="py-2.5 px-3 text-slate-500">{item.ldrRaw}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.pir === 'DETECTED'
                              ? 'bg-rose-100 text-rose-700 border border-rose-300'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {item.pir}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <span className="text-emerald-600 text-[11px] font-medium font-sans">Synced</span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {page} of {totalPages}
            </span>
            <div className="flex gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Graph */}
      {subTab === 'graph' && (
        <div className="space-y-5">
          {/* Graph 1: Node_01 Environment Telemetry */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Environment Sensor Node (Node_01) — Telemetry Analytics
                </h3>
                <p className="text-xs text-slate-400">
                  Temperature (°C), Humidity (%) and Light Intensity (%)
                </p>
              </div>
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export Node_01 CSV
              </button>
            </div>

            <div className="w-full h-80 mt-4">
              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
                  <TrendingUp className="w-10 h-10 mb-2 text-slate-300 stroke-1" />
                  Waiting for incoming Node_01 sensor history...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={history} margin={{ top: 16, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fullTempGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="fullHumGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="fullLightGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 100]} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '0.5rem',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="temperature"
                      name="Temperature (°C)"
                      stroke="#0284c7"
                      strokeWidth={2}
                      fill="url(#fullTempGrad)"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="humidity"
                      name="Humidity (%)"
                      stroke="#4f46e5"
                      strokeWidth={2}
                      fill="url(#fullHumGrad)"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="lightPercent"
                      name="Light (%)"
                      stroke="#d97706"
                      strokeWidth={2}
                      fill="url(#fullLightGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Graph 2: Node_02 INA219 Power Telemetry */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Turret &amp; Power Node (Node_02) — INA219 Power Analytics
                </h3>
                <p className="text-xs text-slate-400">
                  Bus Voltage (V), Load Current (mA) and Power Draw (mW)
                </p>
              </div>
              <button
                onClick={handleExportNode02CSV}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Export Node_02 CSV
              </button>
            </div>

            <div className="w-full h-80 mt-4">
              {node02ChartData.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
                  <TrendingUp className="w-10 h-10 mb-2 text-slate-300 stroke-1" />
                  Waiting for incoming Node_02 INA219 history...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={node02ChartData} margin={{ top: 16, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fullPowerGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="fullCurrentGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="fullVoltGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '0.5rem',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="power"
                      name="Power (mW)"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="url(#fullPowerGrad)"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="current"
                      name="Current (mA)"
                      stroke="#0ea5e9"
                      strokeWidth={2}
                      fill="url(#fullCurrentGrad)"
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="voltage"
                      name="Bus Voltage (V)"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="url(#fullVoltGrad)"
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Graph 3: Node_02 VL53L0X ToF Distance */}
          <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Turret &amp; Power Node (Node_02) — VL53L0X ToF Distance
                </h3>
                <p className="text-xs text-slate-400">
                  Target ranging distance in cm (Out of Range / -1 readings are omitted)
                </p>
              </div>
            </div>

            <div className="w-full h-72 mt-4">
              {node02ChartData.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-slate-400 text-xs">
                  <TrendingUp className="w-10 h-10 mb-2 text-slate-300 stroke-1" />
                  Waiting for incoming Node_02 VL53L0X distance history...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={node02ChartData} margin={{ top: 16, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fullDistGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#14b8a6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#e2e8f0',
                        borderRadius: '0.5rem',
                        fontSize: '12px',
                      }}
                    />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="distance"
                      name="VL53L0X Distance (cm)"
                      stroke="#14b8a6"
                      strokeWidth={2}
                      fill="url(#fullDistGrad)"
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Subtab 3: Live Stream (Serial Console moved here from main dashboard!) */}
      {subTab === 'stream' && (
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                ESP32 Firebase Realtime Telemetry Stream
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                {logs.length} events
              </span>
            </div>

            <button
              onClick={onClearLogs}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
              Clear Terminal
            </button>
          </div>

          <div className="mt-3 bg-[#0d1522] rounded-lg p-3 font-mono text-xs max-h-96 overflow-y-auto space-y-1 border border-slate-800">
            {logs.length === 0 ? (
              <div className="text-slate-500 italic">No incoming logs recorded yet...</div>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-slate-500 text-[11px] shrink-0">[{log.timestamp}]</span>
                  <span
                    className={
                      log.type === 'error'
                        ? 'text-rose-400 font-semibold'
                        : log.type === 'info'
                        ? 'text-cyan-400'
                        : 'text-emerald-400'
                    }
                  >
                    {log.rawText}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
