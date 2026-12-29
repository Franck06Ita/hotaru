// Cielo dipinto, stelle, lago riflettente, fuochi d'artificio
import * as T from './three.module.min.js'
import {U,COMMON,V,rnd,rr} from './motore.js'

const NOISE=`
varying vec2 u;uniform vec3 moonDir;
float h1(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float wo(vec3 p){vec3 i=floor(p),f=fract(p);float m=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z),d=g+h3(i+g)-f;m=min(m,dot(d,d));}return 1.-sqrt(m);}
float puff(vec3 p){return .56*wo(p)+.28*wo(p*2.2+3.)+.16*wo(p*4.7+9.);}
vec3 hex(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
vec3 cyl(float az,float el){return vec3(sin(az),el,-cos(az));}
float bank(float az,float el,float k){vec3 r=cyl(az,0.);
 float top=mix(.03,.4,pow(fb(r*2.1+k*9.),1.6))*(k<.5?1.:.55);
 return (top-el)*7.+(puff(cyl(az,el)*vec3(9.,10.5,9.)*(k<.5?1.:1.7)+k*5.)-.52)*1.7;}
float mass(float az,float el,float k){vec3 p=cyl(az,el)*vec3(9.,10.5,9.)*(k<.5?1.:1.7)+k*5.;return wo(p)*.62+wo(p*2.2+3.)*.3+wo(p*4.7+9.)*.08;}
`
const PAINT=NOISE+`void main(){
 float az=(u.x-.5)*6.2831853,el=u.y*1.5707963;vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
 float mAz=atan(moonDir.x,-moonDir.z),mEl=asin(moonDir.y),near=exp(-(pow(az-mAz,2.)+pow(el-mEl,2.))*4.),occ=0.;
 vec3 c=mix(hex(86.,82.,158.),hex(38.,48.,122.),smoothstep(0.,.2,el));
 c=mix(c,hex(19.,22.,66.),smoothstep(.12,.55,el));c=mix(c,hex(8.,8.,28.),smoothstep(.45,1.3,el));
 c+=hex(74.,84.,150.)*near*.7;
 // Via Lattea a pennellate
 vec3 ax=normalize(vec3(-.62,.52,.1));float b=dot(d,ax)+(fb(d*3.)-.5)*.34;float band=exp(-b*b*17.);
 float n=fb(d*6.+3.),n2=fb(d*13.);
 c+=band*(hex(92.,72.,178.)*smoothstep(.36,.62,n)*.9+hex(206.,128.,214.)*smoothstep(.5,.72,n)*.75+hex(140.,190.,255.)*smoothstep(.52,.75,n2)*.6);
 c*=1.-.55*exp(-b*b*150.)*smoothstep(.42,.6,n2);
 vec3 sp=d*210.;vec3 sr=h3(floor(sp));float sd=length(fract(sp)-.2-.6*sr);
 c+=vec3(.75,.85,1.)*smoothstep(.17,.0,sd)*step(.9-band*.24,h1(floor(sp)+5.))*(.15+sr.x*.6);
 // Cumuli in tre toni
 for(int q=1;q>=0;q--){float k=float(q);if(el>.62)break;
  float a=bank(az,el,k),m=smoothstep(0.,.05,a);
  vec2 L=normalize(vec2(mAz-az,mEl+.25-el));float g=(mass(az-L.x*.02,el-L.y*.02,k)-mass(az+L.x*.02,el+L.y*.02,k))*-1.;g=-g*.5+.14-a*.035;
  vec3 lo=mix(hex(30.,36.,92.),hex(66.,70.,142.),k*.6),mi=mix(hex(62.,72.,148.),hex(92.,98.,176.),k*.5),hi=mix(hex(142.,156.,222.),hex(226.,214.,240.),near);
  vec3 cc=mix(lo,mi,smoothstep(.0,.05,g));cc=mix(cc,hi,smoothstep(.13,.17,g)*(.55+.45*near));cc=mix(cc,hi*.85,smoothstep(.16,.04,a)*smoothstep(.1,.16,g)*.6*(.35+near));
  cc=mix(cc,hex(98.,92.,168.),exp(-el*15.)*.75);c=mix(c,cc,m*mix(1.,.8,k));occ=max(occ,m);}
 // Monte innevato
 float fz=az-.06,x=abs(fz),h=.235*exp(-x*4.2)*smoothstep(1.1,.35,x);h=min(h,.198+.004*sin(az*190.));
 float jag=vn(vec3(az*45.,1.,2.))*.06+vn(vec3(az*130.,4.,2.))*.022,mm=smoothstep(0.,.0016,h-el);
 float sh=smoothstep(-.004,.004,fz-.03*vn(vec3(el*70.,3.,1.))+.012);
 vec3 fuji=mix(hex(84.,92.,170.),hex(56.,62.,132.),sh),snow=mix(hex(236.,232.,250.),hex(148.,154.,216.),sh);
 fuji=mix(fuji,snow,step(.105+jag,el));fuji=mix(fuji,hex(112.,106.,186.),exp(-el*17.)*.9);
 c=mix(c,fuji,mm);occ=max(occ,mm);
 // Creste e foschia
 for(int i=0;i<4;i++){float k=float(i);vec3 r=cyl(az,0.);
  float r1=fb(r*(3.+k*1.6)+k*11.),hh=(.115-.02*k)*(.12+pow(r1,1.7)*1.45);if(i>1)hh+=.006*vn(r*vec3(260.))+.004*vn(r*vec3(520.));
  float m=smoothstep(0.,.0013,hh-el);vec3 cc=mix(hex(76.,84.,160.),hex(12.,14.,40.),k/3.);
  cc=mix(cc,hex(112.,104.,176.),exp(-el*(20.+k*22.))*(.85-.17*k));c=mix(c,cc,m);occ=max(occ,m);}
 c*=mix(.42,.62,exp(-el*5.))*(1.+near*.35);c+=(h1(vec3(gl_FragCoord.xy,1.))-.5)*.0016;
 gl_FragColor=vec4(sqrt(max(c,0.)),occ);}`

