// 算法步骤类型
export interface AlgorithmStep {
  stepIndex: number;
  description: string;
  codeLineHighlight: number[];
  variables: Record<string, unknown>;
  gridState: number[][];
  currentCell: { row: number; col: number } | null;
  highlightedCells: { row: number; col: number; type: 'current' | 'computed' | 'path' }[];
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

// 代码语言类型
export type CodeLanguage = 'java' | 'python' | 'golang' | 'javascript';

// 播放状态
export interface PlaybackState {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
}

// 输入数据
export interface InputData {
  m: number;
  n: number;
}

// 示例数据
export interface ExampleData {
  label: string;
  m: number;
  n: number;
}

// GitHub Star缓存
export interface StarCache {
  count: number;
  timestamp: number;
}
