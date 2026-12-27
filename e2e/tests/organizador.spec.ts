import { expect, test } from '@playwright/test';

import { testarAcessibilidade } from '../apoio/acessibilidade';

test('a página inicial abre', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Ticket Show · Organizador');
});

testarAcessibilidade('/');
