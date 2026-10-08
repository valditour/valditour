import type {Dataset} from './types';
export interface PresentationRelease{
 estado:'publicado';alcance:'presentacion';fecha:string;sinFinesComerciales:boolean;
 objetivos:string[];seleccion:{lugares:string[];eventos:string[];rutas:string[]};
}
export function reviewPresentation(release:PresentationRelease,data:Dataset):string[]{
 const errors:string[]=[];
 if(release.estado!=='publicado'||release.alcance!=='presentacion'||release.sinFinesComerciales!==true)errors.push('La versión debe estar aprobada para presentación sin fines comerciales.');
 if(!release.objetivos.length)errors.push('Objetivos de presentación ausentes.');
 for(const group of ['lugares','eventos','rutas'] as const){
  const ids=release.seleccion[group];
  if(!ids.length||new Set(ids).size!==ids.length)errors.push(`${group}: selección vacía o duplicada.`);
  if(ids.some(id=>!data[group].some(record=>record.id===id&&record.editorial.estadoPublicacion!=='retirado')))errors.push(`${group}: registro inexistente o retirado.`);
 }
 return errors;
}
