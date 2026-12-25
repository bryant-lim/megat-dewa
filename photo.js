// Photo mode: walk the camera round the rider, choose a shape, and get a framed picture to share or keep.
const PHOTO={on:false,wide:false,rider:true,yaw:.6,pitch:-.13,d:5,shot:null,h:null,pt:new Map(),pd:0,busy:false,
 init(h){this.h=h;const $=h.$,v=$('ps');$('pho').onclick=()=>this.open();$('px').onclick=()=>this.close();$('pt').onclick=()=>this.take();$('pw').onclick=()=>{this.wide=!this.wide;this.frame()};$('pr').onclick=()=>{this.rider=!this.rider;this.frame()};
  $('ix').onclick=()=>this.shut();$('ia').onclick=()=>this.share();$('is').onclick=()=>this.save();
  const two=()=>{const[a,b]=[...this.pt.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
  v.addEventListener('pointerdown',e=>{this.pt.set(e.pointerId,[e.clientX,e.clientY]);if(this.pt.size===2)this.pd=two();try{v.setPointerCapture(e.pointerId)}catch(_){}});
  v.addEventListener('pointermove',e=>{const p=this.pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;if(this.pt.size===2){const d=two();if(this.pd>10&&d>10)this.zoom(this.pd/d);this.pd=d}else if(this.pt.size===1)this.turn(dx*.006,dy*.004)});
  for(const t of['pointerup','pointercancel','lostpointercapture'])v.addEventListener(t,e=>this.pt.delete(e.pointerId));v.addEventListener('wheel',e=>this.zoom(Math.exp(e.deltaY*.0012)),{passive:true});addEventListener('resize',()=>this.on&&this.frame())},
 turn(a,b){this.yaw-=a;this.pitch=Math.max(-1.1,Math.min(.62,this.pitch-b))},zoom(k){this.d=Math.max(2.2,Math.min(26,this.d*k))},
 open(){if(this.on)return;const{$,P}=this.h;this.h.shut();this.on=true;P.v=0;this.yaw=.6;this.pitch=-.13;this.d=this.h.drive()?7.5:this.h.foot()?3.4:4.8;$('hud').classList.add('cine');$('photo').hidden=false;this.frame()},
 close(){if(!this.on)return;const $=this.h.$;this.on=false;this.pt.clear();$('hud').classList.remove('cine');$('photo').hidden=true},
 size(){return this.wide?[1620,1080]:[1080,1350]},
 // the bright window on the screen is exactly what the picture will hold
 frame(){const{$,tr}=this.h,[w,h]=this.size(),tall=innerWidth<innerHeight||innerWidth<=600,k=Math.min((tall?innerWidth*.94:innerWidth-300)/w,(tall?innerHeight-230:innerHeight*.94)/h),f=$('pf');this.fh=h*k;f.style.width=w*k+'px';f.style.height=h*k+'px';$('pw').querySelector('span').textContent=tr(this.wide?'Tall':'Wide');$('pr').querySelector('span').textContent=tr(this.rider?'Hide rider':'Show rider')},
 cam(){if(!this.on)return;const{P,cam,W}=this.h,y=P.yaw+this.yaw,p=Math.min(this.pitch,.02),d=this.h.clear(y,p,this.d),up=Math.max(0,this.pitch),x=P.x+Math.sin(y)*d*Math.cos(p),z=P.z+Math.cos(y)*d*Math.cos(p),q=1.05;
  cam.position.set(x,Math.max(P.y+q+.15-Math.sin(p)*d,W.ground(x,z,P.y).y+.35),z);cam.up.set(0,1,0);cam.lookAt(P.x,P.y+q+Math.tan(up)*d*1.5,P.z);cam.fov=46;
  if(this.busy){const[w,h]=this.size();cam.fov=2*Math.atan(Math.tan(23*Math.PI/180)*this.fh/innerHeight)*180/Math.PI;cam.aspect=w/h}},
 async take(){if(this.busy||!this.on)return;const{$,tr}=this.h;const f=$('pl2');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');
  const[w,h]=this.size(),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');this.busy=true;try{g.drawImage(this.h.shoot(w,h),0,0,w,h)}finally{this.busy=false;this.h.unshoot()}
  try{await document.fonts.load('700 60px Outfit')}catch(e){}
  const u=w/1080,m=54*u,o=g.createLinearGradient(0,h-300*u,0,h);o.addColorStop(0,'#0a050800');o.addColorStop(1,'#0a0508d0');g.fillStyle=o;g.fillRect(0,h-300*u,w,300*u);g.strokeStyle='#ffdc8c';g.lineWidth=4*u;g.strokeRect(24*u,24*u,w-48*u,h-48*u);
  const F='Outfit,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif',at=this.h.place();g.textBaseline='alphabetic';g.fillStyle='#ffdc8c';g.font=`700 ${74*u}px ${F}`;g.fillText('Megat Dewa',m,h-100*u);g.fillStyle='#fff';g.font=`500 ${32*u}px ${F}`;g.fillText(at?`${tr(at)}, Kedah`:'Kedah, Malaysia',m,h-54*u,w*.52);
  g.textAlign='right';g.font=`500 ${28*u}px ${F}`;g.fillText('megatdewa.creativatestudio.my',w-m,h-54*u,w*.42);this.show(c,'megat-dewa',tr('Your picture'))},
 // one card for photos and for the hunt badge
 show(c,name,title){const{$,tr}=this.h;c.toBlob(b=>{if(!b){this.h.say(tr('That picture did not work. Try again.'));return}this.shut();this.shot={b,name:name+'.jpg',u:URL.createObjectURL(b)};const f=new File([b],this.shot.name,{type:'image/jpeg'});let s=false;try{s=!!(navigator.canShare&&navigator.canShare({files:[f]}))}catch(e){}this.shot.f=f;$('ii').src=this.shot.u;$('ii').alt=title;$('it').textContent=title;$('ia').hidden=!s;$('in').hidden=!this.h.touch;$('pic').hidden=false;this.h.veil();$('ix').focus({preventScroll:true})},'image/jpeg',.92)},
 share(){const s=this.shot;if(s)navigator.share({files:[s.f],title:'Megat Dewa',text:'https://megatdewa.creativatestudio.my/'}).catch(e=>{if(e.name!=='AbortError')this.save()})},
 save(){const s=this.shot;if(!s)return;const a=document.createElement('a');a.href=s.u;a.download=s.name;document.body.append(a);a.click();a.remove()},
 shut(){const s=this.shot;this.shot=null;if(s)URL.revokeObjectURL(s.u);this.h.$('ii').removeAttribute('src');this.h.$('pic').hidden=true;this.h.veil()}};
