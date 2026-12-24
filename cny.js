// Lunar New Year: lanterns at the house, the workshop, the school and the temples, three giant dragon joss sticks
// in the yard of Keng Heng Beow, the red hall lit up opposite, family and visitors, red clothes for the two on the bench, and festive songs.
// CNY.on is what this visitor sees. It goes up for everyone on Lunar New Year's Eve and comes down
// after Chap Goh Meh, by the date on the visitor's own phone or computer, checked when the page opens.
const CNY={on:false,start:Date.UTC(2027,1,4,16),end:Date.UTC(2027,1,20,16), // midnight in Malaysia as 5 February 2027 begins, and as 20 February 2027 ends
  season:()=>Date.now()>=CNY.start&&Date.now()<CNY.end,
  bbq:[-6.9,5.8],table:[-10.4,2],sites:[],solids:[],lights:[],smoke:[],glow:[],folk:[],built:false,
  // where the joss sticks stand, in the temple's own frame, and the four tall poles that carry the lantern ropes over the yard
  joss:[-3.4,32.2],khP:[[-16.6,25],[8.2,23.2],[5.2,43.4],[-8.4,42.4]],
  wbS:[15.5,22,28.5,35,42],pmZ:[34,42,50,58,66],
  // the stone stools round the garden table (workshop.js)
  stools:[0,1,2,3].map(i=>[-10.4+Math.cos(i*1.57+.5)*1.15,2+Math.sin(i*1.57+.5)*1.15]),
  // the two smaller temples: roof centre of the mapped building and the road sign in front
  small:[{x:-1902.5,z:-3637.2,sx:-1897.1,sz:-3623.8},{x:5466.7,z:-3190.3,sx:5473.5,sz:-3155.1}]};
function cnyPrep(W){const BL=W.buildings,add=(p,w,d,fx,fz)=>{solid(BL,p[0],p[1],w,d,fz,-fx);const b=BL[BL.length-1];CNY.solids.push([b,w,d])};
  add(KH.at(...CNY.joss),4.3,1.3,KH.fx,KH.fz);for(const p of CNY.khP)add(KH.at(...p),.3,.3,KH.fx,KH.fz);
  add(WSHOP.at(...CNY.bbq),1.6,.6,WSHOP.fx,WSHOP.fz);add(WSHOP.at(...CNY.table),1.3,1.3,WSHOP.fx,WSHOP.fz);add(WSHOP.at(-5.2,5.9),.7,.45,WSHOP.fx,WSHOP.fz);
  for(const s of CNY.wbS)for(const u of[-3.9,3.9])add(WB.at(u,s),.25,.25,WB.fx,WB.fz);for(const z of CNY.pmZ)add(PM.at(16.2,z),.25,.25,PM.fx,PM.fz);
  for(const t of CNY.small){const b=nearestB(BL.filter(b=>b.k!==9),t.x,t.z);t.b=b;t.F={x:b.x,z:b.z,fx:-b.s,fz:b.c}}}
// the lane across the temple yard is closed to cars while people are about
const cnyShut=s=>{if(!CNY.on||s.c!==3)return false;const[u,v]=KH.to(s.ax+s.dx/2,s.az+s.dz/2);return u>-24&&u<15&&v>18&&v<38};
// put everything up or take it down
function cnySet(W,on){for(const s of CNY.sites)s.off=!on;for(const g of CNY.smoke)g.visible=false;for(const[b,w,d]of CNY.solids){b.w=on?w:-9;b.d=on?d:-9}
  SL.more=SL.more.filter(l=>!l.cny);if(on)SL.more.push(...CNY.lights);LF.at=null;if(W.dress)W.dress(on);if(CNY.car)CNY.car.show(on)}

// ---- one dragon joss stick, foot at y 0, about 5.2 m tall, faces +z
function jossStick(K,C,seed){const k=new Kit(),{flat,plas}=K,orn=CNY.orn,r=rng(seed),cyl=(a,b,h,y,c,n)=>k.add(plas,new THREE.CylinderGeometry(a,b,h,n||18),M4(0,y+h/2,0),c),red=[.52,.05,.05];
  cyl(.10,.10,.8,0,red,12);
  // lotus foot: two rings of petals
  for(let q=0;q<2;q++)for(let i=0;i<9;i++){const a=(i+q*.5)/9*TAU,c=Math.cos(a),s=Math.sin(a),R=.17+q*.03,y=.80+q*.10;k.taper(orn,[[c*R*.7,y-.06,s*R*.7],[c*(R+.13),y+.03,s*(R+.13)],[c*(R+.15),y+.17,s*(R+.15)]],.075,.018,q?C.pet:C.pet2,5,6)}cyl(.25,.19,.10,.80,C.pet2);
  // the stick itself: bands of dyed incense paste with a raised gold cord wound round it
  const N=9,y0=.88,y1=4.74;for(let i=0;i<N;i++){const a=lerp(y0,y1,i/N);cyl(lerp(.185,.165,(i+1)/N),lerp(.185,.165,i/N),(y1-y0)/N,a,C.band[i%C.band.length])}
  {const P=[];for(let i=0;i<=70;i++){const t=i/70,a=-t*TAU*7;P.push([Math.cos(a)*.187,lerp(y0+.05,y1-.05,t),Math.sin(a)*.187])}k.taper(orn,P,.016,.016,[.86,.62,.16],150,4)}
  // a dragon winding down from the top with its head out in front, and a smaller one below it
  const coil=(ya,yb,R,turns,R0,hs,pal,back)=>{const S=[],n=Math.round(turns*9),e=Math.PI/2;for(let i=0;i<=n;i++){const t=i/n,a=e+back*(1-t)*turns*TAU,q=R*(i===0?.96:1);S.push([Math.cos(a)*q,lerp(ya,yb,Math.pow(t,1.05)),Math.sin(a)*q])}
    const L=S[n];S.pop();S.push([L[0]+.10*back,yb-.03,L[2]+.03],[L[0]+.03*back,yb+.05,L[2]+.17],[L[0],yb+.17,L[2]+.30]);
    k.merge(dragon(pal,orn,S,R0,{dor:(t,T,P)=>new V3(P.x,.02,P.z).normalize(),n:n*5,sp:n*3,hs,yaw:-Math.PI/2,pit:-.05}),M4(0,0,0))};
  coil(4.62,2.62,.245,2.75,.082,5.0,C.a,C.w||1);coil(2.42,1.42,.235,1.5,.066,4.9,C.b,-(C.w||1));
  // scrolled clouds and flames standing off the sides
  for(let i=0;i<13;i++){const y=1.15+i*.27,s=i%2?1:-1,a=(s>0?0:Math.PI)+(r()-.5)*1.5,c=Math.cos(a),z=Math.sin(a),R=.36,cl=C.cloud[i%C.cloud.length];
    if(i%3){for(const[d,h,q]of[[0,0,.075],[-.09,.035,.055],[.09,.03,.058],[.02,.08,.05]])k.add(orn,new THREE.SphereGeometry(1,9,7),M4(c*R-z*d,y+h,z*R+c*d,0,-a,0,q*.6,q,q),cl);k.add(orn,new THREE.TorusGeometry(.045,.012,5,14),M4(c*(R+.045),y+.01,z*(R+.045),0,Math.PI/2-a,0),[.95,.92,.84]);k.beam(orn,[c*.17,y,z*.17],[c*R,y,z*R],.02,.02,cl)}
    else for(let j=0;j<4;j++){const u=(j-1.5)*.07;k.taper(orn,[[c*.18-z*u,y,z*.18+c*u],[c*.32-z*u*1.4,y+.03+j%2*.03,z*.32+c*u*1.4],[c*.40-z*u*1.8,y+.17+j%2*.05,z*.40+c*u*1.8]],.032,.004,j%2?[.93,.42,.08]:[.80,.10,.06],5,5)}}
  // burning tip: collar, bare paste, ash and the glow
  cyl(.215,.20,.09,y1-.02,[.86,.62,.16]);cyl(.150,.165,.34,y1+.05,[.50,.13,.16]);cyl(.146,.150,.05,y1+.39,[.62,.58,.54]);
  return k}

