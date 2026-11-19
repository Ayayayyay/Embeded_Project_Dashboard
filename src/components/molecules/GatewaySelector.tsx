import React, { useState, useRef, useEffect } from 'react';
import { Radio, ChevronDown, Check, Plus, Server, MapPin, Trash2 } from 'lucide-react';
import { GatewayConfig } from '@/lib/types/gateway';

export interface GatewaySelectorProps {
  gateways: GatewayConfig[];
  selectedGateway: GatewayConfig;
  onSelectGateway: (gateway: GatewayConfig) => void;
  onAddNewGateway?: () => void;
  onDeleteGateway?: (gateway: GatewayConfig) => void;
  variant?: 'header' | 'sidebar';
}

export const GatewaySelector: React.FC<GatewaySelectorProps> = ({
  gateways,
  selectedGateway,
  onSelectGateway,
  onAddNewGateway,
  onDeleteGateway,
  variant = 'header',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isSidebar = variant === 'sidebar';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={
          isSidebar
            ? 'w-full flex items-center justify-between p-2.5 rounded-lg bg-[#14233a] hover:bg-[#1a2d48] border border-[#22354f] text-left transition-all group'
            : 'flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-200 text-left shadow-xs transition-all'
        }
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isSidebar
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                : 'bg-blue-50 text-blue-600 border border-blue-200'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`text-xs font-bold truncate ${
                  isSidebar ? 'text-white' : 'text-slate-800'
                }`}
              >
                {selectedGateway.shortName || selectedGateway.name}
              </span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  selectedGateway.status === 'online'
                    ? 'bg-emerald-500 animate-pulse'
                    : 'bg-amber-400'
                }`}
              />
            </div>
            <div
              className={`text-[10px] font-mono truncate ${
                isSidebar ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {selectedGateway.nodeId}
            </div>
          </div>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          } ${isSidebar ? 'text-slate-400 group-hover:text-slate-200' : 'text-slate-400'}`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute left-0 mt-2 w-72 rounded-xl shadow-xl border p-2 z-50 ${
            isSidebar
              ? 'bg-[#0f1d31] border-[#22354f] text-slate-200 shadow-black/40'
              : 'bg-white border-slate-200 text-slate-700 shadow-slate-200'
          }`}
        >
          <div className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Select Active Gateway</span>
            <span className="font-mono">{gateways.length} Available</span>
          </div>

          <div className="space-y-1 my-1">
            {gateways.map((gw) => {
              const isSelected = gw.id === selectedGateway.id;
              return (
                <button
                  key={gw.id}
                  onClick={() => {
                    onSelectGateway(gw);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg flex items-start gap-2.5 transition-colors ${
                    isSelected
                      ? isSidebar
                        ? 'bg-[#1b2f4c] text-white border border-cyan-500/30'
                        : 'bg-blue-50 text-blue-900 border border-blue-200'
                      : isSidebar
                      ? 'hover:bg-[#15253d] text-slate-300'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div
                    className={`mt-0.5 w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                      isSelected
                        ? isSidebar
                          ? 'bg-cyan-500/20 text-cyan-400'
                          : 'bg-blue-600 text-white'
                        : isSidebar
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Server className="w-3.5 h-3.5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold truncate">{gw.name}</span>
                      <div className="flex items-center gap-1 shrink-0 ml-1">
                        {isSelected && <Check className="w-3.5 h-3.5 text-blue-600" />}
                        {onDeleteGateway && gateways.length > 1 && (
                          <span
                            role="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteGateway(gw);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                            title={`Delete ${gw.nodeId}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-[11px] font-mono text-slate-400">
                      <span className="text-emerald-500 font-semibold">{gw.nodeId}</span>
                      <span>&bull;</span>
                      {/* <span className="truncate">{gw.location}</span> */}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400/80 truncate mt-0.5">
                      path: /{gw.firebasePath}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {onAddNewGateway && (
            <div className="pt-1.5 mt-1 border-t border-slate-100 dark:border-[#1e2f47]">
              <button
                onClick={() => {
                  setIsOpen(false);
                  onAddNewGateway();
                }}
                className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  isSidebar
                    ? 'bg-[#162942] hover:bg-[#1d3556] text-cyan-400 border border-cyan-500/20'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                Add Another Gateway
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
