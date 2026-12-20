import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Handshake Next Steps — Final Release Verification', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 900 });
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('passes axe-core accessibility audits on all views, drawers, and modals', async ({
    page,
  }) => {
    const checkAxe = async () => {
      const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const seriousOrCritical = res.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical'
      );
      expect(seriousOrCritical).toEqual([]);
    };

    // 1. Main Tracker
    await checkAxe();

    // 2. Filters Drawer
    await page.getByRole('button', { name: /Filters/i }).click();
    await checkAxe();
    await page.keyboard.press('Escape');

    // 3. Application Management Drawer + 4. Reminder Form + 5. Job Posting Modal
    await page
      .locator('section[aria-labelledby="next-steps-heading"] ul li button')
      .first()
      .click();
    await checkAxe();

    await page.getByRole('dialog').getByRole('button', { name: 'Add reminder' }).click();
    await checkAxe();
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();

    await page.getByRole('dialog').getByRole('button', { name: 'View job posting' }).click();
    await checkAxe();
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').getByRole('button', { name: 'Close application details' }).click();

    // 6. Reset Confirmation Dialog
    await page.getByRole('button', { name: 'Reset demo data' }).click();
    await checkAxe();
    await page.keyboard.press('Escape');
  });

  test('desktop flows, chart-tab sync, reminder CRUD, persistence, and release screenshots', async ({
    page,
  }, testInfo) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.screenshot({ path: testInfo.outputPath('01-desktop-overview.png') });

    // Chart selection & status tab synchronization
    const overviewSection = page.locator('section[aria-labelledby="app-overview-heading"]');
    await overviewSection.getByRole('button', { name: /Interviewing/i }).click();
    const interviewingTab = page.getByRole('tab', { name: 'Interviewing' });
    await expect(interviewingTab).toHaveAttribute('aria-selected', 'true');
    await expect(interviewingTab).toHaveCSS('border-bottom-color', 'rgb(23, 23, 23)');
    await page.screenshot({ path: testInfo.outputPath('02-desktop-chart-filter.png') });

    // Click again to clear
    await overviewSection.getByRole('button', { name: /Interviewing/i }).click();
    await expect(page.getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'true');

    // Scroll to bottom and verify sidebar & top nav remain visible
    await page.locator('main').evaluate((el) => {
      el.scrollTop = el.scrollHeight;
    });
    await expect(page.getByRole('complementary', { name: 'Primary navigation' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Jobs sections' })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('03-desktop-scrolled-bottom.png') });

    await page.locator('main').evaluate((el) => {
      el.scrollTop = 0;
    });

    // Open Application Drawer & test Reminder CRUD
    await page
      .locator('section[aria-labelledby="next-steps-heading"] ul li button')
      .first()
      .click();
    const drawer = page.getByRole('dialog');
    await expect(drawer).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('04-desktop-application-drawer.png') });

    // Create reminder
    await drawer.getByRole('button', { name: 'Add reminder' }).click();
    await drawer.getByLabel('Reminder title').fill('Send portfolio link');
    await drawer.getByRole('button', { name: 'Save reminder' }).click();
    await expect(drawer.getByText('Send portfolio link')).toBeVisible();

    // Edit reminder
    await drawer.getByRole('button', { name: 'Edit Send portfolio link' }).click();
    await drawer.getByLabel('Reminder title').fill('Send updated portfolio');
    await drawer.getByRole('button', { name: 'Update reminder' }).click();
    await expect(drawer.getByText('Send updated portfolio')).toBeVisible();

    // Delete reminder
    await drawer.getByRole('button', { name: 'Delete Send updated portfolio' }).click();
    await drawer.getByRole('button', { name: 'Confirm delete' }).click();
    await expect(drawer.getByText('Send updated portfolio')).toBeHidden();

    // Save notes & verify reload persistence
    await drawer.getByRole('textbox', { name: 'Private notes' }).fill('Release check note');
    await drawer.getByRole('button', { name: 'Save notes' }).click();
    await drawer.getByRole('button', { name: 'Close application details' }).click();

    await page.reload();
    await page
      .locator('section[aria-labelledby="next-steps-heading"] ul li button')
      .first()
      .click();
    await expect(
      page.getByRole('dialog').getByRole('textbox', { name: 'Private notes' })
    ).toHaveValue('Release check note');
    await page.getByRole('dialog').getByRole('button', { name: 'Close application details' }).click();

    // Reset cancellation
    await page.getByRole('button', { name: 'Reset demo data' }).click();
    await page.getByRole('button', { name: 'Cancel' }).click();

    expect(consoleErrors).toEqual([]);
  });

  test('mobile navigation, prototype disclosure, compact cards, and mobile screenshots', async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width: 390, height: 844 });

    // Prototype disclosure visible with nav closed
    await expect(page.getByText('Prototype with made-up data')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('05-mobile-overview-nav-closed.png') });

    // Open & close mobile nav with Escape
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.getByRole('button', { name: 'Close navigation menu' })).toBeVisible();
    await page.keyboard.press('Escape');

    // Scroll to compact mobile application cards
    const mobileList = page.getByRole('list', { name: 'Applications list' });
    await mobileList.scrollIntoViewIfNeeded();
    await expect(mobileList).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('06-mobile-application-list.png') });

    // Open mobile drawer
    await mobileList.locator('li button').first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('07-mobile-drawer.png') });
  });
});
