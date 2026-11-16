import { useQuery } from '@tanstack/react-query';
import { sensorApi } from './api';
import { sensorKeys } from './keys';

export function useHardwareConfigQuery() {
  return useQuery({
    queryKey: sensorKeys.config(),
    queryFn: () => sensorApi.getHardwareConfig(),
    staleTime: Infinity, // Hardware pin layout is static
  });
}

export function useCurrentSensorSnapshotQuery(enabled = false) {
  return useQuery({
    queryKey: sensorKeys.current(),
    queryFn: () => sensorApi.getCurrentReading(),
    enabled,
    refetchInterval: 2000,
  });
}
