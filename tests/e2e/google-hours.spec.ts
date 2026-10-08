import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('la ventana identifica Google en cursiva y subrayado y conserva la discrepancia con Instagram',async({page})=>{
  await page.goto('/lugares/feria-fluvial/');
  await expect(page.locator('.schedule-rows')).toContainText('8:00 a 16:30 hrs.');
  await expect(page.getByText(/Instagram de la Feria Fluvial publica atención/)).not.toBeVisible();
  await page.getByRole('button',{name:'Información sobre horarios y cierres'}).click();
  const dialog=page.getByRole('dialog',{name:'Horarios y cierres'});
  const label=dialog.locator('em u');
  await expect(label).toHaveText('Horario obtenido de Google Maps para contrastar.');
  await expect(label).toHaveCSS('text-decoration-line','underline');
  await expect(label).toHaveCSS('font-style','italic');
  await expect(dialog).toContainText('lunes a viernes 07:00–17:00');
  await expect(dialog).toContainText('No coincide con el perfil de Instagram');
  await expect(dialog.getByRole('link',{name:/Ver ficha en Google Maps/})).toHaveAttribute('href',/google.com\/maps\/place\/Feria/);
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
});

test('Google sin horario y apertura de 24 horas no se presentan como ingreso confirmado',async({page})=>{
  for(const slug of ['castillo-corral','reserva-costera-valdiviana','playa-curinanco']){
    await page.goto(`/lugares/${slug}/`);
    await page.getByRole('button',{name:'Información sobre horarios y cierres'}).click();
    const dialog=page.getByRole('dialog',{name:'Horarios y cierres'});
    await expect(dialog.locator('em u')).toHaveText('Google Maps consultado: sin horario publicado.');
    await expect(dialog).toContainText('no permite completar el horario ni afirmar apertura permanente');
  }
  await page.goto('/lugares/torreon-canelos/');
  await page.getByRole('button',{name:'Información sobre horarios y cierres'}).click();
  const dialog=page.getByRole('dialog',{name:'Horarios y cierres'});
  await expect(dialog.locator('em u')).toHaveText('Horario obtenido de Google Maps.');
  await expect(dialog).toContainText('no confirma que se pueda ingresar al monumento a cualquier hora');
});

test('una ficha con horario del operador no recibe atribución automática a Google',async({page})=>{
  await page.goto('/lugares/parque-oncol/');
  await page.getByRole('button',{name:'Información sobre horarios y cierres'}).click();
  await expect(page.getByRole('dialog',{name:'Horarios y cierres'}).locator('em u')).toHaveCount(0);
});
