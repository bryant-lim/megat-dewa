// New Year fireworks at 00:00 on 1 January 2027, Malaysia time. Everything follows the clock, so everyone sees the same show at the same second:
// a countdown, three minutes of shells ending in a finale, then a few stray ones over the villages until 1 am.
// Each shell is one cloud of points whose flight is worked out in the vertex shader; nothing is updated per spark.
const FW={mid:Date.UTC(2026,11,31,16),pre:0,main:180,tail:3600,look:0,quit:false,ev:[],i:0,pool:[],flash:{r:0,g:0,b:0},said:{},big:'',snd:null,
  // seconds after midnight; negative while counting down
  sec(){return(Date.now()-(this.pre||this.mid))/1000},
  // the show needs a night sky, whatever time of day is chosen in the menu
  hour(){const s=this.sec();return s>-13&&s<this.main+6?((24+s/3600)%24):null},
  test(){this.pre=Date.now()+13e3;this.reset()},
  reset(){this.i=0;this.quit=false;this.said={};this.ev=fwPlan();for(const p of this.pool)p.m.visible=false}};
const FWC={red:[3.4,.22,.16],gold:[3.2,1.65,.42],green:[.35,2.7,.55],blue:[.35,.75,3.8],violet:[1.9,.45,3.4],white:[2.6,2.5,2.3],pink:[3.4,.55,1.5],cyan:[.35,2.2,2.9],amber:[3.3,1.0,.14]};
// time of the burst, kind, angle from the view (degrees), height angle, distance, radius, first and last colour
function fwPlan(){const r=rng(2027),E=[],C=Object.keys(FWC),pk=()=>C[Math.floor(r()*C.length)],add=(t,k,a,h,d,R,c,e)=>E.push({t,k,a,h,d,R,c,e:e||c,s:r()});
  // the stroke of midnight
  [-34,-17,0,17,34].forEach((a,i)=>add(Math.abs(i-2)*.07,'peony',a,21+(i%2?4:0),350,68,['red','gold','white','gold','red'][i],['gold','white','red','white','gold'][i]));
  add(1.5,'willow',-22,25,390,92,'gold');add(1.9,'willow',22,25,390,92,'gold');add(4.6,'text',0,24,400,128,'gold','red');
  for(let t=8.5;t<146;){const m=Math.floor(t/11)%6,a=(r()*2-1)*34;
    if(m===0){const c=pk(),e=pk();for(const s of[-1,1])add(t,'mum',s*(12+r()*18),18+r()*8,340+r()*60,70,c,e);t+=1.15}
    else if(m===1){add(t,'willow',a,24+r()*4,380,90,r()<.7?'gold':'white');add(t+.5,'peony',-a*.8,17+r()*5,350,46,pk(),pk());t+=1.25}
    else if(m===2){const c=pk();add(t,'ring',a,20+r()*7,340,60,c);add(t+.04,'peony',a,E[E.length-1].h,340,30,pk());t+=.85}
    else if(m===3){for(let i=0;i<5;i++)add(t+i*.22,'peony',-32+i*16,15+i%2*5,330,46,pk(),pk());add(t+1.3,'mum',a*.5,26,370,78,pk(),'gold');t+=2.4}
    else if(m===4){add(t,'palm',a,21+r()*6,350,76,r()<.5?'amber':'green','gold');add(t+.4,'crackle',-a,17+r()*6,350,44,pk(),'white');t+=1.1}
    else{add(t,'crackle',a,20+r()*8,350,70,pk(),'white');t+=.75}}
  add(147.5,'text',0,24,400,128,'red','gold');
  // finale
  for(let t=153;t<172;t+=.36){const k=['peony','mum','crackle','peony','ring','willow'][Math.floor(r()*6)];add(t,k,(r()*2-1)*38,14+r()*15,330+r()*70,54+r()*30,pk(),pk())}
  [-36,-18,0,18,36].forEach((a,i)=>add(174+Math.abs(i-2)*.1,'willow',a,26-Math.abs(i-2)*2,390,104,'gold'));
  for(let i=0;i<5;i++)add(174.2+i*.12,'crackle',-30+i*15,16,340,40,'white');
  // stray shells from the villages around
  for(let t=190;t<FW.tail;t+=5+r()*15)add(t,['peony','mum','ring','crackle','willow'][Math.floor(r()*5)],(r()*2-1)*70,8+r()*10,560+r()*420,40+r()*18,pk(),pk());
  return E.sort((a,b)=>a.t-b.t)}

