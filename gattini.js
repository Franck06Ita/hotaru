// Sei gattini: chi guarda le stelle, chi dorme, chi caccia le lucciole, chi passeggia
import * as T from './three.module.min.js'
import {Forge,loft,limb,V} from './motore.js'
import {canvasTex} from './personaggi.js'
const {sin,cos,PI,abs,max,min}=Math,TAU=PI*2
const wrap=a=>Math.atan2(sin(a),cos(a)),ease=(dt,k)=>1-Math.exp(-dt*k)

// Manti
const COAT={
 calico:{base:'#f6eee6',eye:['#6d4a12','#e8b548'],mask:g=>{blot(g,'#e08a3c',150,130,120,130);blot(g,'#33262e',385,120,115,120)},fur:(c,x,y,z)=>{const n=sin(x*31+1)+sin(y*23+2)+sin(z*27+x*9);c.set(n>.95?0xe08a3c:n<-.95?0x33262e:0xf6eee6)}},
 rosso:{base:'#eb9a4c',eye:['#35591f','#a8d45c'],mask:g=>stripes(g,'#c26a28'),fur:(c,x,y,z)=>c.set(y<.045?0xffe2c0:sin(z*88+abs(x)*26)>.35?0xc26a28:0xeb9a4c)},
 bianco:{base:'#f4f0f6',eye:['#20507e','#83cdf0'],mask:()=>{},fur:c=>c.set(0xf4f0f6)},
 nero:{base:'#2b2734',eye:['#a86c08','#ffd84a'],mask:()=>{},fur:c=>c.set(0x2b2734),dark:true},
 grigio:{base:'#8f95ab',eye:['#7e5a10','#f0cc5a'],mask:g=>{stripes(g,'#666c86');blot(g,'#f4f0f6',256,420,120,150)},fur:(c,x,y,z)=>c.set(z>.055&&y<.21||y<.028?0xf4f0f6:sin(y*92+abs(x)*20)>.45?0x666c86:0x8f95ab)},
 crema:{base:'#f0d3a6',eye:['#2c5a68','#8bdce0'],mask:g=>stripes(g,'#d3a368'),fur:(c,x,y,z)=>c.set(y<.075?0xfff0d8:sin(z*70+abs(x)*18)>.4?0xd3a368:0xf0d3a6)},
}
function blot(g,c,x,y,rx,ry){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()}
function stripes(g,c){g.strokeStyle=c;g.lineCap='round';g.lineWidth=17;for(const x of [-44,0,44]){g.beginPath();g.moveTo(256+x*1.25,48);g.lineTo(256+x*.8,x?122:140);g.stroke()}g.lineWidth=13;for(const s of [-1,1])for(const y of [290,335]){g.beginPath();g.moveTo(256+s*232,y);g.lineTo(256+s*168,y+6);g.stroke()}}
const face=(k,shut)=>canvasTex(512,512,g=>{
 g.fillStyle=k.base;g.fillRect(0,0,512,512);k.mask(g)
 if(!k.dark)blot(g,'#fffaf4',256,352,92,62);else blot(g,'#3a3546',256,352,84,54)
 for(const s of [-1,1]){
  g.save();g.translate(256+s*102,262);g.scale(s,1);g.lineCap='round'
  if(shut){g.strokeStyle=k.dark?'#c9bfd8':'#251820';g.lineWidth=11;g.beginPath();g.moveTo(-38,2);g.quadraticCurveTo(0,38,40,-4);g.stroke()}
  else{g.fillStyle='#1c121c';g.beginPath();g.ellipse(0,0,53,59,0,0,7);g.fill();const ir=g.createLinearGradient(0,-50,0,55);ir.addColorStop(0,k.eye[0]);ir.addColorStop(1,k.eye[1]);g.fillStyle=ir;g.beginPath();g.ellipse(0,2,45,50,0,0,7);g.fill()
   g.fillStyle='#120a14';g.beginPath();g.ellipse(-2,0,25,37,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(-s*16,-19,14,17,0,0,7);g.fill();g.beginPath();g.ellipse(s*15,23,7,8,0,0,7);g.fill()
   g.strokeStyle='#1c121c';g.lineWidth=9;g.beginPath();g.moveTo(42,-30);g.lineTo(62,-44);g.stroke()}
  g.restore();blot(g,'#f0788055',256+s*142,346,32,18)
  g.strokeStyle=k.dark?'#d8d0e4aa':'#6a586088';g.lineWidth=4;for(const y of [-10,8,26]){g.beginPath();g.moveTo(256+s*78,356+y);g.lineTo(256+s*196,350+y*2.1);g.stroke()}
 }
 g.fillStyle='#ee8a92';g.beginPath();g.moveTo(238,318);g.quadraticCurveTo(256,310,274,318);g.quadraticCurveTo(268,336,256,338);g.quadraticCurveTo(244,336,238,318);g.fill()
 g.strokeStyle=k.dark?'#c9bfd8':'#5a3a42';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(220,350);g.quadraticCurveTo(238,374,256,350);g.quadraticCurveTo(274,374,292,350);g.stroke()
})
function head(k){
 const g=new T.SphereGeometry(1,44,32),p=g.attributes.position,uv=g.attributes.uv,G=new T.Group(),f=new Forge(),e=new Forge()
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(z<0){const r=Math.hypot(x,y)||1;uv.setXY(i,.5+x/r*.49,.5+y/r*.49)}else uv.setXY(i,.5+x*.49,.5+y*.49)
  const low=max(0,-y-.1);p.setXYZ(i,x*(.106+.008*low),y*.088,z*(.086+.012*low))}
 g.computeVertexNormals();f.add(g,0xffffff,{ink:.0055});const skin=f.build({map:face(k)});G.add(skin)
 const open=skin.children[0].material.uniforms.map.value,shut=face(k,true)
 const side={calico:[0xe08a3c,0x33262e]}[k.name]||[k.base,k.base]
 for(const s of [-1,1]){const t={rot:[-.12,s*.12,-s*.36],flat:false};e.add(new T.ConeGeometry(.041,.078,14),side[s>0?1:0],{at:[s*.066,.092,-.004],scale:[1,1,.55],ink:.005,...t}).add(new T.ConeGeometry(.026,.056,12),k.dark?0x8a6076:0xf4a6a8,{at:[s*.0645,.087,.0125],scale:[1,1,.42],ink:0,...t})}
 G.add(e.build());return {G,shut:v=>{skin.children[0].material.uniforms.map.value=v?shut:open}}
}
const PAW=k=>k===COAT.rosso||k===COAT.grigio||k===COAT.calico?0xfffaf4:k===COAT.crema?0xfff0d8:k.base
const make=fn=>{const f=new Forge();fn(f);return f.build()}
const still=G=>G.traverse(o=>{o.castShadow=false})
const collar=(f,at,r,rot=[PI/2-.25,0,0])=>f.add(new T.TorusGeometry(r,.0085,8,28),0xc81c28,{at,rot,ink:.003}).add(new T.SphereGeometry(.0135,12,10),0xe8b548,{at:[at[0],at[1]-.012,at[2]+r+.004],ink:.003})

