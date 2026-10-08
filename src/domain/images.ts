import type {Place} from './types';
import {safeExternalURL} from './storage';
export function imageURL(value:string){
  return value.startsWith('/')&&!value.startsWith('//')&&!value.includes('..')&&!value.includes('\\')||Boolean(safeExternalURL(value)?.startsWith('https://'));
}
export function usableImage(image:Place['imagenes'][number]){
  const origin=safeExternalURL(image.origenURL)||image.origenURL.startsWith('file:///');
  return Boolean(image.textoAlternativo.trim()&&image.credito.trim()&&(image.licencia?.trim()||image.permiso?.trim())&&origin&&imageURL(image.ruta));
}
export function imageSourceSet(image:Place['imagenes'][number]){
  return image.variantes?.filter(v=>imageURL(v.ruta)&&Number.isInteger(v.ancho)&&v.ancho>0).sort((a,b)=>a.ancho-b.ancho).map(v=>`${v.ruta} ${v.ancho}w`).join(', ')||undefined;
}
// Match the one-column mobile layout and the two desktop grid ratios.
export const placeImageSizes='(max-width: 359px) calc(100vw - 28px), (max-width: 600px) calc(100vw - 40px), (max-width: 800px) calc(100vw - 56px), (max-width: 1100px) calc(60vw - 49.2px), (max-width: 1440px) calc(63.6364vw - 77.6364px), (max-width: 1699px) 838.73px, 876.91px';