// ---- the Beetle: paper-cuts on the paint, a red silk ball and small lanterns outside, a knot, oranges and ang pows inside
function cnyCar(W,B){const K=W.km,{flat,plas}=K,orn=CNY.orn,gd=[.88,.62,.15],rd=[.62,.03,.04],G=new THREE.Group(),kf='"KaiTi","STKaiti","Kaiti SC","BiauKai","DFKai-SB",'+CJK,R='#ff0000',Y='#ffff00';B.body.add(G);
  const bloom=(g,x,y,r,a)=>{g.save();g.translate(x,y);g.rotate(a);for(let i=0;i<5;i++){g.rotate(TAU/5);g.fillStyle=R;g.beginPath();g.ellipse(0,-r*.56,r*.42,r*.46,0,0,7);g.fill();g.strokeStyle='#000';g.lineWidth=r*.07;g.beginPath();g.moveTo(0,-r*.42);g.lineTo(0,-r*.78);g.stroke()}g.fillStyle=Y;g.beginPath();g.arc(0,0,r*.20,0,7);g.fill();g.strokeStyle=Y;g.lineWidth=r*.05;for(let i=0;i<10;i++){g.rotate(TAU/10);g.beginPath();g.moveTo(0,-r*.2);g.lineTo(0,-r*.42);g.stroke();g.beginPath();g.arc(0,-r*.45,r*.055,0,7);g.fill()}g.restore()};
  // one side of the car, front to the left; q flips the picture but not the writing. 1.62 m by .62 m
  const side=(g,q)=>{const X=x=>q?1024-x:x,r=rng(12);g.strokeStyle=R;g.lineCap='round';const br=(P,w)=>{for(let i=0;i<24;i++){const f=t=>{const u=1-t;return[u*u*P[0]+2*u*t*P[2]+t*t*P[4],u*u*P[1]+2*u*t*P[3]+t*t*P[5]]},a=f(i/24),b=f((i+1)/24);g.lineWidth=lerp(w,w*.25,i/24);g.beginPath();g.moveTo(X(a[0]),a[1]);g.lineTo(X(b[0]),b[1]);g.stroke()}};
    br([1010,60,720,30,420,96],15);br([720,56,560,150,610,250],9);br([860,48,800,130,850,205],8);br([560,72,430,30,300,54],7);br([640,120,730,170,745,235],6);
    for(const[x,y,s]of[[905,70,46],[790,60,40],[850,190,42],[690,110,50],[610,240,44],[560,70,44],[440,88,36],[745,240,34],[330,54,32],[958,130,30]])bloom(g,X(x),y,s,r()*6);
    for(let i=0;i<16;i++){const x=300+r()*690,y=30+r()*230;g.fillStyle=i%3?R:Y;g.beginPath();g.arc(X(x),y,5+r()*6,0,7);g.fill()}
    g.font='900 104px '+kf;g.textAlign='center';g.textBaseline='middle';[...'出入平安'].forEach((c,i)=>{const x=X(300)+(i-1.5)*118,y=232;g.fillStyle=R;g.beginPath();g.arc(x,y,55,0,7);g.fill();g.fillStyle=Y;g.font='900 76px '+kf;g.fillText(c,x,y+4);g.strokeStyle=Y;g.lineWidth=3.5;g.beginPath();g.arc(x,y,48,0,7);g.stroke()});
    for(let i=0;i<9;i++){const x=X(70+i*56),y=338;g.strokeStyle=R;g.lineWidth=9;g.beginPath();g.arc(x,y,22,Math.PI,0);g.stroke();g.strokeStyle=Y;g.lineWidth=4;g.beginPath();g.arc(x,y,10,Math.PI,0);g.stroke()}};
  const pic=(w,h,f)=>canvasTex(w,h,(g)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);f(g)});
  B.fest.fS.value=pic(1024,784,g=>{g.save();side(g,true);g.restore();g.translate(0,392);side(g,false)});
  B.fest.fB.value=pic(512,512,g=>{g.translate(256,256);g.save();g.rotate(Math.PI/4);g.fillStyle=R;g.fillRect(-168,-168,336,336);g.strokeStyle=Y;g.lineWidth=8;g.strokeRect(-150,-150,300,300);g.lineWidth=3;g.strokeRect(-138,-138,276,276);g.restore();g.font='900 250px '+kf;g.textAlign='center';g.textBaseline='middle';g.fillStyle=Y;g.fillText('福',0,8);for(let i=0;i<4;i++){g.save();g.rotate(i*Math.PI/2);g.fillStyle=Y;for(const[x,y,q]of[[0,-176,9],[-15,-162,7],[15,-162,7]]){g.beginPath();g.arc(x,y,q,0,7);g.fill()}g.restore()}});
  // silk ball on the nose with two short tails
  {const k=new Kit(),c=new V3(0,.800,-1.850),n=LITE?26:40;k.add(orn,new THREE.SphereGeometry(.075,14,10),M4(c.x,c.y,c.z),rd);for(let i=0;i<n;i++){const y=1-(i+.5)/n*2,a=i*2.39996,q=Math.sqrt(1-y*y),d=new V3(Math.cos(a)*q,y,Math.sin(a)*q),m=new THREE.Matrix4().compose(d.clone().multiplyScalar(.078).add(c),new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),i*1.3)),new V3(1,1,.62));k.add(orn,new THREE.TorusGeometry(.030,.0135,LITE?5:7,LITE?10:16),m,i%5?rd:[.80,.07,.06])}
    k.add(orn,new THREE.SphereGeometry(.020,12,8),M4(0,.815,-1.975),gd);
    for(const s of[-1,1]){for(let j=0;j<3;j++)k.taper(orn,[[s*.03,.77,-1.86+j*.006],[s*(.10+j*.022),.70,-1.885+j*.008],[s*(.13+j*.030),.60,-1.905+j*.008],[s*(.15+j*.034),.52,-1.900+j*.010]],.020,.024,rd,LITE?8:14,6);k.add(orn,new THREE.SphereGeometry(1,8,6),M4(s*.184,.515,-1.893,0,0,0,.055,.010,.022),gd)}
    // hooks for the small lanterns on both bumpers
    for(const z of[-1,1])for(const s of[-1,1])k.beam(orn,[s*.49,.607,z*1.955],[s*.49,.604,z*2.085],.010,.010,gd);k.into(G)}
  const H=[],hang=(x,y,z,w,f)=>{const g=new THREE.Group();g.position.set(x,y,z);G.add(g);const k=new Kit();f(k,g);k.into(g);H.push({g,w,a:0,b:0,va:0,vb:0,p:H.length*1.3})},lamp=(k,g,y,r)=>{const o=new THREE.Mesh(CNY.bulbG,W.lantern);o.scale.setScalar(r);o.position.y=y;g.add(o);const t=new THREE.Mesh(CNY.trimG,CNY.trimM);t.scale.setScalar(r);t.position.y=y;g.add(t)};
  for(const z of[-1,1])for(const s of[-1,1])hang(s*.49,.602,z*2.085,7,(k,g)=>lamp(k,g,-.078,.057));
  // a red knot under the mirror
  hang(0,1.292,-.388,8.5,k=>{const y=-.062,L=.030;k.beam(orn,[0,0,0],[0,y+.034,0],.0022,.0022,rd);for(let i=-2;i<=2;i++)for(const q of[-1,1]){const o=i*.0072,c=Math.SQRT1_2,f=(u,v)=>[(u-v*q)*c*(q>0?1:-1),y+(u+v*q)*c,(i%2?1:-1)*q*.0012],e=(u)=>q>0?f(u,o):f(o,-u);k.beam(orn,e(-L*.72),e(L*.72),.0052,.0040,[.78,.03,.04])}
    for(const[a,b]of[[1,0],[-1,0],[0,-1],[0,1]])for(const o of a?[-.010,.004]:[0])k.add(orn,new THREE.TorusGeometry(.0085,.0022,6,14),M4(a*(.030+Math.abs(o)*.2),y+b*.030+o+(a?.003:0),0),[.78,.03,.04]);
    k.add(orn,new THREE.SphereGeometry(.0085,12,10),M4(0,y-.046,0),gd);k.add(orn,new THREE.CylinderGeometry(.0065,.0085,.012,12),M4(0,y-.060,0),gd);for(let i=0;i<9;i++){const a=i/9*TAU;k.beam(orn,[Math.cos(a)*.005,y-.064,Math.sin(a)*.005],[Math.cos(a)*.0095,y-.128,Math.sin(a)*.0095],.0042,.0042,i%3?[.78,.03,.04]:gd)}});
  // mandarin oranges on the dashboard, ang pows in the cane shelf
  {const k=new Kit(),o=(x,y,z,r)=>{k.add(orn,new THREE.SphereGeometry(r,18,12),M4(x,y,z,0,0,0,1,.86,1),[.90,.30,.02]);k.beam(flat,[x,y+r*.8,z],[x+.004,y+r*1.12,z],.004,.004,[.20,.24,.06]);k.add(orn,new THREE.SphereGeometry(1,10,6),M4(x+.018,y+r*1.02,z+.004,0,.5,.35,.024,.0025,.011),[.07,.26,.05])};
    k.add(orn,new THREE.CylinderGeometry(.075,.058,.012,26),M4(-.18,1.050,-.640),rd);k.add(orn,new THREE.TorusGeometry(.074,.0035,6,30),M4(-.18,1.056,-.640,Math.PI/2),gd);o(-.215,1.084,-.632,.033);o(-.146,1.084,-.636,.033);o(-.181,1.128,-.634,.031);
    const an=K.pic(128,208,.085,.138,(g,a,b)=>{g.fillStyle='#c0121c';g.fillRect(0,0,a,b);g.strokeStyle='#f0c050';g.lineWidth=5;g.strokeRect(7,7,a-14,b-14);g.beginPath();g.arc(a/2,b*.40,37,0,7);g.stroke();g.fillStyle='#f4c955';g.font='900 54px '+kf;g.textAlign='center';g.textBaseline='middle';g.fillText('福',a/2,b*.40+3);g.fillRect(a*.25,b*.72,a*.5,5);g.fillRect(a*.32,b*.79,a*.36,5)});
    for(const[i,x]of[-.44,-.36,-.29].entries()){const m=new THREE.Mesh(an.geometry||new THREE.PlaneGeometry(.085,.138),an.material||an);m.position.set(x,.783,-.545+i*.006);m.rotation.set(-.38,0,(i-1)*.16);G.add(m)}k.into(G)}
  G.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});let v0=0;
  CNY.car={G,show(on){G.visible=on;B.fest.fOn.value=on?1:0},tick(dt,T){if(!G.visible||!dt)return;const v=(B.kmh||0)/3.6,ac=clamp((v-v0)/dt,-6,6)/9.8,la=clamp(v*v*(B.st||0)/24,-.5,.5);v0=v;const h=Math.min(dt,.04);for(const q of H){const n=.012*Math.min(1,v/6)*Math.sin(T*9+q.p);q.va+=((-ac*.7-q.a)*q.w*q.w-q.va*1.6)*h;q.vb+=((la*.8+n-q.b)*q.w*q.w-q.vb*1.6)*h;q.a+=q.va*h;q.b+=q.vb*h;q.g.rotation.set(clamp(q.a,-.6,.6),0,clamp(q.b,-.6,.6))}}}}

