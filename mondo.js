// Il giardino sul lago: pontile, glicini, paravento, ombrello, lanterne, gigli rossi
import * as T from './three.module.min.js'
import {Forge,loft,limb,blob,cel,inkMat,lamp,rnd,rr,U,COMMON,WATER,V} from './motore.js'
import {canvasTex} from './personaggi.js'
import {makeTrees,leaves} from './alberi.js'
import {SEA} from './mare.js'

export const DECK=.3
export const path=z=>1.15*Math.sin(.5*(z+4))*Math.min(1,Math.max(0,(z+4.5)/3))
export const solids=[]
const {sin,cos,PI,sqrt,min,max,abs}=Math

function gold(){return canvasTex(2048,1280,(g,w,h)=>{
 g.fillStyle='#b98422';g.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=128)for(let x=0;x<w;x+=128){g.fillStyle=`hsla(${38+rnd()*7},${62+rnd()*14}%,${38+rnd()*13}%,.8)`;g.fillRect(x,y,127,127)}
 const cloud=(x,y,s,c)=>{g.fillStyle=c;for(let i=0;i<7;i++){const a=x+(i-3)*s*.75;g.beginPath();g.roundRect(a-s,y-s*.32+(i%2)*s*.3,s*2,s*.64,s*.32);g.fill()}}
 cloud(420,180,110,'#dcae48');cloud(1560,300,130,'#e3b850');cloud(900,1130,140,'#94651c');cloud(1840,1180,120,'#94651c');cloud(100,900,100,'#d5a440')
 const m=g.createLinearGradient(1180,90,1420,340);m.addColorStop(0,'#efeaf2');m.addColorStop(1,'#a9a6bd');g.fillStyle=m;g.beginPath();g.arc(1300,270,135,0,7);g.fill()
 // ramo di pino
 g.strokeStyle='#1c1210';g.lineCap='round';const br=(p,wd)=>{g.lineWidth=wd;g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i+=2)g.quadraticCurveTo(...p[i],...p[i+1]);g.stroke()}
 br([[-20,820],[180,700],[330,560],[430,430],[720,420]],52);br([[330,560],[480,640],[640,600]],28);br([[560,425],[760,330],[980,400]],24)
 const pad=(x,y,s)=>{for(const [d,c] of [[8,'#0e1a18'],[0,'#1f4a3a'],[-9,'#3a7350']]){g.fillStyle=c;for(let i=0;i<9;i++){g.beginPath();g.ellipse(x+(i-4)*s*.24,y+d-sin(i/8*PI)*s*.3,s*.27,s*.2,0,0,7);g.fill()}}}
 pad(420,370,230);pad(700,390,220);pad(960,390,170);pad(640,590,190);pad(180,560,210)
 // gigli rossi
 const lily=(x,y,s)=>{g.strokeStyle='#2c3a1c';g.lineWidth=8;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+14,h-180,x-6,h);g.stroke()
  for(let i=0;i<13;i++){const a=PI+(i/12)*PI*1.0+rr(-.06,.06);g.strokeStyle=i%2?'#a3121c':'#d0242a';g.lineWidth=13*s;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*125*s,y+sin(a)*130*s,x+cos(a)*165*s,y+sin(a)*56*s-14);g.stroke()
   g.strokeStyle='#e8504a';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*120*s,y+sin(a)*170*s,x+cos(a)*190*s,y+sin(a)*190*s);g.stroke()}}
 for(const [x,y,s] of [[1180,900,1],[1420,800,1.15],[1640,930,1],[1880,820,1.1],[1040,1040,.8],[1540,1090,.8]])lily(x,y,s)
})}

