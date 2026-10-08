import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';

test('la portada caduca eventos con la misma fecha local que la agenda',async({page},testInfo)=>{
  await page.clock.install({time:new Date('2026-10-08T12:00:00Z')});
  await page.goto('/');
  const agenda=page.getByRole('region',{name:'Agenda de Valdivia',exact:true});
  await expect(agenda.getByRole('link',{name:'33.º FICValdivia',exact:true})).toBeVisible();
  await page.clock.setSystemTime(new Date('2027-01-01T12:00:00Z'));
  await page.clock.runFor(60000);
  await expect(agenda.locator('.event-card')).toHaveCount(0);
  await expect(agenda.getByText('No hay próximas actividades anunciadas en esta selección.',{exact:false})).toBeVisible();
  mkdirSync('docs/validacion/correcciones-auditoria-2026-10-08',{recursive:true});
  await agenda.screenshot({path:`docs/validacion/correcciones-auditoria-2026-10-08/portada-sin-eventos-${testInfo.project.name}.png`});
  await page.goto('/eventos/');
  await expect(page.locator('.event-card')).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'No hay actividades con estos filtros.',exact:true})).toBeVisible();
});

test('las variantes anteriores de Entrelagos no se sirven y la portada mantiene la foto difuminada',async({page,request})=>{
  for(const width of [480,800,1200,1536]){
    const response=await request.get(`/images/entrelagos/slagos-mejorada-${width}.webp`);
    expect(response.status()).toBe(404);
  }
  await page.goto('/explorar/?q=entrelagos');
  const cover=page.locator('.place-card .card-art img');
  await expect.poll(()=>cover.evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0&&img.currentSrc.includes('slagos-rostros-difuminados-'))).toBe(true);
  await page.getByRole('link',{name:'Ver información',exact:true}).click();
  await page.getByRole('button',{name:'Ampliar imagen 1',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Fotografías de Salón de Té y Cafetería Entrelagos',exact:true}).locator('img')).toHaveAttribute('src',/slagos-rostros-difuminados-1536\.webp$/);
});
