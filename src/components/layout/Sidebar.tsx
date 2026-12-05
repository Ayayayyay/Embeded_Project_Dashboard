import React, { useState } from 'react';
import {
  LayoutDashboard,
  Cpu,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Menu,
  Radio,
  TableProperties,
  LineChart,
  Terminal,
  SlidersHorizontal,
  Camera,
} from 'lucide-react';
import { MainTabType, SubTabType } from '@/lib/types/navigation';
import { GatewayConfig } from '@/lib/types/gateway';
import { GatewaySelector } from '../molecules/GatewaySelector';

export interface SidebarProps {
  currentTab: MainTabType;
  currentSubTab?: SubTabType;
  onSelectTab: (main: MainTabType, sub?: SubTabType) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  gateways?: GatewayConfig[];
  selectedGateway?: GatewayConfig;
  onSelectGateway?: (gw: GatewayConfig) => void;
  onAddNewGateway?: () => void;
  onDeleteGateway?: (gw: GatewayConfig) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  currentSubTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  gateways = [],
  selectedGateway,
  onSelectGateway,
  onAddNewGateway,
  onDeleteGateway,
}) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    devices: true,
    data: true,
  });

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleMainClick = (tab: MainTabType, defaultSub?: SubTabType) => {
    if (tab === 'dashboard' || tab === 'mldetect') {
      onSelectTab(tab);
    } else {
      toggleSection(tab);
      onSelectTab(tab, defaultSub);
    }
  };

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 z-40 bg-[#0d1a2d] text-slate-300 flex flex-col transition-all duration-300 border-r border-[#1a2b42] select-none ${
        collapsed ? 'w-16' : 'w-60'
      }`}
    >
      {/* Brand Header */}
      <div className="h-14 flex items-center justify-between px-4 border-b border-[#1b2b43] bg-[#091322]">
        <div
          className="flex items-center gap-2.5 cursor-pointer overflow-hidden"
          onClick={() => onSelectTab('dashboard')}
          title="ESP32 IoT Hub"
        >
          {/* Logo Hexagon Icon */}
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shrink-0 shadow-md shadow-cyan-900/30">
            <Radio className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-white text-base tracking-wider font-mono leading-none">
                Bird_Shooter
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Menu className="w-4 h-4" />
        </button>
      </div>

      {/* Gateway Switcher (Under Brand) */}
      {!collapsed && selectedGateway && onSelectGateway && (
        <div className="p-2.5 border-b border-[#1b2b43] bg-[#0b1626]/80">
          <div className="text-[10px] uppercase font-bold text-slate-400 px-1 mb-1 tracking-wider">
            Active Gateway
          </div>
          <GatewaySelector
            gateways={gateways}
            selectedGateway={selectedGateway}
            onSelectGateway={onSelectGateway}
            onAddNewGateway={onAddNewGateway}
            onDeleteGateway={onDeleteGateway}
            variant="sidebar"
          />
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 py-4 overflow-y-auto px-2 space-y-1.5">
        {/* 1. Dashboard Tab */}
        <div>
          <button
            onClick={() => handleMainClick('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'dashboard'
                ? 'bg-[#1a2d48] text-white shadow-sm border-l-4 border-cyan-400'
                : 'text-slate-300 hover:bg-[#132238] hover:text-white'
            }`}
            title="Dashboard"
          >
            <LayoutDashboard className={`w-4 h-4 shrink-0 ${currentTab === 'dashboard' ? 'text-cyan-400' : 'text-slate-400'}`} />
            {!collapsed && <span>Dashboard</span>}
          </button>
        </div>

        {/* 2. ML Detect Tab */}
        <div>
          <button
            onClick={() => handleMainClick('mldetect')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'mldetect'
                ? 'bg-[#1a2d48] text-white shadow-sm border-l-4 border-cyan-400'
                : 'text-slate-300 hover:bg-[#132238] hover:text-white'
            }`}
            title="Bird Detection AI"
          >
            <Camera className={`w-4 h-4 shrink-0 ${currentTab === 'mldetect' ? 'text-cyan-400' : 'text-slate-400'}`} />
            {!collapsed && (
              <div className="flex items-center justify-between flex-1">
                <span>ML Detect</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                  AI
                </span>
              </div>
            )}
          </button>
        </div>

        {/* 2. Devices Tab (Dropdown) */}
        <div>
          <button
            onClick={() => handleMainClick('devices', 'gateway')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'devices'
                ? 'bg-[#15253d] text-white'
                : 'text-slate-300 hover:bg-[#132238] hover:text-white'
            }`}
            title="Devices"
          >
            <div className="flex items-center gap-3">
              <Cpu className={`w-4 h-4 shrink-0 ${currentTab === 'devices' ? 'text-cyan-400' : 'text-slate-400'}`} />
              {!collapsed && <span>Devices</span>}
            </div>
            {!collapsed && (
              openSections.devices ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {!collapsed && openSections.devices && (
            <div className="mt-1 ml-5 pl-2 border-l border-[#22354f] space-y-1">
              <button
                onClick={() => onSelectTab('devices', 'gateway')}
                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
                  currentTab === 'devices' && currentSubTab === 'gateway'
                    ? 'text-cyan-400 font-semibold bg-[#1a2c47]'
                    : 'text-slate-400 hover:text-white hover:bg-[#14233a]'
                }`}
              >
                <Radio className="w-3 h-3" />
                Gateway
              </button>
              <button
                onClick={() => onSelectTab('devices', 'sensor-node')}
                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
                  currentTab === 'devices' && currentSubTab === 'sensor-node'
                    ? 'text-cyan-400 font-semibold bg-[#1a2c47]'
                    : 'text-slate-400 hover:text-white hover:bg-[#14233a]'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                Sensor Node
              </button>
            </div>
          )}
        </div>

        {/* 3. Data Tab (Dropdown) */}
        <div>
          <button
            onClick={() => handleMainClick('data', 'table')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
              currentTab === 'data'
                ? 'bg-[#15253d] text-white'
                : 'text-slate-300 hover:bg-[#132238] hover:text-white'
            }`}
            title="Data"
          >
            <div className="flex items-center gap-3">
              <BarChart3 className={`w-4 h-4 shrink-0 ${currentTab === 'data' ? 'text-cyan-400' : 'text-slate-400'}`} />
              {!collapsed && <span>Data</span>}
            </div>
            {!collapsed && (
              openSections.data ? <ChevronDown className="w-3.5 h-3.5 text-slate-400" /> : <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {!collapsed && openSections.data && (
            <div className="mt-1 ml-5 pl-2 border-l border-[#22354f] space-y-1">
              <button
                onClick={() => onSelectTab('data', 'table')}
                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
                  currentTab === 'data' && currentSubTab === 'table'
                    ? 'text-cyan-400 font-semibold bg-[#1a2c47]'
                    : 'text-slate-400 hover:text-white hover:bg-[#14233a]'
                }`}
              >
                <TableProperties className="w-3 h-3" />
                Table
              </button>
              <button
                onClick={() => onSelectTab('data', 'graph')}
                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
                  currentTab === 'data' && currentSubTab === 'graph'
                    ? 'text-cyan-400 font-semibold bg-[#1a2c47]'
                    : 'text-slate-400 hover:text-white hover:bg-[#14233a]'
                }`}
              >
                <LineChart className="w-3 h-3" />
                Graph
              </button>
              <button
                onClick={() => onSelectTab('data', 'stream')}
                className={`w-full text-left px-3 py-1.5 rounded-md text-xs font-medium transition-colors flex items-center gap-2 ${
                  currentTab === 'data' && currentSubTab === 'stream'
                    ? 'text-cyan-400 font-semibold bg-[#1a2c47]'
                    : 'text-slate-400 hover:text-white hover:bg-[#14233a]'
                }`}
              >
                <Terminal className="w-3 h-3" />
                Live Stream
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* Sidebar Footer */}
      {!collapsed && (
        <div className="p-3 border-t border-[#1b2b43] bg-[#091322] text-[11px] text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                selectedGateway?.status === 'online'
                  ? 'bg-emerald-500 animate-pulse'
                  : 'bg-amber-400'
              }`}
            />
            <span className="font-mono text-slate-300 truncate">
              {selectedGateway ? selectedGateway.nodeId : 'ESP32 Gateway'}
            </span>
          </div>
          <span className="font-mono text-slate-500 shrink-0">v1.2.0</span>
        </div>
      )}
    </aside>
  );
};
