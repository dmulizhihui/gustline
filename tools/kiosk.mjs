// A zero-dependency local kiosk host. Run once per station, no internet required.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
const paths=['index.html','arena.css','arena.mjs','draw.mjs','sky.mjs','rules.mjs','course.mjs','mark.svg'];
const types={html:'text/html;charset=utf-8',css:'text/css;charset=utf-8',mjs:'text/javascript;charset=utf-8',svg:'image/svg+xml'};
const root=new Map(paths.map(f=>['/'+f,[types[f.split('.').at(-1)],readFileSync(new URL('../dist/'+f, import.meta.url))]]));
const origin='127.0.0.1:52154';
const server=createServer((request, response)=>{
 if(request.headers.host!==origin||!['GET','HEAD'].includes(request.method)){response.writeHead(403).end();return}
 const entry=root.get(request.url==='/'?'/index.html':request.url);
 if(!entry){response.writeHead(404).end();return}
 response.writeHead(200,{'Content-Type':entry[0],'X-Content-Type-Options':'nosniff','Cache-Control':'no-store',
  'Content-Security-Policy':"default-src 'self'; object-src 'none'; connect-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"});
 response.end(request.method==='HEAD'?undefined:entry[1]);
});
server.listen(52154,'127.0.0.1',()=>console.log('Gustline booth • http://'+origin+'/'));
