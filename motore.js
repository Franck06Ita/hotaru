// Motore grafico: ombre a campiture (cel shading), linee d'inchiostro, post-produzione
import * as T from './three.module.min.js'

export const WATER=-.24, LAMPS=12
export const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const dir=(az,el)=>V(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el))
export const MOON=dir(-.2,.36)

// Uniform condivisi da tutti i materiali
export const U={
 time:{value:0},clipY:{value:-99},moonDir:{value:MOON},keyDir:{value:V(-.56,.7,-.44).normalize()},
 lamps:{value:Array.from({length:LAMPS},()=>new T.Vector4(0,-50,0,.001))},px:{value:900},
}
let lampN=0
export const lamp=(x,y,z,r)=>U.lamps.value[lampN++].set(x,y,z,r)

let seed=20
export const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
export const rr=(a,b)=>a+(b-a)*rnd()

export const COMMON=`
uniform float time,clipY;uniform vec3 moonDir,keyDir;uniform vec4 lamps[${LAMPS}];
vec3 fogged(vec3 c,vec3 p){float d=distance(p.xz,cameraPosition.xz);return mix(c,vec3(.022,.036,.125),1.-exp(-max(0.,d-6.)*.017));}
// Luce delle lanterne a gradini, come una campitura dipinta
vec3 lampLight(vec3 p,vec3 n){float w=0.;
 for(int i=0;i<${LAMPS};i++){vec3 d=lamps[i].xyz-p;float r=length(d),a=1.-r/lamps[i].w;if(a>0.)w+=a*a*(.3+.7*max(dot(n,d/r),0.));}
 return vec3(1.,.47,.16)*(.16*smoothstep(.0,.12,w)+.3*smoothstep(.13,.16,w)+.5*smoothstep(.36,.4,w));}
`
const WIND=`float ph=time*1.5+w0.x*.9+w0.z*1.2;transformed.xz+=vec2(sin(ph)+.4*sin(ph*2.3),cos(ph*.8)*.5)*.055*transformed.y;`
const POS=`
 vec3 transformed=position;mat4 mm=modelMatrix;
 #ifdef USE_INSTANCING
 mm=modelMatrix*instanceMatrix;
 #endif
 #ifdef WIND
 vec3 w0=mm[3].xyz;${WIND}
 #endif
`
export function cel({map=null,wind=false,side=T.DoubleSide,face=false}={}){
 const defines={};if(map)defines.MAP='';if(wind)defines.WIND='';if(face)defines.FACE=''
 return new T.ShaderMaterial({lights:true,side,defines,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...U,map:{value:map}},
 vertexShader:`
 #include <common>
 #include <shadowmap_pars_vertex>
 uniform float time;attribute vec3 tint;attribute float glow;
 varying vec3 vN,vW,vC;varying float vG;varying vec2 vUv;
 void main(){${POS}
  vec3 nn=normalize(mat3(mm)*normal);vec3 transformedNormal=mat3(viewMatrix)*nn;
  vec4 worldPosition=mm*vec4(transformed,1.);
  #include <shadowmap_vertex>
  vN=nn;vW=worldPosition.xyz;vC=tint;vG=glow;vUv=uv;gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
 fragmentShader:`
 #include <common>
 #include <packing>
 #include <bsdfs>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 ${COMMON}
 uniform sampler2D map;varying vec3 vN,vW,vC;varying float vG;varying vec2 vUv;
 void main(){
  if(vW.y<clipY)discard;
  vec3 n=normalize(vN),v=normalize(cameraPosition-vW);if(!gl_FrontFacing)n=-n;
  vec3 base=vC;
  #ifdef MAP
  base*=texture2D(map,vUv).rgb;
  #endif
  float l=dot(n,keyDir),lit=smoothstep(.03,.075,l)*smoothstep(.4,.6,getShadowMask());
  vec3 col=mix(base*vec3(.2,.19,.37),base*vec3(.56,.6,.88),lit);
  col+=base*vec3(.12,.14,.2)*smoothstep(.8,.83,l)*lit;
  col+=base*lampLight(vW,n);
  float rim=smoothstep(.68,.73,1.-abs(dot(n,v)))*smoothstep(-.05,.1,dot(n,moonDir));
  col+=(base*.7+.05)*vec3(.5,.62,1.)*rim*.75;
  #ifdef FACE
  // pelle del viso: luce piatta e pulita, senza ombre dure, come nei cel dipinti
  col=base*mix(vec3(.42,.34,.48),vec3(.74,.67,.76),smoothstep(-.42,-.34,dot(normalize(n.xz+1e-4),normalize(moonDir.xz))));
  col+=base*vec3(1.,.55,.3)*.3*smoothstep(.12,.5,lampLight(vW,v).r);
  #endif
  col=mix(fogged(col,vW),base*vG,step(.001,vG));
  gl_FragColor=vec4(col,1.);}`})
}
export function inkMat(wind=false){
 return new T.ShaderMaterial({side:T.BackSide,defines:wind?{WIND:''}:{},uniforms:U,vertexShader:`
 uniform float time;attribute vec3 hull;varying vec3 vW;
 void main(){${POS}
  vec4 w=mm*vec4(transformed,1.);float d=distance(w.xyz,cameraPosition);
  w.xyz+=mat3(mm)*hull*clamp(d*.24,.35,3.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`${COMMON} varying vec3 vW;void main(){if(vW.y<clipY)discard;gl_FragColor=vec4(fogged(vec3(.0035,.0025,.009),vW),1.);}`})
}

// Fucina: accumula forme e le fonde in due sole mesh (colore + contorno)
export class Forge{
 constructor(){this.p=[];this.n=[];this.c=[];this.g=[];this.h=[];this.uv=[];this.hp=[];this.hn=[];this.M=new T.Matrix4()}
 add(geo,color,{at=[0,0,0],rot=[0,0,0],scale=1,ink=.011,glow=0,flat=false,matrix=null}={}){
  let g=geo.index?geo.toNonIndexed():geo.clone()
  if(flat)g.computeVertexNormals()
  const local=matrix||new T.Matrix4().compose(V(...at),new T.Quaternion().setFromEuler(new T.Euler(...rot,'YXZ')),Array.isArray(scale)?V(...scale):V(scale,scale,scale))
  const lp=g.attributes.position.array.slice()
  g.applyMatrix4(local.clone().premultiply(this.M))
  const P=g.attributes.position.array,N=g.attributes.normal.array,uv=g.attributes.uv?.array,count=P.length/3,col=new T.Color(),sum=new Map(),keys=[]
  for(let i=0;i<count;i++){
   const k=`${Math.round(P[i*3]*2e3)},${Math.round(P[i*3+1]*2e3)},${Math.round(P[i*3+2]*2e3)}`;keys.push(k)
   let s=sum.get(k);if(!s)sum.set(k,s=[0,0,0]);for(let j=0;j<3;j++)s[j]+=N[i*3+j]
   if(typeof color==='function')color(col,lp[i*3],lp[i*3+1],lp[i*3+2]);else col.set(color)
   this.c.push(col.r,col.g,col.b);this.g.push(glow);this.uv.push(uv?uv[i*2]:0,uv?uv[i*2+1]:0)
  }
  for(let i=0;i<P.length;i++){this.p.push(P[i]);this.n.push(N[i])}
  if(ink)for(let i=0;i<count;i++){const s=sum.get(keys[i]),l=Math.hypot(...s)||1;this.hp.push(P[i*3],P[i*3+1],P[i*3+2]);this.hn.push(s[0]/l*ink,s[1]/l*ink,s[2]/l*ink)}
  return this
 }
 box(x,y,z,w,h,d,c,o={}){return this.add(new T.BoxGeometry(w,h,d),c,{at:[x,y,z],...o})}
 cyl(x,y,z,r1,r2,h,c,o={}){return this.add(new T.CylinderGeometry(r1,r2,h,o.seg||16),c,{at:[x,y,z],...o})}
 geometry(){
  const a=new T.BufferGeometry(),b=new T.BufferGeometry(),f=(g,n,d,s)=>g.setAttribute(n,new T.Float32BufferAttribute(d,s))
  f(a,'position',this.p,3);f(a,'normal',this.n,3);f(a,'tint',this.c,3);f(a,'glow',this.g,1);f(a,'uv',this.uv,2)
  f(b,'position',this.hp,3);f(b,'hull',this.hn,3);return [a,b]
 }
 build(opt={}){
  const [a,b]=this.geometry(),G=new T.Group(),m=new T.Mesh(a,cel(opt));m.castShadow=m.receiveShadow=true;G.add(m)
  if(this.hp.length)G.add(new T.Mesh(b,inkMat(opt.wind)))
  return G
 }
 instances(mats,opt={}){
  const [a,b]=this.geometry(),G=new T.Group(),list=[new T.InstancedMesh(a,cel(opt),mats.length)]
  if(this.hp.length)list.push(new T.InstancedMesh(b,inkMat(opt.wind),mats.length))
  for(const m of list){mats.forEach((x,i)=>m.setMatrixAt(i,x));m.frustumCulled=false;G.add(m)}
  return G
 }
}

// Corpo per sezioni ellittiche: [y, raggioX, raggioZ, centroZ, centroX]
export function loft(rings,seg=48,fold=null,sub=4){
 const pts=[],idx=[],n=(rings.length-1)*sub+1,cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t)
 for(let i=0;i<n;i++){
  const k=Math.min(rings.length-2,Math.floor(i/sub)),t=i/sub-k,R=j=>rings[Math.max(0,Math.min(rings.length-1,j))]
  const q=[0,1,2,3,4].map(e=>cr(R(k-1)[e]||0,R(k)[e]||0,R(k+1)[e]||0,R(k+2)[e]||0,t))
  for(let s=0;s<seg;s++){const a=s/seg*Math.PI*2,m=fold?fold(a,i/(n-1)):1;pts.push(q[4]+Math.sin(a)*q[1]*m,q[0],q[3]+Math.cos(a)*q[2]*m)}
 }
 for(let i=0;i<n-1;i++)for(let s=0;s<seg;s++){const a=i*seg+s,b=i*seg+(s+1)%seg;idx.push(a,b,a+seg,b,b+seg,a+seg)}
 const top=pts.length/3,L=rings[rings.length-1];pts.push(L[4]||0,L[0],L[3]||0)
 for(let s=0;s<seg;s++)idx.push((n-1)*seg+s,(n-1)*seg+(s+1)%seg,top)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g
}
// Tubo a raggio variabile lungo una curva: rami, maniche, ciocche
export function limb(points,radii,{seg=8,n=12,flat=1}={}){
 const cv=new T.CatmullRomCurve3(points.map(p=>V(...p))),fr=cv.computeFrenetFrames(n,false),pts=[],idx=[]
 for(let i=0;i<=n;i++){
  const t=i/n,c=cv.getPointAt(t),x=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(x)),r=radii[k]+(radii[k+1]-radii[k])*(x-k)
  for(let s=0;s<seg;s++){const a=s/seg*Math.PI*2,p=c.clone().addScaledVector(fr.normals[i],Math.cos(a)*r).addScaledVector(fr.binormals[i],Math.sin(a)*r*flat);pts.push(p.x,p.y,p.z)}
 }
 for(let i=0;i<n;i++)for(let s=0;s<seg;s++){const a=i*seg+s,b=i*seg+(s+1)%seg;idx.push(a,b,a+seg,b,b+seg,a+seg)}
 for(const [i,f] of [[0,1],[n,0]]){const c=cv.getPointAt(i/n),k=pts.length/3;pts.push(c.x,c.y,c.z);for(let s=0;s<seg;s++){const a=i*seg+s,b=i*seg+(s+1)%seg;f?idx.push(b,a,k):idx.push(a,b,k)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g
}
// Massa irregolare: rocce e chiome
export function blob(detail,lump,freq,phase){
 const g=new T.SphereGeometry(1,detail*2,detail),p=g.attributes.position,v=V()
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=Math.sin(v.x*freq+phase)*Math.sin(v.y*freq*1.3+phase*2)*Math.sin(v.z*freq+phase*3)+.5*Math.sin(v.x*freq*2.1-phase)*Math.sin(v.z*freq*2.3+phase);v.multiplyScalar(1+lump*k);p.setXYZ(i,v.x,v.y,v.z)}
 g.computeVertexNormals();return g
}

