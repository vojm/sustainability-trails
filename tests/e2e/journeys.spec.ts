import { btn, count, expect, live, PATHS, test } from './helpers';

test('A1 both routes and all six activities work on a phone with no camera or location', async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true, permissions: [] });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    const w = window as unknown as { asked: string[] };
    w.asked = [];
    navigator.geolocation.getCurrentPosition = () => { w.asked.push('location'); };
    if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = async () => { w.asked.push('camera'); throw new Error('none'); };
    if (window.Notification) window.Notification.requestPermission = async () => { w.asked.push('notify'); return 'denied'; };
  });
  await page.goto('./');
  let n = 0;
  for (const trail of ['Waterway', 'Northshore']) {
    await page.getByRole('group', { name: 'Choose a trail' }).getByRole('button', { name: trail }).tap();
    await expect(page.locator('.pin')).toHaveCount(3);
    await page.getByRole('button', { name: `Start the ${trail} trail` }).tap();
    for (const id of trail === 'Waterway' ? ['W1', 'W2', 'W3'] : ['N1', 'N2', 'N3']) {
      await expect(page.locator(`[data-stop="${id}"]`)).toBeVisible();
      await PATHS[id](page);
      await expect(page.getByTestId('reveal')).toBeVisible();
      await count(page, ++n);
      await page.getByTestId('next').click();
    }
    await expect(page.getByRole('heading', { name: 'What belongs in plain sight?' })).toBeVisible();
    await page.getByRole('link', { name: 'Back to town' }).click();
  }
  expect(await page.evaluate(() => (window as unknown as { asked: string[] }).asked)).toEqual([]);
  await ctx.close();
});

test('A2 the block opens N2, the bag arrives, and replay does not count twice', async ({ page }) => {
  await page.goto('./');
  await page.locator('[data-place="N2"]').first().click();
  await expect(page.locator('[data-stop="N2"]')).toBeVisible();
  await btn(page, 'Go to the residential block').click();
  // The flat in the drawing is a control too.
  await page.getByRole('button', { name: 'Look inside the block' }).first().click();
  await btn(page, 'Reveal the waste route').click();
  await expect(live(page)).toContainText('Step 1 of 3');
  await expect(page.getByTestId('reveal')).toHaveCount(0);
  await count(page, 0);
  await btn(page, 'Next step').click();
  await btn(page, 'Next step').click();
  await expect(live(page)).toContainText('Waste arrives at a central collection point.');
  await count(page, 1);
  await btn(page, 'Replay the bag’s journey').click();
  await expect(live(page)).toContainText('Step 1 of 3');
  await btn(page, 'Next step').click();
  await btn(page, 'Next step').click();
  await count(page, 1);
  await page.getByRole('button', { name: 'Replay', exact: true }).click();
  await expect(btn(page, 'Go to the residential block')).toBeVisible();
  await count(page, 1);
});

