import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for(const scenario of [
    {interest:'Patrimonio y cultura',limit:'Hasta 4 horas',mode:'A pie',titles:['Centro: patrimonio y sabores']},
    {interest:'Comer y beber',limit:'Hasta 4 horas',mode:'A pie',titles:['Centro: patrimonio y sabores']},
    {interest:'Naturaleza',limit:'Hasta 5 horas',mode:'En vehículo',titles:['Naturaleza urbana']},
    {interest:'Patrimonio y cultura',limit:'Hasta 7 horas',mode:'En vehículo',titles:['Costa: patrimonio y paisaje']},
    {interest:'Un poco de todo',limit:'Hasta 5 horas',mode:'En vehículo',titles:['Naturaleza urbana']},
    {interest:'Un poco de todo',limit:'No estoy seguro',mode:'En vehículo',titles:['Naturaleza urbana','Costa: patrimonio y paisaje']},
  ])test('selección por interés, duración y medio: '+scenario.interest+' · '+scenario.limit+' · '+scenario.mode,async({page})=>{
    await page.goto('/planificar/');
    await page.getByRole('radio',{name:scenario.interest,exact:true}).check();
    await page.getByRole('button',{name:'Continuar',exact:true}).click();
    await expect(page.getByRole('radio')).toHaveCount(4);
    for(const name of ['Hasta 4 horas','Hasta 5 horas','Hasta 7 horas','No estoy seguro'])await expect(page.getByRole('radio',{name,exact:true})).toBeVisible();
    await page.getByRole('radio',{name:scenario.limit,exact:true}).check();
    await page.getByRole('button',{name:'Continuar',exact:true}).click();
    await expect(page.getByLabel('Hora',{exact:true})).toHaveCount(0);
    await expect(page.locator('input[type=time]')).toHaveCount(0);
    await page.getByRole('radio',{name:scenario.mode,exact:true}).check();
    await page.getByLabel('Fecha',{exact:true}).fill('2026-10-13');
    await page.getByRole('button',{name:'Ver resultado',exact:true}).click();
    await expect(page.getByRole('heading',{name:'Estas propuestas coinciden con tus opciones.',exact:true})).toBeVisible();
    await expect(page.locator('.route-card h3')).toHaveText(scenario.titles);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
});

test('el resultado vacío respeta el límite y los cierres diarios, sin mostrar alternativas fuera del filtro',async({page})=>{
  for(const scenario of [
    {limit:'Hasta 5 horas',mode:'En vehículo',date:'2026-10-13',reason:'supera el tiempo disponible'},
    {limit:'Hasta 4 horas',mode:'A pie',date:'2026-10-19',reason:'Sin atención en el horario semanal publicado'},
  ]){
    await page.goto('/planificar/');await page.getByRole('radio',{name:'Patrimonio y cultura',exact:true}).check();
    await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('radio',{name:scenario.limit,exact:true}).check();
    await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('radio',{name:scenario.mode,exact:true}).check();
    await page.getByLabel('Fecha',{exact:true}).fill(scenario.date);await page.getByRole('button',{name:'Ver resultado',exact:true}).click();
    await expect(page.getByRole('heading',{name:'No hay propuestas para estas opciones.',exact:true})).toBeVisible();
    await expect(page.locator('.route-card')).toHaveCount(0);await expect(page.locator('.planner-result')).toContainText(scenario.reason);
    await page.getByRole('button',{name:'Cambiar opciones',exact:true}).click();
    await expect(page.getByRole('radio',{name:'Patrimonio y cultura',exact:true})).toBeChecked();
    await page.getByRole('button',{name:'Continuar',exact:true}).click();await expect(page.getByRole('radio',{name:scenario.limit,exact:true})).toBeChecked();
    await page.getByRole('button',{name:'Continuar',exact:true}).click();await expect(page.getByLabel('Fecha',{exact:true})).toHaveValue(scenario.date);
  }
});
