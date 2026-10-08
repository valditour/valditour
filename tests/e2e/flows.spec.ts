import {test,expect} from '@playwright/test';import AxeBuilder from '@axe-core/playwright';
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2026-10-08T12:00:00Z'));});
test('las fichas de lugares muestran horarios publicados sin controles de visita',async({page})=>{
 await page.goto('/lugares/castillo-niebla/');
 await expect(page.getByLabel('Fecha',{exact:true})).toHaveCount(0);await expect(page.getByLabel('Hora',{exact:true})).toHaveCount(0);
 await expect(page.getByText('Selecciona fecha y hora',{exact:true})).toHaveCount(0);
 await expect(page.getByRole('heading',{name:'Horarios y cierres'})).toBeVisible();
 await page.goto('/lugares/jardin-botanico/');await expect(page.locator('.schedule-rows')).toContainText('9:00 a 19:00 hrs.');
 await page.getByRole('button',{name:'Información sobre horarios y cierres',exact:true}).click();await expect(page.getByRole('dialog',{name:'Horarios y cierres'})).toContainText('La UACh publica 09:00–19:00');
 await page.goto('/lugares/museo-telecomunicaciones/');await expect(page.getByText('Último ingreso:',{exact:true})).toBeVisible();
 await page.getByText('Fechas especiales y cierres',{exact:true}).click();await expect(page.locator('.schedule-date-row').filter({hasText:'24 dic'})).toContainText('Cerrado');
 await page.getByRole('button',{name:'Información sobre cierre · 24 dic · cada año',exact:true}).click();await expect(page.getByRole('dialog',{name:'Cierre · 24 dic · cada año'})).toContainText('Cierre programado del operador');
});
test('buscar conserva filtros y muestra la ficha estática',async({page})=>{
 await page.goto('/explorar/?categoria=patrimonio');await page.getByRole('searchbox',{name:'Buscar lugar o zona'}).fill('niebla');await page.getByRole('link',{name:'Ver información'}).click();await expect(page.getByRole('heading',{name:'Horarios y cierres'})).toBeVisible();await expect(page.getByLabel('Fecha',{exact:true})).toHaveCount(0);await page.getByRole('link',{name:'Volver a resultados'}).click();await expect(page.getByRole('searchbox',{name:'Buscar lugar o zona'})).toHaveValue('niebla');await expect(page.getByRole('combobox',{name:'Categoría',exact:true})).toHaveValue('patrimonio');
});
test('el catálogo conserva fecha y hora y el asistente pide solo fecha',async({page})=>{
  for(const width of [319,360,390,480,885]){
    await page.setViewportSize({width,height:800});
    for(const path of ['/explorar/','/planificar/']){
      await page.goto(path);
      if(path==='/explorar/')await page.getByText('Consultar apertura para una visita',{exact:true}).click();
      if(path==='/planificar/'){
        await page.getByRole('button',{name:'Continuar',exact:true}).click();
        await page.getByRole('button',{name:'Continuar',exact:true}).click();
      }
      await expect(page.getByLabel('Fecha',{exact:true})).toBeVisible();
      if(path==='/explorar/')await expect(page.getByLabel('Hora',{exact:true})).toBeVisible();else await expect(page.getByLabel('Hora',{exact:true})).toHaveCount(0);
      await page.evaluate(async()=>{await document.fonts.ready;});
      const fields=await page.locator('.visit-controls input').evaluateAll(inputs=>inputs.map(input=>{
        const rect=input.getBoundingClientRect(),label=input.closest('label')!.getBoundingClientRect();
        return {left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,labelLeft:label.left,labelRight:label.right};
      }));
      expect(fields).toHaveLength(path==='/explorar/'?2:1);
      for(const field of fields){expect(field.left).toBeGreaterThanOrEqual(field.labelLeft-1);expect(field.right).toBeLessThanOrEqual(field.labelRight+1);}
      const [date,time]=fields;
      if(time)expect(date.left<time.right&&date.right>time.left&&date.top<time.bottom&&date.bottom>time.top).toBe(false);
      await page.getByLabel('Fecha',{exact:true}).fill('2026-10-13');
      if(path==='/explorar/')await page.getByLabel('Hora',{exact:true}).fill('14:00');
      await expect(page.getByLabel('Fecha',{exact:true})).toHaveValue('2026-10-13');
      if(path==='/explorar/')await expect(page.getByLabel('Hora',{exact:true})).toHaveValue('14:00');
    }
  }
});
test('ruta sin socios tiene alternativa y términos no premarcados',async({page})=>{
 await page.goto('/planificar/');await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByRole('button',{name:'Continuar',exact:true}).click();await page.getByLabel('Fecha',{exact:true}).fill('2026-10-13');await page.getByLabel('Incluir comercio asociado').check();await page.getByRole('button',{name:'Ver resultado'}).click();await expect(page.getByRole('heading',{name:'No hay un comercio asociado compatible.'})).toBeVisible();await page.getByRole('button',{name:'Continuar sin comercio asociado'}).click();await expect(page.getByRole('heading',{name:'Estas propuestas coinciden con tus opciones.'})).toBeVisible();await page.getByRole('link',{name:'Ver propuesta',exact:true}).first().click();const checkbox=page.getByRole('checkbox');await expect(checkbox).not.toBeChecked();await expect(page.getByRole('button',{name:'Aceptar y continuar'})).toBeDisabled();await checkbox.check();await page.getByRole('button',{name:'Aceptar y continuar'}).click();await expect(page.getByRole('button',{name:'Imprimir o guardar PDF'})).toBeVisible();
});
test('favoritos sobreviven y se pueden borrar',async({page})=>{
 await page.goto('/lugares/jardin-botanico/');await page.getByRole('button',{name:'Guardar en favoritos: Jardín Botánico UACh'}).click();await page.reload();await expect(page.getByRole('button',{name:'Quitar de favoritos: Jardín Botánico UACh'})).toHaveAttribute('aria-pressed','true');await page.goto('/favoritos/');await expect(page.getByRole('heading',{name:'Jardín Botánico UACh'})).toBeVisible();await page.goto('/privacidad/');await page.getByRole('button',{name:'Borrar favoritos y confirmación'}).click();await page.getByRole('button',{name:'Confirmar borrado',exact:true}).click();await page.goto('/favoritos/');await expect(page.getByRole('heading',{name:'Tu lista está por descubrir.'})).toBeVisible();
});

