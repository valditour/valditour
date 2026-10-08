import {readdir,readFile} from 'node:fs/promises';
import {join} from 'node:path';
export async function validateExport(root='out'){
 let checked=0;
 async function scan(folder){for(const entry of await readdir(folder,{withFileTypes:true})){
   const path=join(folder,entry.name);if(entry.isDirectory())await scan(path);
   else if(/\.(?:html|txt|js)$/.test(path)){
     const source=await readFile(path,'utf8');
     if(/file:\/\/\/(?:[a-z]:\/|Users\/|home\/)|[a-z]:[\\/]+Users[\\/]/i.test(source))throw new Error(`Ruta privada del editor incluida en la salida pública: ${path}`);
     checked++;
   }
 }}
 await scan(root);return checked;
}
