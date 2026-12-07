# LeetCode 62 动画规格

## 可观察状态
- 主结构：`dp[r][c]` 网格，稳定身份 `cell-r-c`，坐标按行列固定间距计算。
- 标量：当前行列、上方/左侧贡献、已填格数、最终路径数。
- 代码锚点：`init`、`firstCol`、`firstRow`、`fill`、`result`，由公共语义锚点分别映射到 Java/Python/Go/JavaScript 行。

## 步骤规划

| 阶段 | operation | 焦点与转移 |
| --- | --- | --- |
| 初始 | init | 网格整体，说明 `dp` 含义 |
| 边界列 | init | 单格当前，唯一来源为上方 |
| 边界行 | init | 单格当前，唯一来源为左侧 |
| 内部格 | compare | 一个 current + 上/左两个 compare，合并互斥路线 |
| 结束 | done | 终点格显示最终答案 |

所有步骤有快照、代码锚点和因果解说；未计算格保持棋盘底色，旧焦点保留已计算状态。

## 坐标、ID 与运动
- 网格身份由 `cell-r-c` 决定；改变 m/n 只增删相应节点。
- D3 分层 `layer-nodes` / `layer-arrows`，节点 React keyed identity 稳定，箭头按 `annotation.id` keyed join，enter/update/exit 分别显现、更新、淡出清除。
- 1x 停留 1000ms，格状态过渡 ≤240ms，箭头 ≤180ms；倍速线性缩短。
- `prefers-reduced-motion` 时 JS 时长归零，并禁用 CSS 动效；信息仍更新。

## 状态图例和教学层
- 常驻 `current/compare/visited/done` 四状态图例，状态以颜色、描边、虚线共同表达。
- 每帧唯一 current（初始说明帧无 current）；DP 转移最多两个 compare。
- 操作徽标、步骤解说、已填格数和坐标/结果常驻；箭头标注方向及贡献值。

## 证据
- `tests/unit.test.ts` 覆盖样例结果、边界输入、随机输入及四语言锚点有效范围。
- `tests/e2e/acceptance.spec.ts` 覆盖步骤联动、稳定 ID、两条依赖箭头、空间比例与 reduced-motion 相关呈现。
