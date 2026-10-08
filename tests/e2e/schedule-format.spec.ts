import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import type {Dataset} from '../../src/domain/types';
const data=JSON.parse(readFileSync('content/catalogo.editorial.json','utf8')) as Dataset;

for(const p of data.lugares){
  test(`horarios y aclaraciones de ${p.slug}`,async({page})=>{
    await page.goto(`/lugares/${p.slug}/`);
    const card=page.locator('main .published-schedule:visible');
    await expect(card).toHaveCount(1);
    await expect(card.locator('.schedule-rows')).toBeVisible();
    for(const text of p.horarios.observaciones||[])await expect(card.getByText(text,{exact:true})).not.toBeVisible();
    await expect(card.getByText(p.horarios.textoPublicado!,{exact:true})).not.toBeVisible();
    if(p.categoria!=='alojamiento')await expect(card.getByText('Fechas especiales y cierres',{exact:true})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await card.getByRole('button',{name:p.categoria==='alojamiento'?'Información sobre disponibilidad y reservas':'Información sobre horarios y cierres',exact:true}).click();
    const dialog=page.getByRole('dialog').filter({visible:true});
    await expect(dialog).toContainText(p.horarios.textoPublicado!);
    await page.keyboard.press('Escape');
  });
}

test('temporadas y cierres aparecen bajo los horarios y su motivo se consulta aparte',async({page})=>{
  await page.goto('/lugares/castillo-niebla/');
  const card=page.locator('main .published-schedule:visible');
  await expect(card.locator('.schedule-rows')).toContainText('Martes a sábado:10:00 a 17:00 hrs.');
  await card.getByText('Fechas especiales y cierres',{exact:true}).click();
  await expect(card.locator('.schedule-seasons')).toContainText('1 ene al 29 feb');
  const dates=card.locator('.schedule-date-row');
  await expect(dates).toHaveCount(8);
  await expect(dates.first()).toContainText('1 ene · cada año');
  await expect(dates.first()).toContainText('Cerrado');
  await expect(dates.first().getByText('Cierre programado publicado por el museo',{exact:true})).not.toBeVisible();
  await dates.first().getByRole('button').click();
  await expect(page.getByRole('dialog').filter({visible:true})).toContainText('Cierre programado publicado por el museo');
  await page.keyboard.press('Escape');
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
});

test('las paradas de rutas reutilizan los horarios sin aplicar el bloque a eventos',async({page})=>{
  const route=data.rutas.find(r=>r.slug==='centro-patrimonio-sabores')!;
  await page.goto(`/rutas/${route.slug}/`);
  await expect(page.locator('main .itinerary:visible .published-schedule')).toHaveCount(route.paradas.length);
  await page.locator('main .itinerary:visible .published-schedule').first().getByRole('button',{name:'Información sobre horarios y cierres',exact:true}).click();
  await expect(page.getByRole('dialog').filter({visible:true})).toBeVisible();
  await page.keyboard.press('Escape');
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
  await page.goto('/eventos/ironman-703-2026/');
  await expect(page.locator('.published-schedule')).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Para organizarte'})).toBeVisible();
});