// ---- all the decorations
function cnyBuild(W,scene){const K=W.km,{flat,glossy,plas}=K,gd=[.88,.62,.15],rd=[.62,.05,.05];CNY.orn=K.mt(null,1,{specular:0x777766,shininess:55});CNY.built=true;CNY.W=W;CNY.scene=scene;W.lantern.emissive.setRGB(1,.56,.36);
  // lantern: ribbed bulb with gold caps, a silk tassel and its hook
  const pf=[[.30,-.80],[.56,-.70],[.84,-.45],[1,0],[.84,.45],[.56,.70],[.30,.80]],cv=new THREE.CatmullRomCurve3(pf.map(p=>new V3(p[0],p[1],0))),bulb=new THREE.LatheGeometry(cv.getPoints(LITE?8:14).map(p=>new THREE.Vector2(p.x,p.y)),LITE?14:22);
  const trim=(()=>{const k=new Kit(),c=(a,b,h,y,q,n)=>k.add(flat,new THREE.CylinderGeometry(a,b,h,n||12),M4(0,y,0),q);c(.34,.36,.14,.84,gd);c(.36,.34,.14,-.84,gd);c(.015,.015,.50,1.12,rd,4);c(.05,.05,.12,-1.0,gd,8);c(.10,.17,.62,-1.36,[.80,.10,.06],9);c(.115,.115,.07,-1.10,gd,9);const G=new THREE.Group();k.into(G);return G.children[0]})();bulb.computeBoundingSphere();trim.geometry.computeBoundingSphere();CNY.bulbG=bulb;CNY.trimG=trim.geometry;CNY.trimM=trim.material;
  const site=(F,y,rad)=>{const G=new THREE.Group(),k=new Kit(),L=[];G.position.set(F.x,y,F.z);G.rotation.y=Math.atan2(F.fx,F.fz);scene.add(G);const s={g:G,x:F.x,z:F.z,r:rad||900};W.sites.push(s);CNY.sites.push(s);
    const at=F.wb?(u,v)=>WB.at(u,-v):(u,v)=>[F.x+F.fz*u+F.fx*v,F.z-F.fx*u+F.fz*v];
    const o={G,k,L,lamp:(x,y,z,R)=>L.push([x,y,z,R]),
      // rope sagging between two points, n lanterns on it
      rope:(a,b,n,sag,R,alt)=>{const f=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)],m=sag>.15?8:2;for(let i=0;i<m;i++)k.beam(flat,f(i/m),f((i+1)/m),.018,.018,[.20,.04,.04]);for(let i=0;i<n;i++){const p=f((i+.5)/n),q=R*(alt&&i%2?alt:1);L.push([p[0],p[1]-q*1.36,p[2],q])}},
      pole:(x,z,h,r)=>{r=r||.05;k.add(plas,new THREE.CylinderGeometry(r*.8,r,h+.6,12),M4(x,h/2-.3,z),rd);k.add(plas,new THREE.CylinderGeometry(r*2.6,r*3,.14,14),M4(x,.06,z),[.5,.5,.48]);k.add(CNY.orn,new THREE.SphereGeometry(r*1.9,12,10),M4(x,h+r,z),gd);for(const e of[.30,.62])k.add(plas,new THREE.CylinderGeometry(r*1.1,r*1.1,.10,12),M4(x,h*e,z),gd)},
      light:(x,yy,z,kind)=>{const p=at(x,z),l=[p[0],y+yy,p[1],kind===undefined?3:kind];l.cny=true;CNY.lights.push(l)},
      done(){k.into(G);const A=new THREE.InstancedMesh(bulb,W.lantern,L.length),B=new THREE.InstancedMesh(trim.geometry,trim.material,L.length);L.forEach((p,i)=>{const m=M4(p[0],p[1],p[2],0,i*1.7,0,p[3]);A.setMatrixAt(i,m);B.setMatrixAt(i,m)});A.frustumCulled=B.frustumCulled=false;G.add(A,B)}};return o},gy=F=>W.H(F.x,F.z)+.14;

  // Keng Heng Beow: ropes of lanterns across the whole open yard, joss sticks in the middle
  {const S=site(KH,gy(KH)),[a,b,c,d]=CNY.khP,h=7.3,n=7,P=(p,q,t)=>[lerp(p[0],q[0],t),h-.05,lerp(p[1],q[1],t)];for(const p of CNY.khP)S.pole(p[0],p[1],h,.075);
    for(let i=0;i<n;i++){const t=(i+.5)/n;S.rope(P(a,b,t),P(d,c,t),8,.85,.30,.78)}S.rope(P(a,b,0),P(a,b,1),11,.12,.24);S.rope(P(d,c,0),P(d,c,1),7,.12,.24);S.rope(P(a,d,0),P(a,d,1),8,.35,.24);S.rope(P(b,c,0),P(b,c,1),9,.35,.24);
    for(const u of[.2,.5,.8])for(const v of[.12,.5,.88])S.light(lerp(lerp(a[0],b[0],u),lerp(d[0],c[0],u),v),6,lerp(lerp(a[1],b[1],u),lerp(d[1],c[1],u),v));
    // steel frame that holds the sticks
    const[X,Z]=CNY.joss,k=S.k,rf=[.42,.045,.045],B=(p,q,w)=>k.beam(plas,[X+p[0],p[1],Z+p[2]],[X+q[0],q[1],Z+q[2]],w||.07,w||.07,rf);for(const y of[.42,1.12])for(const z of[-.30,.30])B([-2.05,y,z],[2.05,y,z]);for(const s of[-1,1]){for(const z of[-.30,.30])B([s*1.95,.2,z],[s*1.95,1.3,z]);for(const e of[-1,1])B([s*1.95,1.15,e*.30],[s*1.95,.22,e*1.25],.06);B([s*1.95,.24,-1.3],[s*1.95,.24,1.3])}for(const x of[-1.25,0,1.25])for(const y of[.42,1.12])B([x,y,-.30],[x,y,.30],.05);
    const E={belly:[.95,.80,.55],horn:[.92,.80,.45],whisk:[.9,.85,.7],claw:[.95,.9,.7],beard:[.96,.92,.84]},pal=(body,fin,fin2,mane,mane2,nose,jaw,brow)=>({...E,body,fin,fin2,mane,mane2,nose,jaw,brow,tail:mane}),
      teal=[.06,.42,.52],pk=[.86,.22,.45],gr=[.10,.50,.20],go=[.88,.60,.10],bl=[.10,.26,.66],or=[.92,.38,.08],wh=[.95,.92,.86],
      D={blue:pal(teal,pk,wh,pk,[.95,.62,.72],go,wh,bl),pink:pal(pk,go,gr,gr,[.55,.76,.30],go,wh,teal),gold:pal(go,[.80,.12,.08],or,gr,[.45,.72,.28],or,wh,[.8,.1,.08]),green:pal(gr,go,or,or,[.96,.70,.25],go,wh,pk),orange:pal(or,bl,wh,bl,[.35,.60,.86],go,wh,gr)},
      T=[{a:D.blue,b:D.gold,band:[pk,[.95,.60,.72],pk,gr],pet:pk,pet2:gr,cloud:[bl,[.42,.68,.88],wh],w:1},{a:D.gold,b:D.pink,band:[gr,[.55,.76,.30],pk,go],pet:[.80,.10,.08],pet2:gr,cloud:[pk,bl,[.96,.70,.25]],w:-1},{a:D.pink,b:D.blue,band:[or,go,bl,pk],pet:pk,pet2:gr,cloud:[gr,bl,or],w:1}];
    T.forEach((t,i)=>{const x=X+(i-1)*1.25;k.merge(jossStick(K,t,50+i),M4(x,.2,Z));const e=new THREE.Mesh(new THREE.CylinderGeometry(.135,.15,.035,16),new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,.62,.10)}));e.position.set(x,5.37,Z);S.G.add(e);const w=KH.at(x,Z);CNY.smoke.push(...cnySmoke(scene,w[0],gy(KH)+5.42,w[1],i))});
    // little red pennants and the tin drum of sand for small joss sticks
    for(const[x,z,a]of[[-2.9,.7,.4],[2.9,.6,-.5],[3.2,-.9,.9]]){k.taper(flat,[[X+x,.1,Z+z],[X+x,2.7,Z+z]],.016,.012,[.78,.66,.40],2,6);const c=Math.cos(a),s=Math.sin(a),p=[[X+x,2.62,Z+z],[X+x,2.12,Z+z],[X+x+c*.62,2.34,Z+z+s*.62]];k.tri(flat,p,[[0,0],[1,0],[.5,1]],[.74,.05,.04]);k.tri(flat,[p[0],p[2],p[1]],[[0,0],[1,0],[.5,1]],[.62,.04,.04])}
    k.add(plas,new THREE.CylinderGeometry(.36,.36,.78,20),M4(X+.1,.59,Z+2.2),[.62,.63,.62]);for(const y of[.45,.74,.97])k.add(plas,new THREE.TorusGeometry(.365,.014,6,24),M4(X+.1,y,Z+2.2,Math.PI/2,0,0),[.46,.47,.47]);k.add(flat,new THREE.CylinderGeometry(.33,.33,.02,20),M4(X+.1,.985,Z+2.2),[.52,.48,.42]);{const r=rng(3);for(let i=0;i<26;i++){const a=r()*TAU,q=r()*.27,x=X+.1+Math.cos(a)*q,z=Z+2.2+Math.sin(a)*q,h=.22+r()*.22;k.b(flat,x,.98,z,.009,h,.009,[.66,.14,.12]);k.b(flat,x,.98+h,z,.011,.02,.011,[.95,.45,.15])}}
    // the red hall across the yard: lanterns along the eaves, the balcony and the road side, a lit stage upstairs
    {const c=Math.cos(2.51),s=Math.sin(2.51),H=CNY.hall=(x,y,z)=>[-18.4+x*c+z*s,y,47.5-x*s+z*c],D=7.75,R=(a,b,...o)=>S.rope(H(...a),H(...b),...o);
      R([-8,6.62,D+1.15],[8,6.62,D+1.15],13,.03,.28);R([-6.9,2.62,D+.62],[6.9,2.62,D+.62],17,.03,.18);R([-8.05,6.55,-D-1],[-8.05,6.55,D+1],12,.03,.26);for(const x of[-5,-1.4,2.1])S.lamp(...H(x,5.75,D-.7),.40);
      const pn=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(...H(x,y,z));o.rotation.y=2.51;S.G.add(o);return o},glow=(w,h,f)=>{const t=canvasTex(w,h,f),m=new THREE.MeshPhongMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.2,specular:0});CNY.glow.push(m);return m};
      const kai='"KaiTi","STKaiti","Kaiti SC","BiauKai","DFKai-SB",'+CJK;
      pn(new THREE.PlaneGeometry(10.6,3.7),glow(1024,358,(g,w,h)=>{for(let x=0;x<w;x+=2){const q=.5+.5*Math.sin(x*.19+Math.sin(x*.021)*3);g.fillStyle=`rgb(${118+88*q|0},${8+16*q|0},${10+14*q|0})`;g.fillRect(x,0,2,h)}const d=g.createLinearGradient(0,0,0,h);d.addColorStop(0,'rgba(255,190,90,.34)');d.addColorStop(.6,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(20,0,0,.45)');g.fillStyle=d;g.fillRect(0,0,w,h);
        for(let i=0;i<12;i++){g.fillStyle='#d99a2a';g.beginPath();g.ellipse(w*(i+.5)/12,6,w/24,42,0,0,Math.PI);g.fill();g.strokeStyle='#8a5310';g.lineWidth=3;g.stroke()}g.font='900 150px '+kai;g.textAlign='center';g.textBaseline='middle';[...'恭賀新禧'].forEach((t,i)=>{const x=w*(.5+(i-1.5)*.205);g.fillStyle='#5a0508';g.fillText(t,x+5,h*.57+6);g.fillStyle='#ffd25c';g.fillText(t,x,h*.57)})}),-1.35,4.58,D-3.02);
      const fu=glow(128,128,(g,w,h)=>{g.fillStyle='#c4121f';g.fillRect(0,0,w,h);grain(g,w,h,.15);g.strokeStyle='#f0bf50';g.lineWidth=6;g.strokeRect(7,7,w-14,h-14);g.translate(w/2,h/2);g.rotate(Math.PI/4);g.font='900 84px '+kai;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f6c955';g.fillText('福',0,4)}),fg=new THREE.PlaneGeometry(.86,.86);for(const x of[-4.95,-1.4,2.15,5.3])pn(fg,fu,x,1.35,D+.03).rotation.set(0,2.51,Math.PI/4,'YXZ');
      const B=[],line=(a,b,n)=>{for(let i=0;i<=n;i++)B.push(H(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n)-.05*Math.abs(Math.sin(i*1.57)),lerp(a[2],b[2],i/n)))};line([-8.3,6.62,D+1.4],[8.3,6.62,D+1.4],40);line([-8.36,6.6,D+1.3],[-8.36,7.85,0],22);line([-8.36,7.85,0],[-8.36,6.6,-D-1.3],22);for(const x of[-6.75,-3.2,.4,3.9])line([x,2.9,D+.14],[x,6.5,D+.14],9);
      const bm=CNY.bulb=new THREE.MeshBasicMaterial({color:0xffffff}),I=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,8,6),bm,B.length);B.forEach((p,i)=>I.setMatrixAt(i,M4(...p)));I.frustumCulled=false;S.G.add(I);
      for(const x of[-4.6,0,4.6]){const q=H(x,5.4,D+3.2);S.light(...q,5)}for(const x of[-4,1.6]){const q=H(x,6.3,D-1.2);S.light(...q,4)}{const q=H(-10.6,5.6,-1);S.light(...q)}}
    S.done()}
  // Ah Gong House: a row along the porch edge, a big pair and paper couplets at the door
  {const F={x:OH.x,z:OH.z,fx:OH.fx,fz:OH.fz},S=site(F,W.H(OH.x,OH.z)+.1,700),X=-18.35;S.rope([X-.9,2.90,18.52],[X+11.6,2.90,18.52],14,.03,.185);S.rope([X+11.8,2.90,18.52],[X+23.9,2.90,18.52],12,.03,.185);for(const u of[4.78,7.0]){S.lamp(X+u,2.80,12.95,.27);S.k.b(flat,X+u,3.15,12.95,.012,.4,.012,rd)}
    for(const x of[X+1,X+6,X+11,X+18])S.light(x,2.6,17.6,4);
    const cf='"KaiTi","STKaiti","Kaiti SC","BiauKai","DFKai-SB",'+CJK,pap=(w,h,W2,H2,x,y,f)=>{const q=K.pic(w,h,W2,H2,(g,a,b)=>{g.fillStyle='#c01420';g.fillRect(0,0,a,b);grain(g,a,b,.18);g.strokeStyle='#e2ad3c';g.lineWidth=5;g.strokeRect(6,6,a-12,b-12);g.fillStyle='#f0c050';g.textAlign='center';g.textBaseline='middle';f(g,a,b)});q.position.set(x,y,12.47);S.G.add(q)},col=s=>(g,a,b)=>{g.font=`700 ${a*.66}px ${cf}`;[...s].forEach((c,i)=>g.fillText(c,a/2,b*(i+.62)/(s.length+.24)))};
    pap(112,680,.34,2.06,X+5.02,1.42,col('春满乾坤福满门'));pap(112,680,.34,2.06,X+6.76,1.42,col('天增岁月人增寿'));pap(460,112,1.36,.33,X+5.89,2.78,(g,a,b)=>{g.font=`700 82px ${cf}`;[...'四季平安'].forEach((c,i)=>g.fillText(c,a*(i+.5)/4,b/2+4))});S.done()}
  // Hui workshop: along the tiled awning, then out to the two yard trees
  {const S=site(WSHOP,gy(WSHOP),800);S.rope([-6.9,3.30,1.06],[7.3,3.30,1.06],15,.03,.19);S.rope([-6.6,3.35,1.1],[-6.9,4.6,15.6],9,.55,.21,.8);S.rope([7,3.35,1.1],[9.8,4.6,16.4],9,.55,.21,.8);S.rope([-6.9,4.7,15.6],[9.8,4.7,16.4],11,.8,.23,.8);for(const p of[[-4,2.8,1.4],[4,2.8,1.4],[-6.8,3.6,9],[8.4,3.6,9],[1.5,3.6,16]])S.light(...p);
    // barbecue in front of the red shrine: charcoal trough on legs, wings and satay, food on the round stone table, an ice box
    {const k=S.k,y0=0,[X,Z]=CNY.bbq,[U,V]=CNY.table,bk=[.09,.09,.10],st=[.55,.56,.57],r=rng(77),cy=(x,y,z,a,b,h,c,n)=>k.add(plas,new THREE.CylinderGeometry(a,b,h,n||14),M4(x,y0+y+h/2,z),c);
      k.b(flat,X,y0+.62,Z,1.5,.03,.44,bk);for(const s of[-1,1]){k.b(flat,X,y0+.62,Z+s*.22,1.5,.20,.025,bk);k.b(flat,X+s*.74,y0+.62,Z,.025,.20,.44,bk);for(const e of[-1,1])k.beam(flat,[X+s*.66,y0+.64,Z+e*.18],[X+s*.74,y0,Z+e*.26],.03,.03,st);k.b(flat,X+s*.81,y0+.74,Z,.10,.025,.22,st)}
      const E=new Kit();for(let i=0;i<64;i++){const x=X-.68+r()*1.36,z=Z-.18+r()*.36;k.add(flat,new THREE.DodecahedronGeometry(.035+r()*.02,0),M4(x,y0+.68,z,r()*3,r()*3,0),r()<.4?[.42,.40,.38]:[.07,.06,.06])}
      const co=new THREE.Mesh(new THREE.PlaneGeometry(1.42,.38),new THREE.MeshBasicMaterial({color:0xff5a18}));CNY.coal=co.material;co.rotation.x=-Math.PI/2;co.position.set(X,y0+.672,Z);S.G.add(co);
      for(let i=0;i<=22;i++)k.b(flat,X-.71+i*1.42/22,y0+.80,Z,.006,.006,.44,st);for(const s of[-1,0,1])k.b(flat,X,y0+.796,Z+s*.18,1.46,.008,.01,st);
      for(let i=0;i<11;i++){const x=X-.62+(i%6)*.115,z=Z+(i<6?-.10:.09),a=r()*.7-.35,c=[.52+r()*.16,.22+r()*.07,.06];k.add(CNY.orn,new THREE.SphereGeometry(1,9,7),M4(x,y0+.83,z,0,a,0,.045,.022,.030),c);k.add(CNY.orn,new THREE.SphereGeometry(1,9,7),M4(x+.035,y0+.83,z+.035,0,a+.9,0,.040,.018,.020),c)}
      for(let i=0;i<11;i++){const x=X+.10+i*.052;k.b(flat,x,y0+.812,Z+.02,.004,.004,.42,[.78,.62,.38]);for(let j=0;j<4;j++)k.add(CNY.orn,new THREE.SphereGeometry(1,7,5),M4(x,y0+.822,Z-.13+j*.052,0,0,0,.015,.013,.028),[.58+r()*.1,.30,.08])}
      // round table: plates of food, cups, big bottles, mandarin oranges
      const wh=[.90,.89,.85];for(const[x,z,c,n]of[[-.42,-.12,[.56,.25,.07],7],[.02,.38,[.78,.60,.22],9],[.40,.10,[.56,.25,.07],7],[.10,-.40,[.30,.50,.16],8]]){cy(U+x,.84,V+z,.15,.11,.022,wh,18);for(let i=0;i<n;i++){const a=i*2.4,q=.025*Math.sqrt(i)*1.4;k.add(CNY.orn,new THREE.SphereGeometry(1,7,5),M4(U+x+Math.cos(a)*q,y0+.875+(i<2?.018:0),V+z+Math.sin(a)*q,0,a,0,.036,.02,.024),c.map(v=>v*(.85+r()*.3)))}}
      for(let i=0;i<6;i++)cy(U+Math.cos(i*1.05+.25)*.61,.84,V+Math.sin(i*1.05+.25)*.61,.034,.027,.095,i%3?[.85,.16,.14]:wh,12);for(const[x,c]of[[-.14,[.72,.30,.05]],[-.03,[.10,.42,.16]]]){cy(U+x,.84,V-.1,.045,.045,.20,c);cy(U+x,1.04,V-.1,.016,.045,.06,c);cy(U+x,1.10,V-.1,.018,.018,.025,[.85,.12,.10])}
      cy(U-.12,.84,V+.10,.12,.08,.04,[.70,.08,.08],18);for(let i=0;i<7;i++)k.add(CNY.orn,new THREE.SphereGeometry(.04,10,8),M4(U-.12+(i<6?Math.cos(i*1.05)*.062:0),y0+(i<6?.90:.96),V+.10+(i<6?Math.sin(i*1.05)*.062:0)),[.96,.48,.05]);
      // ice box, sack of charcoal
      k.b(plas,X+1.7,y0,Z+.1,.66,.36,.40,[.12,.30,.62]);k.b(plas,X+1.7,y0+.36,Z+.1,.69,.07,.43,wh);k.b(flat,X-1.25,y0,Z-.1,.34,.44,.24,[.36,.28,.19]);k.b(flat,X-1.25,y0+.44,Z-.1,.26,.05,.10,[.30,.23,.15]);
      S.rope([-6.7,3.3,1.1],[-8.6,3.25,7.2],6,.22,.19,.8);S.light(X,3.1,Z+.6,3);S.light(U,2.9,V,4);
      const w=WSHOP.at(X,Z);CNY.smoke.push(...cnySmoke(scene,w[0],gy(WSHOP)+y0+.85,w[1],5,.55))}
    S.done()}
  // Wat Boonyaram: under the gate arch, then an avenue of lanterns over the drive
  {const F={x:WB.x,z:WB.z,fx:WB.fx,fz:WB.fz,wb:1},S=site(F,gy(WB),1000),A=CNY.wbS;S.rope([-3.3,4.62,-10.2],[3.3,4.62,-10.2],5,.02,.23);A.forEach((s,i)=>{for(const x of[-3.9,3.9]){S.pole(x,-s,5.2);if(i)S.rope([x,5.1,-A[i-1]],[x,5.1,-s],4,.35,.20)}S.rope([-3.9,5.1,-s],[3.9,5.1,-s],5,.42,.24,.8);S.light(0,4.4,-s)});S.light(0,4.2,-9);S.done()}
  // SJK(C) Pei Min: the gate, the drive and the front of the main block
  {const S=site(PM,gy(PM),1000),A=CNY.pmZ;for(const x of[-1.9,1.9])for(const z of[.35,-2.1])S.lamp(19.2+x,2.95,72.8+z,.30);A.forEach((z,i)=>{S.pole(16.2,z,4.8);S.rope([16.2,4.7,z],[21.86,4.1,z],4,.28,.22,.8);if(i)S.rope([16.2,4.7,A[i-1]],[16.2,4.7,z],5,.35,.20);S.light(18.6,4,z)});S.light(19.2,3,73.5);
    S.rope([-10.4,4.95,14.62],[11.4,4.95,14.62],13,.35,.27,.8);S.rope([-38.6,2.78,11.24],[-10.7,2.78,11.24],22,.02,.20);S.rope([11.7,2.78,11.24],[38.6,2.78,11.24],22,.02,.20);for(const x of[-32,-20,-6,6,18,30])S.light(x,3.2,13.5);S.done()}
  // the two smaller temples: lanterns right round the roof line and out to the road
  for(const t of CNY.small){const b=t.b,F=t.F,y=W.H(b.x,b.z)+.05,S=site(F,y,700),a=b.w/2+1.35,d=b.d/2+1.35,h=3.7,C=[[-a,-d],[a,-d],[a,d],[-a,d]],to=(x,z)=>{const p=x-F.x,q=z-F.z;return[p*F.fz-q*F.fx,p*F.fx+q*F.fz]},g=to(t.sx,t.sz),l=Math.hypot(...g),near=C.slice().sort((p,q)=>Math.hypot(p[0]-g[0],p[1]-g[1])-Math.hypot(q[0]-g[0],q[1]-g[1])).slice(0,2);
    C.forEach((p,i)=>{const q=C[(i+1)%4],e=Math.hypot(q[0]-p[0],q[1]-p[1]);S.pole(p[0],p[1],h);S.rope([p[0],h-.1,p[1]],[q[0],h-.1,q[1]],Math.round(e/1.05),.22,.21);S.light((p[0]+q[0])/2,3,(p[1]+q[1])/2)});
    const e=[g[0]*(1-2.2/l),g[1]*(1-2.2/l)],yy=(u,v)=>W.H(F.x+F.fz*u+F.fx*v,F.z-F.fx*u+F.fz*v)-y;S.pole(e[0],e[1],yy(...e)+3.9);for(const p of near){const L=Math.hypot(p[0]-e[0],p[1]-e[1]);S.rope([p[0],h-.1,p[1]],[e[0],yy(...e)+3.8,e[1]],Math.max(3,Math.round(L/1.7)),Math.min(.45,L*.02),.22,.8)}S.light(e[0],yy(...e)+3.2,e[1]);S.done()}
  cnySet(W,CNY.on)}

