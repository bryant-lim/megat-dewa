// The old KTM express: a silver diesel with its generator car and five coaches, modelled by eye from a photograph.
// Front is -z and y 0 is the top of the rail. All paintwork shares one hand-drawn sheet.
// the road crossing on the lines, south of the K106 bridge
const LX={x:1350.1,z:862,
  // no trees between the watching place and the line, or right beside it
  hooks(W){const k=W.keep;W.keep=(x,z)=>{if(k(x,z))return true;const X=x-this.x,Z=z-this.z;if(Math.abs(X)>90||Math.abs(Z)>90)return false;const a=X*.6+Z*.8,o=X*.8-Z*.6;return Math.abs(a)<85&&o>-9&&o<21||Math.hypot(x-1362.5,z-851.5)<15}}};
const TRAIN={off:[0,19.7,40.7,61.7,82.7,103.7,124.7],bog:[4.7,7,7,7,7,7,7],
  kind:i=>i===0?0:i===1?1:2,
  make(){const TW=2048,TH=1024,tx=canvasTex(TW,TH,(g,w,h)=>{const r=rng(25110);g.fillStyle='#fff';g.fillRect(0,0,w,h);
      const box=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)},rr=(c,x,y,a,b,q)=>{g.fillStyle=c;g.beginPath();g.moveTo(x+q,y);g.arcTo(x+a,y,x+a,y+b,q);g.arcTo(x+a,y+b,x,y+b,q);g.arcTo(x,y+b,x,y,q);g.arcTo(x,y,x+a,y,q);g.fill()},
        grime=(x,y,a,b,n,k)=>{g.save();g.beginPath();g.rect(x,y,a,b);g.clip();for(let i=0;i<n;i++){const px=x+r()*a,py=y+r()*b*.7,l=b*(.15+r()*.6),q=g.createLinearGradient(0,py,0,py+l);q.addColorStop(0,`rgba(64,52,38,${k*r()})`);q.addColorStop(1,'rgba(64,52,38,0)');g.fillStyle=q;g.fillRect(px,py,1+r()*5,l)}const q=g.createLinearGradient(0,y+b*.55,0,y+b);q.addColorStop(0,'rgba(78,64,46,0)');q.addColorStop(1,`rgba(78,64,46,${k*1.5})`);g.fillStyle=q;g.fillRect(x,y,a,b);g.restore()},
        glass=(x,y,a,b,q,c)=>{rr('#3f4643',x-4,y-4,a+8,b+8,q+3);const d=g.createLinearGradient(x,y,x+a*.4,y+b);d.addColorStop(0,c||'#4b5a57');d.addColorStop(.45,'#1d2526');d.addColorStop(1,'#12181a');g.fillStyle=d;rr(d,x,y,a,b,q)};
      const coach=(y,gen)=>{const d=g.createLinearGradient(0,y,0,y+220);d.addColorStop(0,'#8f9a92');d.addColorStop(.2,'#a4aea6');d.addColorStop(1,'#98a199');g.fillStyle=d;g.fillRect(0,y,2048,220);
        if(!gen)box('#7f8f86',0,y+28,2048,96);box('#d8b52e',0,y+(gen?122:128),2048,gen?11:8);box(gen?'#2f62ad':'#3a6a9c',0,y+(gen?136:139),2048,gen?52:30);if(!gen){box('#c9cfc9',0,y+169,2048,5);box('#5d7d77',0,y+174,2048,9)}
        for(let x=0;x<2048;x+=128)box('rgba(30,34,32,.20)',x,y,1.5,220);for(const v of[16,206])box('rgba(30,34,32,.28)',0,y+v,2048,2);
        for(const x of[44,1914]){box('rgba(25,28,27,.75)',x-3,y+14,96,206);box('#98a39b',x,y+17,90,203);box('#d8b52e',x,y+(gen?122:128),90,8);box('#3a6a9c',x,y+139,90,30);glass(x+24,y+36,42,66,8);box('#565e5a',x+74,y+118,5,44)}
        if(gen){for(let k=0;k<4;k++){const x=210+k*330;rr('#6d7670',x-6,y+26,262,88,5);for(let i=0;i<20;i++){box('#2c312f',x+i*12.6,y+31,7,78);box('#b0b9b2',x+i*12.6+7,y+31,2.5,78)}}for(const x of[1560,1700])glass(x,y+44,74,52,9);rr('#87918a',1360+170,y+20,10,190,2)}
        else for(let k=0;k<11;k++)glass(176+k*156,y+38,122,70,12,k%3?'#50605c':'#6a7a76');
        grime(0,y,2048,220,420,.30)};coach(0,false);coach(230,true);
      // engine room doors along the hood
      box('#a7a9a6',0,460,1350,200);for(let k=0;k<11;k++){const x=8+k*122;box('rgba(35,36,36,.7)',x,470,112,142);box(k%2?'#a2a4a1':'#adafac',x+2,472,108,138);if(k%3!==1)for(let i=0;i<12;i++){box('#3a3c3c',x+14,484+i*7.6,82,4);box('#c4c6c2',x+14,488+i*7.6,82,1.6)}box('#54575a',x+96,540,6,16)}
      const loco=(x,y,a)=>{[['#1f4c9a',12],['#e9eae4',6],['#d9b233',6],['#e9eae4',5],['#a8241f',11]].reduce((q,[c,t])=>{box(c,x,q,a,t);return q+t},y)};loco(0,618,1350);grime(0,460,1350,200,520,.42);
      // cab front, three panels unfolded, 200 px a metre
      {const X=1370,Y=460;const d=g.createLinearGradient(0,Y,0,Y+450);d.addColorStop(0,'#aeb0ae');d.addColorStop(.5,'#bfc1bf');d.addColorStop(1,'#a9aba9');g.fillStyle=d;g.fillRect(X,Y,620,450);box('rgba(40,42,42,.6)',X+125,Y,2.5,450);box('rgba(40,42,42,.6)',X+493,Y,2.5,450);box('rgba(40,42,42,.45)',X,Y+212,620,2.5);
        glass(X+148,Y+110,142,92,14);glass(X+330,Y+110,142,92,14);glass(X+24,Y+112,84,108,12);glass(X+512,Y+112,84,108,12);for(const q of[205,390]){g.strokeStyle='#15181a';g.lineWidth=3;g.beginPath();g.moveTo(X+q,Y+106);g.lineTo(X+q+26,Y+172);g.stroke()}
        rr('#9b9d9b',X+272,Y+228,76,66,5);rr('#777a78',X+254,Y+308,112,44,6);rr('#cfcfc4',X+259,Y+313,102,34,4);g.fillStyle='#6b3a22';g.font='700 32px "Arial Narrow",Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('25110',X+310,Y+331);loco(X,Y+396,620);grime(X,Y,620,450,240,.34)}
      // cab side: sliding window and door
      {const X=100,Y=670;box('#b2b4b2',X,Y,430,325);glass(X+34,Y+58,120,92,12);glass(X+176,Y+58,96,92,12);box('rgba(35,36,36,.7)',X+306,Y+28,98,280);box('#aaacaa',X+309,Y+31,92,274);glass(X+328,Y+56,54,86,10);loco(X,Y+281,430);grime(X,Y,430,325,170,.36)}
      // coach end with its gangway
      {const X=560,Y=670;box('#6f7772',X,Y,280,290);rr('#1b1d1e',X+82,Y+44,116,246,14);for(let i=0;i<9;i++)box('#303334',X+88,Y+56+i*26,104,8);grime(X,Y,280,290,120,.5)}});
    // the same sheet again with only the lamps behind the glass, for night
    const lit=canvasTex(TW/2,TH/2,g=>{g.scale(.5,.5);g.fillStyle='#000';g.fillRect(0,0,TW,TH);const w=(x,y,a,b,c)=>{const d=g.createLinearGradient(0,y,0,y+b);d.addColorStop(0,c);d.addColorStop(1,'#4a3418');g.fillStyle=d;g.fillRect(x+3,y+3,a-6,b-6)};for(let k=0;k<11;k++)w(176+k*156,38,122,70,k%4===2?'#8a6a3c':'#ffd894');for(const y of[0,230])for(const x of[44,1914])w(x+24,y+36,42,66,'#e8bd78')});
    const uv=(x,y,w,h,flip)=>{const a=[x/TW,1-(y+h)/TH,(x+w)/TW,1-y/TH];return flip?[a[2],a[1],a[0],a[3]]:a},
      bar=(m,a,b,r,c)=>{const t=tube(new V3(...a),new V3(...b),r,VC,6);t.updateMatrix();m.add(t.geometry,t.matrix,c)},cyl=(m,x,y,z,r,l,c,ax,n)=>m.add(new THREE.CylinderGeometry(r,r,l,n||18),M4(x,y,z,ax==='z'?Math.PI/2:0,0,ax==='x'?Math.PI/2:0),c),
      dk=RGB(0x1b1c1d),fr=RGB(0x34312d),stl=RGB(0x77746e),rust=RGB(0x4a3a2e),sil=RGB(0xa9aba8),
      // bogie: wheels on a metre gauge, side frames, springs, axle boxes
      bogie=(m,z,ax,R)=>{const L=(ax-1)*1.55+1.5;for(let i=0;i<ax;i++){const q=z+(i-(ax-1)/2)*(ax===3?1.55:2.1);for(const s of[-1,1]){cyl(m,s*.56,R,q,R,.12,fr,'x',22);cyl(m,s*.635,R,q,R*.80,.03,stl,'x',22);cyl(m,s*.98,R,q,.13,.16,rust,'x',10)}cyl(m,0,R,q,.07,1.1,fr,'x',8)}
        for(const s of[-1,1]){m.box(s*.88,R+.16,z,.12,.22,ax===3?L+.2:3.1,fr);m.box(s*.90,R-.10,z,.10,.14,.9,rust);for(const q of[-.34,0,.34])cyl(m,s*.96,R+.34,z+q,.075,.34,stl,'y',8);bar(m,[s*1.0,R-.05,z-1.2],[s*1.0,R-.05,z+1.2],.025,stl)}m.box(0,R+.30,z,1.7,.16,.7,dk)};
    const body=gen=>{const m=new Mesh3(),H=10.2,hw=1.38,y0=1.0,y1=3.2,S=gen?uv(0,230,2048,220):uv(0,0,2048,220);
      m.quad([hw,y0,H],[hw,y0,-H],[hw,y1,-H],[hw,y1,H],[.84,.85,.83],S);m.quad([-hw,y0,-H],[-hw,y0,H],[-hw,y1,H],[-hw,y1,-H],[.84,.85,.83],S);
      const rf=[[hw,y1],[1.33,3.34],[1.19,3.48],[.95,3.59],[.6,3.67],[.22,3.705],[-.22,3.705],[-.6,3.67],[-.95,3.59],[-1.19,3.48],[-1.33,3.34],[-hw,y1]];for(let i=0;i<rf.length-1;i++){const[a,b]=rf[i],[c,d]=rf[i+1],t=i%2?.95:1;m.quad([a,b,H],[a,b,-H],[c,d,-H],[c,d,H],RGB(0x9da39e).map(v=>v*t))}
      const E=uv(560,670,280,290);m.quad([hw,.82,-H],[-hw,.82,-H],[-hw,y1,-H],[hw,y1,-H],[.84,.85,.83],E);m.quad([-hw,.82,H],[hw,.82,H],[hw,y1,H],[-hw,y1,H],[.84,.85,.83],E);for(const s of[-1,1])for(let i=0;i<rf.length-1;i++){const a=[rf[i][0],rf[i][1],s*H],b=[rf[i+1][0],rf[i+1][1],s*H],c=[0,y1,s*H];s>0?m.tri(c,a,b,RGB(0x6f7772)):m.tri(c,b,a,RGB(0x6f7772))}
      // rubber gangways, underframe and boxes, ventilation pods on the roof
      for(const s of[-1,1])m.box(0,2.05,s*(H+.13),1.15,2.35,.28,dk);m.box(0,.91,0,2.62,.20,20.2,dk);for(const[x,z,w,h,d]of gen?[[.85,-1.6,.8,.62,2.6],[-.85,-1.6,.8,.62,2.6],[.85,1.8,.8,.6,2.2],[-.85,1.8,.8,.6,2.2]]:[[.9,-1.8,.7,.5,1.9],[-.9,1.2,.7,.55,2.3],[.9,1.6,.7,.42,1.2]])m.box(x,.58,z,w,h,d,rust);cyl(m,-.7,.55,-2,.26,1.9,stl,'z',14);
      for(const z of gen?[-7,-3.4,.2,3.8]:[-7.3,7.3]){m.box(0,3.78,z,1.9,.24,gen?1.7:3.0,RGB(0x2a2c2d));m.box(0,3.92,z,1.5,.08,gen?1.4:2.6,dk);for(const s of[-1,1])m.quad(...(s>0?[[.95,3.66,z+1.4],[.95,3.66,z-1.4],[.75,3.96,z-1.3],[.75,3.96,z+1.3]]:[[-.95,3.66,z-1.4],[-.95,3.66,z+1.4],[-.75,3.96,z+1.3],[-.75,3.96,z-1.3]]),RGB(0x333637))}
      for(const s of[-1,1])for(const q of[-1,1])for(let i=0;i<3;i++)m.box(q*1.34,.35+i*.24,s*9.35,.16,.04,.62,fr);
      for(const z of[-7,7])bogie(m,z,2,.43);return m.geo()};
    const loco=()=>{const m=new Mesh3(),y0=1.5,F=-8.15,C=-7.7,B=-5.55,R=8.3,hw=1.37,X=1370,Y=460,fu=(a,y)=>[(X+a*200)/TW,1-(Y+450-(y-y0)*200)/TH];
      // cab nose: flat centre, angled corners, shallow gabled top
      const P=[[hw,C,0,3.14],[.92,F,.63,3.38],[0,F,1.55,3.62],[-.92,F,2.47,3.38],[-hw,C,3.1,3.14]];for(let i=0;i<4;i++){const[a,za,ua,ya]=P[i],[b,zb,ub,yb]=P[i+1];m.tri([a,y0,za],[b,y0,zb],[b,yb,zb],[.80,.805,.81],[...fu(ua,y0),...fu(ub,y0),...fu(ub,yb)]);m.tri([a,y0,za],[b,yb,zb],[a,ya,za],[.80,.805,.81],[...fu(ua,y0),...fu(ub,yb),...fu(ua,ya)])}
      m.quad([hw,y0,B],[hw,y0,C],[hw,3.14,C],[hw,3.14,B],[.80,.805,.81],uv(100,670,430,325,true));m.quad([-hw,y0,C],[-hw,y0,B],[-hw,3.14,B],[-hw,3.14,C],[.80,.805,.81],uv(100,670,430,325));
      const rc=RGB(0x6b6e6e),e=.10,zf=[C-.02,F-e,F-e,F-e,C-.02];for(let i=0;i<4;i++){const a=P[i],b=P[i+1],k=i===0?1.04:1,l=i===3?1.04:1;m.quad([a[0]*k,a[3]+.03,B],[a[0]*k,a[3]+.03,zf[i]],[b[0]*l,b[3]+.03,zf[i+1]],[b[0]*l,b[3]+.03,B],rc.map(v=>v*(i%2?1:.9)));m.quad([b[0],y0,B],[a[0],y0,B],[a[0],a[3],B],[b[0],b[3],B],sil)}
      for(const q of[-1,1])m.box(q*1.41,3.13,(B+C)/2,.09,.10,B-C+.04,rc);for(let i=0;i<4;i++){const a=P[i],b=P[i+1];bar(m,[a[0],a[3]+.01,a[1]-.03],[b[0],b[3]+.01,b[1]-.03],.045,rc)}
      // long hood with walkways either side
      const hx=.98,S=uv(0,460,1350,200),hy=3.32;m.quad([hx,y0,R],[hx,y0,B],[hx,hy,B],[hx,hy,R],[.80,.805,.81],[S[2],S[1],S[0],S[3]]);m.quad([-hx,y0,B],[-hx,y0,R],[-hx,hy,R],[-hx,hy,B],[.80,.805,.81],S);const hr=[[hx,hy],[.78,3.46],[.4,3.52],[-.4,3.52],[-.78,3.46],[-hx,hy]];for(let i=0;i<5;i++)m.quad([hr[i][0],hr[i][1],R],[hr[i][0],hr[i][1],B],[hr[i+1][0],hr[i+1][1],B],[hr[i+1][0],hr[i+1][1],R],rc);m.quad([-hx,y0,R],[hx,y0,R],[hx,hy,R],[-hx,hy,R],sil);m.tri([-hx,hy,R],[hx,hy,R],[0,3.52,R],sil);
      for(const z of[2.6,4.6,6.6]){cyl(m,0,3.56,z,.62,.12,dk,'y',22);for(let i=0;i<4;i++)m.add(new THREE.BoxGeometry(1.2,.02,.05),M4(0,3.63,z,0,i*.785,0),stl)}m.box(0,3.66,-1.2,.5,.30,.9,dk);m.box(0,3.60,.8,1.2,.16,1.2,fr);
      m.box(0,1.42,.05,2.74,.16,17.3,RGB(0x55534e));m.box(0,1.24,.05,2.5,.22,17.1,dk);
      // pilot: dark plate, red foot, coupler, hoses, lamps
      for(const s of[-1,1]){const z=s*8.72;m.box(0,.92,z,2.62,1.05,.10,RGB(0x202223));m.box(0,.44,z+s*.02,2.20,.34,.10,RGB(0x7a211d));m.box(0,.80,z+s*.22,.34,.34,.42,fr);m.box(0,.80,z+s*.44,.24,.42,.12,rust);for(const q of[-1,1]){cyl(m,q*1.02,1.22,z+s*.07,.13,.06,RGB(0xb9b7ae),'z',18);bar(m,[q*.42,1.15,z+s*.08],[q*.50,.52,z+s*.20],.028,dk);bar(m,[q*.62,1.18,z+s*.08],[q*.60,.48,z+s*.18],.022,q>0?RGB(0xc7b9b4):dk);bar(m,[q*.80,1.10,z+s*.08],[q*1.18,.80,z+s*.10],.030,dk);
          // handrails round the platform
          for(const x of[.42,.80,1.30])bar(m,[q*x,1.45,z],[q*x,2.52,z],.022,sil);bar(m,[q*.42,2.52,z],[q*1.30,2.52,z],.022,sil)}}
      m.box(0,1.46,-8.45,2.7,.06,.7,fr);for(const s of[-1,1]){for(let i=0;i<8;i++)bar(m,[s*1.33,1.48,B+.5+i*1.85],[s*1.33,2.42,B+.5+i*1.85],.018,sil);bar(m,[s*1.33,2.42,B+.2],[s*1.33,2.42,8.6],.020,sil);for(let i=0;i<4;i++)m.box(s*1.24,.36+i*.27,-6.4,.24,.04,.6,fr);for(let i=0;i<3;i++)m.box(s*1.24,.50+i*.3,8.1,.24,.04,.6,fr)}
      cyl(m,0,.72,0,.48,4.0,RGB(0x2c2b29),'z',20);for(const s of[-1,1])cyl(m,s*1.05,1.0,2.6,.15,1.7,rust,'z',12);
      // red marker, headlamp housing, twin air horns
      cyl(m,0,1.92,F-.03,.12,.07,RGB(0x8f1512),'z',20);m.box(0,3.44,F-.06,.26,.50,.16,fr);for(const q of[-1,1]){m.add(new THREE.CylinderGeometry(.045,.14,.40,14,1,true),M4(q*.17,3.86,F+.05,Math.PI/2+.04,0,0),RGB(0x55585a));m.add(new THREE.CylinderGeometry(.045,.045,.05,10),M4(q*.17,3.86,F+.27,Math.PI/2,0,0),stl);m.add(new THREE.CircleGeometry(.12,14),M4(q*.17,3.86,F-.12,0,Math.PI,0),dk)}m.box(0,3.72,F+.18,.46,.06,.12,fr);
      for(const z of[-4.9,4.9])bogie(m,z,3,.48);return m.geo()};
    const M=new THREE.MeshPhongMaterial({map:tx,vertexColors:true,shininess:46,specular:0x3a3d3e,envMap:ENV,combine:THREE.MixOperation,reflectivity:.10,emissiveMap:lit,emissive:0x000000});this.lampM=new THREE.MeshBasicMaterial({color:0xffb46a});this.M=M;this.G=[loco(),body(true),body(false)];this.lampG=new THREE.CircleGeometry(.095,18)},
  car(i){const o=new THREE.Mesh(this.G[this.kind(i)],this.M);o.castShadow=o.receiveShadow=true;if(i===0)for(const y of[3.33,3.55]){const l=new THREE.Mesh(this.lampG,this.lampM);l.rotation.y=Math.PI;l.position.set(0,y,-8.30);o.add(l)}return o},
  // ---- sound: diesel, rolling wheels, rail joints and a two-trumpet air horn, all fading and bending with distance
  s:null,
  open(c,buf){const g=v=>{const n=c.createGain();n.gain.value=v;return n},f=(t,hz,q)=>{const n=c.createBiquadFilter();n.type=t;n.frequency.value=hz;n.Q.value=q||.7;return n},src=[],osc=(t,hz)=>{const o=c.createOscillator();o.type=t;o.frequency.value=hz;o.start();src.push(o);return o},noise=()=>{const o=c.createBufferSource();o.buffer=buf;o.loop=true;o.start();src.push(o);return o};
    const out=g(1),pan=c.createStereoPanner?c.createStereoPanner():null;if(pan)out.connect(pan).connect(c.destination);else out.connect(c.destination);
    const eng=g(0),el=f('lowpass',420);const E=[['sawtooth',46,.5],['sawtooth',69.3,.34],['square',92.4,.16],['triangle',138,.22]].map(([t,h,v])=>{const o=osc(t,h),k=g(v);o.connect(k).connect(el);return[o,h]});const chug=g(.55),lf=osc('sine',11.5),ld=g(.45),nb=f('bandpass',210,.8);lf.connect(ld).connect(chug.gain);noise().connect(nb).connect(chug).connect(el);el.connect(eng).connect(out);
    const roll=g(0),rb=f('bandpass',640,.5);noise().connect(rb).connect(roll).connect(out);
    const horn=g(0),hl=f('lowpass',2100,.6),hp=f('peaking',900,1);hp.gain.value=7;const Hn=[[311.1,.5],[369.9,.5]].flatMap(([h,v])=>[['sawtooth',h,v*.6],['square',h*1.003,v*.22],['sawtooth',h*.5,v*.10]].map(([t,q,a])=>{const o=osc(t,q),k=g(a);o.connect(k).connect(hp);return[o,q]}));const hg=g(0);hp.connect(hl).connect(horn).connect(hg).connect(out);const dl=c.createDelay(1),df=g(.16);dl.delayTime.value=.31;hg.connect(dl).connect(df).connect(out);df.connect(dl);
    this.s={c,buf,out,pan,eng,el,E,roll,horn,hg,hl,Hn,src,run:0}},
  close(){const s=this.s;if(!s)return;this.s=null;s.src.forEach(o=>{try{o.stop()}catch(e){}});s.out.disconnect();if(s.pan)s.pan.disconnect()},
  // blasts: [start, length] pairs in seconds
  blow(p){const s=this.s;if(!s)return;const n=s.c.currentTime+.02,g=s.horn.gain;g.cancelScheduledValues(n);for(const[a,l]of p){g.setValueAtTime(.0001,n+a);g.linearRampToValueAtTime(1,n+a+.09);g.setValueAtTime(1,n+a+l);g.linearRampToValueAtTime(.0001,n+a+l+.16)}},
  // d: metres to the engine, dn: metres to the nearest carriage, vr: speed towards you, p: left to right
  tick(on,d,dn,vr,p,mv){const s=this.s;if(!s)return;const n=s.c.currentTime,k=343/(343-clamp(vr,-40,40)),set=(q,v,t)=>q.setTargetAtTime(v,n,t||.08);set(s.out.gain,on?1:0,.05);if(s.pan)set(s.pan.pan,clamp(p,-1,1)*.75);for(const[o,h]of s.E)set(o.frequency,h*k);for(const[o,h]of s.Hn)set(o.frequency,h*k);
    set(s.eng.gain,.75/Math.pow(1+d/26,1.35));set(s.el.frequency,160+520/(1+d/60));set(s.roll.gain,.62/Math.pow(1+dn/14,1.5));set(s.hl.frequency,700+2400/(1+d/170));set(s.hg.gain,.80/(1+d/75));
    // pairs of thuds as the wheels cross a joint
    s.run+=mv;if(s.run>10.5){s.run%=10.5;if(dn<110&&on)for(const q of[0,.085]){const b=s.c.createBufferSource(),f=s.c.createBiquadFilter(),g=s.c.createGain(),t=n+.01+q;b.buffer=s.buf;f.type='bandpass';f.frequency.value=q?300:240;f.Q.value=1.1;g.gain.setValueAtTime(1.3/Math.pow(1+dn/12,1.4),t);g.gain.exponentialRampToValueAtTime(.0001,t+.11);b.connect(f);f.connect(g);g.connect(s.out);b.start(t,Math.random()*1.5,.14)}}}};
