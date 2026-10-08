import {readdir,copyFile} from 'node:fs/promises';
import {resolve,relative,sep,join} from 'node:path';
// Next 16.4 exporta segmentos como carpetas, mientras el cliente solicita
// nombres planos __next.<segmentos>.txt (segment-value-encoding.js).
// Conservar ambos formatos hace que el artefacto funcione en hosts estáticos.
export async function finalizeExport(rootPath='out'){
  const root=resolve(rootPath);const files=[];
  async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const p=join(dir,entry.name);if(entry.isDirectory())await walk(p);else if(entry.isFile()&&p.endsWith('.txt'))files.push(p);}}
  await walk(root);let count=0;
  for(const source of files){const parts=relative(root,source).split(sep);const index=parts.findIndex(p=>p.startsWith('__next.'));if(index<0||index===parts.length-1)continue;const target=resolve(root,...parts.slice(0,index),parts.slice(index).join('.'));if(!target.startsWith(root+sep))throw new Error('Alias fuera del artefacto');await copyFile(source,target);count++;}
  return count;
}
