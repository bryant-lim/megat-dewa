// Turns world.json into the landscape. Units are metres, x east, z south, origin at the Megat Dewa pin.
const CH=250,QUAL={low:{pr:1,R:380,tuft:1400,thin:.55,sh:0,far:2300,cars:9,folk:7},med:{pr:1.5,R:700,tuft:5000,sh:1024,far:3400,cars:18,folk:14},high:{pr:2,R:1100,tuft:11000,sh:2048,far:5200,cars:28,folk:22}};
const RY=[.42,.4,.36,.34,.3,.24],RW=[4.3,3.6,2.6,2.1,1.6,.9];
class Grid{constructor(s){this.s=s;this.m=new Map()}k(i,j){return i*4096+j}
  add(x,z,v){const k=this.k(Math.floor(x/this.s)+1000,Math.floor(z/this.s)+1000);let a=this.m.get(k);if(!a)this.m.set(k,a=[]);if(a[a.length-1]!==v)a.push(v)}
  line(ax,az,bx,bz,v){const n=Math.ceil(Math.hypot(bx-ax,bz-az)/(this.s*.45))||1;for(let i=0;i<=n;i++)this.add(lerp(ax,bx,i/n),lerp(az,bz,i/n),v)}
  near(x,z,f,r=1){const i=Math.floor(x/this.s)+1000,j=Math.floor(z/this.s)+1000;for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const l=this.m.get(this.k(i+a,j+b));if(l)for(const v of l)f(v)}}}
const segD=(x,z,s)=>{const t=clamp(((x-s.ax)*s.dx+(z-s.az)*s.dz)/s.l2,0,1),px=s.ax+s.dx*t,pz=s.az+s.dz*t;return{d:Math.hypot(x-px,z-pz),t,x:px,z:pz,s}};
const mkSeg=(ax,az,bx,bz,o)=>Object.assign({ax,az,dx:bx-ax,dz:bz-az,l2:Math.max(1e-6,(bx-ax)**2+(bz-az)**2),len:Math.hypot(bx-ax,bz-az)},o);

