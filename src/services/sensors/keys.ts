export const sensorKeys = {
  all: ['sensors'] as const,
  current: () => [...sensorKeys.all, 'current'] as const,
  history: () => [...sensorKeys.all, 'history'] as const,
  config: () => [...sensorKeys.all, 'config'] as const,
  logs: () => [...sensorKeys.all, 'logs'] as const,
};
