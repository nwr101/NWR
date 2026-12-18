import {test, expect} from '@playwright/test';

for (const [width,height] of [[1920,1080],[1366,768],[768,1024],[390,844],[844,390]]) {
  test(`zoom ${width} × ${height}`, async ({page}) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if(m.type() === 'error') errors.push(m.text()); });
    await page.setViewportSize({width,height});
    await page.goto('/');
    const door = page.locator('main > img').first();
    await expect(door).toBeVisible();
    const result = await page.evaluate(async () => {
      const layers = [...document.querySelectorAll<HTMLElement>('main > *')];
      const phases = new Set<number>();
      let gaps = 0;
      do {
        const i = layers.findIndex(l => l.style.display !== 'none' && getComputedStyle(l).opacity === '1');
        phases.add(i);
        const r = layers[i]?.getBoundingClientRect();
        if (!r || r.left > 0 || r.top > 0 || r.right < innerWidth || r.bottom < innerHeight ||
            Math.abs(r.width/r.height - 1633/963) > .001) gaps++;
        await new Promise(requestAnimationFrame);
      } while (layers[0].style.display !== 'none');
      return {gaps, phases: [...phases]};
    });
    expect(result).toEqual({gaps: 0, phases:[0,1,2]});
    const room = page.locator('nwr-room');
    const box = await room.boundingBox();
    expect(box!.width).toBeCloseTo(Math.max(width, height * 1633 / 963), 0);
    await page.screenshot({path: test.info().outputPath('room.png')});
    await page.waitForTimeout(250);
    expect(await room.boundingBox()).toEqual(box);
    if(width === 390) {
      await page.reload();
      await expect(door).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('réduction des animations', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  await expect(page.locator('nwr-room')).toBeVisible();
  await expect(page.locator('main > img:visible')).toHaveCount(0);
});
