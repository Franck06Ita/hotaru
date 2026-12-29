// Pini potati a nuvola e ciliegi piangenti
import * as T from './three.module.min.js'
import {limb,blob,U,COMMON,V} from './motore.js'
const {sin,cos,PI,max,min,sqrt,floor}=Math
let sd=7;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},rr=(a,b)=>a+(b-a)*R()

// Migliaia di ciuffi orientati come la chioma: ombre a campiture morbide, non facce piatte
// Se il computer fatica, si possono togliere foglie a caso senza lasciare rami spogli
const crowns=[];export const thin=k=>{for(const [g,n] of crowns)g.instanceCount=Math.floor(n*k)}
export function leaves(scene,tri,list,colors,sway,soft=false){
 const N=list.a.length/4,mix=(v,s)=>{const o=new Float32Array(v.length);for(let i=0;i<N;i++){const j=ord[i];for(let c=0;c<s;c++)o[i*s+c]=v[j*s+c]}return o},ord=Array.from({length:N},(_,i)=>i);for(let i=N-1;i>0;i--){const j=floor(R()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
 const g=new T.InstancedBufferGeometry();g.instanceCount=N;crowns.push([g,N]);g.setAttribute('position',new T.Float32BufferAttribute(tri.p,3));g.setAttribute('tip',new T.Float32BufferAttribute(tri.t,1))
 g.setAttribute('a',new T.InstancedBufferAttribute(mix(list.a,4),4));g.setAttribute('n',new T.InstancedBufferAttribute(mix(list.n,3),3));g.setAttribute('k',new T.InstancedBufferAttribute(mix(list.k,4),4))
 const C=Object.fromEntries(colors.map((c,i)=>['c'+i,{value:new T.Color(c)}]))
 const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,defines:soft?{SOFT:''}:{},uniforms:{...U,...C},vertexShader:`
 uniform float time;attribute float tip;attribute vec4 a,k;attribute vec3 n;varying vec3 w,o;varying vec3 q;
 void main(){vec3 N=normalize(n),X=normalize(cross(N,abs(N.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),Z=cross(X,N);float c=cos(k.x),s=sin(k.x);
  vec3 p=position*a.w;p=X*(c*p.x-s*p.z)+N*p.y+Z*(s*p.x+c*p.z);float h=a.x*.9+a.z*.7;
  vec3 b=a.xyz;b.xz+=vec2(sin(time*1.05+h)+.4*sin(time*2.4+h*2.),.6*cos(time*.9+h))*(.012+${sway}*pow(k.w,1.4));p.xz+=sin(time*2.6+k.x*9.)*.006*tip;
  w=b+p;o=normalize(N+.35*normalize(p+1e-4));q=vec3(tip,k.y,k.z);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 fragmentShader:`${COMMON} uniform vec3 c0,c1,c2,c3;varying vec3 w,o,q;
 void main(){vec3 N=normalize(o);float l=dot(N,keyDir)+(q.y-.5)*.34-(1.-q.z)*.55;
  vec3 c=mix(c0,c1,smoothstep(-.22,-.14,l));c=mix(c,c2,smoothstep(.3,.38,l));c=mix(c,c3,smoothstep(.74,.8,l)*smoothstep(.25,.7,q.x));
  #ifdef SOFT
  float s=dot(N,keyDir)*.5+.5,ao=q.z*q.z;c=mix(c0,c1,smoothstep(.15,.6,s*ao+.12));c=mix(c,c2,smoothstep(.45,1.,s*ao+(q.y-.5)*.22));c=mix(c,c3,smoothstep(.72,1.05,s*ao+.1*q.y)*q.x*.6);
  c*=mix(vec3(.86,.94,1.08),vec3(1.14,1.05,.82),q.y);
  #endif
  c*=mix(.62,1.,smoothstep(.0,.55,q.x));vec3 v=normalize(cameraPosition-w);
  c+=c3*.35*smoothstep(.72,.8,1.-abs(dot(N,v)))*smoothstep(.0,.2,dot(N,moonDir));
  c+=c2*lampLight(w,N)*1.5;gl_FragColor=vec4(fogged(c,w),1.);}`}))
 m.frustumCulled=false;m.layers.set(1);scene.add(m)
}
// Corteccia in rilievo: solchi lungo il tronco, più profondi in basso
const bark=(a,b)=>(c,x,y,z)=>{const v=sin(y*9+sin(x*13+z*11)*2.4+x*8)*sin(y*3.1+z*9);c.set(a);if(v>.25)c.lerp(new T.Color(b),.75)}
function trunk(pts,radii,deep,seg=30,n=96){
 const g=limb(pts,radii,{seg,n}),p=g.attributes.position,q=g.attributes.normal
 for(let i=0;i<=n;i++)for(let s=0;s<seg;s++){const k=i*seg+s,t=i/n,a=s/seg*2*PI,tw=a+t*2.6,r=radii[min(radii.length-1,floor(t*(radii.length-1)))]
  const d=r*deep*(.55*Math.abs(sin(tw*3.5+sin(t*21)*.7))**.6+.3*sin(tw*8+t*34)+.35*sin(t*62+sin(a*3)*2.2)*sin(a*2+t*15)-.35);p.setXYZ(k,p.getX(k)+q.getX(k)*d,p.getY(k)+q.getY(k)*d,p.getZ(k)+q.getZ(k)*d)}
 g.computeVertexNormals();return g
}
export function makeTrees(scene,f,solids,small){
 const Q=small?.27:1
 // Cupola di foglie: punti su una superficie, orientati verso fuori
 const dome=(L,cx,cy,cz,a,b,c,n,low,size,occ=1,drift=0)=>{for(let i=0;i<n;i++){const y=1-(1+low)*(i+.5)/n,r=sqrt(max(0,1-y*y)),t=i*2.39996+cx*9,dx=cos(t)*r,dz=sin(t)*r,j=rr(.8,1.06);L.a.push(cx+dx*a*j,cy+y*b*j,cz+dz*c*j,size*rr(.8,1.25));const q=V(dx/a,y/b*.7+.25,dz/c).normalize();L.n.push(q.x,q.y,q.z);L.k.push(R()*6.28,R(),min(1,.42+.58*(y+.55)/1.2)*occ,drift)}}
 // ================= PINI =================
 const P={a:[],n:[],k:[]}
 // Pino nero giapponese: palchi di rami irregolari, rametti a ventaglio, ciuffi di aghi rivolti alla luce
 const tuft=(p,n,size,occ)=>{P.a.push(p.x,p.y,p.z,size*rr(.8,1.25)*(Q<1?1.8:1));n.normalize();P.n.push(n.x,n.y,n.z);P.k.push(R()*6.28,R(),occ,.05)}
 const pine=(x,z,h,lean,turn)=>{
  const w=h*.0255,cv=new T.CatmullRomCurve3([[0,-.3,0],[lean*.12,h*.12,.1],[lean*.42,h*.3,-.18],[lean*.5,h*.5,.12],[lean*.86,h*.7,.22],[lean*.8,h*.86,.02],[lean,h,.05]].map(p=>V(x+p[0],p[1],z+p[2])))
  f.add(trunk(cv.getPoints(14).map(p=>p.toArray()),[w*1.35,w,w*.86,w*.72,w*.55,w*.34,w*.1],.2,small?16:26,small?60:120),(c,X,Y,Zz)=>{bark(0x3d2f33,0x66504a)(c,X,Y,Zz);c.lerp(new T.Color(0x7a4a3c),min(.75,max(0,Y/h-.4)*1.5))},{ink:.012})
  for(let i=0;i<7;i++){const a=i*.9+turn,r=rr(1.7,2.9)*w;f.add(trunk([[x+cos(a)*w*.3,w*1.5,z+sin(a)*w*.3],[x+cos(a)*r*.5,w*.42,z+sin(a)*r*.5],[x+cos(a+.3)*r,-.1,z+sin(a+.3)*r]],[w*.55,w*.34,.03],.16,12,14),bark(0x3a2d31,0x5a4642),{ink:.008})}
  const B=26,t0=.36,reach=h*.335
  for(let i=0;i<B;i++){
   const u=(i+R()*.7)/B,t=t0+(1-t0)*u**.92,p=cv.getPoint(min(.995,t)),a=i*2.39996+turn+rr(-.35,.35),L=(reach*(1-u)**.72*(.62+.38*min(1,u*6))+.35)*rr(.68,1.15),rise=L*(-.06+.5*u+rr(-.06,.08)),bend=rr(-.35,.35),dir=(k,y)=>V(p.x+cos(a+bend*k)*L*k,p.y+y,p.z+sin(a+bend*k)*L*k)
   const c=new T.CatmullRomCurve3([p,dir(.3,rise*.18-L*.035),dir(.66,rise*.6-L*.03),dir(1,rise+L*.05)]),br=max(.02,w*.36*(1-u*.7)*sqrt(L/reach))
   f.add(trunk(c.getPoints(6).map(q=>q.toArray()),[br,br*.72,br*.42,.012],.14,small?6:9,small?9:16),bark(0x40302f,0x654a40),{ink:.006})
   const M=small?6:9;for(let j=0;j<M;j++){const k=.26+.74*(j+.5)/M,q=c.getPoint(k),side=j%2?1:-1,b=a+bend*k+side*rr(.45,1.15)*(1.1-k*.55),tl=(L*.36*(1.15-k*.6)+.22)*rr(.75,1.25),e=V(q.x+cos(b)*tl,q.y+tl*rr(.02,.26),q.z+sin(b)*tl)
    f.add(limb([q.toArray(),q.clone().lerp(e,.55).add(V(0,-.02*tl,0)).toArray(),e.toArray()],[max(.012,br*.3),.006],{seg:4,n:4}),0x40302f,{ink:0})
    const n=floor((15+tl*46)*(small?.3:1));for(let g=0;g<n;g++){const v=.18+.86*(g+R())/n,o=q.clone().lerp(e,v),r=.25*(1.15-.45*v)+.05,s=R()*6.28,d=sqrt(R())*r;o.x+=cos(s)*d;o.z+=sin(s)*d;o.y+=rr(-.03,.2)*(1-d/r*.6)
     tuft(o,V(cos(b)*.5*v+cos(s)*.4+rr(-.2,.2),.85+rr(-.15,.25),sin(b)*.5*v+sin(s)*.4+rr(-.2,.2)),1.5,min(1,(.36+.42*k+.3*v*k)*(.62+.38*u)+.1))}}}
  const top=cv.getPoint(1);for(let g=0;g<(small?20:70);g++){const s=R()*6.28,d=R()*.55;tuft(V(top.x+cos(s)*d,top.y+.12-d*.75+rr(0,.15),top.z+sin(s)*d),V(cos(s)*.6,1,sin(s)*.6),1.1,1)}
  solids.push([x,z,w+.32])}
 pine(-9.1,-3.2,11.6,-1.5,.3);pine(-9.3,3.4,13.2,.9,1.4);pine(9.2,3.6,10.8,-1.1,2.2);pine(5.2,8.6,12.6,-.9,.9);pine(-.7,10.1,11.2,1,2.9)
 {const p=[],t=[],m=small?7:9;for(let i=0;i<m;i++){const a=i*2.4,b=.1+1.02*((i*.618)%1),l=.13+.03*sin(i*4),d=V(cos(a)*sin(b),cos(b),sin(a)*sin(b)),w=V(-sin(a),0,cos(a)).multiplyScalar(.0074),e=d.clone().multiplyScalar(l);p.push(-w.x,0,-w.z,w.x,0,w.z,e.x,e.y,e.z);t.push(.25,.25,1)}
  leaves(scene,{p,t},P,[0x0b2022,0x1c4236,0x437050,0x9cbf95],'.1',true)}

 // ================= CILIEGI =================
 const S={a:[],n:[],k:[]}
 const cherry=(x,z,h,s,turn)=>{
  const top=h*.44,base=[[0,-.2,0],[.14,h*.13,.08],[-.08,h*.29,.03],[.05,top,-.04]].map(p=>V(x+p[0]*s,p[1],z+p[2]*s)),cv=new T.CatmullRomCurve3(base)
  f.add(trunk(cv.getPoints(8).map(p=>p.toArray()),[.3*s,.2*s,.17*s,.15*s],.17),bark(0x3f2a38,0x6a4a58),{ink:.012})
  for(let i=0;i<7;i++){const a=i*.9+z,r=rr(.5,.8)*s;f.add(trunk([[x+cos(a)*.1,.26*s,z+sin(a)*.1],[x+cos(a)*r*.5,.13,z+sin(a)*r*.5],[x+cos(a+.25)*r,-.08,z+sin(a+.25)*r]],[.13*s,.08*s,.03],.15,14,16),bark(0x3a2734,0x5e4250),{ink:.008})}
  // ciuffo irregolare: i fiori stanno in una nuvola sfrangiata, illuminata come parte dell'intera chioma
  const mid=V(x,top+.75*s,z)
  const puff=(q,r)=>{const n=floor((22+r*r*250)*Q),ex=rr(.85,1.25),ez=rr(.85,1.25),out=q.clone().sub(mid);out.y*=1.3;const deep=min(1,out.length()/(1.7*s));out.normalize()
   for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,e=sqrt(max(0,1-y*y)),t=i*2.39996+q.x*9,j=.45+.62*R()**.55,dx=cos(t)*e,dz=sin(t)*e;S.a.push(q.x+dx*r*ex*j,q.y+y*r*.66*j,q.z+dz*r*ez*j,rr(.75,1.2)*(Q<1?2.2:1.38));const m=V(dx*.8+out.x*.75,y*.75+.18+out.y*.75,dz*.8+out.z*.75).normalize();S.n.push(m.x,m.y,m.z);S.k.push(R()*6.28,R(),min(1,.35+.3*deep+.4*max(0,j-.45)/.62+.12*y),0)}}
  const strand=(p,len,d)=>{const e=max(1.1,p.y-len),L=p.y-e,n=floor(L*17*Q)+2,ph=R()*6;f.add(limb([[p.x,p.y,p.z],[p.x+d.x*.12,p.y-L*.5,p.z+d.z*.12],[p.x+d.x*.17,e,p.z+d.z*.17]],[.007,.003],{seg:4,n:5}),0x8f5a86,{ink:0})
   for(let i=0;i<n;i++){const t=(i+R())/n,a=i*2.4+ph,r=.05*(1.12-t)*rr(.3,1);S.a.push(p.x+d.x*.17*t+cos(a)*r,p.y-t*L,p.z+d.z*.17*t+sin(a)*r,rr(.8,1.1)*(1-.42*t)*(Q<1?1.7:1.2));const q=V(cos(a)*.5+d.x,.4,sin(a)*.5+d.z).normalize();S.n.push(q.x,q.y,q.z);S.k.push(R()*6.28,R(),.8+.2*(1-t),t*min(1,L/1.4))}}
  const T0=cv.getPoint(1)
  for(let i=0;i<9;i++){const a=i*2.39996+turn,inner=i<3,l=(inner?rr(.7,1.0):rr(1.7,2.35))*s,up=(inner?rr(1.35,1.7):rr(.55,1.1))*s,d=V(cos(a),0,sin(a)),o=T0.clone().add(V(d.x*.06,-rr(0,.3),d.z*.06))
   const c=new T.CatmullRomCurve3([o,V(o.x+cos(a+.3)*l*.28,o.y+up*.5,o.z+sin(a+.3)*l*.28),V(o.x+cos(a-.1)*l*.66,o.y+up*.92,o.z+sin(a-.1)*l*.66),V(o.x+d.x*l,o.y+up,o.z+d.z*l)])
   f.add(trunk(c.getPoints(7).map(q=>q.toArray()),[.11*s,.075*s,.045*s,.016*s],.14,12,30),bark(0x3f2a38,0x634654),{ink:.008})
   for(let j=0;j<5;j++){const q=c.getPoint(.5+j*.125);q.x+=rr(-.16,.16)*s;q.y+=rr(.02,.24)*s;q.z+=rr(-.16,.16)*s;puff(q,rr(.24,.38)*s)}
   for(let j=0;j<5;j++){const q=c.getPoint(.42+j*.14),b=a+(j%2?1:-1)*rr(.7,1.35),r=rr(.55,1)*s,e=V(q.x+cos(b)*r,q.y+rr(.05,.5)*s,q.z+sin(b)*r),m=q.clone().lerp(e,.5).add(V(0,.09,0));f.add(limb([q.toArray(),m.toArray(),e.toArray()],[.05*s,.03*s,.01*s],{seg:7,n:8}),0x3f2a38,{ink:.005})
    puff(e,rr(.26,.4)*s);puff(m.clone().add(V(rr(-.12,.12),.12*s,rr(-.12,.12))),rr(.2,.3)*s)
    if(!inner)for(let g=0;g<3;g++)strand(e.clone().add(V(rr(-.3,.3)*s,-.08,rr(-.3,.3)*s)),rr(.35,1.7)*s,d)}
   if(!inner)for(let g=0;g<5;g++)strand(c.getPoint(1).add(V(rr(-.35,.35)*s,-.08,rr(-.35,.35)*s)),rr(.6,2.1)*s,d)}
  solids.push([x,z,.62])}
 cherry(8.9,-2.6,7.2,1.62,.4);cherry(-5.4,7.6,7.8,1.75,1.7)
 // un ciuffo = quattro fiorellini a cinque petali, sparsi e girati ognuno a modo suo
 {const p=[],t=[];for(let b=0;b<4;b++){const u=b*2.1,q=b?.046:0,o=V(cos(u)*q,.012*cos(b*4),sin(u)*q),n=V(cos(u)*.75*(b?1:0),1,sin(u)*.75*(b?1:0)).normalize(),X=V(1,0,0).cross(n).normalize(),Z=X.clone().cross(n);
  for(let i=0;i<5;i++){const a=i*1.2566+b,D=(e,r,y)=>o.clone().addScaledVector(X,cos(e)*r).addScaledVector(Z,sin(e)*r).addScaledVector(n,y),c=D(a,0,0),l=D(a-.5,.03,.011),r=D(a+.5,.03,.011);p.push(c.x,c.y,c.z,l.x,l.y,l.z,r.x,r.y,r.z);t.push(.2,1,.85)}}
  leaves(scene,{p,t},S,[0x7e4a92,0xc673ae,0xf0a5cb,0xffdcec],'.15')}
}
