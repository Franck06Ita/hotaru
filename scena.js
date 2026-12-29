// Regia: camera, comandi, musica e dedica
import * as T from './three.module.min.js'
import {U,Post,WATER,V} from './motore.js'
import {makeSky,makeFireworks} from './cielo.js'
import {makeSea} from './mare.js'
import {makeWorld,makeFireflies,solids,DECK,path} from './mondo.js'
import {thin} from './alberi.js'
import {makeCats} from './gattini.js'
import {makeRoses} from './rose.js'
import {makeCouple} from './personaggi.js'

const $=s=>document.querySelector(s),body=document.body,canvas=$('canvas')
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const side=Math.min(screen.width,screen.height),small=touch||side>0&&side<700 // 0 = pagina caricata mentre è nascosta
const {clamp,smoothstep}=T.MathUtils,mix=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
if(touch)body.classList.add('tocco')

const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
renderer.outputColorSpace=T.LinearSRGBColorSpace // la conversione finale avviene in Post
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.05,700),under=new T.PerspectiveCamera()
cam.rotation.order=under.rotation.order='YXZ';cam.layers.enable(1)
const post=new Post(renderer)

const key=new T.DirectionalLight(0xffffff,1);key.position.copy(U.keyDir.value).multiplyScalar(24).add(V(0,0,-6));key.target.position.set(0,0,-6);key.castShadow=true
key.shadow.mapSize.setScalar(small?2048:4096);Object.assign(key.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:60});key.shadow.bias=-.0006;key.shadow.normalBias=.03
scene.add(key,key.target)

const sky=makeSky(renderer,scene,small);makeWorld(scene,small)
const couple=makeCouple(scene,DECK),cats=makeCats(scene,{deck:DECK,path,him:couple.him,solids}),water=(makeRoses(scene,.53,DECK+.05,-11.93,.06),makeSea(scene,post.mirror.texture,small)),rise=makeFireflies(scene,small),fires=makeFireworks(scene)
water.layers.set(1)

let ratio=Math.min(devicePixelRatio,small?1.6:2),W,H
function resize(){W=innerWidth;H=innerHeight;renderer.setPixelRatio(ratio);renderer.setSize(W,H,false);post.size(W,H,ratio);cam.aspect=W/H;water.material.uniforms.res.value.set(W*ratio|0,H*ratio|0)}
addEventListener('resize',resize);resize()

// ---- Stato
const tall=()=>smoothstep(1.25-cam.aspect,0,.7)
const start={p:V(.2,1.6,-6.6),yaw:-.02,pitch:.05}
const pos=V(),vel=V();let yaw=0,pitch=0,stage='titolo',t=0,last=0,paused=false,go=0,eye=1.6
let keys={},joy={x:0,y:0},down=null,touched=-99
const music=new Audio('period.mp3');music.volume=.55;music.loop=true;music.preload='auto'

function titleView(){const k=tall();return {p:V(mix(-.75,.1,k)+(calm?0:Math.sin(t*.12)*.1),mix(1.16,1.5,k),mix(-7.35,-6.1,k)),yaw:mix(.02,-.02,k),pitch:mix(.1,.0,k),fov:mix(43,53,k)}}
const FOV=()=>mix(60,70,tall())

// ---- Dedica
const letter=$('#letter'),lines=[...letter.querySelectorAll('p')],time=lines.map((p,i)=>i===lines.length-1?8500:Math.max(5200,2600+p.textContent.length*62))
let line=-1,timer
function show(i){clearTimeout(timer);line=i<lines.length?i:-1;lines.forEach((p,k)=>p.classList.toggle('ora',k===line));body.classList.toggle('dedica',line>=0)
 if(line>=0){timer=setTimeout(()=>show(line+1),time[line]);if(line===1)fires.launch(t,yaw)}else if(i>=lines.length&&!deliver())hint()}
