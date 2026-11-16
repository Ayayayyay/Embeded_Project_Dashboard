import { useMutation, useQueryClient } from '@tanstack/react-query';
import { sensorApi } from './api';
import { sensorKeys } from './keys';

export function useCalibrateSensorsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => sensorApi.calibrateSensors(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sensorKeys.all });
    },
  });
}
