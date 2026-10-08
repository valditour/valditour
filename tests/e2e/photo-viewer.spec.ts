import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {mkdirSync} from 'node:fs';
import sharp from 'sharp';

test('las fotos abren sin texto visible, permiten zoom y navegación, y cierran con Escape',async({page},testInfo)=>{
  test.setTimeout(90000);
  for(const width of testInfo.project.name==='mobile'?[319,393]:[903,1224]){
    await page.setViewportSize({width,height:620});
    await page.goto('/lugares/feria-fluvial/');
    await expect(page.locator(width<=800?'.place-mobile-content':'.place-detail-grid')).toBeVisible();
    const gallery=page.locator('.place-gallery:visible');
    const opener=gallery.getByRole('button',{name:'Ampliar imagen 1',exact:true});
    await opener.click();
    const viewer=page.getByRole('dialog',{name:'Fotografías de Feria Fluvial de Valdivia',exact:true});
    await expect(viewer).toBeVisible();
    await expect(viewer.locator('img')).toHaveAttribute('src',/feria_fluvial-1600\.webp$/);
    await expect.poll(()=>viewer.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth===1600)).toBe(true);
    expect((await viewer.innerText()).trim()).toBe('');
    const image=await viewer.locator('img').boundingBox();
    expect(image!.x).toBeGreaterThanOrEqual(0);expect(image!.y).toBeGreaterThanOrEqual(0);
    expect(image!.x+image!.width).toBeLessThanOrEqual(width);expect(image!.y+image!.height).toBeLessThanOrEqual(620);
    for(const button of await viewer.locator('button').all()){
      const box=await button.boundingBox();expect(box!.width).toBeGreaterThanOrEqual(44);expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    await viewer.getByRole('button',{name:'Acercar imagen',exact:true}).click();
    await expect(viewer.getByRole('button',{name:'Ajustar imagen',exact:true})).toHaveAttribute('aria-pressed','true');
    await expect(viewer.locator('.photo-viewer-viewport')).toHaveClass(/is-zoomed/);
    await viewer.getByRole('button',{name:'Foto siguiente',exact:true}).click();
    await expect(viewer.locator('img')).toHaveAttribute('src',/feria_fluvial1-original\.jpg$/);
    await expect(viewer.locator('.photo-viewer-viewport')).not.toHaveClass(/is-zoomed/);
    await page.keyboard.press('ArrowRight');
    await expect(viewer.locator('img')).toHaveAttribute('src',/feria_fluvial2-original\.jpg$/);
    await expect.poll(()=>viewer.locator('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true);
    expect((await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);
    mkdirSync('docs/validacion/visor-fotos-2026-10-08',{recursive:true});
    await page.screenshot({path:`docs/validacion/visor-fotos-2026-10-08/visor-${width}.png`});
    await page.keyboard.press('Escape');await expect(viewer).not.toBeVisible();
    await expect(opener).toBeFocused();
    await opener.press('Enter');await expect(viewer).toBeVisible();
    await viewer.getByRole('button',{name:'Cerrar imagen',exact:true}).click();await expect(viewer).not.toBeVisible();
    expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth)).toBe(false);
  }
});

test('deslizar y usar los controles conserva la galería; un toque abre también con movimiento reducido',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/lugares/feria-fluvial/');
  await expect(page.locator(test.info().project.name==='mobile'?'.place-mobile-content':'.place-detail-grid')).toBeVisible();
  const gallery=page.locator('.place-gallery:visible');
  await expect(gallery.locator('.morph-slider')).toHaveAttribute('data-renderer','imagen');
  const opener=gallery.getByRole('button',{name:'Ampliar imagen 1',exact:true});
  await opener.scrollIntoViewIfNeeded();
  const box=await opener.boundingBox();
  await page.mouse.move(box!.x+box!.width*.8,box!.y+box!.height*.45);await page.mouse.down();
  await page.mouse.move(box!.x+box!.width*.2,box!.y+box!.height*.45,{steps:8});await page.mouse.up();
  await expect(gallery.locator('.morph-slider')).toHaveAttribute('data-index','1');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await gallery.getByRole('button',{name:'Imagen siguiente',exact:true}).click();
  await expect(gallery.locator('.morph-slider')).toHaveAttribute('data-index','2');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  const third=gallery.getByRole('button',{name:'Ampliar imagen 3',exact:true});
  if(test.info().project.name==='mobile')await third.tap();else await third.click();
  const viewer=page.getByRole('dialog',{name:'Fotografías de Feria Fluvial de Valdivia',exact:true});
  await expect(viewer).toBeVisible();await expect(viewer.locator('img')).toHaveAttribute('src',/feria_fluvial2-original\.jpg$/);
  await viewer.locator('.photo-viewer-viewport').click({position:{x:2,y:2}});await expect(viewer).not.toBeVisible();
});