function makeWorld(D,scene,U){
  const W={};const[G,gx,gz,gw,gh]=D.grid,Hh=D.h.map(v=>v/10);
  W.B=D.b.map(v=>v/10);
  const inside=W.inside=(x,z)=>Math.min(Math.hypot(x,z),Math.hypot(x-W.B[0],z-W.B[1]));
  const H=W.H=(x,z)=>{if(MOK.g&&MOK.in(x,z))return MOK.h(x,z);const u=clamp((x-gx)/G,0,gw-1.001),v=clamp((z-gz)/G,0,gh-1.001),i=u|0,j=v|0,a=u-i,b=v-j,k=j*gw+i,h00=Hh[k],h10=Hh[k+1],h01=Hh[k+gw],h11=Hh[k+gw+1];
    return a+b<=1?h00+(h10-h00)*a+(h01-h00)*b:h11+(h01-h11)*(1-a)+(h10-h11)*(1-b)};
  // ---- roads and the graph they form
  const N=new Float32Array(D.nodes.length);D.nodes.forEach((v,i)=>N[i]=v/10);W.N=N;
  const segs=W.segs=[],RG=new Grid(50),adj=W.adj=new Map();
  const link=(a,b,s)=>{let l=adj.get(a);if(!l)adj.set(a,l=[]);l.push({n:b,s})};
  D.roads.forEach((r,ri)=>{for(let i=3;i<r.length-1;i++){const a=r[i],b=r[i+1];if(a===b)continue;const s=mkSeg(N[2*a],N[2*a+1],N[2*b],N[2*b+1],{a,b,c:r[0],hw:RW[r[0]],y:RY[r[0]],nm:r[1],br:r[2]});segs.push(s);RG.line(s.ax,s.az,s.ax+s.dx,s.az+s.dz,s);link(a,b,s);link(b,a,s)}});
  // paired one-way carriageways: node order is the direction of travel
  for(const s of segs)if(s.c===0){const x=s.ax+s.dx/2,z=s.az+s.dz/2;RG.near(x,z,o=>{if(o.c||s.ow||(o.dx*s.dx+o.dz*s.dz)/o.len/s.len>-.8)return;const q=segD(x,z,o);if(q.d<22)s.ow=true})}
  W.road=(x,z,wide)=>{let b=null;RG.near(x,z,s=>{const q=segD(x,z,s);q.e=q.d-s.hw;if(!b||q.e<b.e||(q.e<0&&b.e<0&&s.y>b.s.y))b=q},wide||1);return b};
  W.anyRoad=(x,z)=>{let b=null;for(const s of segs){if(s.c>4)continue;const q=segD(x,z,s);if(!b||q.d<b.d)b=q}return b};
  // ---- water
  const CG=new Grid(50);D.water.forEach(w=>{const hw=w[0]/10;for(let i=1;i<w.length-3;i+=2){const s=mkSeg(w[i]/10,w[i+1]/10,w[i+2]/10,w[i+3]/10,{hw});CG.line(s.ax,s.az,s.ax+s.dx,s.az+s.dz,s)}});
  W.canal=(x,z)=>{let b=null;CG.near(x,z,s=>{const q=segD(x,z,s);q.e=q.d-s.hw;if(!b||q.e<b.e)b=q});return b};
  // paddy plots line up with the main direction of the canals
  const hist=new Float32Array(90);CG.m.forEach(l=>l.forEach(s=>{if(s.hw>2)hist[(Math.round(Math.atan2(s.dz,s.dx)*180/Math.PI)+360)%90]+=s.len}));let bi=0,bv=0;for(let i=0;i<90;i++){let v=0;for(let k=-3;k<=3;k++)v+=hist[(i+k+90)%90];if(v>bv){bv=v;bi=i}}const pang=bi*Math.PI/180;
  // ---- land mask: red village, green woodland, blue water
  const MS=2048,ex=(gw-1)*G,ez=(gh-1)*G,mc=document.createElement('canvas');mc.width=mc.height=MS;const g=mc.getContext('2d',{willReadFrequently:true}),X=x=>(x-gx)/ex*MS,Z=z=>(z-gz)/ez*MS;
  g.fillStyle='#000';g.fillRect(0,0,MS,MS);g.globalCompositeOperation='lighter';
  const poly=(L,c)=>{g.fillStyle=c;for(const p of L){g.beginPath();for(const r of p){for(let i=0;i<r.length;i+=2)g[i?'lineTo':'moveTo'](X(r[i]/10),Z(r[i+1]/10));g.closePath()}g.fill('evenodd')}};
  poly(D.wood,'#00c800');poly(D.waterPoly,'#0000ff');
  const sp=document.createElement('canvas');sp.width=sp.height=32;const sg=sp.getContext('2d'),gr=sg.createRadialGradient(16,16,3,16,16,16);gr.addColorStop(0,'rgba(255,0,0,.95)');gr.addColorStop(.5,'rgba(255,0,0,.7)');gr.addColorStop(1,'rgba(255,0,0,0)');sg.fillStyle=gr;sg.fillRect(0,0,32,32);
  const BL=W.buildings=D.buildings.map((b,i)=>({i,x:b[0]/10,z:b[1]/10,w:b[2]/10,d:b[3]/10,a:b[4]/100,k:b[5],f:b[6],c:Math.cos(b[4]/100),s:Math.sin(b[4]/100)}));
  W.RG=RG;MOK.prep(W,Hh,G,gx,gz,gw);for(const b of BL){if(b.i>=93000)continue;const r=24+Math.max(b.w,b.d)*.6;g.drawImage(sp,X(b.x-r),Z(b.z-r),r*2/ex*MS,r*2/ez*MS)}
  const md=g.getImageData(0,0,MS,MS).data,mask=W.mask=(x,z,c)=>{const i=X(x)|0,j=Z(z)|0;return i<0||j<0||i>=MS||j>=MS?0:md[(j*MS+i)*4+c]/255};
  const mt=new THREE.CanvasTexture(mc);mt.flipY=false;mt.generateMipmaps=false;mt.minFilter=THREE.LinearFilter;
  // ---- landmark footprints: temple halls and Pei Min school
  const nb=(x,z,f)=>{let b=null,d=1e9;for(const q of BL)if(!f||f(q)){const e=Math.hypot(q.x-x,q.z-z);if(e<d){d=e;b=q}}return b};
  for(const b of BL)if(b.k===4&&Math.hypot(b.x-1861,b.z+2337)<150)b.k=0;
  W.wat=nb(1897.8,-2352.2);W.mon=nb(1910.6,-2320.6);W.wat.k=W.mon.k=9;wshopPrep(W);mjPrep(W);
  W.yards=[[[1853,-2336],[1893,-2384],[1905,-2394],[1956,-2341],[1931,-2314],[1905,-2291]]];
  {const poly=[[1669,-2421],[1624,-2460],[1567,-2415],[1541,-2445],[1446,-2395],[1544,-2296],[1639,-2368],[1624,-2387]],inP=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};W.inP=inP;W.paved=(x,z)=>x>1440&&x<1960&&z>-2460&&z<-2290&&W.yards.some(P=>inP(P,x,z));}
  smkPrep(W);
  W.keep=(x,z)=>{for(const k of[W.shelter,W.mill])if(k&&Math.hypot(x-k[0],z-k[1])<(k===W.mill?25:3.4))return true;return!!(W.smkCourt&&Math.hypot(x-W.smkCourt[0],z-W.smkCourt[1])<19)||W.wshopKeep(x,z)};
  pmPrep(W);wbPrep(W);khPrep(W);cnyPrep(W);W.RG=RG;brPrep(W,D);millPrep(W);placesPrep(W);
  // ---- buildings index
  const BG=new Grid(50),BC=new Map(),ck=(x,z)=>Math.floor(x/CH)+','+Math.floor(z/CH),push=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
  for(const b of BL){BG.add(b.x,b.z,b);push(BC,ck(b.x,b.z),b)}
  W.bld=(x,z,pad)=>{let h=null;BG.near(x,z,b=>{const u=(x-b.x)*b.c+(z-b.z)*b.s,v=-(x-b.x)*b.s+(z-b.z)*b.c,p=b.w/2+pad-Math.abs(u),q=b.d/2+pad-Math.abs(v);if(p>0&&q>0)h={b,u,v,p,q}});return h};
  // ---- terrain
  U.mask={value:mt};U.season={value:1};U.sky={value:new THREE.Color()};U.wet={value:0};U.time={value:0};
  const gm=W.groundM=new THREE.MeshPhongMaterial({color:0xffffff,specular:0x000000});
  gm.onBeforeCompile=s=>{Object.assign(s.uniforms,{mask:U.mask,season:U.season,skyC:U.sky,wet:U.wet});
    s.vertexShader='varying vec3 wP;varying vec3 wN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;wN=normal;');
    Object.assign(s.uniforms,TXU);s.uniforms.skyC=U.sky;s.fragmentShader=`varying vec3 wP;varying vec3 wN;uniform sampler2D mask;uniform float season;uniform float wet;
${GL_NOISE}
`+s.fragmentShader.replace('#include <color_fragment>',`float gnear=0.,gpad=0.;{
vec2 w=wP.xz;vec3 m=texture2D(mask,(w-vec2(${gx}.,${gz}.))/vec2(${ex}.,${ez}.)).rgb;
float dist=length(vViewPosition),nr=1.-smoothstep(30.,170.,dist),n1=rn(w*.05),ink=smoothstep(.12,.34,max(m.r,m.g*.8)),hl=smoothstep(1.5,9.,wP.y),n2=.5,nq=0.;
const float ca=${Math.cos(pang).toFixed(5)},sa=${Math.sin(pang).toFixed(5)};
vec2 r=vec2(w.x*ca+w.y*sa,-w.x*sa+w.y*ca);vec2 sz=vec2(118.,37.);vec2 id=floor(r/sz),fr=abs(fract(r/sz)-.5)*sz;
vec2 e=sz*.5-fr;float ed=min(e.x,e.y),px=dist*.0022+.05;float bund=1.-smoothstep(.45,.45+px*2.5,ed);bund*=mix(1.,.5,smoothstep(150.,900.,dist));
float v=rh(id+7.);vec3 mu=texture2D(md,w*.31).rgb;float leaf=dot(texture2D(gt,r*vec2(.23,.61)).rgb,vec3(.33))/.29,mac=dot(texture2D(gt,r*vec2(.012,.045)).rgb,vec3(.33))/.29;
vec3 gnA=mix(vec3(.185,.290,.085),vec3(.290,.375,.135),v),gdA=mix(vec3(.72,.56,.22),vec3(.60,.50,.21),v);
vec3 pd=mu;float ss=1.;if(ink<1.){n2=rn(w*.7);nq=smoothstep(.56,.70,rn(w*.045+id*3.))*step(.3,v);
vec2 fc=(id+.5)*sz,fw=vec2(fc.x*ca-fc.y*sa,fc.x*sa+fc.y*ca);float wetF=step(rh(id+31.)+smoothstep(420.,760.,length(fw-vec2(1180.,1560.)))*1.2,.72),sw=mix(season,0.,wetF);ss=sw;float rows=.5+.5*sin(r.y*21.),dr=.5+.5*sin(r.y*2.1+n1*2.);vec3 fl=mix(mu*.62,vec3(.30,.42,.15),(.10+.34*rows*nr)*step(.45,v)+.55*nq);
pd=ss<.5?fl:(ss<1.5?gnA:gdA);pd*=.84+.32*n1;if(ss>.5){pd*=mix(1.,.45+.55*leaf,.35+.5*nr)*mix(1.,.6+.4*mac,.7)*(.97+.04*dr)*(.84+.32*rn(r*vec2(.05,.16)+id));pd=mix(pd,mu*.55,nr*.42*(1.-rows)*(1.-smoothstep(10.,45.,dist)));pd*=mix(vec3(1.),vec3(1.34,1.24,1.02),smoothstep(22.,42.,dist));}
pd=mix(pd,mix(vec3(.24,.28,.13),mu*1.15,.45)*(.85+.3*n2),bund*.8);}
vec3 gs=turf(w)*vec3(.98,.88,.92);
vec3 c=mix(pd,gs,ink);gnear=nr;gpad=ink;
if(hl>0.){vec3 wd=mix(vec3(.10,.19,.07),vec3(.19,.29,.10),rn(w*.09))*(.7+.5*rn(w*.35));c=mix(c,wd,hl);vec3 nn=normalize(wN);c=mix(c,vec3(.52,.50,.45)*(.6+.6*rn(w*.12+wP.y*.2))*(.7+.5*rn(vec2(w.x+w.y,wP.y*1.7)*.4)),smoothstep(.80,.66,nn.y)*hl);}
diffuseColor.rgb=c*mix(1.,.80,wet);diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(2.2));diffuseColor.a=1.-(1.-ink)*(1.-hl)*(1.-bund)*(ss<.5?.90-.55*nq:.0);}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec3 q=mix(texture2D(gn,wP.xz*.5).rgb,texture2D(gn,wP.zx*.13).rgb,.4)*2.-1.;normal=normalize(normal+(viewMatrix*vec4(q.x,0.,-q.y,0.)).xyz*(.25+.75*gpad)*gnear*1.1);}`)};
  const TT=46;for(let J=0;J<gh-1;J+=TT)for(let I=0;I<gw-1;I+=TT){const nx=Math.min(TT,gw-1-I),nz=Math.min(TT,gh-1-J),p=[],n=[],ix=[];
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const a=I+i,b=J+j,h=(q,w)=>Hh[clamp(w,0,gh-1)*gw+clamp(q,0,gw-1)],dx=h(a-1,b)-h(a+1,b),dz=h(a,b-1)-h(a,b+1),l=Math.hypot(dx,2*G,dz);p.push(gx+a*G,h(a,b),gz+b*G);n.push(dx/l,2*G/l,dz/l)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i,q=k+nx+1;ix.push(k,q,k+1,k+1,q,q+1)}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));o.setIndex(ix);const t=new THREE.Mesh(o,gm);t.renderOrder=3;/* after everything that stands on it, so hidden ground costs nothing */t.receiveShadow=true;scene.add(t)}
  // a skirt of plain beyond the mapped land
  const far=new THREE.Mesh(new THREE.PlaneGeometry(60000,60000,60,60),new THREE.MeshPhongMaterial({color:0x46682a,specular:0}));far.rotation.x=-Math.PI/2;far.position.y=-1.5;far.renderOrder=4;scene.add(far);
  // ---- ribbons for roads, verges, canals and rail
  const tiles=new Map(),TS=1000;
  const buf=(kind,x,z)=>{const k=kind+'|'+Math.floor(x/TS)+','+Math.floor(z/TS);let b=tiles.get(k);if(!b)tiles.set(k,b={kind,p:[],u:[],ix:[]});return b};
  // prof: [offset, height, u] across the line; pts: flat xz
  function ribbon(kind,P,prof,vs){const n=P.length/2;let run=0,prev=null;
    for(let i=0;i<n;i++){const x=P[2*i],z=P[2*i+1],a=Math.max(0,i-1),b=Math.min(n-1,i+1);let d1=[x-P[2*a],z-P[2*a+1]],d2=[P[2*b]-x,P[2*b+1]-z];const l1=Math.hypot(...d1),l2=Math.hypot(...d2);if(l1)d1=d1.map(v=>v/l1);if(l2)d2=d2.map(v=>v/l2);
      let tx=d1[0]+d2[0],tz=d1[1]+d2[1],l=Math.hypot(tx,tz);if(l<.2){tx=d2[0]||d1[0];tz=d2[1]||d1[1];l=Math.hypot(tx,tz)||1}tx/=l;tz/=l;const ref=l2?d2:d1,co=clamp(tx*ref[0]+tz*ref[1],.6,1),nx=-tz/co,nz=tx/co;run+=l1;
      let hh=H(x,z);if(hh>.05)hh=Math.max(hh,H(x+nx*3,z+nz*3),H(x-nx*3,z-nz*3));
      const row=prof.map(q=>[x+nx*q[0],hh+q[1],z+nz*q[0],q[2],run/vs]);
      if(prev){const B=buf(kind,x,z),o=B.p.length/3;for(const q of[...prev,...row]){B.p.push(q[0],q[1],q[2]);B.u.push(q[3],q[4])}const m=prof.length;for(let k=0;k<m-1;k++)B.ix.push(o+k,o+k+1,o+m+k,o+k+1,o+m+k+1,o+m+k)}prev=row}}
  const dens=P=>{const o=[P[0],P[1]];for(let i=2;i<P.length;i+=2){const ax=P[i-2],az=P[i-1],l=Math.hypot(P[i]-ax,P[i+1]-az),k=H(ax,az)+H(P[i],P[i+1])+H((ax+P[i])/2,(az+P[i+1])/2)>.05?Math.ceil(l/10):1;for(let j=1;j<=k;j++)o.push(lerp(ax,P[i],j/k),lerp(az,P[i+1],j/k))}return o};
  const poles=new Map(),pw=[];
  D.roads.forEach((r,ri)=>{const c=r[0],hw=RW[c],y=RY[c],P=[];for(let i=3;i<r.length;i++)P.push(N[2*r[i]],N[2*r[i]+1]);const Q=dens(P);
    const tw=c===0&&(()=>{let a=0;for(let i=2;i<P.length;i+=2){const q=W.road((P[i]+P[i-2])/2,(P[i+1]+P[i-1])/2);if(q&&q.s.ow)a++}return a*2>P.length/2-1})();
    const br=c===1&&r[2]&&Math.hypot(P[0]-1283,P[1]-1140)<30||c===5&&MOK.in(P[0],P[1]);if(!br)ribbon(tw?'trunk':c<=1?'major':c<=3?'minor':'dirt',Q,[[-hw,y,0],[hw,y,1]],c<=1?9:6);
    if(!r[2]&&c<5)ribbon('verge',Q,[[-hw-2.4,-.1,0],[-hw-1.1,y-.1,.5],[hw+1.1,y-.1,.5+(hw+1.1)*.8],[hw+2.4,-.1,1+(hw+1.1)*.8]],2.5);
    if(r[2]&&!br)for(const s of[-1,1])ribbon('para',Q,s<0?[[-hw-.3,y-.3,0],[-hw-.3,y+.75,.3],[-hw-.05,y+.75,.5],[-hw-.05,y-.1,1]]:[[hw+.05,y-.1,0],[hw+.05,y+.75,.5],[hw+.3,y+.75,.7],[hw+.3,y-.3,1]],4);
    // kerb along the median, open where another road crosses
    if(tw){let run=[];const end=()=>{if(run.length>5)ribbon('kerb',run,[[hw-.02,y-.05,0],[hw-.02,y+.12,.4],[hw+.13,y+.12,.7],[hw+.15,y-.1,1]],3);run=[]};for(let i=2;i<P.length;i+=2){const l=Math.hypot(P[i]-P[i-2],P[i+1]-P[i-1]),k=Math.max(1,Math.ceil(l/5));for(let j=i===2?0:1;j<=k;j++){const x=lerp(P[i-2],P[i],j/k),z=lerp(P[i-1],P[i+1],j/k);let ok=true;RG.near(x,z,o=>{if(ok&&o.c>0&&segD(x,z,o).d<o.hw+4)ok=false});ok?run.push(x,z):end()}}end()}
    if(tw||c>=1&&c<=3){const lf=tw?-1:1,of=tw?hw+4.2:hw+1.7;let acc=r[2]?1e9:20,last=null;for(let i=2;i<P.length;i+=2){const ax=P[i-2],az=P[i-1],dx=P[i]-ax,dz=P[i+1]-az,l=Math.hypot(dx,dz);if(!l)continue;while(acc<l){const x=ax+dx*acc/l-dz/l*of*lf,z=az+dz*acc/l+dx/l*of*lf,q=W.road(x,z);acc+=46;if(q&&q.e<1.2||W.bld(x,z,.4)||PM.inside(x,z)||PG.clear.some(c=>Math.hypot(x-c[0],z-c[1])<c[2])){last=null;continue}const o={x,z,a:Math.atan2(dx,dz)+(tw?Math.PI:0),y:H(x,z)};push(poles,ck(x,z),o);SL.poles.push(o);{const u=BR.at(x,z),v=last&&BR.at(last.x,last.z);if(u&&v&&u.o*v.o<0&&BR.h(u.m)>0)last=null}if(last&&Math.hypot(last.x-x,last.z-z)<70)o.p=last;last=o}acc-=l}}});
  D.water.forEach(w=>{const hw=w[0]/10,P=[];for(let i=1;i<w.length;i++)P.push(w[i]/10);ribbon('water',P,[[-hw-.4,.07,0],[hw+.4,.07,1]],10);for(const s of[-1,1]){const q=[[hw,.0,0],[hw+.7,.27,.3],[hw+2,.27,.7],[hw+3.4,-.1,1]].map(v=>[v[0]*s,v[1],v[2]]);ribbon('verge',P,s<0?q.reverse():q,6)}});
  D.waterPoly.forEach(p=>{const s=new THREE.Shape(),v=r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push(new THREE.Vector2(r[i]/10,-r[i+1]/10));return o};const sh=new THREE.Shape(v(p[0]));sh.holes=p.slice(1).map(r=>new THREE.Path(v(r)));const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),mats.water);m.rotation.x=-Math.PI/2;m.position.y=.06;m.receiveShadow=true;W.later=W.later||[];W.later.push(m)});
  D.rail.forEach(r=>{const P=r.map(v=>v/10);ribbon('verge',P,[[-7.4,-.1,0],[-6.4,.10,.3],[-4.4,.12,.8],[4.4,.12,1.6],[6.4,.10,2],[7.4,-.1,2.4]],3);/* each line of the map is one of the two tracks; the service path runs down the outside of the pair */ribbon('laterite',P,[[-6.1,.10,0],[-2.25,.17,1]],3);ribbon('ballast',P,[[-2.3,.04,0],[-1.45,.28,.2],[1.45,.28,.8],[2.3,.04,1]],2.4);for(const s of[-.5,.5])ribbon('steel',P,[[s-.04,.40,0],[s+.04,.40,1]],4)});
  tiles.forEach(b=>{const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));o.setIndex(b.ix);o.computeVertexNormals();const m=new THREE.Mesh(o,mats[b.kind]);m.receiveShadow=b.kind!=='steel';scene.add(m)});
  (W.later||[]).forEach(m=>scene.add(m));
  // overhead masts along the railway, and the high-voltage line
  if(D.rail[0]){const P=D.rail[0],m=new Mesh3(),cc=RGB(0x9c9a92),st=RGB(0x8f979b);m.box(0,3.6,0,.26,7.2,.26,cc);m.box(1.75,6.35,0,3.5,.07,.07,st);m.box(1.6,5.75,0,3.2,.05,.05,st);m.box(3.3,6.05,0,.05,.66,.05,st);m.box(.7,6.0,0,.05,.6,.05,st);const L=[],w=[];let acc=0,last=null;for(let i=2;i<P.length;i+=2){const ax=P[i-2]/10,az=P[i-1]/10,dx=P[i]/10-ax,dz=P[i+1]/10-az,l=Math.hypot(dx,dz);while(acc<l){const x=ax+dx*acc/l,z=az+dz*acc/l,b=BR.at(x,z);acc+=50;const row=[];for(const s of[-1,1]){const of=s>0?3.3:-7.8,px=x+dz/l*of,pz=z-dx/l*of;if(!(b&&b.d<9))L.push(M4(px,0,pz,0,Math.atan2(-dx,-dz)+(s>0?0:Math.PI),0));const tr=s>0?0:-4.5;row.push([x+dz/l*tr,H(x,z)+5.72,z-dx/l*tr])}if(last)for(const k of[0,1])for(let q=0;q<6;q++){const f=(t,h)=>[lerp(last[k][0],row[k][0],t),lerp(last[k][1],row[k][1],t)+h,lerp(last[k][2],row[k][2],t)],sg=t=>.95-2.6*t*(1-t);w.push(...f(q/6,0),...f((q+1)/6,0),...f(q/6,sg(q/6)),...f((q+1)/6,sg((q+1)/6)))}last=row}acc-=l}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(w,3));scene.add(new THREE.LineSegments(g,wireMat(W,0x4a4f52)));const I=new THREE.InstancedMesh(m.geo(),VC,L.length);L.forEach((v,i)=>I.setMatrixAt(i,v));I.frustumCulled=false;scene.add(I)}
  {const p=[],ln=(a,b)=>p.push(...a,...b),T=[];for(let i=0;i<D.towers.length;i+=2)T.push([D.towers[i]/10,D.towers[i+1]/10]);
    for(const[x,z]of T){const y0=H(x,z),lv=[[0,3.2],[8,2.2],[15,1.3],[21,.8],[30,.5]],q=(i,k)=>[x+lv[i][1]*[1,1,-1,-1][k%4],y0+lv[i][0],z+lv[i][1]*[1,-1,-1,1][k%4]];for(let i=0;i<4;i++)for(let k=0;k<4;k++){ln(q(i,k),q(i+1,k));ln(q(i,k),q(i+1,k+1));ln(q(i+1,k),q(i+1,k+1))}for(const h of[20,24,28])ln([x-4,y0+h,z],[x+4,y0+h,z])}
    for(const l of D.power)for(let i=2;i<l.length;i+=2){const a=[l[i-2]/10,l[i-1]/10],b=[l[i]/10,l[i+1]/10];for(const h of[20,24,28])for(const s of[-3.8,3.8])for(let k=0;k<6;k++){const f=t=>[lerp(a[0],b[0],t)+s,lerp(H(...a),H(...b),t)+h-6*4*t*(1-t)*.6,lerp(a[1],b[1],t)];ln(f(k/6),f((k+1)/6))}}
    const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(p,3));scene.add(new THREE.LineSegments(o,wireMat(W,0x6e787c)))}
  // ---- distant tree canopy, shrinks away close to the rider where real trees stand
  const bg=standGeo(),bm=new THREE.MeshLambertMaterial({vertexColors:true,map:leafTex,alphaTest:.4,side:THREE.DoubleSide});U.near={value:600};U.eye={value:new V3()};
  bm.onBeforeCompile=s=>{s.fragmentShader=noHoles(s.fragmentShader);s.uniforms.near=U.near;s.uniforms.eye=U.eye;s.vertexShader='uniform float near;uniform vec3 eye;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;{vec2 o=vec2(instanceMatrix[3][0],instanceMatrix[3][2]);transformed*=smoothstep(near-90.,near,distance(o,eye.xz));}').replace('#include <lights_lambert_vertex>','#include <lights_lambert_vertex>\nvLightBack=vLightFront;vIndirectBack=vIndirectFront;')};
  cutaway(bm);
  const blobs=W.blobs=[],BT=1500;for(let tz=gz;tz<gz+ez;tz+=BT)for(let tx=gx;tx<gx+ex;tx+=BT){const r=rng(tx*3+tz*7+99991),L=[],C=[];for(let z=tz;z<tz+BT;z+=27)for(let x=tx;x<tx+BT;x+=27){const px=x+r()*22,pz=z+r()*22,h=H(px,pz),m=Math.max(mask(px,pz,0),mask(px,pz,1)*.9),k=r();if(W.farkeep(px,pz)||MENARA.line(px,pz,true)||h<4&&(m<.35||k>.72)||h>=4&&mask(px,pz,1)<.3&&k>.55)continue;const s=(h>4?9:7)*(1+r()*.7);L.push(M4(px,h-1,pz,0,r()*3,0,s*2,s*(1.35+r()*.6),s*2));const v=.85+r()*.4;C.push([v*(.95+r()*.2),v,v*.9])}
    if(!L.length)continue;const I=new THREE.InstancedMesh(bg,bm,L.length),c=new THREE.Color();L.forEach((m,i)=>{I.setMatrixAt(i,m);I.setColorAt(i,c.setRGB(...C[i]))});I.frustumCulled=false;I.userData={x:tx+BT/2,z:tz+BT/2};blobs.push(I);scene.add(I)}
  // ---- detailed chunks
  const schools=D.signs.filter(s=>s[1]==='s').map(s=>[s[2]/10,s[3]/10]),geos={palm:palmGeo(),b1:broadGeo(4,1),b2:broadGeo(9,.8),ban:bananaGeo()};
  W.geos=geos;W.palmFar=palmGeo(true);W.farG={palm:W.palmFar,b1:broadGeo(4,1,true),b2:broadGeo(9,.8,true)};const poleG=(()=>{const m=new Mesh3();m.add(new THREE.CylinderGeometry(.09,.14,8,6),M4(0,4,0),RGB(0xa7a49a));m.add(new THREE.CylinderGeometry(.139,.146,.85,8),M4(0,1.75,0),[1.05,1.05,1.02]);m.add(new THREE.CylinderGeometry(.147,.152,.55,8),M4(0,.75,0),RGB(0x3c3a38));m.box(0,7.6,0,1.3,.1,.1,RGB(0x77736a));m.box(-1,7,0,1.8,.06,.06,RGB(0x8f8f8a));return m.geo()})(),lampG=new THREE.BoxGeometry(.5,.08,.2);lampG.translate(-1.9,6.95,0);
  W.lampM=new THREE.MeshBasicMaterial({color:0x99998f});const wireM=wireMat(W,0x2a2c2c);
  W.make=(cx,cz)=>{const grp=new THREE.Group(),x0=cx*CH,z0=cz*CH,key=cx+','+cz,r=rng(cx*73856+cz*19349+5e6);grp.userData={x:x0+CH/2,z:z0+CH/2,geo:[]};
    if(inside(grp.userData.x,grp.userData.z)>5500)return grp;
    const bs=BC.get(key);if(bs){const m=new Mesh3();for(const b of bs)building(m,b,H(b.x,b.z),k=>schools.some(s=>Math.hypot(s[0]-b.x,s[1]-b.z)<k),(x,z)=>{const q=W.road(x,z);return!q||q.e>.6});const o=new THREE.Mesh(m.geo(),mats.build);o.castShadow=o.receiveShadow=true;grp.add(o);grp.userData.geo.push(o.geometry)}
    const T={palm:[],b1:[],b2:[],ban:[]},st=9.4;
    for(let z=z0;z<z0+CH;z+=st)for(let x=x0;x<x0+CH;x+=st){const px=x+r()*st,pz=z+r()*st,k=r(),t=r(),sc=.75+r()*.6,ro=r()*6;if(inside(px,pz)>5300)continue;const v=mask(px,pz,0),w=mask(px,pz,1),h=H(px,pz);if(mask(px,pz,2)>.3)continue;
      const p=(h>4?(w>.3?.8:.4):Math.max(v*.78,w*.85))*(W.thin||1);if(k>p&&k<.9985)continue;const q=W.road(px,pz);if(q&&q.e<2.2)continue;if(W.bld(px,pz,1.6)||W.paved(px,pz)||W.keep(px,pz)||MENARA.line(px,pz)||Math.hypot(px-MJ.x,pz-MJ.z)<115)continue;const c=W.canal(px,pz);if(c&&c.e<1.5)continue;
      const ty=h>4?(t<.5?'b1':'b2'):k>=.9985?'palm':t<.44?'palm':t<.56?'ban':t<.8?'b1':'b2',ss=ty==='ban'?sc:ty==='palm'?.95+t*.9+(sc-.75)*.45:sc*(h>4?1.35:1);T[ty].push(M4(px,h-.05,pz,0,ro,0,ss,ss*(.85+t*.3),ss))}
    for(const k in T)if(T[k].length){const I=new THREE.InstancedMesh(geos[k],VC2,T[k].length);const cc=new THREE.Color();T[k].forEach((m,i)=>{I.setMatrixAt(i,m);const v=.82+r()*.34;I.setColorAt(i,cc.setRGB(v*(.94+r()*.2),v,v*(.85+r()*.2)))});I.customDepthMaterial=VC2d;I.frustumCulled=false;I.castShadow=true;if(W.farG[k])I.userData.lod=[geos[k],W.farG[k]];I.userData.tree=true;grp.add(I)}
    const po=poles.get(key);if(po){const I=new THREE.InstancedMesh(poleG,VC,po.length),J=new THREE.InstancedMesh(lampG,W.lampM,po.length),L=[];po.forEach((o,i)=>{const m=M4(o.x,o.y,o.z,0,o.a+Math.PI,0);I.setMatrixAt(i,m);J.setMatrixAt(i,m);if(o.p)for(const s of[-.55,.55])for(let k=0;k<4;k++){const f=t=>[lerp(o.p.x,o.x,t)+Math.cos(o.a)*s,lerp(o.p.y,o.y,t)+7.65-2*t*(1-t),lerp(o.p.z,o.z,t)-Math.sin(o.a)*s];L.push(...f(k/4),...f((k+1)/4))}});I.frustumCulled=J.frustumCulled=false;I.castShadow=true;grp.add(I,J);if(L.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L,3));grp.add(new THREE.LineSegments(g,wireM));grp.userData.geo.push(g)}}
    lampsChunk(W,key,grp);return grp};
  // ---- height the wheels sit at
  W.ground=(x,z)=>{const h=H(x,z),q=W.road(x,z);let y=h,on=null;if(q){const e=q.e;if(e<.3){const nx=-q.s.dz/q.s.len,nz=q.s.dx/q.s.len;y=(h>.05?Math.max(h,H(q.x,q.z),H(q.x+nx*3,q.z+nz*3),H(q.x-nx*3,q.z-nz*3)):h)+q.s.y;on=q.s}else if(e<2.4)y=h+lerp(q.s.y,0,(e-.3)/2.1)}
    if(!on&&W.paved(x,z))y=Math.max(y,h+.16);else if(!on&&W.wshopKeep(x,z))y=Math.max(y,h+.19);const c=on?null:W.canal(x,z);if(c&&c.e>0&&c.e<3.4)y=Math.max(y,h+(c.e<2?.27:.27*(3.4-c.e)/1.4));return{y,road:on,q,c}};
  // ---- best way between two road nodes: metres weighted by how slow each kind of road is, plus a price for every turning, so main roads win
  W.nodeAt=(x,z,low)=>{const q=W.road(x,z,4,low)||W.anyRoad(x,z);return q.t<.5?q.s.a:q.s.b};
  const WAY={car:{w:[1,1,1.05,2.1,4,7],turn:90},bike:{w:[1.15,1,1,1.25,1.8,2.4],turn:35},foot:{w:[1.25,1,1,1,1.2,1.2],turn:0}};
  W.route=(a,b,mode)=>{const{w,turn}=WAY[mode]||WAY.bike,foot=mode==='foot',N=D.nodes,K=(p,n)=>(p+1)*65536+n,D2=new Map([[K(-1,a),0]]),pr=new Map(),h=[[0,a,-1]],up=()=>{let i=h.length-1;while(i){const p=i-1>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}},pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){let c=2*i+1;if(c>=h.length)break;if(c+1<h.length&&h[c+1][0]<h[c][0])c++;if(h[i][0]<=h[c][0])break;[h[i],h[c]]=[h[c],h[i]];i=c}}return t};
    let end=null;while(h.length){const[d,n,p]=pop(),id=K(p,n);if(n===b){end=[id,d];break}if(d>D2.get(id))continue;const A=adj.get(n)||[];for(const e of A){let v=d+e.s.len*w[e.s.c]*(e.s.ow&&e.s.a!==n?(foot?1:14):1)*(e.s.back?8:1);if(p>=0){if(e.n===p)v+=400;else if(turn&&A.length>2){const ux=N[n*2]-N[p*2],uz=N[n*2+1]-N[p*2+1],vx=N[e.n*2]-N[n*2],vz=N[e.n*2+1]-N[n*2+1];if(Math.abs(Math.atan2(ux*vz-uz*vx,ux*vx+uz*vz))>.6)v+=turn}}const q=K(n,e.n);if(v<(D2.has(q)?D2.get(q):1e12)){D2.set(q,v);pr.set(q,id);h.push([v,e.n,n]);up()}}}
    if(!end)return null;const o=[];for(let q=end[0];q!==undefined;q=pr.get(q))o.unshift(q%65536);o.cost=end[1];return o};
  W.places=[...D.villages.map(v=>({n:v[0].replace(/^Kampung /,'Kg '),k:'v',x:v[1]/10,z:v[2]/10}))];for(const s of D.signs)if(!W.places.some(p=>p.n===s[0]))W.places.push({n:s[0],k:s[1],x:s[2]/10,z:s[3]/10});
  {const h=WSHOP.at(0,6);W.places.push({n:'Hui Car Paint Workshop',k:'h',x:h[0],z:h[1]})}
  {const p=W.places.find(p=>/Pei Min/.test(p.n)),a=PM.at(4,9);p.x=a[0];p.z=a[1];p.top=16.5;p.nb=true}
  W.places=W.places.filter(p=>p.n!=='慶興廟');{const p=W.places.find(p=>p.n==='庆兴庙'),a=KH.at(2,18.5);Object.assign(p,{n:'Keng Heng Beow 慶興廟',x:a[0],z:a[1],top:13,nb:true})}{const p=W.places.find(p=>p.n==='Wat Boonyaram');p.nb=true}
  {const a=BR.pos(BR.mc+14,0);W.places.push({n:'K106 Railway Bridge',k:'x',x:a[0],z:a[1],top:12,nb:true,br:true})}MENARA.place(W);{const a=OH.at(-12,20);W.places.push({n:'Ah Gong House',k:'x',x:a[0],z:a[1],go:[1326,1113],st:[1280.8,1126.7,-1.08],top:9,nb:true})}{const a=ML.at(36,-10);W.places.push({n:'Megat Dewa Rice Mill',k:'x',x:a[0],z:a[1],go:[1662,961],st:[1628,977,-1.09],top:33,nb:true})}
  W.places.push({n:"Masjid Jame' Assalam",k:'m',x:MJ.x,z:MJ.z,top:27});placesList(W);mokPlace(W);
  floors(W);brGround(W);MOK.hooks(W);LX.hooks(W);
  landmarks(W,scene);smkBuild(W,scene);W.names=D.names;W.RG=RG;W.BG=BG;return W}

