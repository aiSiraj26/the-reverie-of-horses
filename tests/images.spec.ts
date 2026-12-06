import { test, expect } from './stand-in-images';
import { HORSES } from './fixtures';

test.describe('exhibit images', () => {
  test.describe.configure({ mode: 'serial' }); // one page, scroll through it
  // The pictures are stand-ins in these tests (see stand-in-images.ts), so
  // they load at once; the timeout is only a generous ceiling.
  test.setTimeout(60_000);

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('every exhibit image has non-empty alt text', async ({ page }) => {
    for (const horse of HORSES) {
      const img = page.locator(`article.exhibit#${horse.id} img`).first();
      await expect(img, `${horse.id} should have an <img>`).toHaveCount(1);
      const alt = await img.getAttribute('alt');
      expect(alt?.trim().length ?? 0, `${horse.id} image alt must be non-empty`).toBeGreaterThan(0);
    }
  });

  test('every exhibit image points at Wikimedia Commons over https', async ({ page }) => {
    // The stand-ins hide a broken link, so check the links themselves: the
    // right host, https, and a picture file name.
    const link = /^https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/[^\s?#]+\.(jpe?g|png|svg|gif|webp)(\?width=\d+)?$/i;
    for (const horse of HORSES) {
      const src = await page.locator(`article.exhibit#${horse.id} img`).first().getAttribute('src');
      expect(src ?? '', `${horse.id} image link`).toMatch(link);
    }
  });

  // With the stand-ins, this checks that every exhibit shows a picture when
  // its host answers (the markup, the CSP and lazy loading all let it through).
  test('every exhibit image actually loads (naturalWidth > 0)', async ({ page }) => {
    const failed: string[] = [];
    for (const horse of HORSES) {
      const img = page.locator(`article.exhibit#${horse.id} img`).first();
      await img.scrollIntoViewIfNeeded();
      try {
        await expect
          .poll(async () => await img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth), {
            timeout: 15_000,
            message: `${horse.id} image did not load`,
          })
          .toBeGreaterThan(0);
      } catch {
        failed.push(horse.id);
      }
    }
    expect(failed, `images that failed to load: ${failed.join(', ')}`).toEqual([]);
  });
});
