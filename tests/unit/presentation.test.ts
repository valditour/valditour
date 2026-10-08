import {test,expect} from 'vitest';
import release from '../../content/presentacion.json';
import {dataset} from '../../src/repositories/content';
import {reviewPresentation,type PresentationRelease} from '../../src/domain/presentation';
test('selección publicada para presentación sin certificar operación',()=>{
 const approved=release as PresentationRelease;
 expect(reviewPresentation(approved,dataset)).toEqual([]);
 expect(approved.seleccion.lugares).toHaveLength(20);expect(approved.seleccion.eventos).toHaveLength(16);expect(approved.seleccion.rutas).toHaveLength(3);
 expect(dataset.rutas.every(r=>r.editorial.estadoPublicacion==='borrador')).toBe(true);
});
test('presentación rechaza registros ausentes, duplicados o aprobación comercial',()=>{
 const copy=structuredClone(release) as PresentationRelease;
 copy.seleccion.lugares.push('no-existe');expect(reviewPresentation(copy,dataset)).not.toEqual([]);
 copy.seleccion.lugares=Array(2).fill(dataset.lugares[0].id);expect(reviewPresentation(copy,dataset)).not.toEqual([]);
 copy.sinFinesComerciales=false;expect(reviewPresentation(copy,dataset).join(' ')).toContain('sin fines comerciales');
});
