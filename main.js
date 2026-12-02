import * as THREE from 'three';
const $=id=>document.getElementById(id), KEY='whx_save';
const R=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));
const cam=new THREE.PerspectiveCamera(70,1,.1,600);
const resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};addEventListener('resize',resize);resize();
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}};
let S=load()||{name:'Hunter',g:'m',level:1,exp:0,play:0,sens:5,fov:70,food:3,kills:0};
const CH={m:'Kael — pejuang pedang bayangan. Skill: Shadow Burst, ledakan energi gelap di sekelilingnya.',f:'Lyra — pemburu cahaya bintang. Skill: Star Nova, ledakan cahaya di sekelilingnya.'};

// ---------- humanoid placeholder (kepala, wajah, rambut, tangan, kaki, pakaian) ----------
function makeHuman(g){
  const f=g==='f',grp=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7});
  const skin=M(0xf0c8a0),cloth=M(f?0x8a3ffc:0x1f6feb),hair=M(f?0x6a2a14:0x15151a),dark=M(0x111111),white=M(0xffffff),red=M(0xb0404a),gold=M(0xffd27a);
  const add=(geo,m,x,y,z,p=grp)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);p.add(o);return o};
  add(new THREE.CapsuleGeometry(.3,.55,6,14),cloth,0,1.25,0);
  if(f)add(new THREE.ConeGeometry(.5,.6,16),cloth,0,.9,0);
  const head=new THREE.Group();head.position.y=1.95;grp.add(head);
  add(new THREE.SphereGeometry(.26,24,18),skin,0,0,0,head);
  add(new THREE.SphereGeometry(.285,24,18,0,Math.PI*2,0,Math.PI*.58),hair,0,.03,-.025,head);
  if(f)add(new THREE.CapsuleGeometry(.13,.55,4,10),hair,0,-.3,-.17,head);
  for(const s of[-1,1]){add(new THREE.SphereGeometry(.05,12,10),white,s*.09,.03,.22,head);add(new THREE.SphereGeometry(.026,10,8),dark,s*.09,.03,.265,head)}
  const nose=add(new THREE.ConeGeometry(.03,.07,8),skin,0,-.03,.27,head);nose.rotation.x=Math.PI/2;
  const mouth=add(new THREE.SphereGeometry(.04,10,8),red,0,-.12,.235,head);mouth.scale.set(1.4,.4,.5);
  const arm=s=>{const p=new THREE.Group();p.position.set(s*.42,1.6,0);grp.add(p);add(new THREE.CapsuleGeometry(.09,.5,4,8),cloth,0,-.3,0,p);add(new THREE.SphereGeometry(.09,10,8),skin,0,-.68,0,p);return p};
  const leg=s=>{const p=new THREE.Group();p.position.set(s*.15,.85,0);grp.add(p);add(new THREE.CapsuleGeometry(.12,.5,4,8),dark,0,-.4,0,p);return p};
  const aR=arm(1),aL=arm(-1),lR=leg(1),lL=leg(-1);
  const sw=new THREE.Group();sw.position.set(0,-.68,.1);aR.add(sw);
  add(new THREE.BoxGeometry(.06,.9,.015),M(0xcfd8e6),0,.5,0,sw);add(new THREE.BoxGeometry(.25,.05,.05),gold,0,.05,0,sw);
  grp.userData={aR,aL,lR,lL};return grp;
}

// ---------- PREVIEW ----------
const pv=new THREE.Scene();pv.background=new THREE.Color(0x14102a);
pv.add(new THREE.HemisphereLight(0xaab8ff,0x221133,.9));const kl=new THREE.DirectionalLight(0xffd9a0,2.2);kl.position.set(3,4,4);pv.add(kl);
const rim=new THREE.DirectionalLight(0xff4f9a,2);rim.position.set(-3,2,-3);pv.add(rim);
let pvHuman=null,pvRot=0.4;
function showPreview(){if(pvHuman)pv.remove(pvHuman);pvHuman=makeHuman(S.g);pvHuman.rotation.y=pvRot;pv.add(pvHuman);$('cdesc').textContent=CH[S.g];
  document.querySelectorAll('[data-g]').forEach(b=>b.classList.toggle('sel',b.dataset.g===S.g))}
