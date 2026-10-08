import {test,expect} from 'vitest';
import raw from '../../content/catalogo.editorial.json';
import type {Dataset} from '../../src/domain/types';
import {publicDataset} from '../../src/domain/public-dataset';
test('exportación oculta rutas locales sin mutar datos editoriales ni textos',()=>{
 const source=structuredClone(raw) as unknown as Dataset;const before=JSON.stringify(source);const result=publicDataset(source);
 expect(JSON.stringify(source)).toBe(before);expect(JSON.stringify(result)).not.toMatch(/file:\/\/\/[A-Za-z]:\//);
 for(const group of ['lugares','eventos'] as const)for(let i=0;i<source[group].length;i++){
   const original=source[group][i],published=result[group][i];
   expect({...published,imagenes:original.imagenes}).toEqual(original);
   original.imagenes.forEach((image,j)=>{expect({...published.imagenes[j],origenURL:image.origenURL}).toEqual(image);});
 }
});
