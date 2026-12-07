import { expect, test } from '@playwright/test';

const gotoApp = async (page: import('@playwright/test').Page) => page.goto('./');

test('E2E-001 首屏加载与两档桌面空间预算', async ({ page }) => {
  for (const viewport of [{ width: 1920, height: 1080 }, { width: 1366, height: 768 }]) {
    await page.setViewportSize(viewport); await gotoApp(page);
    await expect(page.getByRole('heading', { name: /62\. 不同路径/ })).toBeVisible();
    await expect(page.locator('.canvas-legend')).toBeVisible(); await expect(page.locator('[data-operation]')).toBeVisible();
    await page.screenshot({ path: `test-results/evidence-${viewport.width}x${viewport.height}.png`, fullPage: true });
    if (viewport.width === 1366) {
      await page.emulateMedia({ reducedMotion: 'reduce' }); await page.getByRole('button', { name: '下一步' }).click();
      await expect(page.locator('.step-text')).toContainText('第一列');
      const transitionDuration = await page.locator('.cell-rect').first().evaluate(el => getComputedStyle(el).transitionDuration);
      expect(transitionDuration).toBe('0s'); await page.screenshot({ path: 'test-results/evidence-reduced-motion.png', fullPage: true });
    }
    const m = await page.evaluate(() => {
      const r = (s: string) => document.querySelector(s)!.getBoundingClientRect();
      const h = r('.header'); const i = r('.data-input'); const c = r('.canvas-section'); const s = r('.canvas-svg'); const code = r('.code-section'); const f = r('.playback-controls');
      return { chrome: (h.height + i.height + f.height) / innerHeight, canvas: c.height / innerHeight, svg: s.height / innerHeight, share: c.width / (c.width + code.width), scroll: document.documentElement.scrollHeight > innerHeight, header: h.height };
    });
    expect(m.scroll).toBe(false); expect(m.header).toBeLessThanOrEqual(52); expect(m.chrome).toBeLessThanOrEqual(viewport.height === 768 ? .26 : .22);
    expect(m.canvas).toBeGreaterThanOrEqual(viewport.height === 768 ? .62 : .76); expect(m.svg).toBeGreaterThanOrEqual(viewport.height === 768 ? .5 : .66); expect(m.share).toBeGreaterThanOrEqual(.68);
  }
});

test('E2E-002 题目、Hot100 与 GitHub 链接正确', async ({ page }) => {
  await gotoApp(page); await expect(page.locator('.title-link')).toHaveAttribute('href', 'https://leetcode.cn/problems/unique-paths/');
  await expect(page.locator('.title-link')).toHaveAttribute('target', '_blank');
  await expect(page.locator('.hot100-link')).toHaveAttribute('href', 'https://fuck-algorithm.github.io/leetcode-hot-100/');
  await expect(page.locator('.hot100-link')).toHaveAttribute('target', '_blank');
  await expect(page.locator('.github-link')).toHaveAttribute('href', /github\.com\/fuck-algorithm\/leetcode-62-unique-paths/);
});

test('E2E-003 非法输入不会更新当前动画', async ({ page }) => {
  await gotoApp(page); await page.getByRole('button', { name: '下一步' }).click(); const before = await page.locator('.step-number').innerText();
  await page.getByLabel('行数 m:').fill('101'); await page.getByRole('button', { name: '应用' }).click();
  await expect(page.locator('.error-message')).toBeVisible(); await expect(page.locator('.step-number')).toHaveText(before);
});

test('E2E-004 样例和随机数据更新网格', async ({ page }) => {
  await gotoApp(page); await page.getByRole('button', { name: '示例2: 3×2' }).click(); await expect(page.getByLabel('列数 n:')).toHaveValue('2');
  await expect(page.locator('.layer-nodes > g')).toHaveCount(6); await page.getByRole('button', { name: /随机/ }).click(); await expect(page.locator('.layer-nodes > g')).not.toHaveCount(0);
});

test('E2E-005 代码语言刷新后保留', async ({ page }) => {
  await gotoApp(page); await page.locator('.language-tab').filter({ hasText: 'Python' }).click(); await page.reload();
  await expect(page.locator('.language-tab').filter({ hasText: 'Python' })).toHaveClass(/active/);
});