test('la transición WebGL no abre el visor al terminar un arrastre',async({page})=>{
  await page.goto('/lugares/feria-fluvial/');
  await expect(page.locator(test.info().project.name==='mobile'?'.place-mobile-content':'.place-detail-grid')).toBeVisible();
  const gallery=page.locator('.place-gallery:visible');
  const opener=gallery.getByRole('button',{name:'Ampliar imagen 1',exact:true});
  await opener.scrollIntoViewIfNeeded();
  await expect(gallery.locator('.morph-slider')).toHaveAttribute('data-renderer','webgl');
  const box=await opener.boundingBox();
  await page.mouse.move(box!.x+box!.width*.8,box!.y+box!.height*.45);await page.mouse.down();
  await page.mouse.move(box!.x+box!.width*.2,box!.y+box!.height*.45,{steps:8});await page.mouse.up();
  await expect(gallery.locator('.morph-slider')).toHaveAttribute('data-index','1');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.waitForTimeout(1000);
  await gallery.getByRole('button',{name:'Ampliar imagen 2',exact:true}).click();
  await expect(page.getByRole('dialog',{name:'Fotografías de Feria Fluvial de Valdivia',exact:true})).toBeVisible();
});

test('la galería conserva los píxeles de la fotografía después de cerrar el visor',async({page},testInfo)=>{
  test.setTimeout(90000);
  for(const width of testInfo.project.name==='mobile'?[319,393]:[903,1224]){
    await page.setViewportSize({width,height:620});await page.goto('/lugares/feria-fluvial/');
    await expect(page.locator(width<=800?'.place-mobile-content':'.place-detail-grid')).toBeVisible();
    const gallery=page.locator('.place-gallery:visible .morph-slider');
    await gallery.scrollIntoViewIfNeeded();await expect(gallery).toHaveAttribute('data-renderer','webgl');
    for(const index of [0,1,2]){
      await gallery.getByRole('button',{name:`Ver imagen ${index+1}`,exact:true}).click();
      await expect(gallery).toHaveAttribute('data-index',String(index));await page.waitForTimeout(1000);
      const opener=gallery.getByRole('button',{name:`Ampliar imagen ${index+1}`,exact:true});
      await opener.click();
      const viewer=page.getByRole('dialog',{name:'Fotografías de Feria Fluvial de Valdivia',exact:true});
      await expect(viewer).toBeVisible();await page.waitForTimeout(200);
      if(index===0)await page.keyboard.press('Escape');
      else if(index===1)await viewer.getByRole('button',{name:'Cerrar imagen',exact:true}).click();
      else await viewer.locator('.photo-viewer-viewport').click({position:{x:2,y:2}});
      await expect(viewer).not.toBeVisible();await expect(gallery).toHaveAttribute('data-index',String(index));
      // Closing a scroll-locked dialog can change the canvas width with native scrollbars.
      await page.setViewportSize({width:width+1,height:620});await page.waitForTimeout(100);
      await page.setViewportSize({width,height:620});
      await page.waitForTimeout(300);
      const screenshot=await gallery.screenshot();
      const {data,info}=await sharp(screenshot).removeAlpha().raw().toBuffer({resolveWithObject:true});
      // Sample the photo away from arrows and indicators: a black canvas fails this check.
      let colored=0,total=0;
      for(let y=Math.floor(info.height*.2);y<info.height*.7;y+=8){
        for(let x=Math.floor(info.width*.2);x<info.width*.8;x+=8){
          const at=(y*info.width+x)*info.channels;
          if(Math.max(data[at],data[at+1],data[at+2])>60)colored++;
          total++;
        }
      }
      expect(colored/total).toBeGreaterThan(.6);
      mkdirSync('docs/validacion/visor-fotos-2026-10-08',{recursive:true});
      await gallery.screenshot({path:`docs/validacion/visor-fotos-2026-10-08/cierre-${width}-${index+1}.png`});
    }
  }
});