const VC2=new THREE.MeshLambertMaterial({vertexColors:true,map:leafTex,alphaTest:.42,side:THREE.DoubleSide}),VC2d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafTex,alphaTest:.42,side:THREE.DoubleSide});
// leaves sway, light the same on both faces, and let low sun through from behind
VC2.onBeforeCompile=s=>{s.fragmentShader=noHoles(s.fragmentShader);s.uniforms.tt=TXU.tt;s.vertexShader='uniform float tt;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
#ifdef USE_INSTANCING
{vec4 o=instanceMatrix[3];float b=max(position.y-1.6,0.)*.012;transformed.x+=b*(sin(tt*.9+o.x*.2)+.5*sin(tt*2.7+position.z*2.+o.z));transformed.z+=b*(.7*sin(tt*1.1+o.z*.2)+.4*sin(tt*3.1+position.x*2.));}
#endif`).replace('#include <lights_lambert_vertex>',`#include <lights_lambert_vertex>
#if NUM_DIR_LIGHTS>0
{float leafy=smoothstep(1.4,2.6,position.y);vec3 L=directionalLights[0].direction;float bk=pow(clamp(dot(-geometry.viewDir,L),0.,1.),3.);vLightFront*=mix(1.,.90,leafy);vLightFront+=leafy*directionalLights[0].color*vec3(.86,.92,.34)*(.03+.60*bk);}
#endif
vLightBack=vLightFront;vIndirectBack=vIndirectFront;`)};cutaway(VC2);
// wires are plain lines, so they are dimmed with the daylight by hand
const wireMat=(W,c)=>{const m=new THREE.LineBasicMaterial({color:c});(W.wires=W.wires||[]).push([m,new THREE.Color(c)]);return m};
const mats=(()=>{const ph=(o)=>new THREE.MeshPhongMaterial(Object.assign({specular:0,shininess:30,side:THREE.DoubleSide},o)),
  asp=(f)=>canvasTex(256,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(const x of[68,188]){const d=g.createLinearGradient(x-34,0,x+34,0);d.addColorStop(0,'#0000');d.addColorStop(.5,'#0000002e');d.addColorStop(1,'#0000');g.fillStyle=d;g.fillRect(x-34,0,68,h)}f(g,w,h)},true),
  bal=canvasTex(128,64,(g,w,h)=>{g.fillStyle='#8d8780';g.fillRect(0,0,w,h);speck(g,0,0,w,h,1200,50,210);g.fillStyle='#b9b3a8';g.fillRect(28,6,72,12);g.fillRect(28,38,72,12)},true);
  // world-placed photo surface; body sets diffuseColor, nb bends the normal
  const surf=(m,body,nb,al)=>{m.customProgramCacheKey=()=>body+(nb||'')+(al||'');m.onBeforeCompile=s=>{Object.assign(s.uniforms,TXU);s.uniforms.wetR=TXU.wetR;s.vertexShader='varying vec2 rP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrP=position.xz;');s.fragmentShader='varying vec2 rP;uniform float wetR;\n'+GL_NOISE+s.fragmentShader.replace('#include <color_fragment>',`{float d=length(vViewPosition),n=1.-smoothstep(14.,90.,d);${body}diffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(2.2));${al||''}}`).replace('#include <normal_fragment_maps>',`{float n=1.-smoothstep(14.,90.,length(vViewPosition));${nb||''}}`)};return m},
  bend=(k,sc,a)=>`vec3 q=texture2D(${k},rP*${sc}).rgb*2.-1.;normal=normalize(normal+(viewMatrix*vec4(q.x,0.,-q.y,0.)).xyz*n*${a});`;
  const road=(m,W,cp)=>surf(m,`float ew=min(vUv.x,1.-vUv.x)*${W}.,e1=rn(rP*1.4),e2=rn(rP*5.3),ck=ew-(e1*.75+e2*.35-.30)*${cp};vec3 m=texture2D(map,vUv).rgb;vec3 a=texture2D(at,rP*.52).rgb,a2=texture2D(at,rP.yx*.07+.4).rgb;float g=dot(a,vec3(.33)),pa=rn(rP*.17+40.),bl=rn(rP*.09);
