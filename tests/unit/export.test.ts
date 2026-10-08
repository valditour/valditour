import {test,expect} from 'vitest';
import {mkdtemp,writeFile,unlink,rmdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateExport} from '../../scripts/validate-export.mjs';
test('la entrega pública rechaza rutas editoriales y acepta la referencia genérica',async()=>{
 const folder=await mkdtemp(join(tmpdir(),'valditour-export-'));
 try{
  await writeFile(join(folder,'index.html'),'<p>file:///referencia-local</p>');expect(await validateExport(folder)).toBe(1);
  await writeFile(join(folder,'index.html'),'<p>file:///C:/Users/editor/fotos/a.jpg</p>');await expect(validateExport(folder)).rejects.toThrow('Ruta privada');
 }finally{await unlink(join(folder,'index.html'));await rmdir(folder);}
});