test('E2E-006 DP 转移同步解说、依赖、焦点和代码', async ({ page }) => {
  await gotoApp(page); for (let i = 0; i < 14; i++) await page.getByRole('button', { name: '下一步' }).click();
  await expect(page.locator('.step-text')).toContainText('互不重叠'); await expect(page.locator('.layer-arrows [data-arrow-id]')).toHaveCount(2);
  await page.screenshot({ path: 'test-results/evidence-dp-transition.png', fullPage: true });
  await expect(page.locator('.layer-nodes rect[data-status="current"]')).toHaveCount(1);
  await expect(page.locator('.layer-nodes rect[data-status="current"]')).toHaveCSS('fill', 'rgb(47, 158, 125)');
  await expect(page.locator('.layer-nodes rect[data-status="compare"]').first()).toHaveCSS('fill', 'rgb(232, 176, 75)');
  await expect(page.locator('.variables-panel')).toContainText('上方路径数');
  await expect(page.locator('.code-line.highlighted')).toHaveCount(5);
});

test('E2E-007 Left/Right/Space/R 快捷键生效', async ({ page }) => {
  await gotoApp(page); await page.keyboard.press('ArrowRight'); await expect(page.locator('.step-number')).toContainText('2');
  await page.keyboard.press('ArrowLeft'); await expect(page.locator('.step-number')).toContainText('1');
  await page.keyboard.press('Space'); await expect(page.getByRole('button', { name: '暂停' })).toBeVisible(); await page.keyboard.press('Space');
  await page.keyboard.press('r'); await expect(page.locator('.step-number')).toContainText('1');
});

test('E2E-008 进度条跳转到结尾', async ({ page }) => {
  await gotoApp(page); const box = await page.locator('.progress-bar').boundingBox(); await page.mouse.click(box!.x + box!.width - 2, box!.y + box!.height / 2);
  await expect(page.locator('.step-info')).toContainText('23');
});

test('E2E-009 画布缩放后网格稳定', async ({ page }) => {
  await gotoApp(page); const id = await page.locator('[data-node-id]').first().getAttribute('data-node-id');
  await page.locator('.canvas-svg').hover(); await page.mouse.wheel(0, -400); await expect(page.locator('.zoom-level')).not.toHaveText('150%');
  await expect(page.locator('[data-node-id]').first()).toHaveAttribute('data-node-id', id!);
});

test('E2E-010 思路弹窗可打开关闭', async ({ page }) => {
  await gotoApp(page); await page.getByRole('button', { name: '算法思路' }).click(); const dialog = page.getByRole('dialog', { name: '算法思路' });
  await expect(dialog).toBeVisible(); await page.keyboard.press('Escape'); await expect(dialog).toBeHidden();
});

test('E2E-011 单解法演示重置不串状态', async ({ page }) => {
  await gotoApp(page); await page.getByRole('button', { name: '下一步' }).click(); await page.locator('.playback-controls .reset-btn').click();
  await expect(page.locator('.step-number')).toContainText('1'); await expect(page.locator('.canvas-section')).toHaveCount(1);
});

test('E2E-012 社群二维码保持原比例显示', async ({ page }) => {
  await gotoApp(page); await page.locator('.wechat-float').hover(); const image = page.locator('.qr-popup img'); await expect(image).toBeVisible();
  const ratios = await image.evaluate(el => { const image = el as HTMLImageElement; const box = image.getBoundingClientRect(); return { rendered: box.width / box.height, source: image.naturalWidth / image.naturalHeight }; });
  expect(Math.abs(ratios.rendered - ratios.source)).toBeLessThan(.02);
});

test('E2E-013 速度偏好刷新后保留', async ({ page }) => {
  await gotoApp(page); await page.getByRole('button', { name: /速度/ }).click();
  await page.locator('.speed-option').filter({ hasText: '2x' }).click({ force: true }); await page.reload();
  await expect(page.getByRole('button', { name: '2x 速度' })).toBeVisible();
});

test('E2E-014 Star 文本是数字且链接新标签打开', async ({ page }) => {
  await gotoApp(page); await expect(page.locator('.github-link')).toContainText(/\d+/); await expect(page.locator('.github-link')).toHaveAttribute('target', '_blank');
});

test('E2E-015 样式没有紫色主题 token', async ({ page }) => {
  await gotoApp(page); const styles = await page.locator('link[rel="stylesheet"]').evaluateAll(nodes => Promise.all(nodes.map(async node => fetch((node as HTMLLinkElement).href).then(response => response.text()))));
  expect(styles.join('\n').toLowerCase()).not.toMatch(/purple|violet|#c792ea/);
});