vec3 c=mix(vec3(.43),mix(a,a2,.35),.72)*vec3(1.0,.985,.955)*(m.g*2.)*(.70+.30*bl);c*=1.-.15*smoothstep(.70,.715,pa);c*=.93+.14*e2*n;float cr=abs(rn(rP*.55)-.5)+.35*abs(rn(rP*2.6)-.5);c*=1.-.34*n*(1.-smoothstep(.003,.012,cr))*step(.52,bl);
float dirt=smoothstep(.015,.11,m.r-m.b);vec3 tf0=turf(rP),sd0=texture2D(dt,rP*.4).rgb;c=mix(c,mix(sd0*vec3(.50,.50,.50),tf0,.45),dirt*.6);
float pt=smoothstep(.62,.78,m.r)*(.72+.28*smoothstep(.25,.5,e2+g*.5));c=mix(c,vec3(.80,.79,.74)*(.72+.6*g),pt);{vec3 tf=tf0*vec3(.98,.88,.92),sd=sd0*vec3(.62,.59,.54);c=mix(c,sd*(.8+.4*e2),(1.-smoothstep(.0,.42,ck))*.62);c=mix(tf*(.80+.20*smoothstep(-.02,-.25,ck)),c,smoothstep(-.03,.07,ck));}diffuseColor.rgb=c*diffuse;`,bend('an','.52','.7'),`float pw=smoothstep(.40,.66,rn(rP*.23+7.)*.62+rn(rP*.9)*.26+rn(rP*3.7)*.12);diffuseColor.rgb*=mix(1.,mix(.62,.34,pw),wetR);diffuseColor.a=1.-wetR*mix(.34,.97,pw);`);
  return{trunk:road(ph({map:asp((g,w,h)=>{g.fillStyle='#e9e9e9';g.fillRect(37,0,5,h);g.fillRect(240,0,5,h);g.fillRect(140,0,5,h*.32)})}),8,'.22'),major:road(ph({map:asp((g,w,h)=>{g.fillStyle='#e9e9e9';g.fillRect(9,0,5,h);g.fillRect(242,0,5,h);g.fillRect(125,0,6,h*.45)})}),7,'.24'),minor:road(ph({map:asp((g,w,h)=>{for(let q=4;q>0;q--)for(const s of[0,1]){g.fillStyle=`rgba(142,128,92,${.2+.14*(4-q)})`;g.beginPath();g.moveTo(s*w,0);for(let y=0;y<=h;y+=6){const e=1+q*2.6*(1+.3*Math.sin(y/h*TAU*9+q)+.25*Math.sin(y/h*TAU*23+s*2));g.lineTo(s?w-e:e,y)}g.lineTo(s*w,h);g.fill()}})}),5,'.75'),
    dirt:surf(ph({map:canvasTex(8,8,g=>{g.fillStyle='#fff';g.fillRect(0,0,8,8)})}),`float u=abs(vUv.x-.5);vec3 c=mix(texture2D(dt,rP*.33).rgb,texture2D(md,rP*.21).rgb,.42)*vec3(.80,.77,.72);float gr=smoothstep(.10,.03,u+rn(rP*1.7)*.07-.03)+smoothstep(.40,.48,u+rn(rP*1.3)*.08-.04);diffuseColor.rgb=mix(c,turf(rP),clamp(gr,0.,1.)*.85)*diffuse;`,bend('gn','.5','.7')),
    verge:surf(ph({}),`diffuseColor.rgb=turf(rP)*vec3(.98,.88,.92)*diffuse;`,bend('gn','.5','1.1')),para:ph({color:0xc9c6bc}),kerb:surf(ph({color:0xb9b3a7}),`float k=texture2D(at,rP*.8).g;diffuseColor.rgb=diffuse*(1.05+k*.9)*(.88+.3*rn(rP*.4));`),ballast:ph({map:bal,color:0xa39a90}),laterite:surf(ph({color:0x7d5237,map:canvasTex(8,8,g=>{g.fillStyle='#fff';g.fillRect(0,0,8,8)})}),`float q=texture2D(at,rP*.5).g;vec3 c=diffuse*(.8+q*.8)*(.8+.4*rn(rP*.35));float ew=min(vUv.x,1.-vUv.x)*3.85,ck=ew-(rn(rP*1.1)*.8+rn(rP*4.7)*.3-.25)*.8;c=mix(c,texture2D(dt,rP*.4).rgb*vec3(.66,.52,.42),smoothstep(.55,.0,ck)*.6);diffuseColor.rgb=mix(turf(rP)*vec3(.98,.88,.92),c,smoothstep(-.03,.10,ck));`),steel:ph({color:0x9a8d84,specular:0x888888}),
    water:surf(ph({specular:0x8a8478,shininess:120}),`vec2 q=rP;float e=.12;vec2 f=q*.9+vec2(tt*.25,tt*.12),h=q*2.7-vec2(tt*.35,-tt*.2);vec2 gv=vec2(rn(f+vec2(e,0.))-rn(f-vec2(e,0.)),rn(f+vec2(0.,e))-rn(f-vec2(0.,e)))*1.1+vec2(rn(h+vec2(e,0.))-rn(h-vec2(e,0.)),rn(h+vec2(0.,e))-rn(h-vec2(0.,e)))*.5*n;
