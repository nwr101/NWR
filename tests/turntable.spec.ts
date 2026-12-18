import {expect, test} from '@playwright/test';

test('platine, lecture et reprise', async ({page}, info) => {
  await page.goto('/');
  const button = page.locator('nwr-turntable button');
  const record = button.locator('.record');
  const audio = page.locator('audio');
  const time = () => audio.evaluate((a: HTMLAudioElement) => a.currentTime);
  const angle = () => record.evaluate(el => getComputedStyle(el).transform);
  await expect(button).toHaveCSS('opacity','1',{timeout:12000});
  await expect(audio).toHaveJSProperty('volume',0.4);
  await expect(audio).toHaveJSProperty('loop',true);
  if (await audio.evaluate((a: HTMLAudioElement) => a.paused)) await page.mouse.click(20,20);
  await expect(record).toHaveCSS('animation-play-state','running');
  await expect(record).toHaveCSS('animation-duration','4s');
  await expect.poll(time).toBeGreaterThan(.25);
  const start = await angle();
  await page.waitForTimeout(200);
  expect(await angle()).not.toEqual(start);
  await button.locator('.control').click();
  await expect(record).toHaveCSS('animation-play-state','paused');
  const paused = await time();
  await page.waitForTimeout(300);
  const frozen = await angle();
  await page.waitForTimeout(250);
  expect(await angle()).toEqual(frozen);
  expect(await time()).toEqual(paused);
  await button.locator('.control').click();
  await expect.poll(time).toBeGreaterThan(paused);
  await expect(record).toHaveCSS('animation-play-state','running');
  await page.mouse.move(0,0);
  await page.waitForTimeout(350);
  for(const [width,height,size] of [[1280,800,150],[390,844,90],[844,390,90]]) {
    await page.setViewportSize({width,height});
    expect(await button.boundingBox()).toMatchObject({x:width-size-24,y:24,width:size});
  }
});

test('composition au repos et premier clic', async ({page}, info) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function() {
      if (!navigator.userActivation.hasBeenActive) return Promise.reject(new DOMException('', 'NotAllowedError'));
      return play.call(this);
    };
  });
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');
  const button = page.locator('nwr-turntable button');
  await expect(button).toHaveCSS('opacity','1');
  await button.screenshot({path:info.outputPath('player.png')});
  await button.locator('.control').click();
  await expect(button.locator('.record')).toHaveCSS('animation-play-state','running');
});