// ---- smoke: a few soft puffs per stick that rise, widen and drift
let smokeT=null;function cnySmoke(scene,x,y,z,n,k){smokeT=smokeT||canvasTex(64,64,(g,w,h)=>{const d=g.createRadialGradient(32,32,2,32,32,31);d.addColorStop(0,'rgba(255,255,255,.85)');d.addColorStop(.5,'rgba(255,255,255,.32)');d.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=d;g.fillRect(0,0,w,h)});const o=[];for(let i=0;i<(LITE?6:9);i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeT,transparent:true,depthWrite:false,opacity:0}));s.visible=false;s.u={x,y,z,k:k||1,p:i/(LITE?6:9),n:n*2.1+i};scene.add(s);o.push(s)}return o}
// ---- people who come for the festival: the family in front of Ah Gong House and visitors at Keng Heng Beow.
// Places are in the frame of the house or temple; f is what they look at. Most wanted first, small phones get fewer.
const POSE={
  pray:(B,t)=>{const n=.10*Math.max(0,Math.sin(t*.9));B[1].rotation.x=-.03-n;B[3].rotation.set(-.16-n,0,0);for(const[i,s]of[[4,1],[8,-1]]){B[i].rotation.set(.62,0,-s*.02);B[i+1].rotation.set(1.50,0,-s*.62)}},
  give:(B,t)=>{B[1].rotation.x=-.20;B[3].rotation.set(-.24,0,0);for(const[i,s]of[[4,1],[8,-1]]){B[i].rotation.set(.62,0,-s*.05);B[i+1].rotation.set(.55,0,-s*.42)}},
  take:(B,t)=>{B[3].rotation.set(.30,0,0);for(const[i,s]of[[4,1],[8,-1]]){B[i].rotation.set(.95,0,-s*.05);B[i+1].rotation.set(.60,0,-s*.42)}},
  wave:(B,t)=>{B[4].rotation.set(.25,0,2.35);B[5].rotation.set(0,0,.45+.35*Math.sin(t*5.2));B[3].rotation.set(.05,.1*Math.sin(t*.8),0)},
  talk:(B,t)=>{const q=Math.sin(t*1.7);B[4].rotation.set(.35+.12*q,0,.12);B[5].rotation.set(1.05+.28*q,0,-.12);B[3].rotation.set(-.03+.04*Math.sin(t*2.3),.16*Math.sin(t*.6),0)},
  look:(B,t)=>{B[3].rotation.set(.42,.12*Math.sin(t*.4),0);B[2].rotation.x=.06},
  point:(B,t)=>{B[4].rotation.set(1.95+.04*Math.sin(t*1.3),0,.10);B[5].rotation.set(.12,0,0);B[3].rotation.set(.36,0,0)},
  lean:(B,t)=>{B[1].rotation.x=-.10;for(const[i,s]of[[4,1],[8,-1]]){B[i].rotation.set(.50,0,s*.18);B[i+1].rotation.set(.70,0,-s*.2)}B[3].rotation.set(-.08,.3*Math.sin(t*.35),0)}};
