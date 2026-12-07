# 测试计划

- 单元层：DP 结果、单行/列边界、合法/非法输入、随机输入、四语言语义锚点及代码行范围。
- E2E 层：`tests/e2e/acceptance.spec.ts` 按 E2E-001～015 验证尺寸、链接、输入、语言、状态同步、键盘、进度、画布、弹窗、解法隔离、二维码、速度、Star、主题色。
- 浏览器：Playwright Chromium；失败保留截图与 trace。视口包括 1920×1080、1366×768。
- 命令：`npm run test:coverage`、`npm run test:e2e`；发布前额外跑 `npm run qa:full`。
