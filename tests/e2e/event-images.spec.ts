import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import type {Dataset} from '../../src/domain/types';
const data=JSON.parse(fs.readFileSync('content/catalogo.editorial.json','utf8')) as Dataset;
const events=data.eventos.filter(e=>e.imagenes.some(i=>i.ruta.startsWith('/images/eventos/')));
for(const event of events)test(`${event.slug}: imagen estática completa`,async({page},info)=>{
 await page.goto(`/eventos/${event.slug}/`);const figure=page.locator('.event-image:visible'),img=figure.locator('img');
 await expect(img).toHaveCount(1);await expect(img).toHaveAttribute('alt',event.imagenes[0].textoAlternativo);
 await expect(img).toHaveAttribute('srcset',/\d+w/);await expect(figure.locator('.event-image-placeholder')).toHaveCount(0);
 await expect.poll(()=>img.evaluate(i=>(i as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
 expect(await img.evaluate(i=>getComputedStyle(i).objectFit)).toBe('contain');
 await expect(figure.locator('button,canvas,dialog')).toHaveCount(0);
 await expect(figure.locator('figcaption')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 if(['fic-2026','bafuach-2026','tryo-mistral-2026','fluvial-comedor-2026','fluvial-brigida-2026','fluvialito-2026','fluvial-cister-2026'].includes(event.slug))await figure.screenshot({path:`docs/validacion/eventos-imagenes-2026-10-08/${event.slug}-${info.project.name}.png`});
});
test('imagen fallida conserva el estado pendiente',async({page})=>{
 await page.route('**/images/eventos/fic-2026/**',r=>r.abort());await page.goto('/eventos/fic-2026/');
 await expect(page.getByRole('img',{name:'Imagen pendiente de 33.º FICValdivia'})).toBeVisible();
});
