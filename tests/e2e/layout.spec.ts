import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { btn, expect, PATHS, test } from './helpers';

/** Looks for sideways scroll, clipped or tiny controls, and labels or markers that touch. */
const audit = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  const vw = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > vw) out.push(`sideways scroll ${document.documentElement.scrollWidth}`);
  const name = (e: Element) => (e.getAttribute('aria-label') || e.textContent || e.className).trim().slice(0, 40);
  const box = (e: Element) => e.getBoundingClientRect();
  for (const e of document.querySelectorAll('button, .btn, .modes button, .filters a, input:not([type=radio]), summary, .trail-dots a')) {
    const r = box(e);
    if (!r.width || !(e as HTMLElement).checkVisibility({ opacityProperty: true })) continue;
    if (r.left < -1 || r.right > vw + 1) out.push(`off screen: ${name(e)}`);
    if (r.height < 43.5 || r.width < 43.5) out.push(`small ${r.width.toFixed(0)}x${r.height.toFixed(0)}: ${name(e)}`);
    // The pulse ring around a round marker counts as overflow, so only text buttons are measured.
    if (e.scrollWidth > e.clientWidth + 2 && e.matches('button, .btn') && !e.matches('.hotspot:not(.pin)')) out.push(`text spills: ${name(e)}`);
  }
  for (const stage of document.querySelectorAll('.stage')) {
    const s = box(stage);
    const items = [...stage.querySelectorAll('.tag, .hotspot, .stage-note')];
    items.forEach((a, i) => {
      const A = box(a);
      if (A.left < s.left - 1 || A.right > s.right + 1 || A.top < s.top - 1 || A.bottom > s.bottom + 1) out.push(`clipped by scene: ${name(a)}`);
      for (const b of items.slice(i + 1)) {
        const B = box(b);
        const x = Math.min(A.right, B.right) - Math.max(A.left, B.left), y = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
        if (x > 2 && y > 2) out.push(`overlap ${x.toFixed(0)}x${y.toFixed(0)}: ${name(a)} / ${name(b)}`);
      }
    });
  }
  return out;
});

const STAGES: Record<string, (string | RegExp)[]> = {
  W1: ['1996', '2007', '2011', 'Build a pipeline', 'Create a waterway', 'Compare side by side'],
  W2: ['Make it rain', 'Look under the path', 'Next step', 'Next step', 'Look at the aerator'],
  W3: ['Lift the Eco-Deck'],
  N1: ['Trace the sheltered walk'],
  N2: ['Go to the residential block', 'Look inside the block', 'Reveal the waste route', 'Next step', 'Next step', 'See the whole route'],
  N3: ['Walk to Northshore Plaza II', 'Find the pond'],
};
// 720 px stands for a 1440 px window at 200% zoom, 320 px for 400% zoom on a 1280 px window.
const SIZES = [[360, 740], [768, 1024], [1440, 900], [720, 450], [320, 640], [1100, 800]] as const;

for (const [width, height] of SIZES) {
  test.describe(`A8 ${width}px`, () => {
    test.use({ viewport: { width, height }, contextOptions: { reducedMotion: 'reduce' } });
    test('town and pages', async ({ page }) => {
      for (const path of ['./', './#/notes', './#/compare', './#/worksheet/northshore']) {
        await page.goto(path);
        await expect(page.locator('#top')).toBeVisible();
        expect(await audit(page), path).toEqual([]);
      }
    });
    for (const [id, acts] of Object.entries(STAGES)) {
      test(`${id} in every state`, async ({ page }) => {
        await page.goto(`./#/stop/${id}`);
        await expect(page.locator('.stage svg').first()).toHaveAttribute('viewBox');
        const found: string[] = (await audit(page)).map((x) => `start: ${x}`);
        for (const a of acts) { await btn(page, a).click(); found.push(...(await audit(page)).map((x) => `${a}: ${x}`)); }
        for (const stop of id === 'N1' ? await page.locator('.route button').all() : []) { await stop.click(); found.push(...(await audit(page)).map((x) => `route: ${x}`)); }
        expect(found).toEqual([]);
      });
    }
  });
}

test.describe('accessibility scan', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });
  const scan = async (page: Page) => (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 4).join(' | ')}`);
  for (const path of ['', '#/notes', '#/compare', '#/worksheet/waterway']) test(`page ${path || 'town'}`, async ({ page }) => { await page.goto(`./${path}`); expect(await scan(page)).toEqual([]); });
  for (const id of Object.keys(PATHS)) test(`stop ${id}, before and after`, async ({ page }) => {
    await page.goto(`./#/stop/${id}?mode=educator`);
    if (await btn(page, 'We’re ready to find out').count()) await btn(page, 'We’re ready to find out').click();
    expect(await scan(page)).toEqual([]);
    if (id === 'N2') { await btn(page, 'Go to the residential block').click(); await btn(page, 'Look inside the block').click(); await btn(page, 'We’re ready to find out').click(); await btn(page, 'Reveal the waste route').click(); await btn(page, 'Next step').click(); await btn(page, 'Next step').click(); }
    else if (id === 'N3') { await btn(page, 'Walk to Northshore Plaza II').click(); await btn(page, 'We’re ready to find out').click(); await btn(page, 'Find the pond').click(); }
    else await PATHS[id](page);
    for (const d of await page.locator('details > summary').all()) await d.click();
    await expect(page.getByTestId('reveal')).toBeVisible();
    expect(await scan(page)).toEqual([]);
  });
});
