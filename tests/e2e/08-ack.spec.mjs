import { test, expect } from '@playwright/test';
import { open, loadDemo } from './helpers.mjs';

test('accusé de réception : réponse prête à la création, fiche en attente du technicien', async ({ page }) => {
  const errors = await open(page);
  await loadDemo(page);
  await page.evaluate(() => { window.MS.screens.repairs.openForm(); });
  await page.waitForTimeout(200);
  await page.fill('#client-q', 'Client Test');
  await page.fill('#rep-device', 'Galaxy S24');
  await page.fill('input[name="issue"]', 'Écran cassé');
  await page.click('[data-act="save"]');
  await page.waitForTimeout(400);

  // La réponse au client est pré-remplie, variables remplacées.
  const body = await page.inputValue('#sms-body');
  expect(body).toContain('Galaxy S24');
  expect(body).toContain('Client Test');
  expect(body).toContain('technicien');
  expect(body).not.toMatch(/\{\w+\}/);

  const repair = await page.evaluate(() => window.MS.store.state.repairs[0]);
  expect(repair.status).toBe('En attente');
  expect(repair.history[0].note).toContain('en attente du technicien');

  // Marquer comme envoyée via la copie (pas d'application SMS en test).
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.click('[data-act="copy"]');
  await page.waitForTimeout(200);
  const ackAt = await page.evaluate(() => window.MS.store.state.repairs[0].ackAt);
  expect(ackAt).not.toBe('');
  await page.click('[data-close]');
  await page.waitForTimeout(200);
  await expect(page.locator('[data-ack-line]')).toContainText('En attente du technicien');
  await expect(page.locator('[data-ack-line]')).toContainText('Client prévenu');
  expect(errors, errors.join('\n')).toEqual([]);
});

test('accusé de réception : l’option se désactive dans les paramètres', async ({ page }) => {
  await open(page);
  await loadDemo(page);
  await page.evaluate(() => { window.location.hash = '#/settings'; });
  await page.waitForTimeout(200);
  await page.locator('#docs-form input[name="autoAck"]').uncheck();
  await page.click('#docs-form button[type="submit"]');
  await page.waitForTimeout(200);
  expect(await page.evaluate(() => window.MS.store.state.settings.autoAck)).toBe(false);

  await page.evaluate(() => { window.MS.screens.repairs.openForm(); });
  await page.waitForTimeout(200);
  await page.fill('#rep-device', 'iPad Air');
  await page.fill('input[name="issue"]', 'Batterie');
  await page.click('[data-act="save"]');
  await page.waitForTimeout(400);
  expect(await page.locator('#sms-body').count()).toBe(0);
});
