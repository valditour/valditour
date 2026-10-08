import raw from '../../content/catalogo.editorial.json';
import type {Dataset} from '../domain/types.ts';
import {publicDataset} from '../domain/public-dataset';
import presentation from '../../content/presentacion.json';
export const dataset=publicDataset(raw as unknown as Dataset);
const mode=process.env.VALDITOUR_CONTENT_MODE||'preview';
export const previewMode=mode==='preview';
function available(record:{id:string;editorial:{estadoPublicacion:string}},group:keyof typeof presentation.seleccion){
 if(record.editorial.estadoPublicacion==='retirado')return false;
 return mode==='presentacion'?presentation.seleccion[group].includes(record.id):record.editorial.estadoPublicacion==='publicado'||previewMode;
}
export function places(){return dataset.lugares.filter(p=>available(p,'lugares'));}
export function events(){return dataset.eventos.filter(e=>available(e,'eventos'));}
export function routes(){return dataset.rutas.filter(r=>available(r,'rutas'));}
export function retainedPlaces(){return dataset.lugares.filter(p=>p.editorial.estadoPublicacion==='retirado'||available(p,'lugares'));}
export function retainedEvents(){return dataset.eventos.filter(p=>p.editorial.estadoPublicacion==='retirado'||available(p,'eventos'));}
export function retainedRoutes(){return dataset.rutas.filter(p=>p.editorial.estadoPublicacion==='retirado'||available(p,'rutas'));}
export function aliases(entity:string){return dataset.redirecciones.filter(a=>a.entidad===entity);}
