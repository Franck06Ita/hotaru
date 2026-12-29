// Mazzo di rose blu, incartato e posato a terra davanti a lei
import * as T from './three.module.min.js'
import {Forge,limb,V} from './motore.js'
const {sin,cos,PI,abs,max,min}=Math

// Un petalo a coppa: r raggio alla base, open apertura, h altezza, half mezza ampiezza, curl bordo rovesciato
function petal(a0,r,open,h,half,curl){
 const N=10,M=8,P=[],I=[]
 for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const v=i/M,u=j/N*2-1,w=half*(.45+.55*sin(min(1,v*1.25)*PI/2))*(v>.8?1-((v-.8)/.2)**2*.28:1),a=a0+u*w,R=r+open*v**1.5+curl*max(0,(v-.72)/.28)**2-.004*u*u,y=h*(v-.13*u*u*v)-curl*.7*max(0,(v-.72)/.28)**2;P.push(sin(a)*R,y,cos(a)*R)}
 for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+1,c=a+N+1,d=c+1;I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g
}
export function makeRoses(scene,x,y,z,yaw){
 const f=new Forge(),deep=new T.Color(0x101c78),mid=new T.Color(0x3f6bf2),edge=new T.Color(0xb4d0ff)
 const root=new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,-(PI/2-.32),'YXZ')),V(1.05,1.05,1.05)),up=V(0,1,0),tmp=new T.Matrix4()
 const rose=(d,k,turn)=>{f.M.copy(root).multiply(tmp.compose(d.clone().multiplyScalar(.2).add(V(0,.2,0)),new T.Quaternion().setFromUnitVectors(up,d).multiply(new T.Quaternion().setFromAxisAngle(up,turn)),V(k,k,k)))
  const layers=[[3,.003,.004,.062,1.35,.001],[3,.009,.007,.063,1.15,.004],[4,.014,.014,.06,1.0,.008],[5,.018,.026,.052,.84,.012],[6,.02,.04,.04,.7,.015]]
  layers.forEach(([n,r,open,h,half,curl],L)=>{for(let i=0;i<n;i++)f.add(petal(i/n*2*PI+L*.9,r,open,h,half,curl),(c,px,py)=>{const t=py/h;c.copy(deep).lerp(mid,min(1,max(0,t*1.5-.35))*(.72+.28*(i%2)));if(t>.84)c.lerp(edge,min(.85,(t-.84)*6.5))},{ink:.0017})})
  for(let i=0;i<5;i++){const a=i*1.2566;f.add(limb([[0,-.006,0],[sin(a)*.026,.002,cos(a)*.026],[sin(a)*.05,-.008,cos(a)*.05]],[.004,.008,.0008],{seg:6,n:6,flat:.4}),0x3f7d58,{ink:.0015})}}
 rose(V(0,1,0),1.02,0)
 for(let i=0;i<5;i++){const a=i/5*2*PI+.3;rose(V(sin(a)*sin(.46),cos(.46),cos(a)*sin(.46)),.98-.04*(i%2),i)}
 for(let i=0;i<8;i++){const a=i/8*2*PI;rose(V(sin(a)*sin(.93),cos(.93),cos(a)*sin(.93)),.92+.05*(i%2),i*1.7)}
 f.M.copy(root)
 // foglie e fiorellini bianchi
 for(let i=0;i<11;i++){const a=i/11*2*PI+.2,k=i%2;f.add(limb([[sin(a)*.08,.25,cos(a)*.08],[sin(a)*.165,.315+.02*k,cos(a)*.165],[sin(a)*.235,.32+.05*k,cos(a)*.235]],[.006,.027,.001],{seg:8,n:10,flat:.16}),k?0x3f7d58:0x2d6450,{ink:.0022})}
 for(let i=0;i<26;i++){const q=k=>{const v=sin(i*k+7)*4375.5;return v-Math.floor(v)},a=q(12.9)*2*PI,t=.2+.8*q(78.2)**.7,R=.243+.016*q(37.7);f.add(new T.SphereGeometry(.0075,8,6),0xf7f4ff,{at:[sin(a)*sin(t)*R,.2+cos(t)*R,cos(a)*sin(t)*R],ink:.0016})}
 // carta: due fogli svasati dal bordo mosso
 for(const [R,top,col,ph,n] of [[.172,.31,0x9db8f4,0,9],[.158,.275,0xf3eef8,1.1,7]]){const pts=[];for(let i=0;i<=14;i++){const t=i/14;pts.push(new T.Vector2(.024+(R-.024)*t**1.25,.075+(top-.075)*t))}
  const g=new T.LatheGeometry(pts,90),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),a=Math.atan2(X,Z),t=(Y-.075)/(top-.075),m=1+.085*t*t*sin(a*n+ph);p.setXYZ(i,X*m,Y+.022*t*t*sin(a*n*.5+ph+.6)*cos(a*3),Z*m)}
  g.computeVertexNormals();f.add(g,col,{ink:.004})}
 f.add(new T.LatheGeometry([[.05,-.035],[.042,.0],[.026,.065],[.026,.085]].map(q=>new T.Vector2(...q)),40),0xf3eef8,{ink:.004})
 for(let i=0;i<9;i++){const a=i*2.4,r=.008+.022*((i*.618)%1);f.add(limb([[sin(a)*r,.05,cos(a)*r],[sin(a)*r*1.7,-.075-.02*(i%3),cos(a)*r*1.7]],[.0046,.0046],{seg:6,n:2}),0x3a7050,{ink:.0018})}
 // nastro dorato con fiocco, rivolto verso l'alto
 f.add(new T.CylinderGeometry(.031,.031,.024,28),0xe0ad4c,{at:[0,.076,0],ink:.003})
 for(const s of [-1,1])f.add(limb([[-.03,.076,0],[-.05,.1,s*.04],[-.056,.082,s*.075],[-.046,.058,s*.042],[-.03,.074,0]],[.005,.012,.013,.006],{seg:8,n:20,flat:.4}),0xe0ad4c,{ink:.0026}).add(limb([[-.03,.074,0],[-.046,.03,s*.028],[-.04,-.03,s*.05]],[.005,.011,.011],{seg:8,n:12,flat:.3}),0xc9923a,{ink:.0026})
 f.add(new T.SphereGeometry(.0125,12,10),0xe0ad4c,{at:[-.036,.076,0],ink:.0026})
 scene.add(f.build())
}
