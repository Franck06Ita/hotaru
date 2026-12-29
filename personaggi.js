// I due sposi, visti mentre guardano le stelle. Costruiti rivolti verso +z.
import * as T from './three.module.min.js'
import {Forge,loft,limb,rr,V} from './motore.js'

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export {canvasTex}
const {sin,cos,PI,abs,max,min,sign,hypot,atan2}=Math,H=.25 // altezza della testa
const mixC=(c,a,b,k)=>c.set(a).lerp(new T.Color(b),max(0,min(1,k)))

// ================= VISO =================
const SKIN={her:'#fde6dc',him:'#f7d9c8'},SHADE={her:'#e9b3b4',him:'#d9a49b'}
function face(her,shut){return canvasTex(1024,1024,g=>{
 const X=x=>512+x/.9*1024,Y=y=>(1-y)*1024,id=her?'her':'him'
 g.fillStyle=SKIN[id];g.fillRect(0,0,1024,1024);g.lineCap='round';g.lineJoin='round'
 // ombra della frangia, a bordo netto
 g.fillStyle=SHADE[id];g.globalAlpha=.75;g.beginPath();g.moveTo(0,0);g.lineTo(1024,0);g.lineTo(1024,Y(.36));g.lineTo(X(.33),Y(.4));const teeth=her?[[.29,.42],[.2,.455],[.12,.43],[.03,.46],[-.05,.43],[-.14,.455],[-.22,.43],[-.3,.42]]:[[.3,.47],[.21,.52],[.15,.47],[.07,.53],[-.01,.475],[-.09,.53],[-.18,.48],[-.25,.52],[-.31,.47]];for(const [x,y] of teeth)g.lineTo(X(x),Y(y));g.lineTo(X(-.33),Y(.4));g.lineTo(0,Y(.36));g.fill();g.globalAlpha=1
 for(const s of [-1,1]){
  g.save();g.translate(X(s*.17),Y(.378));g.scale(s*(her?1:1.06),her?.96:1.1)
  // guance
  const b=g.createRadialGradient(34,118,4,34,118,78);b.addColorStop(0,her?'#f58a8f88':'#ee958855');b.addColorStop(1,'#f58a8f00');g.fillStyle=b;g.fillRect(-60,30,190,170)
  if(her){g.strokeStyle='#e8707c99';g.lineWidth=4;for(const x of [10,32,54]){g.beginPath();g.moveTo(x+7,104);g.lineTo(x-5,126);g.stroke()}}
  const k=her?1:.74
  if(shut){
   g.strokeStyle='#241420';g.lineWidth=her?13:12;g.beginPath();g.moveTo(-82,8);g.quadraticCurveTo(0,64*k+8,92,-4);g.stroke();g.lineWidth=7;for(const [x,y,u,v] of her?[[92,-4,116,4],[74,16,96,32],[50,30,66,50]]:[[92,-4,108,-2]]){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
  }else{
   const eye=()=>{g.beginPath();if(her){g.moveTo(-84,22);g.bezierCurveTo(-70,-46,-24,-84,22,-84);g.bezierCurveTo(68,-82,96,-44,98,-4);g.bezierCurveTo(92,46,56,80,8,82);g.bezierCurveTo(-42,82,-76,58,-84,22)}else{g.moveTo(-88,20);g.bezierCurveTo(-60,-38,-10,-58,30,-56);g.bezierCurveTo(68,-52,94,-30,102,-6);g.bezierCurveTo(88,36,50,58,8,60);g.bezierCurveTo(-40,60,-74,44,-88,20)}}
   eye();g.fillStyle='#fffaf8';g.fill();g.save();g.clip()
   const rx=her?67:56,ry=her?84:68,cy=her?2:-2,ir=g.createLinearGradient(0,cy-ry,0,cy+ry);for(const [o,c] of her?[[0,'#2b1420'],[.42,'#7a3540'],[.75,'#cf7a5a'],[1,'#ffd09a']]:[[0,'#0e1430'],[.42,'#2c437c'],[.75,'#5f8fcc'],[1,'#c0ecff']])ir.addColorStop(o,c)
   g.fillStyle='#1c0e18';g.beginPath();g.ellipse(8,cy,rx+5,ry+5,0,0,7);g.fill();g.fillStyle=ir;g.beginPath();g.ellipse(8,cy,rx-2,ry-2,0,0,7);g.fill()
   g.fillStyle=her?'#ffe2b855':'#d8f4ff55';g.beginPath();g.ellipse(8,cy+ry*.52,rx*.6,ry*.3,0,0,7);g.fill()
   g.fillStyle='#120812';g.beginPath();g.ellipse(8,cy-4,rx*.42,ry*.46,0,0,7);g.fill()
   g.fillStyle='#fff';g.beginPath();g.ellipse(8-s*24,cy-ry*.4,her?19:14,her?24:17,s*.3,0,7);g.fill();g.beginPath();g.ellipse(8+s*26,cy+ry*.42,8,10,0,0,7);g.fill()
   // ombra della palpebra
   g.globalAlpha=.42;g.fillStyle='#5b3a6a';g.beginPath();g.moveTo(-120,-120);g.lineTo(140,-120);g.lineTo(140,-20*k);g.quadraticCurveTo(20,-74*k,-120,20*k);g.fill();g.globalAlpha=1;g.restore()
   // ciglia superiori, linea piena che si ingrossa verso l'esterno
   g.fillStyle='#201019';g.beginPath()
   if(her){g.moveTo(-94,34);g.bezierCurveTo(-80,-52,-28,-96,24,-96);g.bezierCurveTo(74,-94,104,-58,108,-20);g.lineTo(134,-34);g.lineTo(118,-4);g.lineTo(132,-2);g.lineTo(104,18);g.bezierCurveTo(98,-36,66,-70,22,-74);g.bezierCurveTo(-24,-74,-66,-34,-94,34)}
   else{g.moveTo(-100,32);g.bezierCurveTo(-70,-44,-14,-72,32,-70);g.bezierCurveTo(76,-66,106,-40,122,-14);g.lineTo(104,10);g.bezierCurveTo(90,-20,64,-40,28,-43);g.bezierCurveTo(-14,-44,-64,-20,-100,32)}g.fill()
   g.strokeStyle='#5c3440';g.lineWidth=4.5;g.beginPath();g.moveTo(24,her?84:63);g.quadraticCurveTo(72,her?76:56,94,her?36:22);g.stroke()
   g.lineWidth=4;g.strokeStyle='#8a5358';g.beginPath();g.moveTo(-46,her?-94:-74);g.quadraticCurveTo(22,her?-124:-98,92,her?-78:-62);g.stroke()
  }
  // sopracciglia
  g.fillStyle=her?'#5a3440':'#1d1826';g.beginPath();if(her){g.moveTo(-58,-138);g.quadraticCurveTo(20,-172,98,-134);g.quadraticCurveTo(20,-160,-58,-138)}else{g.moveTo(-72,-112);g.quadraticCurveTo(24,-146,110,-108);g.quadraticCurveTo(26,-128,-70,-96)}g.fill();g.restore()
 }
 // naso e bocca: pochi tratti
 g.fillStyle=her?'#e79a92':'#cf8c7e';g.beginPath();g.moveTo(X(.004),Y(.262));g.quadraticCurveTo(X(.022),Y(.25),X(.014),Y(.24));g.lineTo(X(-.012),Y(.243));g.fill()
 if(her){g.fillStyle='#cf2f42';g.beginPath();g.moveTo(X(-.05),Y(.162));g.quadraticCurveTo(X(-.02),Y(.178),X(0),Y(.169));g.quadraticCurveTo(X(.02),Y(.178),X(.05),Y(.162));g.quadraticCurveTo(X(0),Y(.122),X(-.05),Y(.162));g.fill();g.fillStyle='#ffb9b9';g.beginPath();g.ellipse(X(.004),Y(.147),12,4,0,0,7);g.fill();g.strokeStyle='#8c1f30';g.lineWidth=4;g.beginPath();g.moveTo(X(-.066),Y(.176));g.quadraticCurveTo(X(0),Y(.14),X(.066),Y(.176));g.stroke()}
 else{g.strokeStyle='#8a4640';g.lineWidth=6;g.beginPath();g.moveTo(X(-.064),Y(.158));g.quadraticCurveTo(X(.004),Y(.136),X(.074),Y(.17));g.stroke();g.strokeStyle='#d9a49b';g.lineWidth=5;g.beginPath();g.moveTo(X(-.02),Y(.112));g.lineTo(X(.02),Y(.112));g.stroke()}
})}
// Profilo della testa: [y, mezza larghezza, fronte, retro] in unità di H, mento a 0
const HEAD=[[0,.03,.3,.22],[.022,.085,.338,.15],[.07,.15,.362,.07],[.13,.22,.374,.0],[.2,.288,.386,-.09],[.28,.343,.383,-.2],[.37,.378,.383,-.3],[.47,.396,.386,-.37],[.6,.402,.378,-.41],[.74,.375,.335,-.4],[.86,.3,.25,-.34],[.95,.18,.12,-.22],[1,.02,-.03,-.07]]
function headGeo(her){
 const N=76,M=64,P=[],U=[],I=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
 for(let i=0;i<=M;i++){const f=i/M*(HEAD.length-1),k=min(HEAD.length-2,Math.floor(f)),t=f-k,R=j=>HEAD[max(0,min(HEAD.length-1,j))],q=[0,1,2,3].map(e=>cr(R(k-1)[e],R(k)[e],R(k+1)[e],R(k+2)[e],t))
  for(let j=0;j<=N;j++){const a=j/N*2*PI-PI,s=sin(a),c=cos(a),jaw=q[0]<.4&&!her?1.035:1;let x=sign(s)*abs(s)**.9*q[1]*jaw,z=(q[2]+q[3])/2+sign(c)*abs(c)**.9*(q[2]-q[3])/2,y=q[0]
   if(c>0){const e=(a,b,r1,r2)=>Math.exp(-(((x-a)/r1)**2)-(((y-b)/r2)**2));z+=.05*e(0,.258,.03,.032)+.018*e(0,.33,.022,.08)-.016*e(.17,.4,.1,.07)-.016*e(-.17,.4,.1,.07)+.016*e(0,.158,.06,.03)}
   P.push(x*H,y*H,z*H);U.push((c<0?sign(s||1)*(2*q[1]-abs(x)):x)/.9+.5,y)}}
 for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g
}

// ================= CAPELLI =================
const HC=V(0,.55*H,-.015*H),HR=V(.425*H,.468*H,.44*H)
const on=(az,el,l=0)=>V(sin(az)*cos(el),sin(el),cos(az)*cos(el)).multiply(HR).multiplyScalar(1+l).add(HC)
// Ciocca piatta e bombata, appoggiata alla testa e rastremata in punta
function clump(pts,width,th,center=HC,n=18){
 const cv=new T.CatmullRomCurve3(pts),P=[],I=[],S=9
 for(let i=0;i<=n;i++){const t=i/n,p=cv.getPoint(t),d=cv.getTangent(t),N=p.clone().sub(center);N.addScaledVector(d,-N.dot(d)).normalize();const B=d.clone().cross(N),w=width(t)
  for(let j=0;j<S;j++){const a=j/S*2*PI,q=p.clone().addScaledVector(B,cos(a)*w).addScaledVector(N,sin(a)*(sin(a)>0?th:th*.3)*min(1,w/.012));P.push(q.x,q.y,q.z)}}
 for(let i=0;i<n;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;I.push(a,a+S,b,b,a+S,b+S)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g
}
const taper=(w,a=.55,e=1.35)=>t=>w*(t<.3?a+(1-a)*sin(t/.3*PI/2):max(.0,1-((t-.3)/.7)**e))+.0004
const hairColor=(base,mid,hi,y0)=>(c,x,y,z)=>{const a=atan2(x,z),w=y0*H+.012*H*sin(a*17)+.016*H*sin(a*7+1);c.set(y>w&&y<w+.05*H?hi:y>w-.028*H&&y<w+.085*H?mid:base)}

function hisHair(h){
 const K=hairColor(0x1c1a2a,0x2d3152,0x6478ba,.8),K2=hairColor(0x15131f,0x20223a,0x3c4878,.8),o={ink:.0032}
 h.add(new T.SphereGeometry(1,40,26,0,2*PI,0,1.78),K2,{at:HC.toArray(),rot:[-.56,0,0],scale:HR.toArray(),ink:0})
 const strand=(az,end,out,w,tw,th=.012,k=K,top=1.32)=>h.add(clump([on(az*.96+.04,top,.075),on(az,.95,.125),on(az+tw*.2,.5,.085),on(az+tw*.6,(end+.45)*.35,.065+out*.25),on(az+tw,end,.05+out)],taper(w*H),th),k,o)
 const J=(k,n)=>.5*sin(k*2.4+n)+.5*sin(k*5.1+n*3) // irregolarità ripetibile
 for(let i=0;i<13;i++)strand(1.9+i/12*2.48,-1.0-.14*J(i,1)-.1*sin(i/12*PI),-.14+.05*(i%3),.075,.16*J(i,2),.01,K2,1.1)
 for(let i=0;i<14;i++)strand(1.42+(i+.5)/14*3.44,-.52+.2*J(i,3),-.06+.1*(i%2),.09,.3*J(i,4),.012,i%3?K:K2)
 for(let i=0;i<12;i++)strand(1.2+(i+.5)/12*3.88,-.2+.22*J(i,5),.1+.16*(i%3===0),.088,.4*J(i,6),.013)
 for(let i=0;i<9;i++)strand(1.0+(i+.5)/9*4.28,.2+.2*J(i,7),.24+.14*(i%2),.078,.5*J(i,8),.013)
 for(const s of [-1,1]){strand(s*1.3,-.72,.0,.06,-s*.12);strand(s*1.12,-.5,.04,.055,-s*.14);strand(s*1.5,-.56,.12,.07,s*.2)}
 // frangia con la riga di lato
 for(const [az,end,w,tw,o2] of [[-.98,-.42,.066,-.1,.05],[-.8,-.2,.07,-.2,.09],[-.58,-.33,.082,-.16,.05],[-.36,-.12,.066,-.2,.1],[-.2,-.34,.078,-.1,.05],[.0,-.16,.06,-.16,.09],[.12,-.36,.07,.02,.06],[.3,-.14,.07,.16,.1],[.5,-.3,.084,.14,.05],[.74,-.12,.066,.2,.1],[.92,-.38,.07,.1,.06]])strand(az,end,o2,w,tw,.011)
 for(const [az,tw,l] of [[2.7,.5,.24],[3.7,-.6,.2],[-.5,.6,.18],[1.9,.4,.2]])h.add(clump([on(az,1.35,.03),on(az+tw*.4,1.02,.15),on(az+tw,.8,l)],taper(.032*H),.004),K,o)
}
const flower=(h,at,rot,k,petal,n=6)=>{const old=h.M.clone();h.M.multiply(new T.Matrix4().compose(V(...at),new T.Quaternion().setFromEuler(new T.Euler(...rot,'YXZ')),V(k,k,k)))
 for(const [r,z,sc,m] of [[.022,0,1,n],[.012,.008,.7,n-1]])for(let i=0;i<m;i++){const a=i/m*6.283+z*60;h.add(new T.SphereGeometry(1,10,8),petal,{at:[cos(a)*r,sin(a)*r,z],rot:[0,0,a],scale:[.017*sc,.013*sc,.006],ink:.0022})}
 h.add(new T.SphereGeometry(.0075,10,8),GOLD,{at:[0,0,.015],ink:.002});h.M.copy(old)}
const GOLD=0xe0ad4c,RED=0xc01a28
function herHair(h){
 const B=0x4a2b38,K=hairColor(B,0x74465a,0xc98f9e,.8),D=0x3a2230,o={ink:.003}
 h.add(new T.SphereGeometry(1,40,26,0,2*PI,0,1.8),D,{at:HC.toArray(),rot:[-.56,0,0],scale:HR.toArray(),ink:0})
 // capelli pettinati verso lo chignon
 const bun=V(0,.5*H,-.6*H),E=V(0,-.12,-1).normalize(),comb=(az,el,w,l=.05)=>{const a=V(sin(az)*cos(el),sin(el),cos(az)*cos(el)),pts=[];for(let i=0;i<=5;i++){const t=i/5,d=a.clone().lerp(E,t*.93).normalize();pts.push(d.multiply(HR).multiplyScalar(1.01+l*sin(t*PI)**.7+.015).add(HC))}h.add(clump(pts,t=>w*H*(.75+.35*sin(t*PI)-.35*t),.011),K,o)}
 for(let i=0;i<11;i++){const az=-1.25+i*.25;comb(az,.86-.12*abs(az),.088,.07)}
 for(const s of [-1,1]){for(const [az,el] of [[1.35,.34],[1.5,.08],[1.68,-.16],[1.95,-.38],[2.25,-.56],[2.6,-.68],[2.95,-.72]])comb(s*az,el,.082,.055)}
 // chignon a spirale
 h.add(new T.SphereGeometry(1,28,20),K,{at:bun.toArray(),scale:[.19*H,.19*H,.15*H],ink:.003})
 for(let k=0;k<3;k++){const pts=[];for(let i=0;i<=12;i++){const a=i/12*2*PI*.92+k*2.1,r=(.185-.062*k)*H;pts.push(bun.clone().add(V(cos(a)*r,sin(a)*r,(-.05-.075*k+.03*cos(a*2+k))*H)))}h.add(clump(pts,t=>(.082-.012*k)*H*sin(PI*min(1,max(0,t*.94+.03)))**.45,.02,bun.clone().add(V(0,0,.12*H)),34),(c,x,y)=>c.set(y>.6*H+.01*H*sin(x*300)?0xb57e90:y>.52*H?0x74465a:B),o)}
 // frangia morbida
 for(const [az,end,w,tw] of [[-1.0,-.4,.08,-.1],[-.8,-.22,.11,-.1],[-.52,-.14,.125,-.08],[-.24,-.17,.1,-.03],[-.02,-.11,.12,.04],[.24,-.18,.115,-.02],[.5,-.13,.12,.07],[.78,-.23,.11,.1],[1.0,-.4,.08,.1]])h.add(clump([on(az*.75,1.2,.05),on(az*.9,.85,.1),on(az,.45,.115),on(az+tw*.5,.16,.1),on(az+tw,end,.06)],taper(w*H,.6,3),.012),K,o)
 // ciocche lunghe ai lati del viso
 for(const s of [-1,1]){const P=a=>a.map(([x,y,z])=>V(s*x*H,y*H,z*H));h.add(clump([on(s*1.0,.72,.09),on(s*1.12,.25,.12),...P([[.425,.36,.14],[.4,.12,.15],[.37,-.1,.14],[.39,-.32,.1]])],taper(.062*H,.7),.011,V(0,.3*H,-.1*H),26),K,o);h.add(clump([on(s*1.25,.6,.08),on(s*1.35,.15,.11),...P([[.425,.3,.02],[.41,.1,.05],[.42,-.12,.04]])],taper(.05*H,.7),.01,V(0,.3*H,-.1*H),22),K,o)}
 // ornamenti
 const Q=(x,y,z)=>[x*H,y*H,z*H]
 h.add(new T.CylinderGeometry(.19*H,.19*H,.028*H,30,1,false,-PI/2,PI),GOLD,{at:Q(0,.7,-.52),rot:[-PI/2+.75,0,0],ink:.0025})
 for(let i=-3;i<4;i++)h.add(new T.SphereGeometry(.02*H,8,6),i%2?RED:0xfff0c8,{at:Q(sin(i*.42)*.145,.7+cos(i*.42)*.1,-.555+cos(i*.42)*.095),ink:0})
 for(const s of [-1,1]){h.add(limb([Q(-s*.1,.5,-.62),Q(s*.42,.74,-.56)],[.0032,.0032],{seg:6,n:2}),GOLD,{ink:.002});h.add(new T.SphereGeometry(.05*H,14,10),s>0?RED:0x7fc4b4,{at:Q(s*.43,.745,-.56),ink:.0025})}
 flower(h,Q(.36,.66,-.36),[-.25,2.2,0],1.45,0xd9293a);flower(h,Q(.31,.44,-.5),[.1,2.5,0],1.1,0xfff2f2);flower(h,Q(-.36,.64,-.37),[-.25,-2.2,0],1.2,0xfff2f2);flower(h,Q(-.32,.44,-.49),[.1,-2.5,0],.95,0xd9293a)
 for(let k=0;k<3;k++)for(let i=0;i<9;i++)h.add(new T.SphereGeometry(1,8,6),i<1?GOLD:i<4?0xe2d0fb:0x9278de,{at:Q(.345+k*.045,.32-i*.056-k*.02,-.5+k*.065),scale:.0068-i*.0004,ink:.0016})
 for(const s of [-1,1])h.add(limb([Q(0,.3,-.62),Q(s*.13,.38,-.7),Q(s*.21,.28,-.68),Q(s*.12,.23,-.66),Q(0,.3,-.63)],[.006,.011,.011,.006],{seg:8,n:18,flat:.45}),RED,{ink:.0028}).add(limb([Q(0,.29,-.64),Q(s*.07,.05,-.66),Q(s*.1,-.2,-.62),Q(s*.15,-.42,-.66)],[.006,.011,.012,.01],{seg:8,n:14,flat:.3}),0xa81622,{ink:.0028})
}
function headGroup(her){
 const G=new T.Group(),I=new T.Group(),f=new Forge(),e=new Forge(),sk=SKIN[her?'her':'him'],open=face(her),shut=face(her,true);I.position.z=.012;G.add(I)
 f.add(headGeo(her),0xffffff,{ink:.0042});const F=f.build({map:open,face:true});I.add(F);F.children[0].receiveShadow=false
 for(const s of [-1,1])e.add(new T.SphereGeometry(1,16,12),sk,{at:[s*.4*H,.36*H,-.03*H],rot:[0,s*.45,-s*.12],scale:[.035*H,.095*H,.06*H],ink:.0035});I.add(e.build({face:true}))
 const h=new Forge();her?herHair(h):hisHair(h);I.add(h.build())
 return {G,eyes:v=>{F.children[0].material.uniforms.map.value=v?shut:open}}
}

// ================= VESTI =================
// Mano con le dita, polso nell'origine e dita verso +z
function hand(f,at,rot,s,skin,k=1){
 const old=f.M.clone();f.M.multiply(new T.Matrix4().compose(V(...at),new T.Quaternion().setFromEuler(new T.Euler(...rot,'YXZ')),V(k,k,k)))
 const o={ink:.0028};f.add(limb([[0,0,-.04],[0,.002,.01],[0,-.002,.045]],[.016,.021,.024,.021],{seg:12,n:8,flat:.52}),skin,o)
 for(let i=0;i<4;i++){const x=(i-1.5)*.0112,l=[.036,.043,.041,.032][i];f.add(limb([[x,-.001,.04],[x*1.06,-.001,.045+l*.55],[x*1.06,-.012,.045+l]],[.0066,.0066,.0056,.003],{seg:8,n:7}),skin,o)}
 f.add(limb([[-s*.015,0,.006],[-s*.029,-.003,.03],[-s*.026,-.009,.053]],[.0085,.0078,.0036],{seg:8,n:6}),skin,o);f.M.copy(old)
}
// Manica di kimono: segue il braccio in alto e ricade in basso, un solo pezzo di stoffa
function sleeve(pts,top,drop,wide,{t0=0,t1=1,k=1,floor=.014,n=26}={}){
 const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))),P=[],I=[],S=28,at=(a,t)=>{const x=min(1,t)*(a.length-1),i=min(a.length-2,Math.floor(x));return a[i]+(a[i+1]-a[i])*(x-i)}
 for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n,u=min(1,t),p=cv.getPoint(u),d=cv.getTangent(u);p.addScaledVector(d,(t-u)*.4);const B=V(d.z,0,-d.x).normalize(),a=at(top,u)*k,b=at(drop,u)*k,w=at(wide,u)*k
  for(let j=0;j<S;j++){const q=j/S*2*PI,s=sin(q),c=cos(q),low=s<0?-s:0,o=p.clone().addScaledVector(B,sign(c)*abs(c)**.75*w*(1-.25*low+.09*low*sin(t*15+j)));o.y+=s>0?s*a:-(low**.8)*b*(1-.12*low*sin((1-u)*PI*.5));o.addScaledVector(d,low*-.02*u);o.y=max(floor,o.y);P.push(o.x,o.y,o.z)}}
 for(let i=0;i<n;i++)for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;I.push(a,b,a+S,b,b+S,a+S)}
 for(const [i,f] of [[0,1],[n,0]]){const c=P.length/3;let m=V();for(let j=0;j<S;j++)m.add(V(...P.slice((i*S+j)*3,(i*S+j)*3+3)));m.multiplyScalar(1/S);P.push(m.x,m.y,m.z);for(let j=0;j<S;j++){const a=i*S+j,b=i*S+(j+1)%S;f?I.push(b,a,c):I.push(a,b,c)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g
}
// Coordinate per i tessuti stampati: la schiena è al centro del disegno
function wrapUV(g,W,Hh,cz=-.055){const q=g.attributes.position,uv=[];for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i)-cz,a=atan2(x,-z),b=abs(a)<PI/2?a:sign(a)*(PI-abs(a));uv.push(.5+b*hypot(x,z)/W,q.getY(i)/Hh)}g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}
const cloth=(n,amp,ph=0)=>(a,t)=>1+amp*(1-t)**1.4*(sin(a*n+ph)*.6+.4*sin(a*(n*1.7|0)-ph*2)+.25*sin(a*(n*2.6|0)+ph))
const rep=t=>Object.assign(t,{wrapS:T.MirroredRepeatWrapping,wrapT:T.MirroredRepeatWrapping})
// piega dipinta: tratto pieno che si assottiglia
const crease=(g,c,x0,y0,cx,cy,x1,y1,w)=>{g.fillStyle=c;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(cx-w,cy,x1,y1);g.quadraticCurveTo(cx+w,cy,x0,y0);g.fill()}
const kimonoTex=()=>rep(canvasTex(1024,1024,(g,w)=>{
 const bg=g.createLinearGradient(0,0,0,w);bg.addColorStop(0,'#f1ecf8');bg.addColorStop(.62,'#ece5f5');bg.addColorStop(.86,'#dfc9ea');bg.addColorStop(1,'#c3a5de');g.fillStyle=bg;g.fillRect(0,0,w,w);g.lineCap='round'
 for(const [x0,y0,cx,cy,x1,y1,k] of [[470,120,480,220,455,330,7],[560,130,548,230,575,340,7],[420,640,380,780,330,1000,13],[500,650,496,800,470,1010,11],[590,640,620,790,670,1000,13],[330,690,270,820,200,1000,12],[700,690,760,820,830,1000,12],[545,700,556,850,560,1010,8]])crease(g,'#c9badf',x0,y0,cx,cy,x1,y1,k)
 g.lineWidth=3.2;for(let y=0;y<4;y++)for(let x=-1;x<21;x++){const X=x*52+(y%2)*26,Yy=1012-y*25;g.fillStyle=y%2?'#cdb4e4':'#dac6ec';g.beginPath();g.arc(X,Yy,26,PI,0);g.fill();g.strokeStyle='#c79c4e';for(const r of [25,17,8]){g.beginPath();g.arc(X,Yy,r,PI,0);g.stroke()}}
 const crane=(x,y,s,a,m)=>{g.save();g.translate(x,y);g.rotate(a);g.scale(s*m,s);for(const d of [-1,1]){g.save();g.scale(1,d);for(let i=0;i<8;i++){g.strokeStyle=i>4?'#5a4a86':'#a68fd6';g.lineWidth=11;g.beginPath();g.moveTo(-6+i*2,4);g.quadraticCurveTo(8-i*9,46,24-i*17,112-i*9);g.stroke()}g.restore()}
  g.strokeStyle='#8d7cc0';g.lineWidth=17;g.beginPath();g.moveTo(-34,0);g.lineTo(22,0);g.stroke();g.lineWidth=7;g.strokeStyle='#5a4a86';g.beginPath();g.moveTo(24,0);g.quadraticCurveTo(52,-10,82,2);g.stroke();g.strokeStyle='#c4161f';g.lineWidth=9;g.beginPath();g.moveTo(82,1);g.lineTo(87,2);g.stroke();g.strokeStyle='#c79c4e';g.lineWidth=4;g.beginPath();g.moveTo(-36,-3);g.lineTo(-78,-6);g.moveTo(-36,3);g.lineTo(-78,6);g.moveTo(89,2);g.lineTo(108,6);g.stroke();g.restore()}
 crane(405,770,.72,-.6,1);crane(640,730,.66,-.45,-1);crane(560,880,.6,-.4,1);crane(250,860,.6,-.4,-1);crane(800,850,.6,-.5,1);crane(560,210,.42,-.7,1)
 for(const [x,y,s] of [[500,760,1],[330,850,.8],[470,900,.9],[700,860,1],[600,650,.7],[440,670,.7],[180,780,.9],[880,760,.9],[450,260,.6],[620,300,.6]])for(let i=0;i<5;i++){const a=i*1.257;g.fillStyle=i%2?'#d8586c':'#e8899a';g.beginPath();g.ellipse(x+cos(a)*13*s,y+sin(a)*13*s,12*s,8*s,a,0,7);g.fill()}
}))
const obiTex=()=>rep(canvasTex(512,256,(g,w,h)=>{g.fillStyle='#b01524';g.fillRect(0,0,w,h);for(let x=0;x<9;x++)for(let y=0;y<4;y++){const X=x*64+(y%2)*32,Yy=32+y*64;g.fillStyle='#d8a040';for(let i=0;i<6;i++){const a=i*1.047;g.beginPath();g.ellipse(X+cos(a)*12,Yy+sin(a)*12,8,5,a,0,7);g.fill()}g.fillStyle='#f4dc9a';g.beginPath();g.arc(X,Yy,4.500,0,7);g.fill();g.strokeStyle='#d8a040';g.lineWidth=2;g.beginPath();g.moveTo(X+32,Yy-32);g.lineTo(X+64,Yy);g.lineTo(X+32,Yy+32);g.lineTo(X,Yy);g.stroke()}g.fillStyle='#e6b452';g.fillRect(0,0,w,12);g.fillRect(0,h-12,w,12)}))
const haoriTex=()=>rep(canvasTex(1024,1024,(g,w)=>{
 const bg=g.createLinearGradient(0,0,0,w);bg.addColorStop(0,'#64759a');bg.addColorStop(.55,'#56668b');bg.addColorStop(1,'#3d4a6c');g.fillStyle=bg;g.fillRect(0,0,w,w)
 for(const [x0,y0,cx,cy,x1,y1,k] of [[360,190,410,300,430,470,9],[664,190,614,300,594,470,9],[400,520,380,720,345,1000,14],[470,430,478,700,455,1010,10],[590,430,600,700,620,1010,11],[650,520,680,720,725,1000,14],[300,400,270,680,215,980,13],[735,400,770,680,820,980,13]])crease(g,'#3f4c70',x0,y0,cx,cy,x1,y1,k)
 g.strokeStyle='#34405f';g.lineWidth=4;g.beginPath();g.moveTo(512,60);g.lineTo(512,1024);g.stroke()
 g.lineWidth=3;g.strokeStyle='#8fa0c8';for(let y=0;y<3;y++)for(let x=-1;x<18;x++){const X=x*62+(y%2)*31,Yy=1016-y*30;for(const r of [30,20,10]){g.beginPath();g.arc(X,Yy,r,PI,0);g.stroke()}}
}))

