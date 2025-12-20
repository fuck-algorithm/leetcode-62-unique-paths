import type { CodeLanguage } from '../types';

export interface CodeData {
  language: CodeLanguage;
  displayName: string;
  code: string;
}

export const algorithmCodes: CodeData[] = [
  {
    language: 'java',
    displayName: 'Java',
    code: `class Solution {
    public int uniquePaths(int m, int n) {
        int[][] dp = new int[m][n];
        for (int i = 0; i < m; i++) {
            dp[i][0] = 1;
        }
        for (int j = 0; j < n; j++) {
            dp[0][j] = 1;
        }
        for (int i = 1; i < m; i++) {
            for (int j = 1; j < n; j++) {
                dp[i][j] = dp[i-1][j] + dp[i][j-1];
            }
        }
        return dp[m-1][n-1];
    }
}`
  },
  {
    language: 'python',
    displayName: 'Python',
    code: `class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        dp = [[0] * n for _ in range(m)]
        for i in range(m):
            dp[i][0] = 1
        
        for j in range(n):
            dp[0][j] = 1
        
        for i in range(1, m):
            for j in range(1, n):
                dp[i][j] = dp[i-1][j] + dp[i][j-1]
        
        return dp[m-1][n-1]`
  },
  {
    language: 'golang',
    displayName: 'Go',
    code: `func uniquePaths(m int, n int) int {
    dp := make([][]int, m)
    for i := range dp {
        dp[i] = make([]int, n)
        dp[i][0] = 1
    }
    for j := 0; j < n; j++ {
        dp[0][j] = 1
    }
    for i := 1; i < m; i++ {
        for j := 1; j < n; j++ {
            dp[i][j] = dp[i-1][j] + dp[i][j-1]
        }
    }
    return dp[m-1][n-1]
}`
  },
  {
    language: 'javascript',
    displayName: 'JavaScript',
    code: `var uniquePaths = function(m, n) {
    const dp = Array(m).fill(null)
        .map(() => Array(n).fill(0));
    for (let i = 0; i < m; i++) {
        dp[i][0] = 1;
    }
    for (let j = 0; j < n; j++) {
        dp[0][j] = 1;
    }
    for (let i = 1; i < m; i++) {
        for (let j = 1; j < n; j++) {
            dp[i][j] = dp[i-1][j] + dp[i][j-1];
        }
    }
    return dp[m-1][n-1];
};`
  }
];

// 根据步骤获取对应的代码行高亮映射
export function getLineHighlightForStep(
  language: CodeLanguage, 
  stepType: 'init' | 'firstCol' | 'firstRow' | 'fill' | 'result'
): number[] {
  const mappings: Record<CodeLanguage, Record<string, number[]>> = {
    java: {
      init: [2, 3],
      firstCol: [4, 5, 6],
      firstRow: [7, 8, 9],
      fill: [10, 11, 12, 13, 14],
      result: [15]
    },
    python: {
      init: [2, 3],
      firstCol: [4, 5],
      firstRow: [7, 8],
      fill: [10, 11, 12],
      result: [14]
    },
    golang: {
      init: [2, 3, 4, 5],
      firstCol: [5, 6],
      firstRow: [7, 8, 9],
      fill: [10, 11, 12, 13, 14],
      result: [15]
    },
    javascript: {
      init: [2, 3, 4],
      firstCol: [5, 6, 7],
      firstRow: [8, 9, 10],
      fill: [11, 12, 13, 14, 15],
      result: [16]
    }
  };
  
  return mappings[language][stepType] || [];
}
