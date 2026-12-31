// What VoiceOver really says about the components, in WebKit (the engine of Safari).
// It runs on GitHub (.github/workflows/voiceover.yml), because VoiceOver needs settings that a personal Mac should not have.
// It proves that names, states and changes are spoken. It does not replace a person who uses a screen reader.
import { voiceOverTest as test } from '@guidepup/playwright';
import { expect } from '@playwright/test';
import { appendFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const open = async (page, voiceOver, name) => {
  await page.goto('about:blank');
  await page.goto(`#/components/${name}`);
  await page.locator('h1', { hasText: name }).waitFor();
  await voiceOver.navigateToWebContent();
};
const ask = promisify(execFile);
/** Asks VoiceOver itself: Guidepup notes only what follows its own keys, not what a focus or a message makes it say. */
const last = async () => { try { return (await ask('osascript', ['-e', 'tell application "VoiceOver" to return content of last phrase'], { timeout: 4000 })).stdout.trim(); } catch (error) { return `(no answer: ${String(error.stderr || error.message).trim().slice(0, 160)})`; } };
/** Does something, listens for a while, and gives back all that was said. */
const heard = async (voiceOver, what, act) => {
  const before = await last(), said = [];
  await act();
  for (const end = Date.now() + 4000; Date.now() < end;) {
    const now = await last();
    if (now && now !== (said.at(-1) ?? before)) said.push(now);
    await new Promise((done) => setTimeout(done, 80));
  }
  const all = said.join(' | ');
  appendFileSync('spoken.md', `- **${what}**: ${all || `(nothing new after "${before}")`}\n`);
  return all;
};
const example = (page) => page.locator('.example');

test('Button: its name and what it is', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'Button');
  expect(await heard(voiceOver, 'Button, focus', () => example(page).getByRole('button').focus())).toMatch(/Save changes.*button/i);
});

test('TextField: label, kind and help', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'TextField');
  const said = await heard(voiceOver, 'TextField, focus', () => example(page).getByRole('textbox').focus());
  expect(said).toMatch(/Email/); expect(said).toMatch(/edit text|text field/i);
});

test('Checkbox: its state, before and after', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'Checkbox');
  const box = example(page).getByRole('checkbox');
  expect(await heard(voiceOver, 'Checkbox, focus', () => box.focus())).toMatch(/I accept the terms.*unticked|unchecked.*I accept the terms|I accept the terms.*unchecked|unticked.*I accept the terms/i);
  expect(await heard(voiceOver, 'Checkbox, Space', () => page.keyboard.press('Space'))).toMatch(/(^|[^n])(ticked|checked)/i);
});

test('Tabs: which one is chosen', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'Tabs');
  await heard(voiceOver, 'Tabs, focus', () => example(page).getByRole('tab', { name: 'About' }).focus());
  expect(await heard(voiceOver, 'Tabs, arrow right', () => page.keyboard.press('ArrowRight'))).toMatch(/Care.*tab/i);
});

test('Menu: opens and names its actions', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'Menu');
  await heard(voiceOver, 'Menu, focus', () => example(page).getByRole('button').focus());
  const opened = await heard(voiceOver, 'Menu, Enter', () => page.keyboard.press('Enter'));
  appendFileSync('spoken.md', `- **Menu, under the cursor**: ${await voiceOver.itemText()}\n`);
  const down = await heard(voiceOver, 'Menu, arrow down', () => page.keyboard.press('ArrowDown'));
  const up = await heard(voiceOver, 'Menu, arrow up', () => page.keyboard.press('ArrowUp'));
  expect(opened).toMatch(/menu|Print/i); expect(down).toMatch(/Copy/); expect(up).toMatch(/Print/);
});

test('Dialog: says its title when it opens, and gives the focus back', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'Dialog');
  await heard(voiceOver, 'Dialog, focus', () => example(page).getByRole('button').first().focus());
  expect(await heard(voiceOver, 'Dialog, Enter', () => page.keyboard.press('Enter'))).toMatch(/Delete this order/);
  expect(await heard(voiceOver, 'Dialog, Escape', () => page.keyboard.press('Escape'))).toMatch(/Delete order/);
});

test('Combobox: the choice under the arrow', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'Combobox');
  const box = example(page).getByRole('combobox');
  expect(await heard(voiceOver, 'Combobox, focus', () => box.focus())).toMatch(/Ship to/);
  await heard(voiceOver, 'Combobox, arrow down', () => page.keyboard.press('ArrowDown'));
  const chosen = await box.getAttribute('aria-activedescendant'), words = chosen && await page.locator(`[id="${chosen}"]`).innerText();
  expect(words).toBeTruthy();
  expect(await heard(voiceOver, 'Combobox, down and up', async () => { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(900); await page.keyboard.press('ArrowUp'); })).toContain(words.trim());
});

test('DatePicker: the day under the arrow', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'DatePicker');
  const opener = example(page).getByRole('button').first();
  await heard(voiceOver, 'DatePicker, focus', () => opener.focus());
  await heard(voiceOver, 'DatePicker, Enter', () => page.keyboard.press('Enter'));
  expect(await heard(voiceOver, 'DatePicker, arrow right', () => page.keyboard.press('ArrowRight'))).toMatch(/\d/);
});

test('Toast: is spoken without moving the focus', async ({ page, voiceOver }) => {
  await open(page, voiceOver, 'Toast');
  const button = example(page).getByRole('button').first();
  await button.focus();
  const before = await page.evaluate(() => document.activeElement?.textContent);
  const said = await heard(voiceOver, 'Toast, Enter', () => page.keyboard.press('Enter'));
  const words = (await page.locator('.ph-toast').first().innerText()).split('\n')[0].trim();
  expect(said).toContain(words);
  expect(await page.evaluate(() => document.activeElement?.textContent)).toBe(before);
});