// La luna, dipinta una volta sola: mari, crateri, raggi e una luce perlacea
const LUNA=NOISE+`
float mare(vec2 q,vec2 c,vec2 r){return smoothstep(1.18,.72,length((q-c)/r));}
vec2 pits(vec2 p,float s,float seed){vec2 i=floor(p*s),o=vec2(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=i+vec2(x,y);vec3 h=h3(vec3(g,seed));if(h.z<.42)continue;
  float r=.12+.3*fract(h.z*7.3);vec2 d=p*s-g-.2-.6*h.xy;float l=length(d)/r;o.x+=smoothstep(1.25,1.,l)*smoothstep(.72,1.,l)*(.35+.65*dot(normalize(d+1e-4),vec2(-.6,.8)));o.y+=smoothstep(.95,.6,l);}return o;}
void main(){vec2 p=(u-.5)*2.04;float r2=dot(p,p);if(r2>1.08){gl_FragColor=vec4(0.);return;}
 float z=sqrt(max(0.,1.-r2));vec3 N=vec3(p,z);vec2 s=p/(.55+.45*z);
 vec2 q=p+(vec2(fb(N*4.5),fb(N*4.5+9.))-.5)*.3+(vec2(fb(N*13.),fb(N*13.+5.))-.5)*.1;
 float m=0.;m=max(m,mare(q,vec2(-.30,.42),vec2(.31,.27)));m=max(m,mare(q,vec2(.19,.43),vec2(.2,.18)));m=max(m,mare(q,vec2(.36,.14),vec2(.26,.2)));m=max(m,mare(q,vec2(.70,.30),vec2(.10,.13)));m=max(m,mare(q,vec2(.60,-.08),vec2(.15,.21)));m=max(m,mare(q,vec2(.39,-.23),vec2(.1,.1)));
 m=max(m,mare(q,vec2(-.63,.12),vec2(.25,.44)));m=max(m,mare(q,vec2(-.54,-.40),vec2(.12,.12)));m=max(m,mare(q,vec2(-.20,-.30),vec2(.25,.19)));m=max(m,.7*mare(q,vec2(.0,.75),vec2(.44,.06)));
 float a=fb(N*3.+2.),b=fb(N*9.+4.);
 vec3 hi=mix(hex(255.,250.,232.),hex(246.,226.,206.),smoothstep(.35,.65,a)),lo=mix(hex(176.,164.,208.),hex(142.,136.,190.),smoothstep(.35,.62,b));
 vec3 c=mix(hi,lo,m*(.62+.3*b));c*=.93+.16*(b-.45);
 // crateri: bordo in luce, fondo in ombra
 vec2 k=pits(s,6.,1.)*.8+pits(s,12.,2.)*.65+pits(s,25.,3.)*.45;float rough=mix(1.,.4,m);
 c+=vec3(.2,.18,.14)*max(k.x,0.)*rough;c-=vec3(.14,.13,.08)*max(-k.x,0.)*rough;c*=1.-.09*k.y*rough;
 // crateri giovani con la raggiera
 for(int i=0;i<2;i++){vec3 C=i==0?vec3(-.09,-.69,1.):vec3(-.33,.13,.5);vec2 d=p-C.xy;float l=length(d),g=atan(d.y,d.x);
  float ray=smoothstep(.35,.95,vn(vec3(cos(g)*3.2,sin(g)*3.2,C.x*9.+l*2.))*.7+.5*fb(vec3(cos(g)*4.,sin(g)*4.,l*5.)))*exp(-l/(.36*C.z))*smoothstep(.0,.1,l);
  c+=vec3(.2,.19,.17)*ray;c+=vec3(.25,.23,.2)*smoothstep(.055*C.z+.02,.0,abs(l-.045*C.z-.008))*.7;c*=1.-.1*smoothstep(.04*C.z+.004,.0,l);}
 // volume: bordo più caldo e profondo, perla in alto a sinistra
 float lit=dot(N,normalize(vec3(-.35,.45,.85)));c*=mix(vec3(.62,.52,.62),vec3(1.05,1.03,1.),smoothstep(-.1,.85,lit));c=mix(c,c*vec3(1.05,.9,.74),smoothstep(.25,-1.,p.y)*.55);
 c*=mix(vec3(.72,.62,.74),vec3(1.),smoothstep(0.,.42,z));
 gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),smoothstep(1.,.978,sqrt(r2)));}`

