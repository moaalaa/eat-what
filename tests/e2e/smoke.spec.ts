import { expect, test } from '@playwright/test';

test('EatWhat foundation smoke journey', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
        if (msg.type() === 'error') {
            errors.push(msg.text());
        }
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByText('EatWhat').first()).toBeVisible();

    await page.goto('/ui-showcase');
    await expect(
        page.getByRole('heading', { name: 'UI Component Showcase' }),
    ).toBeVisible();
    await page.getByRole('tab', { name: 'History' }).click();
    await page.getByRole('button', { name: 'Show Toast' }).click();
    await expect(
        page.getByText('Changes saved to EatWhat preview.'),
    ).toBeVisible();

    const uniqueEmail = `smoke-${Date.now()}@example.com`;
    await page.goto('/register');
    await page.getByLabel('Name').fill('Smoke Tester');
    await page.getByLabel('Email address').fill(uniqueEmail);
    await page.getByLabel('Password', { exact: true }).fill('SmokePass!234');
    await page.getByLabel('Confirm password').fill('SmokePass!234');
    await page.getByRole('button', { name: 'Create account' }).click();

    await page.waitForURL('/');
    await expect(page.getByText('Welcome back, Smoke Tester')).toBeVisible();

    await page.getByRole('link', { name: 'Settings' }).first().click();
    await page.waitForURL('/settings');

    await page.getByRole('button', { name: 'Dark', exact: true }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.getByRole('button', { name: 'Light', exact: true }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);

    await page.getByRole('button', { name: 'العربية', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await page.setViewportSize({ width: 375, height: 812 });
    const hasOverflow = await page.evaluate(
        () =>
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);

    await page.getByRole('button', { name: 'English', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await page.getByRole('button', { name: 'Sign out' }).first().click();
    await page
        .getByRole('alertdialog')
        .getByRole('button', { name: 'Sign out' })
        .click();
    await page.waitForURL('/');
    await expect(
        page.getByRole('link', { name: 'Create account' }).first(),
    ).toBeVisible();

    expect(errors).toEqual([]);
});
