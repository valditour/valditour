import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-10-08T12:00:00Z'));});
test('el regreso y la recarga conservan la consulta completa de apertura',async({page})=>{
  await page.goto('/explorar/?categoria=patrimonio');
  await page.getByText('Consultar apertura para una visita',{exact:true}).click();
  await page.getByLabel('Fecha',{exact:true}).fill('2026-10-13');
  await page.getByLabel('Hora',{exact:true}).fill('14:00');
  await page.getByLabel('Solo lugares en horario de atención según datos publicados').check();
  await expect(page.locator('.place-card')).toHaveCount(2);
  await page.getByRole('link',{name:'Ver información',exact:true}).first().click();
  await page.getByRole('link',{name:'Volver a resultados',exact:true}).click();
  await expect(page.getByLabel('Fecha',{exact:true})).toHaveValue('2026-10-13');
  await expect(page.getByLabel('Hora',{exact:true})).toHaveValue('14:00');
  await expect(page.getByLabel('Solo lugares en horario de atención según datos publicados')).toBeChecked();
  await expect(page.locator('.place-card')).toHaveCount(2);
  await page.reload();
  await expect(page.locator('.place-card')).toHaveCount(2);
  await expect(page.getByLabel('Fecha',{exact:true})).toHaveValue('2026-10-13');
});

test('la agenda conserva fecha zona e historial al volver y recargar',async({page})=>{
  await page.goto('/eventos/');
  await page.getByLabel('Desde la fecha',{exact:true}).fill('2026-10-19');
  await page.getByRole('combobox',{name:'Zona',exact:true}).selectOption('valdivia-urbana');
  await page.getByLabel('Incluir eventos pasados o cancelados').check();
  const count=await page.locator('.event-card').count();
  await page.locator('.event-card h3 a').first().click();
  await page.getByRole('link',{name:'Volver a la agenda',exact:true}).click();
  await expect(page.getByLabel('Desde la fecha',{exact:true})).toHaveValue('2026-10-19');
  await expect(page.getByRole('combobox',{name:'Zona',exact:true})).toHaveValue('valdivia-urbana');
  await expect(page.getByLabel('Incluir eventos pasados o cancelados')).toBeChecked();
  await expect(page.locator('.event-card')).toHaveCount(count);
  await page.reload();
  await expect(page.getByRole('combobox',{name:'Zona',exact:true})).toHaveValue('valdivia-urbana');
});

test('los favoritos de agenda móvil tienen área activa de 44 píxeles',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/eventos/');
  const button=page.getByRole('button',{name:'Guardar en favoritos: 33.º FICValdivia',exact:true});
  const bounds=await button.boundingBox();
  expect(bounds!.width).toBeGreaterThanOrEqual(44);
  expect(bounds!.height).toBeGreaterThanOrEqual(44);
  await button.click();
  await expect(page.getByRole('button',{name:'Quitar de favoritos: 33.º FICValdivia',exact:true})).toHaveAttribute('aria-pressed','true');
});

test('borrar preferencias requiere confirmación y permite cancelar con Escape',async({page})=>{
  await page.goto('/lugares/jardin-botanico/');
  await page.getByRole('button',{name:'Guardar en favoritos: Jardín Botánico UACh',exact:true}).click();
  await page.goto('/privacidad/');
  const trigger=page.getByRole('button',{name:'Borrar favoritos y confirmación',exact:true});
  await trigger.click();
  const dialog=page.getByRole('dialog',{name:'¿Borrar favoritos y confirmación?',exact:true});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button',{name:'Conservar preferencias',exact:true})).toBeFocused();
  const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(axe.violations).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(page.getByText('1 favoritos.',{exact:false})).toBeVisible();
  await trigger.click();
  await dialog.getByRole('button',{name:'Confirmar borrado',exact:true}).click();
  await expect(dialog).toBeHidden();
  await page.goto('/favoritos/');
  await expect(page.getByRole('heading',{name:'Tu lista está por descubrir.',exact:true})).toBeVisible();
});
