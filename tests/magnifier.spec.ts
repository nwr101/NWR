import {test,expect} from '@playwright/test';

test('fermer la loupe avec la souris', async ({page}) => {
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const button = page.locator('nwr-magnifier button');
  const lens = page.locator('.lens');
  for (const action of ['left','right','middle','double','icon'] as const) {
    await button.click();
    await expect(lens).toBeVisible();
    if (action === 'icon') await button.dblclick();
    else if (action === 'double') await page.mouse.dblclick(300,300);
    else await page.mouse.click(300,300,{button:action});
    await expect(lens).toBeHidden();
    await expect(button).toHaveAttribute('aria-pressed','false');
  }
});

for(const mobile of [false,true]) {
  test.describe(mobile?'mobile':'desktop',()=>{
    test.use({hasTouch:mobile, reducedMotion:'reduce',viewport:mobile?{width:390,height:844}:{width:900,height:540}});
    test('loupe',async ({page},info)=>{
      await page.goto('/');
      const button=page.locator('nwr-magnifier button');
      const lens=page.locator('.lens');
      await expect(lens).toBeHidden();
      const boxButton = (await button.boundingBox())!;
      const viewport = page.viewportSize()!;
      expect(boxButton.width).toBeCloseTo(mobile ? 24 : 34.5, 1);
      expect(viewport.height - boxButton.y - boxButton.height).toBeCloseTo(24, 0);
      expect(viewport.width - boxButton.x - boxButton.width).toBeCloseTo(24, 0);
      await expect(button).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
      await expect(button).toHaveCSS('background-image',/zoom-plus/);
      await button.screenshot({path:info.outputPath('plus.png')});
      if(mobile) await button.tap(); else await button.click();
      await expect(button).toHaveCSS('background-image',/zoom-moins/);
      await button.screenshot({path:info.outputPath('moins.png')});
      await expect(lens).toBeVisible();
      if(mobile) await page.touchscreen.tap(130,380); else await page.mouse.move(400,230);
      const box=await lens.boundingBox();
      expect(box!.x+box!.width/2).toBeCloseTo(mobile?130:400,0);
      const width=(await page.locator('.camera').boundingBox())!.width;
      expect(await lens.evaluate(l=>parseFloat(getComputedStyle(l).backgroundSize))).toBeCloseTo(width*3,0);
      await page.waitForTimeout(800);
      await page.screenshot({path:info.outputPath('zoom.png')});
      await page.mouse.move(1,1);
      expect((await lens.boundingBox())!.x).toBe(0);
      if(mobile) await button.tap(); else await page.keyboard.press('Escape');
      await expect(lens).toBeHidden();
    });
  });
}
