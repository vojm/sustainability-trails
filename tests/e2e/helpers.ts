import { expect, test as base, type Page } from '@playwright/test';

/** Every test also fails on an uncaught error, a console error or a request that does not load. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (e) => problems.push(`error: ${e.message}`));
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    await use(page);
    expect(problems).toEqual([]);
  },
});
export { expect };

export const btn = (page: Page, name: string | RegExp) => page.locator('.panel-body').getByRole('button', { name, exact: typeof name === 'string' });
export const count = (page: Page, n: number) => expect(page.getByTestId('header-count')).toHaveText(`${n}/6`);
export const live = (page: Page) => page.getByTestId('live');

/** The shortest path through each activity, using the native controls. */
export const PATHS: Record<string, (p: Page) => Promise<void>> = {
  W1: async (p) => { await btn(p, 'Build a pipeline').click(); await btn(p, /^Now try/).click(); },
  W2: async (p) => { await btn(p, 'Make it rain').click(); await btn(p, 'Look under the path').click(); await btn(p, 'Next step').click(); await btn(p, 'Next step').click(); },
  W3: async (p) => { await btn(p, 'Lift the Eco-Deck').click(); },
  N1: async (p) => { await btn(p, 'Trace the sheltered walk').click(); },
  N2: async (p) => { await btn(p, 'Go to the residential block').click(); await btn(p, 'Look inside the block').click(); await btn(p, 'Reveal the waste route').click(); await btn(p, 'Next step').click(); await btn(p, 'Next step').click(); },
  N3: async (p) => { await btn(p, 'Walk to Northshore Plaza II').click(); await btn(p, 'Find the pond').click(); },
};
