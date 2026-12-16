// سهم السرى — online duel server.
// Pairs two phones (random match or a 4-digit room), times the drum, and keeps the score.
// Plain Node with no packages: a tiny WebSocket implementation is enough for small JSON messages.
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||8766;
const ALLOWED=/^https?:\/\/(sahm-alsura(-online)?\.onrender\.com|localhost(:\d+)?|127\.0\.0\.1(:\d+)?)$/;
const HEAD=50,BODY=34;

const server=http.createServer((req,res)=>{
 if(req.url==='/health'){res.writeHead(200,{'content-type':'text/plain'});res.end('ok');return}
 // the game's own files, so a local test of online play looks like the real site
 const u=req.url.split('?')[0],ty={js:'text/javascript',webp:'image/webp',png:'image/png',glb:'model/gltf-binary',webmanifest:'application/manifest+json'}[u.split('.').pop()];
 if(ty&&!u.includes('..')&&/^\/((assets|vendor|icons)\/[\w./-]+|look\.js|rival3d\.js|manifest\.webmanifest)$/.test(u)){
  fs.readFile(path.join(__dirname,u),(e,d)=>{if(e){res.writeHead(404);res.end();return}res.writeHead(200,{'content-type':ty});res.end(d)});return}
 fs.readFile(path.join(__dirname,'index.html'),(e,d)=>{
  if(e){res.writeHead(500);res.end('error');return}
  res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});res.end(d)});
});

/* ---------- websocket plumbing ---------- */
const clients=new Set();
server.on('upgrade',(req,sock)=>{
 const key=req.headers['sec-websocket-key'],origin=req.headers.origin;
 if(!key||(origin&&!ALLOWED.test(origin))||clients.size>=400){sock.destroy();return}
 const acc=crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
 sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+acc+'\r\n\r\n');
 sock.setNoDelay(true);
 const c={sock,buf:Buffer.alloc(0),alive:true,g:null,i:0,code:null};clients.add(c);
 sock.on('data',d=>onData(c,d));sock.on('close',()=>drop(c));sock.on('end',()=>drop(c));sock.on('error',()=>drop(c));
});
function frame(c,op,data){if(c.sock.destroyed)return;const n=data.length;
 const h=n<126?Buffer.from([128|op,n]):Buffer.from([128|op,126,n>>8,n&255]);
 try{c.sock.write(Buffer.concat([h,data]))}catch(e){}}
const send=(c,m)=>{if(c)frame(c,1,Buffer.from(JSON.stringify(m)))};
function drop(c){if(!clients.has(c))return;clients.delete(c);leave(c);c.sock.destroy()}
function onData(c,chunk){
 c.buf=Buffer.concat([c.buf,chunk]);if(c.buf.length>8192){drop(c);return}
 while(c.buf.length>=2){
  const op=c.buf[0]&15,masked=c.buf[1]&128;let len=c.buf[1]&127,off=2;
  if(len===126){if(c.buf.length<4)return;len=c.buf.readUInt16BE(2);off=4}
  if(len===127||!masked||len>2048){drop(c);return}
  if(c.buf.length<off+4+len)return;
  const mask=c.buf.subarray(off,off+4),data=Buffer.from(c.buf.subarray(off+4,off+4+len));
  for(let i=0;i<len;i++)data[i]^=mask[i&3];
  c.buf=c.buf.subarray(off+4+len);
  if(op===8){drop(c);return}
  if(op===9){frame(c,10,data);continue}
  if(op===10){c.alive=true;continue}
  if(op===1){let m;try{m=JSON.parse(data.toString('utf8'))}catch(e){continue}if(m&&typeof m==='object'){c.alive=true;onMsg(c,m)}}
 }
}
// drop phones that went away without saying so
setInterval(()=>{for(const c of [...clients]){if(!c.alive){drop(c);continue}c.alive=false;frame(c,9,Buffer.alloc(0))}},4000);

