import {test,expect} from '@playwright/test';
test('borrar el almacenamiento en otra pestaña actualiza los favoritos',async({page,context})=>{
 await page.goto('/lugares/castillo-niebla/');await page.getByRole('button',{name:/Guardar en favoritos:/}).click();
 await expect(page.getByRole('button',{name:/Quitar de favoritos:/})).toBeVisible();
 const other=await context.newPage();await other.goto('/favoritos/');await other.evaluate(()=>localStorage.clear());
 await expect(page.getByRole('button',{name:/Guardar en favoritos:/})).toBeVisible();await other.close();
});