function cat(k,pose){
 const G=new T.Group(),h=head(k),c={G,h,pose,k,pet:0,yaw:0,look:[0,0],now:[0,0],seed:G.id*1.7%9}
 const tail=new T.Group();c.tail=tail
 if(pose==='siede'){
  G.add(make(f=>{f.add(loft([[0,.092,.112,-.02],[.03,.104,.122,-.02],[.09,.095,.108,-.012],[.16,.074,.08,.01],[.215,.056,.06,.026],[.255,.042,.045,.034]],36,null,6),k.fur,{ink:.0055})
   for(const s of [-1,1]){f.add(limb([[s*.03,.19,.062],[s*.034,.09,.088],[s*.032,.018,.094]],[.026,.022,.021],{seg:10,n:8}),k.fur,{ink:.004}).add(new T.SphereGeometry(1,14,10),PAW(k),{at:[s*.032,.016,.106],scale:[.025,.017,.032],ink:.004}).add(new T.SphereGeometry(1,14,10),PAW(k),{at:[s*.083,.016,.07],scale:[.026,.017,.042],ink:.004})}
   collar(f,[0,.228,.03],.052)}))
  h.G.position.set(0,.31,.05);tail.position.set(0,.022,-.115);tail.add(make(f=>f.add(limb([[0,0,.02],[.05,0,-.055],[.13,0,-.06],[.18,.008,.0],[.175,.02,.05]],[.021,.021,.019,.018,.012],{seg:10,n:20}),k===COAT.calico?0x33262e:k===COAT.grigio?0x666c86:k.base,{ink:.0045})))
 }else if(pose==='dorme'){
  G.add(c.body=make(f=>{f.add(loft([[0,.135,.115,-.01],[.035,.15,.13,-.01],[.08,.128,.108,-.012],[.112,.075,.065,-.015],[.122,.03,.03,-.015]],44,null,6),k.fur,{ink:.0055})
   f.add(limb([[-.12,.03,-.05],[-.165,.03,.04],[-.09,.028,.125],[.02,.026,.142]],[.026,.026,.024,.014],{seg:10,n:24}),k===COAT.rosso?0xc26a28:k.base,{ink:.0045}).add(new T.SphereGeometry(1,14,10),PAW(k),{at:[.045,.02,.135],scale:[.03,.018,.024],ink:.004})}))
  h.G.position.set(.075,.078,.075);h.G.rotation.set(.18,.5,.24);h.shut(true)
 }else{
  // in piedi: zampe articolate
  c.body=new T.Group();G.add(c.body);c.body.add(make(f=>{f.add(limb([[0,.125,-.15],[0,.14,-.105],[0,.142,0],[0,.148,.075],[0,.165,.115]],[.03,.062,.062,.06,.035],{seg:24,n:28}),k.fur,{ink:.0055});collar(f,[0,.178,.096],.046,[PI/2+.55,0,0])}))
  c.legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([s,z])=>{const l=new T.Group();l.position.set(s*.036,.115,z*.085);l.add(make(f=>f.add(limb([[0,0,0],[0,-.05,z<0?-.008:0],[0,-.1,.002]],[.03,.02,.018],{seg:10,n:8}),k.fur===COAT.crema.fur?0xf0d3a6:k.base,{ink:.004}).add(new T.SphereGeometry(1,14,10),PAW(k),{at:[0,-.1,.01],scale:[.022,.016,.03],ink:.004})));c.body.add(l);return l})
  h.G.position.set(0,.232,.142);c.body.add(h.G);tail.position.set(0,.15,-.145);tail.add(make(f=>f.add(limb([[0,0,0],[0,.03,-.05],[0,.1,-.075],[0,.17,-.05],[0,.2,-.075]],[.018,.018,.017,.016,.01],{seg:10,n:20}),k.base,{ink:.0045})));c.body.add(tail)
  const sh=new T.Mesh(new T.CircleGeometry(.14,28),new T.MeshBasicMaterial({color:0x04030c,transparent:true,opacity:.5,depthWrite:false}));sh.rotation.x=-PI/2;sh.scale.set(.75,1.25,1);sh.position.y=.004;G.add(sh);c.shadow=sh
 }
 if(!h.G.parent)G.add(h.G);if(!c.legs)G.add(tail);if(c.legs||pose==='dorme')still(G);else{still(h.G);still(tail)}
 return c
}

