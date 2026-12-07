import { useRef, useEffect, useCallback, useState } from 'react';
import * as d3 from 'd3';
import type { AlgorithmStep } from '../../types';
import { RobotIcon } from './RobotIcon';
import { StarIcon } from './StarIcon';
import './Canvas.css';

interface CanvasProps {
  step: AlgorithmStep | null;
  m: number;
  n: number;
  speed: number;
}

const CELL_SIZE = 60;
const CELL_GAP = 4;
const PADDING = 80;
const MOTION = { cell: 240, arrow: 180, dwell: 1000 };
const ARROW_MARKER_ID = 'dp-arrow-head';
type ArrowDatum = NonNullable<AlgorithmStep['annotations'][number]['arrowFrom']> & {
  id: string;
  text: string;
  to: NonNullable<AlgorithmStep['annotations'][number]['arrowTo']>;
};

function removeAfterFade(selection: d3.Selection<SVGGElement, ArrowDatum, SVGGElement, unknown>, duration: number) {
  selection.interrupt('exit').transition('exit').duration(duration).style('opacity', 0)
    .on('end', function () { d3.select(this).remove(); });
}

function renderArrows(svg: SVGSVGElement, annotations: AlgorithmStep['annotations'], duration: number) {
  const arrows: ArrowDatum[] = annotations.flatMap(annotation => annotation.type === 'arrow' && annotation.arrowFrom && annotation.arrowTo
    ? [{ id: annotation.id, text: annotation.text, ...annotation.arrowFrom, to: annotation.arrowTo }]
    : []);
  const layer = d3.select(svg).select<SVGGElement>('.layer-arrows');
  const join = layer.selectAll<SVGGElement, ArrowDatum>('g.arrow-annotation').data(arrows, datum => datum.id);
  layer.selectAll<SVGGElement, ArrowDatum>('g.arrow-annotation').interrupt('state');
  removeAfterFade(join.exit(), duration * 0.75);
  const enter = join.enter().append('g').attr('class', 'arrow-annotation').attr('data-arrow-id', datum => datum.id).style('opacity', 0);
  enter.append('path').attr('class', 'arrow-shadow').attr('fill', 'none').attr('stroke', '#000').attr('stroke-opacity', 0.12).attr('stroke-width', 5).attr('stroke-linecap', 'round');
  enter.append('path').attr('class', 'arrow-line').attr('fill', 'none').attr('stroke', '#18765a').attr('stroke-width', 3).attr('stroke-linecap', 'round').attr('marker-end', `url(#${ARROW_MARKER_ID})`);
  enter.append('text').attr('class', 'arrow-label').attr('fill', '#135b47').attr('font-size', 11).attr('font-weight', 700)
    .attr('paint-order', 'stroke').attr('stroke', '#f8fafc').attr('stroke-width', 4).attr('stroke-linejoin', 'round');
  const merged = enter.merge(join);
  merged.interrupt('exit').attr('data-arrow-id', datum => datum.id);
  merged.selectAll<SVGPathElement, ArrowDatum>('path').transition('state').duration(duration * 0.75)
    .attr('d', datum => arrowGeometry(datum).path);
  merged.select<SVGTextElement>('text.arrow-label').text(datum => datum.text)
    .attr('x', datum => arrowGeometry(datum).tx).attr('y', datum => arrowGeometry(datum).ty);
  merged.transition('state').duration(duration * 0.75).style('opacity', 1);
}