document.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{S.g=b.dataset.g;showPreview()});
let drag=false;addEventListener('mousedown',e=>{if(mode==='menu')drag=true});addEventListener('mouseup',()=>drag=false);
addEventListener('mousemove',e=>{if(drag&&pvHuman){pvRot+=e.movementX*.01}});
$('name').value=S.name;if(load())$('cont').hidden=false;showPreview();

// ---------- WORLD ----------
const W=new THREE.Scene(),H=(x,z)=>Math.sin(x*.05)*3+Math.cos(z*.04)*3+Math.sin((x+z)*.1)*1.2;
W.fog=new THREE.Fog(0x9ad0ff,60,260);
const hemi=new THREE.HemisphereLight(0xffffff,0x445533,.8),sun=new THREE.DirectionalLight(0xffffff,2);W.add(hemi,sun);
const gg=new THREE.PlaneGeometry(400,400,140,140);gg.rotateX(-Math.PI/2);const pos=gg.attributes.position,col=[];
const zoneAt=x=>x>60?'HELL VALLEY':x<-60?'FROZEN KINGDOM':'ELYNDRA KINGDOM';
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,H(x,z));
  const c=new THREE.Color(x>60?0x7a1c10:x<-60?0xe8f4ff:0x3f9a4a);c.offsetHSL(0,0,(Math.sin(x*.7)*Math.cos(z*.6))*.04);col.push(c.r,c.g,c.b)}
gg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gg.computeVertexNormals();
W.add(new THREE.Mesh(gg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1})));
const lava=new THREE.Mesh(new THREE.PlaneGeometry(90,300),new THREE.MeshBasicMaterial({color:0xff5a1a,transparent:true,opacity:.0}));
for(let i=0;i<260;i++){const x=(Math.random()-.5)*380,z=(Math.random()-.5)*380;if(Math.hypot(x,z)<10)continue;
  const t=new THREE.Group(),hell=x>60,ice=x<-60;
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(.25,.4,2.4,7),new THREE.MeshStandardMaterial({color:hell?0x1a1010:0x6b4a2a}));tr.position.y=1.2;
  const lf=new THREE.Mesh(new THREE.ConeGeometry(1.5,4,8),new THREE.MeshStandardMaterial({color:hell?0x3a0d0d:ice?0xcfe8ff:0x1f7a3a}));lf.position.y=4;t.add(tr,lf);t.position.set(x,H(x,z),z);t.scale.setScalar(.8+Math.random()*.9);W.add(t)}
const sea=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x2a7fd0,transparent:true,opacity:.75}));sea.position.y=-5;W.add(sea);

// ---------- STATE ----------
let mode='menu',player,P=new THREE.Vector3(),vy=0,yaw=0,pitch=.25,hp=100,st=100,hg=100,sprint=false;
let atkCD=0,skCD=0,swing=0,dayT=.3,msgT=0,hurtCD=0,saveT=0;
const K={},enemies=[],MAXE=12,TYPES=[
 {n:'Shadow Wolf',c:0x2a2a3a,sc:[.7,.6,1.1],sp:6,z:'ELYNDRA KINGDOM'},{n:'Hell Beast',c:0xd62a10,sc:[1.1,1.1,1.1],sp:5,z:'HELL VALLEY'},{n:'Frost Knight',c:0x7ab8ff,sc:[.8,1.4,.8],sp:4.5,z:'FROZEN KINGDOM'}];
const maxHP=()=>80+S.level*20,need=()=>S.level*50;
function say(t){const m=$('msg');m.textContent=t;m.style.opacity=1;msgT=2.2}
function startGame(){
  S.name=$('name').value.trim()||'Hunter';mode='play';$('menu').hidden=true;$('hud').hidden=false;
  player=makeHuman(S.g);W.add(player);P.set(S.px||0,0,S.pz||0);hp=maxHP();$('c').requestPointerLock();
  say('Selamat datang di ELYNDRA');if(!enemies.length)for(let i=0;i<MAXE;i++)spawn()}