const FWK={peony:{g:'ball',life:2.3,dr:2.3,gv:7,tl:.20,sz:2.1},mum:{g:'ball',life:2.9,dr:1.9,gv:8,tl:.55,sz:1.9},willow:{g:'ball',life:4.9,dr:1.35,gv:10,tl:1.05,sz:1.7,tw:.35},ring:{g:'ring',life:2.3,dr:2.2,gv:6,tl:.16,sz:2.3},palm:{g:'palm',life:3.0,dr:1.6,gv:12,tl:.85,sz:2.5},crackle:{g:'ball',life:2.9,dr:2.4,gv:7,tl:.22,sz:1.9,tw:1},text:{g:'text',life:5.2,dr:3.4,gv:.7,tl:.10,sz:2.3,tw:.2}};
function fwGeo(kind,lv){const r=rng(77),P=[],A=[],n=[90,170,240][lv],K=kind==='text'?[2,3,3][lv]:[8,15,20][lv],D=[];
  if(kind==='ball')for(let i=0;i<n;i++){const y=1-(i+.5)/n*2,a=i*2.39996,q=Math.sqrt(1-y*y),s=.90+r()*.16;D.push([Math.cos(a)*q*s,y*s,Math.sin(a)*q*s])}
  else if(kind==='ring')for(let i=0;i<n*.5;i++){const a=i/(n*.5)*TAU,s=.98+r()*.04;D.push([Math.cos(a)*s,(r()-.5)*.03,Math.sin(a)*s])}
  else if(kind==='palm')for(let i=0;i<15;i++){const y=1-(i+.5)/15*1.7,a=i*2.39996,q=Math.sqrt(Math.max(0,1-y*y));for(let j=0;j<n*.07;j++)D.push([Math.cos(a)*q+(r()-.5)*.07,y+(r()-.5)*.07,Math.sin(a)*q+(r()-.5)*.07])}
  else{const s=kind.slice(5),c=document.createElement('canvas'),w=c.width=360,h=c.height=130,g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';const zh=/[^\d]/.test(s);g.font=(zh?'700 86px ':'800 128px Outfit,')+'"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';g.fillText(s,w/2,h/2+4);const d=g.getImageData(0,0,w,h).data,st=(zh?[4.2,3.2,2.8]:[6.4,4.8,4.0])[lv];for(let y=0;y<h;y+=st)for(let x=(y/st%2)*st/2;x<w;x+=st)if(d[(Math.floor(y)*w+Math.floor(x))*4+3]>130)D.push([(x-w/2)/(w/2)+(r()-.5)*.006,(h/2-y)/(w/2)+(r()-.5)*.006,(r()-.5)*.02])}
  for(const d of D){const s=r(),q=r();for(let k=0;k<K;k++){P.push(...d);A.push(k/K,s,q,r())}}
  // last point: the white flash at the heart of the burst
  P.push(0,0,0);A.push(-1,0,0,0);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('a',new THREE.Float32BufferAttribute(A,4));return g}
const FWV=`attribute vec4 a;uniform float t,R,dr,gv,lf,tl,sz,tw,lt,px;uniform vec3 o,g0,c1,c2;uniform mat3 m;varying vec3 c;varying float e;
void main(){vec3 p=o;float b=0.,s=sz;e=2.2;c=c1;
 if(a.x<-.5){b=t>=0.?exp(-t*9.)*2.2:0.;s=R*.55;e=1.3;c=mix(c1,vec3(2.4),.45);}
 else if(t<0.){
  // on the way up: a short tail of sparks behind the shell
  float w=t+lt-a.z*1.05,u=w/lt;if(a.y<.55&&w>0.){float h=1.-(1.-u)*(1.-u);p=mix(g0,o,h);p+=(vec3(a.w,fract(a.w*7.3),fract(a.w*13.7))-.5)*a.z*4.;p.y-=a.z*a.z*3.;b=.30*(1.-a.z)*(1.-a.z)*step(.35,fract(a.w*31.+t*9.));s=1.3;c=vec3(3.,1.5,.5);}}
 else{float q=t-pow(a.x,1.35)*tl;if(q>0.){float k=(1.-exp(-dr*q))/dr,l=lf*(.74+.26*a.y),x=t/l;
   p=o+m*position*R*dr*k;p.y-=gv*(q-k)/dr;
   b=(1.-smoothstep(.50,1.,x))*pow(1.-a.x,1.7)*(a.x==0.?1.35:.50);
   float n=step(.45,fract(sin(floor(t*17.)+a.y*91.7+a.z*47.3)*437.58));b*=mix(1.,n*1.7,tw*smoothstep(.30,.55,x));
   c=mix(c1,c2,smoothstep(.18,.55,x));c=mix(c,vec3(2.8),exp(-t*7.)*.6);s*=1.-.30*a.x;}}
 vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float d=s*px/max(-v.z,1.),mn=1.6;b*=min(1.,d*d/(mn*mn));gl_PointSize=clamp(d,mn,420.);c*=b;if(b<.004||v.z>-1.)gl_Position=vec4(2.,2.,2.,1.);}`;
const FWF='precision highp float;varying vec3 c;varying float e;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(c*pow(1.-r,e),0.);}';

function fwBuild(scene,lv){FW.lv=lv;FW.G={};FW.ev=fwPlan();if(!FW.pool.length)for(let i=0;i<20;i++){const u={};for(const k of['t','R','dr','gv','lf','tl','sz','tw','lt','px'])u[k]={value:0};for(const k of['o','g0','c1','c2'])u[k]={value:new V3()};u.m={value:new THREE.Matrix3()};
    // adds light and leaves the picture's alpha alone, which the film pass reads as "how wet"
    const m=new THREE.Points(new THREE.BufferGeometry(),new THREE.ShaderMaterial({uniforms:u,vertexShader:FWV,fragmentShader:FWF,transparent:true,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,blendSrcAlpha:THREE.ZeroFactor,blendDstAlpha:THREE.OneFactor}));m.frustumCulled=false;m.visible=false;m.renderOrder=2;scene.add(m);FW.pool.push({m,u})}}
const fwShape=k=>{const n=k==='text'?'text:'+(LANG==='zh'?'新年快乐':'2027'):FWK[k].g;return FW.G[n]||(FW.G[n]=fwGeo(n,FW.lv))};

// ---- sound: a low thump, a long tail, and crackling, each arriving as late as the distance asks
const fwSound={c:null,open(c){if(this.c===c)return;this.c=c;const sr=c.sampleRate,r=rng(9),mk=(s,f)=>{const b=c.createBuffer(1,Math.floor(sr*s),sr),d=b.getChannelData(0);f(d,d.length);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]*=.95/m;return b};
    this.boom=mk(2.4,(d,n)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/sr,w=r()*2-1;a+=(w-a)*.055;b+=(a-b)*.10;d[i]=Math.sin(TAU*(58*t-9*t*t))*Math.exp(-t*7)*.9+a*Math.exp(-t*9)*2.4+b*Math.exp(-t*1.9)*2.2+w*Math.exp(-t*120)*.35}});
    this.crk=mk(1.8,(d,n)=>{for(let k=0;k<150;k++){const s=Math.floor(Math.pow(r(),.8)*n*.92),g=.25+r()*.75;for(let i=0;i<sr*.007&&s+i<n;i++)d[s+i]+=(r()*2-1)*g*Math.exp(-i/sr*650)}});
    this.rise=mk(1.5,(d,n)=>{let a=0,p=0;for(let i=0;i<n;i++){const t=i/n;a+=((r()*2-1)-a)*.22;p+=TAU*lerp(1500,820,t)*(1+.012*Math.sin(i/sr*TAU*23))/sr;d[i]=(a*.55+Math.sin(p)*.16)*Math.sin(Math.PI*Math.min(1,t*1.02))**.7}});
    const k=c.createDynamicsCompressor();k.threshold.value=-14;k.ratio.value=6;this.out=c.createGain();this.out.gain.value=.62;this.out.connect(k).connect(c.destination)},
  play(b,at,vol,rate,pan,lp){const c=this.c,s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=b;s.playbackRate.value=rate;f.type='lowpass';f.frequency.value=lp;g.gain.value=vol;let o=s.connect(f).connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=clamp(pan,-.8,.8);o=o.connect(p)}o.connect(this.out);s.start(c.currentTime+Math.max(0,at))}};

