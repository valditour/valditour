import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {createServer,type ViteDevServer} from 'vite';
import {readFileSync} from 'node:fs';
import {mkdirSync} from 'node:fs';
import type {Dataset} from '../../src/domain/types';
let server:ViteDevServer,url:string;
test.beforeAll(async()=>{
  server=await createServer({configFile:false,server:{host:'127.0.0.1',port:0,watch:{ignored:['**/.next/**','**/out/**','**/docs/**','**/test-results/**','**/entrega/**']}},oxc:{jsx:{runtime:'automatic'}}});
  await server.listen();const address=server.httpServer!.address();
  if(!address||typeof address==='string')throw new Error('Servidor de fixtures sin dirección');
  url=`http://127.0.0.1:${address.port}/tests/fixtures/morph-slider.html`;
});
test.afterAll(async()=>{await server?.close();});

test('el canvas se adapta al redimensionar y la pérdida de contexto conserva la imagen elegida',async({page})=>{
  await page.setViewportSize({width:319,height:620});await page.goto(url);
  const gallery=page.getByRole('region',{name:'Galería de prueba'});
  await expect(gallery).toHaveAttribute('data-renderer','webgl');
  await page.getByRole('button',{name:'Ver imagen 2',exact:true}).click();
  await expect(gallery).toHaveAttribute('data-index','1');await page.waitForTimeout(1000);
  for(const width of [885,1366,319]){
    await page.setViewportSize({width,height:620});
    await expect.poll(()=>gallery.locator('canvas').evaluate(c=>Math.abs(c.getBoundingClientRect().width-c.parentElement!.getBoundingClientRect().width)<1)).toBe(true);
    await expect(gallery).toHaveAttribute('data-index','1');
  }
  await gallery.locator('canvas').evaluate((canvas:HTMLCanvasElement)=>{
    const gl=canvas.getContext('webgl2')||canvas.getContext('webgl');gl?.getExtension('WEBGL_lose_context')?.loseContext();
  });
  await expect(gallery).toHaveAttribute('data-renderer','imagen');
  await expect(gallery.locator('img')).toHaveAttribute('alt','Muestra de ribera');
  await page.getByRole('button',{name:'Imagen siguiente',exact:true}).click();await expect(gallery).toHaveAttribute('data-index','2');
});

