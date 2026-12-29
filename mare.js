// Il mare: onde sommate con deriva, riflessi secondo Fresnel, scintillio della luna, schiuma a riva
import * as T from './three.module.min.js'
import {U,COMMON,WATER} from './motore.js'

// Restituisce altezza (x) e pendenza (yz). A ogni passo le creste trascinano quelle più piccole: il moto non si ripete mai uguale
export const SEA=`
vec3 sea(vec2 p,int steps,float soft){
 float a=0.,f=.85,v=1.25,w=1.,H=0.,W=0.,far=smoothstep(17.,62.,length(p));vec2 G=vec2(0.),p0=p;
 for(int i=0;i<24;i++){if(i>=steps)break;
  vec2 d=vec2(sin(a),cos(a));float x=dot(d,p)*f+time*v,e=exp(sin(x)-1.),g=e*cos(x),k=1./(1.+pow(f*soft,2.));
  p-=d*g*w*.3;H+=e*w;G+=d*g*f*w*k;W+=w;w*=.815;f*=1.185;v*=1.075;a+=1232.4;}
 float A=.5+.75*far;vec3 r=vec3((H/W-.47)*A,G*A/W);
 // onde lunghe del largo: tre treni che si incrociano, con la cresta appuntita
 if(far>0.)for(int i=0;i<3;i++){float n=float(i),k=.3+.17*n,b=.35-n*.62;vec2 d=vec2(sin(b),cos(b));float x=dot(d,p0+r.yz*.8)*k-time*(1.15+.34*n)+n*2.1+.6*sin(dot(p0,vec2(-d.y,d.x))*.07+n),e=exp(sin(x)-1.),h=far*(.92-.22*n);r.x+=(e-.47)*h;r.yz+=d*e*cos(x)*k*h/(1.+k*soft*.5);}
 return r;}`