const fwCalm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// o: seconds of this frame, player, camera heading, sound (audio context or null), drawing-buffer height, ground height at a point
function fwTick(o){const s=FW.sec(),{P,yaw,cam,riding}=o,F=FW.flash;F.r=F.g=F.b=0;const live=s>-20&&s<FW.tail+8,want=riding&&live&&s>-7&&s<FW.main+1&&!FW.quit;
  FW.look=clamp(FW.look+(want?1:-1)*Math.max(0,o.dt)/1.8,0,1);fwText(s,riding,o.say);if(!live){if(FW.pre&&s>FW.main+8){FW.pre=0;FW.reset()}return}
  if(FW.pre&&s>FW.main+8){FW.pre=0;FW.reset();return}
  const LT=1.55;if(o.au)fwSound.open(o.au);if(s>-16&&!FW.G['text:'+LANG]){FW.G['text:'+LANG]=1;for(const k in FWK)fwShape(k);
    // one unseen shell now, so the graphics chip has the program ready before midnight
    const p=FW.pool[0];if(!p.m.visible){p.m.geometry=fwShape('peony');p.k=FWK.peony;p.b=true;p.e={t:s+2.5,R:0,d:350,s:0,k:'peony'};p.u.lt.value=LT;p.m.visible=true}}
  const max=[8,14,20][FW.lv],E=FW.ev;
  while(FW.i<E.length&&E[FW.i].t-LT<=s){const e=E[FW.i++],k=FWK[e.k];if(s-e.t>k.life*.6)continue;let p=null,n=0;for(const q of FW.pool)if(q.m.visible)n++;else p=p||q;if(!p||n>=max&&e.k!=='text'&&e.t>.5&&e.t<174||e.t>FW.main&&!o.dark)continue;
    const a=yaw-e.a*Math.PI/180,h=e.h*Math.PI/180,x=P.x-Math.sin(a)*e.d,z=P.z-Math.cos(a)*e.d,y=P.y+Math.tan(h)*e.d,u=p.u;p.e=e;p.k=k;p.b=false;p.yaw=yaw;p.pan=Math.sin(e.a*Math.PI/180);p.m.geometry=fwShape(e.k);
    u.o.value.set(x,y,z);u.g0.value.set(x+(e.s-.5)*26,o.ground(x,z),z+(e.s*7%1-.5)*26);u.R.value=e.R;for(const q of['dr','gv','tl','sz'])u[q].value=k[q];u.lf.value=k.life;u.tw.value=k.tw||0;u.lt.value=LT;u.c1.value.fromArray(FWC[e.c]);u.c2.value.fromArray(FWC[e.e]);
    const M=new THREE.Matrix4();e.k==='text'?M.makeRotationY(yaw):M.makeRotationFromEuler(new THREE.Euler(e.k==='ring'?.5+e.s*1.6:e.k==='palm'?0:e.s*6,e.s*17,e.k==='ring'?e.s*9%1.2:0));u.m.value.setFromMatrix4(M);p.m.visible=true;
    if(o.au&&s<e.t-.5&&e.s>.55&&e.t<FW.main)fwSound.play(fwSound.rise,.4,.10,1/1.1+e.s*.25,p.pan,3200)}
  const px=o.h*.5/Math.tan(cam.fov*Math.PI/360);
  for(const p of FW.pool){if(!p.m.visible)continue;const t=s-p.e.t;if(t>p.k.life||t<-LT-1){p.m.visible=false;continue}p.u.t.value=t;p.u.px.value=px;
    if(t>=0){const c=t<p.k.life*.35?p.u.c1.value:p.u.c2.value,g=(p.k.life>4?Math.exp(-t*.9)*.6:Math.exp(-t*2.1))*p.e.R/58*Math.pow(350/p.e.d,2);F.r+=c.x*g;F.g+=c.y*g;F.b+=c.z*g;
      if(!p.b){p.b=true;if(o.au&&t<1){const d=p.e.d,v=clamp(330/d,.2,1)*(p.e.R>50?.85:.55),dl=d/340-t;fwSound.play(fwSound.boom,dl,v*(p.e.k==='text'?.8:1),.8+p.e.s*.45,p.pan,d>500?420:1500);if(p.k.tw>.3)fwSound.play(fwSound.crk,dl+p.k.life*.36,v*.42,.85+p.e.s*.3,p.pan,d>500?2200:7000)}}}}}
