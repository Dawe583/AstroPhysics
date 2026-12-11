import { test, expect, type Page, type Locator } from "./fixtures";

async function loaded(page: Page, route: string) {
  await page.goto(route);
  await expect(page.locator('#main-content')).toBeVisible();
  await expect(page.locator('[aria-label="Načítání stránky"]')).toHaveCount(0);
  await page.evaluate(async () => { await document.fonts.ready; });
  await page.waitForTimeout(400);
}
async function preview(page: Page, source: string) {
  await loaded(page, '/research');
  await page.getByPlaceholder('Název poznámky').fill('Integration regression');
  await page.getByPlaceholder('Obsah poznámky…').fill(source);
  await page.getByRole('button', { name: 'Uložit poznámku' }).click();
  await page.getByRole('button', { name: 'Náhled Markdown' }).click();
  const preview = page.locator('.kh-preview');
  await expect(preview).toHaveAttribute('aria-busy', 'false');
  return preview;
}
async function navigate(page: Page, path: string) {
  await page.evaluate(path => { history.pushState({}, '', path); dispatchEvent(new PopStateEvent('popstate')); }, path);
  await expect(page.locator('[aria-label="Načítání stránky"]')).toHaveCount(0);
}
async function offer(page: Page, reject = false) {
  await page.evaluate(reject => {
    const w = window as typeof window & { calls: number };
    w.calls = 0;
    const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: async () => { w.calls++; if (reject) throw new Error('Expired'); await new Promise(r => setTimeout(r, 200)); },
      userChoice: Promise.resolve({ outcome: 'accepted', platform: 'web' }),
    });
    dispatchEvent(event);
  }, reject);
}

test('research: original TeX characters and escaped malformed/hostile content', async ({ page }) => {
  const tex = ['x < y', 'x > y', String.raw`\begin{aligned}a&=b\end{aligned}`, String.raw`a\&b`];
  const p = await preview(page, tex.map(t => `$${t}$`).join('\n') + '\n$\\bad{<img src=x onerror=alert(1)>}$\n<img src=x onerror=alert(1)>');
  await expect(p.locator('.katex')).toHaveCount(4);
  await expect(p.locator('.katex-mathml math')).toHaveCount(4);
  expect(await p.locator('annotation').allTextContents()).toEqual(tex);
  await expect(p.locator('img')).toHaveCount(0);
  await expect(p.locator('.kh-tex-fallback')).toContainText('<img src=x onerror=alert(1)>');
});
test('research: math-like URLs stay opaque and placeholder-like text is literal', async ({ page }) => {
  const p = await preview(page, '[link](https://example.com/$x$?a=1&b=2) @@KHMATH0@@ @@KHCODE0@@ $y$ `code` [bad](javascript:alert)');
  await expect(p.getByRole('link', { name: 'link' })).toHaveAttribute('href', 'https://example.com/$x$?a=1&b=2');
  await expect(p.locator('.katex')).toHaveCount(1);
  await expect(p.locator('.katex-mathml math')).toHaveCount(1);
  expect(await p.locator('annotation[encoding="application/x-tex"]').allTextContents()).toEqual(['y']);
  await expect(p).toContainText('@@KHMATH0@@ @@KHCODE0@@');
  await expect(p.locator('a')).toHaveCount(1);
});
test('install: event before route and leave/return retain prompt', async ({ page }) => {
  await loaded(page, '/'); await offer(page); await navigate(page, '/install');
  const button = page.getByRole('button', { name: 'Nainstalovat AstroLab' });
  await expect(button).toBeVisible();
  await navigate(page, '/research'); await expect(page.getByPlaceholder('Název poznámky')).toBeVisible();
  await navigate(page, '/install'); await expect(button).toBeVisible();
  await button.click(); await expect(button).toHaveCount(0);
});
test('install: rejected prompt clears controls without unhandled rejection', async ({ page }) => {
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  await loaded(page, '/install'); await offer(page, true);
  await page.getByRole('button', { name: 'Nainstalovat AstroLab' }).click();
  await expect(page.getByRole('button', { name: 'Nainstalovat AstroLab' })).toHaveCount(0);
  await expect(page.getByTestId('install-prompt-status')).toContainText('Instalaci se nepodařilo spustit');
  expect(errors).toEqual([]);
});
test('install: rapid activation consumes once and appinstalled clears state', async ({ page }) => {
  await loaded(page, '/install'); await offer(page);
  await page.getByRole('button', { name: 'Nainstalovat AstroLab' }).evaluate((b: HTMLButtonElement) => { b.click(); b.click(); });
  expect(await page.evaluate(() => (window as typeof window & { calls: number }).calls)).toBe(1);
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
  await expect(page.getByRole('heading', { name: 'AstroLab je nainstalovaný' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Nainstalovat AstroLab' })).toHaveCount(0);
});
test('install: current release is explicit', async ({ page }) => {
  await loaded(page, '/install');
  await expect(page.getByText('AstroLab 0.2.0-beta.1', { exact: true })).toBeVisible();
  await expect(page.getByText(/web v2.1.0/)).toHaveCount(0);
});
async function keyboardScroll(page: Page, formula: Locator) {
  await expect(formula).toHaveAttribute('role', 'region');
  expect(await formula.getAttribute('aria-label')).toBeTruthy();
  await expect(formula).toHaveAttribute('tabindex', '0');
  await expect(formula.locator('.katex-mathml')).toBeAttached();
  expect(await formula.evaluate(el => el.scrollWidth > el.clientWidth + 20)).toBe(true);
  // Enter via Tab, not programmatic focus on the equation.
  await formula.evaluate(el => { const b = document.createElement('button'); b.id = 'tab-start'; el.before(b); b.focus(); });
  await page.keyboard.press('Tab'); await expect(formula).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => formula.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  const right = await formula.evaluate(el => el.scrollLeft);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => formula.evaluate(el => el.scrollLeft)).toBeLessThan(right);
  await page.locator('#tab-start').evaluate(el => el.remove());
}
test('math: overflowing core equation is keyboard scrollable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 }); await loaded(page, '/lab');
  const formula = page.locator('.math-formula--display').filter({ has: page.locator('annotation', { hasText: /D_C/ }) }).first();
  await keyboardScroll(page, formula);
});
test('math: populated research equation is keyboard scrollable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  const p = await preview(page, '$$' + 'x_1+x_2+x_3+x_4+x_5+x_6+x_7+x_8+x_9+x_{10}=y' + '$$');
  await page.evaluate(async () => { await document.fonts.ready; });
  await keyboardScroll(page, p.locator('[role="region"], .katex-display').first());
});
