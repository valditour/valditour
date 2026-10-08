import {readFileSync,writeFileSync,existsSync} from 'node:fs';

const read=path=>JSON.parse(readFileSync(path,'utf8'));
const save=(path,value)=>writeFileSync(path,JSON.stringify(value,null,2)+'\n');
const folder='docs/validacion/verificacion-completa-2026-10-07';
const file='content/catalogo.editorial.json',data=read(file),schema=read('content/catalogo.schema.json');
if(data.versionContenido!=='2026-10-07.4')throw new Error('La migración requiere la versión 2026-10-07.4.');
if(!existsSync(`${folder}/catalogo-antes.json`))writeFileSync(`${folder}/catalogo-antes.json`,readFileSync(file));
const date='2026-10-07';
function source(id,url,origen){let s=data.fuentes.find(s=>s.url===url);if(!s){s={id,url,origen,consultadaEl:date};data.fuentes.push(s);}return s.id;}
const routes=read(`${folder}/rutas.json`);
const sourceById=new Map(routes.fuentes.map(s=>[s.id,source(`revision-${s.id}`,s.url,s.entidad)]));
const mapLeg=c=>({origenLugarId:c.origenLugarId,destinoLugarId:c.destinoLugarId,modo:c.modo,minutos:c.duracionMin,distanciaKm:c.distanciaRutaKm,advertencia:c.advertenciaGoogle,fuenteIds:[source(c.id,c.fuente.url,'Google Maps · estimación consultada')]});
for(const r of data.rutas){
  const investigated=routes.rutas.find(x=>x.id===r.id),budget=investigated.presupuestoEditorial;
  r.estimacionEditorial={consultadoEl:date,visitas:investigated.paradasLugarIds.map(id=>{const p=routes.paradas.find(p=>p.lugarId===id);return {lugarId:id,minutos:p.propuestaEditorial.visitaMin,alcance:p.propuestaEditorial.justificacion,base:id==='castillo-niebla'?'promedio_operador':id==='punta-curinanco'?'guia_circuito':'presupuesto_editorial',fuenteIds:p.referenciasFuenteIds.map(id=>sourceById.get(id))};}),conexiones:investigated.conexionesIds.map(id=>mapLeg(routes.conexiones.find(c=>c.id===id))),regreso:mapLeg(routes.regresos.find(c=>c.id===investigated.regresoSeparadoId)),visitasMin:budget.visitasMin,trasladosMin:budget.trasladosMin,pausasMin:budget.pausasMin,margenMin:budget.margenMin,totalMin:budget.totalMin,limitaciones:[budget.limitaciones,...investigated.pendientesExactos]};
  r.descripcion=`${r.nombre}. Propuesta con tiempos aproximados para organizar la visita; accesos y apertura pendientes de confirmación.`;
  r.editorial.consultadoEl=date;
  r.editorial.fuenteIds=[...new Set([...r.editorial.fuenteIds,...r.estimacionEditorial.visitas.flatMap(v=>v.fuenteIds),...r.estimacionEditorial.conexiones.flatMap(c=>c.fuenteIds),...r.estimacionEditorial.regreso.fuenteIds])];
  r.editorial.pendientes=investigated.pendientesExactos;
  r.advertencias=r.advertencias.filter(x=>!x.startsWith('Castillo de Niebla:'));
}
const hotels=read(`${folder}/hoteles.json`);
for(const h of hotels.registros){const p=data.lugares.find(p=>p.id===h.id);p.horarios.textoPublicado=h.textoPropuesto;p.editorial.fuenteIds=[...new Set([...p.editorial.fuenteIds,...h.paginas.map((s,i)=>source(`revision-${h.id}-${i}`,s.url,s.tipo==='operador'?'Sitio del alojamiento':s.tipo))])];p.horarios.fuenteIds=p.editorial.fuenteIds;}
data.lugares.find(p=>p.id==='hotel-villa-del-rio').contactoPublicado.email='reservas@villadelrio.cl';

// Ampliaciones opcionales del contrato: referencias aproximadas y horarios múltiples.
const str={type:'string',minLength:1},integer={type:'integer',minimum:0},positive={type:'integer',minimum:1},ids={type:'array',minItems:1,uniqueItems:true,items:str};
const obj=properties=>({type:'object',additionalProperties:false,properties,required:Object.keys(properties)});
schema.definitions.estimatedConnection=obj({origenLugarId:str,destinoLugarId:str,modo:{enum:['a_pie','vehiculo']},minutos:positive,distanciaKm:{type:'number',minimum:0},advertencia:{type:['string','null']},fuenteIds:ids});
schema.definitions.routeEstimate=obj({consultadoEl:{type:'string',format:'date'},visitas:{type:'array',minItems:3,items:obj({lugarId:str,minutos:positive,alcance:str,base:{enum:['promedio_operador','guia_circuito','presupuesto_editorial']},fuenteIds:ids})},conexiones:{type:'array',minItems:2,items:{$ref:'#/definitions/estimatedConnection'}},regreso:{$ref:'#/definitions/estimatedConnection'},visitasMin:positive,trasladosMin:positive,pausasMin:integer,margenMin:integer,totalMin:positive,limitaciones:{type:'array',minItems:1,items:str}});
schema.definitions.route.properties.estimacionEditorial={$ref:'#/definitions/routeEstimate'};
schema.definitions.schedule.properties.observaciones={type:'array',items:str};
schema.definitions.schedule.properties.requiereConfirmacion={type:'boolean'};
schema.definitions.event.properties.horariosPublicados={type:'array',minItems:1,items:obj({fecha:{type:'string',format:'date'},hora:{type:'string',pattern:'^([01][0-9]|2[0-3]):[0-5][0-9]$'},actividad:str,fuenteIds:ids})};
data.versionContenido='2026-10-07.5';
for(const r of data.rutas)data.historialCambios.push({id:`estimacion-${r.id}-2026-10-07`,entidad:'ruta',entidadId:r.id,versionAnterior:'2026-10-07.4',versionNueva:data.versionContenido,fecha:date,motivo:'Conexiones Google Maps y tiempos editoriales separados de tiempos operativos comprobados; regreso orientativo excluido del total.',fuenteIds:r.estimacionEditorial.conexiones.flatMap(c=>c.fuenteIds)});
save('content/catalogo.schema.json',schema);save(file,data);
// Corregir la etiqueta errónea del dossier; la Feria no tiene promedio de operador.
routes.paradas.find(p=>p.lugarId==='feria-fluvial').propuestaEditorial.tipoDato='presupuesto_editorial_de_tiempo';
save(`${folder}/rutas.json`,routes);
console.log('Referencias de rutas y alojamiento integradas en versión 2026-10-07.5.');
