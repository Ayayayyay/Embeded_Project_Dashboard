import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ref, onValue } from 'firebase/database';
import { db } from '../firebase';
import { ENV } from '../constants/env';
import { BirdStreamStatus, StreamUrlSource } from '../types/birdCamera';

const STORAGE_KEY = 'birdml_stream_url_override';

export function useBirdStream() {
  const [firebaseUrl, setFirebaseUrl] = useState<string | null>(null);
  const [manualUrl, setManualUrlState] = useState<string | null>(() => {
    return localStorage.getItem(STORAGE_KEY);
  });
  const [reloadKey, setReloadKey] = useState<number>(() => Date.now());

  // 1. Subscribe to Firebase RTDB for automatic tunnel sync
  useEffect(() => {
    const streamRef = ref(db, 'birdml/streamUrl');
    const unsubscribe = onValue(
      streamRef,
      (snapshot) => {
        const val = snapshot.val();
        if (typeof val === 'string' && val.trim() !== '') {
          setFirebaseUrl(val.trim().replace(/\/+$/, ''));
        } else if (val && typeof val === 'object' && val.url) {
          setFirebaseUrl(String(val.url).trim().replace(/\/+$/, ''));
        } else {
          setFirebaseUrl(null);
        }
      },
      (err) => {
        console.warn('[BirdStream] Firebase RTDB read warning:', err.message);
      }
    );

    return () => unsubscribe();
  }, []);

  // Determine active stream URL and source
  let streamUrl = ENV.BIRDML_STREAM_URL?.replace(/\/+$/, '') || 'http://localhost:8000';
  let urlSource: StreamUrlSource = 'default';

  if (manualUrl && manualUrl.trim() !== '') {
    streamUrl = manualUrl.trim().replace(/\/+$/, '');
    urlSource = 'manual';
  } else if (firebaseUrl && firebaseUrl.trim() !== '') {
    streamUrl = firebaseUrl;
    urlSource = 'firebase';
  }

  // 2. Poll /status every 1000ms using React Query
  const {
    data: status,
    isLoading: isStatusLoading,
    isError: isStatusError,
    error: statusError,
    refetch: refetchStatus,
  } = useQuery<BirdStreamStatus, Error>({
    queryKey: ['birdStreamStatus', streamUrl],
    queryFn: async () => {
      const res = await fetch(`${streamUrl}/status`, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }
      return res.json();
    },
    refetchInterval: 1000,
    refetchIntervalInBackground: false,
    retry: 1,
  });

  const setManualUrl = useCallback((url: string | null) => {
    if (url && url.trim() !== '') {
      const cleaned = url.trim().replace(/\/+$/, '');
      localStorage.setItem(STORAGE_KEY, cleaned);
      setManualUrlState(cleaned);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      setManualUrlState(null);
    }
  }, []);

  const resetToDefault = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setManualUrlState(null);
  }, []);

  const reloadStream = useCallback(() => {
    setReloadKey(Date.now());
    refetchStatus();
  }, [refetchStatus]);

  return {
    streamUrl,
    urlSource,
    firebaseUrl,
    manualUrl,
    setManualUrl,
    resetToDefault,
    status: status || null,
    isStatusLoading,
    isStatusError,
    statusError,
    reloadKey,
    reloadStream,
  };
}
