import React, { useState } from 'react';
import { useSensorData } from '@/lib/hooks';
import { ESP32_HARDWARE_CONFIG, DEFAULT_GATEWAYS } from '@/lib/constants/sensor.constants';
import { MainTabType, SubTabType } from '@/lib/types/navigation';
import { GatewayConfig } from '@/lib/types/gateway';
import { DashboardLayout } from '@/components/templates';
import { DashboardView } from '@/components/views/DashboardView';
import { DevicesView } from '@/components/views/DevicesView';
import { DataView } from '@/components/views/DataView';

export const DashboardPage: React.FC = () => {
  // Gateways state for multi-gateway dashboard support
  const [gateways, setGateways] = useState<GatewayConfig[]>(DEFAULT_GATEWAYS);
  const [selectedGateway, setSelectedGateway] = useState<GatewayConfig>(DEFAULT_GATEWAYS[0]);

  // Hook receives active gateway's Firebase RTDB path
  const {
    currentReading,
    history,
    connectionStatus,
    lastUpdated,
    telemetryLogs,
    stats,
    isPaused,
    togglePause,
    clearLogs,
    clearHistory,
    reconnect,
  } = useSensorData(selectedGateway.firebasePath);

  const [currentTab, setCurrentTab] = useState<MainTabType>('dashboard');
  const [currentSubTab, setCurrentSubTab] = useState<SubTabType | undefined>(undefined);
  const [showAddModal, setShowAddModal] = useState(false);

  // New gateway form state
  const [newGwName, setNewGwName] = useState('');
  const [newGwNodeId, setNewGwNodeId] = useState('');
  const [newGwPath, setNewGwPath] = useState('');
  const [newGwLocation, setNewGwLocation] = useState('');

  const handleSelectTab = (main: MainTabType, sub?: SubTabType) => {
    setCurrentTab(main);
    if (sub) {
      setCurrentSubTab(sub);
    } else {
      if (main === 'devices') setCurrentSubTab('gateway');
      else if (main === 'data') setCurrentSubTab('table');
      else setCurrentSubTab(undefined);
    }
  };

  const handleSelectGateway = (gw: GatewayConfig) => {
    setSelectedGateway(gw);
  };

  const handleOpenAddGatewayModal = () => {
    const nextIdx = gateways.length + 1;
    setNewGwName(`ESP32 Gateway 0${nextIdx}`);
    setNewGwNodeId(`Node_0${nextIdx}`);
    setNewGwPath(`live_status/Node_0${nextIdx}`);
    setNewGwLocation(`Station Zone 0${nextIdx}`);
    setShowAddModal(true);
  };

  const handleSaveNewGateway = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGwName || !newGwNodeId) return;

    const cleanPath = newGwPath.replace(/^\/+/, '');
    const newGateway: GatewayConfig = {
      id: `gw-${Date.now().toString(36)}`,
      name: newGwName,
      shortName: `Gateway 0${gateways.length + 1}`,
      nodeId: newGwNodeId,
      firebasePath: cleanPath || `live_status/${newGwNodeId}`,
      status: 'online',
      location: newGwLocation || 'Lab Outpost',
      model: 'ESP32-WROOM-32D',
      firmware: 'CEDT-ESP32-v1.2.0',
      macAddress: '24:6F:28:B0:' + Math.floor(Math.random() * 89 + 10) + ':C2',
      sensorsCount: 4,
      description: `Telemetry gateway for ${newGwLocation || newGwName}`,
    };

    setGateways((prev) => [...prev, newGateway]);
    setSelectedGateway(newGateway);
    setShowAddModal(false);
  };

  return (
    <DashboardLayout
      currentTab={currentTab}
      currentSubTab={currentSubTab}
      onSelectTab={handleSelectTab}
      connectionStatus={connectionStatus}
      lastUpdated={lastUpdated}
      isPaused={isPaused}
      onTogglePause={togglePause}
      onReconnect={reconnect}
      gateways={gateways}
      selectedGateway={selectedGateway}
      onSelectGateway={handleSelectGateway}
      onAddNewGateway={handleOpenAddGatewayModal}
    >
      {/* 1. Dashboard Main View (With Gateway Select Menu & Stream Controls) */}
      {currentTab === 'dashboard' && (
        <DashboardView
          currentReading={currentReading}
          history={history}
          stats={stats}
          lastUpdated={lastUpdated}
          connectionStatus={connectionStatus}
          isPaused={isPaused}
          onTogglePause={togglePause}
          onReconnect={reconnect}
          gateways={gateways}
          selectedGateway={selectedGateway}
          onSelectGateway={handleSelectGateway}
          onAddNewGateway={handleOpenAddGatewayModal}
          onNavigateToTab={(tab) => handleSelectTab(tab)}
        />
      )}

      {/* 2. Devices View (Gateway & Sensor Node only, node-group removed) */}
      {currentTab === 'devices' && (
        <DevicesView
          subTab={currentSubTab}
          config={ESP32_HARDWARE_CONFIG}
          currentReading={currentReading}
          onSelectSubTab={(sub) => setCurrentSubTab(sub)}
          selectedGateway={selectedGateway}
        />
      )}

      {/* 3. Data View (Table, Graph, Live Stream) */}
      {currentTab === 'data' && (
        <DataView
          subTab={currentSubTab}
          history={history}
          logs={telemetryLogs}
          onClearLogs={clearLogs}
          onClearHistory={clearHistory}
          onSelectSubTab={(sub) => setCurrentSubTab(sub)}
        />
      )}

      {/* Add New Gateway Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <h3 className="text-base font-bold text-slate-800">Add New Gateway / Node</h3>
            <p className="text-xs text-slate-500 mt-1">
              Configure and connect a new ESP32 gateway node dashboard to listen to Firebase RTDB telemetry.
            </p>

            <form onSubmit={handleSaveNewGateway} className="my-4 space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Gateway Name</label>
                <input
                  type="text"
                  value={newGwName}
                  onChange={(e) => setNewGwName(e.target.value)}
                  placeholder="e.g. ESP32 Gateway 02"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-sans"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Node Identifier (Node ID)</label>
                <input
                  type="text"
                  value={newGwNodeId}
                  onChange={(e) => {
                    setNewGwNodeId(e.target.value);
                    setNewGwPath(`live_status/${e.target.value}`);
                  }}
                  placeholder="e.g. Node_02"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Firebase RTDB Path</label>
                <input
                  type="text"
                  value={newGwPath}
                  onChange={(e) => setNewGwPath(e.target.value)}
                  placeholder="e.g. live_status/Node_02"
                  required
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-blue-500 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Location / Zone</label>
                <input
                  type="text"
                  value={newGwLocation}
                  onChange={(e) => setNewGwLocation(e.target.value)}
                  placeholder="e.g. Greenhouse Zone A"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#1890ff] hover:bg-[#096dd9] text-white text-xs font-semibold shadow-xs"
                >
                  Add &amp; Switch Gateway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