Object.assign(POSE,{
  sit:(B,t)=>{B[0].position.y=-.43;for(const[i,s]of[[4,1],[8,-1]]){B[i+2].rotation.set(1.50,0,s*.10);B[i+3].rotation.x=-1.46;B[i].rotation.set(.48,0,-s*.04);B[i+1].rotation.set(.95,0,-s*.25)}B[1].rotation.x=-.07;B[3].rotation.set(-.05+.05*Math.sin(t*1.9),.35*Math.sin(t*.45),0)},
  eat:(B,t)=>{POSE.sit(B,t);const q=Math.max(0,Math.sin(t*.9));B[4].rotation.set(.50+.25*q,0,-.06);B[5].rotation.set(1.05+1.0*q,0,-.38)},
  grill:(B,t)=>{const q=Math.sin(t*1.5);B[1].rotation.x=-.10;B[3].rotation.set(-.34,.12*Math.sin(t*.5),0);B[4].rotation.set(.62+.05*q,.12*Math.sin(t*.6),-.02);B[5].rotation.set(.62+.12*q,0,-.10);B[8].rotation.set(.12,0,-.18);B[9].rotation.set(.75,0,.5)},
  fan:(B,t)=>{B[1].rotation.x=-.12;B[3].rotation.set(-.30,0,0);B[4].rotation.set(.50,0,.05);B[5].rotation.set(.62+.26*Math.sin(t*9),0,-.2)}});
