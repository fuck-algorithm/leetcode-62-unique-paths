import { useRef, useEffect, useCallback, useState } from 'react';
import * as d3 from 'd3';
import type { AlgorithmStep } from '../../types';
import './Canvas.css';

interface CanvasProps {
  step: AlgorithmStep | null;
  m: number;
  n: number;
}

const CELL_SIZE = 60;
const CELL_GAP = 4;
const PADDING = 80;

export function Canvas({ step, m, n }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });

  const gridWidth = n * (CELL_SIZE + CELL_GAP) - CELL_GAP;
  const gridHeight = m * (CELL_SIZE + CELL_GAP) - CELL_GAP;

  // 计算初始缩放以适应容器
  const calculateInitialTransform = useCallback(() => {
    if (!containerRef.current) return { x: 0, y: 0, scale: 1 };
    
    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;
    
    const scaleX = (containerWidth - PADDING * 2) / gridWidth;
    const scaleY = (containerHeight - PADDING * 2) / gridHeight;
    const scale = Math.min(scaleX, scaleY, 1.5);
    
    const x = (containerWidth - gridWidth * scale) / 2;
    const y = (containerHeight - gridHeight * scale) / 2;
    
    return { x, y, scale };
  }, [gridWidth, gridHeight]);

  // 重置视图
  const resetView = useCallback(() => {
    const newTransform = calculateInitialTransform();
    setTransform(newTransform);
  }, [calculateInitialTransform]);

  // 当网格尺寸变化时重置视图
  useEffect(() => {
    // 延迟执行以确保DOM已更新
    const timer = requestAnimationFrame(() => {
      const newTransform = calculateInitialTransform();
      setTransform(newTransform);
    });
    return () => cancelAnimationFrame(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [m, n]);

  // 绑定拖拽和缩放
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;

    const svg = d3.select(svgRef.current);
    
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', (event) => {
        setTransform({
          x: event.transform.x,
          y: event.transform.y,
          scale: event.transform.k,
        });
      });

    svg.call(zoom);

    // 设置初始变换
    const initial = calculateInitialTransform();
    svg.call(zoom.transform, d3.zoomIdentity.translate(initial.x, initial.y).scale(initial.scale));

    return () => {
      svg.on('.zoom', null);
    };
  }, [calculateInitialTransform]);

  const getCellColor = useCallback((row: number, col: number) => {
    if (!step) return '#1e3a5f';
    
    const highlighted = step.highlightedCells.find(c => c.row === row && c.col === col);
    if (highlighted) {
      switch (highlighted.type) {
        case 'current': return '#3b82f6';
        case 'computed': return '#10b981';
        case 'path': return '#f59e0b';
      }
    }
    
    // 已填充的单元格
    if (step.gridState[row][col] > 0) {
      return '#1e4a6f';
    }
    
    return '#1e3a5f';
  }, [step]);

  const getCellValue = useCallback((row: number, col: number) => {
    if (!step) return '';
    return step.gridState[row][col] || '';
  }, [step]);

  return (
    <div className="canvas-container" ref={containerRef}>
      <div className="canvas-toolbar">
        <button onClick={resetView} className="reset-btn" title="重置视图">
          ⟲ 重置
        </button>
        <span className="zoom-level">{Math.round(transform.scale * 100)}%</span>
      </div>
      
      <svg ref={svgRef} className="canvas-svg">
        <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}>
          {/* 网格背景 */}
          <rect
            x={-10}
            y={-10}
            width={gridWidth + 20}
            height={gridHeight + 20}
            fill="#0f172a"
            rx={8}
          />
          
          {/* 起点和终点标记 */}
          <text
            x={CELL_SIZE / 2}
            y={-20}
            textAnchor="middle"
            fill="#10b981"
            fontSize={12}
            fontWeight="bold"
          >
            Start
          </text>
          <text
            x={(n - 1) * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2}
            y={gridHeight + 30}
            textAnchor="middle"
            fill="#f59e0b"
            fontSize={12}
            fontWeight="bold"
          >
            Finish
          </text>
          
          {/* 绘制网格单元格 */}
          {Array.from({ length: m }, (_, row) =>
            Array.from({ length: n }, (_, col) => {
              const x = col * (CELL_SIZE + CELL_GAP);
              const y = row * (CELL_SIZE + CELL_GAP);
              const value = getCellValue(row, col);
              const isStart = row === 0 && col === 0;
              const isEnd = row === m - 1 && col === n - 1;
              
              return (
                <g key={`${row}-${col}`}>
                  <rect
                    x={x}
                    y={y}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    fill={getCellColor(row, col)}
                    rx={6}
                    stroke={isStart ? '#10b981' : isEnd ? '#f59e0b' : '#2d4a6f'}
                    strokeWidth={isStart || isEnd ? 2 : 1}
                  />
                  
                  {/* 坐标标签 */}
                  <text
                    x={x + 6}
                    y={y + 14}
                    fill="#64748b"
                    fontSize={9}
                  >
                    ({row},{col})
                  </text>
                  
                  {/* 数值 */}
                  {value !== '' && (
                    <text
                      x={x + CELL_SIZE / 2}
                      y={y + CELL_SIZE / 2 + 6}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize={18}
                      fontWeight="bold"
                    >
                      {value}
                    </text>
                  )}
                </g>
              );
            })
          )}
          
          {/* 绘制箭头标注 */}
          {step?.annotations
            .filter(a => a.type === 'arrow' && a.arrowFrom && a.arrowTo)
            .map(annotation => {
              const from = annotation.arrowFrom!;
              const to = annotation.arrowTo!;
              
              const fromX = from.col * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2;
              const fromY = from.row * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2;
              const toX = to.col * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2;
              const toY = to.row * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2;
              
              // 计算箭头方向
              const dx = toX - fromX;
              const dy = toY - fromY;
              const len = Math.sqrt(dx * dx + dy * dy);
              const unitX = dx / len;
              const unitY = dy / len;
              
              // 调整起点和终点，使箭头不覆盖单元格
              const startX = fromX + unitX * (CELL_SIZE / 2 + 5);
              const startY = fromY + unitY * (CELL_SIZE / 2 + 5);
              const endX = toX - unitX * (CELL_SIZE / 2 + 5);
              const endY = toY - unitY * (CELL_SIZE / 2 + 5);
              
              return (
                <g key={annotation.id}>
                  <defs>
                    <marker
                      id={`arrow-${annotation.id}`}
                      markerWidth="10"
                      markerHeight="10"
                      refX="9"
                      refY="3"
                      orient="auto"
                      markerUnits="strokeWidth"
                    >
                      <path d="M0,0 L0,6 L9,3 z" fill="#60a5fa" />
                    </marker>
                  </defs>
                  <line
                    x1={startX}
                    y1={startY}
                    x2={endX}
                    y2={endY}
                    stroke="#60a5fa"
                    strokeWidth={2}
                    markerEnd={`url(#arrow-${annotation.id})`}
                  />
                  {/* 箭头上的文字 */}
                  <text
                    x={(startX + endX) / 2 + (dy > 0 ? -20 : 20)}
                    y={(startY + endY) / 2 + (dx > 0 ? -5 : 5)}
                    fill="#60a5fa"
                    fontSize={10}
                    fontWeight="500"
                  >
                    {annotation.text}
                  </text>
                </g>
              );
            })}
        </g>
      </svg>
      
      {/* 步骤说明 */}
      {step && (
        <div className="step-description">
          <span className="step-number">步骤 {step.stepIndex + 1}</span>
          <span className="step-text">{step.description}</span>
        </div>
      )}
      
      {/* 图例 */}
      <div className="canvas-legend">
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#3b82f6' }}></span>
          <span>当前单元格</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#10b981' }}></span>
          <span>参与计算</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ background: '#f59e0b' }}></span>
          <span>最终结果</span>
        </div>
      </div>
    </div>
  );
}