$('play').onclick=()=>{S={name:S.name,g:S.g,level:1,exp:0,play:0,sens:5,fov:70,food:3,kills:0};startGame()};
$('cont').onclick=()=>{S=load();startGame()};
function spawn(){
  const a=Math.random()*6.28,d=25+Math.random()*60,x=P.x+Math.cos(a)*d,z=P.z+Math.sin(a)*d;
  if(Math.abs(x)>190||Math.abs(z)>190)return;
  const T=TYPES.find(t=>t.z===zoneAt(x)),lvl=1+Math.floor(Math.hypot(x,z)/35);
  const m=new THREE.Group(),b=new THREE.Mesh(new THREE.CapsuleGeometry(.5,.8,6,12),new THREE.MeshStandardMaterial({color:T.c}));b.position.y=.9;m.add(b);
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.09),new THREE.MeshBasicMaterial({color:0xff2020}));e.position.set(s*.2,1.3,.42);m.add(e)}
  m.scale.set(...T.sc);m.position.set(x,H(x,z),z);W.add(m);
  const ui=document.createElement('div');ui.innerHTML=`${T.n} Lv.${lvl}<b><i></i></b>`;$('bars').appendChild(ui);
  enemies.push({m,ui,bar:ui.querySelector('i'),T,lvl,hp:30+lvl*15,max:30+lvl*15,cd:0})}
function dmgText(v,p,crit){const d=document.createElement('div');d.className='dmg'+(crit?' crit':'');d.textContent=v;
  const q=p.clone().project(cam);d.style.left=(q.x*.5+.5)*innerWidth+'px';d.style.top=(-q.y*.5+.5)*innerHeight+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),800)}
function hit(e,base){const crit=Math.random()<.15,v=Math.round(base*(.8+Math.random()*.4)*(crit?2:1)*(1+S.level*.1));e.hp-=v;
  dmgText(v,e.m.position.clone().setY(e.m.position.y+2),crit);
  if(e.hp<=0){W.remove(e.m);e.ui.remove();enemies.splice(enemies.indexOf(e),1);S.exp+=20+e.lvl*10;S.kills++;
    if(Math.random()<.5){S.food++;say('+1 Makanan')}
    if(S.exp>=need()){S.exp-=need();S.level++;hp=maxHP();say('LEVEL UP! Lv.'+S.level)}
    setTimeout(spawn,3000)}}
function front(){return new THREE.Vector3(Math.sin(player.rotation.y),0,Math.cos(player.rotation.y))}
function attack(){if(atkCD>0)return;atkCD=.45;swing=.3;const f=front();
  enemies.slice().forEach(e=>{const d=e.m.position.clone().sub(P);if(d.length()<4&&d.normalize().dot(f)>.2)hit(e,18)})}
function skill(){if(skCD>0)return;skCD=6;say(S.g==='m'?'SHADOW BURST':'STAR NOVA');
  const ring=new THREE.Mesh(new THREE.RingGeometry(.5,1,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:S.g==='m'?0x9a4dff:0xffe27a,transparent:true,side:2}));
  ring.position.copy(P).setY(P.y+.3);W.add(ring);let t=0;const iv=setInterval(()=>{t+=.04;ring.scale.setScalar(1+t*9);ring.material.opacity=1-t*1.1;if(t>.9){W.remove(ring);clearInterval(iv)}},16);
  enemies.slice().forEach(e=>{if(e.m.position.distanceTo(P)<9)hit(e,50)})}
addEventListener('keydown',e=>{K[e.code]=1;if(mode!=='play')return;
  if(e.code==='KeyE'&&S.food>0&&hg<100){S.food--;hg=Math.min(100,hg+35);hp=Math.min(maxHP(),hp+10);say('Makan +35 Hunger')}
  if(e.code==='KeyM')$('map').hidden=!$('map').hidden});
