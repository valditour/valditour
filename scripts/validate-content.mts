import fs from 'node:fs';
import {Ajv} from 'ajv';
import addFormats from 'ajv-formats';
import type {Dataset} from '../src/domain/types.ts';
import {isCivilDate,localNow} from '../src/domain/time.ts';
import {reviewRouteLogistics} from '../src/domain/route-logistics.ts';
import {reviewRouteEstimate} from '../src/domain/route-estimate.ts';
import {reviewPresentation,type PresentationRelease} from '../src/domain/presentation.ts';
const schema=JSON.parse(fs.readFileSync('content/catalogo.schema.json','utf8'));
const raw:unknown=JSON.parse(fs.readFileSync('content/catalogo.editorial.json','utf8'));
const ajv=new Ajv({allErrors:true,strict:true});addFormats(ajv);ajv.addFormat('date',isCivilDate);
const validate=ajv.compile<Dataset>(schema);
if(!validate(raw)){console.error(validate.errors);process.exit(1);}
const data=raw;
const errors:string[]=[];
const sets={fuentes:new Set(data.fuentes.map(s=>s.id)),zonas:new Set(data.zonas.map(z=>z.id)),lugares:new Set(data.lugares.map(p=>p.id)),eventos:new Set(data.eventos.map(e=>e.id)),rutas:new Set(data.rutas.map(r=>r.id)),trayectos:new Set(data.trayectos.map(t=>t.id)),transportes:new Set(data.transportes.map(t=>t.id)),grupos:new Set(data.gruposEventos.map(g=>g.id))};
for(const [name,rows] of Object.entries({fuentes:data.fuentes,zonas:data.zonas,lugares:data.lugares,eventos:data.eventos,rutas:data.rutas,trayectos:data.trayectos,transportes:data.transportes,grupos:data.gruposEventos})){if(new Set(rows.map(x=>x.id)).size!==rows.length)errors.push(`${name}: identificadores duplicados`);}
function reference(ids:string[],set:Set<string>,label:string){if(ids.some(id=>!set.has(id)))errors.push(`${label}: referencia inexistente`);}
function evidence(x:unknown){if(!x||typeof x!=='object')return;if(Array.isArray(x)){x.forEach(evidence);return;}for(const [k,v]of Object.entries(x)){if(k==='fuenteIds'&&Array.isArray(v))reference(v,sets.fuentes,'Fuente');evidence(v);}}
evidence(data);
if(process.argv.includes('--presentacion')){
 const release=JSON.parse(fs.readFileSync('content/presentacion.json','utf8')) as PresentationRelease;
 errors.push(...reviewPresentation(release,data));
 if(!isCivilDate(release.fecha))errors.push('Fecha de publicación de presentación inválida.');
}
for(const event of data.eventos){
  if(event.imagenes.length>1)errors.push(`${event.titulo}: eventos admite una sola imagen estática`);
  for(const image of event.imagenes)for(const url of [image.ruta,...(image.variantes||[]).map(v=>v.ruta)])if(url.startsWith('/')&&!fs.existsSync(`public${url}`))errors.push(`${event.titulo}: imagen ausente: ${url}`);
}
// No publicar derivados antiguos que ya no forman parte de las galerías.
for(const place of data.lugares){
  const folder=`public/images/${place.slug}`;
  if(!fs.existsSync(folder))continue;
  const allowed=new Set(place.imagenes.flatMap(image=>[image.ruta,...(image.variantes||[]).map(variant=>variant.ruta)]));
  for(const name of fs.readdirSync(folder)){
    if(/\.(?:webp|jpe?g|jpe|png|avif)$/i.test(name)&&!allowed.has(`/images/${place.slug}/${name}`))errors.push(`${place.nombre}: imagen pública sin referencia vigente: ${name}`);
  }
}
for(const p of data.lugares){reference([p.zonaId],sets.zonas,p.id);reference(p.acceso.transporteIds,sets.transportes,p.id);if(!data.zonas.find(z=>z.id===p.zonaId)?.sectores.includes(p.sector))errors.push(`${p.id}: sector incorrecto`);if(p.afiliacionCamara.estado==='confirmado'&&(!p.afiliacionCamara.fuenteIds.length||!p.afiliacionCamara.comprobadoEl||!p.afiliacionCamara.vigenteHasta))errors.push(`${p.id}: afiliación sin evidencia`);}
for(const e of data.eventos){reference(e.lugarIds,sets.lugares,e.id);reference(e.zonaIds,sets.zonas,e.id);if(e.grupoId)reference([e.grupoId],sets.grupos,e.id);if(e.fecha.finFecha&&e.fecha.finFecha<e.fecha.inicioFecha)errors.push(`${e.id}: fecha final invertida`);if((e.fecha.precision==='solo_fecha')!==(e.fecha.inicioHora===null))errors.push(`${e.id}: precisión incoherente`);if(e.fecha.finHora&&!e.fecha.finFecha)errors.push(`${e.id}: hora final sin fecha`);}
for(const r of data.rutas){
  errors.push(...reviewRouteEstimate(r,data).map(issue=>`${r.nombre}: ${issue}`));
  const review=reviewRouteLogistics(r,data,r.editorial.estadoPublicacion==='publicado');
  const issues=[...review.errors,...(r.editorial.estadoPublicacion==='publicado'||r.tiempo.totalMin!==null?review.pending:[])];
  errors.push(...issues.map(issue=>`${r.nombre}: ${issue}`));
}
for(const t of data.trayectos){reference([t.origenLugarId,t.destinoLugarId],sets.lugares,t.id);if(t.transporteId)reference([t.transporteId],sets.transportes,t.id);}
if(process.argv.includes('--publicacion')){
  const published=data.lugares.filter(p=>p.editorial.estadoPublicacion==='publicado');
  const re=data.eventos.filter(e=>e.editorial.estadoPublicacion==='publicado');
  const rr=data.rutas.filter(r=>r.editorial.estadoPublicacion==='publicado');
  if(published.length<12||re.length<6||rr.length<3||data.zonas.length<4)errors.push('M0: faltan lugares, eventos o rutas publicados.');
  for(const z of data.zonas)if(published.filter(p=>p.zonaId===z.id).length<2)errors.push(`${z.nombre}: faltan dos lugares publicados.`);
  for(const category of ['naturaleza','patrimonio','gastronomia'])if(!published.some(p=>p.categoria===category))errors.push(`M0: falta la categoría publicada ${category}.`);
  for(const p of published)if(!p.imagenes.length||!p.ubicacion.entradaCoordenadas||!p.acceso.indicaciones)errors.push(`${p.nombre}: imágenes, entrada o acceso pendientes.`);
  const today=localNow().date;
  for(const r of rr){
    const review=reviewRouteLogistics(r,data,true);
    const trips=[...review.legs.map(l=>l.trip),...(review.returnTrip?[review.returnTrip]:[])];
    if(trips.some(t=>t.consultadoEl>today||t.revisarAntesDe<today))errors.push(`${r.nombre}: conexiones fuera de su vigencia para publicar.`);
  }
  if(data.gestionEditorial.roles.some(r=>!r.personaAsignada))errors.push('Responsables editoriales pendientes.');
  if(!data.gestionEditorial.contactoCorrecciones)errors.push('Contacto de correcciones pendiente.');
}
if(errors.length){console.error(errors.join('\n'));process.exit(1);}
console.log(`Contenido válido: ${data.lugares.length} lugares, ${data.eventos.length} actividades, ${data.rutas.length} propuestas. ${process.argv.includes('--presentacion')?'Publicación de presentación aprobada, sin fines comerciales':process.argv.includes('--publicacion')?'Publicación M0':'Modo demostración con datos en revisión'}.`);
