import {test,expect} from '@playwright/test';

const title='Caravana navideña Coca-Cola Zero Azúcar en Valdivia';
const slug='caravana-coca-cola-valdivia-2026';

test('la caravana aparece en portada, agenda y detalle con su afiche',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-12-04T23:15:00Z'));
  await page.goto('/');
  const homeAgenda=page.getByRole('region',{name:'Agenda de Valdivia',exact:true});
  await expect(homeAgenda.getByRole('link',{name:title,exact:true})).toBeVisible();

  await page.goto('/eventos/');
  await expect(page.getByRole('link',{name:title,exact:true})).toBeVisible();
  await page.getByRole('link',{name:title,exact:true}).click();

  await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
  await expect(page.getByText('20:30',{exact:false})).toBeVisible();
  await expect(page.getByText('Parque Saval y recorrido urbano por Valdivia')).toBeVisible();
  const flyer=page.locator('.event-image img');
  await expect(flyer).toHaveAttribute('src',`/images/eventos/${slug}/cocacola.jpg`);
  await expect.poll(()=>flyer.evaluate(image=>(image as HTMLImageElement).naturalWidth)).toBe(768);
  await expect(page.getByRole('link',{name:'Ver información del evento'})).toHaveAttribute(
    'href',
    'https://munivaldivia.cl/2026/12/02/municipio-confirma-horario-y-recorrido-de-la-caravana-navidena-coca-cola-y-encendido-del-arbol-de-navidad-en-valdivia/'
  );
});
