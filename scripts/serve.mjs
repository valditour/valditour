import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('out');const port=Number(process.env.PORT||4173);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.ico':'image/x-icon'};
createServer(async(req,res)=>{
  try{const url=new URL(req.url||'/','http://localhost');const decoded=decodeURIComponent(url.pathname);if(decoded.includes('\\')||decoded.includes('\0'))throw new Error('Invalid path');let file=resolve(root,'.'+decoded);if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403);res.end();return;}
    try{if((await stat(file)).isDirectory())file=resolve(file,'index.html');}catch{file=resolve(root,'404.html');res.statusCode=404;}
    const bytes=await readFile(file);res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.end(bytes);
  }catch{res.writeHead(400);res.end('Solicitud inválida');}
}).listen(port,'127.0.0.1',()=>console.log(`Valditour: http://127.0.0.1:${port}`));
