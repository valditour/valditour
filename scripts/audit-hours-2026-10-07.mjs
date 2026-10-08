import {readFileSync,writeFileSync} from 'node:fs';
import {chromium,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const data=JSON.parse(readFileSync('content/catalogo.editorial.json','utf8'));
const results=[],accessibility=[];
const links=new Map();
async function collectLinks(page,path){
  for(const href of await page.locator('a[href]').evaluateAll(els=>els.map(el=>el.href))){
    const url=new URL(href);
    if(url.origin==='http://127.0.0.1:4173'&&!url.pathname.startsWith('/_next/')){url.hash='';links.set(url.href,path);}
  }
}
const browser=await chromium.launch();
try{
  for(const width of [319,1366]){
    const context=await browser.newContext({viewport:{width,height:900}});
    const page=await context.newPage();
    for(const [type,rows] of [['lugares',data.lugares],['eventos',data.eventos]]){
      for(const row of rows){
        const path=`/${type}/${row.slug}/`;
        const response=await page.goto('http://127.0.0.1:4173'+path);
        expect(response.status()).toBe(200);
        await expect(page.getByRole('heading',{level:1,name:row.nombre||row.titulo,exact:true})).toBeVisible();
        await page.evaluate(async()=>{await document.fonts.ready;});
        if(type==='lugares'){
          if(width<=800)await expect(page.locator('.place-mobile-content')).toBeVisible();
          await expect(page.locator('main input[type=date], main input[type=time]')).toHaveCount(0);
          const schedule=page.locator('main .published-schedule:visible');
          await expect(schedule).toHaveCount(1);
          await expect(schedule.locator('.schedule-rows')).toBeVisible();
          await schedule.getByRole('button',{name:row.categoria==='alojamiento'?'Información sobre disponibilidad y reservas':'Información sobre horarios y cierres',exact:true}).click();
          await expect(page.getByRole('dialog').filter({visible:true})).toContainText(row.horarios.textoPublicado);
          await page.keyboard.press('Escape');
          if(width<=800){
            const headings=await page.locator('.place-mobile-content h2:visible').allTextContents();
            expect(headings[0]).toBe('Qué encontrarás');
            expect(headings[1]).toBe(row.categoria==='alojamiento'?'Disponibilidad y reservas':'Horarios y cierres');
            expect(headings[2]).toBe(row.categoria==='alojamiento'?'Tarifas de alojamiento':'Precios publicados');
            expect(headings[3]).toBe('Ubicación y acceso');
            expect(headings[4]).toBe('Condiciones de accesibilidad');
          }
        }else{
          // Next puede mantener fragmentos de streaming ocultos durante la hidratación.
          await expect(page.locator('main .event-image:visible')).toHaveCount(1);
          const panel=await page.locator('main .detail-sidebar:visible').innerText();
          expect(panel).toContain(row.horariosPublicados?.length>1?'Horarios según categoría':row.fecha.inicioHora||'Horario por confirmar');
          for(const h of row.horariosPublicados||[])expect(panel).toContain(h.hora+' · '+h.actividad);
          if(row.fecha.finHora)expect(panel).toContain('Fin anunciado: '+row.fecha.finHora);
          else expect(panel).toContain('Hora de término por confirmar.');
        }
        const layout=await page.evaluate(()=>{
          const source=document.querySelector('main .source-list, main .source-summary');
          const correction=document.querySelector('main .correction-contact');
          const detail=document.querySelector('main .detail-grid, main .place-mobile-content');
          const sidebar=document.querySelector('main .detail-sidebar');
          return {overflow:document.documentElement.scrollWidth>window.innerWidth,sources:document.querySelectorAll('main .source-list, main .source-summary').length,sourcesAfterContent:source.getBoundingClientRect().top>=detail.getBoundingClientRect().bottom-1,sourceBeforeCorrection:Boolean(source.compareDocumentPosition(correction)&window.Node.DOCUMENT_POSITION_FOLLOWING),sidebarPosition:sidebar?window.getComputedStyle(sidebar).position:null};
        });
        expect(layout.overflow).toBe(false);expect(layout.sources).toBe(1);expect(layout.sourcesAfterContent).toBe(true);expect(layout.sourceBeforeCorrection).toBe(true);
        if(layout.sidebarPosition)expect(layout.sidebarPosition).toBe('static');
        results.push({width,path,...layout});
        await collectLinks(page,path);
      }
    }
    for(const slug of ['entrelagos','el-regreso','hotel-melillanca']){
      await page.goto(`http://127.0.0.1:4173/lugares/${slug}/`);
      const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze();
      accessibility.push({width,slug,violations:axe.violations.map(v=>({id:v.id,impact:v.impact}))});
      expect(axe.violations).toEqual([]);
    }
    await page.goto('http://127.0.0.1:4173/lugares/el-regreso/');
    if(width<=800)await expect(page.locator('.place-mobile-content')).toBeVisible();
    await page.getByRole('heading',{name:'Horarios y cierres',exact:true}).scrollIntoViewIfNeeded();
    await page.screenshot({path:`docs/validacion/horarios-el-regreso-${width}.png`});
    for(const route of data.rutas){
      const path=`/rutas/${route.slug}/`;
      const response=await page.goto('http://127.0.0.1:4173'+path);
      expect(response.status()).toBe(200);
      await expect(page.getByRole('heading',{name:route.nombre,exact:true})).toBeVisible();
      await expect(page.locator('.route-estimate')).toContainText('Regreso opcional al origen');
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
      expect(overflow).toBe(false);
      results.push({width,path,overflow});
      await collectLinks(page,path);
      if(route.slug==='naturaleza-urbana')await page.screenshot({path:`docs/validacion/verificacion-completa-2026-10-07/ruta-naturaleza-${width}.png`});
    }
    if(width===1366)for(const path of ['/','/explorar/','/eventos/','/rutas/','/planificar/','/favoritos/','/informacion/','/privacidad/','/terminos/']){
      await page.goto('http://127.0.0.1:4173'+path);
      await expect(page.getByRole('heading',{level:1})).toBeVisible();
      await collectLinks(page,path);
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);expect(overflow).toBe(false);
      results.push({width,path,overflow});
    }
    await context.close();
    console.log(`Horarios y fechas: 36 fichas revisadas a ${width}px.`);
  }
}finally{await browser.close();}
writeFileSync('docs/validacion/horarios-navegador-2026-10-07.json',JSON.stringify({versionContenido:data.versionContenido,vistas:results.length,resultados:results,accesibilidad:accessibility},null,2)+'\n');
// Comprueba los destinos locales de todas las páginas exportadas y sus interconexiones.
const paths=['/','/explorar/','/eventos/','/rutas/','/planificar/','/favoritos/','/informacion/','/privacidad/','/terminos/',...data.lugares.map(p=>`/lugares/${p.slug}/`),...data.eventos.map(e=>`/eventos/${e.slug}/`),...data.rutas.map(r=>`/rutas/${r.slug}/`)];
for(const path of paths){
  const response=await fetch('http://127.0.0.1:4173'+path);expect(response.status).toBe(200);
  const html=await response.text();
  for(const match of html.matchAll(/href="([^"#]+)"/g)){
    const url=new URL(match[1].replaceAll('&amp;','&'),'http://127.0.0.1:4173'+path);
    if(url.origin==='http://127.0.0.1:4173'&&!url.pathname.startsWith('/_next/'))links.set(url.href,path);
  }
}
const destinations=[];
for(const [url,from] of links){const response=await fetch(url);destinations.push({url,from,status:response.status});expect(response.status).toBe(200);}
writeFileSync('docs/validacion/verificacion-completa-2026-10-07/enlaces-internos.json',JSON.stringify({versionContenido:data.versionContenido,paginas:paths.length,destinos:destinations.length,resultados:destinations},null,2)+'\n');
console.log(`${paths.length} páginas y ${destinations.length} destinos locales sin enlaces rotos.`);
console.log(`${results.length} vistas y ${accessibility.length} comprobaciones axe sin incidencias.`);
