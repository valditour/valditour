import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';
const file='content/catalogo.editorial.json';
const data=JSON.parse(readFileSync(file,'utf8'));
if(data.versionContenido!=='2026-10-07.5')throw new Error('Esta actualización solo aplica sobre la versión 2026-10-07.5');
const evidence=JSON.parse(readFileSync('docs/validacion/google-horarios-2026-10-07/evidencia.json','utf8'));
const previous=JSON.parse(readFileSync('docs/validacion/verificacion-completa-2026-10-07/lugares.json','utf8'));
copyFileSync(file,'docs/validacion/google-horarios-2026-10-07/catalogo-antes.json');
const day='2026-10-07',changed=new Set();
const place=id=>data.lugares.find(p=>p.id===id);
function source(id,url,origen){if(!data.fuentes.some(s=>s.id===id))data.fuentes.push({id,url,origen,consultadaEl:day});}
function google(id,pageId,uso,texto){
  const p=place(id),s=`google-horarios-${id}`;
  source(s,evidence.paginas.find(e=>e.id===pageId).url,'Google Maps · referencia de horarios');
  p.horarios.referenciaGoogle={uso,texto,consultadoEl:day,fuenteIds:[s]};
  p.horarios.fuenteIds=[...new Set([...p.horarios.fuenteIds,s])];
  p.editorial.fuenteIds=[...new Set([...p.editorial.fuenteIds,s])];
  changed.add(id);
}
source('feriaInstagramHorario2026','https://www.instagram.com/feriafluvial.valdivia/','Instagram · perfil Feria Fluvial Valdivia');
const feria=place('feria-fluvial');
feria.horarios.textoPublicado='Instagram de la Feria Fluvial publica atención todos los días de 08:00 a 16:30, incluidos feriados y festivos. Hay diferencias con Google Maps; confirma el horario antes de visitar.';
feria.horarios.requiereConfirmacion=true;
feria.horarios.fuenteIds.push('feriaInstagramHorario2026');
feria.editorial.fuenteIds.push('feriaInstagramHorario2026');
google('feria-fluvial',5,'contraste','Google Maps publica lunes a viernes 07:00–17:00, sábado 08:00–16:30 y domingo 08:00–16:00. No coincide con el perfil de Instagram (todos los días 08:00–16:30). Google advierte que el horario del feriado 12 de octubre podría cambiar. La diferencia permanece por confirmar.');
google('jardin-botanico',13,'contraste','Google Maps muestra 09:00–18:00 en los siete días de la semana, con aviso de posible cambio el feriado 12 de octubre. La UACh publica 09:00–19:00. No se ha resuelto la diferencia.');
place('jardin-botanico').horarios.requiereConfirmacion=true;
google('parque-urbano-el-bosque',9,'contraste','Google Maps muestra martes a domingo 10:00–18:00; el lunes 12 de octubre figura cerrado con aviso de posible cambio por feriado. Ese lunes no acredita el cierre de todos los lunes. Las páginas del parque publican franjas distintas; confirma con el recinto.');
place('parque-urbano-el-bosque').horarios.observaciones=[...(place('parque-urbano-el-bosque').horarios.observaciones||[]),'Google Maps muestra 10:00–18:00 de martes a domingo. También difiere de las franjas publicadas por el parque; horario vigente por confirmar.'];
google('torreon-canelos',11,'referencia','Google Maps indica «Abierto las 24 horas», sin distinguir el acceso al interior de la observación desde la calle. Este dato no confirma que se pueda ingresar al monumento a cualquier hora.');
place('torreon-canelos').horarios.textoPublicado='Google Maps indica «Abierto las 24 horas», sin precisar el acceso al interior. Horario y condiciones de ingreso al monumento por confirmar.';
for(const [id,pageId] of [['castillo-corral',7],['reserva-costera-valdiviana',8],['playa-curinanco',12]]){
  google(id,pageId,'sin_horario','La ficha de este lugar muestra «Añadir horario» y no publica una franja de atención. La consulta de Google Maps no permite completar el horario ni afirmar apertura permanente.');
}
source('savalMuniparquesHorario2026','https://muniparquesvaldivia.cl/parque-saval-2/','Departamento de Gestión de Parques · Municipalidad de Valdivia');
const saval=place('parque-saval'),savalSource='savalMuniparquesHorario2026';
saval.horarios.textoPublicado='Marzo a noviembre: todos los días 08:00–18:00. Diciembre y enero: todos los días 08:00–21:00. Febrero: todos los días 08:00–23:00. Ferias y eventos pueden tener programación propia.';
saval.horarios.temporadas=[['marzo-noviembre','03-01','11-30','18:00'],['diciembre-enero','12-01','01-31','21:00'],['febrero','02-01','02-29','23:00']].map(([id,desdeMesDia,hastaMesDia,fin])=>({id,desdeMesDia,hastaMesDia,diasISO:[1,2,3,4,5,6,7],tramos:[{inicio:'08:00',fin,finDiaSiguiente:false}],fuenteIds:[savalSource]}));
saval.horarios.fuenteIds.push(savalSource);saval.editorial.fuenteIds.push(savalSource);
saval.editorial.pendientes=saval.editorial.pendientes.map(t=>t==='Horario ordinario, cierres por mantención, feriados y programación de galpones.'?'Confirmar feriados, cierres por mantención y programación de galpones.':t);
changed.add('parque-saval');
// Incorporar también la procedencia de los contrastes leídos directamente en la revisión anterior de hoy.
for(const [id,key] of [['parque-saval','saval_maps'],['kunstmann','kunstmann_maps'],['entrelagos','entrelagos_maps'],['el-regreso','regreso_maps']]){
  const p=place(id),s=previous.lugares.find(p=>p.id===id).fuentes.find(s=>s.clave===key);
  const sourceId=`contraste-${key}`;
  if(!data.fuentes.some(s=>s.id===sourceId))throw new Error(`Falta fuente ${sourceId}`);
  p.horarios.referenciaGoogle={uso:'contraste',texto:s.resumen+' '+s.limites.join(' '),consultadoEl:s.consultadaEl,fuenteIds:[sourceId]};
  if(id==='parque-saval')p.horarios.referenciaGoogle.texto='Google Maps muestra martes a domingo 08:00–18:00. El lunes 12 de octubre figura cerrado con aviso de feriado y posible variación; no determina todos los lunes. La Municipalidad publica atención todos los días según temporada. Los feriados y cierres extraordinarios requieren confirmación.';
  changed.add(id);
}
for(const id of changed){
  const p=place(id);p.editorial.actualizadoEl=day;
  data.historialCambios.push({id:`google-horarios-${id}-2026-10-07`,entidad:'lugar',entidadId:id,fecha:day,versionAnterior:data.versionContenido,versionNueva:'2026-10-07.6',motivo:id==='parque-saval'?'Incorporar horario ordinario y temporadas de Muniparques; conservar contraste Google en ventana informativa.':'Identificar procedencia de Google en Horarios y cierres; conservar discrepancias y horarios no publicados.',fuenteIds:p.horarios.fuenteIds});
}
data.versionContenido='2026-10-07.6';
writeFileSync(file,JSON.stringify(data,null,2)+'\n');
const validationFile='content/validacion.editorial.json',validation=JSON.parse(readFileSync(validationFile,'utf8'));
validation.versionContenido=data.versionContenido;
writeFileSync(validationFile,JSON.stringify(validation,null,2)+'\n');
console.log(`Actualizadas ${changed.size} fichas. Versión ${data.versionContenido}.`);