function dedicate(){if(music.paused)music.play().catch(()=>{});touched=-99;show(line>=0?line+1:0)}
// ---- La lettera: arriva una volta sola, poi si rilegge dall'icona in alto o con il tasto L
const envelope=$('#busta'),paper=$('#lettera'),sheet=$('#foglio');let post0='attesa'
sheet.querySelectorAll('p').forEach((p,i)=>p.style.setProperty('--n',i))
function deliver(){if(post0!=='attesa')return false;post0='busta';setTimeout(()=>{if(post0!=='busta')return;envelope.classList.add('arriva');envelope.tabIndex=0;document.exitPointerLock?.()},900);return true}
function openLetter(){if(post0==='aperta')return;show(-1);post0='aperta';keys={};document.exitPointerLock?.();envelope.classList.add('aperta');envelope.tabIndex=-1;$('#aiuto').classList.remove('visibile');sheet.scrollTop=0;paper.classList.add('visibile');sheet.focus({preventScroll:true})}
function closeLetter(){if(post0!=='aperta')return;post0='letta';paper.classList.remove('visibile');envelope.classList.remove('arriva');$('#rileggi').classList.add('letta');canvas.focus({preventScroll:true});hint()}
envelope.onclick=$('#rileggi').onclick=openLetter;$('#chiudi').onclick=closeLetter;paper.onclick=e=>{if(e.target===paper)closeLetter()}
let hinted=false
function hint(){if(hinted)return;hinted=true;const a=$('#aiuto');a.innerHTML=touch?'Trascina per guardarti intorno, usa la lucciola per camminare<br>Alza lo sguardo per i fuochi, tocca per la dedica, la busta in alto per la lettera':'Muovi il mouse per guardarti intorno, W A S D per camminare<br>Alza lo sguardo per i fuochi, clicca per la dedica, premi L per la lettera';setTimeout(()=>a.classList.add('visibile'),1300);setTimeout(()=>a.classList.remove('visibile'),9500)}

// ---- Carezze: si punta un gattino al centro dello sguardo, o lo si tocca
const ray=new T.Raycaster(),tip=$('#carezza');tip.textContent=touch?'Tocca il gattino per accarezzarlo':'Clicca per accarezzarlo'
const aimAt=(x,y,wide)=>{ray.setFromCamera(new T.Vector2(x,y),cam);return cats.aim(ray.ray,wide)}
function stroke(e){const at=()=>aimAt(e.clientX/W*2-1,1-e.clientY/H*2,.3),c=e.pointerType!=='mouse'?at():aimAt(0,0)||(document.pointerLockElement?null:at());if(c&&line<0)cats.pet(c);return !!c&&line<0}
function lock(){if(!touch&&!document.pointerLockElement)try{canvas.requestPointerLock()?.catch?.(()=>{})}catch{}}
function enter(){if(stage!=='titolo')return;stage='volo';go=0;body.classList.add('viva');canvas.focus({preventScroll:true});music.play().catch(()=>{});lock()}
$('#entra').onclick=enter
function mute(){music.muted=!music.muted;$('#suono').setAttribute('aria-pressed',music.muted)}
$('#suono').onclick=mute

// ---- Sguardo
const look=(dx,dy,s)=>{yaw=wrap(yaw+dx*s);pitch=clamp(pitch+dy*s,-1.1,1.45);touched=t}
canvas.onpointerdown=e=>{if(!e.isPrimary&&!touch||e.button)return;if(down)return;try{canvas.setPointerCapture(e.pointerId)}catch{};down={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,drag:false}}
canvas.onpointermove=e=>{if(stage!=='libera'||post0==='aperta')return
 if(e.pointerType==='mouse'){look(-e.movementX,-e.movementY,.0024);if(down&&Math.hypot(e.clientX-down.sx,e.clientY-down.sy)>7)down.drag=true;return}
 if(!down||down.id!==e.pointerId)return;if(!down.drag&&Math.hypot(e.clientX-down.sx,e.clientY-down.sy)<7)return
 down.drag=true;look(e.clientX-down.x,e.clientY-down.y,.0048);down.x=e.clientX;down.y=e.clientY}