test('galería: controles, indicador directo, teclado y gestos en distintos anchos',async({page},testInfo)=>{
  test.setTimeout(180000);
  await page.addInitScript(()=>{
    const pixels:number[][]=[];
    (window as Window&{morphPixels?:number[][]}).morphPixels=pixels;
    for(const prototype of [WebGLRenderingContext.prototype,WebGL2RenderingContext.prototype]){
      const draw=prototype.drawArrays;
      prototype.drawArrays=function(this:WebGLRenderingContext,mode:number,first:number,count:number){
        draw.call(this,mode,first,count);
        if(pixels.length<6){const sample=new Uint8Array(4);this.readPixels(Math.round(this.canvas.width*.15),Math.round(this.canvas.height*.85),1,1,this.RGBA,this.UNSIGNED_BYTE,sample);pixels.push([...sample]);}
      };
    }
  });
  for(const width of testInfo.project.name==='mobile'?[319,393,885]:[319,393,600,776,800,801,885,903,1366,1920]){
    await page.setViewportSize({width,height:620});await page.goto(url);
    const gallery=page.getByRole('region',{name:'Galería de prueba'});
    await expect(gallery).toHaveAttribute('data-renderer','webgl');
    expect(await page.evaluate(()=>(window as Window&{morphPixels?:number[][]}).morphPixels?.some(p=>p[0]+p[1]+p[2]>150)||false)).toBe(true);
    await page.getByRole('button',{name:'Ver imagen 3',exact:true}).click();
    await expect(gallery).toHaveAttribute('data-index','2');
    // Wait until the GPU transition has committed before starting another one.
    await page.waitForTimeout(1000);
    await page.getByRole('button',{name:'Imagen siguiente',exact:true}).click();
    await expect(gallery).toHaveAttribute('data-index','0');
    await page.waitForTimeout(1000);
    await page.getByRole('button',{name:'Ver imagen 1',exact:true}).focus();await page.keyboard.press('ArrowRight');
    await expect(gallery).toHaveAttribute('data-index','1');
    await page.waitForTimeout(1000);
    const box=await gallery.boundingBox();expect(box).not.toBeNull();
    const start={x:box!.x+box!.width*.8,y:box!.y+box!.height*.65};
    await page.mouse.move(start.x,start.y);await page.mouse.down();await page.mouse.move(start.x-box!.width*.6,start.y,{steps:6});await page.mouse.up();
    await expect(gallery).toHaveAttribute('data-index','2');
    await page.waitForTimeout(700);
    // A completed gesture must allow another transition, not leave the engine dragging.
    await page.getByRole('button',{name:'Imagen anterior',exact:true}).click();
    await expect(gallery).toHaveAttribute('data-index','1');
    for(const button of await gallery.locator('button').all()){
      const bounds=await button.boundingBox();expect(bounds!.width).toBeGreaterThanOrEqual(44);expect(bounds!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
    if(width===319||width===885||width===1366){
      expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
      mkdirSync('docs/validacion/morph-slider-2026-10-07',{recursive:true});
      await page.screenshot({path:`docs/validacion/morph-slider-2026-10-07/slider-${width}.png`});
    }
  }
});

test('movimiento reducido, sin WebGL, fallo de imagen y límites siguen permitiendo navegar',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto(url+'?no-loop');
  const gallery=page.getByRole('region',{name:'Galería de prueba'});
  await expect(gallery.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Imagen anterior',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Ver imagen 3',exact:true}).click();
  await expect(page.getByRole('button',{name:'Imagen siguiente',exact:true})).toBeDisabled();
  await expect(gallery.locator('img')).toHaveAttribute('alt','Muestra de bosque');
  expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,kind:string,...args:unknown[]){if(kind.includes('webgl'))return null;return Reflect.apply(original,this,[kind,...args]);} as typeof original;});
  await page.goto(url);await page.getByRole('button',{name:'Ver imagen 3',exact:true}).click();
  await expect(gallery).toHaveAttribute('data-index','2');await expect(gallery.locator('img')).toBeVisible();
  await page.goto(url+'?broken');await page.getByRole('button',{name:'Ver imagen 3',exact:true}).click();
  await expect(gallery.getByText('Imagen no disponible',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Imagen anterior',exact:true}).click();
  await expect(gallery.locator('img')).toHaveAttribute('alt','Muestra de ribera');
});

test('una imagen no carga canvas ni controles; reproducción automática ofrece pausa',async({page})=>{
  await page.goto(url+'?single');const gallery=page.getByRole('region',{name:'Galería de prueba'});
  await expect(gallery.locator('img')).toBeVisible();await expect(gallery.locator('canvas,button')).toHaveCount(0);
  await page.goto(url+'?autoplay');await expect(gallery).toHaveAttribute('data-renderer','webgl');
  const pause=page.getByRole('button',{name:'Pausar imágenes',exact:true});await pause.click();
  await expect(page.getByRole('button',{name:'Reanudar imágenes',exact:true})).toBeVisible();
  await page.waitForTimeout(2300);await expect(gallery).toHaveAttribute('data-index','0');
});

const catalogue=JSON.parse(readFileSync('content/catalogo.editorial.json','utf8')) as Dataset;
for(const place of catalogue.lugares){
  test(`galería y regreso de ${place.slug}`,async({page})=>{
    await page.goto(`/lugares/${place.slug}/?volver=%2Fexplorar%2F`);
    const gallery=page.locator('main .place-gallery:visible');await expect(gallery).toHaveCount(1);
    await expect(gallery.locator('img')).toBeVisible();
    await expect.poll(()=>gallery.locator('img').evaluate((i:HTMLImageElement)=>i.complete&&i.naturalWidth>0)).toBe(true);
    if(place.imagenes.length>1)await expect(gallery.getByRole('button',{name:'Imagen siguiente',exact:true})).toBeVisible();
    else await expect(gallery.locator('.morph-slider canvas,.morph-slider button')).toHaveCount(0);
    await expect(page.getByRole('link',{name:'Volver a resultados',exact:true})).toHaveAttribute('href','/explorar/');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  });
}
