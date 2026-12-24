// Working traffic lights at the four signalled junctions on Jalan Kodiang (positions and numbers from the map),
// and street lamps: tall steel ones around those junctions and along the built-up trunk road, short ones by landmarks.
const SIG={js:[],
  // main road green 17 s, amber 3, all red 2, side road green 11, amber 3, all red 2
  state(j,ph,t){const c=(t+j.o)%38;return ph===0?(c<17?2:c<20?1:0):(c>=22&&c<33?2:c>=33&&c<36?1:0)},
  // metres to a stop line that must be obeyed, or Infinity
  stop(x,z,dx,dz,v,t){for(const j of this.js){if(Math.abs(x-j.x)>110||Math.abs(z-j.z)>110)continue;for(const a of j.ap){if(a.dx*dx+a.dz*dz<.8)continue;const X=a.x-x,Z=a.z-z,f=X*a.dx+Z*a.dz,s=X*a.dz-Z*a.dx;if(f<.2||f>(v>15?85:46)||Math.abs(s)>a.hw+1.5)continue;const q=this.state(j,a.ph,t);if(q===0||q===1&&f>v*v/11)return f}}return Infinity},
  tick(t){for(const j of this.js)for(let p=0;p<2;p++){const q=this.state(j,p,t);j.m[p].forEach((m,i)=>m.color.setRGB(...(i===q?[[5.5,.28,.16],[5,2.2,.18],[.25,4.2,1.7]][i]:[[.16,.02,.02],[.14,.09,.02],[.02,.10,.06]][i])))}}};
const SIGP=[['KP34',1549,-2556],['KP33',3018,-1110],['KP32',4013,-291],['KP35',4279,37]];
function signalHead(flat,k,G,x,y,z,yaw,m){const bk=[.035,.037,.04],h=new Kit();h.b(flat,0,-.55,0,.36,1.12,.26,bk);h.b(flat,0,-.66,-.12,.62,1.34,.03,bk);for(const dy of[.32,0,-.32])h.add(flat,new THREE.CylinderGeometry(.135,.135,.2,16,1,true,Math.PI*.5,Math.PI),M4(0,dy,.22,Math.PI/2,0,0),bk);k.merge(h,M4(x,y,z,0,yaw,0));[.32,0,-.32].forEach((dy,i)=>{const a=new THREE.Mesh(sigDisc,m[i]);a.position.set(x+Math.sin(yaw)*.165,y+dy,z+Math.cos(yaw)*.165);a.rotation.y=yaw;G.add(a)})}
const sigDisc=new THREE.CircleGeometry(.12,18);
function signalsBuild(W,scene){const{flat}=W.km,gv=[.52,.56,.58];
  for(const[id,cx,cz]of SIGP){const j={id,x:cx,z:cz,o:cx%38,ap:[],m:[0,1].map(()=>[0,1,2].map(()=>new THREE.MeshBasicMaterial({color:0x111111})))},G=new THREE.Group(),k=new Kit(),n=new Kit();scene.add(G);W.sites.push({g:G,x:cx,z:cz,r:900});SIG.js.push(j);
    // every lane that enters the junction: where its road crosses a ring around the middle
    for(const s of W.segs){if(s.c>3)continue;for(const f of s.ow?[1]:[1,-1]){const L=s.len,ux=s.dx/L*f,uz=s.dz/L*f,ax=f>0?s.ax:s.ax+s.dx,az=f>0?s.az:s.az+s.dz,R=s.c===0?17:15,X=ax-cx,Z=az-cz,b=X*ux+Z*uz,c=X*X+Z*Z-R*R,D=b*b-c;if(D<=0)continue;const t=-b-Math.sqrt(D);if(t<0||t>=L)continue;const x=ax+ux*t,z=az+uz*t;if(j.ap.some(a=>a.dx*ux+a.dz*uz>.8&&Math.hypot(a.x-x,a.z-z)<5))continue;j.ap.push({x,z,dx:ux,dz:uz,hw:s.hw,ow:s.ow,ph:s.c===0?0:1})}}
    const free=(x,z,dx,dz)=>{for(let i=0;i<60;i++){const q=W.road(x,z,1);if((!q||q.e>.6)&&!W.bld(x,z,.4))return[x,z];x+=dz*.25;z-=dx*.25}return null};
    for(const a of j.ap){const lx=a.dz,lz=-a.dx,yaw=Math.atan2(-a.dx,-a.dz),Y=(x,z)=>W.ground(x,z).y; // left of travel
      // stop line over the lane that enters
      const w0=a.ow?-a.hw+.2:.15,w1=a.hw-.2,N=8;for(let i=0;i<N;i++){const P=(t,b)=>{const u=lerp(w0,w1,t),x=a.x+lx*u+a.dx*b,z=a.z+lz*u+a.dz*b;return[x,Y(x,z)+.03,z]};n.q(flat,P(i/N,0),P((i+1)/N,0),P((i+1)/N,.38),P(i/N,.38),[.84,.84,.80])}
      const p=free(a.x+lx*(a.hw+.5),a.z+lz*(a.hw+.5),a.dx,a.dz);if(!p)continue;const y=W.H(p[0],p[1]),m=j.m[a.ph],big=a.ph===0;k.b(flat,p[0],y,p[1],.42,.14,.42,gv);
      if(big){const s=1;k.taper(flat,[[p[0],y,p[1]],[p[0],y+4.6,p[1]],[p[0]-lx*.25,y+6.1,p[1]-lz*.25],[p[0]-lx*1.2,y+6.6,p[1]-lz*1.2],[p[0]-lx*2.6,y+6.3,p[1]-lz*2.6],[p[0]-lx*3.9,y+5.9,p[1]-lz*3.9]],.13,.06,gv,26,12);signalHead(flat,k,G,p[0]-lx*4,y+5.7,p[1]-lz*4,yaw,m)}else k.add(flat,new THREE.CylinderGeometry(.06,.07,3.6,10),M4(p[0],y+1.8,p[1]),gv);
      signalHead(flat,k,G,p[0]-a.dx*.24,y+3,p[1]-a.dz*.24,yaw,m)}
    k.into(G);n.into(G,true)}}
