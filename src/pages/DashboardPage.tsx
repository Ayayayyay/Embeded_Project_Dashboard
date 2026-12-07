import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSensorData, useNode02Data } from '@/lib/hooks';
import {
  ESP32_HARDWARE_CONFIG,
  FIREBASE_NODE_PATH,
  FIREBASE_NODE02_PATH,
} from '@/lib/constants/sensor.constants';
import { MainTabType, SubTabType } from '@/lib/types/navigation';
import { DashboardLayout } from '@/components/templates';
import { DashboardView } from '@/components/views/DashboardView';
import { DevicesView } from '@/components/views/DevicesView';
import { DataView } from '@/components/views/DataView';
import { MLdetectView } from '@/components/views/MLdetectView';

export interface DashboardPageProps {
  initialTab?: MainTabType;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ initialTab }) => {
  const location = useLocation();
  const navigate = useNavigate();

  // Live telemetry from both Firebase RTDB nodes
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
  } = useSensorData(FIREBASE_NODE_PATH);

  const node02 = useNode02Data(FIREBASE_NODE02_PATH);

  const [currentTab, setCurrentTab] = useState<MainTabType>(() => {
    if (initialTab) return initialTab;
    if (location.pathname === '/mldetect') return 'mldetect';
    return 'dashboard';
  });
  const [currentSubTab, setCurrentSubTab] = useState<SubTabType | undefined>(undefined);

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

  const handleTogglePauseAll = () => {
    togglePause();
    node02.togglePause();
  };

  const handleReconnectAll = () => {
    reconnect();
    node02.reconnect();
  };

  const onlineNodesCount =
    (connectionStatus === 'CONNECTED' ? 1 : 0) +
    (node02.connectionStatus === 'CONNECTED' ? 1 : 0);

  return (
    <DashboardLayout
      currentTab={currentTab}
      currentSubTab={currentSubTab}
      onSelectTab={handleSelectTab}
      onlineNodesCount={onlineNodesCount}
      totalNodesCount={2}
    >
      {/* 1. Unified Dashboard View (Node_01 + Node_02) */}
      {currentTab === 'dashboard' && (
        <DashboardView
          currentReading={currentReading}
          history={history}
          stats={stats}
          lastUpdated={lastUpdated}
          connectionStatus={connectionStatus}
          node02Reading={node02.currentReading}
          node02History={node02.history}
          node02Stats={node02.stats}
          node02LastUpdated={node02.lastUpdated}
          node02Status={node02.connectionStatus}
          isPaused={isPaused}
          onTogglePause={handleTogglePauseAll}
          onReconnect={handleReconnectAll}
          onNavigateToTab={(tab) => handleSelectTab(tab)}
        />
      )}

      {/* 2. ML Detect View (Bird Detection Camera & Edge-AI + Node_02 Operational Telemetry) */}
      {currentTab === 'mldetect' && (
        <MLdetectView
          node02Reading={node02.currentReading}
          node02Status={node02.connectionStatus}
          node02LastUpdated={node02.lastUpdated}
        />
      )}

      {/* 3. Devices View (Both Node_01 & Node_02 Gateways and Sensors) */}
      {currentTab === 'devices' && (
        <DevicesView
          subTab={currentSubTab}
          config={ESP32_HARDWARE_CONFIG}
          currentReading={currentReading}
          node01Status={connectionStatus}
          node02Reading={node02.currentReading}
          node02Status={node02.connectionStatus}
          onSelectSubTab={(sub) => setCurrentSubTab(sub)}
        />
      )}

      {/* 4. Data View (Table, Graph, Live Stream) */}
      {currentTab === 'data' && (
        <DataView
          subTab={currentSubTab}
          history={history}
          node02History={node02.history}
          logs={telemetryLogs}
          onClearLogs={clearLogs}
          onClearHistory={clearHistory}
          onSelectSubTab={(sub) => setCurrentSubTab(sub)}
        />
      )}
    </DashboardLayout>
  );
};
