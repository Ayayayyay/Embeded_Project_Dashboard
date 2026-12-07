import React, { useState, useRef } from 'react';
import {
  Camera,
  Video,
  VideoOff,
  RefreshCw,
  Download,
  Settings,
  Maximize2,
  Minimize2,
  Cpu,
  Radio,
  ExternalLink,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  X,
  Clock,
} from 'lucide-react';
import { useBirdStream } from '@/lib/hooks/useBirdStream';

export interface BirdCameraCardProps {
  className?: string;
}

export const BirdCameraCard: React.FC<BirdCameraCardProps> = ({ className = '' }) => {
  const {
    streamUrl,
    urlSource,
    firebaseUrl,
    manualUrl,
    setManualUrl,
    resetToDefault,
    status,
    isStatusLoading,
    isStatusError,
    reloadKey,
    reloadStream,
  } = useBirdStream();

  const [streamError, setStreamError] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync input with active stream URL when settings are opened
  const handleOpenSettings = () => {
    setInputUrl(manualUrl || (urlSource === 'firebase' ? firebaseUrl || '' : streamUrl));
    setShowSettings((prev) => !prev);
  };

  const handleSaveUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputUrl.trim()) {
      setManualUrl(inputUrl.trim());
    } else {
      resetToDefault();
    }
    setStreamError(false);
    setShowSettings(false);
  };

  const handleResetUrl = () => {
    resetToDefault();
    setInputUrl('');
    setStreamError(false);
    setShowSettings(false);
  };

  const handleImageError = () => {
    setStreamError(true);
  };

  const handleImageLoaded = () => {
    setStreamError(false);
  };

  const handleReload = () => {
    setStreamError(false);
    reloadStream();
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch((err) => {
        console.warn('Fullscreen request failed:', err);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleDownloadSnapshot = async () => {
    try {
      setIsCapturing(true);
      const snapshotUrl = `${streamUrl}/snapshot.jpg?t=${Date.now()}`;
      const response = await fetch(snapshotUrl);
      if (!response.ok) {
        throw new Error('Snapshot endpoint unavailable');
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bird-snapshot-${new Date().toISOString().replace(/[:.]/g, '-')}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      // Fallback: open snapshot directly in a new window/tab
      window.open(`${streamUrl}/snapshot.jpg`, '_blank');
    } finally {
      setIsCapturing(false);
    }
  };

  const isEspConnected = status?.esp_connected ?? false;
  const isBirdDetected = status?.detected ?? false;
  const detectedCount = status?.count ?? 0;
  const espFps = status?.esp_fps ?? 0;
  const detections = status?.detections ?? [];

  return (
    <div
      ref={containerRef}
      className={`bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-xs flex flex-col justify-between transition-all ${
        isFullscreen ? 'p-6 fixed inset-0 z-50 overflow-auto bg-slate-900 border-none' : ''
      } ${className}`}
    >
      {/* 1. Header & Live Indicator Badges */}
      <div className="flex flex-wrap items-center justify-between pb-3 border-b border-slate-100 gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm font-bold ${isFullscreen ? 'text-white' : 'text-slate-800'}`}>
                Bird Detection AI Live Camera
              </h3>
              <span className="flex h-2 w-2 relative">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    streamError || isStatusError ? 'bg-rose-400' : isStatusLoading ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    streamError || isStatusError ? 'bg-rose-500' : isStatusLoading ? 'bg-amber-500' : 'bg-emerald-500'
                  }`}
                />
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 font-mono">
              <span>ESP32-S3 Edge-AI</span>
              <span>•</span>
              <span className="truncate max-w-[220px]">{streamUrl}</span>
            </div>
          </div>
        </div>

        {/* Telemetry Status Badges & Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Bird Detection Alert Badge */}
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
              isBirdDetected
                ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            {isBirdDetected ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                <span>PIGEON DETECTED ({detectedCount})</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>NO BIRDS (MONITORING)</span>
              </>
            )}
          </div>

          {/* ESP32 Status Badge */}
          <div
            className={`hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border ${
              isEspConnected
                ? 'bg-blue-50 text-blue-700 border-blue-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-blue-600" />
            <span>ESP32: {isEspConnected ? `${espFps.toFixed(1)} FPS` : 'Standby'}</span>
          </div>

          {/* Snapshot Button */}
          <button
            onClick={handleDownloadSnapshot}
            disabled={isCapturing}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors disabled:opacity-50"
            title="Capture single JPEG snapshot"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden md:inline">Snapshot</span>
          </button>

          {/* Reload Stream Button */}
          <button
            onClick={handleReload}
            className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
            title="Reload live video stream"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>

          {/* Settings / URL toggle */}
          <button
            onClick={handleOpenSettings}
            className={`p-1.5 rounded-lg border transition-colors ${
              showSettings
                ? 'bg-blue-50 border-blue-300 text-blue-600'
                : 'border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600'
            }`}
            title="Configure Cloudflare Tunnel / Stream URL"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'View Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. Optional Settings Drawer: Stream URL Configuration */}
      {showSettings && (
        <div className="my-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-slate-700 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-blue-600" />
              Stream URL Source Configuration
            </span>
            <div className="flex items-center gap-1.5">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  urlSource === 'firebase'
                    ? 'bg-emerald-100 text-emerald-800'
                    : urlSource === 'manual'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {urlSource === 'firebase'
                  ? 'RTDB Live Synced'
                  : urlSource === 'manual'
                  ? 'Manual LocalStorage'
                  : 'Default Env'}
              </span>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveUrl} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="https://xxxx.trycloudflare.com or http://localhost:8000"
                className="flex-1 px-3 py-1.5 bg-white border border-slate-300 rounded-lg font-mono text-xs outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-xs transition-colors"
              >
                Apply
              </button>
              <button
                type="button"
                onClick={handleResetUrl}
                className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg text-xs transition-colors"
                title="Reset to Firebase / Default URL"
              >
                Reset
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              When starting Cloudflare Quick Tunnel on your host (<code className="bg-slate-200 px-1 py-0.5 rounded">./pc_host/start_tunnel.sh</code>), paste the resulting URL above. If written to Firebase RTDB path <code className="bg-slate-200 px-1 py-0.5 rounded">/birdml/streamUrl</code>, it updates automatically.
            </p>
          </form>
        </div>
      )}

      {/* 3. Live Video Viewport */}
      <div className="relative mt-3 w-full bg-slate-950 rounded-lg overflow-hidden border border-slate-800 aspect-video flex items-center justify-center shadow-inner">
        {/* Actual Video Stream Feed */}
        {!streamError ? (
          <img
            key={`${streamUrl}-${reloadKey}`}
            src={`${streamUrl}/video_feed?t=${reloadKey}`}
            alt="Live Bird Detection MJPEG Stream"
            className="w-full h-full object-contain select-none"
            onError={handleImageError}
            onLoad={handleImageLoaded}
          />
        ) : (
          /* Offline Fallback State */
          <div className="flex flex-col items-center justify-center p-6 text-center text-slate-400 space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400">
              <VideoOff className="w-6 h-6 text-rose-500" />
            </div>
            <div>
              <p className="font-semibold text-slate-200 text-sm">Video Stream Offline</p>
              <p className="text-xs text-slate-400 mt-1 max-w-sm">
                Unable to connect to host stream at <code className="font-mono text-slate-300">{streamUrl}</code>. Ensure the Python stream server is running and Cloudflare Tunnel is open.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleReload}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Connection</span>
              </button>
              <button
                onClick={handleOpenSettings}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Change URL</span>
              </button>
            </div>
          </div>
        )}

        {/* Live Overlay Badge on Top-Right */}
        <div className="absolute top-3 right-3 flex items-center gap-2 pointer-events-none">
          <div className="bg-black/70 backdrop-blur-xs text-white px-2.5 py-1 rounded-md text-[11px] font-mono flex items-center gap-1.5 border border-white/10">
            <Video className="w-3 h-3 text-red-500 animate-pulse" />
            <span>LIVE</span>
          </div>
        </div>

        {/* Floating Detection Count Badge on Top-Left */}
        {isBirdDetected && (
          <div className="absolute top-3 left-3 bg-rose-600/90 text-white backdrop-blur-xs px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1.5 border border-rose-400 shadow-lg animate-bounce">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PIGEON DETECTED: {detectedCount}</span>
          </div>
        )}
      </div>

      {/* 4. Live Telemetry Bar / Detection Details */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Left: Active Detection List & Scores */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-slate-500 font-semibold">Active AI Telemetry:</span>
          {detections.length > 0 ? (
            detections.map((item, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 font-mono text-[11px]"
              >
                Pigeon #{idx + 1}: {(item.score * 100).toFixed(1)}% conf
              </span>
            ))
          ) : (
            <span className="text-slate-400 italic text-[11px]">No active bird targets in frame</span>
          )}
        </div>

        {/* Right: Hardware stats */}
        <div className="flex items-center gap-3 text-slate-500 text-[11px] font-mono">
          {status?.esp_port && (
            <span>Port: {status.esp_port}</span>
          )}
          {status?.uptime_sec !== undefined && (
            <span className="flex items-center gap-1 text-slate-400">
              <Clock className="w-3 h-3" />
              {Math.floor(status.uptime_sec / 60)}m {Math.floor(status.uptime_sec % 60)}s
            </span>
          )}
          <a
            href={`${streamUrl}/snapshot.jpg`}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:text-blue-700 flex items-center gap-0.5 hover:underline"
          >
            <span>Open Snapshot</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