const CR=[0xc3141f,0xa80f2a,0xd8323a,0xb3202c,0x9c1226],PEOPLE=[
  // family: red packets by the bench, children chasing each other, relatives chatting, somebody waving at the road
  {F:'OH',k:'w',top:CR[0],bot:0x2a2226,at:[-12.55,14.35],f:[-13.35,14.75],pose:'give',prop:'packet'},{F:'OH',k:'s',top:CR[2],bot:0x23304a,kid:.66,at:[-13.45,14.85],f:[-12.55,14.35],pose:'take'},
  {F:'OH',k:'s',top:0xe0a526,bot:0xa3182a,kid:.60,run:[-15.4,20.35,1.6,.62,0]},{F:'OH',k:'w',top:0xb8385a,bot:0x9c1a30,kid:.70,run:[-15.4,20.35,1.6,.62,2.1]},
  {F:'OH',k:'m',top:CR[1],bot:0x2b3440,at:[-12.95,18.7],f:[-12.1,19.5],pose:'talk'},{F:'OH',k:'m',top:0xe9e2d2,bot:0x3a342c,old:1,at:[-12.0,19.65],f:[-12.9,18.8]},{F:'OH',k:'w',top:0xd98a2b,bot:0x5a1622,at:[-13.0,19.85],f:[-12.4,19.1],prop:'bag'},
  {F:'OH',k:'w',top:CR[3],bot:0xc8b89a,at:[-9.3,20.2],f:[-6,30],pose:'wave'},{F:'OH',k:'s',top:CR[4],bot:0x6d6250,at:[-8.55,20.45],f:[-5.5,30]},{F:'OH',k:'w',top:0xf0c23a,bot:0xc3141f,kid:.52,at:[-9.75,20.75],f:[-7,30]},
  // workshop: the barbecue by the round table and the shrine, then a chat in the yard, children running round, somebody waving at the road
  {F:'WS',k:'m',top:CR[1],bot:0x2b3440,at:[-6.95,5.1],f:[-6.9,6.0],pose:'grill',prop:'tongs'},{F:'WS',k:'s',top:0xe0a526,bot:0x5a5e4e,at:[-7.85,5.15],f:[-7.5,6.0],pose:'fan',prop:'fan'},
  {F:'WS',k:'m',top:CR[2],bot:0x33425c,sit:0,f:[-10.4,2],pose:'eat',prop:'satay'},{F:'WS',k:'w',top:CR[0],bot:0x2a2226,sit:1,f:[-10.4,2],pose:'sit'},{F:'WS',k:'s',top:0xf0c23a,bot:0xa3182a,kid:.64,at:[-7.45,6.75],f:[-7.2,5.8]},
  {F:'WS',k:'w',top:0xd98a2b,bot:0x5a1622,sit:2,f:[-10.4,2],pose:'eat',prop:'satay'},{F:'WS',k:'m',top:CR[3],bot:0x4a4338,at:[3.3,6.3],f:[4.2,7.0],pose:'talk'},{F:'WS',k:'m',top:0xe9e2d2,bot:0x3a342c,old:1,at:[4.3,7.1],f:[3.3,6.3]},
  {F:'WS',k:'s',top:CR[0],bot:0x23304a,kid:.62,run:[3.6,11.6,2.5,1.4,0]},{F:'WS',k:'w',top:0xb8385a,bot:0x9c1a30,kid:.68,run:[3.6,11.6,2.5,1.4,2.3]},{F:'WS',k:'m',top:0x8c1a22,bot:0x26292d,sit:3,f:[-10.4,2],pose:'sit'},
  {F:'WS',k:'m',top:CR[4],bot:0x6d6250,at:[-6.2,6.9],f:[-6.8,5.6],pose:'talk',prop:'cup'},{F:'WS',k:'w',top:CR[4],bot:0xb9a88a,at:[-5.35,7.3],f:[-6.2,6.7],prop:'cup'},
  {F:'WS',k:'w',top:CR[2],bot:0x2a2226,at:[3.15,7.45],f:[4.2,7.0],prop:'bag'},{F:'WS',k:'w',top:CR[1],bot:0xc8b89a,at:[-3.4,13.2],f:[1,32],pose:'wave'},{F:'WS',k:'m',top:CR[0],bot:0x2b3440,at:[-4.3,13.5],f:[0,32]},
  // temple: joss sticks at the drum and at the altar, families looking up at the dragons, strollers, a few upstairs in the hall
  {F:'KH',k:'m',top:CR[0],bot:0x2b3440,at:[-3.9,36.0],f:[-3.5,32.2],pose:'pray',prop:'joss'},{F:'KH',k:'w',top:CR[2],bot:0x2a2226,at:[-2.7,36.2],f:[-3.2,32.2],pose:'pray',prop:'joss'},
  {F:'KH',k:'m',top:0xe9e2d2,bot:0x3a342c,at:[.9,35.0],f:[-2.6,32.2],pose:'point'},{F:'KH',k:'w',top:CR[1],bot:0xb9a88a,at:[1.75,34.5],f:[-2.6,32.2],pose:'look'},{F:'KH',k:'s',top:0xe0a526,bot:0x7e1420,kid:.62,at:[.35,35.6],f:[-3,32.2],pose:'look'},
  {F:'KH',k:'w',top:0xd4456a,bot:0x2a2226,at:[-5.2,23.4],f:[-4.6,20.4],pose:'pray',prop:'joss'},{F:'KH',k:'m',top:CR[3],bot:0x26292d,old:1,at:[-4.1,23.7],f:[-4.3,20.4],pose:'pray',prop:'joss'},
  {F:'KH',k:'m',top:CR[2],bot:0x33425c,path:[1.4,24.2,3.2,42.5],o:0},{F:'KH',k:'w',top:0xd98a2b,bot:0x5a1622,path:[2.2,24.1,4.0,42.4],o:0,prop:'bag'},
  {F:'KH',k:'s',top:CR[0],bot:0x23304a,kid:.62,run:[-9.5,31.4,2.0,1.2,0]},{F:'KH',k:'w',top:0xf0c23a,bot:0xc3141f,kid:.68,run:[-9.5,31.4,2.0,1.2,2.4]},
  {F:'HL',k:'m',top:CR[4],bot:0x26292d,at:[-1.0,6.75],f:[-1.2,20],pose:'lean'},{F:'HL',k:'w',top:CR[0],bot:0x2a2226,at:[-.1,6.75],f:[1,20],pose:'wave'},
  {F:'KH',k:'m',top:0xb3202c,bot:0x4a4338,at:[5.1,27.0],f:[6.0,27.8],pose:'talk'},{F:'KH',k:'w',top:0xe9d9b4,bot:0x8a1626,at:[6.05,27.9],f:[5.1,27.0]},{F:'KH',k:'m',top:0x8c1a22,bot:0x2b3440,old:1,at:[4.9,28.3],f:[5.6,27.5],pose:'talk'},
  {F:'KH',k:'w',top:CR[4],bot:0x3a3340,at:[-11.3,34.9],f:[-13,33.6],pose:'give',prop:'packet'},{F:'KH',k:'s',top:CR[2],bot:0x5a5e4e,at:[-8.2,38.6],f:[-3.4,32.2],pose:'look'},{F:'KH',k:'w',top:0xd8323a,bot:0x23304a,at:[-7.4,39.1],f:[-3.4,32.2],pose:'point'}];