export function makeWorld(scene,small){
 const f=new Forge()
 // ---- Isola
 const gr=new T.CylinderGeometry(11,12.2,1,96,1);f.add(gr,0x18303a,{at:[0,-.5,0],ink:0})
 for(let z=-7.6;z<10;z+=.74)f.add(new T.CylinderGeometry(.55,.6,.1,9),(c,x,y)=>c.set(y>.04?0x7a7f9a:0x4a4e6c),{at:[path(z)+rr(-.06,.06),.03,z],rot:[0,rnd()*6,0],scale:[rr(1.05,1.3),1,rr(.55,.62)],ink:.012})
 for(let i=0;i<(small?60:92);i++){const a=i*2.4,r=11+rnd()*.9,s=.2+rnd()*.5;if(abs(r*sin(a))<2.6&&cos(a)>0)continue
  f.add(blob(8,.35,2.2,rnd()*9),0x444c6c,{at:[r*sin(a),-.2,-r*cos(a)],scale:[s*1.3,s*rr(.6,1),s],rot:[0,rnd()*6,0],ink:.02})}
 // ---- Pontile
 for(let i=0;i<21;i++)f.box(0,DECK-.035,-8.1-i*.262,6.2,.07,.245,[0x6b4a3c,0x5f4036,0x755242,0x664639][i%4],{ink:.007,rot:[0,rr(-.002,.002),0]})
 for(const x of [-2.9,2.9])f.box(x,DECK-.14,-10.75,.16,.18,5.5,0x3a2430)
 for(const x of [-2.9,0,2.9])for(const z of [-9.4,-11.4,-13.3])f.cyl(x,-.5,z,.11,.12,1.4,0x3a2632)
 f.box(0,.09,-7.75,2.4,.16,.5,0x5f4036)
 // Balaustra vermiglia
 const VR=0xb02a24
 for(const x of [-3.02,3.02]){for(const z of [-9.9,-11.6,-13.35]){f.box(x,DECK+.27,z,.1,.62,.1,VR);f.cyl(x,DECK+.61,z,.05,.07,.09,0xd9a441,{ink:.006})}
  f.box(x,DECK+.46,-11.62,.07,.07,3.5,VR,{ink:.008}).box(x,DECK+.22,-11.62,.05,.05,3.5,VR,{ink:.008})}
 f.box(0,DECK+.17,-13.42,6.1,.05,.05,VR,{ink:.008});for(const x of [-1.5,0,1.5])f.box(x,DECK+.08,-13.42,.07,.2,.07,VR,{ink:.008})
 // Tappeto rosso
 f.box(0,DECK+.012,-11.05,3.5,.024,2.5,0xb0141e,{ink:.009});for(const s of [-1,1])f.box(s*1.67,DECK+.026,-11.05,.035,.006,2.44,0xd9a441,{ink:0}).box(0,DECK+.026,-11.05+s*1.19,3.36,.006,.035,0xd9a441,{ink:0})
 // ---- Ombrello rosso
 {const M=new T.Matrix4().compose(V(1.62,DECK,-11.75),new T.Quaternion().setFromEuler(new T.Euler(.06,0,.13)),V(1,1,1));f.M.copy(M)
  f.cyl(0,.05,0,.2,.24,.1,0x1a1420);for(let i=0;i<13;i++)f.cyl(0,.1+i*.2,0,.028,.028,.2,i>3&&i<9&&i%2?0xeee8ee:i===3||i===9?0x15101a:0xa8141e,{ink:.007})
  const n=36,R=1.5,p=[],q=[];for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,m=(a+b)/2,P=(a,r,y)=>[sin(a)*r,y,cos(a)*r],top=[0,2.72,0]
   const A=P(a,R*.5,2.52),B=P(b,R*.5,2.52),C=P(a,R,2.2),D=P(b,R,2.2),E=P(m,R*.985,2.215);p.push(...top,...A,...B,...A,...C,...E,...A,...E,...B,...B,...E,...D)
   f.add(limb([[0,2.68,0],P(a,R*.5,2.525),P(a,R*1.01,2.2)],[.006,.009,.007],{seg:5,n:6}),0x5e0a12,{ink:0});f.add(limb([[0,2.05,0],P(a,R*.6,2.44)],[.006,.006],{seg:4,n:2}),0xd6a65a,{ink:0})}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();f.add(g,(c,x,y,z)=>c.set(Math.hypot(x,z)>1.42?0x8a0f19:0xc4161f),{ink:.012})
  f.cyl(0,2.74,0,.05,.1,.12,0x17111c,{ink:.007});f.M.identity()}
 lamp(1.35,DECK+1.3,-11.15,2.6)
 solids.push([1.62,-11.75,.45],[0,-11.2,1.1])
 // ---- Torii nell'acqua
 {f.M.makeRotationY(-.34).setPosition(8.2,0,-21);const O=0xc2371f
 for(const x of [-2.3,2.3]){f.cyl(x,2.7,0,.2,.27,6,O,{ink:.03,seg:20});f.cyl(x,.1,0,.3,.33,1.1,0x17111c,{ink:.03});for(const s of [-1,1])f.cyl(x,1.2,s*1.1,.12,.14,3,O,{ink:.025});for(const y of [.9,1.9])f.box(x,y,0,.14,.2,2.7,O,{ink:.02})}
 f.box(0,4.35,0,6.1,.3,.26,O,{ink:.03}).box(0,4.85,0,.5,.7,.2,0x17111c,{ink:.02}).box(0,4.85,.11,.32,.5,.03,0xd9a441,{ink:0})
 for(const [y,h,w,c,d] of [[5.35,.3,6.6,O,.42],[5.62,.22,7.1,0x1a1420,.62]]){const g=new T.BoxGeometry(w,h,d,24,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/3.5;p.setY(i,p.getY(i)+x**4*.42)}g.computeVertexNormals();f.add(g,c,{at:[0,y,0],ink:.03})}
 f.M.identity()}
 // ---- Lanterne del sentiero
 const glowC=(c,x,y)=>c.setRGB(1.75,.98-.28*abs(y*3),.36-.1*abs(y*3))
 const andon=(x,y,z,s,r=3)=>{const K=0x17111c;f.M.makeScale(s,s,s).setPosition(x,y,z)
  f.box(0,.24,0,.12,.48,.12,0x3a2430).box(0,.5,0,.4,.05,.4,K).box(0,.74,0,.25,.42,.25,glowC,{glow:1,ink:0})
  for(const a of [-.135,.135])for(const b of [-.135,.135])f.box(a,.74,b,.026,.44,.026,K,{ink:.005});for(const e of [-.065,.065])for(const s2 of [-1,1])f.box(e,.74,s2*.13,.009,.42,.006,K,{ink:0}).box(s2*.13,.74,e,.006,.42,.009,K,{ink:0});for(const s2 of [-1,1])f.box(0,.74,s2*.13,.25,.009,.006,K,{ink:0}).box(s2*.13,.74,0,.006,.009,.25,K,{ink:0})
  f.add(new T.CylinderGeometry(.09,.36,.17,4),0x231a2a,{at:[0,1.04,0],rot:[0,PI/4,0],flat:true}).cyl(0,1.15,0,.03,.045,.07,0xd9a441,{ink:.005});f.M.identity();lamp(x,y+.75*s,z,r)}
 for(const [z,s] of [[-6.9,-1],[-6.9,1],[-1.2,1],[2.6,-1],[6.6,1]]){const x=path(z)+s*(z<-5?1.65:1.3);andon(x,0,z,1,3.4);solids.push([x,z,.4])}
 andon(-1.42,DECK,-10.35,.62,2.9);solids.push([-1.42,-10.35,.3])
 // ---- Pergola dei glicini
 const PW=2.75,Z0=-3,Z1=-8,WD=0x35222e
 for(const x of [-PW,PW])for(const z of [Z0,-5.5,Z1]){f.cyl(x,1.43,z,.085,.1,2.96,WD);f.cyl(x,.05,z,.2,.24,.16,0x5a5f7c);solids.push([x,z,.35])}
 for(const x of [-PW,PW])f.box(x,2.93,-5.5,.13,.16,6.1,WD);for(let z=Z0;z>=Z1-.1;z-=.834)f.box(0,3.06,z,6.3,.09,.09,WD);for(let x=-2.4;x<2.5;x+=.8)f.box(x,3.14,-5.5,.05,.05,6,WD,{ink:.007})
 f.add(limb([[-3.35,-.1,-7.7],[-3.15,.7,-8.05],[-2.6,1.3,-7.75],[-2.95,2,-7.6],[-2.6,2.65,-7.9],[-2.4,3.2,-7.3],[-1,3.28,-6.6],[1.2,3.28,-5.6]],[.3,.2,.17,.16,.15,.13,.1,.05],{seg:12,n:50}),0x4a3440,{ink:.014})
 f.add(limb([[-3.05,-.1,-7.4],[-2.7,.6,-7.55],[-3.1,1.4,-7.95],[-2.6,2,-7.95],[-2.95,2.6,-7.55],[-2.5,3.2,-6.8],[-1.8,3.26,-4.4]],[.2,.12,.11,.1,.1,.08,.04],{seg:10,n:40}),0x3f2c38,{ink:.012})
 f.add(limb([[-2.4,3.2,-7.3],[-2.5,3.1,-8.4],[-2.1,2.98,-9.3],[-1.4,3.05,-10]],[.1,.07,.05,.02],{seg:8,n:16}),0x3f2c38,{ink:.012})
 // Lanterne di carta appese
 for(const [x,z,y,r] of [[1.75,-6.5,2.4,.16],[-1.5,-4.2,2.42,.15],[1.7,-3.6,2.4,.14]]){
  f.cyl(x,(y+3.05)/2+.08,z,.005,.005,3.05-y,0x17111c,{ink:0,seg:5});const pts=[];for(let i=0;i<=28;i++){const t=i/28;pts.push(new T.Vector2(r*sqrt(max(0,1-(1.9*t-.95)**2))*(1+.03*(i%2)),(t-.5)*r*2.5))}
  f.add(new T.LatheGeometry(pts,28),(c,a,b)=>{const k=abs(b/r)*.8;c.setRGB(1.7-.5*k,.75-.35*k,.24-.1*k)},{at:[x,y,z],glow:1,ink:.008})
  for(const s of [-1,1])f.cyl(x,y+s*r*1.27,z,r*.42,r*.42,.05,0x17111c,{ink:.006});f.cyl(x,y-r*1.27-.12,z,.008,.022,.18,0xc4161f,{ink:.004,seg:8});lamp(x,y,z,3)}
 makeTrees(scene,f,solids,small)
 scene.add(f.build())

 // ---- Paravento d'oro
 {const g=new Forge(),fr=new Forge(),w=.66,h=1.62;let x=-2.72,z=-10,a0=PI/2-.42
  const tex=gold(),n=4
  for(let i=0;i<n;i++){const a=a0+(i%2?-.36:.36),dx=cos(a)*w,dz=-sin(a)*w,cx=x+dx/2,cz=z+dz/2,pl=new T.PlaneGeometry(w-.05,h-.07),uv=pl.attributes.uv;for(let k=0;k<4;k++)uv.setX(k,(i+uv.getX(k))/n)
   const nx=sin(a),nz=cos(a);g.add(pl,0xd2c3b4,{at:[cx+nx*.017,DECK+h/2+.03,cz+nz*.017],rot:[0,a,0],ink:0})
   fr.box(cx,DECK+h/2+.03,cz,w,h,.028,0x1b1420,{rot:[0,a,0],ink:.01})
   for(const sy of [-1,1])for(const sx of [-1,1])fr.box(cx+dx/w*sx*(w/2-.04)+nx*.019,DECK+h/2+.03+sy*(h/2-.045),cz+dz/w*sx*(w/2-.04)+nz*.019,.07,.07,.006,0xd9a441,{rot:[0,a,0],ink:0})
   solids.push([cx,cz,.42]);x+=dx;z+=dz}
  scene.add(g.build({map:tex}),fr.build());lamp(-1.7,DECK+.75,-11.3,1.9)}

 // ---- Gigli rossi (higanbana)
 {const fl=new Forge()
  fl.add(limb([[0,0,0],[.02,.25,0],[0,.5,0]],[.009,.007],{seg:5,n:4}),0x3d6b46,{ink:.004})
  for(let i=0;i<15;i++){const a=i/15*2*PI,r=.09+.03*(i%2),P=(k,y)=>[cos(a)*k,.5+y,sin(a)*k];fl.add(limb([P(.008,0),P(r*.75,.07),P(r*1.25,.05),P(r*1.2,-.015)],[.004,.013,.012,.002],{seg:small?3:4,n:small?4:6,flat:.35}),i%2?0xe01c26:0xb81420,{ink:small?0:.0035})
   if(i%2===0)fl.add(limb([P(.005,0),P(r*1.1,.06),P(r*1.75,.15)],[.0025,.0022],{seg:3,n:small?3:5}),0xf4584c,{ink:0})}
  const list=[],q=new T.Quaternion(),put=(x,z)=>{if(x*x+z*z>112||abs(x-path(z))<.95||(z<-7.9&&abs(x)<3.2))return;list.push(new T.Matrix4().compose(V(x,0,z),q.clone().setFromEuler(new T.Euler(rr(-.14,.14),rnd()*6,rr(-.14,.14))),V().setScalar(rr(.85,1.2))))}
  for(const [x,z,n,s] of [[-2.1,-7.9,26,.75],[2.2,-7.7,26,.8],[-4.4,-7.8,34,1.2],[4.6,-7.6,34,1.2],[-1.9,-4.9,12,.4],[2,-4.8,12,.4],[-2,0,20,.7],[2.8,2.5,22,.8],[-3,5,22,.9],[1.8,-1.8,12,.5],[7,-1,26,1.2],[-7,-2.4,26,1.2]])for(let i=0;i<n;i++)put(x+(rnd()+rnd()-1)*s*1.5,z+(rnd()+rnd()-1)*s*1.2)
  const G=fl.instances(list,{wind:true});G.traverse(o=>o.layers.set(1));scene.add(G)}

 const extra=[]
 // ---- Erba mossa dal vento
 {const p=[],k=[],N=small?26000:62000
  for(let i=0;i<N;i++){const r=11.1*sqrt(rnd()),a=rnd()*6.283,x=r*sin(a),z=r*cos(a),d=abs(x-path(z));if(d<.68+rnd()*.2||(z<-7.9&&abs(x)<3))continue
   const h=(.1+rnd()**2*.42)*min(1,.35+(d-.6)*.6),t=rnd()*6.28,w=.017+.012*rnd(),cx=cos(t)*w,cz=sin(t)*w,bx=rr(-.12,.12)*h*2,bz=rr(-.12,.12)*h*2,s=rnd()
   const A=[x-cx,0,z-cz],B=[x+cx,0,z+cz],C=[x-cx*.7+bx*.35,h*.55,z-cz*.7+bz*.35],D=[x+cx*.7+bx*.35,h*.55,z+cz*.7+bz*.35],E=[x+bx,h,z+bz]
   for(const [v,y] of [[A,0],[B,0],[C,.55],[C,.55],[B,0],[D,.55],[C,.55],[D,.55],[E,1]]){p.push(...v);k.push(y,s)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,2))
  const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`
  uniform float time;attribute vec2 k;varying vec3 w;varying vec2 q;varying float gu;
  void main(){vec3 p=position;float a=p.x*.75+p.z*.45-time*1.5;gu=sin(a+sin(p.z*.9+time*.4)*1.2);
   p.xz+=vec2(.8,.35)*p.y*(.17*gu+.07*sin(time*3.2+p.x*5.+p.z*4.));w=p;q=k;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`${COMMON} varying vec3 w;varying vec2 q;varying float gu;
  void main(){vec3 c=mix(vec3(.004,.014,.03),mix(vec3(.018,.085,.088),vec3(.03,.105,.075),q.y),smoothstep(.1,.75,q.x));
   c+=vec3(.05,.16,.17)*smoothstep(.55,.62,q.x)*smoothstep(.35,.6,gu)*(.4+.6*step(.4,q.y));
   c+=c*3.2*lampLight(w,vec3(0.,1.,0.))+lampLight(w,vec3(0.,1.,0.))*.025*q.x;gl_FragColor=vec4(fogged(c,w),1.);}`}))
  scene.add(m);extra.push(m)}

 // ---- Grappoli di glicine
 {const P=[],Q=[],R=[]
  const cluster=(x,y,z,len,wd,shade)=>{const n=Math.round(len*(small?62:98));for(let i=0;i<n;i++){const t=(i+rnd())/n,a=i*2.4+rnd(),r=wd*(1-t)**.75*rr(.55,1)+.006;P.push(x,y,z,t*len);Q.push(cos(a)*r,sin(a)*r,a,(1.12-t*.62)*rr(.85,1.15));R.push(shade,t,rnd())}}
  for(let i=0;i<(small?120:215);i++){const x=rr(-2.85,2.85),z=rr(-8.45,-2.7),left=max(0,(-x-.3)/2.5),mid=abs(x)<1.1
   cluster(x,rr(2.95,3.12),z,(mid?rr(.2,.42):rr(.35,.72))+left*rr(.1,.4),rr(.075,.12),rnd())}
  for(let i=0;i<26;i++)cluster(rr(-3.3,-2.4),3.05,rr(-8.9,-6),rr(.8,1.35),rr(.1,.14),rnd())
  for(let i=0;i<30;i++){const k=rnd();cluster(-2.55+k*1.0+rr(-.15,.15),3.02,-8.8-k*1.1+rr(-.2,.2),rr(.95,1.5)*(1-k*.3),rr(.09,.13),rnd())}
  const petal=new Float32Array([-.5,.1,.06, 0,-.1,0, 0,.5,.12, 0,-.1,0, .5,.1,.06, 0,.5,.12, -.27,-.12,.16, 0,-.52,.1, 0,0,.22, 0,-.52,.1, .27,-.12,.16, 0,0,.22]),kind=new Float32Array([0,0,0,0,0,0,1,1,1,1,1,1])
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(petal,3));g.setAttribute('kind',new T.BufferAttribute(kind,1))
  g.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(P),4));g.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(Q),4));g.setAttribute('s',new T.InstancedBufferAttribute(new Float32Array(R),3))
  const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`
  uniform float time;attribute float kind;attribute vec4 a,b;attribute vec3 s;varying vec3 w,o,c;
  vec3 hx(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
  void main(){float ca=cos(b.z),sa=sin(b.z);vec3 p=position*b.w*.074;p=vec3(ca*p.z-sa*p.x,p.y-p.z*.25,sa*p.z+ca*p.x);
   float sw=pow(a.w,1.4),h=a.x*1.3+a.z*.8;vec3 q=a.xyz+vec3(b.x,-a.w,b.y);q.xz+=sw*vec2(sin(time*1.1+h)*.11+.05*sin(time*2.3+h*2.),cos(time*.9+h)*.06);
   w=q+p;o=vec3(ca,.25,sa);
   vec3 hi=mix(hx(226.,206.,250.),hx(150.,128.,232.),smoothstep(.15,.95,s.y)),lo=mix(hx(134.,112.,206.),hx(84.,68.,172.),s.y);
   c=mix(lo,hi,step(.42,s.x)*.75+.25*step(.3,s.z));c*=mix(1.,.62,kind);
   gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`${COMMON} varying vec3 w,o,c;void main(){float l=smoothstep(-.1,.0,dot(o,keyDir));vec3 q=c*mix(vec3(.17,.16,.34),vec3(.52,.52,.8),l);q+=c*lampLight(w,normalize(o))*.8;gl_FragColor=vec4(fogged(q,w),1.);}`}))
  m.frustumCulled=false;scene.add(m);extra.push(m)
  // Foglie sulla pergola
  // foglia composta: undici foglioline lungo un rametto che ricade
  const p=[],t=[],lf=(o,d,l,w)=>{const n=V(-d.z,0,d.x).multiplyScalar(w),e=o.clone().addScaledVector(d,l),m=o.clone().addScaledVector(d,l*.45);m.y+=.006;for(const s of [1,-1]){p.push(o.x,o.y,o.z,m.x+n.x*s,m.y-.01,m.z+n.z*s,e.x,e.y,e.z);t.push(.35,.75,1)}}
  for(let i=0;i<5;i++){const x=.05+i*.047,y=.035*Math.sin(i*.7)-.028*i*i*.25;for(const s of [-1,1])lf(V(x,y,0),V(.45,-.22,s).normalize(),.082-.006*i,.0165)}lf(V(.27,-.09,0),V(1,-.5,0).normalize(),.085,.017)
  const FG={a:[],n:[],k:[]},put=(x,y,z,s)=>{FG.a.push(x,y,z,s);const n=V(rr(-.7,.7),1,rr(-.7,.7)).normalize();FG.n.push(n.x,n.y,n.z);FG.k.push(rnd()*6.28,rnd(),rr(.55,1),.12)}
  for(let i=0;i<(small?900:2300);i++)put(rr(-3.3,3.3),3.05+rnd()**1.6*.42,rr(-8.7,-2.4),rr(.75,1.25))
  for(let i=0;i<(small?90:230);i++){const k=rnd();put(-2.55+k*1.1+rr(-.25,.25),3.05+rr(-.06,.2),-8.6-k*1.6+rr(-.2,.2),rr(.7,1.15))}
  leaves(scene,{p,t},FG,[0x12303a,0x1f5548,0x3f8060,0x7fb88c],'.05')}

 // ---- Lanterne che galleggiano sul lago
 {const n=small?20:34,o=[];for(let i=0;i<n;i++){const a=rr(-1.25,1.25),r=rr(15.5,48);o.push(sin(a)*r,-cos(a)*r,rnd()*6.28,rr(.66,.9))}
  const g=new T.InstancedBufferGeometry(),b=new T.BoxGeometry(.34,.42,.34).toNonIndexed(),c=new T.BoxGeometry(.5,.06,.5).toNonIndexed(),pos=[...b.attributes.position.array].map((v,i)=>i%3===1?v+.27:v).concat([...c.attributes.position.array].map((v,i)=>i%3===1?v+.03:v))
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute([...b.attributes.uv.array,...c.attributes.uv.array.map(()=>-1)],2));g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(o),4))
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:`uniform float time;attribute vec4 o;varying vec2 u;varying vec3 w;varying float f;${SEA}
  void main(){float a=o.z+time*.06,c=cos(a),s=sin(a);vec3 p=position*o.w;p.xz=mat2(c,-s,s,c)*p.xz;vec2 c2=vec2(o.x+sin(time*.05+o.z)*1.6,o.y+cos(time*.04+o.z*2.)*1.2);vec3 S=sea(c2,8,.1);p.y+=dot(p.xz,S.yz);p+=vec3(c2.x,${WATER}+S.x+.02,c2.y);u=uv;w=p;f=.88+.12*sin(time*5.+o.z*9.)*sin(time*3.3+o.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float clipY;varying vec2 u;varying vec3 w;varying float f;void main(){if(w.y<clipY)discard;if(u.x<0.){gl_FragColor=vec4(.035,.014,.016,1.);return;}
   float e=step(.93,abs(u.x-.5)*2.)+step(.95,u.y);vec3 c=mix(vec3(2.2,1.25,.42),vec3(1.05,.36,.1),smoothstep(.1,.95,u.y));gl_FragColor=vec4(mix(c*f,vec3(.05,.015,.015),min(e,1.)),1.);}`}))
  m.frustumCulled=false;scene.add(m)}

 // ---- Petali portati dal vento
 {const n=small?70:150,o=[];for(let i=0;i<n;i++)o.push(rnd(),rnd(),rnd(),rnd()*40)
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.024,0,0,0,-.034,.008,.024,0,0,-.024,0,0,.024,0,0,0,.034,.008],3));g.setAttribute('o',new T.InstancedBufferAttribute(new Float32Array(o),4))
  const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:U,vertexShader:`uniform float time;attribute vec4 o;varying float l;
  void main(){float t=time*(.05+.03*o.x)+o.w,k=fract(t);vec3 c=vec3((o.x-.5)*12.+k*3.+sin(time*.8+o.w)*.35,3.5*(1.-k),-9.5+o.z*11.+cos(time*.7+o.w)*.3);float a=time*1.7+o.w,b=time*1.1+o.w*2.;vec3 p=position*.72*smoothstep(.6,1.6,distance(c,cameraPosition));p.yz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.yz;p.xz=mat2(cos(b),-sin(b),sin(b),cos(b))*p.xz;l=.55+.45*sin(a);gl_Position=projectionMatrix*viewMatrix*vec4(c+p,1.);}`,
  fragmentShader:'varying float l;void main(){gl_FragColor=vec4(mix(vec3(.13,.09,.36),vec3(.55,.44,.85),step(.5,l)),1.);}'}))
  m.frustumCulled=false;scene.add(m);extra.push(m)}
 extra.forEach(m=>m.layers.set(1))
}

