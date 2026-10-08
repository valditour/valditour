/* global structuredClone */
import {readFileSync,writeFileSync,existsSync} from 'node:fs';

const file='content/catalogo.editorial.json',date='2026-10-07',version='2026-10-07.3';
const data=JSON.parse(readFileSync(file,'utf8')),before=data.versionContenido;
if(before!=='2026-10-07.2')throw new Error('Esta migración solo acepta la versión 2026-10-07.2; no se sobrescriben revisiones posteriores.');
const backup='docs/validacion/catalogo-antes-revision-horarios-2026-10-07.json';
if(!existsSync(backup))writeFileSync(backup,readFileSync(file));
const audit=[];
function source(id,url,origin='Operador oficial'){
  let s=data.fuentes.find(s=>s.url===url);
  if(!s){s={id,url,origen:origin,consultadaEl:date};data.fuentes.push(s);}
  else s.consultadaEl=date;
  return s.id;
}
const src={
  jardin:source('jardinActual','https://ciencias.uach.cl/jardinbotanico/','Universidad Austral de Chile'),
  jardin2026:source('jardinEnero2026','https://ciencias.uach.cl/2026/01/23/jardin-botanico-inaugura-senaleticas-con-setlist-de-vinilos/','Universidad Austral de Chile'),
  bosque:source('bosqueActual','https://parqueurbano.cl/'),
  bosqueManual:source('bosqueManual','https://parqueurbano.cl/wp-content/uploads/2024/09/Manual-del-Guardaparque-PUEB-2019.pdf'),
  mut:source('mutActual','https://mut.museum/planifica-tu-visita/'),
  mutHours:source('mutHorarios','https://mut.museum/ubicacion-y-horarios/'),
  mutFAQ:source('mutPreguntas','https://mut.museum/preguntas-frecuentes/'),
  niebla:source('nieblaActual','https://www.castillodeniebla.gob.cl/servicios/informacion-para-tu-visita','Servicio Nacional del Patrimonio Cultural'),
  nieblaFAQ:source('nieblaFAQActual','https://www.castillodeniebla.gob.cl/faq','Servicio Nacional del Patrimonio Cultural'),
  submarine:source('submarinoActual','https://www.ccm-valdivia.cl/webccm/index.php/quienes-somos/museo-submarino-obrien','Corporación Cultural Municipal de Valdivia'),
  submarinePDF:source('submarinoFolleto2025','https://www.ccm-valdivia.cl/submarino/MuseoSubmarino2025.pdf','CCM Valdivia · folleto 2025'),
  oncol:source('oncolActual','https://www.parqueoncol.cl/'),
  oncolVisit:source('oncolVisita','https://www.parqueoncol.cl/planificatuvisita/'),
  codeff:source('codeffActual','https://codeff.cl/area-punta-curinanco/','CODEFF · administrador'),
  kunstmannRestaurant:source('kunstmannRestaurante','https://www.cerveza-kunstmann.cl/experiencia/'),
  kunstmannTours:source('kunstmannActual','https://experiencia-kunstmann.cl/contacto/'),
  entrelagos:source('entrelagosActual','https://www.entrelagos.cl/salon-de-te'),
  entrelagosLocal:source('entrelagosLocalActual','https://salondete.entrelagos.cl/local'),
  regreso:source('regresoTaproom','https://elregresobeer.com/taproom/'),
  regresoTrip:source('regresoContrasteTrip','https://www.tripadvisor.es/Restaurant_Review-g294302-d33071908-Reviews-El_Regreso_Beer_Company-Valdivia_Los_Rios_Region.html','Directorio de contraste · Tripadvisor'),
  regresoGuide:source('regresoContrasteGuia','https://fliphtml5.com/patrimoniosustentable/gtnh/','Fundación Patrimonio Sustentable · guía de contraste'),
  feria:source('feriaMunicipal','https://vivevaldivia.cl/place/feria-fluvial-de-valdivia/','Turismo Municipalidad de Valdivia'),
  feriaEaster:source('feriaSemanaSanta2026','https://munivaldivia.cl/2026/03/30/informan-horarios-especiales-de-semana-santa-en-la-feria-fluvial-y-el-mercado-municipal/','Municipalidad de Valdivia · horario excepcional de abril'),
  feriaNorm:source('feriaOrdenanza2016','https://www.munivaldivia.cl/doctos/transparencia/Normativa/Ord_Feriafluvial.pdf','Municipalidad de Valdivia · ordenanza histórica 2016'),
  saval:source('savalMunicipal2026','https://munivaldivia.cl/2026/02/11/mas-de-100-expositores-estaran-presentes-en-una-nueva-version-de-la-expo-artesania-y-oficios-2026-en-el-parque-saval/','Municipalidad de Valdivia · evento de febrero'),
  saval2026:source('savalMunicipalRemate2026','https://munivaldivia.cl/2026/08/27/municipalidad-de-valdivia-rematara-mas-de-30-espacios-para-la-fiesta-de-las-tradiciones-2026/','Municipalidad de Valdivia · visita de coordinación'),
  torreon:source('torreonActual','https://www.monumentos.gob.cl/monumentos/monumentos-historicos/torreon-de-los-canelos','Consejo de Monumentos Nacionales'),
  playa:source('curinancoMunicipal','https://vivevaldivia.cl/curinanco/','Turismo Municipalidad de Valdivia'),
  corral:source('corralPatrimonio2026','https://www.diadelpatrimonio.cl/actividad/apertura-castillo-san-sebastian-de-la-cruz','Municipalidad de Corral · actividad de mayo'),
  reserve:source('reservaTNC','https://www.nature.org/es-us/sobre-tnc/donde-trabajamos/tnc-en-latinoamerica/chile/reserva-costera-valdiviana/','The Nature Conservancy · administrador'),
  reserveMMA:source('reservaMMA','https://simbio.mma.gob.cl/CbaCP/Details/1321','Ministerio del Medio Ambiente · identidad de reserva'),
  cervantes:source('cervantesActual','https://www.teatroregionalcervantes.cl/'),
  cervantesVisit:source('cervantesVisitas','https://www.teatroregionalcervantes.cl/visitas-guiadas-al-teatro-regional-cervantes/'),
  fic:source('ficActual','https://ficvaldivia.cl/'),
  ficProgram:source('ficPrograma2026','https://33.ficvaldivia.cl/programacion'),
  games:source('juegosLosRios2026','https://www.losrios2026.cl/','Organización Juegos Los Ríos 2026'),
  gamesGov:source('juegosRanco2026','https://dppranco.dpp.gob.cl/2026/06/26/juegos-binacionales-araucania-los-rios-tendra-competencias-en-provincia-del-ranco/','Delegación Presidencial Provincial del Ranco'),
  araucaniaAgenda:source('araucaniaAgendaActual','https://descubrelosrios.cl/event/juegos-de-la-araucania/','SERNATUR Los Ríos'),
  paraAgenda:source('paraAgendaActual','https://descubrelosrios.cl/event/juegos-paraolimpicos-de-la-araucania/','SERNATUR Los Ríos'),
  etape:source('etapeActual','https://chile.letapeseries.com/'),
  etapeFAQ:source('etapePreguntas','https://chile.letapeseries.com/faq'),
  etapeAgenda:source('etapeAgenda','https://descubrelosrios.cl/event/l-etape-chile/','SERNATUR Los Ríos'),
  ironFull:source('ironmanCompletoRegistro2026','https://regchl2.ironman.com/event/2026-ironman-valdivia','Inscripción oficial IRONMAN'),
  ironHalf:source('ironman703Registro2026','https://regchl2.ironman.com/event/2026-ironman-703-valdivia','Inscripción oficial IRONMAN'),
  ironAgenda:source('ironmanAgendaActual','https://descubrelosrios.cl/event/ironman-valdivia-primera-edicion-y-ironman-70-3-valdivia-tercera-edicion/','SERNATUR Los Ríos'),
  fluvial:source('fluvialProgramaES2026','https://fluvial.cl/programa-2026/'),
  fluvialEN:source('fluvialProgramaEN2026','https://fluvial.cl/en/program-2026/'),
  fluvialFAQ:source('fluvialPreguntasActual','https://fluvial.cl/sobre-fluvial/preguntas-frecuentes/'),
  fluvialComedor:source('fluvialComedorTickets2026','https://portaldisc.com/evento/fluvial2026-cervantes10dic-comedor','Ticketera PortalTickets · programación de organizador'),
  fluvialBrigida:source('fluvialBrigidaTickets2026','https://portaldisc.com/evento/fluvial2026-cervantes11dic','Ticketera PortalTickets · programación de organizador'),
  fluvialCister:source('fluvialCisterTickets2026','https://portaldisc.com/evento/fluvial2026-cervantes12dic','Ticketera PortalTickets · programación de organizador'),
  ainilTickets:source('ainilTickets2026','https://www.passline.com/eventos/i-festival-internacional-de-folklore-ainil-valdivia-2026','Ticketera Passline enlazada por el teatro')
};
function touch(record){record.editorial.actualizadoEl=date;record.editorial.consultadoEl=date;}
function addEvidence(record,ids){record.editorial.fuenteIds=[...new Set([...record.editorial.fuenteIds,...ids])];}
function history(entity,record,reason,ids){data.historialCambios.push({id:`horarios-${record.id}-${date}`,entidad:entity,entidadId:record.id,fecha:date,versionAnterior:before,versionNueva:version,motivo:reason,fuenteIds:ids});}
function place(id,text,status,ids,notes=''){
  const p=data.lugares.find(x=>x.id===id);if(!p)throw new Error(id);
  p.horarios.textoPublicado=text;p.horarios.fuenteIds=ids;addEvidence(p,ids);touch(p);
  history('lugar',p,'Revisión de horarios y alcance de las fuentes oficiales.',ids);
  audit.push({entidad:'lugar',id,nombre:p.nombre,estado:status,resultado:text,fuenteIds:ids,observaciones:notes});
  return p;
}
function weekly(id,dias,start,end,ids,overnight=false){return {id,desdeMesDia:'01-01',hastaMesDia:'12-31',diasISO:dias,tramos:[{inicio:start,fin:end,finDiaSiguiente:overnight}],fuenteIds:ids};}

