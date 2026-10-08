import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile,readdir,rename} from 'node:fs/promises';
import {resolve,parse} from 'node:path';
import {pathToFileURL} from 'node:url';
const sharp=createRequire(import.meta.url)('sharp');
const config=[
 ['fluvial-comedor-2026','fluvial.jpg','Afiche de Fluvial con Comedor y Niños del Cerro en el Teatro Regional Cervantes.'],
 ['fluvial-brigida-2026','fluvial1.jpg','Afiche general de showcases de Fluvial con el listado de artistas, incluida Martina Estela.'],
 ['fluvialito-2026','fluvialito.png','Ilustración de Fluvialito con un lobo marino, globos, música y la ciudad de Valdivia.'],
 ['fluvial-cister-2026','young.jpg','Afiche de Young Cister en Fluvial, el 12 de diciembre en el Teatro Regional Cervantes.'],
 ['fic-2026','FICValdivia-2026.jpeg','Imagen proporcionada para el 33.º FICValdivia.'],
 ['bafuach-2026','bafuach-mejorada.png','Logotipo de BAFUACh, Ballet Folclórico de la Universidad Austral de Chile.'],
 ['trenes-2026','treneslosrieles2026.jpg','Afiche de Trenes. Los rieles tienen memoria.'],
 ['tryo-mistral-2026','contacuentos.jpeg','Afiche de Tryo Teatro Banda: Gabriela Mistral Cuenta Cuentos.'],
 ['ainil-2026','ainil.jpg','Imagen proporcionada para la gala de AINIL.'],
 ['araucania-2026','juegos.png','Emblema de los Juegos de la Araucanía.'],
 ['bafona-2026','bafona.jpeg','Imagen proporcionada para la gira de BAFONA.'],
 ['zarzuela-2026','zarzuela.jpeg','Afiche de Zarzuela y Flamenco: Un Legado en Hispanoamérica.'],
 ['etape-2026','letape.jpg','Imagen de L’Étape Chile by Tour de France.'],
 ['para-araucania-2026','juegos.png','Emblema compartido de los Juegos de la Araucanía, usado para Para Araucanía.'],
 ['ironman-703-2026','ironman703.jpg','Imagen proporcionada para IRONMAN 70.3 Valdivia.'],
 ['ironman-2026','ironman.webp','Imagen proporcionada para IRONMAN Valdivia de distancia completa.']
];
const catalogPath=resolve('content/catalogo.editorial.json');const catalog=JSON.parse(await readFile(catalogPath,'utf8'));const records=[];
for(const [slug,file,alt] of config){
 const event=catalog.eventos.find(e=>e.slug===slug);if(!event)throw new Error(`Evento inexistente: ${slug}`);
 const input=resolve('../valditour_docs/img',file),original=await readFile(input),meta=await sharp(original).metadata();
 const folder=resolve('public/images/eventos',slug);await mkdir(folder,{recursive:true});const variants=[];let useOriginal=false;
 for(const width of [...new Set([360,640,960,1200].filter(w=>w<=meta.width).concat(Math.min(meta.width,1200)))].sort((a,b)=>a-b)){
  const bytes=await sharp(original).rotate().resize({width,withoutEnlargement:true}).flatten({background:"white"}).webp({lossless:true,effort:6}).toBuffer();
  if(bytes.length>=original.length){useOriginal=true;continue;}
  const name=`${parse(file).name}-${width}.webp`;await writeFile(resolve(folder,name),bytes);const info=await sharp(bytes).metadata();
  const reference=await sharp(original).rotate().resize({width,withoutEnlargement:true}).flatten({background:"white"}).ensureAlpha().raw().toBuffer();
  const decoded=await sharp(bytes).ensureAlpha().raw().toBuffer();if(!reference.equals(decoded))throw new Error(`Pérdida de píxeles: ${name}`);
  variants.push({ruta:`/images/eventos/${slug}/${name}`,ancho:info.width,alto:info.height,bytes:bytes.length,pixelesIdenticos:true});
 }
 if(useOriginal&&!variants.some(v=>v.ancho===meta.width)){const name=`${parse(file).name}-original${parse(file).ext}`;await writeFile(resolve(folder,name),original);variants.push({ruta:`/images/eventos/${slug}/${name}`,ancho:meta.width,alto:meta.height,bytes:original.length,originalConservado:true});}
 // Un tamaño mayor y más ligero también cubre la vista menor sin perder detalle.
 const efficient=variants.filter(v=>!variants.some(other=>other.ancho>=v.ancho&&other.bytes<v.bytes));variants.splice(0,variants.length,...efficient);
 const source=slug==='bafuach-2026'?resolve('../valditour_docs/img/bafuach.jpg'):input;
 event.imagenes=[{ruta:(variants.find(v=>v.ancho===640)||variants.at(-1)).ruta,textoAlternativo:alt,credito:`Imagen aportada por el usuario; autor original no informado.${slug==='bafuach-2026'?' Nitidez mejorada mediante IA (image_gen); logotipo original conservado.':''}`,licencia:null,permiso:'Uso en la demostración de Valdi Tour autorizado por el usuario al solicitar su inserción el 8 de octubre de 2026.',origenURL:pathToFileURL(source).href,variantes:variants.map(({ruta,ancho,alto})=>({ruta,ancho,alto}))}];
 const retained=new Set(variants.map(v=>v.ruta.split('/').at(-1)));for(const name of await readdir(folder))if(!retained.has(name)){const archive=resolve('docs/archivo-imagenes/eventos',slug);await mkdir(archive,{recursive:true});await rename(resolve(folder,name),resolve(archive,`${Date.now()}-${name}`));}
 records.push({slug,archivo:file,original:{ancho:meta.width,alto:meta.height,bytes:original.length},variantes:variants});
}
await writeFile(catalogPath,JSON.stringify(catalog,null,2)+'\n');
const report=resolve('docs/validacion/eventos-imagenes-2026-10-08');await mkdir(report,{recursive:true});await writeFile(resolve(report,'optimizacion.json'),JSON.stringify(records,null,2)+'\n');
console.log(JSON.stringify(records.map(r=>({slug:r.slug,originalBytes:r.original.bytes,variantes:r.variantes.map(v=>({ancho:v.ancho,bytes:v.bytes}))})),null,2));