vec3 N=normalize((viewMatrix*vec4(-gv.x*.55,1.,-gv.y*.55,0.)).xyz),V=normalize(vViewPosition);float fr=pow(1.-clamp(dot(N,V),0.,1.),3.);vec3 mudw=mix(vec3(.44,.34,.21),vec3(.53,.42,.28),rn(rP*.07));diffuseColor.rgb=mudw*.80*diffuse;`,'','diffuseColor.a=.06;'),
    build:new THREE.MeshPhongMaterial({map:atlas(false),emissiveMap:atlas(true),specularMap:atlas(true,true),normalMap:LITE?null:atlasN(),normalScale:new THREE.Vector2(.9,.9),envMap:ENV,combine:THREE.MixOperation,reflectivity:.4,emissive:0x000000,vertexColors:true,specular:0x3a3a38,shininess:60,side:THREE.DoubleSide})}})();
// weather on walls and roofs: splashed earth at the foot, rain streaks under the eaves, blotched and faded sheets. One picture read each for the noise
const weather=(m,k)=>{m.onBeforeCompile=s=>{s.uniforms.nz={value:NZ};s.vertexShader='varying vec3 gW;varying vec3 gN;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\n{vec4 q=vec4(transformed,1.);vec3 o=objectNormal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;o=mat3(instanceMatrix)*o;\n#endif\ngW=(modelMatrix*q).xyz;gN=mat3(modelMatrix)*o;}');
  s.fragmentShader='uniform sampler2D nz;varying vec3 gW;varying vec3 gN;\n'+noHoles(s.fragmentShader).replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
{vec3 o=normalize(gN);float up=abs(o.y),wl=1.-smoothstep(.12,.45,up),al=abs(o.x)>abs(o.z)?gW.z:gW.x,gl=smoothstep(.45,.75,specularStrength);
vec4 a=texture2D(nz,vec2(al*2.7,gW.y*.16)/64.+.13),b=texture2D(nz,(gW.xz+gW.y*.7)/150.+.41);
float st=smoothstep(.50,.80,a.r)*(.45+.55*smoothstep(.30,.65,b.r)),ft=1.-smoothstep(.05,.55+.75*a.g,gW.y);
vec3 c=diffuseColor.rgb;c*=1.-wl*st*.30*${k};c=mix(c,c*vec3(.60,.52,.42),wl*ft*.62*${k});
c*=1.+(b.g-.5)*.26*${k};float rf=(1.-wl)*step(0.,o.y);c=mix(c,c*vec3(.62,.60,.54)+.012,rf*smoothstep(.50,.72,b.r*.7+a.g*.3)*.55*${k});
diffuseColor.rgb=mix(c,diffuseColor.rgb,gl*.8);}`)};m.customProgramCacheKey=()=>'weather'+k;m.needsUpdate=true};
weather(mats.build,'1.');weather(landMat,'.6');
mats.nm=mats.build.normalMap;mats.hq=on=>{on=on&&!!mats.nm;if(!!mats.build.normalMap!==on){mats.build.normalMap=on?mats.nm:null;mats.build.needsUpdate=true}};

