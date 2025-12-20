import type { AlgorithmStep, Annotation } from '../types';

// 生成唯一ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

// 生成算法执行步骤
export function generateAlgorithmSteps(m: number, n: number): AlgorithmStep[] {
  const steps: AlgorithmStep[] = [];
  const dp: number[][] = Array(m).fill(null).map(() => Array(n).fill(0));
  
  // 步骤0：初始化说明
  steps.push({
    stepIndex: 0,
    description: `开始求解 ${m}×${n} 网格的不同路径数。使用动态规划方法，dp[i][j] 表示从起点到位置 (i,j) 的路径数。`,
    codeLineHighlight: [1, 2],
    variables: { m, n, dp: JSON.parse(JSON.stringify(dp)) },
    gridState: JSON.parse(JSON.stringify(dp)),
    currentCell: null,
    highlightedCells: [],
    annotations: [{
      id: generateId(),
      text: '初始化 dp 数组',
      position: { x: 0, y: 0 },
      type: 'info'
    }]
  });

  // 步骤1-m：初始化第一列
  for (let i = 0; i < m; i++) {
    dp[i][0] = 1;
    const annotations: Annotation[] = [{
      id: generateId(),
      text: `dp[${i}][0] = 1（只能从上方到达）`,
      position: { x: 0, y: i },
      targetCell: { row: i, col: 0 },
      type: 'value'
    }];
    
    if (i > 0) {
      annotations.push({
        id: generateId(),
        text: '从上方移动',
        position: { x: 0, y: i },
        type: 'arrow',
        arrowFrom: { row: i - 1, col: 0 },
        arrowTo: { row: i, col: 0 }
      });
    }
    
    steps.push({
      stepIndex: steps.length,
      description: `初始化第一列：dp[${i}][0] = 1，因为从起点到第一列的任意位置只有一条路径（一直向下）。`,
      codeLineHighlight: [3, 4, 5],
      variables: { m, n, i, dp: JSON.parse(JSON.stringify(dp)) },
      gridState: JSON.parse(JSON.stringify(dp)),
      currentCell: { row: i, col: 0 },
      highlightedCells: [{ row: i, col: 0, type: 'current' }],
      annotations
    });
  }

  // 步骤m+1到m+n：初始化第一行
  for (let j = 1; j < n; j++) {
    dp[0][j] = 1;
    const annotations: Annotation[] = [{
      id: generateId(),
      text: `dp[0][${j}] = 1（只能从左方到达）`,
      position: { x: j, y: 0 },
      targetCell: { row: 0, col: j },
      type: 'value'
    }];
    
    annotations.push({
      id: generateId(),
      text: '从左方移动',
      position: { x: j, y: 0 },
      type: 'arrow',
      arrowFrom: { row: 0, col: j - 1 },
      arrowTo: { row: 0, col: j }
    });
    
    steps.push({
      stepIndex: steps.length,
      description: `初始化第一行：dp[0][${j}] = 1，因为从起点到第一行的任意位置只有一条路径（一直向右）。`,
      codeLineHighlight: [6, 7, 8],
      variables: { m, n, j, dp: JSON.parse(JSON.stringify(dp)) },
      gridState: JSON.parse(JSON.stringify(dp)),
      currentCell: { row: 0, col: j },
      highlightedCells: [{ row: 0, col: j, type: 'current' }],
      annotations
    });
  }

  // 填充dp数组
  for (let i = 1; i < m; i++) {
    for (let j = 1; j < n; j++) {
      const fromTop = dp[i - 1][j];
      const fromLeft = dp[i][j - 1];
      dp[i][j] = fromTop + fromLeft;
      
      const annotations: Annotation[] = [
        {
          id: generateId(),
          text: `从上方: ${fromTop}`,
          position: { x: j, y: i - 0.5 },
          type: 'arrow',
          arrowFrom: { row: i - 1, col: j },
          arrowTo: { row: i, col: j }
        },
        {
          id: generateId(),
          text: `从左方: ${fromLeft}`,
          position: { x: j - 0.5, y: i },
          type: 'arrow',
          arrowFrom: { row: i, col: j - 1 },
          arrowTo: { row: i, col: j }
        },
        {
          id: generateId(),
          text: `dp[${i}][${j}] = ${fromTop} + ${fromLeft} = ${dp[i][j]}`,
          position: { x: j, y: i },
          targetCell: { row: i, col: j },
          type: 'value'
        }
      ];
      
      steps.push({
        stepIndex: steps.length,
        description: `计算 dp[${i}][${j}] = dp[${i-1}][${j}] + dp[${i}][${j-1}] = ${fromTop} + ${fromLeft} = ${dp[i][j]}`,
        codeLineHighlight: [9, 10, 11, 12],
        variables: { 
          m, n, i, j, 
          'dp[i-1][j]': fromTop, 
          'dp[i][j-1]': fromLeft,
          'dp[i][j]': dp[i][j],
          dp: JSON.parse(JSON.stringify(dp)) 
        },
        gridState: JSON.parse(JSON.stringify(dp)),
        currentCell: { row: i, col: j },
        highlightedCells: [
          { row: i, col: j, type: 'current' },
          { row: i - 1, col: j, type: 'computed' },
          { row: i, col: j - 1, type: 'computed' }
        ],
        annotations
      });
    }
  }

  // 最终结果
  steps.push({
    stepIndex: steps.length,
    description: `算法完成！从左上角到右下角共有 ${dp[m-1][n-1]} 条不同的路径。`,
    codeLineHighlight: [13],
    variables: { 
      m, n, 
      result: dp[m-1][n-1],
      dp: JSON.parse(JSON.stringify(dp)) 
    },
    gridState: JSON.parse(JSON.stringify(dp)),
    currentCell: { row: m - 1, col: n - 1 },
    highlightedCells: [{ row: m - 1, col: n - 1, type: 'path' }],
    annotations: [{
      id: generateId(),
      text: `最终答案: ${dp[m-1][n-1]}`,
      position: { x: n - 1, y: m - 1 },
      targetCell: { row: m - 1, col: n - 1 },
      type: 'value'
    }]
  });

  return steps;
}

// 验证输入数据
export function validateInput(m: number, n: number): { valid: boolean; error?: string } {
  if (!Number.isInteger(m) || !Number.isInteger(n)) {
    return { valid: false, error: 'm 和 n 必须是整数' };
  }
  if (m < 1 || m > 100) {
    return { valid: false, error: 'm 必须在 1 到 100 之间' };
  }
  if (n < 1 || n > 100) {
    return { valid: false, error: 'n 必须在 1 到 100 之间' };
  }
  return { valid: true };
}

// 生成随机合法数据
export function generateRandomInput(): { m: number; n: number } {
  // 为了演示效果，限制在较小范围内
  const m = Math.floor(Math.random() * 6) + 2; // 2-7
  const n = Math.floor(Math.random() * 6) + 2; // 2-7
  return { m, n };
}
