import {spawnSync} from 'node:child_process';
import {finalizeExport} from './finalize-export.mjs';
import {validateExport} from './validate-export.mjs';
if(Number(process.versions.node.split('.')[0])!==24){console.error('Las compilaciones de Valditour requieren Node 24.');process.exit(1);}
const publication=process.argv.includes('--publicacion');
const presentation=process.argv.includes('--presentacion');
if(publication&&presentation){console.error('Selecciona un único alcance de publicación.');process.exit(1);}
const validation=spawnSync(process.execPath,['scripts/validate-content.mts',...(publication?['--publicacion']:presentation?['--presentacion']:[])],{stdio:'inherit'});
if(validation.status!==0)process.exit(validation.status||1);
const result=spawnSync(process.execPath,['node_modules/next/dist/bin/next','build'],{stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',VALDITOUR_CONTENT_MODE:publication?'publicacion':presentation?'presentacion':'preview'}});
if(result.status===0){console.log(`Compatibilidad estática: ${await finalizeExport()} segmentos preparados.`);console.log(`Salida pública revisada: ${await validateExport()} archivos sin rutas privadas del editor.`);}
process.exit(result.status??1);