export function makeSea(scene,mirror,small){
 // Griglia polare centrata su chi guarda: fitta vicino, larga all'orizzonte
 const A=small?120:220,R=small?90:170,P=[0,0,0],I=[]
 for(let r=1;r<=R;r++){const d=.25*Math.pow(1300,(r-1)/(R-1))+r*.02;for(let a=0;a<A;a++){const t=a/A*Math.PI*2;P.push(Math.sin(t)*d,0,Math.cos(t)*d)}}
 for(let a=0;a<A;a++)I.push(0,1+a,1+(a+1)%A)
 for(let r=0;r<R-1;r++)for(let a=0;a<A;a++){const i=1+r*A+a,j=1+r*A+(a+1)%A;I.push(i,i+A,j,j,i+A,j+A)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I)
 const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,defines:{STEPS:small?12:20},uniforms:{...U,refl:{value:mirror},res:{value:new T.Vector2(1,1)}},vertexShader:`
 uniform float time;varying vec3 w;varying float hh;${SEA}
 void main(){vec3 p=position;p.xz+=cameraPosition.xz;float d=length(position.xz);hh=sea(p.xz,9,d*.012).x*(1.-smoothstep(170.,320.,d));p.y=${WATER}+hh;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 fragmentShader:`${COMMON} uniform sampler2D refl;uniform vec2 res;varying vec3 w;varying float hh;${SEA}
 float h(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}
 float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){return .5*vn(p)+.27*vn(p*2.1+3.)+.15*vn(p*4.3+7.)+.08*vn(p*8.7+1.);}
 float post(vec2 c,float r){float d=length(w.xz-c)-r;return smoothstep(.34,.0,d)*step(0.,d);}
 void main(){
  vec3 t=w-cameraPosition;float dist=length(t);vec3 v=-t/dist;vec2 fw=normalize(t.xz),rt=vec2(-fw.y,fw.x);
  vec3 s=sea(w.xz,STEPS,dist*.0065);vec2 G=s.yz;
  // increspature del vento, a chiazze
  float gust=smoothstep(.35,.75,vn(w.xz*.09+time*.05));vec2 q=w.xz*3.1+vec2(time*.7,-time*.5);float e=.12,a0=fb(q);G+=vec2(fb(q+vec2(e,0.))-a0,fb(q+vec2(0.,e))-a0)/e*.095*(.4+gust)/(1.+dist*.07);
  vec3 n=normalize(vec3(-G.x,1.,-G.y));float nv=max(dot(n,v),.02),far=smoothstep(4.,90.,dist);
  float F=.02+.98*pow(1.-nv,5.);F=mix(F,min(F,.72),far);
  // riflesso della scena: spostato dalla pendenza e allungato in verticale verso l'orizzonte
  vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;float k=1./(1.+dist*.035);uv+=vec2(dot(G,rt)*.42,-dot(G,fw)*.95)*k;
  vec3 R=vec3(0.);float W=0.,sp=mix(.006,.05,far);for(int i=-3;i<=3;i++){float o=float(i)/3.,g=exp(-o*o*1.6);R+=textureLod(refl,clamp(uv+vec2(0.,o*sp),.003,.997),mix(.6,2.4,far)).rgb*g;W+=g;}R/=W;
  // colore proprio dell'acqua: abisso blu, verde dove la luce attraversa le creste
  float moonUp=max(dot(v,-normalize(vec3(moonDir.x,-.15,moonDir.z))),0.);
  vec3 body=vec3(.0035,.013,.036)+vec3(.006,.05,.062)*smoothstep(-.02,.13,hh/(1.+4.*smoothstep(17.,62.,length(w.xz))))*(.35+.65*moonUp)+vec3(.003,.014,.022)*clamp(dot(G,normalize(vec2(-.62,-.78)))*7.,-.35,1.);
  float r=length(w.xz),ang=atan(w.x,w.z),shore=r-11.55-.35*vn(vec2(ang*7.,2.))-.2*vn(vec2(ang*21.,5.));
  if(w.z<-8.&&abs(w.x)<3.3)shore+=.3;
  float shallow=exp(-max(shore,0.)*.8);body+=vec3(.012,.075,.078)*shallow*(.6+.6*fb(w.xz*2.-G*2.));
  vec3 c=mix(body,R*vec3(.86,.93,1.),F);
  // luna: probabilità che una faccetta d'onda la rifletta verso l'occhio (Cox e Munk)
  vec3 H=normalize(v+moonDir);vec2 need=-H.xz/H.y;float sg=mix(.034,.125,smoothstep(2.,70.,dist)),dd=dot(G-need,G-need);
  float glint=exp(-dd/(2.*sg*sg))*mix(1.5,.95,far);float tw=vn(w.xz*mix(46.,5.,far)+time*vec2(1.3,-1.1));glint*=mix(1.,smoothstep(.42,.8,tw)*2.1,mix(.4,.72,far));
  c+=vec3(1.05,.9,.68)*glint*(.35+F*1.4);
  c+=vec3(.2,.2,.32)*exp(-dd/(2.*.24*.24))*.13*(.4+F);
  // schiuma: lingue che salgono e scendono sulla riva, merletto che si dissolve
  vec2 wq=w.xz*3.4+G*1.5+vec2(time*.06,0.);wq+=.5*vec2(fb(wq*.7),fb(wq*.7+9.));float lace=.25+.75*pow(1.-abs(2.*vn(wq*1.5)-1.),1.6)*.6+.45*pow(1.-abs(2.*vn(wq*3.3+5.)-1.),2.)*.6+.1*vn(wq*9.),fine=fb(w.xz*13.-time*.1),lap=.5+.5*sin(time*.75+ang*3.+2.*vn(vec2(ang*4.,time*.1)));
  float line=smoothstep(.34,.0,abs(shore-.12-lap*.42)),wash=smoothstep(.95+.5*lap,.0,shore)*step(-.6,shore);
  float foam=max(line*smoothstep(.5,.8,lace+.08),wash*smoothstep(.62,.88,lace*.8+fine*.3));
  float P=0.;for(int i=0;i<3;i++)for(int j=0;j<3;j++)P=max(P,post(vec2(float(i-1)*2.9,-9.4-float(j)*1.97),.12));
  P=max(P,max(post(vec2(6.03,-21.77),.3),post(vec2(10.37,-20.23),.3)));foam=max(foam,P*smoothstep(.38,.62,fine+.1*sin(time*2.+w.x*9.)));
  float open=smoothstep(17.,62.,r);foam=max(foam,smoothstep(.115,.165,hh)*smoothstep(.56,.74,lace)*.45*(1.-far)*(1.-open));
  // creste bianche al largo, strappate dal vento
  vec2 cq=w.xz*vec2(.55,1.25)+vec2(time*.12,time*.35);float torn=.55*vn(cq*1.7)+.3*vn(cq*4.1+3.)+.15*vn(cq*9.+7.);
  foam=max(foam,open*smoothstep(.36,.72,hh+.35*(torn-.5))*smoothstep(.47,.66,torn)*(.55+.45*gust)*(1.-.5*smoothstep(90.,260.,dist)));
  vec3 fc=vec3(.3,.34,.5)+vec3(1.,.55,.25)*lampLight(w,vec3(0.,1.,0.)).r*.5;c=mix(c,fc,clamp(foam,0.,1.)*.82);
  c+=lampLight(w,n)*.03;
  c=mix(c,vec3(.085,.08,.225),smoothstep(70.,330.,dist)*.6);
  gl_FragColor=vec4(c,1.);}`}))
 m.frustumCulled=false;scene.add(m);return m
}