export function makeSky(r,scene,small){
 const W=small?4096:8192,H=W/4,rt=new T.WebGLRenderTarget(W,H,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,anisotropy:4})
 const s=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:PAINT,depthTest:false}))
 q.frustumCulled=false;s.add(q);const cam=new T.Camera(),auto=r.autoClear;r.autoClear=false
 // A strisce, per non bloccare le GPU deboli
 rt.scissorTest=true;for(let i=0;i<16;i++){rt.scissor.set(i*W/16,0,W/16,H);rt.texture.generateMipmaps=i===15;r.setRenderTarget(rt);r.render(s,cam);r.getContext().flush()}
 const mt=new T.WebGLRenderTarget(small?512:1024,small?512:1024,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,anisotropy:4})
 q.material=new T.ShaderMaterial({uniforms:U,vertexShader:q.material.vertexShader,fragmentShader:LUNA,depthTest:false});r.setRenderTarget(mt);r.render(s,cam)
 r.setRenderTarget(null);r.autoClear=auto
 const tex={value:rt.texture}
 const dome=new T.Mesh(new T.SphereGeometry(280,64,40),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{...U,sky:tex,luna:{value:mt.texture}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
 defines:{MR:'.082'},fragmentShader:`${COMMON} uniform sampler2D sky,luna;varying vec3 d;
 float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec3 v=normalize(d);float e=asin(clamp(v.y,-1.,1.));
  vec2 uv=vec2(atan(v.x,-v.z)/6.2831853+.5,clamp(e/1.5707963,.001,.999));vec2 fx=vec2(uv.x<.5?uv.x+1.:uv.x,uv.y);
  // evita la cucitura delle mipmap dietro le spalle
  vec4 t=fwidth(uv.x)<fwidth(fx.x)+1e-6?texture2D(sky,uv):texture2D(sky,fx);vec3 c=t.rgb*t.rgb;
  float a=acos(clamp(dot(v,moonDir),-1.,1.)),o=1.-t.a;
  if(a<.95){vec3 rt=normalize(cross(moonDir,vec3(0.,1.,0.))),up=cross(rt,moonDir);vec2 m=vec2(dot(v,rt),dot(v,up))/MR;float l=length(m);
   vec4 L=texture2D(luna,clamp(m/2.04+.5,0.,1.));float disc=l<1.02?L.a:0.;vec3 M=L.rgb*L.rgb;
   // alone: velo ampio, corona vicina e anello iridescente
   vec3 g=vec3(.42,.42,.72)*.2*exp(-a*4.6)+vec3(.86,.74,.72)*.3*exp(-max(0.,l-1.)*1.15)+vec3(1.,.92,.74)*.34*exp(-max(0.,l-1.)*6.);
   float e=(l-2.75)/.3;g+=.055*(vec3(1.,.55,.45)*exp(-pow(e-.8,2.)*3.)+vec3(.6,1.,.6)*exp(-e*e*3.)+vec3(.5,.55,1.)*exp(-pow(e+.8,2.)*3.));
   float an=atan(m.y,m.x);g*=1.+.16*(vn(vec2(an*5.+time*.03,2.))-.5)*smoothstep(1.,2.5,l);
   c+=g*(1.-disc)*mix(.35,1.,o);c=mix(c,M*1.02,disc*o);
   // veli di nuvole che le passano davanti, orlati d'argento
   vec2 s=vec2(m.x*.33-time*.022,m.y*1.25+.25*sin(m.x*.5));float n=.55*vn(s*1.3)+.28*vn(s*3.1+4.)+.17*vn(s*vec2(6.,7.5)+9.),n2=.55*vn(s*1.3+vec2(-.05,.13))+.28*vn(s*3.1+4.+vec2(-.1,.3))+.17*vn(s*vec2(6.,7.5)+9.);
   float w=smoothstep(.54,.7,n)*exp(-l*l*.035)*smoothstep(1.5,-.9,m.y);vec3 cl=mix(vec3(.10,.095,.27),vec3(.62,.56,.74),clamp(.32*exp(-max(0.,l-.7)*.6)+(n-n2)*3.2*exp(-l*.35),0.,1.));
   c=mix(c,cl,w*.72*o);}
  gl_FragColor=vec4(c,1.);}`}))
 dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome)
 // Stelle vive e luci del paese
 const p=[],k=[],N=small?1500:2600
 for(let i=0;i<N;i++){const y=.05+.95*rnd(),a=rnd()*6.283,q=Math.sqrt(1-y*y);p.push(q*Math.sin(a),y,q*Math.cos(a));const m=rnd()**9;k.push(m,rnd()*40,rnd())}
 for(let i=0;i<420;i++){const g=Math.floor(rnd()*9)*.7+.35,a=g+(rnd()+rnd()-1)*.26,y=.0015+rnd()**2*.016;p.push(Math.sin(a),y,Math.cos(a));k.push(-1,rnd()*40,rnd())}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,3))
 const stars=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,sky:tex},vertexShader:`
 uniform float time,px;uniform vec3 moonDir;uniform sampler2D sky;attribute vec3 k;varying vec3 c;varying float big;
 void main(){vec3 d=normalize(position);float tw=.6+.4*sin(time*(1.+k.z*2.5)+k.y);
  vec4 s=textureLod(sky,vec2(atan(d.x,-d.z)/6.2831853+.5,asin(d.y)/1.5707963),1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+d*270.,1.);big=step(.12,k.x);float z=px/900.;
  if(k.x<0.){gl_PointSize=z*(2.5+4.*k.z);c=vec3(1.5,.68,.24)*(.6+.4*tw);big=0.;}
  else{gl_PointSize=z*(2.4+k.x*34.*(.75+.25*tw));c=mix(vec3(.62,.78,1.25),vec3(1.25,1.,.8),k.z)*(.4+.9*k.x)*mix(.5,1.,tw)*(1.-s.a)*smoothstep(.09,.16,acos(clamp(dot(d,moonDir),-1.,1.)));}}`,
 fragmentShader:`varying vec3 c;varying float big;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float r=length(p);
  float a=mix(smoothstep(1.,.2,r),smoothstep(.2,.05,r)+pow(max(0.,1.-r),2.)*.25+max(0.,1.-r)*(smoothstep(.05,.0,p.x)+smoothstep(.05,.0,p.y))*.8,big);gl_FragColor=vec4(c*a,1.);}`}))
 stars.frustumCulled=false;stars.renderOrder=-9;scene.add(stars)
 // Stelle cadenti: qualcuna sempre, una pioggia durante la dedica
 const rain={value:0},n=38,id=[];for(let i=0;i<n;i++)id.push(i)
 const mg=new T.InstancedBufferGeometry();mg.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,1,-1,0,1,1,0,0,-1,0,1,1,0,0,1,0],3));mg.setAttribute('i',new T.InstancedBufferAttribute(new Float32Array(id),1))
 const met=new T.Mesh(mg,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...U,rain},vertexShader:`
 uniform float time,rain;attribute float i;varying vec2 q;varying float f,big,L;varying vec3 tint;
 float r(float n){return fract(sin(n*12.9898+4.1)*43758.5453);}
 void main(){float solo=step(i,4.5),P=mix(2.3+2.4*r(i),11.+i*2.7,solo),T0=time/P+r(i+50.),c=floor(T0),s=c*37.+i*7.3,D=mix(.75,1.15,r(s+1.)),k=fract(T0)*P/D;
  big=mix(.55,1.25,pow(r(s+2.),2.));float on=step(k,1.)*max(solo,step(r(i+9.)*.9,rain));
  float az=mix(-1.15,.95,r(s+3.)),el=mix(.47,1.1,r(s+4.)),dirn=r(s+5.)<.72?1.:-1.;
  vec3 a=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)),R=normalize(cross(a,vec3(0.,1.,0.))),Up=cross(R,a);float sl=mix(.28,.62,r(s+6.));
  vec3 d=normalize(R*dirn*cos(sl)-Up*sin(sl)),nn=cross(a,d);float len=mix(.3,.52,r(s+7.)),e=1.-pow(1.-k,1.6),tail=.36*big*smoothstep(0.,.4,k)*mix(1.,.6,k);
  float x=e*len+(position.x-1.)*tail+.02*big*position.x;vec3 p=normalize(a+d*x+nn*position.y*.015*big);
  q=vec2(position.x,position.y);L=(tail+.02*big)/(.015*big);f=on*smoothstep(.03,.25,k)*smoothstep(1.,.62,k);tint=mix(vec3(.45,.7,1.6),vec3(1.1,.62,1.5),r(s+8.));
  gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p*268.,1.);if(f<=0.)gl_Position=vec4(2.,2.,2.,1.);}`,
 fragmentShader:`varying vec2 q;varying float f,big,L;varying vec3 tint;void main(){float x=clamp(q.x,.0001,1.),w=abs(q.y);
  float t=pow(x,2.2)*smoothstep(.34*x+.02,.0,w)+.35*pow(x,3.)*exp(-w*w*9.);vec2 h=vec2((x-1.)*L+1.5,q.y*1.15);float hd=exp(-dot(h,h)*7.)*2.4+.6*exp(-dot(h,h)*3.2);
  t*=smoothstep(.9,-.6,h.x);vec3 c=mix(tint*.55,vec3(1.25,1.3,1.5),pow(x,5.))*t*1.5+vec3(1.3,1.25,1.15)*hd;gl_FragColor=vec4(c*f*step(x,.9999),1.);}`}))
 met.frustumCulled=false;met.renderOrder=-8;scene.add(met);return {rain}
}

