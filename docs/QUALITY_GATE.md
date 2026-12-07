# 质量门禁

## 本地阻断命令

1. `npm run lint`：ESLint 零错误。
2. `npm run type-check`：TypeScript 项目引用检查通过。
3. `npm run build`：Vite 生产构建成功，Pages base path 正确。
4. `npm run test:coverage`：算法与分镜覆盖率 lines/functions ≥60%、branches ≥50%。
5. `npm run test:e2e`：Chromium 15 项验收全通过。

任一命令非零退出均阻断发布，不跳过测试或吞掉失败。`npm run qa:full` 串行执行上述五项。
