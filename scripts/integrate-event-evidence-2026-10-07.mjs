import {readFileSync,writeFileSync} from 'node:fs';
const file='content/catalogo.editorial.json',folder='docs/validacion/verificacion-completa-2026-10-07';
const data=JSON.parse(readFileSync(file,'utf8')),evidence=JSON.parse(readFileSync(`${folder}/eventos.json`,'utf8'));
if(data.versionContenido!=='2026-10-07.5')throw new Error('Versión inesperada.');
for(const [id,record] of Object.entries(evidence.porId)){
  const e=data.eventos.find(e=>e.id===id);
  if(!e)throw new Error(`Evento desconocido ${id}`);
  Object.assign(e,record.camposPropuestos);
  const sources=record.paginasConsultadas.map((p,i)=>{let source=data.fuentes.find(s=>s.url===p.url);if(!source){source={id:`contraste-${id}-${i}`,url:p.url,origen:p.entidad+' · '+p.tipoFuente,consultadaEl:'2026-10-07'};data.fuentes.push(source);}return source.id;});
  e.editorial.fuenteIds=[...new Set([...e.editorial.fuenteIds,...sources])];
  e.editorial.consultadoEl='2026-10-07';e.editorial.actualizadoEl='2026-10-07';
  e.editorial.pendientes=[...new Set(['Imagen autorizada y revisión de publicación editorial',...record.pendientesConcretos])];
  if(id==='ironman-703-2026'){
    const schedule=data.fuentes.find(s=>s.url===e.enlaceOficial).id;
    e.horariosPublicados=[{fecha:'2026-11-29',hora:'08:10',actividad:'Largada élite masculina',fuenteIds:[schedule]},{fecha:'2026-11-29',hora:'08:15',actividad:'Largada élite femenina',fuenteIds:[schedule]},{fecha:'2026-11-29',hora:'10:00',actividad:'Largada grupos de edad',fuenteIds:[schedule]}];
  }
  data.historialCambios.push({id:`contraste-${id}-2026-10-07`,entidad:'evento',entidadId:id,fecha:'2026-10-07',versionAnterior:'2026-10-07.4',versionNueva:'2026-10-07.5',motivo:record.conclusion,fuenteIds:sources});
}
writeFileSync(file,JSON.stringify(data,null,2)+'\n');
console.log('Las 16 fichas de agenda incorporan el contraste y las correcciones.');