// Fuochi calcolati interamente dalla GPU
export function makeFireworks(scene){
 const N=170,J=14,p=[],k=[]
 for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996,m=(i%5?1:.52)*(.88+.2*rnd());for(let j=0;j<J;j++){p.push(r*Math.cos(a)*m,y*m,r*Math.sin(a)*m);k.push(i,j/J)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('k',new T.Float32BufferAttribute(k,2))
 const defs=[[-.36,24,0xff5a78,0],[.34,20,0xb79bff,1.5],[0,29,0xffc25a,2.9],[-.2,17,0x86f0c8,4.6],[.2,23,0xff7a4a,6.1]]
 const list=defs.map(([side,height,tint,delay])=>{
  const un={...U,age:{value:-1},height:{value:height},tint:{value:new T.Color(tint)},size:{value:9}}
  const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:un,vertexShader:`
  uniform float age,height,px,size;uniform vec3 tint;attribute vec2 k;varying vec3 c;
  void main(){float u=max(0.,age-1.-k.y*.34),s=1.-exp(-2.1*u);vec3 q=position*size*s;q.y-=1.5*u*u;q.y+=height;
   float f=pow(1.-k.y,2.2);
   if(age<1.){float r=max(0.,age-k.y*.07);q=vec3(sin(r*20.)*.08,height*r*(1.6-.6*r),0.);f*=step(k.x,.5);c=vec3(1.4,.95,.55)*f;}
   else{f*=min(1.,(4.4-age)*.7)*(.7+.3*sin(k.x*9.+age*22.));c=mix(tint,vec3(1.3,1.2,1.),exp(-u*4.)+step(mod(k.x,6.),.5)*.6)*f*1.5;}
   vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=f<.004?0.:max(1.5,px*.42*(.45+.55*f)/-mv.z);}`,
  fragmentShader:'varying vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*smoothstep(1.,.15,r),1.);}'}))
  m.frustumCulled=false;m.visible=false;scene.add(m);return {m,un,side,delay}
 })
 let start=-1,yaw=0
 return {launch(t,y){if(start<0||t-start>7){start=t;yaw=y;return true}return false},
  update(t,asp,on){for(const f of list){const a=t-start-f.delay;f.m.visible=start>=0&&on&&a>=0&&a<4.4;if(!f.m.visible)continue;f.un.age.value=a
   const x=f.side*46*Math.min(asp,1.5);f.m.position.set(x,2,-52).applyAxisAngle(V(0,1,0),yaw)}
   return start>=0&&t-start<10.6},stop(){start=-1}}
}