function arrowGeometry(datum: ArrowDatum) {
  const fromX = datum.col * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2;
  const fromY = datum.row * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2;
  const toX = datum.to.col * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2;
  const toY = datum.to.row * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2;
  const dx = toX - fromX; const dy = toY - fromY; const length = Math.hypot(dx, dy) || 1;
  const ux = dx / length; const uy = dy / length; const radius = CELL_SIZE / 2 + 5;
  const x1 = fromX + ux * radius; const y1 = fromY + uy * radius;
  const x2 = toX - ux * radius; const y2 = toY - uy * radius;
  const vertical = Math.abs(dy) > Math.abs(dx);
  const offset = vertical ? 36 : 31;
  const cx = (x1 + x2) / 2 + (vertical ? offset : 0);
  const cy = (y1 + y2) / 2 + (vertical ? 0 : -offset);
  return {
    path: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}`,
    tx: cx + (vertical ? 26 : (dy > 0 ? -12 : 12)),
    ty: cy + (vertical ? (dy > 0 ? -8 : 16) : -12),
  };
}

const COLORS = {
  checkerboardLight: '#e8f4fc', checkerboardDark: '#d0e8f7', gridBackground: '#f8fafc',
  cellBorder: '#cbd5e1', current: '#2f9e7d', compare: '#e8b04b',
  visited: '#9ad3c2', done: '#18765a', startLabel: '#10b981', finishLabel: '#f59e0b',
};

function cellStatus(step: AlgorithmStep | null, row: number, col: number) {
  const focus = step?.highlightedCells.find(cell => cell.row === row && cell.col === col);
  if (focus?.type === 'path') return 'done';
  if (focus?.type === 'current') return 'current';
  if (focus?.type === 'computed') return 'compare';
  if (step && step.gridState[row]?.[col] !== 0) return 'visited';
  return 'idle';
}

// 获取棋盘格基础颜色
function getCheckerboardColor(row: number, col: number): string {
  return (row + col) % 2 === 0 ? COLORS.checkerboardLight : COLORS.checkerboardDark;
}

export function Canvas({ step, m, n, speed }: CanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });

  const updateMs = useCallback((speed = 1, duration = MOTION.cell) => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 0;
    return Math.min(duration, MOTION.dwell * 0.55) / speed;
  }, []);

  useEffect(() => {
    if (!svgRef.current) return;
    const duration = updateMs(speed);
    const svg = d3.select(svgRef.current);
    svg.selectAll('.layer-nodes > g, .layer-nodes rect.cell-rect, .layer-arrows > g').interrupt('state');
    const cells = svg.selectAll<SVGGElement, unknown>('.layer-nodes > g');
    cells.select<SVGRectElement>('rect.cell-rect').transition('state').duration(duration).ease(d3.easeCubicOut)
      .style('fill', function () {
        const status = this.dataset.status;
        return status === 'current' ? COLORS.current : status === 'compare' ? COLORS.compare
          : status === 'visited' ? COLORS.visited : status === 'done' ? COLORS.done : this.dataset.checker === 'light' ? COLORS.checkerboardLight : COLORS.checkerboardDark;
      });
  }, [step, speed, updateMs]);

  useEffect(() => {
    if (!svgRef.current) return;
    renderArrows(svgRef.current, step?.annotations ?? [], updateMs(speed, MOTION.arrow));
  }, [step, speed, updateMs]);

  const gridWidth = n * (CELL_SIZE + CELL_GAP) - CELL_GAP;
  const gridHeight = m * (CELL_SIZE + CELL_GAP) - CELL_GAP;

  // 计算初始缩放以适应容器
  const calculateInitialTransform = useCallback(() => {
    if (!containerRef.current) return { x: 0, y: 0, scale: 1 };
    
    const containerWidth = containerRef.current.clientWidth;
    const containerHeight = containerRef.current.clientHeight;
    
    const scaleX = (containerWidth - PADDING * 2) / gridWidth;
    const scaleY = (containerHeight - PADDING * 2) / gridHeight;
    const scale = Math.min(scaleX, scaleY, 3);
    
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
        <defs>
          {/* Star glow filter */}
          <filter id="starGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <marker id={ARROW_MARKER_ID} markerWidth="10" markerHeight="10" refX="8" refY="4" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,8 L10,4 z" fill="#18765a" />
          </marker>
        </defs>
        <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}>
          <g className="layer-background">
          {/* 网格背景 */}
          <rect
            x={-10}
            y={-10}
            width={gridWidth + 20}
            height={gridHeight + 20}
            fill={COLORS.gridBackground}
            rx={8}
            stroke={COLORS.cellBorder}
            strokeWidth={1}
          />
          
          {/* 起点和终点标记 */}
          <text
            x={CELL_SIZE / 2}
            y={-25}
            textAnchor="middle"
            fill={COLORS.startLabel}
            fontSize={12}
            fontWeight="bold"
          >
            Start
          </text>
          <text
            x={(n - 1) * (CELL_SIZE + CELL_GAP) + CELL_SIZE / 2}
            y={gridHeight + 35}
            textAnchor="middle"
            fill={COLORS.finishLabel}
            fontSize={12}
            fontWeight="bold"
          >
            Finish
          </text>
          
          </g>
          <g className="layer-nodes">
          {/* 绘制网格单元格 */}
          {Array.from({ length: m }, (_, row) =>
            Array.from({ length: n }, (_, col) => {
              const x = col * (CELL_SIZE + CELL_GAP);
              const y = row * (CELL_SIZE + CELL_GAP);
              const value = getCellValue(row, col);
              const isStart = row === 0 && col === 0;
              const isEnd = row === m - 1 && col === n - 1;
              
              return (
                <g key={`cell-${row}-${col}`} data-node-id={`cell-${row}-${col}`}>
                  <rect
                    data-checker={getCheckerboardColor(row, col) === COLORS.checkerboardLight ? 'light' : 'dark'}
                    x={x}
                    y={y}
                    width={CELL_SIZE}
                    height={CELL_SIZE}
                    rx={6}
                    stroke={isStart ? COLORS.startLabel : isEnd ? COLORS.finishLabel : COLORS.cellBorder}
                    strokeWidth={isStart || isEnd ? 2 : 1}
                    data-status={cellStatus(step, row, col)}
                    className={`cell-rect status-${cellStatus(step, row, col)}`}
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
                      fill="#1e293b"
                      fontSize={18}
                      fontWeight="bold"
                      className="cell-value"
                    >
                      {value}
                    </text>
                  )}
                  
                  {/* 起点机器人 */}
                  {isStart && (
                    <g transform={`translate(${x + CELL_SIZE / 2 - 24}, ${y - 45})`}>
                      <RobotIcon size={48} animate={true} />
                    </g>
                  )}
                  
                  {/* 终点星星 */}
                  {isEnd && (
                    <g transform={`translate(${x + CELL_SIZE / 2 - 18}, ${y + CELL_SIZE + 5})`}>
                      <StarIcon size={36} pulse={step?.stepIndex === (step?.gridState?.length ?? 0) * (step?.gridState?.[0]?.length ?? 0) - 1} />
                    </g>
                  )}
                </g>
              );
            })
          )}
          
          </g>
          <g className="layer-arrows" />
        </g>
      </svg>

      {step && (
        <div className="step-description">
          <span className="step-number">第 {step.stepIndex + 1} 步</span>
          <span className="operation-badge" data-operation={step.operation}>{step.operation === 'compare' ? '汇合' : step.operation === 'done' ? '完成' : '初始化'}</span>
          <span className="step-text" aria-live="polite">{step.narration}</span>
          <div className="step-metrics">
            <span>已填 {String(step.variables.filled ?? 0)} 格</span>
            {step.currentCell && <span>位置 ({step.currentCell.row},{step.currentCell.col})</span>}
            {step.variables.result !== undefined && <span>答案 {String(step.variables.result)}</span>}
          </div>
        </div>
      )}

      <div className="canvas-legend" aria-label="网格状态图例">
        <div className="legend-item"><span className="legend-color status-current" /><span>当前格</span></div>
        <div className="legend-item"><span className="legend-color status-compare" /><span>依赖格</span></div>
        <div className="legend-item"><span className="legend-color status-visited" /><span>已计算</span></div>
        <div className="legend-item"><span className="legend-color status-done" /><span>答案</span></div>
      </div>
    </div>
  );
}