// ---- one building into the chunk mesh
const WALL=[0xefe4cb,0xf1efe8,0xdccfae,0xc9d3cf,0xe3c6ab,0xccd3b8,0xe2cf98,0xbecad6,0xdcbcb4,0xe9e7e1,0xd8d2c4].map(RGB),ZINC=[0xc3c7c8,0xd2d4d3,0xb0aca4,0x8b4636,0x6f8796,0x77877a,0xbdb7ab,0x9a8f84,0x3f63a6,0x4a74b4,0x3f63a6,0x9c3d34,0xa8463c,0x4f8f7d].map(RGB),TILE=[0xa65c44,0x8f4a39,0x9c6a50,0x7d5145,0x6d6a68,0xb0745a].map(RGB),WOOD=[0xa3815f,0x856449,0x9d8f7c,0x8a8272,0xb39876].map(RGB),WHITE=[.95,.95,.93],CONC=[.86,.85,.82];
function building(m,b,y0,nearSchool,clear){const r=rng(b.i*31+17),W=b.w,D=b.d,P=(u,y,v)=>[b.x+u*b.c-v*b.s,y0+y,b.z+u*b.s+v*b.c],pick=a=>a[r()*a.length|0],sh=(c,k)=>c.map(v=>v*k);
  const S=[[[-W/2,D/2],[W/2,D/2]],[[W/2,D/2],[W/2,-D/2]],[[W/2,-D/2],[-W/2,-D/2]],[[-W/2,-D/2],[-W/2,D/2]]],front=b.f?1:0,small=W*D<30;
  const bx=(u,y,v,w,h,d,col,tex)=>{const c=cell(tex||'flat'),q=(a,e,f)=>P(u+a*w/2,y+e*h,v+f*d/2);m.quad(q(-1,0,1),q(1,0,1),q(1,1,1),q(-1,1,1),col,c);m.quad(q(1,0,-1),q(-1,0,-1),q(-1,1,-1),q(1,1,-1),col,c);m.quad(q(1,0,1),q(1,0,-1),q(1,1,-1),q(1,1,1),col,c);m.quad(q(-1,0,-1),q(-1,0,1),q(-1,1,1),q(-1,1,-1),col,c);m.quad(q(-1,1,1),q(1,1,1),q(1,1,-1),q(-1,1,-1),col,c);m.quad(q(-1,0,-1),q(1,0,-1),q(1,0,1),q(-1,0,1),sh(col,.6),c)};
  // a ledge box fixed to a wall: side si, centre t along it, height y, width w, height h, sticking out d
  const fix=(si,t,y,w,h,d,col,tex)=>{const[a,c]=S[si],u=lerp(a[0],c[0],t),v=lerp(a[1],c[1],t),n=[[0,1],[1,0],[0,-1],[-1,0]][si],o=si%2;bx(u+n[0]*d/2,y,v+n[1]*d/2,o?d:w,h,o?w:d,col,tex)};
  const walls=(y,h,col,f,bay,ledge)=>S.forEach(([a,c],si)=>{const L=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.max(1,Math.round(L/bay)),mid=n>>1;for(let i=0;i<n;i++){const t=i/n,q=(i+1)/n,A=[lerp(a[0],c[0],t),lerp(a[1],c[1],t)],C=[lerp(a[0],c[0],q),lerp(a[1],c[1],q)],k=f(si===front,i===mid,i,n);m.quad(P(A[0],y,A[1]),P(C[0],y,C[1]),P(C[0],y+h,C[1]),P(A[0],y+h,A[1]),col,cell(k));
    if(ledge&&(k==='win'||k==='nako'||k==='long')){const w=L/n*(k==='long'?.94:.66);fix(si,(t+q)/2,y+h*.735,w,.07,.42,ledge,'conc');if(k!=='long')fix(si,(t+q)/2,y+h*.285,w*.92,.06,.13,ledge,'conc')}}});
  // roof slope from eave a-b to ridge d-c, laid in sheets so tiles keep their real size
  const slab=(a,B,c,d,col,tex)=>{const ds=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),nu=Math.max(1,Math.round(ds(a,B)/(tex==='tile'?4:4.6))),nv=Math.max(1,Math.round(ds(a,d)/(tex==='tile'?4:5))),uv=cell(tex),at=(s,t)=>[0,1,2].map(k=>lerp(lerp(a[k],B[k],s),lerp(d[k],c[k],s),t));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const k=.92+r()*.14;m.quad(at(i/nu,j/nv),at((i+1)/nu,j/nv),at((i+1)/nu,(j+1)/nv),at(i/nu,(j+1)/nv),sh(col,k),uv)}};
  const edge=(p,q,h,col)=>{const c=cell('flat'),dn=v=>[v[0],v[1]-h,v[2]];m.quad(dn(p),dn(q),q,p,col,c)};
  const gable=(y,rise,o,col,tex,wc,wt,trim)=>{const U=W/2+o*.75,V=D/2+o,dy=rise*o/(D/2),e0=y-dy,R=y+rise,T=trim||WHITE;slab(P(-U,e0,V),P(U,e0,V),P(U,R,0),P(-U,R,0),col,tex);slab(P(U,e0,-V),P(-U,e0,-V),P(-U,R,0),P(U,R,0),col,tex);
    const e=cell(wt),k=[e[0],e[1],e[2],e[1],(e[0]+e[2])/2,e[3]];for(const s of[-1,1]){m.tri(P(s*W/2,y,s*D/2),P(s*W/2,y,-s*D/2),P(s*W/2,R,0),sh(wc,.94),k);edge(P(s*U,e0+.02,V),P(s*U,R+.02,0),.2,T);edge(P(s*U,R+.02,0),P(s*U,e0+.02,-V),.2,T);edge(P(-U,e0+.02,s*V),P(U,e0+.02,s*V),.19,T)}
    bx(0,R-.05,0,U*2,.1,.34,sh(col,.82),'flat');if(rise>1.3&&!small)for(const s of[-1,1])bx(s*(W/2+.02),y+rise*.34,0,.05,.42,.7,[.16,.15,.14])};
  const hip=(y,rise,o,col,tex,trim)=>{const U=W/2+o,V=D/2+o,k=Math.max(0,W/2-D/2),e0=y-.12,R=y+rise,T=trim||WHITE;slab(P(-U,e0,V),P(U,e0,V),P(k,R,0),P(-k,R,0),col,tex);slab(P(U,e0,-V),P(-U,e0,-V),P(-k,R,0),P(k,R,0),col,tex);slab(P(U,e0,V),P(U,e0,-V),P(k,R,.01),P(k,R,-.01),col,tex);slab(P(-U,e0,-V),P(-U,e0,V),P(-k,R,-.01),P(-k,R,.01),col,tex);
    for(const s of[-1,1]){edge(P(-U,e0+.02,s*V),P(U,e0+.02,s*V),.2,T);edge(P(s*U,e0+.02,-V),P(s*U,e0+.02,V),.2,T)}m.quad(P(-U,e0-.16,-V),P(U,e0-.16,-V),P(U,e0-.16,V),P(-U,e0-.16,V),[.62,.6,.56],cell('flat'));if(k>.1)bx(0,R-.06,0,k*2,.12,.3,sh(col,.8),'flat')};
  const porch=(w,dep,y,col,tex,flat)=>{const f=b.f?(u,v)=>[W/2+v,-u]:(u,v)=>[u,D/2+v],Q=(u,yy,v)=>{const a=f(u,v);return P(a[0],yy,a[1])};if([-w/2,0,w/2].some(u=>{const e=Q(u,0,dep);return!clear(e[0],e[2])}))return false;const sl=flat?.05:.5;slab(Q(-w/2,y-sl,dep),Q(w/2,y-sl,dep),Q(w/2,y,-.1),Q(-w/2,y,-.1),col,tex);edge(Q(-w/2,y-sl+.02,dep),Q(w/2,y-sl+.02,dep),flat?.3:.17,WHITE);for(const s of[-1,1]){edge(Q(s*w/2,y+.02,-.1),Q(s*w/2,y-sl+.02,dep),flat?.3:.15,WHITE);const a=f(s*(w/2-.25),dep-.3);bx(a[0],0,a[1],.2,y-sl,.2,CONC,'conc')}const a=f(0,dep/2);bx(a[0],0,a[1],b.f?dep:w,.09,b.f?w:dep,CONC,'conc');return true};
  const dome=(u,y,v,R,col,sq)=>{const g=new THREE.SphereGeometry(R,22,12,0,TAU,0,Math.PI*.62);const k=m.u.length,p=P(u,y,v);m.add(g,M4(p[0],p[1]+R*.35*(sq||1),p[2],0,0,0,1,sq||1.1,1),col);const c=cell('flat');for(let i=k;i<m.u.length;i+=2){m.u[i]=c[0]+.05;m.u[i+1]=c[1]+.05}bx(u,y+R*1.35*(sq||1.1),v,.07*R+.05,R*.45,.07*R+.05,RGB(0xc9a640))};
  const plinth=(o,h)=>bx(0,-.2,0,W+o,.2+h,D+o,CONC,'conc');
  if(b.k===3){const gc=pick([0x3c7a5c,0xb99a45,0x4f8299].map(RGB)),h=5.2;plinth(1.6,.35);walls(.3,h,[.97,.96,.92],(f,mid)=>f&&mid?'door':'win',3.6,WHITE);bx(0,h+.3,0,W+1.3,.38,D+1.3,WHITE,'conc');const R=Math.min(W,D,26)*.24;bx(0,h+.68,0,R*1.9,1.2,R*1.9,WHITE,'plain');dome(0,h+1.8,0,R,gc);for(const s of[[-1,1],[1,1],[-1,-1],[1,-1]]){bx(s[0]*(W/2-.5),h+.6,s[1]*(D/2-.5),1.1,.7,1.1,WHITE);dome(s[0]*(W/2-.5),h+1.25,s[1]*(D/2-.5),.6,gc)}
    const L=b.f?D:W;for(let i=0;i<=Math.round(L/3.6);i++)fix(front,clamp(i/Math.round(L/3.6),.02,.98),.3,.4,h,.4,WHITE,'conc');porch(Math.min(9,L*.7),4.5,4,gc,'tile');const mu=-W/2-2.4,mv=D/2-1,q=P(mu,0,mv);if(clear(q[0],q[2])){bx(mu,0,mv,2,12.6,2,WHITE,'plain');for(const y of[4,8,12.4])bx(mu,y,mv,2.4,.25,2.4,WHITE,'conc');bx(mu,12.6,mv,3,.3,3,gc);bx(mu,12.9,mv,1.5,2.8,1.5,WHITE,'win');bx(mu,15.7,mv,1.9,.2,1.9,WHITE);dome(mu,15.9,mv,.95,gc)}return}
  if(b.k===4){const o=RGB(0xb5673c),gd=RGB(0xc79a3e),h=4.4,rs=Math.min(D*.5,6.5);bx(0,-.2,0,W+2.6,.95,D+2.6,CONC,'conc');walls(.7,h,[.97,.95,.9],(f,mid)=>f&&mid?'door':'nako',3,WHITE);for(let i=0;i<=5;i++)for(const s of[0,2])fix(s,clamp(i/5,.02,.98),.7,.38,h,.38,WHITE,'conc');gable(h+.7,rs,1.5,o,'tile',RGB(0x9c3b2b),'flat',gd);
    for(const k of[.72,.46]){const U=W*k/2,V=D*.33,t=h+.7+rs*.36+(1-k)*1.7,e=t+V*rs/(D/2);slab(P(-U,t,V),P(U,t,V),P(U,e,0),P(-U,e,0),RGB(0x8e4a35),'tile');slab(P(U,t,-V),P(-U,t,-V),P(-U,e,0),P(U,e,0),RGB(0x8e4a35),'tile');for(const s of[-1,1]){m.tri(P(s*U,t,s*V),P(s*U,t,-s*V),P(s*U,e,0),RGB(0x9c3b2b),[.02,.02,.03,.02,.025,.03]);edge(P(s*U,t,V),P(s*U,e+.05,0),.26,gd);edge(P(s*U,e+.05,0),P(s*U,t,-V),.26,gd);bx(s*(U+.1),e-.1,0,.14,1.2,.14,gd);bx(s*(U+.3),e+.8,0,.45,.12,.1,gd)}}
    for(const s of[-1,1]){const u=s*(W/2+4),v=D/2+3,q=P(u,0,v);if(!clear(q[0],q[2]))continue;bx(u,0,v,2.2,.8,2.2,WHITE,'conc');bx(u,.8,v,1.5,1,1.5,gd);dome(u,1.8,v,.75,gd,1.5);bx(u,3.2,v,.16,1.8,.16,gd)}return}
  if(b.k===5){const rd=RGB(0xa33a2c),yl=RGB(0xb98b45),gn=RGB(0x3f6f58),h=4,rs=Math.min(D*.26,3.4);plinth(1.4,.4);walls(.35,h,RGB(0xc65a45),(f,mid)=>f&&mid?'open':f?'plain':'win',3,WHITE);gable(h+.35,rs,1.1,yl,'tile',rd,'plain',gn);const R=h+.35+rs;for(const s of[-1,1]){for(let i=0;i<4;i++)bx(s*(W/2+.4+i*.35),R+.05+i*i*.09,0,.4,.22,.3,gn);bx(s*(W/2+1.55),R+1,0,.14,.35,.14,yl)}bx(0,R+.05,0,1,.5,.35,rd);bx(0,R+.5,0,.4,.5,.3,yl);if(porch(Math.min(10,(b.f?D:W)*.6),3,h,yl,'tile'))for(const s of[-.8,.8])fix(front,.5+s*.18,h-1,.45,.55,2.6,RGB(0xc23a26));return}
  if(b.k===9)return;if(b.k===8||b.k===2&&nearSchool(150)&&(b.pm||W>18)){school(m,b,y0,!!b.pm);return}
  const area=W*D;
  if(b.k===2){if(nearSchool(150)){const fl=r()<.55?2:1,h=fl*3.2,bl=RGB(0x54779a);plinth(1.8,.18);for(let i=0;i<fl;i++)walls(i*3.2,3.2,RGB(0xe9e2c9),(f,mid,k)=>f&&k%4===1?'door':'long',3.4,WHITE);const n=Math.round(W/3.4);for(let i=0;i<=n;i+=2)for(const s of[0,2])fix(s,clamp(i/n,.01,.99),0,.28,h,.3,WHITE,'conc');if(fl===2)for(const s of[0,1,2,3])fix(s,.5,3.05,(s%2?D:W)+.3,.22,.2,WHITE,'conc');gable(h,Math.min(3,D*.22),1,bl,'zinc',WHITE,'plain');return}
    const h=4.4+r()*1.8,c=pick([0xcdd1d1,0xb3c0c6,0xd2cab6].map(RGB));plinth(.5,.12);walls(0,h,c,(f,mid)=>f&&mid?'shut':'metal',5);gable(h,Math.min(3.2,D*.14),.5,pick(ZINC),'zinc',c,'metal',sh(c,.8));return}
  const tank=(u,y,v)=>{const c=r()<.6?RGB(0x3c5f86):RGB(0x2d2d2e),g=new THREE.CylinderGeometry(.5,.54,1.05,14),k=m.u.length,p=P(u,y+.55,v);m.add(g,M4(p[0],p[1],p[2]),c);for(let i=k;i<m.u.length;i+=2){m.u[i]=.06;m.u[i+1]=.06}};
  const kit=h=>{const s=1+(r()*3|0);if(r()<.55){const t=.15+r()*.2;fix(s,t,h-1.05,.82,.55,.32,[.88,.88,.85]);fix(s,t,h-.98,.4,.4,.335,[.3,.31,.32])}if(r()<.5){const[a,c]=S[3],p=P(lerp(a[0],c[0],.85)-.35,h+.2,lerp(a[1],c[1],.85)),g=new THREE.CircleGeometry(.36,14),k=m.u.length;m.add(g,M4(p[0],p[1],p[2],-.9,1.2,0),[.7,.71,.72]);for(let i=k;i<m.u.length;i++)m.u[i]=.06}if(r()<.35){const q=P(-W/2-1,0,-D/2+1);if(clear(q[0],q[2])){for(const[a,c]of[[-.45,-.45],[.45,-.45],[.45,.45],[-.45,.45]])bx(-W/2-1+a,0,-D/2+1+c,.09,2.4,.09,[.5,.42,.36]);bx(-W/2-1,2.4,-D/2+1,1.15,.08,1.15,CONC,'conc');tank(-W/2-1,2.48,-D/2+1)}}};
  if(b.k===1&&area>30){const fl=r()<.45&&area>60?2:1,c=pick(WALL),h=fl*3.2+.3;plinth(.7,.14);walls(0,3.4,c,f=>f?(r()<.6?'open':'shut'):'plain',3.8);if(fl===2){walls(3.4,3.1,c,()=>r()<.6?'win':'nako',3.2,WHITE);fix(front,.5,3.3,(b.f?D:W),.2,.3,WHITE,'conc')}const L=b.f?D:W,sg=pick([0x9f2f28,0x2f5c86,0x2f6f4c,0xc9a13a].map(RGB));fix(front,.5,2.95,L*.94,.62,.1,sg);porch(L*.98,2.4,2.95,pick(ZINC),'zinc');gable(h,D*.18,.5,pick(ZINC),'zinc',c,'plain',sh(c,.85));kit(h);return}
  if(small){const wd=r()<.5,c=wd?pick(WOOD):pick(WALL);walls(0,2.4,c,(f,mid)=>f&&mid?(wd?'wdoor':'door'):wd?'plank':'plain',2.8);gable(2.4,D*.2,.35,pick(ZINC),'zinc',c,wd?'plank':'plain',sh(c,.7));return}
  if(r()<.3&&area<165&&W<17){const c=pick(WOOD),y=1.35,br=RGB(0x6e553f);for(let u=-1;u<=1;u+=.5)for(const v of[-1,0,1]){bx(u*(W/2-.2),.22,v*(D/2-.2),.17,y-.2,.17,br);bx(u*(W/2-.2),-.05,v*(D/2-.2),.36,.3,.36,CONC,'conc')}bx(0,y-.17,0,W+.1,.18,D+.1,br);walls(y,2.7,c,(f,mid,i)=>f&&mid?'wdoor':i%2?'plank':'wwin',2.4);gable(y+2.7,D*.38,.9,pick(ZINC),'zinc',c,'plank',sh(c,.75));
    const F=b.f?(u,v)=>[W/2+v,-u]:(u,v)=>[u,D/2+v];for(let i=0;i<5;i++){const a=F(0,.15+i*.27);bx(a[0],0,a[1],b.f?.28:1.6,y-.27*(i+.4),b.f?1.6:.28,CONC,'conc')}kit(y+2.7);return}
  const two=!b.rh&&area>85&&r()<.2,c=b.rh?RGB(0xf0e6cf):pick(WALL),h=two?6.1:3.15,tl=b.rh||r()<.55,rc=b.rh?RGB(0x8a4236):pick(tl?TILE:ZINC),tx=tl?'tile':'zinc',wn=r()<.6?'win':'nako';plinth(.9,.2);walls(0,3.15,c,(f,mid,i)=>f&&mid?'door':r()<.74?wn:'plain',3,WHITE);if(two){walls(3.15,2.95,r()<.7?c:pick(WALL),()=>r()<.78?wn:'plain',3,WHITE);for(const s of[0,1,2,3])fix(s,.5,3.02,(s%2?D:W)+.25,.2,.16,WHITE,'conc')}
  if(r()<.5)hip(h,Math.min(D*.27,3.6),.85,rc,tx);else gable(h,Math.min(D*.27,3.6),.8,rc,tx,c,'plain');if(r()<.62)porch(Math.min(5.6,(b.f?D:W)*.6),3.4,2.85,r()<.5?CONC:pick(ZINC),r()<.5?'conc':'zinc',r()<.5);kit(h)}
