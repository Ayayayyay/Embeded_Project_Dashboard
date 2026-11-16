import { useState, useRef, useCallback } from 'react';
import { useSensorStore } from '../store/sensorStore';
import { parseSerialLine } from '../helpers/serialParser';

interface WebSerialOptions {
  baudRate?: number;
}

export function useWebSerial({ baudRate = 115200 }: WebSerialOptions = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const portRef = useRef<any>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<string> | null>(null);
  const keepReadingRef = useRef(false);

  const { addReading, addSerialLog, setConnectionMode } = useSensorStore();

  const isSupported = typeof window !== 'undefined' && 'serial' in navigator;

  const disconnect = useCallback(async () => {
    keepReadingRef.current = false;
    try {
      if (readerRef.current) {
        await readerRef.current.cancel();
        readerRef.current.releaseLock();
        readerRef.current = null;
      }
      if (portRef.current) {
        await portRef.current.close();
        portRef.current = null;
      }
    } catch (err: any) {
      console.warn('Error during serial port close:', err);
    } finally {
      setIsConnected(false);
      setConnectionMode('DISCONNECTED');
      addSerialLog('[SYSTEM] Disconnected from Serial Port', 'info');
    }
  }, [addSerialLog, setConnectionMode]);

  const connect = useCallback(async () => {
    if (!isSupported) {
      setError('Web Serial API is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    try {
      setError(null);
      // Request a port and open a connection.
      const port = await (navigator as any).serial.requestPort();
      await port.open({ baudRate });

      portRef.current = port;
      setIsConnected(true);
      setConnectionMode('SERIAL');
      keepReadingRef.current = true;

      addSerialLog(`[SYSTEM] Connected to Serial Port at ${baudRate} baud`, 'info');

      const textDecoder = new TextDecoderStream();
      port.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      readerRef.current = reader;

      let buffer = '';

      while (keepReadingRef.current) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) {
          buffer += value;
          const lines = buffer.split('\n');
          buffer = lines.pop() || ''; // Keep incomplete trailing fragment in buffer

          for (const line of lines) {
            const cleanLine = line.trim();
            if (!cleanLine) continue;

            // Log raw line to Serial monitor
            addSerialLog(cleanLine, cleanLine.startsWith('[ERROR]') ? 'error' : 'data');

            // Parse structured sensor reading
            const reading = parseSerialLine(cleanLine);
            if (reading) {
              addReading(reading);
            }
          }
        }
      }
    } catch (err: any) {
      console.error('Serial connection error:', err);
      setError(err?.message || 'Failed to connect to Serial Port');
      disconnect();
    }
  }, [baudRate, isSupported, addReading, addSerialLog, setConnectionMode, disconnect]);

  return {
    isSupported,
    isConnected,
    error,
    connect,
    disconnect,
  };
}