// flashes colour the ground and the haze; softened for people who asked for less motion
function fwLight(hemi,w){const F=FW.flash,k=fwCalm?.008:.020,s=1/(1+(F.r+F.g+F.b)*.055);if(F.r+F.g+F.b<.01)return;const r=F.r*k*s,g=F.g*k*s,b=F.b*k*s;hemi.color.r+=r;hemi.color.g+=g;hemi.color.b+=b;hemi.groundColor.r+=r*.3;hemi.groundColor.g+=g*.3;hemi.groundColor.b+=b*.3;w.aL.value.r+=r*.7;w.aL.value.g+=g*.7;w.aL.value.b+=b*.7}

// countdown and greeting
function fwText(s,riding,say){const el=document.getElementById('ny');let k='';if(riding&&!document.hidden){if(s>=-10&&s<0)k=String(Math.ceil(-s));else if(s>=0&&s<FW.tail&&(FW.hi===undefined||s-FW.hi<4.2||s<4.2)){if(FW.hi===undefined||s<FW.hi)FW.hi=s;if(s-FW.hi<4.2)k='hi'}else if(s<0)FW.hi=undefined;
    if(s<0&&!FW.pre)for(const m of[1,2,5,10,15,30])if(s>=-m*60&&s<-m*60+58&&!FW.said[m]){FW.said[m]=1;if(s<-14)say(m===1||s>-60?tr('New Year fireworks in less than a minute. Look up!'):tr('New Year fireworks in {0} minutes',Math.ceil(-s/60)),7);break}}
  if(k===FW.big)return;FW.big=k;if(k)document.getElementById('msg').classList.remove('on');el.hidden=!k;if(!k)return;el.className=k==='hi'?'hi':'n';el.textContent=k==='hi'?tr('Happy New Year 2027'):k;el.style.animation='none';el.offsetWidth;el.style.animation=''}
