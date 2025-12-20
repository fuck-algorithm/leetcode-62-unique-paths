# Design Document

## Overview

本设计文档描述如何将现有的算法可视化界面改造成卡哇伊（可爱）风格。主要改动包括：添加可爱的角色图标、使用粉彩配色方案、添加平滑动画效果、以及整体UI风格的温暖化处理。

设计理念参考了日本可爱文化（Kawaii Culture），强调圆润的形状、柔和的颜色、以及友好的视觉元素，让用户在学习算法时感到轻松愉快。

## Architecture

### 组件层次结构

```
App
├── Header (卡哇伊风格标题栏)
├── DataInput (圆润输入框)
├── Main Content
│   ├── CodePanel (柔和代码面板)
│   └── Canvas (可爱画布)
│       ├── KawaiiRobot (机器人角色)
│       ├── KawaiiStar (星星终点)
│       └── Grid Cells (粉彩单元格)
├── PlaybackControls (可爱播放控件)
└── WeChatFloat (保持不变)
```

### 样式架构

```
styles/
├── kawaii-theme.css      # 全局卡哇伊主题变量
├── animations.css        # 动画定义
└── components/
    ├── Canvas.css        # 画布样式更新
    ├── PlaybackControls.css
    └── CodePanel.css
```

## Components and Interfaces

### 1. KawaiiRobot 组件

```typescript
interface KawaiiRobotProps {
  x: number;           // SVG x 坐标
  y: number;           // SVG y 坐标
  size: number;        // 图标大小
  isAnimating: boolean; // 是否播放动画
}
```

机器人将使用 SVG 绘制，包含：
- 圆润的身体轮廓
- 可爱的表情（大眼睛、微笑）
- 小天线装饰
- 弹跳动画效果

### 2. KawaiiStar 组件

```typescript
interface KawaiiStarProps {
  x: number;           // SVG x 坐标
  y: number;           // SVG y 坐标
  size: number;        // 图标大小
  isFinished: boolean; // 是否到达终点（触发闪烁）
}
```

星星将使用 SVG 绘制，包含：
- 五角星形状
- 渐变填充
- 闪烁/发光动画

### 3. 颜色主题接口

```typescript
interface KawaiiTheme {
  // 背景色
  background: string;        // #FFF5F5 (温暖的浅粉色)
  
  // 网格颜色
  cellLight: string;         // #E8F4FD (浅蓝色)
  cellDark: string;          // #FCE4EC (浅粉色)
  
  // 高亮颜色
  highlightCurrent: string;  // #90CAF9 (柔和蓝)
  highlightComputed: string; // #A5D6A7 (柔和绿)
  highlightPath: string;     // #FFCC80 (柔和橙)
  
  // 文字颜色
  textPrimary: string;       // #5D4E60 (温暖灰紫)
  textSecondary: string;     // #8E99A4 (柔和灰)
  
  // 按钮颜色
  buttonPrimary: string;     // #FFB6C1 (浅粉红)
  buttonSecondary: string;   // #B2EBF2 (浅青色)
}
```

## Data Models

### 动画状态模型

```typescript
interface AnimationState {
  robotBounce: boolean;      // 机器人弹跳状态
  starSparkle: boolean;      // 星星闪烁状态
  cellTransitions: Map<string, CellTransition>; // 单元格过渡状态
}

interface CellTransition {
  fromColor: string;
  toColor: string;
  progress: number;  // 0-1
}
```

### 主题配置模型

```typescript
interface ThemeConfig {
  mode: 'kawaii' | 'classic';  // 支持主题切换
  colors: KawaiiTheme;
  animations: {
    duration: number;          // 默认动画时长 (ms)
    easing: string;            // 缓动函数
  };
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Robot icon position

*For any* canvas render with grid dimensions m and n, the robot icon SHALL be positioned at grid coordinates (0, 0), which corresponds to the top-left cell of the grid.

**Validates: Requirements 1.1**

### Property 2: Star icon position

*For any* canvas render with grid dimensions m and n where m >= 1 and n >= 1, the star icon SHALL be positioned at grid coordinates (m-1, n-1), which corresponds to the bottom-right cell of the grid.

**Validates: Requirements 2.1**

### Property 3: Cell highlight colors match type

*For any* cell that is highlighted with a specific type (current, computed, or path), the cell's fill color SHALL match the corresponding pastel color defined in the theme:
- "current" type → soft blue pastel (#90CAF9)
- "computed" type → soft green pastel (#A5D6A7)  
- "path" type → soft orange pastel (#FFCC80)

**Validates: Requirements 3.2, 3.3, 3.4**

### Property 4: Checkerboard pattern alternation

*For any* grid with dimensions m and n, cells at positions where (row + col) is even SHALL have one pastel shade, and cells where (row + col) is odd SHALL have a different complementary pastel shade, creating a consistent checkerboard pattern.

**Validates: Requirements 3.5**

## Error Handling

### 图标加载失败

如果 SVG 图标无法渲染，系统将：
1. 回退到简单的圆形/星形几何图形
2. 保持功能完整性
3. 在控制台记录警告信息

### 动画性能问题

如果检测到动画卡顿：
1. 自动降低动画复杂度
2. 减少同时进行的动画数量
3. 提供关闭动画的选项

### 主题加载失败

如果主题 CSS 加载失败：
1. 回退到默认深色主题
2. 确保功能不受影响

## Testing Strategy

### 单元测试

使用 Vitest 进行单元测试：

1. **颜色工具函数测试**
   - 测试 `getCellColor` 函数返回正确的粉彩颜色
   - 测试棋盘格颜色计算逻辑

2. **位置计算测试**
   - 测试机器人位置计算
   - 测试星星位置计算

### 属性测试

使用 fast-check 进行属性测试：

1. **Property 1 测试**: 验证机器人始终在 (0,0) 位置
2. **Property 2 测试**: 验证星星始终在 (m-1, n-1) 位置
3. **Property 3 测试**: 验证高亮颜色与类型匹配
4. **Property 4 测试**: 验证棋盘格图案的一致性

每个属性测试将运行至少 100 次迭代。

测试文件命名格式：`*.test.ts` 或 `*.spec.ts`

属性测试注释格式：
```typescript
// **Feature: kawaii-ui-enhancement, Property {number}: {property_text}**
```

### 视觉回归测试

建议使用 Playwright 或 Storybook 进行视觉回归测试，确保 UI 改动符合预期。

## Implementation Notes

### SVG 图标实现

机器人和星星将直接在 Canvas 组件中使用 SVG 元素绘制，而不是引入外部图片文件，这样可以：
- 保持矢量清晰度
- 方便动画控制
- 减少网络请求

### CSS 变量使用

所有颜色将定义为 CSS 变量，便于主题切换：

```css
:root {
  --kawaii-bg: #FFF5F5;
  --kawaii-cell-light: #E8F4FD;
  --kawaii-cell-dark: #FCE4EC;
  /* ... */
}
```

### 动画实现

使用 CSS transitions 和 keyframe animations：
- 简单过渡使用 CSS transition
- 复杂动画使用 @keyframes
- 避免 JavaScript 动画以提高性能