/* ---------- matches ---------- */
let waiting=null;const rooms=new Map();
function leave(c){
 if(waiting===c)waiting=null;
 if(c.code){rooms.delete(c.code);c.code=null}
 const g=c.g;if(g){clearTimeout(g.timer);const o=g.p[1-c.i];c.g=null;if(o&&o.g===g){o.g=null;send(o,{t:'left'})}}
}
function pair(a,b){
 const rs=()=>Math.floor(Math.random()*5),base=c=>{const i='abcde'.indexOf(((c.look||{}).sk||'')[0]||'-');return i<0?rs():i},s0=base(a),s1=base(b);
 const g={p:[a,b],skin:[s0,s1],ph:'ready',hp:[100,100],down:[false,false],last:[0,0],again:[false,false],timer:null,t0:0};
 a.g=b.g=g;a.i=0;b.i=1;
 g.p.forEach((c,i)=>send(c,{t:'match',you:i,skin:g.skin[1-i],look:g.p[1-i].look||{}}));
}
const both=(g,m)=>g.p.forEach(c=>send(c,m));
function startWait(g){
 g.ph='wait';both(g,{t:'wait'});
 g.timer=setTimeout(()=>{g.ph='go';g.t0=Date.now();both(g,{t:'go'})},2200+Math.random()*3300);
}
function end(g,winner,why){
 clearTimeout(g.timer);g.ph='end';g.again=[false,false];
 const time=why==='ko'?(Date.now()-g.t0)/1000:null;
 g.p.forEach((c,i)=>send(c,{t:'end',win:i===winner,why,time}));
}
function onMsg(c,m){
 const g=c.g;
 // what this player wears (character and arrow); the other player sees it
 if(m.t==='find'||m.t==='make'||m.t==='join'){const ok=v=>typeof v==='string'&&/^[a-z0-9]{1,10}$/.test(v)?v:null;c.look={sk:ok(m.sk),ar:ok(m.ar)}}
 switch(m.t){
  case 'find':{leave(c);
   if(waiting&&waiting!==c&&clients.has(waiting)){const o=waiting;waiting=null;pair(o,c)}
   else{waiting=c;send(c,{t:'wait4'})}break}
  case 'make':{leave(c);let code;do{code=String(1000+Math.floor(Math.random()*9000))}while(rooms.has(code));
   rooms.set(code,c);c.code=code;send(c,{t:'code',code});break}
  case 'join':{leave(c);const code=String(m.code||''),o=rooms.get(code);
   if(!o||o===c||!clients.has(o)){send(c,{t:'nocode'});break}
   rooms.delete(code);o.code=null;pair(o,c);break}
  case 'down':{if(!g||g.ph!=='ready')break;g.down[c.i]=!!m.v;if(g.down[0]&&g.down[1])startWait(g);break}
  case 'foul':{if(g&&g.ph==='wait')end(g,1-c.i,'foul');break}
  case 'shot':{if(!g||g.ph!=='go')break;const now=Date.now();if(now-g.last[c.i]<300)break;g.last[c.i]=now;
   const hit=m.hit==='head'||m.hit==='body'?m.hit:'miss',d=hit==='head'?HEAD:hit==='body'?BODY:0,o=1-c.i;
   g.hp[o]=Math.max(0,g.hp[o]-d);both(g,{t:'shot',by:c.i,hit,hp:g.hp});
   if(g.hp[o]<=0)end(g,c.i,'ko');break}
  case 'again':{if(!g||g.ph!=='end')break;g.again[c.i]=true;
   if(g.again[0]&&g.again[1]){g.ph='ready';g.hp=[100,100];g.down=[false,false];g.last=[0,0];both(g,{t:'round'})}
   else send(g.p[1-c.i],{t:'again'});break}
  case 'leave':leave(c);break;
 }
}
server.listen(PORT,()=>console.log('sahm online server on '+PORT));
