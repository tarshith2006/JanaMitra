import { expect, test } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

test.describe('GramSeva Digital End-to-End Flows', () => {
  test('landing page loads and switches language to Telugu and Hindi', async ({ page }) => {
    await page.goto(BASE_URL);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'తె' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'te');
    await page.getByRole('button', { name: 'हिं' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await page.getByRole('button', { name: 'EN' }).click();
  });

  test('service explorer searches for PM-KISAN and opens step-by-step guide', async ({ page }) => {
    await page.goto(`${BASE_URL}/services`);
    await page.getByLabel(/search e-governance services/i).fill('PM-KISAN');
    await expect(page.getByText('PM-KISAN Samman Nidhi')).toBeVisible();
    await page.getByRole('button', { name: /Step-by-Step Guide/i }).first().click();
    await expect(page.getByText(/Documents Needed/i)).toBeVisible();
  });

  test('scheme finder computes matches for student profile', async ({ page }) => {
    await page.goto(`${BASE_URL}/schemes`);
    await page.getByLabel(/Applicant Age/i).fill('20');
    await page.getByLabel(/Primary Occupation/i).selectOption('student');
    await page.getByRole('button', { name: /Find Matching Schemes/i }).click();
    await expect(page.getByText(/National Scholarship Portal/i)).toBeVisible();
  });

  test('literacy academy quiz awards badge', async ({ page }) => {
    await page.goto(`${BASE_URL}/literacy`);
    await page.getByRole('button', { name: /Quick Quiz/i }).click();
    await page.getByText(/Only from the official Google Play Store/i).click();
    await page.getByText(/Tap the Microphone icon/i).click();
    await page.getByRole('button', { name: /Check Answers & Earn Badge/i }).click();
    await expect(page.getByText(/Badge unlocked/i)).toBeVisible();
  });

  test('field survey submits anonymously with consent', async ({ page }) => {
    await page.goto(`${BASE_URL}/survey`);
    await page.getByLabel(/Village or Mandal/i).fill('Nellimarla Test Village');
    await page.getByText(/I voluntarily give informed consent/i).click();
    await page.getByRole('button', { name: /Submit Anonymous Survey/i }).click();
    await expect(page.getByText(/recorded anonymously/i)).toBeVisible();
  });

  test('volunteer registers and views protected insights dashboard', async ({ page }) => {
    await page.goto(`${BASE_URL}/auth`);
    await page.getByRole('button', { name: 'Register' }).click();
    const uniqueEmail = `volunteer.${Date.now()}@sitam.edu.in`;
    await page.getByLabel(/Full Name/i).fill('Test Volunteer');
    await page.getByLabel(/Email Address/i).fill(uniqueEmail);
    await page.getByLabel(/Password/i).fill('GramSeva2026!');
    await page.getByLabel(/Account Role/i).selectOption('volunteer');
    await page.getByRole('button', { name: /Create Account/i }).click();
    await expect(page).toHaveURL(/\/insights/);
    await expect(page.getByText(/Field Survey Insights Dashboard/i)).toBeVisible();
  });
});
