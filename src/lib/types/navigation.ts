export type MainTabType = 'dashboard' | 'devices' | 'data';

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
