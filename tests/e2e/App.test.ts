import { describe, expect, it } from '@jest/globals';
import 'jest-puppeteer';

describe('App', () => {
  it('opens the webpage and renders root React component', async () => {
    await page.goto('http://localhost:8081');

    const mainElement = await page.$('.gm_main');
    expect(mainElement).not.toBeNull();
  });
});
