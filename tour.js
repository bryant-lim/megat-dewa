// The 30-second tour: six places, five seconds each, then the visitor is back where they were and in control.
// It plays by itself on the first visit and again from the menu.
const TOUR={on:false,LEN:5,HOUR:18.75,i:0,t:0,go:false,back:null,h:null,done:null,
 // F is the place's own frame, or null for map metres. c: camera from, to. l: what it looks at, from, to
 S:()=>[{n:'Ah Gong House',F:OH,c:[[-24,3,27],[-19.5,2.6,25.2]],l:[[-10,4,13],[-10,3.6,13]],f:56},
  {n:'K106 Railway Bridge',c:[[1332,15,1162],[1346,24,1190]],l:[[1290,5,1085],[1298,6,1050]],f:56},
  {n:'SJK(C) Pei Min',F:PM,c:[[-7.6,2,34.4],[-6.9,2.2,32]],l:[[1.5,5.6,3],[2,5.8,2]],f:62},
  {n:'Keng Heng Beow 慶興廟',F:KH,c:[[-10,1.6,40],[-4,1.9,38]],l:[[1,6,6],[1,6.2,6]],f:58},
  {n:'Wat Boonyaram',F:{x:WB.x,z:WB.z,at:(u,v)=>WB.at(u,-v)},c:[[-6,2.4,8],[-3.6,2.5,6]],l:[[0,5,-30],[0,5,-30]],f:58},
  {n:'Bukit Mok Cun',c:[[-600,14,-5116],[-640,20,-5100]],l:[[-900,34,-5010],[-900,36,-5010]],f:58}],
 init(h){this.h=h;h.$('tk').onclick=()=>this.stop();h.$('ta').onclick=()=>this.start()},
 at(s,k,j){const a=s[k],q=[0,1,2].map(i=>a[0][i]+(a[1][i]-a[0][i])*j),F=s.F;if(!F)return q;const p=F.at(q[0],q[2]);return[p[0],this.h.W.H(F.x,F.z)+q[1],p[1]]},
 start(done){if(this.on)return;const{$,P,tr}=this.h;this.h.shut();this.L=this.S();this.done=done||null;this.back=Object.assign({},P);this.on=true;this.go=false;this.i=-1;P.v=0;$('hud').classList.add('cine');$('tour').hidden=false;$('tk').querySelector('span').textContent=tr('Skip');this.h.$('fade').textContent='';this.next()},
 // the new neighbourhood is built behind a short fade, and the clock waits for it
 next(){const f=this.h.$('fade');this.go=false;f.classList.add('on');clearTimeout(this.w);this.w=setTimeout(()=>{if(!this.on)return;if(++this.i>=this.L.length){this.end();return}const s=this.L[this.i],c=this.at(s,'c',0),l=this.at(s,'l',0);this.h.scout(c[0],c[2],Math.atan2(-(l[0]-c[0]),-(l[2]-c[2])));
   this.h.$('tl2').textContent=this.h.tr(s.n);this.t=0;requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{if(this.on){this.go=true;f.classList.remove('on')}},60)))},250)},
 cam(dt){if(!this.on||this.i<0)return;const s=this.L[Math.min(this.i,this.L.length-1)];if(this.go){this.t+=dt;if(this.t>=this.LEN)this.next()}
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,k=still?.5:Math.min(1.06,this.t/this.LEN),c=this.at(s,'c',k),l=this.at(s,'l',k),m=this.h.cam;m.position.set(...c);m.up.set(0,1,0);m.lookAt(...l);m.fov=innerWidth<innerHeight?Math.min(84,s.f*1.32):s.f;
  this.h.$('tb2').style.transform=`scaleX(${Math.min(1,(this.i+Math.min(1,this.t/this.LEN))/this.L.length).toFixed(4)})`},
 stop(){if(!this.on||this.i>=this.L.length)return;this.i=this.L.length-1;this.next()},
 end(){const{$,P}=this.h,b=this.back;clearTimeout(this.w);this.on=this.go=false;Object.assign(P,b);this.back=null;this.h.scout(P.x,P.z,P.yaw,b);$('hud').classList.remove('cine');$('tour').hidden=true;this.h.seen();const d=this.done;this.done=null;if(d)d();requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>$('fade').classList.remove('on'),120)))}};