// ---- lamps. Two sizes, collected per chunk and drawn as instances
const SL={list:[],G:null};
function lampSpots(W){const A=SL.list,add=(x,z,a,big)=>{if(W.bld(x,z,.6)||A.some(o=>Math.hypot(o.x-x,o.z-z)<(big?24:17)))return false;const q=W.road(x,z,1),c=W.canal(x,z);if(q&&q.e<.45||c&&c.e<.6||W.paved(x,z)||BR.at(x,z)&&BR.at(x,z).d<9||SIGP.some(j=>j[0]==='KP32'&&Math.hypot(j[1]-x,j[2]-z)<26))return false;A.push({x,z,a,big,y:W.H(x,z)});return true};
  const town=(x,z)=>W.mask(x,z,0)>.3,lm=W.places.filter(p=>p.nb||'sxt'.includes(p.k)&&p.k!=='v');
  for(const s of W.segs){if(s.c>3||s.brg||s.len<4)continue;const near=SIGP.reduce((d,j)=>Math.min(d,Math.hypot(s.ax+s.dx/2-j[1],s.az+s.dz/2-j[2])),1e9);
    if(s.c===0){for(let t=6;t<s.len;t+=8){const x=s.ax+s.dx*t/s.len,z=s.az+s.dz*t/s.len,d=SIGP.reduce((m,j)=>Math.min(m,Math.hypot(x-j[1],z-j[2])),1e9);if(d>330&&!town(x,z))continue;const lx=s.dz/s.len,lz=-s.dx/s.len,o=s.hw+1.5,X=x+lx*o,Z=z+lz*o;if(A.some(q=>Math.hypot(q.x-X,q.z-Z)<34&&(q.x-X)*(lz)-(q.z-Z)*lx!==0&&q.s===s.nm))continue;add(X,Z,Math.atan2(-lx,-lz),true)}}
    else if(near>1e8)continue;
    else for(let t=3;t<s.len;t+=9){const x=s.ax+s.dx*t/s.len,z=s.az+s.dz*t/s.len;if(!lm.some(p=>Math.hypot(p.x-x,p.z-z)<110))continue;const side=((Math.round(x/40)+Math.round(z/40))&1)?1:-1,lx=side*s.dz/s.len,lz=-side*s.dx/s.len,o=s.hw+1.1,X=x+lx*o,Z=z+lz*o;if(A.some(q=>Math.hypot(q.x-X,q.z-Z)<29))continue;add(X,Z,Math.atan2(-lx,-lz),false)}}
  return A}
