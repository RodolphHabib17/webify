
import { expect, test } from '@playwright/test';

test.describe('Webify homepage', () => {
  test('displays the main heading and tagline', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Webify' }),
    ).toBeVisible();

    await expect(
      page.getByText('Build. Customize. Launch.'),
    ).toBeVisible();
  });

  test('displays the API connection status component', async ({ page }) => {
    await page.goto('/');

    await expect(
      page.getByText(/Connected successfully|Connection failed/),
    ).toBeVisible();
  });
});
