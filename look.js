// سهم السرى — everything you can wear or own, and how each thing is drawn and moves.
// Plain script, loaded before the game; it only exposes LOOK.
const LOOK=(()=>{
const INK='#2b1810',TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

/* ---------- catalogue ---------- */
// price: c = gold, g = gems, t = real-money tier (see TIERS), beat = opens by beating that rival, none of them = free
// r: 0 common, 1 rare, 2 legendary
const CAT={
 sk:{n:'شخصيات',items:[
  {id:'a',n:'ذيب الرمل',r:0},
  {id:'b',n:'أبو شوارب',r:0,beat:1},{id:'c',n:'صقر النفود',r:1,beat:2},{id:'d',n:'مطلق الليل',r:1,beat:3},{id:'e',n:'شيخ الرماة',r:2,beat:4},
  {id:'f',n:'فارس السرى',r:0,c:800},{id:'f2',n:'فارس البحر',r:0,c:1500},{id:'f3',n:'فارس النخل',r:0,c:1500},
  {id:'b2',n:'شوارب العيد',r:1,c:2500},{id:'c2',n:'صقر العنّاب',r:1,c:3000},{id:'d2',n:'مطلق الجمر',r:1,g:25},
  {id:'a2',n:'ذيب الثلج',r:2,g:40},{id:'d3',n:'طيف البحر',r:2,c:9000},
  {id:'a3',n:'ذيب النار',r:2,t:3},{id:'a4',n:'ذيب الذهب',r:2,t:4},{id:'e2',n:'شيخ الذهب',r:2,t:4}]},
 bow:{n:'أقواس',items:[
  {id:'wood',n:'خشب سدر',r:0,k:['#5f3015','#8a4a22','#c07a41']},
  {id:'ebony',n:'أبنوس',r:0,c:800,k:['#241712','#4a3830','#80675a'],band:'#d9a441'},
  {id:'horn',n:'قرن الوعل',r:0,c:1200,k:['#8d7350','#d9c39a','#fff3d6'],band:'#6b4226',ribs:1},
  {id:'gold',n:'ذهبي',r:1,c:2000,k:['#a8690f','#e0a92a','#fff0a0'],band:'#fff3c4',gem:'#e8452f'},
  {id:'sadu',n:'سدو',r:1,c:2500,k:['#7d1620','#c22d3a','#ef6a62'],band:'#fff1d6',sadu:1},
  {id:'jade',n:'زمرّدي',r:1,c:4000,k:['#136145','#2fae7a','#9af0c8'],band:'#e0a92a',gem:'#5fe0a0'},
  {id:'star',n:'نجوم الليل',r:2,c:6000,k:['#1b1550','#3d2f9a','#9a86ff'],band:'#ffe08a',stars:1},
  {id:'ice',n:'ثلج',r:1,g:25,k:['#2a79ad','#7fcdf0','#ffffff'],band:'#e6f9ff',gem:'#d8f7ff',fx:'snow'},
  {id:'ruby',n:'ياقوتي',r:2,g:40,k:['#6d0d20','#c22d3a','#ff9a94'],band:'#ffc23d',gem:'#ff5a6a',fx:'spark'},
  {id:'storm',n:'قوس البرق',r:2,t:2,k:['#17324f','#2f7fd0','#b8f1ff'],band:'#ffe45c',gem:'#ffe45c',fx:'bolt'}]},
 ar:{n:'أسهم',items:[
  {id:'plain',n:'سهم عادي',r:0,col:'#fff1d6',fx:'air'},
  {id:'gold',n:'سهم ذهبي',r:0,c:500,col:'#ffc23d',fx:'spark'},
  {id:'rose',n:'سهم الورد',r:0,c:1000,col:'#ff8fb0',fx:'petal'},
  {id:'fire',n:'سهم ناري',r:1,c:1500,col:'#ff6a2a',fx:'flame'},
  {id:'stars',n:'سهم النجوم',r:1,c:2500,col:'#ffe08a',fx:'star'},
  {id:'jade',n:'سهم زمرّدي',r:1,c:3000,col:'#5fe0a0',fx:'leaf'},
  {id:'ice',n:'سهم الثلج',r:1,g:20,col:'#a8e8ff',fx:'snow'},
  {id:'night',n:'سهم الليل',r:2,g:30,col:'#9a7bff',fx:'smoke'},
  {id:'storm',n:'سهم الصاعقة',r:2,t:1,col:'#8fe9ff',fx:'bolt'}]},
 hit:{n:'ضربات',items:[
  {id:'pow',n:'طاخ',r:0},{id:'sand',n:'غبار',r:0,c:400},{id:'star',n:'نجوم',r:0,c:900},{id:'rose',n:'ورد',r:1,c:1400},
  {id:'coin',n:'ذهب يطير',r:1,c:2200},{id:'fire',n:'انفجار',r:2,c:3500},{id:'ice',n:'تكسّر ثلج',r:1,g:20}]},
 win:{n:'احتفال',items:[
  {id:'conf',n:'قصاصات',r:0},{id:'rose',n:'مطر ورد',r:0,c:1000},{id:'coin',n:'مطر ذهب',r:1,c:1800},{id:'star',n:'نجوم',r:1,c:2500},
  {id:'lamp',n:'فوانيس',r:2,g:25},{id:'fw',n:'ألعاب نارية',r:2,t:1}]},
 map:{n:'أماكن',items:[
  {id:'sunset',n:'الغروب',r:0},{id:'dawn',n:'الفجر',r:0,c:1500},{id:'night',n:'ليل القمر',r:1,c:2500},{id:'oasis',n:'الواحة',r:1,c:3500},{id:'storm',n:'العاصفة الحمرا',r:2,g:35}]}};
const get=(k,id)=>CAT[k].items.find(i=>i.id===id)||CAT[k].items[0];

/* ---------- real-money prices, in the player's own currency ---------- */
// four price steps per currency, rounded the way app stores do it. Edit them here.
const CUR={USD:[.99,1.99,2.99,4.99],SAR:[3.99,7.99,11.99,19.99],AED:[3.99,7.99,11.99,18.99],KWD:[.3,.6,.9,1.5],QAR:[3.99,7.99,10.99,17.99],BHD:[.4,.8,1.1,1.9],OMR:[.4,.8,1.2,1.9],
 JOD:[.69,1.39,2.09,3.49],IQD:[1500,3000,4000,6500],EGP:[49.99,99.99,149.99,249.99],MAD:[9.99,19.99,29.99,49.99],DZD:[130,260,390,650],TND:[2.99,5.99,8.99,14.99],LYD:[5,10,15,25],TRY:[39.99,79.99,119.99,199.99],GBP:[.99,1.99,2.99,4.99],EUR:[.99,1.99,2.99,4.99]};
const LAND={KW:['الكويت','KWD'],SA:['السعودية','SAR'],AE:['الإمارات','AED'],QA:['قطر','QAR'],BH:['البحرين','BHD'],OM:['عُمان','OMR'],IQ:['العراق','IQD'],JO:['الأردن','JOD'],EG:['مصر','EGP'],MA:['المغرب','MAD'],DZ:['الجزائر','DZD'],TN:['تونس','TND'],LY:['ليبيا','LYD'],TR:['تركيا','TRY'],GB:['بريطانيا','GBP'],EU:['أوروبا','EUR'],US:['باقي العالم','USD']};
const ZONE={Riyadh:'SA',Dubai:'AE',Kuwait:'KW',Qatar:'QA',Bahrain:'BH',Muscat:'OM',Baghdad:'IQ',Amman:'JO',Cairo:'EG',Casablanca:'MA',El_Aaiun:'MA',Algiers:'DZ',Tunis:'TN',Tripoli:'LY',Istanbul:'TR',London:'GB',Belfast:'GB'};
const EURO='AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES'.split(' ');
const EUZ='Vienna Brussels Zagreb Nicosia Tallinn Helsinki Paris Berlin Busingen Athens Dublin Rome Riga Vilnius Luxembourg Malta Amsterdam Lisbon Bratislava Ljubljana Madrid'.split(' ');
// the country comes from the phone's own clock setting and language: no location permission, nothing sent anywhere
function land(){let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
 const city=z.split('/').pop(),regs=(navigator.languages||[navigator.language||'']).map(l=>(l.split('-').find((p,i)=>i&&/^[A-Z]{2}$/.test(p))||''));
 // some phones report Riyadh's or Qatar's clock for their neighbours; there the phone's language region decides
 if(city==='Riyadh'||city==='Qatar'){const r=regs.find(r=>['SA','KW','BH','QA'].includes(r));return r||ZONE[city]}
 if(ZONE[city])return ZONE[city];if(EUZ.includes(city))return 'EU';
 if(z&&z!=='UTC')return 'US';const r=regs.find(r=>r);return LAND[r]?r:EURO.includes(r)?'EU':'US'}
const money=(tier,cc)=>{const cur=(LAND[cc]||LAND.US)[1],v=CUR[cur][tier-1];
 try{return new Intl.NumberFormat('ar-u-nu-latn',{style:'currency',currency:cur,minimumFractionDigits:v%1?undefined:0}).format(v).replace(/‏/g,'')}catch(e){return v+' '+cur}};

/* ---------- characters ---------- */
// where things are on each drawing, in heights from the point between the feet: hx,hy,hr head; bx,bw body; fx: that point across the picture
const BODY={a:{ar:.319,fx:.5,hx:.045,hy:.915,hr:.075,bx:0,bw:.11},b:{ar:.538,fx:.47,hx:.061,hy:.9,hr:.098,bx:0,bw:.2},c:{ar:.361,fx:.43,hx:.03,hy:.915,hr:.078,bx:0,bw:.115},
 d:{ar:.43,fx:.56,hx:.034,hy:.915,hr:.08,bx:0,bw:.14},e:{ar:.354,fx:.53,hx:.034,hy:.915,hr:.078,bx:0,bw:.145},f:{ar:.406,fx:.45,hx:.012,hy:.905,hr:.085,bx:0,bw:.13}};
const THEME={a2:'ice',a3:'fire',a4:'gold'},AURA={a2:'snow',a3:'ember',a4:'spark',d3:'bubble',e2:'spark',d2:'ember'};
const pics={};
function pic(id){if(!pics[id]){const i=pics[id]=new Image();i.src='assets/skins/'+id+'.webp'}return pics[id]}
const body=id=>BODY[id[0]]||BODY.a;
const sils={};
// a locked rival: his shape in solid ink
function sil(id){if(sils[id])return sils[id];const im=pic(id);if(!im.complete||!im.naturalWidth)return null;const c=document.createElement('canvas');c.width=im.naturalWidth/2;c.height=im.naturalHeight/2;const g=c.getContext('2d');g.drawImage(im,0,0,c.width,c.height);g.globalCompositeOperation='source-in';g.fillStyle=INK;g.fillRect(0,0,c.width,c.height);return sils[id]=c}
// a round portrait
function face(id,d){const b=body(id),H=d*.4/b.hr,w=H*b.ar;return `<i class="face" style="width:${d}px;height:${d}px;background-image:url(assets/skins/${id}.webp);background-size:${w.toFixed(1)}px ${H.toFixed(1)}px;background-position:${(d/2-(b.fx*w+b.hx*H)).toFixed(1)}px ${(d*.52-(1-b.hy)*H).toFixed(1)}px"></i>`}
// The flat pictures are drawn in strips from the feet up, so they can sway, breathe and lean like a puppet.
// m: {t, sway, breath, lean, sx, sy, rot}
function puppet(cx,im,id,x,y,h,m){if(!im)return;const b=body(id),w=h*b.ar,iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;if(!iw)return;
 const N=26,t=m.t||0,sw=(m.sway==null?1:m.sway)*h*.012,br=(m.breath==null?1:m.breath)*.012,ln=(m.lean||0)*h;
 cx.save();cx.translate(x,y);if(m.rot)cx.rotate(m.rot);cx.scale(m.sx||1,m.sy||1);
 for(let i=0;i<N;i++){const u0=i/N,u1=(i+1)/N,u=1-(u0+u1)/2,k=u*u;
  const dx=(Math.sin(t*1.7+u*1.6)+Math.sin(t*2.9+u*4)*.35)*sw*k+ln*k,gr=1+Math.sin(t*2.3)*br*Math.exp(-Math.pow((u-.72)/.16,2))*2,lift=Math.sin(t*2.3)*br*h*.35*k;
  cx.drawImage(im,0,u0*ih,iw,ih/N+1,-b.fx*w*gr+dx,-h+u0*h-lift,w*gr,h/N+1)}
 cx.restore()}

/* ---------- little moving things ---------- */
const star=(cx,r,n=5,q=.45)=>{cx.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,k=i%2?r*q:r;i?cx.lineTo(Math.cos(a)*k,Math.sin(a)*k):cx.moveTo(Math.cos(a)*k,Math.sin(a)*k)}cx.closePath()};
const bolt=(cx,x0,y0,x1,y1,j)=>{cx.beginPath();cx.moveTo(x0,y0);const n=6,dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy)||1;for(let i=1;i<n;i++){const k=i/n,o=(Math.random()-.5)*j;cx.lineTo(x0+dx*k-dy/l*o,y0+dy*k+dx/l*o)}cx.lineTo(x1,y1)};
// one particle; k runs 0→1 over its life
const DRAW={
 dot(cx,p,k){cx.globalAlpha=1-k;cx.fillStyle=p.c;cx.beginPath();cx.arc(0,0,p.s*(1-k*.5),0,TAU);cx.fill()},
 puff(cx,p,k){cx.globalAlpha=1-k*k;cx.fillStyle=p.c;cx.strokeStyle=INK;cx.lineWidth=2;cx.beginPath();cx.arc(0,0,p.s*(.5+k*.9),0,TAU);cx.fill();if(p.ink!==0)cx.stroke()},
 smoke(cx,p,k){cx.globalAlpha=.6*(1-k);cx.fillStyle=p.c;cx.beginPath();cx.arc(0,0,p.s*(.6+k*1.6),0,TAU);cx.fill()},
 star(cx,p,k){cx.globalAlpha=k>.7?(1-k)/.3:1;star(cx,p.s*(1-k*.4));cx.fillStyle=p.c;cx.strokeStyle=INK;cx.lineWidth=Math.max(1,p.s*.22);cx.lineJoin='round';cx.stroke();cx.fill()},
 spark(cx,p,k){const s=p.s*Math.sin(Math.PI*Math.min(1,k*1.05));star(cx,Math.max(.1,s),4,.22);cx.fillStyle=p.c;cx.fill()},
 flame(cx,p,k){cx.globalAlpha=1-k;const s=p.s*(1-k*.6);cx.fillStyle=k<.25?'#fff3a0':k<.5?'#ffc23d':k<.75?'#ff7a2a':'#c9301a';cx.beginPath();cx.moveTo(0,-s*1.6);cx.quadraticCurveTo(s,-s*.2,s*.7,s*.5);cx.quadraticCurveTo(0,s*1.1,-s*.7,s*.5);cx.quadraticCurveTo(-s,-s*.2,0,-s*1.6);cx.fill()},
 petal(cx,p,k){cx.globalAlpha=k>.75?(1-k)*4:1;cx.scale(1,.4+.6*Math.abs(Math.cos(k*9+p.r)));cx.fillStyle=p.c;cx.strokeStyle='rgba(43,24,16,.7)';cx.lineWidth=1.2;cx.beginPath();cx.moveTo(0,-p.s);cx.quadraticCurveTo(p.s,-p.s*.3,0,p.s);cx.quadraticCurveTo(-p.s,-p.s*.3,0,-p.s);cx.fill();cx.stroke()},
 paper(cx,p,k){cx.globalAlpha=k>.8?(1-k)*5:1;cx.scale(1,Math.cos(k*16+p.r));cx.fillStyle=p.c;cx.fillRect(-p.s*.5,-p.s*.8,p.s,p.s*1.6);cx.strokeStyle=INK;cx.lineWidth=1.2;cx.strokeRect(-p.s*.5,-p.s*.8,p.s,p.s*1.6)},
 coin(cx,p,k){cx.globalAlpha=k>.85?(1-k)*6.6:1;cx.scale(Math.max(.12,Math.abs(Math.cos(k*11+p.r))),1);cx.fillStyle='#ffc23d';cx.strokeStyle=INK;cx.lineWidth=2;cx.beginPath();cx.arc(0,0,p.s,0,TAU);cx.fill();cx.stroke();cx.strokeStyle='#fff3b0';cx.beginPath();cx.arc(0,0,p.s*.55,2.6,4.6);cx.stroke()},
 snow(cx,p,k){cx.globalAlpha=1-k;cx.strokeStyle=p.c;cx.lineWidth=Math.max(1,p.s*.25);cx.lineCap='round';cx.beginPath();for(let i=0;i<3;i++){const a=i*Math.PI/3;cx.moveTo(-Math.cos(a)*p.s,-Math.sin(a)*p.s);cx.lineTo(Math.cos(a)*p.s,Math.sin(a)*p.s)}cx.stroke()},
 shard(cx,p,k){cx.globalAlpha=1-k*k;cx.fillStyle=p.c;cx.strokeStyle=INK;cx.lineWidth=1.8;cx.beginPath();cx.moveTo(0,-p.s*1.5);cx.lineTo(p.s*.6,p.s*.3);cx.lineTo(-p.s*.4,p.s);cx.closePath();cx.fill();cx.stroke()},
 bubble(cx,p,k){cx.globalAlpha=.9*(1-k);cx.strokeStyle=p.c;cx.lineWidth=1.8;cx.beginPath();cx.arc(0,0,p.s*(.5+k*.6),0,TAU);cx.stroke()},
 bolt(cx,p,k){if(Math.random()<.25)return;cx.globalAlpha=1-k;for(const[c,w]of[['#2f7fd0',5],['#eaffff',2]]){cx.strokeStyle=c;cx.lineWidth=w;bolt(cx,0,0,p.dx,p.dy,p.s);cx.stroke()}},
 ring(cx,p,k){cx.globalAlpha=1-k;cx.strokeStyle=p.c;cx.lineWidth=p.w*(1-k)+1;cx.beginPath();cx.arc(0,0,p.s*(.2+.8*(1-Math.pow(1-k,3))),0,TAU);cx.stroke()},
 line(cx,p,k){cx.globalAlpha=1-k;const a=p.s*(.25+k*.75),b=p.s*(.1+k*.9)+p.s*.3*(1-k);cx.strokeStyle=p.c;cx.lineWidth=p.w*(1-k)+.5;cx.lineCap='round';cx.beginPath();cx.moveTo(a,0);cx.lineTo(b+a*.3,0);cx.stroke()},
 // the comic shout: a spiky bubble with a word in it
 shout(cx,p,k){const s=p.s*(k<.18?.3+k/.18*.9:k<.3?1.2-(k-.18)/.12*.2:1);cx.globalAlpha=k>.75?(1-k)*4:1;cx.scale(s/60,s/60);cx.lineJoin='round';star(cx,74,11,.66);cx.fillStyle=INK;cx.strokeStyle=INK;cx.lineWidth=12;cx.stroke();cx.fillStyle=p.c;cx.fill();star(cx,56,11,.7);cx.fillStyle='#fff6c8';cx.fill();
  if(p.txt){cx.rotate(-p.rot*2);cx.font='700 38px "Reem Kufi",Tajawal,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.lineWidth=9;cx.strokeText(p.txt,0,0);cx.fillStyle='#e8452f';cx.fillText(p.txt,0,0);cx.textBaseline='alphabetic'}},
 lamp(cx,p,k){cx.globalAlpha=k<.1?k*10:k>.8?(1-k)*5:1;const s=p.s;cx.fillStyle='rgba(255,190,80,.28)';cx.beginPath();cx.arc(0,0,s*2.1,0,TAU);cx.fill();cx.fillStyle=p.c;cx.strokeStyle=INK;cx.lineWidth=2;cx.beginPath();cx.moveTo(-s*.5,-s*.7);cx.lineTo(s*.5,-s*.7);cx.lineTo(s*.8,0);cx.lineTo(s*.5,s*.8);cx.lineTo(-s*.5,s*.8);cx.lineTo(-s*.8,0);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='#fff3b0';cx.beginPath();cx.ellipse(0,s*.1,s*.28,s*.42,0,0,TAU);cx.fill();cx.strokeStyle=INK;cx.beginPath();cx.arc(0,-s*.95,s*.25,0,TAU);cx.stroke()}};
const PAPER=['#e8452f','#ffc23d','#7fd35a','#45bfe9','#fff1d6','#ff8fb0'],ROSE=['#ff8fb0','#e84a6a','#ffd0dc','#c22d4a'];

// A set of particles. The game has one, the shop window has another.
class FX{
 constructor(){this.p=[];this.acc={}}
 add(k,x,y,o){if(this.p.length<420)this.p.push(Object.assign({k,x,y,vx:0,vy:0,g:0,d:0,life:.8,t:0,s:6,c:'#fff1d6',rot:0,vr:0,r:Math.random()*6,w:4},o))}
 draw(cx,dt){const P=this.p;for(const p of P){p.t+=dt;if(p.t<0)continue;p.vy+=p.g*dt;const dr=Math.exp(-p.d*dt);p.vx*=dr;p.vy*=dr;p.x+=p.vx*dt+(p.wob?Math.sin(p.t*3+p.r)*p.wob*dt:0);p.y+=p.vy*dt;p.rot+=p.vr*dt;const k=p.t/p.life;if(k>=1)continue;cx.save();cx.translate(p.x,p.y);if(p.rot)cx.rotate(p.rot);DRAW[p.k](cx,p,k);cx.restore()}this.p=P.filter(p=>p.t<p.life)}
 // a steady stream: calls fn about n times a second
 every(key,n,dt,fn){let a=(this.acc[key]||0)+n*dt;while(a>=1){a--;fn()}this.acc[key]=a}
 dust(x,y,s=1){for(let i=0;i<8;i++){const a=rnd(-1,1);this.add('puff',x+a*14*s,y-rnd(0,6)*s,{vx:a*rnd(50,120)*s,vy:-rnd(8,46)*s,d:3.5,life:rnd(.35,.6),s:rnd(5,11)*s,c:'#fff1d6'})}}
 burst(x,y,s=1){this.add('ring',x,y,{s:70*s,w:9*s,life:.35,c:'#fff6c8'});for(let i=0;i<12;i++)this.add('line',x,y,{rot:i/12*TAU+rnd(-.1,.1),s:rnd(50,86)*s,w:6*s,life:.3,c:'#fff6c8'})}
 hit(id,x,y,s=1,head){const many=(n,f)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(90,330)*s;f(Math.cos(a)*v,Math.sin(a)*v,i)}};
  this.burst(x,y,s*(head?1.25:.9));
  if(id==='pow'){const sd=Math.random()<.5?-1:1;this.add('shout',x+sd*58*s,y-52*s,{s:(head?44:35)*s,life:.55,rot:sd*rnd(.08,.22),c:head?'#ff7a2a':'#ffc23d',txt:head?'راس!':pick(['طاخ!','بوم!','تك!'])})}
  else if(id==='sand')many(16,(a,b)=>this.add('puff',x,y,{vx:a*.6,vy:b*.5-40,d:3,g:120,life:rnd(.4,.8),s:rnd(6,14)*s,c:pick(['#f8c47c','#e39c52','#fff1d6'])}));
  else if(id==='star')many(13,(a,b)=>this.add('star',x,y,{vx:a,vy:b-60,g:420,d:1,life:rnd(.5,.9),s:rnd(6,13)*s,vr:rnd(-8,8),c:pick(['#ffc23d','#fff1d6','#ffe08a'])}));
  else if(id==='rose')many(20,(a,b)=>this.add('petal',x,y,{vx:a*.8,vy:b*.8-60,g:160,d:2,life:rnd(.7,1.2),s:rnd(6,11)*s,rot:rnd(0,6),vr:rnd(-5,5),c:pick(ROSE)}));
  else if(id==='coin')many(15,(a,b)=>this.add('coin',x,y,{vx:a*.8,vy:b*.7-190,g:760,life:rnd(.7,1.1),s:rnd(6,10)*s}));
  else if(id==='fire'){many(24,(a,b)=>this.add('flame',x,y,{vx:a*.7,vy:b*.7-50,g:-160,d:2.4,life:rnd(.4,.85),s:rnd(9,20)*s}));many(7,(a,b)=>this.add('smoke',x,y,{vx:a*.3,vy:b*.3-70,d:2,life:1,s:rnd(10,18)*s,c:'#5a2a1a',t:-.12}))}
  else if(id==='ice'){many(13,(a,b)=>this.add('shard',x,y,{vx:a,vy:b-70,g:640,d:.8,life:rnd(.5,.85),s:rnd(6,12)*s,rot:rnd(0,6),vr:rnd(-9,9),c:pick(['#a8e8ff','#e6f9ff','#7fcdf0'])}));many(9,(a,b)=>this.add('snow',x,y,{vx:a*.5,vy:b*.5,d:2,life:.9,s:rnd(4,8)*s,vr:2,c:'#ffffff'}))}}
 // what an arrow leaves behind it, between its old and new place
 trail(id,x0,y0,x1,y1,s=1){const it=get('ar',id),n=it.fx==='air'?1:3;for(let i=0;i<n;i++){const q=Math.random(),x=x0+(x1-x0)*q,y=y0+(y1-y0)*q,j=()=>rnd(-26,26)*s;
   if(it.fx==='air')this.add('smoke',x,y,{life:.25,s:3*s,c:'#fff1d6'});
   else if(it.fx==='spark')this.add('spark',x,y,{vx:j(),vy:j(),life:rnd(.25,.6),s:rnd(5,12)*s,c:pick(['#fff3b0','#ffc23d'])});
   else if(it.fx==='petal')this.add('petal',x,y,{vx:j(),vy:j()+20,g:60,life:rnd(.5,.9),s:rnd(4,8)*s,rot:rnd(0,6),vr:4,c:pick(ROSE)});
   else if(it.fx==='leaf')this.add('petal',x,y,{vx:j(),vy:j()+20,g:60,life:rnd(.5,.9),s:rnd(4,8)*s,rot:rnd(0,6),vr:4,c:pick(['#5fe0a0','#2fae7a','#b8f5d6'])});
   else if(it.fx==='flame')this.add('flame',x,y,{vx:j()*.5,vy:j()*.5-30,life:rnd(.25,.5),s:rnd(6,13)*s});
   else if(it.fx==='star')this.add('star',x,y,{vx:j(),vy:j(),g:80,life:rnd(.35,.7),s:rnd(4,8)*s,vr:5,c:pick(['#ffe08a','#fff1d6'])});
   else if(it.fx==='snow')this.add('snow',x,y,{vx:j(),vy:j()+14,life:rnd(.4,.8),s:rnd(3,7)*s,vr:2,c:'#e6f9ff'});
   else if(it.fx==='smoke'){this.add('smoke',x,y,{vx:j()*.5,vy:j()*.5,life:rnd(.35,.7),s:rnd(6,12)*s,c:pick(['#4a2fa0','#7a5ae0'])});if(i===0)this.add('spark',x,y,{life:.4,s:7*s,c:'#d8ccff'})}
   else if(it.fx==='bolt'){if(i===0)this.add('bolt',x0,y0,{dx:x1-x0,dy:y1-y0,life:.2,s:26*s});this.add('spark',x,y,{vx:j()*3,vy:j()*3,life:.3,s:rnd(5,10)*s,c:'#b8f1ff'})}}}
 aura(id,x,y,h,dt){const a=AURA[id];if(!a)return;const rx=()=>x+rnd(-.2,.2)*h,ry=()=>y-rnd(.05,.95)*h;
  this.every('aura'+id,a==='spark'?7:a==='ember'?13:9,dt,()=>{
   if(a==='spark')this.add('spark',rx(),ry(),{life:.8,s:rnd(.025,.05)*h,c:'#fffbe0'});
   else if(a==='ember')this.add('flame',rx(),y-rnd(0,.5)*h,{vy:-rnd(.2,.5)*h,wob:30,life:rnd(.6,1.1),s:rnd(.012,.03)*h});
   else if(a==='snow')this.add('snow',rx(),y-rnd(.5,1.05)*h,{vy:rnd(.1,.25)*h,wob:24,life:1.4,s:rnd(.012,.025)*h,vr:1.5,c:'#ffffff'});
   else this.add('bubble',rx(),y-rnd(0,.6)*h,{vy:-rnd(.15,.35)*h,wob:20,life:1.2,s:rnd(.012,.03)*h,c:'#d8fff8'})})}
 // victory, for as long as it is called
 win(id,W,H,dt,s=1){const e=(n,f)=>this.every('win'+id,n,dt,f);
  if(id==='conf')e(34,()=>this.add('paper',rnd(0,W),-10,{vx:rnd(-30,30),vy:rnd(90,190)*s,wob:40,life:rnd(2.4,4)*Math.max(.6,H/800),s:rnd(5,9)*s,rot:rnd(0,6),vr:rnd(-4,4),c:pick(PAPER)}));
  else if(id==='rose')e(24,()=>this.add('petal',rnd(0,W),-10,{vy:rnd(70,140)*s,wob:60,life:rnd(2.6,4.4)*Math.max(.6,H/800),s:rnd(6,11)*s,rot:rnd(0,6),vr:rnd(-3,3),c:pick(ROSE)}));
  else if(id==='coin')e(22,()=>this.add('coin',rnd(0,W),-14,{vy:rnd(120,240)*s,g:170,life:2.4,s:rnd(7,12)*s}));
  else if(id==='star')e(15,()=>this.add('star',rnd(0,W),rnd(0,H*.75),{vy:-rnd(10,40),life:rnd(.6,1.3),s:rnd(7,17)*s,rot:rnd(0,1),vr:rnd(-3,3),c:pick(['#ffc23d','#fff1d6','#ffe08a','#ff8fb0'])}));
  else if(id==='lamp')e(3.2,()=>this.add('lamp',rnd(0,W),H*.9,{vy:-rnd(60,120)*s,wob:24,life:rnd(4,6),s:rnd(10,19)*s,c:pick(['#ff8a3a','#ffc23d','#e8452f'])}));
  else if(id==='fw')e(2.6,()=>{const x=rnd(.12,.88)*W,y=rnd(.1,.48)*H,c=pick(['#ffc23d','#ff6a7a','#7fe0ff','#9af07a','#fff1d6','#c9a0ff']);this.add('ring',x,y,{s:60*s,w:6,life:.35,c:'#ffffff'});for(let i=0;i<30;i++){const a=i/30*TAU,v=rnd(120,210)*s*(i%2?1:.6);this.add(i%3?'dot':'spark',x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:90,d:1.5,life:rnd(.8,1.3),s:(i%3?rnd(2.5,4.5):10)*s,c:i%5?c:'#ffffff'})}})}
}