place('feria-fluvial','Horario habitual por confirmar. Consulta los horarios especiales publicados por el municipio.','pendiente_actual', [src.feria,src.feriaEaster,src.feriaNorm],'La ordenanza de 2016 indica 07:00–15:00; el comunicado 2026 solo cubre Semana Santa (08:00–21:00, 1–5 abril). Ninguno confirma el horario operativo general de octubre. No se extrapola.');
place('jardin-botanico','09:00–19:00; días de apertura y atención en feriados por confirmar.','parcial', [src.jardin,src.jardin2026],'La página actual no especifica días. La nota de enero 2026 refiere febrero; la publicación de 2022 no acredita los días vigentes en octubre 2026.');
place('parque-saval','Horario general por confirmar. Las ferias y eventos del parque tienen programación propia.','pendiente_actual',[src.saval,src.saval2026],'Se excluyen horarios de expo, fondas y visitas de remate; no describen apertura ordinaria del parque.');
place('parque-urbano-el-bosque','2 enero–31 marzo: lunes a domingo 10:00–19:30; 1 abril–30 septiembre: martes a domingo 10:00–18:00; 2 octubre–31 diciembre: martes a domingo 10:00–19:00.','publicado_operador',[src.bosque,src.bosqueManual],'El manual histórico sirve de contraste estacional, no de segunda confirmación actual. 1 enero y 1 octubre no quedan cubiertos.');
place('museo-telecomunicaciones','Martes a domingo 10:00–18:00; último ingreso 17:15. Cierra lunes, feriados irrenunciables, 24 y 31 diciembre.','coincide_3_paginas',[src.mut,src.mutHours,src.mutFAQ],'Tres páginas del mismo operador; no son tres instituciones independientes.');
const sub=place('submarino-obrien','Martes a domingo. Según el folleto oficial 2025: entradas desde las 09:30; recorridos de 40 minutos a las 09:40, 10:30, 11:20, 12:10, 14:30, 15:20, 16:10 y 17:00. Lunes y feriados sin atención en ese folleto. Confirma la vigencia de los turnos para 2026.','referencia_2025',[src.submarine,src.submarinePDF],'La página actual respalda martes–domingo. El detalle de horas proviene del folleto 2025 y no se convierte en apertura continua ni en disponibilidad confirmada de 2026.');
sub.contactoPublicado={...sub.contactoPublicado,web:'https://www.ccm-valdivia.cl/webccm/index.php/quienes-somos/museo-submarino-obrien'};
place('teatro-cervantes','Funciones según cartelera; visitas guiadas previa coordinación. Atención administrativa: lunes a jueves 09:00–12:45 y 14:00–17:00; viernes 09:00–12:45 y 14:00–16:00.','horarios_por_servicio',[src.cervantes,src.cervantesVisit],'El horario de oficina no es horario libre de visitas o funciones; no se usa para afirmar apertura turística.');
place('torreon-canelos','Horario de acceso al interior por confirmar.','sin_horario_publicado',[src.torreon],'El CMN identifica el monumento y dice que está sin uso; no confirma visitas interiores ni apertura 24 horas.');
const niebla=place('castillo-niebla','Marzo–diciembre: martes a sábado 10:00–17:00. Enero–febrero: martes a domingo 10:00–18:00, según horario estacional publicado. Revisa los cierres programados.','publicado_con_contradiccion_estival',[src.niebla,src.nieblaFAQ],'La misma página dice también sin atención domingos y lunes en el bloque de cierres. El domingo de verano necesita reconfirmación; no se amplía la vigencia del cálculo para enero.');
niebla.editorial.pendientes=[...new Set([...niebla.editorial.pendientes,'Confirmar atención dominical de verano: contradicción dentro de la fuente oficial'])];
niebla.horarios.excepciones.forEach(x=>x.consultadoEl=date);
const oncol=place('parque-oncol','Miércoles a viernes: 09:30–17:00; sábado a martes: 08:30–17:00.','coincide_2_paginas',[src.oncol,src.oncolVisit],'La portada y el planificador oficial coinciden. El ticket antiguo indexado dice 09:00 y su URL devuelve 404; se excluye como confirmación vigente.');
oncol.horarios.temporadas=[weekly('miercoles-viernes',[3,4,5],'09:30','17:00',[src.oncol,src.oncolVisit]),weekly('sabado-martes',[6,7,1,2],'08:30','17:00',[src.oncol,src.oncolVisit])];
const punta=place('punta-curinanco','Diciembre–marzo: 09:00–17:30, todos los días excepto festivos; abril–noviembre: martes a domingo 10:00–16:00, lunes y festivos cerrado.','publicado_operador',[src.codeff],'Consulta mediante resultado indexado oficial: la apertura directa del sitio falló. Mantener revisión próxima y confirmar antes de viajar.');
punta.horarios.temporadas=[{...weekly('verano',[1,2,3,4,5,6,7],'09:00','17:30',[src.codeff]),desdeMesDia:'12-01',hastaMesDia:'03-31'},{...weekly('abril-noviembre',[2,3,4,5,6,7],'10:00','16:00',[src.codeff]),desdeMesDia:'04-01',hastaMesDia:'11-30'}];
punta.horarios.politicaFeriados={estado:'cierra',fuenteIds:[src.codeff],consultadoEl:date};
place('playa-curinanco','Horarios y condiciones de acceso por confirmar.','sin_horario_publicado',[src.playa],'La ficha turística describe el destino; no declara un horario de atención ni acredita baño seguro o acceso 24 horas.');
place('castillo-corral','Horario habitual por confirmar con la administración municipal.','pendiente_actual',[src.corral,src.nieblaFAQ],'12:00–18:00 solo corresponde al Día del Patrimonio del 30–31 mayo de 2026; no se aplica a octubre.');
const reserve=place('reserva-costera-valdiviana','Horario de ingreso y disponibilidad de senderos por confirmar con la administración.','sin_horario_publicado',[src.reserve,src.reserveMMA],'TNC confirma acceso público; no publica horas de portería. No confundir con el Parque Nacional Alerce Costero de CONAF.');
reserve.contactoPublicado={...reserve.contactoPublicado,web:data.fuentes.find(x=>x.id===src.reserve).url};
const kunst=place('kunstmann','La Cervecería (restaurante); Lunes a miércoles: 12:30–22:00; jueves a domingo: 12:00–22:30; Centro del visitante y tours: comienzan desde las 12:00, con programación propia.','horarios_por_servicio',[src.kunstmannRestaurant,src.kunstmannTours],'La página corporativa identifica el restaurante de Ruta T-350 950; se excluyen los horarios de otros CraftBar. La FAQ de tours no sustituye la atención del restaurante.');
kunst.horarios.temporadas=[weekly('restaurante-lunes-miercoles',[1,2,3],'12:30','22:00',[src.kunstmannRestaurant]),weekly('restaurante-jueves-domingo',[4,5,6,7],'12:00','22:30',[src.kunstmannRestaurant])];
const entre=place('entrelagos','Lunes–viernes 08:15–22:00; sábado/festivos 09:15–22:00; domingo 10:15–22:00','coincide_2_paginas',[src.entrelagos,src.entrelagosLocal],'Dos páginas del mismo operador coinciden en días ordinarios. Solo la página local explicita festivos; la página general no los contradice.');
entre.horarios.temporadas=[weekly('lunes-viernes',[1,2,3,4,5],'08:15','22:00',[src.entrelagos,src.entrelagosLocal]),weekly('sabado',[6],'09:15','22:00',[src.entrelagos,src.entrelagosLocal]),weekly('domingo',[7],'10:15','22:00',[src.entrelagos,src.entrelagosLocal])];
entre.acceso.condiciones=entre.acceso.condiciones.filter(x=>!x.startsWith('La página general publica'));
const regreso=place('el-regreso','Martes a jueves: 12:30–00:00 (cierre al día siguiente); viernes y sábado: 12:30–01:00 (cierre al día siguiente); domingo y lunes: cerrado.','operador_con_directorios_discrepantes',[src.regreso,src.regresoTrip,src.regresoGuide],'Se prioriza el taproom oficial: Tripadvisor difiere en cierre del sábado (01:30) y la guía barrial difiere en lunes/cierre (00:30). No se declara coincidencia total entre tres fuentes.');
regreso.horarios.temporadas=[weekly('martes-jueves',[2,3,4],'12:30','00:00',[src.regreso],true),weekly('viernes-sabado',[5,6],'12:30','01:00',[src.regreso],true)];
regreso.contactoPublicado={...regreso.contactoPublicado,web:'https://elregresobeer.com/taproom/',telefono:'+56 9 66912027',email:'benja.alarcon@elregresobeer.com'};
for(const [id,url] of [['hotel-naguilan','https://serviciosturisticos.sernatur.cl/2165-hotel-naguilan'],['hotel-melillanca','https://serviciosturisticos.sernatur.cl/2341-hotel-melillanca'],['hotel-villa-del-rio','https://serviciosturisticos.sernatur.cl/2941-hotel-villa-del-rio']]){
  const sid=source(`registro-${id}-2026`,url,'Registro oficial SERNATUR');
  place(id,'Horarios de ingreso y salida por confirmar directamente con el alojamiento.','alojamiento_sin_horas_confirmadas',[sid],id==='hotel-melillanca'?'Se contrastaron portales: Booking indica 15:00 y VisitChile 14:00; web oficial no fue accesible. No se fija una hora.':'Identidad contrastada en SERNATUR; no se corroboró una hora de check-in/check-out en publicación oficial. La disponibilidad sigue en la web del hotel.');
}

