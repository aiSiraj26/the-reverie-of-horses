/**
 * Stand-in pictures for the tests.
 *
 * The exhibit pictures load from Wikimedia Commons. By December 2026 none of
 * them loaded on GitHub's test machines any more, so the picture checks
 * failed there, and the deploy (which needs the tests to pass) was skipped. Every
 * spec imports `test` and `expect` from this file instead of from
 * '@playwright/test': any request to Wikimedia gets a tiny built-in picture,
 * so the tests check the page, not Wikimedia's servers.
 *
 * The trade-off: a broken picture link (a wrong file name on Wikimedia) is no
 * longer caught here. images.spec.ts still checks that every exhibit picture
 * points at Wikimedia Commons over https; check a new picture by eye.
 */
import { test as base, expect } from '@playwright/test';

// A 1 x 1 transparent PNG.
const STAND_IN_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

const WIKIMEDIA = /^https:\/\/(commons|upload)\.wikimedia\.org\//;

export const test = base.extend<{ standInImages: void }>({
  standInImages: [
    async ({ page }, use) => {
      await page.route(WIKIMEDIA, (route) =>
        route.fulfill({ status: 200, contentType: 'image/png', body: STAND_IN_PNG }),
      );
      await use();
    },
    { auto: true },
  ],
});

export { expect };