addEventListener('keyup',e=>K[e.code]=0);
addEventListener('mousedown',e=>{if(mode!=='play')return;if(document.pointerLockElement!==$('c')){return}e.button===0?attack():e.button===2&&skill()});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(mode==='play'&&document.pointerLockElement){yaw-=e.movementX*.0006*S.sens;pitch=Math.max(-.3,Math.min(1.1,pitch+e.movementY*.0006*S.sens))}});
document.addEventListener('pointerlockchange',()=>{if(mode==='play'&&!document.pointerLockElement){mode='pause';save();$('pause').hidden=false;$('sens').value=S.sens;$('fov').value=S.fov}});
$('sens').oninput=e=>S.sens=+e.target.value;$('fov').oninput=e=>{S.fov=+e.target.value;cam.fov=S.fov;cam.updateProjectionMatrix()};
$('resume').onclick=()=>{$('pause').hidden=true;mode='play';$('c').requestPointerLock()};
$('quit').onclick=()=>{save();location.reload()};
function save(){S.px=P.x;S.pz=P.z;localStorage.setItem(KEY,JSON.stringify(S))}

// ---------- MAP ----------
function drawMap(){const c=$('map').getContext('2d'),s=420/400,X=x=>(x+200)*s;
  const g=c.createLinearGradient(0,0,420,0);g.addColorStop(0,'#dff0ff');g.addColorStop(.35,'#dff0ff');g.addColorStop(.35,'#3f9a4a');g.addColorStop(.65,'#3f9a4a');g.addColorStop(.65,'#c0391b');g.addColorStop(1,'#c0391b');
  c.fillStyle=g;c.fillRect(0,0,420,420);c.fillStyle='#fff';c.font='600 12px Inter';c.fillText('FROZEN',20,20);c.fillText('ELYNDRA',185,20);c.fillText('HELL VALLEY',320,20);
  c.fillStyle='#f33';enemies.forEach(e=>{c.beginPath();c.arc(X(e.m.position.x),X(e.m.position.z),3,0,7);c.fill()});
  c.fillStyle='#fff';c.strokeStyle='#07f';c.lineWidth=3;c.beginPath();c.arc(X(P.x),X(P.z),6,0,7);c.fill();c.stroke()}

