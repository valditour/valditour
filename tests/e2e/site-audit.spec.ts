import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import type {Dataset} from '../../src/domain/types';
const data=JSON.parse(readFileSync('content/catalogo.editorial.json','utf8')) as Dataset;
const paths=['/','/explorar/','/eventos/','/rutas/','/planificar/','/favoritos/','/informacion/','/privacidad/','/terminos/',...data.lugares.map(p=>`/lugares/${p.slug}/`),...data.eventos.map(e=>`/eventos/${e.slug}/`),...data.rutas.map(r=>`/rutas/${r.slug}/`)];
test.beforeEach(async({page})=>{await page.clock.setFixedTime(new Date('2027-01-05T12:00:00Z'));});
for(const path of paths)test(`auditoría ${path}`,async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&/hydration|Minified React error/i.test(m.text()))errors.push(m.text());});
 const response=await page.goto(path);expect(response?.status()).toBe(200);
 await expect(page.locator('main h1:visible')).toHaveCount(1);
 await page.locator('img:visible').evaluateAll(async images=>{for(const image of images)(image as HTMLImageElement).loading='eager';await Promise.all(images.map(image=>(image as HTMLImageElement).decode().catch(()=>{})));});
 expect(await page.locator('img:visible').evaluateAll(images=>images.filter(i=>!(i as HTMLImageElement).naturalWidth).map(i=>(i as HTMLImageElement).src))).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 expect(errors).toEqual([]);
 const links=await page.locator('a[href]').evaluateAll(links=>links.map(a=>a.getAttribute('href')!));
 for(const link of links){expect(link).not.toMatch(/^(?:file:|javascript:|data:)/i);if(link.startsWith('/')&&!link.startsWith('//')){const url=new URL(link,'http://127.0.0.1:4173');const result=await page.request.get(url.href);expect(result.status(),link).toBe(200);}}
});
