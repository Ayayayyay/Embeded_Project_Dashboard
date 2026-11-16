import React from 'react';

export interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top ambient glow decoration */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-3/4 max-w-5xl h-32 bg-cyan-500/5 blur-[120px] pointer-events-none -z-10" />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {children}
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-slate-900 py-4 px-6 text-center text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>ESP32 Sensor Telemetry Hub &bull; CEDT Embedded Systems</span>
          <span className="font-mono text-[11px] text-slate-500">
            PIR (GPIO 27) &bull; LDR (GPIO 32) &bull; DHT11 (GPIO 18)
          </span>
        </div>
      </footer>
    </div>
  );
};
