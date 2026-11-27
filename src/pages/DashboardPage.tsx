import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSensorData } from '@/lib/hooks';
import { ESP32_HARDWARE_CONFIG, DEFAULT_GATEWAYS } from '@/lib/constants/sensor.constants';
import { MainTabType, SubTabType } from '@/lib/types/navigation';
import { GatewayConfig, GatewayTemplateType } from '@/lib/types/gateway';
import { DashboardLayout } from '@/components/templates';
import { DashboardView } from '@/components/views/DashboardView';
import { BlankDashboardView } from '@/components/views/BlankDashboardView';
import { DevicesView } from '@/components/views/DevicesView';
import { DataView } from '@/components/views/DataView';
import { MLdetectView } from '@/components/views/MLdetectView';
import { AlertTriangle, Trash2 } from 'lucide-react';

export interface DashboardPageProps {
  initialTab?: MainTabType;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ initialTab }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Gateways state for multi-gateway dashboard support
  const [gateways, setGateways] = useState<GatewayConfig[]>(DEFAULT_GATEWAYS);
  const [selectedGateway, setSelectedGateway] = useState<GatewayConfig>(DEFAULT_GATEWAYS[0]);

  // Hook receives active gateway's Firebase RTDB path
  const {
    currentReading,
    rawPayload,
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

  const [currentTab, setCurrentTab] = useState<MainTabType>(() => {
    if (initialTab) return initialTab;
    if (location.pathname === '/mldetect') return 'mldetect';
    return 'dashboard';
  });
  const [currentSubTab, setCurrentSubTab] = useState<SubTabType | undefined>(undefined);
  const [showAddModal, setShowAddModal] = useState(false);
  const [gatewayToDelete, setGatewayToDelete] = useState<GatewayConfig | null>(null);

  // New gateway form state
  const [newGwName, setNewGwName] = useState('');
  const [newGwNodeId, setNewGwNodeId] = useState('');
  const [newGwPath, setNewGwPath] = useState('');
  const [newGwTemplate, setNewGwTemplate] = useState<GatewayTemplateType>('blank');

  const handleRequestDeleteGateway = (gw: GatewayConfig) => {
    if (gateways.length <= 1) {
      alert(`Cannot delete node "${gw.name}" (${gw.nodeId}). The dashboard requires at least one active gateway node.`);
      return;
    }
    setGatewayToDelete(gw);
  };

  const handleConfirmDeleteGateway = () => {
    if (!gatewayToDelete) return;
    const remaining = gateways.filter((g) => g.id !== gatewayToDelete.id);
    setGateways(remaining);
    if (selectedGateway.id === gatewayToDelete.id) {
      setSelectedGateway(remaining[0]);
    }
    setGatewayToDelete(null);
  };

  const handleSelectTab = (main: MainTabType, sub?: SubTabType) => {
    setCurrentTab(main);
    if (main === 'mldetect') {
      navigate('/mldetect');
    } else if (main === 'dashboard') {
      navigate('/dashboard');
    }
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
    setNewGwTemplate('blank');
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
      model: 'ESP32-WROOM-32D',
      firmware: 'CEDT-ESP32-v1.2.0',
      macAddress: '24:6F:28:B0:' + Math.floor(Math.random() * 89 + 10) + ':C2',
      sensorsCount: 4,
      description: `Telemetry gateway for ${newGwName}`,
      template: newGwTemplate,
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
      onDeleteGateway={handleRequestDeleteGateway}
    >
      {/* 1. Dashboard Main View — switches template based on gateway config */}
      {currentTab === 'dashboard' && selectedGateway.template === 'blank' && (
        <BlankDashboardView
          currentReading={currentReading}
          rawPayload={rawPayload}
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
          onDeleteGateway={handleRequestDeleteGateway}
          onNavigateToTab={(tab) => handleSelectTab(tab)}
        />
      )}

      {currentTab === 'dashboard' && selectedGateway.template !== 'blank' && (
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
          onDeleteGateway={handleRequestDeleteGateway}
          onNavigateToTab={(tab) => handleSelectTab(tab)}
        />
      )}

      {/* 2. ML Detect View (Bird Detection Camera & Edge-AI) */}
      {currentTab === 'mldetect' && (
        <MLdetectView />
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


              {/* Dashboard Template Selector */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">Dashboard Template</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setNewGwTemplate('blank')}
                    className={`flex-1 flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 transition-colors ${
                      newGwTemplate === 'blank'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                      newGwTemplate === 'blank' ? 'border-blue-500' : 'border-slate-400'
                    }`}>
                      {newGwTemplate === 'blank' && <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                    </div>
                    <div>
                      <div className="font-semibold text-xs">Blank Canvas</div>
                      <div className="text-[10px] text-slate-400">Dynamic sensors, custom UI</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewGwTemplate('standard')}
                    className={`flex-1 flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 transition-colors ${
                      newGwTemplate === 'standard'
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                      newGwTemplate === 'standard' ? 'border-blue-500' : 'border-slate-400'
                    }`}>
                      {newGwTemplate === 'standard' && <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                    </div>
                    <div>
                      <div className="font-semibold text-xs">Standard</div>
                      <div className="text-[10px] text-slate-400">Preset sensor dashboard</div>
                    </div>
                  </button>
                </div>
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
      {/* Delete Gateway Node Confirmation Modal */}
      {gatewayToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center gap-3 text-rose-600 mb-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Delete Gateway Node?</h3>
                <p className="text-xs text-slate-500">Please confirm before deleting this node</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              Are you sure you want to delete the gateway node{' '}
              <strong className="text-slate-900 font-semibold">{gatewayToDelete.name}</strong>?
            </p>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5 mb-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Node ID:</span>
                <span className="font-mono font-bold text-slate-800">{gatewayToDelete.nodeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Firebase Path:</span>
                <span className="font-mono text-blue-600">/{gatewayToDelete.firebasePath}</span>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-800 leading-relaxed mb-4">
              <strong>Warning:</strong> This will remove the node from the dashboard and stop listening to its Firebase RTDB telemetry stream.
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setGatewayToDelete(null)}
                className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteGateway}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Yes, Delete Node
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