function lampsBuild(W){const ck=(x,z)=>Math.floor(x/CH)+','+Math.floor(z/CH),push=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])},{flat}=W.km,M=new Map();SL.map=M;for(const o of lampSpots(W))push(M,ck(o.x,o.z),o);
  const geo=big=>{const k=new Kit(),st=[.60,.63,.64];if(big){k.taper(flat,[[0,0,0],[0,6.6,0],[0,8.2,.35],[0,8.9,1.4],[0,9.05,2.6]],.11,.045,st,16,8);k.b(flat,0,0,0,.44,.16,.44,[.55,.55,.53]);k.b(flat,0,.5,.1,.13,.5,.05,[.45,.48,.5]);k.add(flat,new THREE.SphereGeometry(1,12,7),M4(0,9.06,2.85,0,0,0,.17,.08,.44),[.42,.45,.47])}
      else{k.taper(flat,[[0,0,0],[0,4.6,0],[0,5.35,.18],[0,5.62,.95]],.065,.03,[.22,.27,.26],12,8);k.b(flat,0,0,0,.30,.35,.30,[.20,.24,.23]);k.add(flat,new THREE.SphereGeometry(1,12,7),M4(0,5.60,1.15,0,0,0,.15,.07,.32),[.30,.34,.34])}
    const p=k.part(flat),g=new THREE.BufferGeometry();for(const[n,a,s]of[['position',p.p,3],['uv',p.u,2],['color',p.c,3],['normal',p.n,3]])g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));const l=new THREE.PlaneGeometry(.20,.52);l.rotateX(Math.PI/2);l.translate(0,big?8.97:5.52,big?2.88:1.16);
    const d=new THREE.PlaneGeometry(big?22:14,big?22:14);d.rotateX(-Math.PI/2);d.translate(0,0,big?3.2:1.4);return[g,l,d]};SL.g=[geo(false),geo(true)];
  const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),q=c.createRadialGradient(64,64,0,64,64,63);q.addColorStop(0,'rgba(255,214,150,.62)');q.addColorStop(.25,'rgba(255,205,135,.36)');q.addColorStop(.6,'rgba(255,195,120,.10)');q.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=q;c.fillRect(0,0,128,128);
  SL.pool=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,visible:false})}
function lampsChunk(W,key,grp){const L=SL.map&&SL.map.get(key);if(!L)return;for(const b of[0,1]){const l=L.filter(o=>+o.big===b);if(!l.length)continue;SL.g[b].forEach((g,n)=>{const I=new THREE.InstancedMesh(g,[W.km.flat,W.lampM,SL.pool][n],l.length);l.forEach((o,i)=>{let y=o.y;if(n===2){const f=b?3.2:1.4;y=Math.max(y,W.ground(o.x+Math.sin(o.a)*f,o.z+Math.cos(o.a)*f).y)+.05}I.setMatrixAt(i,M4(o.x,y,o.z,0,o.a,0))});I.frustumCulled=false;I.castShadow=n===0;I.renderOrder=n===2?3:0;grp.add(I)})}}
