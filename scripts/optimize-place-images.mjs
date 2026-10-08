import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile,readdir,rename} from 'node:fs/promises';
import {resolve,parse} from 'node:path';
import {pathToFileURL} from 'node:url';
const sharp=createRequire(import.meta.url)('sharp');
const target=process.argv[2]||'feria-fluvial';
if(!['feria-fluvial','jardin-botanico','parque-saval','parque-urbano-el-bosque','museo-telecomunicaciones','submarino-obrien','teatro-cervantes','torreon-canelos','castillo-niebla','parque-oncol','punta-curinanco','playa-curinanco','castillo-corral','reserva-costera-valdiviana','kunstmann','entrelagos','el-regreso','hotel-naguilan','hotel-melillanca','hotel-villa-del-rio'].includes(target))throw new Error('Galería no configurada');
const botanical=target==='jardin-botanico';
const saval=target==='parque-saval';
const forest=target==='parque-urbano-el-bosque';
const museum=target==='museo-telecomunicaciones';
const obrien=target==='submarino-obrien';
const cervantes=target==='teatro-cervantes';
const torreon=target==='torreon-canelos';
const niebla=target==='castillo-niebla';
const oncol=target==='parque-oncol';
const punta=target==='punta-curinanco';
const playa=target==='playa-curinanco';
const corral=target==='castillo-corral';
const reserva=target==='reserva-costera-valdiviana';
const kunstmann=target==='kunstmann';
const entrelagos=target==='entrelagos';
const regreso=target==='el-regreso';
const naguilan=target==='hotel-naguilan';
const melillanca=target==='hotel-melillanca';
const villa=target==='hotel-villa-del-rio';
const newGallery=botanical||saval||forest||museum||obrien||cervantes||torreon||niebla||oncol||punta||playa||corral||reserva||kunstmann||entrelagos||regreso||naguilan||melillanca||villa;
const date=newGallery?'2026-10-08':'2026-10-07';
const folder=resolve('public/images',target);
const report=resolve('docs/validacion',villa?'villa-del-rio-imagenes-2026-10-08':naguilan?'naguilan-imagenes-2026-10-08':melillanca?'melillanca-imagenes-2026-10-08':regreso?'regreso-imagenes-2026-10-08':entrelagos?'entrelagos-imagenes-2026-10-08':kunstmann?'kunstmann-imagenes-2026-10-08':reserva?'reserva-imagenes-2026-10-08':corral?'corral-imagenes-2026-10-08':playa?'playa-curinanco-imagenes-2026-10-08':punta?'punta-imagenes-2026-10-08':oncol?'oncol-imagenes-2026-10-08':torreon?'torreon-imagenes-2026-10-08':niebla?'niebla-imagenes-2026-10-08':cervantes?'cervantes-imagenes-2026-10-08':obrien?'obrien-2026-10-08':museum?'mut-imagenes-2026-10-08':forest?'bosque-imagenes-2026-10-08':saval?'saval-imagenes-2026-10-08':botanical?'botanico-imagenes-2026-10-08':'feria-imagenes-2026-10-07');
await mkdir(folder,{recursive:true});await mkdir(report,{recursive:true});
const entries=villa?[
  ['hdelrio.jpg','Edificio, jardines y piscina del Hotel Villa del Río junto al río.'],
  ['hdelrio2.jpg','Comedor del Hotel Villa del Río con grandes ventanales y vista al río.'],
  ['hdelrio1.jpg','Habitación del Hotel Villa del Río con cama doble y vista al río desde la ventana.']
]:naguilan?[
  ['hnaguilan.webp','Fachada del Hotel Naguilan y su reflejo en el río.'],
  ['hnaguilan1.jpg','Comedor del Hotel Naguilan con mesas de madera y grandes ventanales.'],
  ['hnaguilan2-mejorada.png','Habitación del Hotel Naguilan con desayuno sobre la cama y balcón frente al río.']
]:melillanca?[
  ['hmelillanca.jpg','Fachada y entrada del Hotel Melillanca con jardines junto a la calle.'],
  ['hmelillanca1.jpg','Comedor del Hotel Melillanca con lámparas colgantes y cortinas amarillas.'],
  ['hmelillanca2.jpg','Habitación del Hotel Melillanca con cama doble y un amplio ventanal.']
]:regreso?[
  ['regreso.webp','Fachada y acceso de El Regreso Beer Company con letreros y cierre de madera.'],
  ['regreso1.jpg','Vista aérea nocturna del patio de El Regreso con una proyección al aire libre y público.'],
  ['regreso2.jpg','Interior de El Regreso con clientes, ventanales y una iluminación cálida.']
]:entrelagos?[
  ['slagos-rostros-difuminados.png','Fachada de Entrelagos con su letrero, sombrillas rojas y mesas frente al local.'],
  ['slagos1.jpg','Entrada de vidrio de Entrelagos con vitrinas y mesas bajo un corredor techado.'],
  ['slagos2.jpg','Salón interior de Entrelagos con mesas de madera, vitrinas y clientes.']
]:kunstmann?[
  ['kstmn.jpg','Letrero de La Cervecería Kunstmann junto a la entrada y sus jardines.'],
  ['kstmn1.webp','Furgoneta amarilla Kunstmann y objetos cerveceros expuestos detrás de una fachada de vidrio.'],
  ['kstmn2.jpg','Interior del museo cervecero con vitrinas, barriles y figuras de una exposición histórica.']
]:reserva?[
  ['rv.jpg','Letrero de bienvenida de la Reserva Costera Valdiviana entre árboles junto al camino.'],
  ['rv1.jpg','Árbol de gran tronco cubierto de vegetación con luz del sol entre el follaje.'],
  ['rv2.webp','Pasarela de madera entre árboles y vegetación del bosque.']
]:corral?[
  ['castillo_san_seba.jpg','Vista aérea de las murallas del Castillo San Sebastián de la Cruz junto a la bahía de Corral.'],
  ['castillo_san_seba1.jpg','Cañones del Castillo San Sebastián de la Cruz frente a la bahía y las colinas de Corral.'],
  ['castillo_san_seba2.jpe','Recreación histórica con participantes uniformados y banderas frente a las murallas del Castillo San Sebastián de la Cruz.']
]:playa?[
  ['playa_curiñanco.jpg','Panorámica de Playa Curiñanco con olas y colinas junto a la costa.'],
  ['playa_curiñanco1.jpg','Olas sobre la arena de Playa Curiñanco bajo un cielo iluminado.'],
  ['playa_curiñanco2.jpg','Formaciones rocosas de Playa Curiñanco con arena y colinas al fondo.']
]:punta?[
  ['punta.jpg','Letrero de madera del Área Costera Protegida Punta Curiñanco con un mapa de sus senderos.'],
  ['punta1.jpg','Vista de la costa de Curiñanco desde un mirador con baranda de madera.'],
  ['punta2.jpg','Sendero entre árboles y vegetación del bosque de Punta Curiñanco.']
]:oncol?[
  ['oncol.avif','Entrada del Parque Oncol.'],
  ['oncol1.jpg','Mirador del Parque Oncol con una visitante y una extensa vista del bosque.'],
  ['oncol2.jpeg','Mirador Pillanco con barandas de madera entre árboles y colinas boscosas.']
]:torreon?[
  ['torreon.jpg','Torreón Los Canelos y su entorno urbano bajo un cielo nublado.'],
  ['torreon1.jpg','Vista del Torreón Los Canelos con cielo azul y edificios a su alrededor.'],
  ['torreon2.jpg','Vista aérea del Torreón Los Canelos, su puerta y el río al fondo.']
]:niebla?[
  ['museo.jpg','Patio y murallas del Castillo de Niebla con visitantes y la bahía al fondo.'],
  ['museo1.jpg','Cañones del Castillo de Niebla junto al acantilado y el mar.'],
  ['museo2.jpg','Edificio y pasarelas del Museo de Sitio Castillo de Niebla frente a la bahía.']
]:cervantes?[
  ['cervantes.jpg','Fachada del Teatro Regional Cervantes con visitantes junto a la entrada.'],
  ['cervantes2.jpg','Sala con butacas rojas y balcones del teatro.'],
  ['cervantes1.jpg','Presentación en un escenario con público y balcones iluminados.']
]:obrien?[
  ['obrien.jpg','Submarino O’Brien amarrado junto a la costanera de Valdivia.'],
  ['obrien1.jpg','Interior del submarino O’Brien con literas y una escotilla entre compartimentos.'],
  ['obrien2.jpg','Compartimento del submarino O’Brien con equipos y un traje de emergencia expuesto.']
]:museum?[
  ['mut.jpg','Fachada del Museo de las Telecomunicaciones, con escalinata, puertas de madera y banderas.'],
  ['mut1.jpg','Sala del Museo de las Telecomunicaciones con vitrinas, maquetas y paneles de exposición.'],
  ['mut2.jpg','Sala del Museo de las Telecomunicaciones con pantallas y paneles digitales iluminados.']
]:forest?[
  ['bosque.jpeg','Letrero del Parque Urbano El Bosque rodeado de árboles y vegetación.'],
  ['bosque1.jpg','Pasarela de madera entre árboles del Parque Urbano El Bosque.'],
  ['bosque2.jpg','Pasarela de madera sobre un humedal, con vegetación y árboles al fondo.']
]:saval?[
  ['saval.jpg','Camino arbolado del Parque Saval con edificios de techos rojos y hojas sobre el sendero.'],
  ['saval1.jpg','Laguna del Parque Saval con plantas acuáticas, reflejos de árboles y áreas verdes junto al agua.'],
  ['saval2.jpg','Esculturas al aire libre entre árboles y praderas del Parque Saval.']
]:botanical?[
  ['botanico.jpg','Entrada del Jardín Botánico UACh, con su letrero de madera y un sendero rodeado de vegetación.'],
  ['botanico1.webp','Senderos del Jardín Botánico UACh entre árboles de follaje amarillo y rojizo.'],
  ['botanico2.jpeg','Árboles y una explanada del Jardín Botánico UACh con visitantes al fondo.']
]:[
  ['feria_fluvial.jpg','Vista de la Feria Fluvial junto al río, con embarcaciones y edificios del centro de Valdivia.'],
  ['feria_fluvial1.jpg','Vista frontal de la Feria Fluvial desde el río, con sus techumbres y embarcaciones.'],
  ['feria_fluvial2.jpg','Interior de la Feria Fluvial con puestos de productos y visitantes bajo techumbres de colores.']
];
const images=[],records=[];
for(const [file,alt] of entries){
  const input=resolve('../valditour_docs/img',file),original=await readFile(input);
  const metadata=await sharp(original).metadata(),variants=[];let originalNeeded=false;
  const widths=newGallery?[...new Set([480,800,1200,1600].filter(w=>w<=metadata.width).concat(Math.min(metadata.width,1600)))].sort((a,b)=>a-b):[480,800,1200,1600];
  for(const width of widths){
    const name=`${parse(file).name}-${width}.webp`;
    const bytes=await sharp(original).rotate().resize({width,withoutEnlargement:true}).webp({lossless:true,effort:6}).toBuffer();
    if(bytes.length>=original.length){originalNeeded=true;continue;}
    await writeFile(resolve(folder,name),bytes);
    const info=await sharp(bytes).metadata();
    const reference=await sharp(original).rotate().resize({width,withoutEnlargement:true}).removeAlpha().raw().toBuffer();
    const decoded=await sharp(bytes).removeAlpha().raw().toBuffer();
    if(!reference.equals(decoded))throw new Error(`Conversión sin pérdida no equivalente: ${name}`);
    variants.push({ruta:`/images/${target}/${name}`,ancho:info.width,alto:info.height,bytes:bytes.length,pixelesIdenticos:true});
  }
  if(originalNeeded){
    const name=`${parse(file).name}-original${parse(file).ext}`;await writeFile(resolve(folder,name),original);
    variants.push({ruta:`/images/${target}/${name}`,ancho:metadata.width,alto:metadata.height,bytes:original.length,originalConservado:true});
  }
  images.push({ruta:(variants.find(v=>v.ancho===800)||variants.at(-1)).ruta,textoAlternativo:alt,credito:naguilan&&file==='hnaguilan2-mejorada.png'?'Fotografía proporcionada por el usuario; mejora de nitidez y color mediante IA (image_gen). Autor original no informado.':entrelagos&&file==='slagos-rostros-difuminados.png'?'Fotografía proporcionada por el usuario; mejora de nitidez y color y difuminado de rostros mediante IA (image_gen). Autor original no informado.':'Imagen proporcionada por el usuario; autor no informado.',
    licencia:null,permiso:`Uso en la demostración de Valdi Tour autorizado por el usuario al solicitar su inserción el ${newGallery?'8':'7'} de octubre de 2026.`,
    origenURL:pathToFileURL(naguilan&&file==='hnaguilan2-mejorada.png'?resolve('../valditour_docs/img/hnaguilan2.jpg'):entrelagos&&file==='slagos-rostros-difuminados.png'?resolve('../valditour_docs/img/slagos.jpeg'):input).href,variantes:variants.map(({ruta,ancho,alto})=>({ruta,ancho,alto}))});
  records.push({archivo:file,origen:pathToFileURL(input).href,original:{ancho:metadata.width,alto:metadata.height,bytes:original.length},
    variantes:variants,credito:'Autor no informado',permiso:'Uso en la demostración autorizado por el usuario',licenciaPublicacion:'No informada'});
}
await writeFile(resolve(report,'optimizacion.json'),JSON.stringify({fecha:date,formato:'WebP sin pérdida; original cuando es más ligero',metadatos:'Sin EXIF en los derivados WebP; originales conservados sin recodificar',archivos:records},null,2)+'\n');
await writeFile(resolve(report,'imagenes.json'),JSON.stringify(images,null,2)+'\n');
const retained=new Set(records.flatMap(r=>r.variantes.map(v=>v.ruta.split('/').at(-1))));
for(const name of await readdir(folder)){
  if(/\.(?:webp|jpe?g|jpe|png|avif)$/i.test(name)&&!retained.has(name)){
    const archive=resolve('docs/archivo-imagenes',target);
    await mkdir(archive,{recursive:true});
    await rename(resolve(folder,name),resolve(archive,`${Date.now()}-${name}`));
  }
}
console.log(JSON.stringify(records.map(r=>({archivo:r.archivo,originalBytes:r.original.bytes,variantes:r.variantes.map(v=>({ancho:v.ancho,bytes:v.bytes}))})),null,2));