// ---------- LOOP ----------
const clk=new THREE.Clock(),v3=new THREE.Vector3(),lerpC=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
function frame(){requestAnimationFrame(frame);const dt=Math.min(clk.getDelta(),.05),t=clk.elapsedTime;
  if(mode==='menu'){if(!drag)pvRot+=dt*.5;pvHuman.rotation.y=pvRot;pvHuman.userData.aR.rotation.x=Math.sin(t*1.5)*.05;
    cam.fov=40;cam.updateProjectionMatrix();cam.position.set(-1.2,1.6,5.2);cam.lookAt(-1.2,1.2,0);R.render(pv,cam);return}
  if(mode==='play'){
    S.play+=dt;dayT=(dayT+dt/150)%1;
    const fw=(K.KeyW?1:0)-(K.KeyS?1:0),rt=(K.KeyD?1:0)-(K.KeyA?1:0);
    v3.set(-Math.sin(yaw)*fw+Math.cos(yaw)*rt,0,-Math.cos(yaw)*fw-Math.sin(yaw)*rt);const mv=v3.lengthSq()>0;
    sprint=K.ShiftLeft&&mv&&st>0;const sp=sprint?10:5.5;
    if(mv){v3.normalize();P.x+=v3.x*sp*dt;P.z+=v3.z*sp*dt;player.rotation.y=Math.atan2(v3.x,v3.z)}
    P.x=Math.max(-195,Math.min(195,P.x));P.z=Math.max(-195,Math.min(195,P.z));
    const gy=H(P.x,P.z);if(K.Space&&P.y<=gy+.05){vy=9;st=Math.max(0,st-8)}vy-=22*dt;P.y+=vy*dt;if(P.y<=gy){P.y=gy;vy=0}
    st=Math.max(0,Math.min(100,st+(sprint?-22:14)*dt));hg=Math.max(0,hg-.35*dt);
    if(hg<=0)hp-=2*dt;else if(hp<maxHP())hp+=.8*dt;
    atkCD-=dt;skCD-=dt;hurtCD-=dt;swing-=dt;saveT+=dt;if(saveT>10){saveT=0;save()}
    player.position.copy(P);const u=player.userData,ph=t*(sprint?14:9),amp=mv?(sprint?.9:.6):0;
    u.lL.rotation.x=Math.sin(ph)*amp;u.lR.rotation.x=-Math.sin(ph)*amp;u.aL.rotation.x=-Math.sin(ph)*amp*.8;
    u.aR.rotation.x=swing>0?-Math.sin((.3-swing)/.3*Math.PI)*2.4:Math.sin(ph)*amp*.8;
    // enemies
    for(const e of enemies){const d=P.clone().sub(e.m.position),dist=d.length();e.m.rotation.y=Math.atan2(d.x,d.z);
      if(dist<35&&dist>1.8){d.y=0;d.normalize();e.m.position.addScaledVector(d,e.T.sp*dt)}
      e.m.position.y=H(e.m.position.x,e.m.position.z);e.cd-=dt;
      if(dist<2.2&&e.cd<=0){e.cd=1.2;hp-=3+e.lvl*2;hurtCD=.2}
      const q=e.m.position.clone();q.y+=2.4*e.m.scale.y;q.project(cam);
      const vis=q.z<1&&dist<45;e.ui.style.display=vis?'block':'none';e.ui.style.left=(q.x*.5+.5)*innerWidth+'px';e.ui.style.top=(-q.y*.5+.5)*innerHeight+'px';e.bar.style.width=Math.max(0,e.hp/e.max*100)+'%'}
    if(hp<=0){hp=maxHP();hg=60;P.set(0,0,0);say('Kamu gugur... bangkit di Elyndra')}
    if(msgT>0){msgT-=dt;if(msgT<=0)$('msg').style.opacity=0}
    // camera
    const dist=8;cam.fov=S.fov;cam.updateProjectionMatrix();
    cam.position.set(P.x+Math.sin(yaw)*Math.cos(pitch)*dist,P.y+2+Math.sin(pitch)*dist,P.z+Math.cos(yaw)*Math.cos(pitch)*dist);
    cam.position.y=Math.max(cam.position.y,H(cam.position.x,cam.position.z)+.8);cam.lookAt(P.x,P.y+1.6,P.z);
    // HUD
    $('hp').style.width=hp/maxHP()*100+'%';$('st').style.width=st+'%';$('hg').style.width=hg+'%';
    $('who').textContent=`${S.name} · Lv.${S.level}`;$('sup').textContent=`Makanan: ${S.food}  ·  EXP ${S.exp}/${need()}`;
    $('quest').innerHTML=`<b>Main Quest</b><br>Basmi monster Abyss<br>${Math.min(S.kills,10)}/10`+(S.kills>=10?'<br>Selesai!':'');
    $('cd').textContent=skCD>0?skCD.toFixed(1)+'s':'SIAP';$('zone').textContent=zoneAt(P.x);
    if($('map').hidden===false)drawMap();
    while(enemies.length<MAXE&&Math.random()<.02)spawn()}
  // day/night
  const dl=Math.max(0,Math.sin(dayT*Math.PI*2)*.5+.5),sky=lerpC(0x0b1030,P.x>60?0x6a2a1a:0x9ad0ff,dl);
  W.background=sky;W.fog.color=sky;sun.intensity=.3+dl*1.8;hemi.intensity=.25+dl*.6;sun.position.set(Math.cos(dayT*6.28)*80,Math.sin(dayT*6.28)*80+30,40).add(P);
  R.render(W,cam)}
frame();