// Post-produzione: bagliore, colore, grana di carta
export class Post{
 constructor(r){
  this.r=r;const o={type:T.HalfFloatType,depthBuffer:false}
  this.scene=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4})
  this.mirror=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  this.mips=Array.from({length:6},()=>new T.WebGLRenderTarget(4,4,o))
  this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.quad=new T.Mesh(new T.PlaneGeometry(2,2));this.quad.frustumCulled=false
  const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',m=(f,un,x={})=>new T.ShaderMaterial({vertexShader:vs,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false,...x})
  this.down=m(`uniform sampler2D t;uniform vec2 p;uniform float first;varying vec2 u;void main(){
   vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb;c/=8.;
   if(first>.5){float l=max(c.r,max(c.g,c.b));c=min(c*smoothstep(.72,1.3,l),vec3(6.));}gl_FragColor=vec4(c,1.);}`,{t:{value:null},p:{value:new T.Vector2()},first:{value:0}})
  this.up=m(`uniform sampler2D t;uniform vec2 p;varying vec2 u;void main(){vec3 c=vec3(0.);
   c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb;c*=2.;
   c+=texture2D(t,u+vec2(p.x*2.,0.)).rgb+texture2D(t,u-vec2(p.x*2.,0.)).rgb+texture2D(t,u+vec2(0.,p.y*2.)).rgb+texture2D(t,u-vec2(0.,p.y*2.)).rgb;
   gl_FragColor=vec4(c/12.*.85,1.);}`,{t:{value:null},p:{value:new T.Vector2()}},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor})
  this.end=m(`uniform sampler2D t,b;uniform float dim,asp;varying vec2 u;
   float h(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p+33.33);return fract(p.x*p.y*17.);}
   void main(){vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.3;
    vec2 q=(u-.5)*vec2(min(asp,1.4),1.);c*=mix(1.,.42,smoothstep(.35,1.,length(q)));
    c*=1.-dim*.66*smoothstep(.75,.1,abs(u.y-.2));
    float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,1.12);c+=vec3(.0035,.002,.008);
    c=mix(c,1.-exp(-(c-.6)/.4)*.4,step(.6,c));
    c=pow(max(c,0.),vec3(1./2.2));c+=(h(gl_FragCoord.xy)-.5)*.022;
    gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},dim:{value:0},asp:{value:1}})
 }
 size(w,h,k){
  this.scene.setSize(w*k,h*k);this.mirror.setSize(w*k*.6,h*k*.6);let a=w*k,b=h*k
  for(const m of this.mips){a=Math.max(2,a/2|0);b=Math.max(2,b/2|0);m.setSize(a,b)}
  this.end.uniforms.asp.value=w/h
 }
 pass(mat,src,dst){mat.uniforms.t.value=src.texture;mat.uniforms.p?.value.set(1/src.width,1/src.height);this.quad.material=mat;this.r.setRenderTarget(dst);this.r.render(this.quad,this.cam)}
 finish(){
  const r=this.r,auto=r.autoClear;r.autoClear=false
  this.mips.forEach((m,i)=>{this.down.uniforms.first.value=i?0:1;this.pass(this.down,i?this.mips[i-1]:this.scene,m)})
  for(let i=this.mips.length-1;i>0;i--)this.pass(this.up,this.mips[i],this.mips[i-1])
  this.end.uniforms.b.value=this.mips[0].texture;this.pass(this.end,this.scene,null);r.autoClear=auto
 }
}
