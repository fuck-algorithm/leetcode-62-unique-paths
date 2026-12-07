// 算法步骤类型
export interface AlgorithmStep {
  stepIndex: number;
  description: string;
  operation: 'init' | 'compare' | 'done';
  codeAnchor: 'init' | 'firstCol' | 'firstRow' | 'fill' | 'result';
  narration: string;
  codeLineHighlight: number[];
  variables: Record<string, unknown>;
  gridState: number[][];
  currentCell: { row: number; col: number } | null;
  highlightedCells: { row: number; col: number; type: 'current' | 'computed' | 'path' | 'visited' }[];
  annotations: Annotation[];
}

// 标注类型
export interface Annotation {
  id: string;
  text: string;
  position: { x: number; y: number };
  targetCell?: { row: number; col: number };
  type: 'info' | 'value' | 'arrow';
  arrowFrom?: { row: number; col: number };
  arrowTo?: { row: number; col: number };
}

export type CodeLanguage = 'java' | 'python' | 'golang' | 'javascript';

export interface PlaybackState {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
}

export interface InputData {
  m: number;
  n: number;
}

export interface ExampleData {
  label: string;
  m: number;
  n: number;
}

export interface StarCache {
  count: number;
  timestamp: number;
}
