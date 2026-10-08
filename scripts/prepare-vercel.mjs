import {mkdir,cp,readFile,writeFile,stat} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve('.');const config=JSON.parse(await readFile('vercel.json','utf8'));
if(config.buildCommand!=='npm run build:presentacion'||config.outputDirectory!=='out')throw new Error('La entrega debe usar la validación de presentación y exportación estática.');
// Directorio nuevo en cada ejecución; nunca borrar ni sobrescribir una entrega anterior.
const destination=join(root,'entrega',`valditour-vercel-presentacion-${new Date().toISOString().replace(/[:.]/g,'-')}`);
const files=['PRODUCT.md','README.md','package.json','package-lock.json','next.config.ts','next-env.d.ts','tsconfig.json','eslint.config.mjs','vitest.config.ts','playwright.config.ts','vercel.json','.gitignore','.vercelignore'];
const directories=['src','public','content','scripts','tests'];
await mkdir(destination,{recursive:true});
for(const item of [...files,...directories]){await stat(join(root,item));await cp(join(root,item),join(destination,item),{recursive:true,errorOnExist:true,force:false});}
const guide=await stat(join(root,'VERCEL-FINAL.md')).then(()=>join(root,'VERCEL-FINAL.md')).catch(()=>join(root,'docs/VERCEL-FINAL.md'));
await cp(guide,join(destination,'VERCEL-FINAL.md'));
const catalog=await readFile('content/catalogo.editorial.json');const manifest={alcance:"presentacion",estadoVersion:"publicado",preparadoEl:new Date().toISOString(),contenidoSHA256:createHash('sha256').update(catalog).digest('hex'),archivos:files,carpetas:directories,build:config.buildCommand,salida:config.outputDirectory,desplegado:false,nota:'No contiene node_modules, out, respaldos, archivos de entorno, documentos editoriales privados ni resultados de pruebas. Versión aprobada para presentación sin fines comerciales; validación técnica y editorial de presentación activa.'};
await writeFile(join(destination,'ENTREGA.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`Entrega preparada sin desplegar: ${destination}`);
