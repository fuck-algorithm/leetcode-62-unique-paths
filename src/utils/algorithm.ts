import type { AlgorithmStep, Annotation } from '../types';
import { getLineHighlightForStep } from './codeData';

const snapshot = (grid: number[][]) => grid.map(row => [...row]);
const cellId = (row: number, col: number) => `cell-${row}-${col}`;

function createStep(
  stepIndex: number,
  operation: AlgorithmStep['operation'],
  codeAnchor: AlgorithmStep['codeAnchor'],
  narration: string,
  codeLineHighlight: number[],
  grid: number[][],
  currentCell: AlgorithmStep['currentCell'],
  highlightedCells: AlgorithmStep['highlightedCells'],
  annotations: Annotation[],
  variables: Record<string, unknown>,
): AlgorithmStep {
  return {
    stepIndex,
    operation,
    codeAnchor,
    narration,
    description: narration,
    codeLineHighlight,
    variables,
    gridState: snapshot(grid),
    currentCell,
    highlightedCells,
    annotations,
  };
}

export function generateAlgorithmSteps(m: number, n: number): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const dp: number[][] = Array.from({ length: m }, () => Array(n).fill(0));
  const completed = new Set<string>();
  const makeCell = (row: number, col: number, text: string, type: Annotation['type'] = 'value'): Annotation => ({
    id: `label-${cellId(row, col)}`,
    text,
    position: { x: col, y: row },
    targetCell: { row, col },
    type,
  });

  steps.push(createStep(
    0, 'init', 'init', `先建立 ${m}×${n} 张路径表；每个格子记录从起点到该位置的走法数。`, getLineHighlightForStep('java', 'init'), dp, null, [],
    [makeCell(0, 0, '每格记录到达此处的路径数', 'info')], { m, n, filled: 0 },
  ));

  for (let row = 0; row < m; row++) {
    dp[row][0] = 1;
    completed.add(cellId(row, 0));
    const annotations = [makeCell(row, 0, `1 条：只能一直向下`)];
    if (row > 0) annotations.push({
      id: `edge-${cellId(row - 1, 0)}-${cellId(row, 0)}`,
      text: '↓ 1', position: { x: 0, y: row - 0.5 }, type: 'arrow',
      arrowFrom: { row: row - 1, col: 0 }, arrowTo: { row, col: 0 },
    });
    steps.push(createStep(
      steps.length, 'init', 'firstCol', `填入第一列的第 ${row + 1} 格：只能从上方走来，所以路径数仍是 1。`, getLineHighlightForStep('java', 'firstCol'), dp,
      { row, col: 0 }, [{ row, col: 0, type: 'current' }], annotations, { m, n, i: row, filled: completed.size },
    ));
  }

  for (let col = 1; col < n; col++) {
    dp[0][col] = 1;
    completed.add(cellId(0, col));
    steps.push(createStep(
      steps.length, 'init', 'firstRow', `填入第一行的第 ${col + 1} 格：只能从左侧走来，因此也只有 1 条路径。`, getLineHighlightForStep('java', 'firstRow'), dp,
      { row: 0, col }, [{ row: 0, col, type: 'current' }], [makeCell(0, col, '1 条：只能一直向右')],
      { m, n, j: col, filled: completed.size },
    ));
  }

  for (let row = 1; row < m; row++) {
    for (let col = 1; col < n; col++) {
      const fromTop = dp[row - 1][col];
      const fromLeft = dp[row][col - 1];
      dp[row][col] = fromTop + fromLeft;
      completed.add(cellId(row, col));
      const annotations: Annotation[] = [
        {
          id: `edge-${cellId(row - 1, col)}-${cellId(row, col)}`,
          text: `↓ ${fromTop}`, position: { x: col + 0.3, y: row - 0.5 }, type: 'arrow',
          arrowFrom: { row: row - 1, col }, arrowTo: { row, col },
        },
        {
          id: `edge-${cellId(row, col - 1)}-${cellId(row, col)}`,
          text: `← ${fromLeft}`, position: { x: col - 0.5, y: row + 0.3 }, type: 'arrow',
          arrowFrom: { row, col: col - 1 }, arrowTo: { row, col },
        },
        makeCell(row, col, `${fromTop} + ${fromLeft} = ${dp[row][col]}`),
      ];
      steps.push(createStep(
        steps.length, 'compare', 'fill', `汇合到 (${row},${col})：上方有 ${fromTop} 条、左侧有 ${fromLeft} 条，互不重叠，相加得到 ${dp[row][col]} 条。`,
        getLineHighlightForStep('java', 'fill'), dp, { row, col }, [
          { row, col, type: 'current' },
          { row: row - 1, col, type: 'computed' },
          { row, col: col - 1, type: 'computed' },
        ], annotations,
        { m, n, i: row, j: col, '上方路径数': fromTop, '左侧路径数': fromLeft, '当前路径数': dp[row][col], filled: completed.size },
      ));
    }
  }

  steps.push(createStep(
    steps.length, 'done', 'result', `到达终点 (${m - 1},${n - 1})：累计 ${dp[m - 1][n - 1]} 条路线，因此答案是 ${dp[m - 1][n - 1]}。`,
    getLineHighlightForStep('java', 'result'), dp, { row: m - 1, col: n - 1 }, [{ row: m - 1, col: n - 1, type: 'path' }],
    [makeCell(m - 1, n - 1, `答案 ${dp[m - 1][n - 1]} 条`)], { m, n, result: dp[m - 1][n - 1], filled: completed.size },
  ));

  return steps;
}

export function validateInput(m: number, n: number): { valid: boolean; error?: string } {
  if (!Number.isInteger(m) || !Number.isInteger(n)) return { valid: false, error: 'm 和 n 必须是整数' };
  if (m < 1 || m > 100) return { valid: false, error: 'm 必须在 1 到 100 之间' };
  if (n < 1 || n > 100) return { valid: false, error: 'n 必须在 1 到 100 之间' };
  return { valid: true };
}

export function generateRandomInput(): { m: number; n: number } {
  return { m: Math.floor(Math.random() * 6) + 2, n: Math.floor(Math.random() * 6) + 2 };
}