function cnyProp(g,kind){const B=g.bones,box=(w,h,d,c)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color:c})),on=(i,o,x,y,z)=>{const w=g.wrist[i];o.position.set(w[0]+x,w[1]+y,w[2]+z);B[i?9:5].add(o);return o};
  if(kind==='packet'){on(0,box(.085,.16,.008,0xc8101c),-.03,-.13,-.02).rotation.x=-1.2}
  else if(kind==='bag'){on(0,box(.24,.28,.11,0xc4182a),.02,-.36,0);on(0,box(.12,.13,.005,0xe8b440),.02,-.36,-.058);on(0,box(.10,.16,.008,0x7a0f18),.02,-.15,0)}
  else if(kind==='tongs')for(const s of[-1,1])on(0,box(.012,.30,.006,0xb9bcc0),-.03+s*.014,-.21,-.02).rotation.z=s*.04;
  else if(kind==='fan'){on(0,box(.26,.24,.006,0xd9b36a),-.02,-.22,-.02);on(0,box(.018,.14,.012,0x7a4a22),-.02,-.09,-.02)}
  else if(kind==='cup'){const o=new THREE.Mesh(new THREE.CylinderGeometry(.036,.028,.10,12),new THREE.MeshLambertMaterial({color:0xd02a24}));on(0,o,-.03,-.07,-.05).rotation.x=-1.4}
  else if(kind==='satay'){on(0,box(.005,.24,.005,0xc9a066),-.03,-.10,-.08).rotation.x=-.9;on(0,box(.02,.11,.018,0x8a4a16),-.03,-.13,-.12).rotation.x=-.9}
  else if(kind==='joss')for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.36,5),new THREE.MeshLambertMaterial({color:0xa8342c})),e=new THREE.Mesh(new THREE.SphereGeometry(.007,6,5),new THREE.MeshBasicMaterial({color:new THREE.Color(3,.8,.2)}));e.position.y=.185;s.add(e);on(0,s,-.055+i*.012,-.06,-.12).rotation.set(-1.75,0,(i-1)*.07)}}
function cnyFolk(P,dt,T,gfx,bump){const n=gfx==='low'?[6,8,8]:gfx==='med'?[10,15,12]:[99,99,99],L=CNY.folk;let made=false;
  if(!L.length){const c=[0,0,0];for(const d of PEOPLE){const h=d.F==='OH'?0:d.F==='WS'?2:1;if(d.sit!==undefined)d.at=CNY.stools[d.sit];L.push({d,h,i:c[h]++,g:null,ph:0,yaw:null,s:0})}}
  for(const q of L){const d=q.d,C=[OH,KH,WSHOP][q.h],near=CNY.on&&q.i<n[q.h]&&Math.hypot(P.x-C.x,P.z-C.z)<150;if(!near){if(q.g)q.g.visible=false;continue}
    if(!q.g){if(made)continue;const g=villager(rng(900+q.i+q.h*50),{...d,pose:d.pose&&((B,t)=>POSE[d.pose](B,t+q.i*1.7))});if(!g)return;made=true;if(d.prop)cnyProp(g,d.prop);g.userData.keep=true;CNY.scene.add(g);q.g=g;q.ph=q.i}
    const g=q.g,w=(u,v)=>{if(d.F==='HL'){const h=CNY.hall(u,0,v);u=h[0];v=h[2]}return C.at(u,v)},put=p=>{g.position.set(p[0],d.F==='HL'?CNY.W.H(KH.x,KH.z)+2.72:CNY.W.ground(p[0],p[1]).y,p[1])};g.visible=true;
    if(d.run||d.path){const a=g.position,ahead=q.dx!==undefined&&Math.hypot(P.x-a.x-q.dx*.9,P.z-a.z-q.dz*.9)<1.15;const gap=d.run?Math.min(...L.filter(z=>z!==q&&z.d.run&&z.d.F===d.F).map(z=>(((z.s+z.d.run[4]-q.s-d.run[4])%TAU)+TAU)%TAU)):9;let v=ahead||gap<1?0:d.run?2.0+.35*Math.sin(T*.7+q.i):.85,p,e;
      if(d.run){const[u0,v0,A,B,o]=d.run,f=x=>w(u0+A*Math.cos(x),v0+B*Math.sin(x));q.s+=v*dt/Math.hypot(A*Math.sin(q.s+o),B*Math.cos(q.s+o));p=f(q.s+o);e=f(q.s+o+.12)}
      else{const[a0,b0,a1,b1]=d.path,l=Math.hypot(a1-a0,b1-b0),per=2*l+8;let m=q.s%per;if(m>=l&&m<l+4||m>=2*l+4){if(v)q.s+=dt;v=0}else q.s+=v*dt;const back=m>=l,t=clamp(back?1-(m-l-4)/l:m/l,0,1);p=w(lerp(a0,a1,t),lerp(b0,b1,t));const k=back&&m<2*l+4?-1:1,z=w(lerp(a0,a1,t)+(a1-a0)*.05*k,lerp(b0,b1,t)+(b1-b0)*.05*k);e=z}
      put(p);const dx=e[0]-p[0],dz=e[1]-p[1],l=Math.hypot(dx,dz)||1;q.dx=dx/l;q.dz=dz/l;const y=Math.atan2(-dx,-dz);if(q.yaw===null)q.yaw=y;q.yaw+=Math.atan2(Math.sin(y-q.yaw),Math.cos(y-q.yaw))*Math.min(1,dt*7);g.rotation.y=q.yaw;q.ph+=dt*v*g.stride/(d.kid||1)*.8;g.walk(q.ph,v,T+q.i*3)}
    else{if(q.yaw===null){const p=w(...d.at),f=w(...d.f);put(p);q.yaw=g.rotation.y=Math.atan2(p[0]-f[0],p[1]-f[1])}g.walk(0,0,T+q.i*3)}
    if(d.F!=='HL')bump(g.position,dt)}}
function cnyTick(P,dt,T,dark,gfx,bump){if(!CNY.built)return;if(CNY.car)CNY.car.tick(dt,T);for(const m of CNY.glow)m.emissiveIntensity=dark?.55:.2;if(CNY.bulb)dark?CNY.bulb.color.setRGB(3.0,1.9,.75):CNY.bulb.color.setRGB(.85,.78,.55);cnyFolk(P,dt,T,gfx,bump);if(CNY.coal){const q=.8+.12*Math.sin(T*2.3)+.08*Math.sin(T*7.1);dark?CNY.coal.color.setRGB(2.6*q,.62*q,.10*q):CNY.coal.color.setRGB(.95*q,.26*q,.06*q)}for(const s of CNY.smoke){const near=CNY.on&&Math.hypot(P.x-s.u.x,P.z-s.u.z)<140;s.visible=near;if(!near)continue;const u=s.u,t=(T*.11+u.p)%1;s.position.set(u.x+t*t*1.5+Math.sin(T*.8+u.n)*.10*t*2,u.y+t*2.6,u.z+t*t*.7+Math.cos(T*.6+u.n*1.7)*.10*t*2);s.scale.setScalar((.10+t*.95)*(.4+.6*u.k));s.material.opacity=.42*u.k*Math.min(1,t*9)*Math.pow(1-t,1.6);s.material.color.setScalar(dark?.32:.86)}}

