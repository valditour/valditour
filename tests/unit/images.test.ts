import {describe,it,expect} from 'vitest';
import {usableImage,imageSourceSet,imageURL} from '../../src/domain/images';
import type {Place} from '../../src/domain/types';
const photo:Place['imagenes'][number]={ruta:'/images/feria.webp',textoAlternativo:'Feria junto al río',credito:'Proporcionada por el usuario',licencia:null,permiso:'Uso en demo autorizado',origenURL:'file:///C:/fotos/feria.jpg'};
describe('imágenes autorizadas y variantes',()=>{
  it('admite el archivo aportado con permiso y requiere origen, crédito y descripción',()=>{
    expect(usableImage(photo)).toBe(true);
    for(const key of ['textoAlternativo','credito','permiso','origenURL'])expect(usableImage({...photo,[key]:''})).toBe(false);
    expect(usableImage({...photo,permiso:null})).toBe(false);
  });
  it('ordena resoluciones, descarta rutas inválidas y conserva JPG como alternativa',()=>{
    expect(imageSourceSet({...photo,variantes:[{ruta:'/images/feria-original.jpg',ancho:1980,alto:1114},{ruta:'/images/feria-480.webp',ancho:480,alto:270},{ruta:'javascript:alert(1)',ancho:800,alto:450}]})).toBe('/images/feria-480.webp 480w, /images/feria-original.jpg 1980w');
    expect(imageSourceSet(photo)).toBeUndefined();
    expect(imageURL('//externo.invalid/foto.jpg')).toBe(false);
    expect(imageURL('/../foto.jpg')).toBe(false);
  });
});
