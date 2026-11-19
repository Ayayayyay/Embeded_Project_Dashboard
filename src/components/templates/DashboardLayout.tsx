import React, { useState } from 'react';
import { Sidebar } from '../layout/Sidebar';
import { MainTabType, SubTabType } from '@/lib/types/navigation';
import { ConnectionStatus } from '@/lib/types/types';
import { GatewayConfig } from '@/lib/types/gateway';

export interface DashboardLayoutProps {
  currentTab: MainTabType;
  currentSubTab?: SubTabType;
  onSelectTab: (main: MainTabType, sub?: SubTabType) => void;
  connectionStatus: ConnectionStatus;
  lastUpdated: string | null;
  isPaused: boolean;
  onTogglePause: () => void;
  onReconnect: () => void;
  gateways?: GatewayConfig[];
  selectedGateway?: GatewayConfig;
  onSelectGateway?: (gw: GatewayConfig) => void;
  onAddNewGateway?: () => void;
  onDeleteGateway?: (gw: GatewayConfig) => void;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  currentTab,
  currentSubTab,
  onSelectTab,
  gateways = [],
  selectedGateway,
  onSelectGateway,
  onAddNewGateway,
  onDeleteGateway,
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#f1f4f9] text-slate-800 flex flex-col font-sans">
      {/* 1. Left Sidebar (Fixed on left side) */}
      <Sidebar
        currentTab={currentTab}
        currentSubTab={currentSubTab}
        onSelectTab={onSelectTab}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        gateways={gateways}
        selectedGateway={selectedGateway}
        onSelectGateway={onSelectGateway}
        onAddNewGateway={onAddNewGateway}
        onDeleteGateway={onDeleteGateway}
      />

      {/* 2. Main Content Wrapper (No top bar) */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
          collapsed ? 'ml-16' : 'ml-60'
        }`}
      >
        {/* Dynamic Body View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1700px] w-full mx-auto">
          {children}
        </main>

        {/* Minimal Footer */}
        <footer className="h-10 bg-white border-t border-slate-200 px-6 flex items-center justify-between text-[11px] text-slate-400">
          <span>SenseCAP ESP32 IoT Hub &bull; CEDT Embedded Systems Project</span>
          <span className="font-mono">
            {selectedGateway?.name || 'ESP32 Gateway'} &bull; GPIO 27 (PIR) &bull; GPIO 32 (LDR) &bull; GPIO 18 (DHT11)
          </span>
        </footer>
      </div>
    </div>
  );
};
