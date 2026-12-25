// Kampung hunt: ten things to find. Get close and look at one to collect it; all ten earn a badge.
const HUNT={on:false,got:new Set(),t:0,rest:0,h:null,L:null,
 // k: saved name. n: what it is, shown once found. c: the clue. r: how close, in metres
 items:()=>[{k:'tractor',n:'Red tractor',c:'It rests under the porch of Ah Gong House.',p:OH.at(-10.8,14.9),r:8},
  {k:'lily',n:'Water lilies',c:'Pink flowers floating beside Ah Gong House.',p:OH.at(-27.6,4),r:14},
  {k:'galant',n:'KK 9701',c:'An old white car. Read its number plate.',p:OH.at(-16.6,16.15),r:7},
  {k:'cart',n:'Tricycle cart',c:'In a roadside hut by the white house with two rows of arches.',p:HS.at(20.5,14.6),r:9},
  {k:'palms',n:'Palms in a blue tyre',c:'Red stems growing from a painted tyre outside SMK Megat Dewa.',p:SG.at(7.6,2.6),r:9},
  {k:'gazebo',n:'Timber gazebo',c:'A small wooden roof beside the gate of SJK(C) Pei Min.',p:PM.at(25.1,76.6),r:10},
  {k:'burner',n:'Joss paper burner',c:'A little pagoda in the yard of Keng Heng Beow.',p:KH.at(-13,33.6),r:9},
  {k:'pond',n:'Rock garden pond',c:'Still water ringed with stones, inside Wat Boonyaram.',p:WB.at(-19.5,42.6),r:10},
  {k:'swing',n:'Garden swing',c:'Somewhere to sit outside the car paint workshop.',p:null,r:9},
  {k:'lookout',n:'The lookout',c:'Follow the trail on Bukit Mok Cun until it ends.',p:MOK.trail[MOK.trail.length-1],r:8}],
 init(h,got){this.h=h;const $=h.$;this.L=this.items();const s=this.L.find(q=>q.k==='swing');if(h.W.swing){const e=h.W.swing.matrixWorld.elements;s.p=[e[12],e[14]]}this.L=this.L.filter(q=>q.p);for(const k of got||[])if(this.L.some(q=>q.k===k))this.got.add(k);
  $('hb').onclick=()=>this.open();$('hx').onclick=()=>this.close();$('hg').onclick=()=>this.badge();this.count()},
 count(){this.h.$('hn').textContent=`${this.got.size}/${this.L.length}`},
 tick(dt){this.rest-=dt;if((this.t-=dt)>0)return;this.t=.25;const{P,$,cam}=this.h;let near=false;const e=cam.matrixWorld.elements,l=Math.hypot(e[8],e[10])||1;
  for(const q of this.L){if(this.got.has(q.k))continue;const x=q.p[0]-P.x,z=q.p[1]-P.z,d=Math.hypot(x,z);if(d<45)near=true;if(d<q.r&&this.rest<=0&&(d<3||(x*-e[8]+z*-e[10])/(d*l)>.45)){this.find(q);break}}
  $('hb').classList.toggle('near',near)},
 find(q){const{tr,say,save,chime}=this.h;this.got.add(q.k);this.rest=3.2;this.count();chime();save();if(this.got.size===this.L.length){say(tr('You found all {0}! Your badge is ready.',this.L.length),4);setTimeout(()=>{if(!this.h.busy())this.open()},2600)}else say(tr('Found: {0}. {1} of {2}',tr(q.n),this.got.size,this.L.length),3.5)},
 open(){if(this.on)return;const{$,tr,P}=this.h;this.h.shut();this.on=true;const o=$('hl');o.textContent='';for(const q of this.L){const g=this.got.has(q.k),r=document.createElement('li'),i=document.createElement('i'),b=document.createElement('b'),s=document.createElement('span'),d=Math.hypot(q.p[0]-P.x,q.p[1]-P.z);r.className=g?'got':'';i.textContent=g?'✓':'?';b.textContent=g?tr(q.n):tr(q.c);s.textContent=g?tr('Found'):d>950?(d/1000).toFixed(1)+' km':Math.max(10,Math.round(d/10)*10)+' m';r.append(i,b,s);o.append(r)}
  const all=this.got.size===this.L.length;$('hp').textContent=all?tr('You found everything. Here is your badge.'):tr('Get close to each one and look at it. Found {0} of {1}.',this.got.size,this.L.length);$('hg').hidden=!all;$('hunt').hidden=false;$('hd').scrollTop=0;this.h.veil();$('hx').focus({preventScroll:true})},
 close(){if(!this.on)return;this.on=false;this.h.$('hunt').hidden=true;this.h.veil()},
 async badge(){const{tr}=this.h,S=1080,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),F='Outfit,"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';try{await Promise.all([document.fonts.load('700 60px Outfit'),document.fonts.load('500 60px Outfit')])}catch(e){}
  const sky=g.createLinearGradient(0,0,0,S);sky.addColorStop(0,'#2a1730');sky.addColorStop(.55,'#c8663c');sky.addColorStop(.72,'#ffc46b');sky.addColorStop(.721,'#5a6b35');sky.addColorStop(1,'#26351f');g.fillStyle='#1a0f17';g.fillRect(0,0,S,S);
  g.save();g.beginPath();g.arc(540,500,400,0,7);g.clip();g.fillStyle=sky;g.fillRect(0,0,S,S);g.fillStyle='#fff0c4';g.beginPath();g.arc(540,700,120,Math.PI,0);g.fill();
  // the hill, the padi rows and two palms
  g.fillStyle='#4a2f3a';g.beginPath();g.moveTo(120,778);g.quadraticCurveTo(250,690,300,640);g.quadraticCurveTo(296,560,350,548);g.quadraticCurveTo(410,556,408,640);g.quadraticCurveTo(470,720,600,778);g.fill();g.strokeStyle='#ffc46b66';g.lineWidth=5;for(let i=-9;i<10;i++){g.beginPath();g.moveTo(540+i*34,780);g.lineTo(540+i*150,1000);g.stroke()}
  g.strokeStyle='#1d1318';g.fillStyle='#1d1318';for(const[x,y,k]of[[800,560,1],[868,630,.72]]){g.lineWidth=16*k;g.beginPath();g.moveTo(x+14*k,830);g.quadraticCurveTo(x-14*k,700,x,y);g.stroke();for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI,r=122*k;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6-34*k,x+Math.cos(a)*r,y+Math.sin(a)*r*.55+34*k);g.quadraticCurveTo(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6-4*k,x,y);g.fill()}}g.restore();
  g.strokeStyle='#ffdc8c';g.lineWidth=14;g.beginPath();g.arc(540,500,400,0,7);g.stroke();g.lineWidth=3;g.beginPath();g.arc(540,500,424,0,7);g.stroke();
  g.textAlign='center';g.shadowColor='#000a';g.shadowBlur=26;g.fillStyle='#ffdc8c';g.font=`700 92px ${F}`;g.fillText('Anak Kampung',540,336,720);g.fillStyle='#fff';g.font=`600 44px ${F}`;g.fillText('Megat Dewa, Kedah',540,404,640);g.shadowBlur=0;
  g.font=`600 40px ${F}`;g.fillText(tr('Found all {0} hidden things',this.L.length),540,986,960);g.font=`500 30px ${F}`;g.fillStyle='#ffdcb8';g.fillText('megatdewa.creativatestudio.my',540,1036);this.close();PHOTO.show(c,'megat-dewa-badge',tr('Your badge'))}};
