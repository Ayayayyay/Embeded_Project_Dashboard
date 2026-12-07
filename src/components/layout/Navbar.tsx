import React, { useState } from 'react';
import {
  Bell,
  RefreshCw,
  User,
  Globe,
  Plus,
  Play,
  Pause,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { MainTabType, SubTabType } from '@/lib/types/navigation';
import { ConnectionStatus } from '@/lib/types/types';

export interface NavbarProps {
  currentTab: MainTabType;
  currentSubTab?: SubTabType;
  connectionStatus: ConnectionStatus;
  lastUpdated: string | null;
  isPaused: boolean;
  onTogglePause: () => void;
  onReconnect: () => void;
  onQuickAdd?: () => void;
  updateInterval: string;
  onUpdateIntervalChange: (val: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  currentSubTab,
  connectionStatus,
  lastUpdated,
  isPaused,
  onTogglePause,
  onReconnect,
  onQuickAdd,
  updateInterval,
  onUpdateIntervalChange,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const getPageTitle = () => {
    switch (currentTab) {
      case 'dashboard':
        return 'Dashboard';
      case 'mldetect':
        return 'Bird Detection AI (ML)';
      case 'devices':
        return currentSubTab ? `Devices / ${currentSubTab.replace('-', ' ').toUpperCase()}` : 'Devices';
      case 'data':
        return currentSubTab ? `Data / ${currentSubTab.toUpperCase()}` : 'Data';
      default:
        return 'Dashboard';
    }
  };

  const isConnected = connectionStatus === 'CONNECTED';

  return (
    <header className="h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Left: Tab Title & Add Button */}
      <div className="flex items-center gap-3">
        <h1 className="text-base sm:text-lg font-bold text-slate-800 capitalize tracking-tight flex items-center gap-2">
          {getPageTitle()}
        </h1>

        {currentTab === 'dashboard' && (
          <button
            onClick={onQuickAdd}
            className="flex items-center gap-1 bg-[#1890ff] hover:bg-[#096dd9] text-white px-2.5 py-1 rounded text-xs font-semibold shadow-xs transition-colors"
            title="Add Sensor / Node"
          >
            <Plus className="w-3.5 h-3.5" />
            Add +
          </button>
        )}

        {/* Live sync indicator pill */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-xs">
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected
                ? isPaused
                  ? 'bg-amber-400'
                  : 'bg-emerald-500 animate-pulse'
                : 'bg-rose-500'
            }`}
          />
          <span className="text-[11px] font-medium text-slate-600">
            {isConnected
              ? isPaused
                ? 'Stream Paused'
                : 'Realtime Synced'
              : 'Offline'}
          </span>
          {lastUpdated && (
            <span className="text-[10px] font-mono text-slate-400">
              ({lastUpdated})
            </span>
          )}
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3 text-xs text-slate-600">
        {/* Update Interval Selector (SenseCAP style Box 4) */}
        <div className="hidden lg:flex items-center border border-slate-300 rounded overflow-hidden bg-white text-xs">
          <span className="px-2.5 py-1 bg-slate-50 text-slate-600 border-r border-slate-300 font-medium">
            Data update interval:
          </span>
          <select
            value={updateInterval}
            onChange={(e) => onUpdateIntervalChange(e.target.value)}
            className="px-2 py-1 bg-white text-slate-700 outline-none cursor-pointer text-xs"
          >
            <option value="2000">2s (Realtime)</option>
            <option value="5000">5s</option>
            <option value="10000">10s</option>
            <option value="manual">Manual</option>
          </select>
          <button
            onClick={onReconnect}
            className="px-2 py-1 bg-slate-50 hover:bg-slate-100 border-l border-slate-300 text-slate-600 hover:text-slate-900 transition-colors"
            title="Refresh / Reconnect"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Stream Pause / Resume */}
        <button
          onClick={onTogglePause}
          className={`px-2 py-1 rounded border flex items-center gap-1 text-xs font-medium transition-colors ${
            isPaused
              ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
              : 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
          }`}
          title={isPaused ? 'Resume live updates' : 'Pause live stream'}
        >
          {isPaused ? <Play className="w-3 h-3 text-amber-600" /> : <Pause className="w-3 h-3 text-slate-600" />}
          <span className="hidden sm:inline">{isPaused ? 'Resume' : 'Pause'}</span>
        </button>

        {/* Language Selector */}
        <div className="hidden sm:flex items-center gap-1 px-2 py-1 text-slate-600 hover:text-slate-900 cursor-pointer">
          <Globe className="w-3.5 h-3.5 text-slate-500" />
          <span>English</span>
          <ChevronDown className="w-3 h-3 text-slate-400" />
        </div>

        {/* User Account */}
        <div className="relative">
          <div
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-1.5 cursor-pointer hover:text-slate-900 py-1"
          >
            <div className="w-6 h-6 rounded-full bg-slate-200 border border-slate-300 flex items-center justify-center text-slate-600">
              <User className="w-3.5 h-3.5" />
            </div>
            <span className="hidden md:inline font-medium text-slate-700">
              student.cedt@chula.ac.th
            </span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg border border-slate-200 py-1 text-xs text-slate-700 z-50">
              <div className="px-3 py-2 border-b border-slate-100 font-semibold text-slate-900">
                CEDT Embedded Lab
              </div>
              <div className="px-3 py-1.5 text-slate-500 text-[11px]">
                Device: ESP32-WROOM-32
              </div>
              <div className="px-3 py-1.5 text-slate-500 text-[11px]">
                Node: /live_status/Node_01
              </div>
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-1.5 rounded-full hover:bg-slate-100 text-slate-600 hover:text-slate-900 relative transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-lg shadow-lg border border-slate-200 p-3 text-xs text-slate-700 z-50">
              <div className="font-semibold pb-2 border-b border-slate-100 flex items-center justify-between">
                <span>System Notifications</span>
                <span className="text-[10px] text-emerald-600 font-normal">All normal</span>
              </div>
              <div className="mt-2 space-y-2">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-medium text-slate-800">ESP32 Online</div>
                    <div className="text-[10px] text-slate-500">Firebase RTDB stream active</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