export function makeCats(scene,{deck,path,him,solids}){
 for(const n in COAT)COAT[n].name=n
 const add=(k,pose,x,y,z,yaw,s=1,parent=scene)=>{const c=cat(COAT[k],pose);c.G.position.set(x,y,z);c.yaw=c.home=yaw;c.G.rotation.y=yaw;c.G.scale.setScalar(s);parent.add(c.G);return c}
 const stars=add('calico','siede',-.06,deck+.025,-10.62,PI-.05,.92);stars.look=[0,-.42]
 const train=add('rosso','dorme',.66,deck+.036,-10.62,.5,.92)
 const lap=add('bianco','dorme',0,.262,.2,.35,.8,him)
 const host=add('grigio','siede',-1.72,deck,-8.75,.4,.95);solids.push([-1.72,-8.75,.32])
 const hunter=add('nero','gioca',1.85,deck,-9.3,-.6,.95)
 const walker=add('crema','cammina',path(1),.08,1,0,.98),step=[0,0,.3];solids.push(step)
 const all=[stars,train,lap,host,hunter,walker]
 // La lucciola del gattino nero
 const bug=new T.Mesh(new T.SphereGeometry(.018,12,10),new T.MeshBasicMaterial({color:new T.Color(1.6,2.1,.35)}));scene.add(bug)
 // Cuoricini
 const S=new T.Shape();S.moveTo(0,-.9);S.bezierCurveTo(-1.5,.1,-.9,1.2,0,.45);S.bezierCurveTo(.9,1.2,1.5,.1,0,-.9)
 const hg=new T.ShapeGeometry(S,14),hearts=Array.from({length:10},()=>{const m=new T.Mesh(hg,new T.MeshBasicMaterial({color:new T.Color(1.25,.2,.34),transparent:true,side:T.DoubleSide,depthWrite:false}));m.visible=false;m.renderOrder=6;m.t=9;scene.add(m);return m})
 let next=0,jump=0,going=1,stride=0
 const w=V(),center=c=>{c.G.getWorldPosition(w);w.y+=c.pose==='dorme'?.07:.2;return w}
 // Il gattino inquadrato, se è abbastanza vicino da allungare la mano
 function aim(ray,wide=.3){let best=null,bd=4.2;for(const c of all){const p=center(c),d=p.distanceTo(ray.origin);if(d>bd)continue;const r=ray.distanceToPoint(p);if(r<wide+.09*d&&p.clone().sub(ray.origin).dot(ray.direction)>0){best=c;bd=d}}return best}
 function pet(c){c.pet=3.2;center(c);for(let i=0;i<5;i++){const m=hearts[next++%hearts.length];m.t=-i*.22;m.o=V(w.x+(i-2)*.055,w.y+.16,w.z+sin(i*4)*.05)}}
 return {aim,pet,update(t,dt,cam,quat){
  for(const c of all){
   c.pet=max(0,c.pet-dt);const happy=c.pet>0,p=center(c).clone(),dx=cam.x-p.x,dz=cam.z-p.z,d=Math.hypot(dx,dz)
   if(c.pose==='dorme'){const b=1+.028*sin(t*1.7+c.seed);c.body.scale.set(1,b,1);c.h.G.position.y=.078+.004*sin(t*1.7+c.seed);c.h.G.rotation.z=.24+(happy?.1*sin(t*5):0);const wake=happy&&c.pet<2.2&&c.pet>.7;if(c.wake!==wake){c.wake=wake;c.h.shut(!wake)}continue}
   // sguardo: verso di te se sei vicino, altrimenti verso ciò che gli interessa
   let goal=c.look;if(d<3&&c!==hunter){const a=wrap(Math.atan2(dx,dz)-c.yaw);if(abs(a)<2)goal=[max(-1.15,min(1.15,a)),-Math.atan2(cam.y-p.y-.15,d)*.75]}
   for(const i of [0,1])c.now[i]+=(goal[i]-c.now[i])*ease(dt,4)
   c.h.G.rotation.set(c.now[1]+(happy?.12:0),c.now[0],(happy?.2:.05)*sin(t*(happy?3.2:.7)+c.seed),'YXZ')
   const shut=happy||(t*.9+c.seed)%4.3<.14;if(shut!==c.was){c.was=shut;c.h.shut(shut)}
   if(c.pose==='siede')c.tail.rotation.y=.38*sin(t*1.15+c.seed)+.12*sin(t*2.7)
  }
  // Passeggiata sulle pietre, si ferma se ti avvicini
  {const g=walker.G,d=Math.hypot(cam.x-g.position.x,cam.z-g.position.z),go=d<1.7||walker.pet>0?0:1;walker.v=(walker.v||0)+(go-(walker.v||0))*ease(dt,5)
   if(g.position.z>6)going=-1;if(g.position.z<-5.6)going=1
   const z=g.position.z,dir=Math.atan2((path(z+.2*going)-path(z)),.2*going),turn=wrap(dir-walker.yaw);walker.yaw=wrap(walker.yaw+turn*ease(dt*walker.v,3.2));const v=.5*walker.v*max(0,cos(turn))
   g.position.z+=cos(dir)*v*dt;g.position.x+=(path(g.position.z)-g.position.x)*ease(dt,2);g.rotation.y=walker.yaw;stride+=v*dt*17
   walker.legs.forEach((l,i)=>l.rotation.x=.5*walker.v*sin(stride+(i===0||i===3?0:PI)));walker.body.position.y=.006*abs(sin(stride));walker.tail.rotation.set(.1*sin(t*1.7),0,.22*sin(t*1.4));step[0]=g.position.x;step[1]=g.position.z}
  // Caccia alla lucciola
  {const c=hunter,g=c.G,B=bug.position;B.set(1.85+.6*sin(t*.83),deck+.5+.16*sin(t*1.9),-9.25+.38*cos(t*1.07));const a=Math.atan2(B.x-g.position.x,B.z-g.position.z)
   jump+=dt*(c.pet>0?0:1);const k=jump%5.2,j=k>4.45?(k-4.45)/.75:0,ready=k>3.3&&!j
   if(!j){c.yaw=wrap(c.yaw+wrap(a-c.yaw)*ease(dt,2.4));c.from=[g.position.x,g.position.z];c.to=[1.85+(B.x-1.85)*.75,-9.25+(B.z+9.25)*.75]}else{const e=j*j*(3-2*j);g.position.x=c.from[0]+(c.to[0]-c.from[0])*e;g.position.z=c.from[1]+(c.to[1]-c.from[1])*e}
   g.rotation.y=c.yaw;const up=sin(PI*j);c.body.position.y=.34*up-(ready?.028:0);c.body.rotation.set(j?-.75*cos(PI*j):ready?.1:0,ready?.13*sin(t*17):0,0);c.shadow.material.opacity=.5*(1-.65*up)
   c.legs.forEach((l,i)=>l.rotation.x=j?(i<2?-1.25:.95)*up:ready?(i<2?-.5:.45):0);c.look=[max(-.7,min(.7,wrap(a-c.yaw))),j?-.1:-.62];c.tail.rotation.set(-.35*up,0,(ready?.5:.25)*sin(t*(ready?6:2)))}
  for(const m of hearts){m.t+=dt;const a=m.t/1.7;m.visible=a>0&&a<1;if(!m.visible)continue;m.position.set(m.o.x+.03*sin(m.t*5+m.o.x*50),m.o.y+a*.42,m.o.z);m.quaternion.copy(quat);m.scale.setScalar(.036*min(1,a*6));m.material.opacity=min(1,(1-a)*2.4)}
 }}
}
