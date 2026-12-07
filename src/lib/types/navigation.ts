export type MainTabType = 'dashboard' | 'mldetect' | 'devices' | 'data';

export type SubTabType =
  // Devices subtabs
  | 'gateway'
  | 'sensor-node'
  // Data subtabs
  | 'table'
  | 'graph'
  | 'stream';

export interface ActiveNavigationState {
  mainTab: MainTabType;
  subTab?: SubTabType;
}
