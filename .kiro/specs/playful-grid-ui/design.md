# Design Document: Playful Grid UI

## Overview

本设计文档描述如何为 LeetCode 62 Unique Paths 算法可视化工具的网格界面增添趣味性元素。主要改进包括：在起点添加可爱的机器人角色、在终点添加星星图标、实现棋盘格样式的网格背景，以及添加流畅的动画效果。

## Architecture

### 组件结构

```
Canvas/
├── Canvas.tsx          # 主画布组件（修改）
├── Canvas.css          # 样式文件（修改）
├── RobotIcon.tsx       # 机器人 SVG 组件（新增）
├── StarIcon.tsx        # 星星 SVG 组件（新增）
└── index.ts            # 导出文件
```

### 数据流

```mermaid
graph TD
    A[App.tsx] -->|step, m, n| B[Canvas.tsx]
    B --> C[Grid Cells]
    B --> D[RobotIcon]
    B --> E[StarIcon]
    C -->|checkerboard colors| F[Cell Rendering]
    D -->|position 0,0| G[Start Position]
    E -->|position m-1,n-1| H[End Position]
```

## Components and Interfaces

### RobotIcon Component

```typescript
interface RobotIconProps {
  size?: number;        // 图标尺寸，默认 48
  className?: string;   // 额外的 CSS 类名
  animate?: boolean;    // 是否启用弹跳动画
}

export function RobotIcon({ size = 48, className, animate = true }: RobotIconProps): JSX.Element;
```

### StarIcon Component

```typescript
interface StarIconProps {
  size?: number;        // 图标尺寸，默认 36
  className?: string;   // 额外的 CSS 类名
  pulse?: boolean;      // 是否启用脉冲动画
}

export function StarIcon({ size = 36, className, pulse = false }: StarIconProps): JSX.Element;
```

### Canvas Component Updates

```typescript
// 新增的辅助函数
function getCheckerboardColor(row: number, col: number): string;
function getCellBaseColor(row: number, col: number, isHighlighted: boolean): string;
```

## Data Models

### Color Palette

```typescript
const COLORS = {
  // 棋盘格颜色
  checkerboardLight: '#e8f4fc',    // (row + col) % 2 === 0
  checkerboardDark: '#d0e8f7',     // (row + col) % 2 === 1
  
  // 高亮颜色（保持现有）
  highlightCurrent: '#3b82f6',
  highlightComputed: '#10b981',
  highlightPath: '#f59e0b',
  
  // 标签颜色
  startLabel: '#10b981',
  finishLabel: '#f59e0b',
  
  // 背景
  gridBackground: '#f8fafc',
  cellBorder: '#cbd5e1',
};
```

### Animation Timing

```typescript
const ANIMATION = {
  valueFadeIn: 250,           // ms - 数值淡入
  colorTransition: 200,       // ms - 颜色过渡
  robotBounce: 600,           // ms - 机器人弹跳
  starPulse: 1500,            // ms - 星星脉冲周期
};
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Robot visibility across all steps
*For any* algorithm step sequence and grid configuration, the Robot icon SHALL always be visible at position (0,0) regardless of the current step index.
**Validates: Requirements 1.2**

### Property 2: Proportional scaling of icons
*For any* zoom scale factor applied to the grid, both the Robot and Star icons SHALL scale by the same factor as the grid cells, maintaining their relative size to cells.
**Validates: Requirements 1.4, 2.4**

### Property 3: Checkerboard pattern correctness
*For any* grid of size m×n, a cell at position (row, col) SHALL have color #e8f4fc if (row + col) is even, and color #d0e8f7 if (row + col) is odd, when not highlighted.
**Validates: Requirements 3.1, 3.2, 3.3**

### Property 4: Highlight color precedence
*For any* cell that is both part of the checkerboard pattern and currently highlighted, the highlight color SHALL be displayed instead of the checkerboard base color.
**Validates: Requirements 3.4**

### Property 5: Text contrast accessibility
*For any* text label displayed on the grid, the contrast ratio between the text color and its background SHALL be at least 4.5:1.
**Validates: Requirements 5.2**

## Error Handling

| 场景 | 处理方式 |
|------|----------|
| SVG 图标加载失败 | 使用 emoji 作为 fallback（🤖 和 ⭐） |
| 动画性能问题 | 提供 `prefers-reduced-motion` 媒体查询支持 |
| 极小网格 (1×1) | 机器人和星星重叠时，星星显示在机器人上方 |

## Testing Strategy

### Unit Testing

使用 Vitest 进行单元测试：

1. **RobotIcon 组件测试**
   - 验证默认尺寸渲染
   - 验证自定义尺寸渲染
   - 验证动画类名应用

2. **StarIcon 组件测试**
   - 验证默认尺寸渲染
   - 验证脉冲动画状态

3. **颜色计算函数测试**
   - 验证 `getCheckerboardColor` 返回正确颜色
   - 验证高亮颜色覆盖逻辑

### Property-Based Testing

使用 fast-check 进行属性测试：

1. **棋盘格模式属性测试**
   - 生成随机 (row, col) 坐标
   - 验证颜色分配符合 (row + col) % 2 规则

2. **缩放比例属性测试**
   - 生成随机缩放因子
   - 验证图标尺寸与网格单元格成比例

3. **对比度属性测试**
   - 生成所有文本/背景颜色组合
   - 验证对比度 ≥ 4.5:1

### Integration Testing

1. 验证 Canvas 组件正确渲染机器人和星星
2. 验证动画在步骤变化时正确触发
3. 验证缩放和拖拽功能与新元素兼容
