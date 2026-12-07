import { useEffect, useRef } from 'react';
import './AlgorithmModal.css';

interface AlgorithmModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AlgorithmModal({ isOpen, onClose }: AlgorithmModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === modalRef.current) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" ref={modalRef} onClick={handleBackdropClick} role="dialog" aria-modal="true" aria-label="算法思路">
      <div className="modal-content">
        <div className="modal-header">
          <h2 className="modal-title">💡 算法思路</h2>
          <button className="modal-close" onClick={onClose} title="关闭">
            ✕
          </button>
        </div>
        
        <div className="modal-body">
          <section className="algorithm-section">
            <h3>📋 题目描述</h3>
            <p>
              一个机器人位于一个 <code>m × n</code> 网格的左上角（起始点标记为 "Start"）。
              机器人每次只能向下或者向右移动一步。机器人试图达到网格的右下角（标记为 "Finish"）。
              问总共有多少条不同的路径？
            </p>
          </section>

          <section className="algorithm-section">
            <h3>🧠 解题思路</h3>
            <p>这是一道经典的<strong>动态规划</strong>问题。我们可以用以下思路来解决：</p>
            <ol>
              <li>
                <strong>定义状态：</strong>
                <code>dp[i][j]</code> 表示从起点 <code>(0,0)</code> 到达位置 <code>(i,j)</code> 的不同路径数量。
              </li>
              <li>
                <strong>状态转移方程：</strong>
                由于机器人只能向下或向右移动，所以到达 <code>(i,j)</code> 只能从 <code>(i-1,j)</code>（上方）或 <code>(i,j-1)</code>（左方）过来。
                <div className="formula">
                  dp[i][j] = dp[i-1][j] + dp[i][j-1]
                </div>
              </li>
              <li>
                <strong>边界条件：</strong>
                <ul>
                  <li>第一行的所有格子只能从左边过来，所以 <code>dp[0][j] = 1</code></li>
                  <li>第一列的所有格子只能从上边过来，所以 <code>dp[i][0] = 1</code></li>
                </ul>
              </li>
              <li>
                <strong>最终答案：</strong>
                <code>dp[m-1][n-1]</code> 即为从起点到终点的不同路径总数。
              </li>
            </ol>
          </section>

          <section className="algorithm-section">
            <h3>⏱️ 复杂度分析</h3>
            <ul>
              <li><strong>时间复杂度：</strong><code>O(m × n)</code>，需要遍历整个网格</li>
              <li><strong>空间复杂度：</strong><code>O(m × n)</code>，需要一个二维数组存储状态（可优化为 <code>O(n)</code>）</li>
            </ul>
          </section>

          <section className="algorithm-section">
            <h3>🎯 关键点</h3>
            <ul>
              <li>理解"只能向下或向右"这个约束条件</li>
              <li>正确初始化边界条件（第一行和第一列）</li>
              <li>按照从左到右、从上到下的顺序填充 DP 表</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
