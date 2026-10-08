import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFileSync} from 'node:fs';
import type {Dataset} from '../../src/domain/types';
import {durationText} from '../../src/domain/route-estimate';
const dataset=JSON.parse(readFileSync('content/catalogo.editorial.json','utf8')) as Dataset;

test('las rutas muestran medio, tiempos, conexiones dirigidas y regreso separado',async({page})=>{
  for(const r of dataset.rutas){
    await page.goto(`/rutas/${r.slug}/`);
    const summary=page.locator('main .route-estimate:visible'),e=r.estimacionEditorial!;
    await expect(summary).toHaveCount(1);
    await expect(summary.getByRole('heading',{name:'Tiempo total aproximado',exact:true})).toBeVisible();
    await expect(summary).toContainText(durationText(e.totalMin));
    await expect(summary).toContainText('No incluido en el total');
    const directions=summary.getByRole('link',{name:'Actualizar en Google Maps'});
    await expect(directions).toHaveCount(e.conexiones.length);
    for(let i=0;i<e.conexiones.length;i++)expect(new URL((await directions.nth(i).getAttribute('href'))!).searchParams.get('travelmode')).toBe(r.modoPrincipal==='a_pie'?'walking':'driving');
    await expect(page.locator('main .itinerary:visible > li')).toHaveCount(r.paradas.length);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
    expect(axe.violations).toEqual([]);
  }
});

test('IRONMAN distingue sus largadas y O’Brien conserva turnos sin apertura continua',async({page})=>{
  const half=dataset.eventos.find(e=>e.id==='ironman-703-2026')!;
  await page.goto(`/eventos/${half.slug}/`);
  const panel=page.locator('main .detail-sidebar:visible');
  await expect(panel).toHaveCount(1);
  for(const h of half.horariosPublicados!)await expect(panel).toContainText(`${h.hora} · ${h.actividad}`);
  await expect(page.getByText('Programa preliminar',{exact:true})).toBeVisible();
  await page.goto('/lugares/submarino-obrien/');
  await expect(page.locator('.schedule-rows')).toContainText('9:40 · 10:30 · 11:20 · 12:10 · 14:30 · 15:20 · 16:10 · 17:00');
  await page.getByRole('button',{name:'Información sobre horarios y cierres',exact:true}).click();
  await expect(page.getByText(dataset.lugares.find(p=>p.id==='submarino-obrien')!.horarios.textoPublicado!,{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
