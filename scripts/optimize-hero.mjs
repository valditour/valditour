import {createRequire} from 'node:module';
import {mkdir,readFile,writeFile,stat} from 'node:fs/promises';
import {resolve} from 'node:path';
const require=createRequire(import.meta.url);
// Usar el codificador ya incluido por Next, sin instalar otro runtime.
const sharp=require('sharp');
const input=resolve('../valditour_docs/img/hero_rio.jpg');
const output=resolve('public/images/hero');
const report=resolve('docs/validacion/hero-2026-10-07');
await mkdir(output,{recursive:true});await mkdir(report,{recursive:true});
const original=await readFile(input),metadata=await sharp(original).metadata();
const variants=[];
for(const width of [1024,1440,1920,2560]){
  const name=`rio-desktop-${width}.webp`;
  const info=await sharp(original).rotate().resize({width,withoutEnlargement:true}).webp({quality:78,effort:5}).toFile(resolve(output,name));
  variants.push({archivo:name,vista:'escritorio',ancho:info.width,alto:info.height,bytes:info.size});
}
// Encuadre vertical de la misma foto, centrado entre el río y el edificio de la costanera.
const cropWidth=Math.floor(metadata.height*0.8),left=Math.round((metadata.width-cropWidth)*0.65);
for(const width of [640,960,1280]){
  const name=`rio-mobile-${width}.webp`;
  const info=await sharp(original).rotate().extract({left,top:0,width:cropWidth,height:metadata.height}).resize({width,withoutEnlargement:true}).webp({quality:76,effort:5}).toFile(resolve(output,name));
  variants.push({archivo:name,vista:'movil',ancho:info.width,alto:info.height,bytes:info.size});
}
const manifest={fecha:'2026-10-07',origen:input,original:{ancho:metadata.width,alto:metadata.height,bytes:(await stat(input)).size},permiso:'Uso en la demostración autorizado por el usuario al solicitar esta imagen como hero.',credito:'No informado por el usuario',licenciaPublicacion:'Por confirmar antes de publicación pública',formato:'WebP',metadatos:'Derivados sin metadatos EXIF del original',variantes:variants};
await writeFile(resolve(report,'optimizacion.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({originalBytes:manifest.original.bytes,variantes:variants},null,2));