canvas.onpointerup=e=>{if(!down||down.id!==e.pointerId)return;const d=down;down=null;if(stage==='titolo')return enter();if(stage==='libera'&&!d.drag&&envelope.classList.contains('arriva')&&post0==='busta')return openLetter();if(stage==='libera'&&!d.drag){lock();stroke(e)||dedicate()}}
canvas.onpointercancel=()=>down=null
const stick=$('#passo'),knob=stick.firstElementChild;let sid=null
const moveStick=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-56)/42,y=(e.clientY-r.top-56)/42;const l=Math.max(1,Math.hypot(x,y));joy={x:x/l,y:y/l};knob.style.transform=`translate(${joy.x*34}px,${joy.y*34}px)`}
stick.onpointerdown=e=>{sid=e.pointerId;stick.setPointerCapture(sid);moveStick(e)};stick.onpointermove=e=>{if(e.pointerId===sid)moveStick(e)}
stick.onpointerup=stick.onpointercancel=()=>{sid=null;joy={x:0,y:0};knob.style.transform=''}

addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 if(post0==='aperta'){if(e.code==='Escape'||e.code==='KeyL')closeLetter();if(e.code==='KeyM')mute();if(e.code==='Tab'){e.preventDefault();$('#chiudi').focus()}return}
 if(e.code==='KeyL'&&stage==='libera'&&!e.repeat)return openLetter()
 if(/^Arrow|Space|Home/.test(e.code)&&!e.target.closest('button'))e.preventDefault()
 keys[e.code]=1;if(e.repeat)return
 if(e.code==='KeyM')mute()
 if(e.code==='KeyF'){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})}
 if(stage==='titolo'){if(e.code==='Enter'&&e.target.id!=='entra')enter();return}
 if(e.code==='Escape'&&line>=0)show(lines.length)
 if(e.code==='Enter'&&stage==='libera'&&!e.target.closest('button'))dedicate()
 if(e.code==='Home'&&stage==='libera'){pos.copy(start.p);yaw=start.yaw;pitch=start.pitch;vel.set(0,0,0)}
 if(e.code==='Space'&&!e.target.closest('button'))paused=!paused
})
addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{keys={};down=null})
document.addEventListener('visibilitychange',()=>{if(stage==='titolo')return;document.hidden?music.pause():music.play().catch(()=>{})})

// ---- Passi: prato rotondo più pontile
function walk(dt){
 const K=c=>keys[c]||0,x=K('KeyD')+K('ArrowRight')-K('KeyA')-K('ArrowLeft')+joy.x,z=K('KeyS')+K('ArrowDown')-K('KeyW')-K('ArrowUp')+joy.y
 const v=V(clamp(x,-1,1),0,clamp(z,-1,1)).applyAxisAngle(V(0,1,0),yaw).multiplyScalar(2.3).clampLength(0,2.3);vel.lerp(v,1-Math.exp(-dt*8))
 const n=pos.clone().addScaledVector(vel,dt)
 for(const [sx,sz,r] of solids){const dx=n.x-sx,dz=n.z-sz,d=Math.hypot(dx,dz);if(d<r&&d>1e-4){n.x=sx+dx/d*r;n.z=sz+dz/d*r}}
 const deck=p=>Math.abs(p.x)<2.7&&p.z<-7.4&&p.z>-13.1,ok=p=>Math.hypot(p.x,p.z)<9.9&&(p.z>-8||Math.abs(p.x)<2.7||Math.abs(p.x)>3.3)||deck(p)
 if(ok(n)){pos.x=n.x;pos.z=n.z}else if(ok({x:n.x,z:pos.z}))pos.x=n.x;else if(ok({x:pos.x,z:n.z}))pos.z=n.z
 const floor=pos.z<-7.95&&Math.abs(pos.x)<3.1?DECK:pos.z<-7.45&&Math.abs(pos.x)<1.3?.17:0;eye=mix(eye,1.6+floor,1-Math.exp(-dt*9));pos.y=eye+(calm?0:Math.sin(t*8.2)*.013*vel.length()/2.3)
}

