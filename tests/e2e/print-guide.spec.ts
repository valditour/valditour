import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import type {Dataset} from '../../src/domain/types';
const data=JSON.parse(fs.readFileSync('content/catalogo.editorial.json','utf8')) as Dataset;
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-10-08T12:00:00Z'));});
test('fuentes cerradas se imprimen y recuperan su estado',async({page})=>{
  await page.goto('/lugares/hotel-naguilan/');const details=page.locator('.source-details');
  await expect(details).not.toHaveAttribute('open','');
  await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));
  await expect(details).toHaveAttribute('open','');await expect(details.locator('a').first()).toBeVisible();
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(details).not.toHaveAttribute('open','');
  await details.locator('summary').click();
  await page.evaluate(()=>{window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('beforeprint'));window.dispatchEvent(new Event('afterprint'));});await expect(details).toHaveAttribute('open','');
});
for(const route of data.rutas)test(`guía de ${route.slug}: vista previa, fuentes y papel`,async({page},info)=>{
  await page.goto(`/rutas/${route.slug}/`);
  await page.getByRole('checkbox').check();await page.getByRole('button',{name:'Aceptar y continuar'}).click();
  const trigger=page.getByRole('button',{name:'Imprimir o guardar PDF',exact:true});
  await trigger.click();const dialog=page.getByRole('dialog',{name:'Vista previa de tu guía'});
  await expect(dialog).toBeVisible();
  await page.getByLabel('Fecha del paseo').fill('2026-10-13');await page.getByLabel('Salida prevista').fill('09:30');
  const notes='Llevar agua y confirmar el regreso. '+ 'Notas personales para preparar el paseo. '.repeat(4);
  await page.getByLabel('Mis notas (hasta 180 caracteres)').fill(notes.slice(0,180));
  await expect(dialog.locator('.guide-page')).toHaveCount(2);
  await expect(dialog.getByRole('img',{name:'QR del enlace a esta ruta'})).toBeVisible();
  for(const id of route.editorial.fuenteIds){const source=data.fuentes.find(s=>s.id===id)!;expect(await dialog.locator('.guide-sources a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))).toContain(source.url);}
  const overflow=await dialog.evaluate(el=>el.scrollWidth>el.clientWidth+1);expect(overflow).toBe(false);
  await page.evaluate(()=>{window.print=()=>{document.body.dataset.printInvoked='yes';};});
  await dialog.getByRole('button',{name:'Imprimir o guardar PDF',exact:true}).click();
  await expect(page.locator('body')).toHaveAttribute('data-print-invoked','yes');
  if(info.project.name==='desktop'){
    const openPreviewPDF=await page.pdf({format:'Letter',printBackground:true,displayHeaderFooter:false});
    expect(openPreviewPDF.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,'imprimir con la vista previa abierta').toBe(2);
  }
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();
  await expect(page.locator('.source-details')).not.toHaveAttribute('open','');
  await page.emulateMedia({media:'print'});
  const printed=page.locator('body > .route-print-guide');await expect(printed).toBeVisible();
  await expect(page.locator('main')).not.toBeVisible();await expect(printed).toContainText('Llevar agua y confirmar el regreso.');
  await expect(printed.locator('.guide-page')).toHaveCount(2);
  await expect(printed.locator('.guide-sources li').first()).toBeVisible();
  if(info.project.name==='desktop'){
    const directory=path.resolve('docs/validacion/guia-impresion-2026-10-08');fs.mkdirSync(directory,{recursive:true});
    for(const format of ['A4','Letter'] as const){const pdf=await page.pdf({path:path.join(directory,`${route.slug}-${format}.pdf`),format,printBackground:true,displayHeaderFooter:false});expect(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,`${format}: exactamente dos páginas`).toBe(2);}
    await page.setViewportSize({width:794,height:1123});await printed.screenshot({path:path.join(directory,`${route.slug}-vista.png`)});
  }
});