// ---- festive songs, played live by the browser: plucked strings, bamboo flute, lion-dance drum, gong and cymbals.
// The tunes are traditional and free to use: 拜新年 (Shanxi folk song), 新年好 (to the old tune of Clementine)
// and 茉莉花 (Jiangsu folk song). Numbers are scale steps: ' an octave up, , an octave down, / half length, :n n times.
const FEST={c:null,live:false,timer:0,q:[],i:0,t0:0,song:-1,bufs:new Map(),
  S:[{n:'拜新年',e:.285,bar:4,rounds:'ABAB',roots:'6 6 1 6 1 5 1 6 6 1 5 3 5 3 1 6',beat:'D.d.',m:"6 6/ 1'/ 6 3|6 6/ 1'/ 6 3|5 3 5 6|3:4|5 1 2:2|5 3 2:2|5 3 2 1|6,:4|6 3 5:2|3 5 3:2|5 3 2 2|3:4|2 3 2 6,|3 2 3:2|5 3 2 1|6,:4"},
    {n:'新年好',e:.235,bar:6,rounds:'ABB',roots:'1 1 1 5 5 1 5 1',beat:'D.d.d.',m:"1 1 1:2 5,:2|3 3 3:2 1:2|1 3 5:2 5:2|4 3 2:4|2 3 4:2 4:2|3 2 3:2 1:2|1 3 2:2 5,:2|7, 2 1:4"},
    {n:'茉莉花',e:.310,bar:8,rounds:'AB',roots:'1 5 1 5 5 6 1 1 5 1 5 5 6 5 6 5',beat:'D...d...',m:"3:2 3 5 6 1' 6 1'|5:2 5 6 5:4|3:2 3 5 6 1' 6 1'|5:2 5 6 5:4|5:2 5:2 5:2 3 5|6:2 6:2 5:4|3:2 2 3 5:2 3 2|1:2 1 2 1:4|3 2 1 3 2:3 3|5:2 6 1' 5:4|2:2 3 5 2 3 1 6,|5,:8|6,:2 6, 1 2:3 3|1 2 1 6, 5,:4|6,:2 6, 1 2:3 3|1 2 1 6, 5,:4"}],
  hz(d){return 349.23*Math.pow(2,d/12)},
  deg(s){const n=[0,0,2,4,5,7,9,11][+s[0]];return n+(s.includes("'")?12:0)-(s.includes(',')?12:0)},
  // write one song out as a list of [time, instrument, pitch, length, loudness]
  score(s){const o=[],e=s.e,B=s.m.split('|').map(b=>b.split(' ').map(x=>[this.deg(x),(+(/:(\d)/.exec(x)||[0,1])[1])*(x.includes('/')?.5:1)])),R=s.roots.split(' ');let t=0;
    // 咚咚锵 咚咚锵 咚锵咚锵 咚咚锵
    const lion=(v)=>{'D.D.X...D.D.X...D.X.D.X.D.D.X...'.split('').forEach((c,i)=>{const a=t+i*.125;if(c==='D')o.push([a,'drum',0,0,.55*v]);if(c==='X')o.push([a,'drum',0,0,.38*v],[a,'cym',0,0,.30*v],[a,'gong',0,0,.26*v])});t+=4};
    lion(1);for(const w of s.rounds){B.forEach((b,i)=>{let x=t;const r=this.deg(R[i])-24;
      for(const[d,l]of b){if(w==='A'){o.push([x,'pluck',d+12,l*e,.34],[x+.012,'pluck',d,l*e,.20]);if(l>=3)for(let k=1;k<l*2;k++)o.push([x+k*e*.5,'pluck',d+12,.3,.13])}else o.push([x,'dizi',d+12,l*e,.13],[x,'pluck',d,l*e,.24]);x+=l*e}
      o.push([t,'pluck',r,2,.34]);for(let k=2;k<s.bar;k+=2)o.push([t+k*e,'pluck',r+(k%4?7:12),1,.17]);
      s.beat.split('').forEach((c,k)=>{if(c==='D')o.push([t+k*e,'drum',0,0,w==='B'?.34:.16]);if(c==='d')o.push([t+k*e,'wood',0,0,w==='B'?.16:.10])});if(w==='B'&&i%4===3)o.push([t+(s.bar-2)*e,'cym',0,0,.13]);if(i%8===0)o.push([t,'gong',0,0,.12]);t+=s.bar*e});t+=.05}
    o.push([t,'gong',0,0,.16]);return{o:o.sort((a,b)=>a[0]-b[0]),len:t+1.4}},
  // a plucked string: a burst of noise going round a short loop that softens it
  string(d){let b=this.bufs.get(d);if(b)return b;const sr=22050,f=this.hz(d),N=Math.round(sr/f+.5),n=sr*1.9|0,a=new Float32Array(N),r=rng(d+99);let p=0;for(let i=0;i<N;i++){p+=((r()*2-1)-p)*.62;a[i]=p}const B=this.c.createBuffer(1,n,sr),x=B.getChannelData(0),g=Math.pow(.001,1/(f*(1.5+90/f)));for(let i=0,j=0;i<n;i++){const v=a[j],k=(j+1)%N;x[i]=v*Math.min(1,(n-i)/2000);a[j]=(v*.5+a[k]*.5)*g;j=k}b={B,rate:f*(N-.5)/sr};this.bufs.set(d,b);return b},
  out(t,pan,wet){const c=this.c,g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;if(p){p.pan.value=pan;g.connect(p)}(p||g).connect(this.bus);if(wet)(p||g).connect(this.send);return g},
  play(t,k,d,l,v){const c=this.c;if(k==='pluck'){const b=this.string(d),s=c.createBufferSource(),g=this.out(t,d>6?.22:-.25,1);s.buffer=b.B;s.playbackRate.value=b.rate;g.gain.value=v*1.5;s.connect(g);s.start(t);return}
    const osc=(f,ty,a,g,T,f2)=>{const o=c.createOscillator(),q=c.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+T*.4);q.gain.setValueAtTime(a,t);q.gain.exponentialRampToValueAtTime(.0004,t+T);o.connect(q).connect(g);o.start(t);o.stop(t+T+.02)},hiss=(hp,a,g,T)=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),q=c.createGain();s.buffer=this.noise;f.type='highpass';f.frequency.value=hp;q.gain.setValueAtTime(a,t);q.gain.exponentialRampToValueAtTime(.0004,t+T);s.connect(f).connect(q).connect(g);s.start(t,Math.random());s.stop(t+T+.02)};
    if(k==='drum'){const g=this.out(t,0,1);g.gain.value=v;osc(168,'sine',1,g,.42,66);osc(330,'triangle',.30,g,.10,150);hiss(900,.16,g,.03)}
    else if(k==='wood'){const g=this.out(t,.35,1);g.gain.value=v;osc(980,'sine',.9,g,.07);osc(1620,'sine',.4,g,.05)}
    else if(k==='cym'){const g=this.out(t,.3,1);g.gain.value=v;hiss(4200,.9,g,.34);hiss(7800,.5,g,.16)}
    else if(k==='gong'){const g=this.out(t,-.3,1);g.gain.value=v;for(const[m,a,T]of[[1,.6,1.1],[1.51,.42,.8],[2.03,.30,.6],[2.71,.24,.45],[3.63,.15,.3]])osc(498*m,'sine',a,g,T,498*m*1.035)}
    else{// bamboo flute with a quick grace note and a slow shake on long notes
      const g=this.out(t,.12,1),f=this.hz(d);l=Math.max(.12,l*.96);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.035);g.gain.setValueAtTime(v,t+l*.72);g.gain.linearRampToValueAtTime(.0001,t+l);
      for(const[m,a]of[[1,1],[2,.42],[3,.16],[4,.05]]){const o=c.createOscillator(),q=c.createGain();q.gain.value=a;o.frequency.setValueAtTime(f*m*(l>.4?.891:1),t);o.frequency.setTargetAtTime(f*m,t+.045,.008);if(l>.5){const w=c.createOscillator(),z=c.createGain();w.frequency.value=5.4;z.gain.setValueAtTime(0,t);z.gain.linearRampToValueAtTime(f*m*.011,t+l*.7);w.connect(z).connect(o.frequency);w.start(t);w.stop(t+l+.03)}o.connect(q).connect(g);o.start(t);o.stop(t+l+.03)}hiss(3000,.10,g,Math.min(.2,l))}},
  open(c,dest){this.c=c;const b=this.bus=c.createGain(),m=this.g=c.createGain(),k=c.createDynamicsCompressor();k.threshold.value=-16;k.ratio.value=3;this.send=c.createGain();this.send.gain.value=.22;
    if(!this.room){const n=c.sampleRate*1.3|0,r=this.room=c.createBuffer(2,n,c.sampleRate);for(let q=0;q<2;q++){const d=r.getChannelData(q);let p=0;for(let i=0;i<n;i++){p+=((Math.random()*2-1)-p)*.45;d[i]=p*Math.pow(1-i/n,3)*.5}}const z=this.noise=c.createBuffer(1,c.sampleRate*1.6|0,c.sampleRate),d=z.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
    const v=c.createConvolver();v.buffer=this.room;this.send.connect(v).connect(b);b.connect(k).connect(m);m.connect(dest)},
  off(){if(!this.live)return;this.live=false;const c=this.c,g=this.g,b=this.bus,t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.01);setTimeout(()=>{b.disconnect();g.disconnect()},45)},
  next(){this.song=(this.song+1)%this.S.length;const q=this.score(this.S[this.song]);this.q=q.o;this.len=q.len;this.i=0},
  // called every frame; notes are handed to the browser a moment before they are due
  tick(play,c){if(!play||!c){this.off();return}if(!this.live){this.live=true;this.open(c,c.destination);this.g.gain.setValueAtTime(0,c.currentTime);this.g.gain.setTargetAtTime(this.vol,c.currentTime,.35);this.next();this.t0=c.currentTime+.35}
    const now=c.currentTime;if(this.i>=this.q.length&&now>this.t0+this.len-.6){this.t0+=this.len;this.next();if(this.t0<now)this.t0=now+.2}
    for(let n=0;n<40&&this.i<this.q.length;n++){const e=this.q[this.i],t=this.t0+e[0];if(t>now+.8)break;this.i++;if(t>now-.03)this.play(Math.max(t,now),e[1],e[2],e[3],e[4])}},vol:.7};