test('A2 the same activity works from the list with only a keyboard', async ({ page }) => {
  await page.goto('./');
  const press = async (match: () => Promise<boolean>) => {
    for (let i = 0; i < 60; i++) { if (await match()) { await page.keyboard.press('Enter'); return; } await page.keyboard.press('Tab'); }
    throw new Error('not reachable by Tab');
  };
  const focused = (sel: string, text = '') => () => page.evaluate(([s, t]) => !!document.activeElement?.matches(s) && (document.activeElement.textContent ?? '').includes(t), [sel, text] as const);
  await press(focused('[data-origin="list-N2"]'));
  await expect(page.locator('[data-stop="N2"]')).toBeVisible();
  await expect(page.locator('h1')).toBeFocused();
  for (const t of ['Go to the residential block', 'Look inside the block', 'Reveal the waste route', 'Next step', 'Next step']) await press(focused('.panel-body button', t));
  await count(page, 1);
  await page.keyboard.press('Shift+Tab');
  await page.getByRole('link', { name: 'Back to town' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-origin="list-N2"]')).toBeFocused();
});

test('the town returns the filter, selection and focus', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('group', { name: 'Choose a trail' }).getByRole('button', { name: 'Northshore' }).click();
  await page.locator('[data-origin="pin-N3"]').click();
  await page.goBack();
  await expect(page.locator('[data-origin="pin-N3"]')).toBeFocused();
  await expect(page.locator('[data-origin="pin-N3"]')).toHaveClass(/is-last/);
  await expect(page.getByRole('button', { name: 'Northshore', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.pin')).toHaveCount(3);
});

for (const order of [['Build a pipeline', 'Create a waterway'], ['Create a waterway', 'Build a pipeline']]) {
  test(`A3 W1 is accurate when "${order[0]}" comes first`, async ({ page }) => {
    await page.goto('./#/stop/W1');
    const stage = page.locator('.stage svg[role=img]').first();
    const seen: string[] = [];
    for (const [i, o] of order.entries()) {
      await btn(page, o).click();
      await expect(page.getByTestId('choice-result')).toContainText(o === 'Build a pipeline' ? 'first proposal' : 'what was built');
      await expect(page.getByTestId('reveal')).toContainText('A pipeline was proposed first.');
      await expect(page.getByTestId('reveal')).toContainText('It opened on 23 October 2011.');
      seen.push((await stage.getAttribute('aria-label'))!);
      await count(page, i);
    }
    expect(new Set(seen).size).toBe(2);
    await btn(page, 'Compare side by side').click();
    await expect(page.locator('.stage-pair .stage')).toHaveCount(2);
  });
}

test('W1 timeline changes the drawing and caption together', async ({ page }) => {
  await page.goto('./#/stop/W1');
  const stage = page.locator('.stage svg[role=img]').first();
  const labels = new Set<string>();
  for (const [name, text] of [['Early Punggol', 'Fishing'], ['1996', 'Punggol 21'], ['2007', 'Revised plans'], ['2011', 'opened on 23 October']]) {
    await btn(page, name).click();
    await expect(page.getByTestId('caption')).toContainText(text);
    labels.add((await stage.getAttribute('aria-label'))!);
  }
  expect(labels.size).toBe(4);
});

for (const motion of ['no-preference', 'reduce'] as const) {
  test(`A4 filtration and oxygenation are separate (motion: ${motion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto('./#/stop/W2');
    await PATHS.W2(page);
    await expect(live(page)).toContainText('A drainage pipe carries water towards the waterway.');
    await expect(page.getByTestId('reveal')).toContainText('Filter material helps remove dirt');
    await btn(page, 'Look at the aerator').click();
    await expect(page.getByTestId('aerator')).toContainText('helps oxygen dissolve');
    await expect(page.getByTestId('aerator')).toContainText('does not filter');
    await btn(page, 'Back to the eco-drain').click();
    await btn(page, 'Replay rain').click();
    await expect(live(page)).toContainText('Step 1 of 3. Rain falls on the path.');
    await count(page, 1);
    if (motion === 'reduce') {
      const running = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
      expect(running).toBe(0);
    }
  });
}

test('A5 the short stops reveal something and six discoveries are possible', async ({ page }) => {
  await page.goto('./#/stop/W3');
  await PATHS.W3(page);
  await expect(live(page)).toContainText('parked cars');
  await btn(page, 'Put the garden back').click();
  await expect(live(page)).toContainText('back in place');
  await page.goto('./#/stop/N1');
  await page.getByRole('button', { name: 'Try this way: open road' }).click();
  await expect(page.getByTestId('hint')).toContainText('no roof');
  await page.getByRole('button', { name: 'Try this way: covered walkway' }).click();
  await expect(page.locator('.route li')).toHaveCount(4);
  await page.goto('./#/stop/N3');
  await btn(page, 'Walk to Northshore Plaza II').click();
  await page.locator('[data-hot="pond"]').click();
  await expect(page.getByTestId('reveal')).toContainText('aquatic habitat');
  await count(page, 3);
  await page.getByRole('link', { name: 'Back to town' }).click();
  for (const [f, n] of [['Waterway', 3], ['Northshore', 3], ['All stops', 6]] as const) {
    await page.getByRole('group', { name: 'Choose a trail' }).getByRole('button', { name: f }).click();
    await expect(page.locator('.pin')).toHaveCount(n);
  }
  for (const id of ['W1', 'W2', 'N2']) { await page.goto(`./#/stop/${id}`); await PATHS[id](page); }
  await count(page, 6);
});

test('W3 can also be lifted by keyboard with the slider', async ({ page }) => {
  await page.goto('./#/stop/W3');
  await page.getByRole('slider').focus();
  await page.keyboard.press('End');
  await expect(page.getByTestId('reveal')).toBeVisible();
  await count(page, 1);
});

test('N2 keeps recycling separate from the general waste route', async ({ page }) => {
  await page.goto('./#/stop/N2');
  await PATHS.N2(page);
  await page.getByTestId('sorting').getByRole('button', { name: 'The residents' }).click();
  await expect(page.getByTestId('sorting')).toContainText('separate chute for recyclables');
  await expect(page.getByTestId('sorting')).toContainText('does not show where the recyclables chute leads');
  await page.getByTestId('comparison').locator('summary').click();
  await expect(page.getByTestId('comparison')).toContainText('Stockholm');
});

test('A6 pathways keep the stop and discoveries, and shared student links start before the answer', async ({ page }) => {
  await page.goto('./#/stop/N1');
  await PATHS.N1(page);
  await page.goto('./#/stop/N2');
  await btn(page, 'Go to the residential block').click();
  for (const m of ['Student', 'Educator', 'Explore', 'Student']) {
    await page.getByRole('group', { name: 'Pathway' }).getByRole('button', { name: m }).click();
    await expect(page.locator('[data-stop="N2"]')).toBeVisible();
    await expect(btn(page, 'Look inside the block')).toBeVisible();
    await count(page, 1);
  }
  expect(page.url()).toContain('#/stop/N2?mode=student');

  await page.goto('./#/stop/W2?mode=student');
  await expect(page.getByRole('heading', { name: 'Where do you think rain on this path goes first?' })).toBeVisible();
  await expect(btn(page, 'Make it rain')).toHaveCount(0);
  await expect(page.getByTestId('reveal')).toHaveCount(0);
  await btn(page, 'Straight into the waterway').click();
  await PATHS.W2(page);
  await expect(page.getByTestId('student-prompt')).toContainText('You predicted: Straight into the waterway');
  await expect(page.getByTestId('student-prompt')).toContainText('Which part catches runoff');
  await page.getByRole('button', { name: 'Try again from the start' }).click();
  await btn(page, 'Skip the prediction').click();
  await expect(btn(page, 'Make it rain')).toBeVisible();
  await count(page, 2);
});

test('A6 educators get a pause, hidden notes, a student link and a clean worksheet', async ({ page }) => {
  await page.goto('./#/stop/W3?mode=educator');
  await expect(btn(page, 'Lift the Eco-Deck')).toHaveCount(0);
  await expect(page.getByTestId('teacher-note')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show teacher notes' }).click();
  await expect(page.getByTestId('teacher-note')).toContainText('everyday use');
  await expect(page.getByLabel(/Student link/)).toHaveValue(/\/trails\/punggol\/#\/stop\/W3\?mode=student$/);
  await btn(page, 'We’re ready to find out').click();
  await PATHS.W3(page);
  await page.getByRole('link', { name: /worksheet/ }).click();
  for (const trail of ['waterway', 'northshore']) {
    await page.goto(`./#/worksheet/${trail}`);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.site')).toBeHidden();
    const text = (await page.locator('body').innerText()).toLowerCase();
    expect(text).toContain('your school or estate is redesigning a courtyard');
    // Phrases that only the reveals and teacher notes contain.
    for (const leak of ['pipeline was proposed', '2011', 'eco-drain', 'car park', 'the cars', 'air suction', 'collection point', 'aquatic', 'naturally ventilated', 'look for', 'ask ', 'discuss', 'accept either']) expect(text, leak).not.toContain(leak);
    await page.emulateMedia({ media: 'screen' });
  }
});

test('A7 discoveries survive a reload and a confirmed reset clears them', async ({ page }) => {
  await page.goto('./#/stop/W3');
  await PATHS.W3(page);
  await count(page, 1);
  await page.reload();
  await count(page, 1);
  await expect(btn(page, 'Lift the Eco-Deck')).toBeVisible();
  await page.getByRole('link', { name: /Field notes/ }).click();
  await expect(page.getByTestId('count')).toHaveText('1 of 6 discovered');
  await page.getByRole('button', { name: 'Clear my field notes' }).click();
  await page.getByRole('button', { name: 'Keep them' }).click();
  await count(page, 1);
  await page.getByRole('button', { name: 'Clear my field notes' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Clear field notes' }).click();
  await count(page, 0);
  await page.reload();
  await count(page, 0);
});

for (const kind of ['blocked', 'corrupted'] as const) {
  test(`A7 the app still works with ${kind} storage`, async ({ page }) => {
    await page.addInitScript((k) => {
      if (k === 'blocked') Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } });
      else if (!sessionStorage.getItem('done')) { sessionStorage.setItem('done', '1'); localStorage.setItem('punggol-in-plain-sight:v1', '{"mode":7,"completed":["W1"'); }
    }, kind);
    await page.goto('./');
    await count(page, 0);
    await page.locator('[data-origin="list-W3"]').click();
    await PATHS.W3(page);
    await count(page, 1);
  });
}

test('A9 a stop link opens directly under a subpath, assets are relative and sources match', async ({ page, request }) => {
  await page.goto('./#/stop/N2');
  await expect(page.locator('[data-stop="N2"]')).toBeVisible();
  expect(await page.evaluate(() => document.fonts.ready.then(() => document.fonts.check('16px "Fraunces Variable"')))).toBe(true);
  expect(await page.evaluate(() => performance.getEntriesByType('resource').every((r) => new URL(r.name).pathname.startsWith('/trails/punggol/')))).toBe(true);
  expect((await request.get('http://127.0.0.1:4188/assets/')).status()).toBe(404);
  await page.getByRole('button', { name: 'Sources' }).click();
  await expect(page.getByTestId('sources').getByRole('link')).toHaveText([/Ministry of National Development/, /National Environment Agency/, /plans for Punggol Northshore/, /JTC — Punggol waste collection/, /Hammarby/]);
  await page.goto('./#/stop/ZZ');
  await expect(page.getByText('That link does not match a stop.')).toBeVisible();
  await expect(page.locator('.pin')).toHaveCount(6);
});

test('the courtyard activity ends in a talking point and stores nothing', async ({ page }) => {
  await page.goto('./#/compare');
  await page.getByText('Cars under a garden').click();
  await page.getByText('Wheelchair users').click();
  await page.getByLabel('Or use your own words').fill('Is the lift reliable?');
  await expect(page.getByTestId('talk')).toContainText('Our courtyard helps wheelchair users. We would ask them: Is the lift reliable?');
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain('lift');
});

for (const mode of ['student', 'educator']) {
  test(`A6 all six shared ${mode} links start before the answer`, async ({ page }) => {
    for (const id of Object.keys(PATHS)) {
      await page.goto('./');
      await page.goto(`./#/stop/${id}?mode=${mode}`);
      await expect(page.locator(`[data-stop="${id}"]`)).toBeVisible();
      await expect(page.getByTestId('reveal')).toHaveCount(0);
      await expect(page.getByTestId('teacher-note')).toHaveCount(0);
      await expect(page.getByTestId('student-prompt')).toHaveCount(0);
      await count(page, 0);
    }
  });
}

test('every exhibit offers back, next, replay and sources, and each trail ends in both ways on', async ({ page }) => {
  for (const id of Object.keys(PATHS)) {
    await page.goto(`./#/stop/${id}`);
    await expect(page.locator(`[data-stop="${id}"]`)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Back to town' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Replay', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sources' })).toBeVisible();
    await expect(page.getByTestId('next')).toBeVisible();
  }
  for (const [end, other] of [['W3', 'Northshore'], ['N3', 'Waterway']]) {
    await page.goto(`./#/stop/${end}`);
    await expect(page.getByTestId('next')).toContainText('Compare both trails');
    await expect(page.getByRole('link', { name: new RegExp(`${other} trail`) })).toBeVisible();
  }
});

test('A8 keyboard focus is always visible', async ({ page }) => {
  for (const path of ['./', './#/stop/N2', './#/stop/W1', './#/compare']) {
    // A fresh load each time. Moving between routes focuses the new page's heading, which is not a control.
    await page.goto('about:blank');
    await page.goto(path);
    await expect(page.locator('#top')).toBeVisible();
    const missing = new Set<string>();
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      const bad = await page.evaluate(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return '';
        // A visually hidden radio passes its focus ring to its label.
        const ring = [e, e.closest('label'), e.nextElementSibling].some((x) => x && getComputedStyle(x).outlineStyle !== 'none' && parseFloat(getComputedStyle(x).outlineWidth) >= 2);
        return ring ? '' : (e.getAttribute('aria-label') || e.textContent || e.tagName).slice(0, 40);
      });
      if (bad) missing.add(bad);
    }
    expect([...missing], path).toEqual([]);
  }
});