/* ---------- bow ---------- */
// The bow as you hold it: lying across, belly to the rival, string toward you. Origin at the grip, s = size.
const HALF=[];for(let i=0;i<=22;i++){const u=i/22,a=u*1.28,x=Math.sin(a)*.6,y=(1-Math.cos(a))*.36-(u>.74?Math.pow((u-.74)/.26,1.7)*.13:0);HALF.push([x+(u>.8?(u-.8)*.22:0),y,.042*(1-u*.66)])}
function limb(cx,s,e,sg){cx.beginPath();const n=HALF.length;const N=i=>{const a=HALF[Math.max(0,i-1)],b=HALF[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[-dy/l,dx/l]};
 for(let i=0;i<n;i++){const p=HALF[i],q=N(i),w=p[2]+e;cx.lineTo(sg*(p[0]+q[0]*w)*s,(p[1]+q[1]*w)*s)}for(let i=n-1;i>=0;i--){const p=HALF[i],q=N(i),w=p[2]+e;cx.lineTo(sg*(p[0]-q[0]*w)*s,(p[1]-q[1]*w)*s)}cx.closePath()}
const along=(u,s,sg)=>{const p=HALF[Math.round(u*22)];return[sg*p[0]*s,p[1]*s,p[2]*s]};
// o: {draw 0..1 how far the string is back, arrow: trail id or null, t seconds, hand: show the hands, flex}
function drawBow(cx,id,x,y,s,o){const b=get('bow',id),[c0,c1,c2]=b.k,t=o.t||0;cx.save();cx.translate(x,y);cx.lineJoin='round';cx.lineCap='round';
 const tip=along(1,s,1),pull=(.1+.2*o.draw)*s+tip[1],nock=[0,o.draw>0||!o.snap?pull:tip[1]+Math.sin(t*90)*o.snap*s*.04];
 if(o.hand){// forearm holding the bow, then the string hand
  cx.fillStyle='#d9cdb4';cx.strokeStyle=INK;cx.lineWidth=s*.016;cx.beginPath();cx.moveTo(-s*.3,s*.95);cx.lineTo(-s*.075,s*.16);cx.lineTo(s*.055,s*.16);cx.lineTo(-s*.06,s*.95);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#6b3a1c';cx.beginPath();cx.moveTo(-s*.165,s*.46);cx.lineTo(-s*.07,s*.12);cx.lineTo(s*.06,s*.12);cx.lineTo(s*.02,s*.46);cx.closePath();cx.fill();cx.stroke();
  cx.strokeStyle='#d9b25a';cx.lineWidth=s*.013;for(const k of[.2,.28,.36]){cx.beginPath();cx.moveTo(-s*(.07+(k-.12)*.28),s*k);cx.lineTo(s*(.06-(k-.12)*.12),s*k);cx.stroke()}}
 for(const[c,w]of[[INK,.02],['#fff3dc',.008]]){cx.strokeStyle=c;cx.lineWidth=s*w;cx.beginPath();cx.moveTo(-tip[0],tip[1]);cx.lineTo(nock[0],nock[1]);cx.lineTo(tip[0],tip[1]);cx.stroke()}
 for(const sg of[-1,1]){limb(cx,s,.018,sg);cx.fillStyle=INK;cx.fill();limb(cx,s,0,sg);const g=cx.createLinearGradient(0,0,sg*.62*s,0);g.addColorStop(0,c1);g.addColorStop(.6,c1);g.addColorStop(1,c0);cx.fillStyle=g;cx.fill();
  cx.save();limb(cx,s,0,sg);cx.clip();
  // light along the top edge, shade along the bottom
  cx.strokeStyle=c2;cx.lineWidth=s*.02;cx.beginPath();for(let i=0;i<HALF.length;i++){const p=HALF[i];cx.lineTo(sg*p[0]*s,(p[1]-p[2]*.55)*s)}cx.stroke();
  cx.strokeStyle=c0;cx.lineWidth=s*.022;cx.beginPath();for(let i=0;i<HALF.length;i++){const p=HALF[i];cx.lineTo(sg*p[0]*s,(p[1]+p[2]*.8)*s)}cx.stroke();
  if(b.ribs){cx.strokeStyle=c0;cx.lineWidth=s*.01;for(let u=.16;u<.92;u+=.085){const p=along(u,s,sg);cx.beginPath();cx.moveTo(p[0]-sg*p[2]*.3,p[1]-p[2]*1.3);cx.lineTo(p[0]+sg*p[2]*.3,p[1]+p[2]*1.3);cx.stroke()}}
  if(b.sadu){for(let u=.14,i=0;u<.9;u+=.06,i++){const p=along(u,s,sg),w=p[2]*.95;cx.fillStyle=['#fff1d6','#1d120a','#fff1d6','#e0a92a'][i%4];cx.beginPath();cx.moveTo(p[0],p[1]-w);cx.lineTo(p[0]+w*.8,p[1]);cx.lineTo(p[0],p[1]+w);cx.lineTo(p[0]-w*.8,p[1]);cx.fill()}}
  if(b.stars){for(let u=.13,i=0;u<.95;u+=.1,i++){const p=along(u,s,sg);cx.save();cx.translate(p[0],p[1]);cx.globalAlpha=.55+.45*Math.sin(t*4+i*1.7+sg);star(cx,p[2]*.8,i%2?4:5,i%2?.25:.45);cx.fillStyle='#fff3b0';cx.fill();cx.restore()}}
  // a glint that runs along the rare ones
  if(b.r>0){const gx=((t*.42)%1.7-.35)*.8*s;cx.globalAlpha=.6;cx.fillStyle='#ffffff';cx.beginPath();cx.moveTo(sg*gx,-s*.2);cx.lineTo(sg*(gx+.05*s),-s*.2);cx.lineTo(sg*(gx+.02*s),s*.4);cx.lineTo(sg*(gx-.03*s),s*.4);cx.fill()}
  cx.restore();
  if(b.band)for(const u of[.22,.6,.9]){const p=along(u,s,sg),q=along(Math.min(1,u+.05),s,sg),a=Math.atan2(q[1]-p[1],q[0]-p[0]);cx.save();cx.translate(p[0],p[1]);cx.rotate(a);cx.fillStyle=b.band;cx.strokeStyle=INK;cx.lineWidth=s*.011;cx.beginPath();cx.rect(-s*.016,-p[2]*1.35,s*.032,p[2]*2.7);cx.fill();cx.stroke();cx.restore()}}
 if(b.fx==='bolt'&&Math.random()<.75)for(const sg of[-1,1]){const a=along(rnd(.1,.4),s,sg),c=along(rnd(.6,1),s,sg);for(const[cl,w]of[['#2f7fd0',.02],['#eaffff',.008]]){cx.strokeStyle=cl;cx.lineWidth=s*w;bolt(cx,a[0],a[1]-s*.03,c[0],c[1]-s*.03,s*.13);cx.stroke()}}
 if(o.arrow){const it=get('ar',o.arrow),y0=nock[1]+s*.02,y1=-s*.34+o.draw*s*.14;for(const[c,w]of[[INK,.036],[it.col,.018]]){cx.strokeStyle=c;cx.lineWidth=s*w;cx.beginPath();cx.moveTo(0,y0);cx.lineTo(0,y1);cx.stroke()}
  cx.fillStyle='#c9ced6';cx.strokeStyle=INK;cx.lineWidth=s*.013;cx.beginPath();cx.moveTo(0,y1-s*.1);cx.lineTo(s*.034,y1+s*.015);cx.lineTo(0,y1-s*.01);cx.lineTo(-s*.034,y1+s*.015);cx.closePath();cx.fill();cx.stroke();
  cx.fillStyle='#d8433a';for(const sg of[-1,1]){cx.beginPath();cx.moveTo(0,y0-s*.12);cx.lineTo(sg*s*.034,y0-s*.07);cx.lineTo(sg*s*.034,y0+s*.01);cx.lineTo(0,y0-s*.03);cx.closePath();cx.fill();cx.stroke()}}
 // grip
 cx.fillStyle='#4a2412';cx.strokeStyle=INK;cx.lineWidth=s*.016;cx.beginPath();cx.roundRect(-s*.075,-s*.058,s*.15,s*.116,s*.03);cx.fill();cx.stroke();
 if(o.hand){cx.fillStyle='#d79a68';for(let i=0;i<4;i++){cx.beginPath();cx.roundRect(-s*.084+i*s*.042,-s*.078,s*.042,s*.13,s*.02);cx.fill();cx.stroke()}cx.beginPath();cx.roundRect(-s*.1,s*.03,s*.13,s*.05,s*.025);cx.fill();cx.stroke();
  if(o.arrow){const q=nock[1];for(let i=0;i<3;i++){cx.beginPath();cx.roundRect(-s*.066+i*s*.044,q-s*.02,s*.044,s*.1,s*.02);cx.fill();cx.stroke()}cx.beginPath();cx.roundRect(-s*.09,q+s*.06,s*.2,s*.16,s*.05);cx.fill();cx.stroke()}}
 else if(b.gem){cx.fillStyle=b.gem;cx.beginPath();cx.moveTo(0,-s*.05);cx.lineTo(s*.04,0);cx.lineTo(0,s*.05);cx.lineTo(-s*.04,0);cx.closePath();cx.fill();cx.stroke();cx.fillStyle='rgba(255,255,255,.7)';cx.beginPath();cx.moveTo(0,-s*.035);cx.lineTo(-s*.024,0);cx.lineTo(-s*.004,-s*.004);cx.fill()}
 if(b.gem)for(const sg of[-1,1]){const p=along(1,s,sg);cx.fillStyle=b.gem;cx.beginPath();cx.arc(p[0],p[1],s*.022,0,TAU);cx.fill();cx.stroke()}
 cx.restore()}
// an arrow in flight: the point at x,y, pointing along a, length l
function drawArrow(cx,id,x,y,a,l){const it=get('ar',id);cx.save();cx.translate(x,y);cx.rotate(a);cx.lineCap='round';cx.lineJoin='round';const w=l*.07;
 for(const[c,k]of[[INK,w*1.9],[it.col,w]]){cx.strokeStyle=c;cx.lineWidth=k;cx.beginPath();cx.moveTo(-l,0);cx.lineTo(-l*.12,0);cx.stroke()}
 cx.strokeStyle=INK;cx.lineWidth=Math.max(1.5,w*.55);cx.fillStyle='#d8433a';for(const s of[-1,1]){cx.beginPath();cx.moveTo(-l*.78,0);cx.lineTo(-l*.9,s*l*.11);cx.lineTo(-l*1.08,s*l*.11);cx.lineTo(-l*.98,0);cx.closePath();cx.fill();cx.stroke()}
 cx.fillStyle='#dfe4ea';cx.beginPath();cx.moveTo(0,0);cx.lineTo(-l*.2,-l*.08);cx.lineTo(-l*.15,0);cx.lineTo(-l*.2,l*.08);cx.closePath();cx.fill();cx.stroke();cx.restore()}

/* ---------- places ---------- */
// sky: top to horizon. d: the dune lines, far to near. g: the ground. palms / moon / stars / gust: what else is there
const MAP={
 sunset:{sky:['#c2401a','#e87424','#ffae4a','#ffdc8f'],dot:'#7d210c',ray:'rgba(255,238,170,.2)',sun:['#ffe08a','#fff3c4'],b:['#b4501f','#8a3814'],d:[['#d9732c','#ea9548'],['#e48f3f','#f4b565'],['#eda551','#fbcd86']],g:['#f8c47c','#e39c52','#b3622a'],sand:'#fff1d6',cl:['#fff1d6','#f6cf96'],v:'60,20,6',palms:2},
 dawn:{sky:['#6a4a9c','#d0648c','#ff9d8a','#ffe0b0'],dot:'#3a2468',ray:'rgba(255,240,220,.22)',sun:['#ffd0b8','#fff0e0'],b:['#a8527a','#7c3a62'],d:[['#c86a88','#e08ca0'],['#dd8a8e','#f4acA4'],['#eeaa94','#ffcdb0']],g:['#ffd0a8','#e8a088','#a85a6a'],sand:'#fff0e6',cl:['#fff0ea','#ffc4c0'],v:'50,16,50',palms:2},
 night:{sky:['#0c1238','#1d2a66','#3a4c94','#7484c0'],dot:'#050822',ray:'rgba(190,210,255,.09)',sun:['#dfe6ff','#ffffff'],b:['#2c3670','#1e2654'],d:[['#333f7e','#4a589c'],['#42508e','#5e6eb0'],['#5464a2','#7888c4']],g:['#8492c8','#5a68a4','#2a3468'],sand:'#cfd8ff',cl:['#5a6aa8','#44528c'],v:'4,6,30',stars:1,moon:1,palms:2,dark:1},
 oasis:{sky:['#1494b4','#42bcc4','#a0e2c4','#fff2b8'],dot:'#0a5a7c',ray:'rgba(255,255,230,.24)',sun:['#fff2a8','#fffbe0'],b:['#d08a4a','#a86432'],d:[['#58a860','#7cc478'],['#88bc5c','#aad67c'],['#d4c46a','#ecdf92']],g:['#f4dc9a','#dcb868','#a07a3a'],sand:'#fffbe6',cl:['#ffffff','#cdeef0'],v:'6,50,56',palms:5,lake:1},
 storm:{sky:['#4a0a14','#8e1a1c','#cc3c22','#f08038'],dot:'#26040c',ray:'rgba(255,170,90,.14)',sun:['#ff9a4a','#ffc880'],b:['#6e1c18','#4c1014'],d:[['#8c2a1c','#a8402a'],['#a43c22','#c45634'],['#bc5230','#de7644']],g:['#d4703e','#a8482a','#5c1c16'],sand:'#ffcf9a',cl:['#7a2420','#5a1618'],v:'40,4,8',palms:1,gust:1,dark:1}};
function bakeSky(cx,id,W,H,G){const M=MAP[id]||MAP.sunset,g=cx.createLinearGradient(0,0,0,G);M.sky.forEach((c,i)=>g.addColorStop([0,.36,.78,1][i],c));cx.fillStyle=g;cx.fillRect(0,0,W,H);
 cx.fillStyle=M.dot;const st=Math.max(5,Math.min(12,W/30)),span=H*.46;for(let y=0,r=0;y<span;y+=st*.866,r++)for(let x=(r%2)*st/2;x<W+st;x+=st){const k=1-y/span;cx.globalAlpha=.3*k;cx.beginPath();cx.arc(x,y,st*.36*k,0,TAU);cx.fill()}cx.globalAlpha=1}
const FR=[-2.75,-2.15,-1.6,-1.05,-.5,0];
// a palm: curved trunk, fronds that move with the wind
function palm(cx,x,y,h,t,dark,flip){cx.save();cx.translate(x,y);if(flip)cx.scale(-1,1);const sw=Math.sin(t*.9+x*.01)*.03,tx=h*(.2+sw),ty=-h*.8;cx.lineCap='round';cx.lineJoin='round';
 const tr=dark?'#3a2438':'#8a4a22',lf=dark?'#1f4a50':'#3f9a4a',l2=dark?'#2d6466':'#6cc45a';
 for(const[c,w]of[[INK,h*.085],[tr,h*.05]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(0,0);cx.quadraticCurveTo(h*.02,-h*.45,tx,ty);cx.stroke()}
 cx.strokeStyle='rgba(43,24,16,.6)';cx.lineWidth=h*.012;for(let i=1;i<7;i++){const k=i/7.4,px=2*(1-k)*k*h*.02+k*k*tx,py=-2*(1-k)*k*h*.45+k*k*ty;cx.beginPath();cx.moveTo(px-h*.024,py-h*.01);cx.lineTo(px+h*.024,py+h*.008);cx.stroke()}
 cx.translate(tx,ty);FR.forEach((a0,i)=>{const a=a0+.12+Math.sin(t*1.5+i*1.3+x)*.07,L=h*(.4+(i%2)*.06),ex=Math.cos(a)*L,ey=Math.sin(a)*L*.62+L*.3,mx=Math.cos(a)*L*.55,my=Math.sin(a)*L*.62-L*.16,nx=-ey/L,ny=ex/L,w=h*.05;
  cx.fillStyle=i%2?l2:lf;cx.strokeStyle=INK;cx.lineWidth=h*.014;cx.beginPath();cx.moveTo(0,0);cx.quadraticCurveTo(mx+nx*-w,my-w,ex,ey);cx.quadraticCurveTo(mx+nx*w,my+w*1.3,0,0);cx.fill();cx.stroke()});
 cx.fillStyle=dark?'#6a3a4a':'#c9702a';for(const p of[[-.03,.04],[.03,.05],[0,.075]]){cx.beginPath();cx.arc(p[0]*h,p[1]*h,h*.026,0,TAU);cx.fill();cx.stroke()}cx.restore()}
// a camel walking along the horizon
function camel(cx,x,y,s,t,col){cx.save();cx.translate(x,y+Math.sin(t*5)*s*.02);cx.fillStyle=col;cx.strokeStyle=INK;cx.lineWidth=Math.max(1.2,s*.05);cx.lineJoin='round';cx.lineCap='round';
 for(let i=0;i<4;i++){const px=[-.34,-.24,.22,.32][i]*s,a=Math.sin(t*5+[0,3.1,1.6,4.7][i])*.16*s;for(const[c,w]of[[INK,s*.13],[col,s*.07]]){cx.strokeStyle=c;cx.lineWidth=w;cx.beginPath();cx.moveTo(px,-s*.45);cx.lineTo(px+a,0);cx.stroke()}}
 cx.strokeStyle=INK;cx.lineWidth=Math.max(1.2,s*.05);cx.beginPath();cx.moveTo(-s*.45,-s*.5);cx.quadraticCurveTo(-s*.4,-s*.78,-s*.15,-s*.78);cx.quadraticCurveTo(0,-s*1.12,s*.14,-s*.78);cx.quadraticCurveTo(s*.36,-s*.74,s*.46,-s*.56);cx.quadraticCurveTo(s*.6,-s*.6,s*.64,-s*1.02);cx.quadraticCurveTo(s*.68,-s*1.16,s*.92,-s*1.06);cx.lineTo(s*.9,-s*.95);cx.lineTo(s*.76,-s*.94);cx.quadraticCurveTo(s*.74,-s*.42,s*.4,-s*.36);cx.quadraticCurveTo(0,-s*.28,-s*.4,-s*.38);cx.closePath();cx.fill();cx.stroke();
 cx.fillStyle='#c22d3a';cx.beginPath();cx.moveTo(-s*.16,-s*.8);cx.quadraticCurveTo(0,-s*1.14,s*.15,-s*.8);cx.lineTo(s*.12,-s*.52);cx.lineTo(-s*.13,-s*.52);cx.closePath();cx.fill();cx.stroke();cx.restore()}
// a small picture of a place, for the shop
function miniMap(cx,id,W,H,t){const M=MAP[id],G=H*.7;bakeSky(cx,id,W,H,G);
 if(M.stars){cx.fillStyle='#fff';for(let i=0;i<26;i++){const q=Math.sin(i*127.1+3)*43758.5,r=Math.sin(i*311.7+9)*24634.6,x=(q-Math.floor(q))*W,y=(r-Math.floor(r))*G*.7;cx.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.5+i));cx.fillRect(x,y,1.6,1.6)}cx.globalAlpha=1}
 const r=H*.2;cx.save();cx.translate(W/2,G-r*.5);cx.rotate(t*.05);cx.fillStyle=M.ray;for(let i=0;i<12;i++){const a=i/12*TAU;cx.beginPath();cx.moveTo(0,0);cx.lineTo(Math.cos(a)*W,Math.sin(a)*W);cx.lineTo(Math.cos(a+.22)*W,Math.sin(a+.22)*W);cx.fill()}cx.restore();
 cx.fillStyle=M.sun[0];cx.strokeStyle=INK;cx.lineWidth=2;cx.beginPath();cx.arc(W/2,G-r*.5,r,0,TAU);cx.fill();cx.stroke();cx.fillStyle=M.sun[1];cx.beginPath();cx.arc(W/2-r*.07,G-r*.57,r*.78,0,TAU);cx.fill();
 M.d.forEach((d,i)=>{cx.fillStyle=d[0];cx.beginPath();cx.moveTo(0,H);for(let x=0;x<=W+6;x+=6)cx.lineTo(x,G-H*(.06-.05*i)+Math.sin(x*.03*(1-.2*i)+i*2+1)*H*.03);cx.lineTo(W,H);cx.fill();cx.stroke()});
 if(M.lake){cx.fillStyle='#3cc0d8';cx.beginPath();cx.ellipse(W*.5,G+H*.15,W*.22,H*.05,0,0,TAU);cx.fill();cx.stroke()}
 palm(cx,W*.16,G+H*.1,H*.42,t,M.dark);palm(cx,W*.86,G+H*.06,H*.34,t+1,M.dark,1)}

return{CAT,get,LAND,land,money,BODY,body,THEME,AURA,pic,sil,face,puppet,FX,star,drawBow,drawArrow,MAP,bakeSky,palm,camel,miniMap,INK,rnd,pick,clamp}})();
