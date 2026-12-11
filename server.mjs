import { createServer } from 'node:http';
import { createHash, timingSafeEqual } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { mergeStates } from './src/merge.mjs';

const port=Number(process.env.PORT||3000);
const host=process.env.HOST||'127.0.0.1';
const password=process.env.LINGUA_PASSWORD;
if(!password && host!=='127.0.0.1' && process.env.LINGUA_PRIVATE_PORTAL!=='1'){
 throw Error('Set LINGUA_PASSWORD before listening on a network interface.');
}
const storage=resolve(process.env.LINGUA_DATA_DIR||'.lingua');
mkdirSync(storage,{recursive:true,mode:0o700});
process.umask(0o077);
const db=new DatabaseSync(resolve(storage,'study.db'));
db.exec('PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS study (id INTEGER PRIMARY KEY CHECK(id=1), state TEXT NOT NULL);');
const read=db.prepare('SELECT state FROM study WHERE id=1');
const save=db.prepare('INSERT INTO study (id,state) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET state=excluded.state');
const root=resolve('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const hash=value=>createHash('sha256').update(value).digest();
const properMap=value=>value && typeof value==='object' && !Array.isArray(value);

createServer(async (req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('X-Frame-Options','SAMEORIGIN');
 res.setHeader('Referrer-Policy','same-origin');
 if(password){
   let credential='';
   if(req.headers.authorization?.startsWith('Basic ')) credential=Buffer.from(req.headers.authorization.slice(6),'base64').toString('utf8');
   if(!timingSafeEqual(hash(credential),hash('student:'+password))){
     res.writeHead(401,{'WWW-Authenticate':'Basic realm="Lingua Studio", charset="UTF-8"','Cache-Control':'no-store'});
     return res.end('Private study account');
   }
 }
 let pathname;
 try { pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname); }
 catch {return res.writeHead(400).end();}
 if(pathname==='/api/study'){
   res.setHeader('Cache-Control','no-store');
   if(req.method!=='POST' || req.headers['x-lingua-client']!=='lingua-studio-api-v1' ||
     !req.headers['content-type']?.startsWith('application/json') || req.headers['sec-fetch-site']==='cross-site') return res.writeHead(403).end();
   try{
     let bytes=0;
     const chunks=[];
     for await (const chunk of req) {
       bytes+=chunk.length;
       if(bytes>4*1024*1024) return res.writeHead(413).end();
       chunks.push(chunk);
     }
     const next=JSON.parse(Buffer.concat(chunks).toString('utf8'));
     const maps=['completed','sections','words','mistakes','results','activity','notes','drafts','writing'];
     if(next?.version!==1 || !Number.isFinite(next.touched) || !properMap(next.profile) || !maps.every(map=>properMap(next[map])) ||
       !Object.values(next.words).every(w=>properMap(w) && Array.isArray(w.history))){
       return res.writeHead(400).end();
     }
     db.exec('BEGIN IMMEDIATE');
     try{
       const previous=read.get()?.state;
       const merged=JSON.stringify(mergeStates(previous?JSON.parse(previous):null,next));
       if(merged!==previous) save.run(merged);
       db.exec('COMMIT');
       return res.writeHead(200,{'Content-Type':'application/json'}).end(merged);
     } catch(error){ db.exec('ROLLBACK'); throw error; }
   } catch { return res.writeHead(400).end(); }
 }
 if(!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
 let file=resolve(root,'.'+pathname);
 if(!file.startsWith(root+sep) || !existsSync(file) || !statSync(file).isFile()){
   if(pathname.startsWith('/assets/') || pathname.startsWith('/audio/') || pathname.startsWith('/api/'))return res.writeHead(404).end();
   file=resolve(root,'index.html');
 }
 if(!existsSync(file))return res.writeHead(503).end('Run npm run build first.');
 res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Cache-Control':pathname.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache'});
 if(req.method==='HEAD')return res.end();
 createReadStream(file).pipe(res);
}).listen(port,host,()=>console.log('Lingua Studio listening on '+host+':'+port));
