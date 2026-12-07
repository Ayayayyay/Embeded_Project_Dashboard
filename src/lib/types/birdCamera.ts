export interface BirdDetectionItem {
  score: number;
  box: [number, number, number, number]; // [x1, y1, x2, y2]
}

export interface BirdStreamStatus {
  camera_connected: boolean;
  esp_connected: boolean;
  esp_port: string | null;
  esp_fps: number;
  count: number;
  detected: boolean;
  detections: BirdDetectionItem[];
  last_inference_at: number | null;
  last_error: string | null;
  uptime_sec: number;
}

export type StreamUrlSource = 'firebase' | 'manual' | 'default';