function event(id,ids,notes=''){
  const e=data.eventos.find(x=>x.id===id);if(!e)throw new Error(id);
  addEvidence(e,ids);touch(e);history('evento',e,'Contraste de edición 2026, fechas, horas y recinto.',ids);
  audit.push({entidad:'evento',id,nombre:e.titulo,estado:'fecha_publicada_2026',resultado:e.fecha,fuenteIds:ids,observaciones:notes});return e;
}
const fic=event('fic-2026',[src.fic,src.ficProgram,src.cervantes],'12–18 octubre confirmado por organizador. Festival con funciones múltiples: no existe una hora única de inicio para toda la semana.');
fic.enlaceOficial='https://33.ficvaldivia.cl/programacion';
fic.descripcion='Festival del 12 al 18 de octubre de 2026. Las horas y salas dependen de cada función; consulta la programación oficial.';
const theatreDetails={
  'bafuach-2026':'ballet-folclorico-de-la-uach-adelante-y-buena-suerte',
  'trenes-2026':'trenes-los-rieles-tienen-memoria',
  'tryo-mistral-2026':'gabriela-mistral-cantacuentos',
  'ainil-2026':'i-festival-internacional-de-folklore-ainil',
  'bafona-2026':'gira-regional-bafona',
  'zarzuela-2026':'zarzuelaflamenco-un-legado-en-hispanoamerica'
};
for(const [id,slug] of Object.entries(theatreDetails)){
  const url=`https://www.teatroregionalcervantes.cl/calendario/${slug}/`,sid=source(`${id}-detalle`,url);
  const e=event(id,[src.cervantes,sid,...(id==='ainil-2026'?[src.ainilTickets]:[])],'Portada y ficha individual coinciden en fecha y hora. Para AINIL se contrasta además la ticketera enlazada por el teatro. Horas de término no publicadas.');
  e.enlaceOficial=url;
  if(id==='ainil-2026'){e.titulo='AINIL: gala en el Teatro Regional Cervantes';e.descripcion='El festival AINIL se desarrolla del 21 al 25 de octubre de 2026. Esta ficha corresponde a la gala del Cervantes, el 24 de octubre a las 19:00.';}
}
for(const [id,agenda] of [['araucania-2026',src.araucaniaAgenda],['para-araucania-2026',src.paraAgenda]]){
  const e=event(id,[src.games,src.gamesGov,agenda],'Tres instituciones coinciden en fechas. No se confirmó la hora de inauguración ni el programa por disciplina. No todo el campeonato ocurre en un solo recinto.');
  e.nivelEvidencia='publicacion_organizador';e.enlaceOficial='https://www.losrios2026.cl/';
  e.descripcion+=' Consulta las horas y sedes de cada disciplina en la programación de Los Ríos 2026.';
}
event('etape-2026',[src.etape,src.etapeFAQ,src.etapeAgenda],'1 noviembre corroborado. Un calendario externo menciona 08:00, pero no se pudo corroborar esa hora en el contenido oficial accesible; la FAQ pública exige JavaScript. Se mantiene inicioHora=null.');
const iron=event('ironman-2026',[src.ironFull,src.ironAgenda],'Inscripción oficial: 29 noviembre 06:00 para distancia completa. La modalidad 70.3 registra 07:00 y se separa en otra ficha, manteniendo grupo común. Hora del sistema de inscripción, pendiente de guía final del atleta.');
const half=structuredClone(iron);
iron.titulo='IRONMAN Valdivia: distancia completa';iron.descripcion='Primera edición de distancia completa. La inscripción oficial registra el 29 de noviembre de 2026 a las 06:00. Confirma la guía final del atleta para largada, accesos y circuito.';
iron.fecha.precision='fecha_y_hora';iron.fecha.inicioHora='06:00';iron.enlaceOficial='https://regchl2.ironman.com/event/2026-ironman-valdivia';iron.nivelEvidencia='publicacion_organizador';iron.grupoId='ironman-valdivia-2026';iron.programacion='preliminar';
iron.recintoPublicado='Sector Costanera de Valdivia; confirmar punto de largada en la guía del atleta';
half.id='ironman-703-2026';half.slug='ironman-703-2026';half.titulo='IRONMAN 70.3 Valdivia';half.descripcion='Tercera edición de media distancia. La inscripción oficial registra el 29 de noviembre de 2026 a las 07:00. Confirma la guía final del atleta para largada, accesos y circuito.';
half.fecha.precision='fecha_y_hora';half.fecha.inicioHora='07:00';half.enlaceOficial='https://regchl2.ironman.com/event/2026-ironman-703-valdivia';half.nivelEvidencia='publicacion_organizador';half.grupoId=iron.grupoId;half.programacion='preliminar';half.recintoPublicado=iron.recintoPublicado;
half.editorial.fuenteIds=[src.ironHalf,src.ironAgenda];data.eventos.push(half);
data.gruposEventos.push({id:iron.grupoId,nombre:'IRONMAN Valdivia 2026 · modalidades',fuenteIds:[src.ironFull,src.ironHalf,src.ironAgenda],mostrarComoEventoAdicional:false});
history('evento',half,'Separación de modalidad 70.3 para representar su propio inicio a las 07:00.',[src.ironHalf,src.ironAgenda]);
audit.push({entidad:'evento',id:half.id,nombre:half.titulo,estado:'hora_registro_preliminar',resultado:half.fecha,fuenteIds:half.editorial.fuenteIds,observaciones:'No se toma la hora de la modalidad completa; falta guía final del atleta.'});
for(const [id,ticket] of [['fluvial-comedor-2026',src.fluvialComedor],['fluvial-brigida-2026',src.fluvialBrigida],['fluvial-cister-2026',src.fluvialCister]]){
  const e=event(id,[src.fluvial,src.fluvialEN,ticket],'Programa del operador y ticketera coinciden en fecha, recinto e inicio 21:00. Programa marco termina 23:30 y ticketera estima 23:45: finHora se deja null, no se presenta un final exacto.');
  e.fecha.finHora=null;e.fecha.finInstante=null;e.enlaceOficial='https://fluvial.cl/programa-2026/';
  e.descripcion+=' Inicio publicado a las 21:00; apertura de puertas indicada por la ticketera a las 20:15. El término del programa marco es 23:30 y la ticketera estima 23:45; confirma el horario final.';
  e.editorial.pendientes=[...new Set([...e.editorial.pendientes,'Confirmar hora final: programa marco 23:30 y ticketera aproximadamente 23:45'])];
}
event('fluvialito-2026',[src.fluvial,src.fluvialEN,src.fluvialFAQ],'Programa ES/EN del mismo operador coincide: 12 diciembre 11:00–14:00, Campus Los Museos. Programa marco preliminar; no se cuentan traducciones como entidades independientes.').enlaceOficial='https://fluvial.cl/programa-2026/';
data.versionContenido=version;
// Capture final values after every amendment, rather than retaining pre-change snapshots.
for(const row of audit){const r=(row.entidad==='lugar'?data.lugares:data.eventos).find(r=>r.id===row.id);row.nombre=r.nombre||r.titulo;row.resultado=row.entidad==='lugar'?r.horarios.textoPublicado:r.fecha;if(row.id==='ironman-2026')row.estado='hora_registro_preliminar';}
writeFileSync(file,JSON.stringify(data,null,2)+'\n');
writeFileSync('docs/validacion/revision-horarios-fuentes-2026-10-07.json',JSON.stringify({fechaConsulta:date,versionContenido:version,alcance:'Horarios y fechas; no promoción editorial ni permisos de fotografías',criterio:'Prioridad al operador/organismo oficial. Dos o tres páginas cuando disponibles; coincidencias y discrepancias explícitas. Índice de búsqueda oficial usado cuando falla apertura directa.',fuentes:data.fuentes.filter(s=>audit.some(a=>a.fuenteIds.includes(s.id))),registros:audit},null,2)+'\n');
console.log(`Revisión guardada: ${data.lugares.length} lugares y ${data.eventos.length} eventos; ${audit.length} registros auditados.`);
