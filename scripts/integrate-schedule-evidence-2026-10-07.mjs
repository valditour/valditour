import {readFileSync,writeFileSync} from 'node:fs';
const folder='docs/validacion/verificacion-completa-2026-10-07',file='content/catalogo.editorial.json';
const data=JSON.parse(readFileSync(file,'utf8')),evidence=JSON.parse(readFileSync(`${folder}/lugares.json`,'utf8'));
if(data.versionContenido!=='2026-10-07.5')throw new Error('Versión inesperada.');
function source(s){let existing=data.fuentes.find(f=>f.url===s.url);if(!existing){existing={id:s.clave==='submarino_afiche'?'submarinoAfiche2026':`contraste-${s.clave}`,url:s.url,origen:s.organizacion+' · '+s.pagina,consultadaEl:s.consultadaEl};data.fuentes.push(existing);}return existing.id;}
for(const record of evidence.lugares){
  const p=data.lugares.find(p=>p.id===record.id),sources=record.fuentes.filter(s=>!s.lectura.includes('no_recuper')).map(source);
  p.editorial.fuenteIds=[...new Set([...p.editorial.fuenteIds,...sources])];
  p.editorial.pendientes=[...new Set([...p.editorial.pendientes,...record.pendientes])];
  p.editorial.consultadoEl='2026-10-07';p.editorial.actualizadoEl='2026-10-07';
  p.horarios.fuenteIds=[...new Set([...p.horarios.fuenteIds,...sources])];
  const changes=record.cambiosSugeridos;
  if(changes.textoPublicado.accion==='reemplazar')p.horarios.textoPublicado=changes.textoPublicado.valorPropuesto;
  if(changes.temporadas.accion==='reemplazar')p.horarios.temporadas=changes.temporadas.valorPropuesto;
  if(changes.politicaFeriados.accion==='reemplazar'){
    p.horarios.politicaFeriados={...changes.politicaFeriados.valorPropuesto,fuenteIds:record.fuentes.filter(s=>s.url.includes('lienzosubmarino2026')).map(source)};
  }
}
const place=id=>data.lugares.find(p=>p.id===id);
place('kunstmann').horarios.textoPublicado='La Cervecería Valdivia (restaurante); Lunes a miércoles: 12:30–22:00; jueves a domingo: 12:00–22:30';
place('kunstmann').horarios.observaciones=['La página específica del restaurante tiene prioridad. Otra página del operador indica apertura a las 12:00 todos los días y Google Maps muestra cierre dominical a las 21:00. Confirma el horario con el restaurante.','Centro del Visitante y tours: desde las 12:00, según programación y reserva; su horario no equivale al del restaurante.'];
place('kunstmann').horarios.requiereConfirmacion=true;
place('entrelagos').horarios.textoPublicado='Lunes–viernes 08:15–22:00; sábado/festivos 09:15–22:00; domingo 10:15–22:00';
place('entrelagos').horarios.observaciones=['Las páginas específicas del Salón de Té en Vicente Pérez Rosales 640 publican estas franjas. La página de ubicaciones del mismo operador publica lunes a viernes 09:30–19:00 y fines de semana 10:00–19:00 para ese mismo local. Confirma el horario antes de visitar.'];
place('entrelagos').horarios.requiereConfirmacion=true;
place('el-regreso').horarios.textoPublicado='Taproom; Martes a jueves: 12:30–00:00 (cierre al día siguiente); viernes y sábado: 12:30–01:00 (cierre al día siguiente); domingo y lunes: cerrado.';
place('el-regreso').horarios.observaciones=['Se conserva la página específica del taproom. Google Maps y directorios muestran diferencias en el cierre del sábado y el lunes; no acreditan una apertura excepcional. Cocina y feriados tienen condiciones propias por confirmar.'];
place('parque-urbano-el-bosque').horarios.requiereConfirmacion=true;
writeFileSync(file,JSON.stringify(data,null,2)+'\n');
console.log('Evidencia de los 17 lugares integrada.');
