// The 3D rival: a rigged model drawn to its own small WebGL canvas, which the game
// then stamps onto the 2D scene where the flat character used to be.
import * as THREE from 'three';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';

const VW=4.4,VH=2.7,FLOOR=.35;          // world units the canvas covers; FLOOR is the space under the feet
const TALL=1.9;                          // model height in world units
const INK=0x1c0b22;
// moments inside the "shoot" clip (seconds)
const T={reach:.35,grab:1.25,nock:1.55,low:1.9,draw:2.5,full:3.5,loose:3.72};
const R={ready:false,canvas:null,VW,VH,FLOOR,TALL,T};window.R3D=R;

const cv=document.createElement('canvas');R.canvas=cv;
const U={uOn:{value:0},uT:{value:0},uC:{value:Array.from({length:5},()=>new THREE.Color())}};
let renderer,scene,cam,root,mixer,act={},bones={},bow,string,arrow,outline,size=0;
const v=new THREE.Vector3(),v2=new THREE.Vector3(),q=new THREE.Quaternion(),m4=new THREE.Matrix4();

function init(gltf){
 renderer=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true});renderer.setClearColor(0,0);
 scene=new THREE.Scene();
 cam=new THREE.OrthographicCamera(-VW/2,VW/2,VH-FLOOR,-FLOOR,.1,30);cam.position.set(0,1.05,8);cam.lookAt(0,1.05,0);
 // re-aim the frustum after lookAt so the feet stay on the same canvas line
 cam.top=VH-FLOOR-1.05;cam.bottom=-FLOOR-1.05;cam.updateProjectionMatrix();
 root=gltf.scene;scene.add(root);
 root.traverse(o=>{
  if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o;
  if(o.isSkinnedMesh){o.frustumCulled=false;const map=o.material.map;
   o.material=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide});
   // skins: repaint him by brightness (dark → light) in fire, ice or gold, with a shine that sweeps up
   o.material.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uOn,uT;uniform vec3 uC[5];').replace('#include <map_fragment>',`#include <map_fragment>
    if(uOn>.5){float l=pow(dot(diffuseColor.rgb,vec3(.3,.59,.11)),.4545);
     vec3 c=mix(uC[0],uC[1],smoothstep(0.,.2,l));c=mix(c,uC[2],smoothstep(.18,.42,l));c=mix(c,uC[3],smoothstep(.4,.66,l));c=mix(c,uC[4],smoothstep(.64,.95,l));
     float b=fract((gl_FragCoord.y+gl_FragCoord.x*.5)*.0016-uT*.35);c+=uC[4]*.55*smoothstep(.06,0.,abs(b-.5));diffuseColor.rgb=c;}`)};
   // comic ink line: the same mesh again, pushed out along its normals and drawn inside-out
   const om=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
   om.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normalize(normal)*0.011;')};
   outline=new THREE.SkinnedMesh(o.geometry,om);outline.frustumCulled=false;outline.bind(o.skeleton,o.bindMatrix);o.parent.add(outline)}});
 mixer=new THREE.AnimationMixer(root);
 for(const c of gltf.animations){const a=mixer.clipAction(c);a.play();a.setEffectiveWeight(0);a.timeScale=0;act[c.name]=a;a.dur=c.duration}
 act.idle.setEffectiveWeight(1);
 makeBow();
 R.ready=true;
}

// a recurve bow, a string that follows the drawing hand, and the arrow on it
function makeBow(){
 const wood=new THREE.MeshBasicMaterial({color:0x6b3a1c}),ink=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
 const pts=[];for(let i=0;i<=24;i++){const k=i/24*2-1,a=Math.abs(k);pts.push(new THREE.Vector3(0,k*.62,-.2*a*a+.07*Math.max(0,a-.8)*5*.2))}
 const curve=new THREE.CatmullRomCurve3(pts);
 bow=new THREE.Group();
 bow.add(new THREE.Mesh(new THREE.TubeGeometry(curve,40,.02,8),wood));
 bow.add(new THREE.Mesh(new THREE.TubeGeometry(curve,40,.032,8),ink));
 const grip=new THREE.Mesh(new THREE.CylinderGeometry(.027,.027,.16,8),new THREE.MeshBasicMaterial({color:0xd9b25a}));bow.add(grip);
 bow.tipA=pts[0].clone();bow.tipB=pts[24].clone();bow.rest=new THREE.Vector3(0,0,bow.tipA.z);
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9),3));
 string=new THREE.Line(sg,new THREE.LineBasicMaterial({color:0xfff3dc}));string.frustumCulled=false;bow.add(string);
 arrow=new THREE.Group();
 const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.86,6),new THREE.MeshBasicMaterial({color:0xf3e2c0}));shaft.position.y=.43;arrow.add(shaft);
 const head=new THREE.Mesh(new THREE.ConeGeometry(.026,.08,6),new THREE.MeshBasicMaterial({color:0x8d939c}));head.position.y=.9;arrow.add(head);
 const fl=new THREE.Mesh(new THREE.CylinderGeometry(.03,.012,.12,4),new THREE.MeshBasicMaterial({color:0xc9302c}));fl.position.y=.07;arrow.add(fl);
 scene.add(arrow);arrow.visible=false;
 // two grips, both measured on the rig: upright at his side while he waits, belly to the target while he shoots
 bow.qIdle=new THREE.Quaternion(.265,.127,-.955,.02).normalize();bow.qShoot=new THREE.Quaternion(-.7088,.3818,.104,.584).normalize();
 bow.quaternion.copy(bow.qIdle);bow.position.set(.002,.09,-.009);
 bones.LeftHand.add(bow);
 R.bow=bow;
}

const THEMES={fire:['#180608','#7a100c','#e0400e','#ff9a1e','#ffe878'],ice:['#0a1634','#265896','#68b2e2','#bee8fa','#ffffff'],gold:['#1e0c04','#84440a','#ce8616','#ffca40','#fff0a8']};
let cur='';
R.setTheme=function(n){if(n===cur)return;cur=n||'';const t=THEMES[n];U.uOn.value=t?1:0;if(t)t.forEach((c,i)=>U.uC.value[i].set(c))};

const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const st={mode:'idle',w:{idle:1,shoot:0,hit:0,fall:0},shootT:T.draw,hitAt:-1e9,fallAt:0,idleT:0,last:0,yaw:0};

// g: {mode:'idle'|'aim'|'down', now, cyc, shotAt, first, flinchT}
R.update=function(g){
 const now=g.now,dt=Math.min(.05,st.last?(now-st.last)/1000:.016);st.last=now;
 if(g.mode==='down'&&st.mode!=='down')st.fallAt=now;
 st.mode=g.mode;
 st.idleT=(st.idleT+dt)%act.idle.dur;
 // where the shoot clip should be right now, so the arrow leaves exactly when the game fires it
 if(g.mode==='aim'){
  if(g.shotAt>now){const span=Math.max(200,g.shotAt-g.cyc),p=Math.min(1,Math.max(0,(now-g.cyc)/span));
   const from=g.first?T.grab:T.low;
   // the last stretch before the shot is always the full draw
   const tgt=from+(T.loose-from)*Math.pow(p,.85);
   st.shootT=g.first||p>.22?tgt:st.shootT+(tgt-st.shootT)*Math.min(1,dt*14)}
  else st.shootT=T.full+Math.sin(now/260)*.03}
 const fl=(now-g.flinchT)/1000,hitW=fl>=0&&fl<.55?Math.sin(fl/.55*Math.PI):0;
 const tw={idle:g.mode==='idle'?1:0,shoot:g.mode==='aim'?1:0,fall:g.mode==='down'?1:0};
 const k=Math.min(1,dt*(g.mode==='down'?16:9));
 for(const n in tw)st.w[n]+=(tw[n]-st.w[n])*k;
 const live=1-st.w.fall;
 act.idle.time=st.idleT;act.idle.setEffectiveWeight(st.w.idle*(1-hitW*.85));
 act.shoot.time=st.shootT;act.shoot.setEffectiveWeight(st.w.shoot*(1-hitW*.85));
 act.hit.time=.12+Math.max(0,fl)*1.2;act.hit.setEffectiveWeight(live*hitW*.85);
 act.fall.time=Math.min(act.fall.dur-.02,Math.max(0,(now-st.fallAt)/1000*1.6));act.fall.setEffectiveWeight(st.w.fall);
 mixer.update(0);
 bow.quaternion.slerpQuaternions(bow.qIdle,bow.qShoot,sm(0,1,st.w.shoot));
 root.rotation.y=st.yaw=R.yawAim*st.w.shoot;
 root.updateMatrixWorld(true);
 // string and arrow follow the drawing hand between nocking and release
 const sT=st.shootT,d=st.w.shoot>.5?sm(T.nock,T.low,sT)*(1-sm(T.loose-.02,T.loose+.03,sT)):0;
 bow.worldToLocal(bones.RightHand.getWorldPosition(v));
 v2.copy(bow.rest).lerp(v,d);
 const p=string.geometry.attributes.position;p.setXYZ(0,bow.tipA.x,bow.tipA.y,bow.tipA.z);p.setXYZ(1,v2.x,v2.y,v2.z);p.setXYZ(2,bow.tipB.x,bow.tipB.y,bow.tipB.z);p.needsUpdate=true;
 arrow.visible=d>.05;
 if(arrow.visible){bow.localToWorld(v.copy(v2));bow.getWorldPosition(v2);arrow.position.copy(v);
  arrow.quaternion.setFromUnitVectors(THREE.Object3D.DEFAULT_UP,v2.sub(v).normalize())}
};

// draw into the game's 2D context: (x,y) is the ground point under the feet, h the rival's height in px
R.draw=function(cx,x,y,h,dpr){
 const ppu=h*.97/TALL,wpx=Math.round(VW*ppu*dpr),hpx=Math.round(VH*ppu*dpr);
 if(wpx!==cv.width||hpx!==cv.height){renderer.setSize(wpx,hpx,false)}
 U.uT.value=performance.now()/1000%1000;renderer.render(scene,cam);
 cx.drawImage(cv,x-VW/2*ppu,y-(VH-FLOOR)*ppu,VW*ppu,VH*ppu);
};
// a bone's place on screen, in rival heights from the feet point (x right, y up)
R.at=function(name,up){bones[name].getWorldPosition(v);return{x:v.x*.97/TALL,y:(v.y+(up||0))*.97/TALL}};
R.dbg={THREE,get scene(){return scene},get bones(){return bones},get act(){return act},get mixer(){return mixer},get root(){return root},st};
R.yawAim=-.95;R.bowPose=function(px,py,pz,rx,ry,rz){bow.position.set(px,py,pz);bow.rotation.set(rx,ry,rz)};

new GLTFLoader().load(new URL('./assets/rival-a.glb',import.meta.url).href,init,undefined,e=>console.warn('rival model failed to load',e));
