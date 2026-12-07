import { chromium } from 'playwright';

const browser = await chromium.launch({ headless: true, executablePath: '/snap/bin/chromium', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
await page.goto('http://127.0.0.1:30001/leetcode-62-unique-paths/', { waitUntil: 'networkidle' });
await page.getByRole('heading', { name: /62\. 不同路径/ }).waitFor({ timeout: 15000 });
const operation = page.locator('[data-operation]');
await operation.waitFor();
const initial = await operation.getAttribute('data-operation');
const ids = await page.locator('[data-node-id]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-node-id')));
await page.keyboard.press('ArrowRight');
await page.waitForTimeout(50);
const next = await operation.getAttribute('data-operation');
let stepNarration = await page.locator('.step-text').innerText();
for (let step = 0; step < 12; step++) {
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(20);
}
const transitionNarration = await page.locator('.step-text').innerText();
const transitionArrows = await page.locator('.layer-arrows [data-arrow-id]').count();
const idsBefore = await page.locator('[data-node-id]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-node-id')));
await page.keyboard.press('ArrowRight');
const idsAfter = await page.locator('[data-node-id]').evaluateAll(nodes => nodes.map(node => node.getAttribute('data-node-id')));
const metrics = await page.locator('.step-metrics').innerText();
const legendCount = await page.locator('.canvas-legend .legend-item').count();
const svgCount = await page.locator('.layer-nodes > g').count();
const focusCount = await page.locator('.layer-nodes > g[data-node-id] > rect[data-status="current"]').count();
await page.screenshot({ path: '/tmp/leetcode62-animation-smoke.png', fullPage: true });
console.log(JSON.stringify({ initial, next, stepNarration, transitionNarration, transitionArrows, metrics, legendCount, svgCount, stableIdsAcrossSteps: JSON.stringify(idsBefore) === JSON.stringify(idsAfter), focusCount, errors }, null, 2));
if (initial !== 'init' || next !== 'init' || !stepNarration.includes('只能从上方走来') || transitionArrows !== 2 || !transitionNarration.includes('互不重叠') || legendCount !== 4 || focusCount !== 1 || JSON.stringify(idsBefore) !== JSON.stringify(idsAfter) || errors.length) process.exitCode = 1;
await browser.close();