let up=false,lite=false,slow=0,frames=0,shadows=0
function frame(now){
 requestAnimationFrame(frame);const raw=(now-last)/1000,dt=Math.min(.12,raw);last=now;if(!paused)t+=dt;U.time.value=t
 let fov=FOV()
 if(stage==='titolo'){const v=titleView();pos.copy(v.p);yaw=v.yaw;pitch=v.pitch;fov=v.fov}
 else if(stage==='volo'){go=Math.min(1,go+dt/(calm?.6:4.6));const v=titleView(),k=go<.5?4*go**3:1-(2-2*go)**3/2;pos.lerpVectors(v.p,start.p,k);yaw=mix(v.yaw,start.yaw,k);pitch=mix(v.pitch,start.pitch,k)+(calm?0:Math.sin(k*Math.PI)*.07);fov=mix(v.fov,fov,k);if(go===1){stage='libera';eye=pos.y;touched=-99;dedicate()}}
 else{walk(dt)
  // Nella dedica la camera esce dai glicini verso il cielo aperto, poi torna ad abbracciare la scena
  if(line>=0&&!calm&&t-touched>2.5&&pos.z<-3.5&&Math.abs(pos.x)<2){const k=1-Math.exp(-dt*(line===2?.75:1.05));pos.x=mix(pos.x,line===2?.2:.0,k);pos.z=mix(pos.z,line===2?-7:-9.15,k)}
  // Durante la dedica lo sguardo segue le parole, finché non si prende il controllo
  if(line>=0&&!calm&&t-touched>2.5){const goal=[.33,.44,.03][line]??.1,k=1-Math.exp(-dt*.9);pitch=mix(pitch,goal,k);if(line!==1)yaw+=wrap(Math.atan2(pos.x,pos.z+11.2)-yaw)*k*(pos.z>-10?1:0)}
  if(pitch>.3&&!up&&line<0)fires.launch(t,yaw);up=pitch>.3
 }
 cam.position.copy(pos);cam.rotation.set(pitch,yaw,0,'YXZ');if(cam.fov!==fov||frames<2){cam.fov=fov}cam.updateProjectionMatrix();cam.updateMatrixWorld()
 U.px.value=H*ratio/(2*Math.tan(fov*Math.PI/360))
 rise.value=clamp(rise.value+(line===2?dt/6.5:-dt/5),0,1)
 sky.rain.value+=((line===0||line===1?1:0)-sky.rain.value)*(1-Math.exp(-dt*(line===0?2.5:.8)))
 couple.update(t,dt,line===2||stage==='titolo'&&t%16>9);fires.update(t,cam.aspect,true);cats.update(t,dt,pos,cam.quaternion);tip.classList.toggle('visibile',stage==='libera'&&line<0&&post0!=='busta'&&post0!=='aperta'&&!!aimAt(0,0,touch?.55:.3))
 renderer.shadowMap.autoUpdate=shadows++<2
 // Riflesso: la scena vista da sotto il pelo dell'acqua
 under.position.set(pos.x,2*WATER-pos.y,pos.z);under.rotation.set(-pitch,yaw,0,'YXZ');under.projectionMatrix.copy(cam.projectionMatrix);under.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
 if(pitch<fov*Math.PI/360+.05&&(!small||frames%2===0||frames<4)){ // sui telefoni, un fotogramma sì e uno no
  const px=U.px.value;U.px.value*=.6;U.clipY.value=WATER;renderer.setRenderTarget(post.mirror);renderer.render(scene,under);U.clipY.value=-99;U.px.value=px}
 renderer.setRenderTarget(post.scene);renderer.render(scene,cam)
 post.end.uniforms.dim.value+=((line>=0?.75:0)-post.end.uniforms.dim.value)*(1-Math.exp(-dt*2));post.finish()
 if(++frames===3)body.classList.add('pronta')
 // Se il dispositivo fatica, riduce la risoluzione
 if(frames>60&&raw<.2&&document.hasFocus()){slow=mix(slow,raw,.04);if(slow>.027&&!lite){lite=true;slow=.016;thin(.55)}else if(slow>.027&&ratio>.75){ratio=Math.max(.75,ratio*.85);slow=.016;resize()}}
}
requestAnimationFrame(frame)