export function makeCouple(scene,deck){
 const him=new T.Group(),her=new T.Group()
 // ---------- LUI: haori ardesia, hakama blu notte
 let f=new Forge();const SL=0x5a6a90,WH=0xeeeaf6,NAVY=0x262c46
 f.add(loft([[0,.33,.39,.14],[.05,.345,.405,.14],[.15,.31,.345,.13],[.235,.25,.25,.09],[.3,.17,.16,.03]],120,(a,t)=>1+.04*(1-t)*sign(sin(a*18))*abs(sin(a*18))**.5),NAVY)
 {const g=wrapUV(loft([[.012,.305,.27,-.09],[.05,.297,.262,-.09],[.18,.258,.205,-.076],[.32,.226,.16,-.06],[.46,.214,.14,-.055],[.58,.212,.13,-.052],[.655,.196,.115,-.05],[.705,.15,.096,-.05],[.742,.094,.079,-.048],[.768,.064,.064,-.045]],96,cloth(6,.07,.6)),.95,.8);const k=new Forge();k.add(g,(c,x,y,z)=>{const w=y<.44?-1:y<.6?.01+(y-.44)*.42:.078;c.set(z>-.035&&abs(x)<w?0x6a6f8c:0xffffff)},{ink:.0085});him.add(k.build({map:haoriTex()}))
  }
 {const y=.598,z=-.189;f.add(new T.TorusGeometry(.026,.003,6,36),WH,{at:[0,y,z],rot:[.06,0,0],ink:0});for(let i=0;i<5;i++){const a=i*1.2566+1.57;f.add(new T.SphereGeometry(1,10,8),WH,{at:[cos(a)*.0118,y+sin(a)*.0118,z],rot:[.06,0,a],scale:[.0088,.0066,.003],ink:0})}}
 for(const s of [-1,1]){const p=[[s*.08,.672,-.052],[s*.2,.61,-.045],[s*.256,.47,-.02],[s*.262,.365,.1],[s*.14,.33,.265]],a=[p,[.035,.056,.066,.062,.054],[.035,.07,.12,.23,.27],[.035,.052,.06,.052,.036]]
  f.add(sleeve(...a),(c,x,y)=>mixC(c,SL,0x3d4a6c,.95-y*2.1),{ink:.0085}).add(sleeve(...a,{t0:.95,t1:1.035,k:.93,n:4}),NAVY,{ink:.004})
  hand(f,[s*.128,.325,.3],[.2,-s*.55,s*.12],s,0xf7d9c8,1.12)}
 for(const [w,c,o] of [[.026,0x171a2b,0],[.014,WH,.017]])f.add(limb([[.01,.44,.098-o*.2],[.075-o*.6,.6,.082],[.074-o,.742+o*.6,-.02],[0,.775+o,-.098+o*.4],[-.074+o,.742+o*.6,-.02],[-.075+o*.6,.6,.082],[-.01,.44,.098-o*.2]],[w*.8,w,w,w,w*.8],{seg:10,n:44,flat:.45}),c,{ink:.0035})
 for(const s of [-1,1])f.add(limb([[s*.055,.445,.098],[s*.02,.425,.122],[0,.43,.126]],[.0045,.0045],{seg:6,n:6}),WH,{ink:.002}).add(limb([[0,.43,.124],[s*.013,.395,.126],[s*.018,.345,.135]],[.0045,.0065],{seg:6,n:6}),WH,{ink:.002})
 f.add(new T.SphereGeometry(.012,12,8),WH,{at:[0,.43,.127],ink:.0025});him.add(f.build())
 const neck=(c,pts,r)=>{const k=new Forge();k.add(limb(pts,r,{seg:18,n:8}),c,{ink:.0032});return k.build({face:true})}
 him.add(neck(0xe9bdae,[[0,.7,-.05],[0,.77,-.036],[0,.87,-.024]],[.056,.043,.042]))
 const hH=headGroup(false);hH.G.position.set(0,.788,-.0);hH.G.scale.setScalar(1.05);him.add(hH.G)
 // ---------- LEI: kimono bianco ricamato, obi rosso e oro con fiocco
 f=new Forge();const W=0xeae3f4
 {const k=new Forge(),tx=kimonoTex()
  k.add(wrapUV(loft([[0,.285,.37,.045],[.035,.292,.378,.045],[.11,.262,.335,.04],[.19,.218,.262,.015],[.26,.168,.172,-.03],[.33,.134,.116,-.05],[.42,.126,.106,-.055],[.51,.142,.109,-.055],[.59,.146,.098,-.055],[.645,.116,.08,-.055],[.685,.072,.066,-.055],[.71,.05,.055,-.048]],110,cloth(8,.075,1)),.95,.72),0xffffff,{ink:.0085})
  // strascico che si apre sul tappeto
  k.add(wrapUV(loft([[0,.43,.34,0],[.014,.425,.335,0],[.034,.32,.27,.06],[.075,.2,.18,.14]],90,cloth(7,.13,2)),1.1,.3,0),(c,x,y,z)=>mixC(c,0xffffff,0xd6b8e8,-z*1.6),{at:[.03,.004,-.3],ink:.0085});her.add(k.build({map:tx}))}
 f.add(loft([[0,.452,.36,0],[.008,.452,.36,0]],90,cloth(7,.13,2)),RED,{at:[.03,.001,-.304],ink:.006}).add(loft([[0,.302,.39,.045],[.012,.302,.39,.045]],80,cloth(8,.075,1)),RED,{ink:.006})
 {const k=new Forge(),tx=obiTex();k.add(wrapUV(loft([[.322,.142,.124,-.052],[.33,.147,.13,-.053],[.4,.141,.124,-.055],[.47,.146,.126,-.055],[.482,.142,.12,-.055]],60),.2,.16),0xffffff,{ink:.006})
  // fiocco sulla schiena
  const loop=s=>{const g=new T.SphereGeometry(1,30,20),p=g.attributes.position,uv=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const u=(x+1)/2,w=.36+.64*sin(min(1,u*1.12)*PI/2);p.setXYZ(i,s*(.008+u*.135),y*.074*w+.016*u,z*.036*(.6+.5*u)-.012*u);uv.push(u*1.1,y*.5+.5)}if(s<0){const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}}g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g}
  for(const s of [-1,1]){k.add(loop(s),0xffffff,{at:[0,.43,-.205],rot:[.1,0,s*.12],ink:.006})
   const q=clump([V(s*.012,.41,-.2),V(s*.04,.32,-.222),V(s*.055,.2,-.25),V(s*.085,.085,-.3)],t=>.026+.022*t,.007,V(0,.3,0),16);const u=[];for(let i=0;i<q.attributes.position.count;i++)u.push((i%9)/9,q.attributes.position.getY(i)*3);q.setAttribute('uv',new T.Float32BufferAttribute(u,2));k.add(q,0xf2e6e6,{ink:.005})}
  k.add(new T.SphereGeometry(1,20,14),0xffffff,{at:[0,.428,-.212],scale:[.03,.04,.03],ink:.005});her.add(k.build({map:tx}))}
 f.add(loft([[.394,.144,.128,-.055],[.4,.148,.132,-.055],[.408,.148,.132,-.055],[.414,.144,.128,-.055]],48),GOLD,{ink:.003}).add(new T.SphereGeometry(.013,12,10),0x7fc4b4,{at:[0,.404,.079],ink:.003})
 for(const s of [-1,1]){const p=[[s*.055,.625,-.056],[s*.145,.572,-.05],[s*.186,.45,-.02],[s*.19,.355,.08],[s*.075,.315,.215]],a=[p,[.032,.046,.054,.05,.042],[.032,.06,.14,.3,.33],[.03,.042,.049,.04,.028]]
  f.add(sleeve(...a),(c,x,y)=>y<.13?mixC(c,0xdcb9e6,0xb58ad6,1-y*7):mixC(c,W,0xdcb9e6,1-(y-.13)*9),{ink:.0085}).add(sleeve(...a,{t0:.94,t1:1.04,k:.93,n:4}),RED,{ink:.004})
  for(const [y,z,k,c] of [[.2,.045,.95,0xe06a7c],[.13,.085,.75,0xf6d9e2],[.085,.03,.7,0xe0ad4c]])flower(f,[s*(.2+.022),y,z],[0,s*1.72,0],k,c,5)
  hand(f,[s*.062,.312,.238],[.42,-s*.95,s*.1],s,0xfde6dc,.92)}
 for(const [w,c,o] of [[.021,0xf6f1fb,0],[.013,RED,.013]])f.add(limb([[.008,.49,.068],[.058-o*.6,.6,.042],[.066-o*.8,.672+o*.7,-.035],[0,.694+o*.9,-.136+o*.8],[-.066+o*.8,.672+o*.7,-.035],[-.058+o*.6,.6,.042],[-.008,.49,.068]],[w*.8,w,w,w,w*.8],{seg:10,n:44,flat:.5}),c,{ink:.0033})
 her.add(f.build(),neck(0xf0c8c2,[[0,.62,-.066],[0,.69,-.05],[0,.78,-.028]],[.05,.034,.033]))
 const rH=headGroup(true);rH.G.position.set(0,.705,.0);rH.G.scale.setScalar(1.02);her.add(rH.G)
 him.position.set(-.37,deck,-11.2);him.rotation.y=PI-.08;him.scale.setScalar(1)
 her.position.set(.37,deck,-11.2);her.rotation.y=PI+.1;her.scale.setScalar(.97)
 scene.add(him,her)
 // Katana riposta e vassoio con le coppe di sakè
 const k=new Forge();const L=[[-.5,0,0],[0,.012,.03],[.55,0,0]]
 k.add(limb(L,[.018,.02,.02,.015],{seg:10,n:16,flat:.7}),0x15101a,{at:[-1.24,deck+.03,-11.3],rot:[0,1.42,0],ink:.006})
 k.add(limb([[-.86,-.02,-.03],[-.52,0,0]],[.017,.017],{seg:8,n:6}),(c,x)=>c.set(sin(x*130)>0?0xd8d2c4:0x1a1522),{at:[-1.24,deck+.032,-11.3],rot:[0,1.42,0],ink:.006})
 const tz=-11.86;k.box(0,deck+.06,tz,.34,.025,.26,0x7c0f18,{ink:.007}).box(0,deck+.03,tz,.2,.05,.14,0x14101a,{ink:.005})
 k.add(new T.LatheGeometry([[.03,0],[.045,.03],[.04,.075],[.014,.105],[.013,.13],[.022,.142]].map(p=>new T.Vector2(...p)),20),0xf2eef4,{at:[.07,deck+.072,tz-.03],ink:.005})
 for(const [x,z] of [[-.08,-.05],[-.04,.06]])k.add(new T.LatheGeometry([[.015,0],[.045,.02],[.05,.028],[.001,.018]].map(p=>new T.Vector2(...p)),20),0xc01820,{at:[x,deck+.072,tz+z],ink:.004})
 scene.add(k.build())
 let near=0,a=false,b=false
 return {him,her,update(t,dt,close){
  near+=((close?1:0)-near)*(1-Math.exp(-dt*1.6))
  const p=sin(t*1.25),q=sin(t*1.1+1)
  him.scale.y=(1+.004*p);her.scale.y=.97*(1+.004*q)
  // lui si volta verso di lei; lei inclina il capo verso di lui
  hH.G.rotation.set(-.2*(1-near)+.02*p,-.62*near,-.04*near);rH.G.rotation.set(-.16*(1-near)+.015*q,.5*near,.13*near+.02)
  const A=(t%5.3)<.14,B=(t+2.1)%4.6<.14;if(A!==a){a=A;hH.eyes(a)}if(B!==b){b=B;rH.eyes(b)}
 }}
}