// ---- Lucciole: dischi morbidi, giallo-verdi, grandi quando sfiorano lo sguardo
export function makeFireflies(scene,small){
 const n=small?190:330,p=[];for(let i=0;i<n;i++){const deckSide=i%3===0,a=rnd()*6.283,r=deckSide?rr(.8,5):2+10.5*sqrt(rnd());p.push(deckSide?sin(a)*r:sin(a)*r,rr(.25,2.5),deckSide?-10.6+cos(a)*r:cos(a)*r)}
 const k=Float32Array.from({length:n*2},()=>rnd()),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.BufferAttribute(k,2))
 const un={...U,rise:{value:0}},m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:un,vertexShader:`
 uniform float time,px,rise;attribute vec2 k;varying vec3 c;varying float soft;
 void main(){float s=k.x*40.;vec3 p=position+vec3(sin(time*.42+s)+.4*sin(time*.9+s*2.),.35*sin(time*.6+s*3.),cos(time*.36+s*1.7)+.4*cos(time*.8+s))*.7;
  p.y=max(p.y,.1);
  // durante la dedica salgono a spirale verso le stelle
  float e=smoothstep(k.y*.45,k.y*.45+.55,rise),a=k.x*6.283+e*7.+time*.12,R=1.7+2.6*k.y+e*e*5.;vec3 q=vec3(sin(a)*R,.4+pow(e,1.5)*(9.+k.y*16.),-11.2-e*7.+cos(a)*R);p=mix(p,q,smoothstep(0.,.35,e));
  float b=pow(.5+.5*sin(time*(.8+k.y)+s),1.6);b=mix(.12+.88*b,1.,e*.8);
  vec4 mv=viewMatrix*vec4(p,1.);float d=-mv.z;gl_Position=projectionMatrix*mv;soft=smoothstep(3.2,1.,d);
  gl_PointSize=clamp(px*(.075+.07*k.y+soft*.05)*1.8/max(d,.1),3.,px*.16)*step(.45,d);
  c=mix(vec3(.6,.95,.13),vec3(1.05,.78,.2),step(.6,k.y))*b*mix(1.15,.3,soft);}`,
 fragmentShader:`varying vec3 c;varying float soft;void main(){float r=length(gl_PointCoord-.5)*2.;
  float core=smoothstep(.34,.2,r)*1.25+pow(max(0.,1.-r),2.)*.4,disc=smoothstep(.82,.55,r)*.75+smoothstep(1.,.5,r)*.2;gl_FragColor=vec4(c*mix(core,disc,soft),1.);}`}))
 m.frustumCulled=false;m.renderOrder=5;scene.add(m);return un.rise
}