test('correcciones prepara un correo con destinatario y ficha sin envío automático',async({page})=>{
  for(const path of ['/lugares/jardin-botanico/?volver=%2Fexplorar%2F','/eventos/fic-2026/','/rutas/naturaleza-urbana/','/informacion/']){
    await page.goto(path);
    const link=page.getByRole('link',{name:'Informar un dato incorrecto',exact:true});
    await expect(link).toBeVisible();
    const subject=path==='/informacion/'?'Consulta editorial sobre Valditour':await page.getByRole('heading',{level:1}).innerText();
    const canonical=new URL(page.url());
    await expect.poll(async()=>new URL((await link.getAttribute('href'))!).searchParams.get('body')||'').toContain(canonical.origin+canonical.pathname);
    const draft=new URL((await link.getAttribute('href'))!);
    expect(draft.protocol).toBe('mailto:');
    expect(draft.pathname).toBe('valditour11@gmail.com');
    expect(draft.searchParams.get('subject')).toBe('Corrección Valditour: '+subject);
    expect(draft.searchParams.get('body')).toContain('Dato incorrecto:');
    expect(draft.searchParams.get('body')).not.toContain('volver=');
    await expect(page.getByText('El canal de correcciones se habilitará al designar un contacto editorial operativo.',{exact:true})).toHaveCount(0);
  }
});
test('sin coordenadas no hay marcadores inventados; fallo de mapa conserva lista',async({page})=>{
 await page.route('https://tile.openstreetmap.org/**',r=>r.abort());await page.goto('/explorar/');await page.getByRole('button',{name:'Ver mapa'}).click();await expect(page.getByText('0 entradas comprobadas.',{exact:false})).toBeVisible();await expect(page.getByRole('heading',{name:'Feria Fluvial de Valdivia'})).toBeVisible();await expect(page.getByRole('button',{name:'Reintentar mapa'})).toBeVisible({timeout:15000});
});
test('agenda, reflujo y accesibilidad automática',async({page})=>{
 await page.goto('/eventos/');await expect(page.getByRole('heading',{name:'33.º FICValdivia'})).toBeVisible();await expect(page.getByRole('link',{name:'Fluvial: Young Cister'})).toBeVisible();await page.goto('/');const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(axe.violations).toEqual([]);await page.setViewportSize({width:320,height:800});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
test('almacenamiento bloqueado conserva el catálogo y una preferencia temporal',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(Storage.prototype,'getItem',{value:()=>{throw new DOMException('Bloqueado','SecurityError');}});Object.defineProperty(Storage.prototype,'setItem',{value:()=>{throw new DOMException('Bloqueado','SecurityError');}});});await page.goto('/lugares/jardin-botanico/');await page.getByRole('button',{name:'Guardar en favoritos: Jardín Botánico UACh'}).click();await expect(page.getByText('Tus preferencias se conservarán solo durante esta visita:',{exact:false})).toBeVisible();await expect(page.getByRole('heading',{name:'Jardín Botánico UACh',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Quitar de favoritos: Jardín Botánico UACh'})).toHaveAttribute('aria-pressed','true');
});
test('teclado, enlace directo y 404 tienen recuperación',async({page})=>{
 await page.goto('/');await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Saltar al contenido'})).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('main')).toBeFocused();const response=await page.goto('/no-existe-en-la-demo/');expect(response?.status()).toBe(404);await expect(page.getByRole('heading',{name:'Este camino no está en la muestra.'})).toBeVisible();await page.getByRole('link',{name:'Explorar lugares',exact:true}).click();await expect(page.getByRole('heading',{name:'Encuentra tu próximo lugar.'})).toBeVisible();
});

test('alojamiento consulta reservas fuera de Valditour y no usa apertura turística',async({page})=>{
  await page.goto('/explorar/?categoria=patrimonio');
  await page.getByText('Consultar apertura para una visita',{exact:true}).click();
  await page.getByLabel('Solo lugares en horario de atención según datos publicados').check();
  await page.getByRole('combobox',{name:'Categoría',exact:true}).selectOption('alojamiento');
  await page.getByRole('combobox',{name:'Zona',exact:true}).selectOption('valdivia-urbana');
  await expect(page.getByRole('link',{name:'Hotel Naguilan',exact:true})).toBeVisible();
  await expect(page.getByText('Consultar apertura para una visita',{exact:true})).toHaveCount(0);
  await page.getByRole('link',{name:'Hotel Naguilan',exact:true}).click();
  await page.getByRole('link',{name:'Volver a resultados'}).click();
  await expect(page.getByRole('combobox',{name:'Categoría',exact:true})).toHaveValue('alojamiento');
  await expect(page.getByRole('combobox',{name:'Zona',exact:true})).toHaveValue('valdivia-urbana');
  for(const [slug,url] of [['hotel-naguilan','https://www.hotelnaguilan.com/'],['hotel-melillanca','https://hotelmelillanca.cl/'],['hotel-villa-del-rio','https://villadelrio.cl/']]){
    await page.goto(`/lugares/${slug}/`);
    await expect(page.getByRole('heading',{name:'Disponibilidad y reservas'})).toBeVisible();
    await expect(page.getByRole('heading',{name:'Horarios y cierres'})).toHaveCount(0);
    await expect(page.getByLabel('Fecha',{exact:true})).toHaveCount(0);
    const sources=page.getByRole('region',{name:'Fuentes de esta ficha',exact:true});
    const summary=sources.locator('summary');
    await expect(summary).toHaveText('Ver Fuentes');
    await expect(sources.locator('details')).not.toHaveAttribute('open','');
    await expect(sources.getByRole('heading',{name:'Fuentes de esta ficha',exact:true})).toBeHidden();
    await summary.press('Enter');
    await expect(sources.getByRole('heading',{name:'Fuentes de esta ficha',exact:true})).toBeVisible();
    await expect(sources.locator('li a')).toHaveCount(slug==='hotel-naguilan'?4:5);
    await summary.press('Space');
    await expect(sources.getByRole('heading',{name:'Fuentes de esta ficha',exact:true})).toBeHidden();
    const official=page.getByRole('link',{name:/Consultar en la web oficial/});
    await expect(official).toHaveAttribute('href',url);
    await expect(official).toHaveAttribute('target','_blank');
    await expect(official).toHaveAttribute('rel','noopener noreferrer');
    await page.getByRole('button',{name:'Información sobre disponibilidad y reservas',exact:true}).click();
    await expect(page.getByText('La consulta y la reserva se realizan fuera de Valditour.',{exact:true})).toBeVisible();
    await page.getByRole('button',{name:'Cerrar información',exact:true}).click();
  }
  const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
  expect(axe.violations).toEqual([]);
});

test('las aclaraciones se abren sobre el contenido y se cierran con teclado o toque',async({page})=>{
  await page.goto('/lugares/jardin-botanico/');
  const trigger=page.getByRole('button',{name:'Información sobre ubicación y acceso',exact:true});
  const pending=page.getByText('La entrada exacta y las indicaciones de acceso están pendientes de comprobar.',{exact:true});
  await expect(pending).toBeHidden();
  await trigger.focus();await page.keyboard.press('Enter');
  const card=page.getByRole('dialog',{name:'Ubicación y acceso',exact:true});
  await expect(card).toBeVisible();await expect(pending).toBeVisible();
  await expect(card.getByRole('button',{name:'Cerrar información'})).toBeFocused();
  await page.keyboard.press('Tab');await expect(card.getByRole('button',{name:'Cerrar información'})).toBeFocused();
  const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();expect(axe.violations).toEqual([]);
  await page.keyboard.press('Escape');await expect(card).toBeHidden();await expect(trigger).toBeFocused();
  for(const width of [319,390,602,1366]){
    await page.setViewportSize({width,height:620});await trigger.click();await expect(card).toBeVisible();
    const bounds=await card.boundingBox();expect(bounds!.x).toBeGreaterThanOrEqual(0);expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(width+1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await card.getByRole('button',{name:'Cerrar información'}).click();await expect(card).toBeHidden();
  }
});
