import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
const file='content/catalogo.editorial.json',data=JSON.parse(readFileSync(file,'utf8'));
if(data.versionContenido!=='2026-10-07.6')throw new Error('Aplicar sobre contenido 2026-10-07.6');
const folder='docs/validacion/formato-horarios-2026-10-07';
mkdirSync(folder,{recursive:true});copyFileSync(file,folder+'/catalogo-antes.json');
const rows={
  'feria-fluvial':[['Todos los días','8:00 a 16:30 hrs.']],
  'jardin-botanico':[['Horario publicado','9:00 a 19:00 hrs.']],
  'parque-urbano-el-bosque':[['Horario','Por confirmar']],
  'submarino-obrien':[['Martes a domingo','Visitas por turnos'],['Turnos','9:40 · 10:30 · 11:20 · 12:10 · 14:30 · 15:20 · 16:10 · 17:00'],['Duración de visita','40 min'],['Venta de entradas','Desde las 9:30 hrs.'],['Lunes','Cerrado']],
  'teatro-cervantes':[['Visitas','Previa coordinación'],['Administración · lunes a jueves','9:00 a 12:45 / 14:00 a 17:00 hrs.'],['Administración · viernes','9:00 a 12:45 / 14:00 a 16:00 hrs.']],
  'torreon-canelos':[['Ingreso al interior','Por confirmar']],
  'playa-curinanco':[['Acceso','Por confirmar']],
  'castillo-corral':[['Horario','Por confirmar']],
  'reserva-costera-valdiviana':[['Ingreso y senderos','Por confirmar']],
  'hotel-naguilan':[['Ingreso','Por confirmar'],['Salida','Por confirmar']],
  'hotel-melillanca':[['Ingreso','Por confirmar'],['Salida','Por confirmar']],
  'hotel-villa-del-rio':[['Ingreso','Desde las 15:00 hrs.'],['Salida','Antes de las 10:30 hrs.']]
};
for(const [id,values] of Object.entries(rows)){
  const p=data.lugares.find(p=>p.id===id);
  p.horarios.filasPublicadas=values.map(([etiqueta,texto])=>({etiqueta,texto}));
  data.historialCambios.push({id:'formato-horarios-'+id+'-2026-10-07',entidad:'lugar',entidadId:id,fecha:'2026-10-07',versionAnterior:data.versionContenido,versionNueva:'2026-10-07.7',motivo:'Presentación en filas editoriales; aclaraciones y procedencia en información. Sin cambios en reglas de disponibilidad.',fuenteIds:p.horarios.fuenteIds});
}
const events=JSON.stringify(data.eventos);
data.lugares.find(p=>p.id==='entrelagos').horarios.temporadas.find(s=>s.id==='sabado').etiquetaPublicada='Sábados y festivos';
data.historialCambios.push({id:'formato-horarios-entrelagos-2026-10-07',entidad:'lugar',entidadId:'entrelagos',fecha:'2026-10-07',versionAnterior:data.versionContenido,versionNueva:'2026-10-07.7',motivo:'Conservar el rótulo de sábados y festivos, con horas generadas desde temporadas; aclaraciones en información.',fuenteIds:data.lugares.find(p=>p.id==='entrelagos').horarios.fuenteIds});
data.versionContenido='2026-10-07.7';writeFileSync(file,JSON.stringify(data,null,2)+'\n');
if(JSON.stringify(JSON.parse(readFileSync(file,'utf8')).eventos)!==events)throw new Error('Cambio inesperado en eventos');
const validationFile='content/validacion.editorial.json',validation=JSON.parse(readFileSync(validationFile,'utf8'));
validation.versionContenido=data.versionContenido;writeFileSync(validationFile,JSON.stringify(validation,null,2)+'\n');
console.log('Formato actualizado; eventos y reglas de horarios conservados.');
