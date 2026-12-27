// 求Datuk公: the red Datuk Gong shrine in the yard of Hui Car Paint Workshop. Walk up to it and the visitor kneels, bows three times,
// makes a wish, and is given a number of four digits. The number is drawn at random and means nothing.
const WISH={on:false,ph:'',t:0,k:0,p:0,b:0,wait:0,armed:true,num:'',shown:-1,h:null,
 WALK:2.2,DOWN:1.9,BOW:1.25,HOPE:1.7,DIGIT:.62,UP:1.7,
 init(h){this.h=h;const G=h.W.wshopG;if(!G)return;const a=156/57.3,c=Math.cos(a),s=Math.sin(a);
  // the shrine's own frame: u to its side, v out of its open front
  this.at=(u,v)=>WSHOP.at(-11+u*c+v*s,8.4-u*s+v*c);this.to=(X,Z)=>{const q=WSHOP.to(X,Z),x=q[0]+11,z=q[1]-8.4;return[x*c-z*s,x*s+z*c]};
  this.y=G.position.y+.06;const o=this.at(0,1.5),f=this.at(0,0);this.o=o;this.yaw=Math.atan2(-(f[0]-o[0]),-(f[1]-o[1]));
  // three lit joss sticks, held between the palms
  const J=this.J=new THREE.Group(),m=new THREE.MeshLambertMaterial({color:0xa8342c}),e=new THREE.MeshBasicMaterial({color:new THREE.Color(3,.8,.2)});
  for(let i=-1;i<2;i++){const g=new THREE.Group(),k=new THREE.Mesh(new THREE.CylinderGeometry(.0026,.0026,.34,6),m),t=new THREE.Mesh(new THREE.SphereGeometry(.0052,8,6),e);k.position.y=.12;t.position.y=.292;g.add(k,t);g.rotation.z=-i*.085;J.add(g)}J.visible=false;h.rig.group.add(J);
  const el=h.$('wish');el.addEventListener('pointerdown',e=>{if(e.target.id!=='wic')this.skip()});h.$('wic').onclick=()=>this.rise()},
 // called while walking: a moment in front of the open side is enough
 near(dt){if(!this.o)return false;const{P}=this.h,[u,v]=this.to(P.x,P.z),d=Math.hypot(u,v-1.5);if(!this.armed){if(d>2.8)this.armed=true;return false}
  if(Math.abs(u)<1&&v>1.05&&v<2.6&&Math.abs(P.y-this.y)<1.2){if((this.wait+=dt)>.2){this.start();return true}}else this.wait=0;return false},
 start(){const{$,P,shut}=this.h;shut();this.on=true;this.armed=false;this.wait=0;this.k=this.p=this.b=0;this.shown=-1;this.go('walk');P.v=P.mf=P.ms=0;$('hud').classList.add('cine');
  const r=new Uint32Array(1);crypto.getRandomValues(r);this.num=String(r[0]%10000).padStart(4,'0');
  $('wish').hidden=false;$('wish').className='';$('wis').textContent='';$('wia').textContent='';[...$('win').children].forEach(e=>{e.textContent='';e.className=''})},
 go(ph){this.ph=ph;this.t=0},
 say(s){const e=this.h.$('wis');if(e.textContent!==s)e.textContent=s},
 step(dt){if(!this.on)return;const{P,rig,root,tr}=this.h,S=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};this.t+=dt;const T=this.t;let mx=0,mz=0,tn=0;
  if(this.ph==='walk'){const X=this.o[0]-P.x,Z=this.o[1]-P.z,d=Math.hypot(X,Z),q=Math.min(1.1,d*4),near=d<.05,w=near?this.yaw:Math.atan2(-X,-Z),e=Math.atan2(Math.sin(w-P.face),Math.cos(w-P.face)),a=Math.max(-4.5*dt,Math.min(4.5*dt,e));P.face+=a;tn=dt?a/dt:0;
    if(!near&&Math.abs(e)<1.2){mx=X/d*q;mz=Z/d*q;P.x+=mx*dt;P.z+=mz*dt}if(near&&Math.abs(e)<.03||T>this.WALK+1.5){P.x=this.o[0];P.z=this.o[1];P.face=this.yaw;rig.snap(0,0,.5);this.go('down')}}
  else if(this.ph==='down'){this.k=T/this.DOWN;this.p=T/.9;if(this.k>=1)this.go('bow')}
  else if(this.ph==='bow'){this.say('求Datuk公');const n=T/this.BOW;this.b=n<3?Math.pow(Math.sin(Math.PI*(n%1)),1.5):0;if(n>=3)this.go('hope')}
  else if(this.ph==='hope'){this.b=.22*S(T/.5)*(1-S((T-this.HOPE+.4)/.4));if(T>this.HOPE){this.go('draw');this.h.$('wish').classList.add('num');this.say(tr('Your number'));this.h.tone(196,1.6,.09,'sine',188)}}
  else if(this.ph==='draw'){const E=this.h.$('win').children,n=Math.min(4,Math.floor(T/this.DIGIT));for(let i=0;i<4;i++){if(i<n){if(this.shown<i){this.shown=i;E[i].textContent=this.num[i];E[i].className='set';this.h.tone([784,880,1047,1319][i],.5,.06)}}else{const s=String(Math.floor(T*18+i*3.7)%10);if(E[i].textContent!==s)E[i].textContent=s}}
    if(n===4){this.go('done');this.h.$('wish').classList.add('done');this.h.$('wia').textContent=tr('Your number is {0}',this.num.split('').join(' '));this.h.$('wic').focus({preventScroll:true})}}
  else if(this.ph==='up'){this.k=1-T/this.UP;this.p=1-T/.8;if(this.k<=0){this.end();return}}
  this.k=Math.max(0,Math.min(1,this.k));this.p=Math.max(0,Math.min(1,this.p));
  const v=this.to(P.x,P.z)[1],y=v<2.2?this.y:P.y;P.y+=(y-P.y)*Math.min(1,dt*10);P.v=Math.hypot(mx,mz);
  root.position.set(P.x,P.y,P.z);root.rotation.y=P.face;const c=Math.cos(P.face),s=Math.sin(P.face);
  if(this.ph==='walk')rig.stride(dt,-mx*s-mz*c,mx*c-mz*s,tn);else rig.kneel(dt,this.k,this.p,this.b);
  const J=this.J;J.visible=this.p>.72&&this.ph!=='up';if(J.visible){const[a,b]=rig.hands;J.position.copy(a.position).add(b.position).multiplyScalar(.5);J.quaternion.copy(a.quaternion).slerp(b.quaternion,.5);J.rotateX(-Math.PI/2)}
  // the two red lamps on the altar brighten while the number comes
  const g=this.ph==='draw'||this.ph==='done'?1:0;this.g=(this.g||0)+(g-(this.g||0))*Math.min(1,dt*3);this.h.W.shrineM.color.setRGB(1+1.6*this.g,.35+.5*this.g,.16+.2*this.g)},
 // from behind one shoulder, so both the visitor and the altar are in the picture; the number has the other half
 cam(dt){if(!this.on)return;const{cam,P,W}=this.h,wide=innerWidth>innerHeight,q=this.at(...(wide?[-1.35,3]:[-1.2,3.1])),l=this.at(...(wide?[-.3,.9]:[.05,1.05])),k=1-Math.exp(-(dt||0)*2.2);
  const y=this.y+(wide?1.42:1.55),ly=this.y+(wide?.78:.42);if(!this.c||this.ph==='walk'&&this.t<=dt*1.5){this.c=[q[0],y,q[1]];this.r=0}
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;this.r+=((this.ph==='draw'||this.ph==='done'?1:0)-this.r)*k*.5;const z=calm?0:this.r*.12;
  cam.position.set(q[0]+(l[0]-q[0])*z,y+(ly-y)*z,q[1]+(l[1]-q[1])*z);cam.position.y=Math.max(cam.position.y,W.ground(q[0],q[1],P.y).y+.5);cam.up.set(0,1,0);cam.lookAt(l[0],ly,l[1]);cam.fov=wide?50:66},
 // a tap or a key goes straight to the number; once it is there, the same key stands up
 skip(){if(!this.on)return;if(this.ph==='done')return;if(this.ph==='up'){this.t=this.UP;return}if(this.ph==='draw'){this.t=this.DIGIT*4;return}if(this.ph==='walk'){const{P}=this.h;P.x=this.o[0];P.z=this.o[1];P.face=this.yaw}this.k=this.p=1;this.b=0;this.h.rig.snap(0,0,.5);this.go('hope');this.t=this.HOPE},
 key(){this.ph==='done'?this.rise():this.skip()},
 rise(){if(this.ph!=='done')return;this.b=0;this.go('up');this.h.$('wish').className='out'},
 end(){const{P,rig,$,view}=this.h;this.on=false;this.ph='';this.J.visible=false;this.c=null;this.h.W.shrineM.color.setHex(0xff5a2a);rig.snap(0,0,.4);P.yaw=P.face=this.yaw;P.vx=P.vz=0;view.yaw=view.pitch=0;$('wish').hidden=true;$('hud').classList.remove('cine')}};
