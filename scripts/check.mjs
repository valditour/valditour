import {spawnSync} from 'node:child_process';
if(Number(process.versions.node.split('.')[0])!==24){console.error('Las comprobaciones de Valditour requieren Node 24.');process.exit(1);}
const checks=[['Tipos',['node_modules/typescript/bin/tsc','--noEmit']],['Lint',['node_modules/eslint/bin/eslint.js','src','scripts','tests']],['Contenido',['scripts/validate-content.mts']],['Reglas del dominio',['node_modules/vitest/vitest.mjs','run']],['Exportación estática',['scripts/build.mjs']]];
for(const [label,args]of checks){console.log(`\n${label}`);const run=spawnSync(process.execPath,args,{stdio:'inherit',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'}});if(run.status!==0)process.exit(run.status||1);}
