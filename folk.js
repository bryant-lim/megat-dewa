// Villagers, baked from the same body shapes as the cyclist: one light skinned mesh each, dressed by vertex colour.
// Bones: 0 pelvis, 1 waist, 2 chest, 3 head, then upper arm, forearm, thigh, shin for the right side and the left.
const FK={};let folkMat=null,capG=null;
fetch('folk.json').then(r=>r.json()).then(D=>{for(const k in D){const m=D[k],n=m.n,g=partGeo(m);FK[k]={g,b:m.bind,q:bin(m.q,Uint8Array),n,base:g.attributes.color.array};g.computeBoundingSphere();g.boundingSphere.radius=1.3}}).catch(e=>console.warn('folk',e));
const FH=.958,pickOf=(r,a)=>a[r()*a.length|0];
function villager(r){const ks=Object.keys(FK);if(!ks.length)return null;const u=r(),k=u<.28?'m':u<.52?'s':u<.72?'w':'k',F=FK[k];if(!F)return null;
  if(!folkMat){folkMat=[LITE?new THREE.MeshLambertMaterial({vertexColors:true,skinning:true}):bodyMat('cloth',0xffffff,true)];const p=[];for(const[a,y]of[[.0795,.0],[.0805,.075],[.076,.090],[.0,.094]])p.push(new THREE.Vector2(a,y));capG=new THREE.LatheGeometry(p,22)}
  const old=r()<.3,sk=RGB(pickOf(r,[0xa9785a,0x8f6246,0xc09472,0x7a5038,0xb58565])),top=RGB(pickOf(r,k==='k'?[0x6d3b55,0x2f5a63,0x8a4a3a,0x43597d,0x4f6b4d,0xa77f3c,0x7b6a94]:[0x46688a,0x8c3f35,0xd3cfc2,0x3f6650,0x6b4b76,0xb08c46,0x2c3a48,0xa9b9bb,0xc56f4a,0x20262c])),
    bot=k==='k'?(r()<.6?top.map(v=>v*.82):RGB(0x3a3340)):RGB(pickOf(r,k==='s'?[0x5a5e4e,0x33425c,0x6d6250,0x26292d]:[0x2b3440,0x4a4338,0x565a62,0x232628])),hair=k==='k'?RGB(pickOf(r,[0xe2dccf,0x7f5f6b,0x35404c,0x98a792,0xc49a8a,0x4b3a55])):old?RGB(0x9a9a98):RGB(0x231a16),shoe=RGB(pickOf(r,[0x2b2420,0x4b3626,0x2a333d,0x6e6f70])),dull=(c,k)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return c.map(v=>lerp(l,v,k)*.94)},T=[dull(top,.62),dull(bot,.7),sk,dull(hair,.7),[1,1,1],shoe];
  const g=F.g.clone?new THREE.BufferGeometry():null;for(const a of['position','normal','skinIndex','skinWeight'])g.setAttribute(a,F.g.attributes[a]);g.setIndex(F.g.index);g.boundingSphere=F.g.boundingSphere;const C=new Float32Array(F.n*3),pt=k==='k'?r()*6:0;
  const P=F.g.attributes.position.array;for(let i=0;i<F.n;i++){const t=T[F.q[i]],b=F.base;let w=1;if(k==='k'&&F.q[i]<2){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];w=.93+.16*Math.sin(y*38+pt)*Math.sin(Math.atan2(x,z)*11+pt)}for(let c=0;c<3;c++)C[i*3+c]=b[i*3+c]*t[c]*w}
  g.setAttribute('color',new THREE.BufferAttribute(C,3));
  const B=[],bn=(p,x,y,z)=>{const o=new THREE.Bone();o.position.set(x,y,z);if(p>=0)B[p].add(o);B.push(o);return o};bn(-1,0,0,0);bn(0,0,.10,0);bn(1,0,.16,0);bn(2,0,.24,0);for(const s of['R','L']){const q=F.b[s],o=B.length;bn(2,q.sh[0],q.sh[1]-.26,q.sh[2]);bn(o,q.el[0]-q.sh[0],q.el[1]-q.sh[1],q.el[2]-q.sh[2]);bn(0,...q.hp);bn(o+2,q.kn[0]-q.hp[0],q.kn[1]-q.hp[1],q.kn[2]-q.hp[2])}
  const o=new THREE.SkinnedMesh(g,folkMat[0]),G=new THREE.Group();o.add(B[0]);o.position.y=FH;G.add(o);G.updateMatrixWorld(true);o.bind(new THREE.Skeleton(B));o.castShadow=true;
  if(k==='m'&&r()<.42){const c=new THREE.Mesh(capG,r()<.5?new THREE.MeshLambertMaterial({color:0x17181c}):new THREE.MeshLambertMaterial({color:0xe6e2d8}));c.scale.set(1.17,1.1,1.34);c.position.set(0,.158,.006);c.rotation.x=-.06;B[3].add(c)}
  G.scale.setScalar((k==='w'||k==='k'?.95:1)*(.96+r()*.07));if(old)G.scale.y*=.97;const st=r()*4|0,bow=old?.09:.02;
  // ph: walking phase, v: speed, t: clock
  G.walk=(ph,v,t)=>{const A=v?clamp(v*.36,.2,.52)*(k==='k'?.62:1):0,s=Math.sin(ph),c=Math.cos(ph);for(const[i,d]of[[4,1],[8,-1]]){const S=s*d,Cc=c*d;B[i+2].rotation.x=v?A*S+.04:0;B[i+3].rotation.x=v?-(.10+Math.max(0,Cc)*A*(k==='k'?1.1:1.9)):-.01;B[i].rotation.set(v?-A*.85*S:.03*Math.sin(t*1.1+i),0,-d*.07);B[i+1].rotation.x=v?.22+Math.max(0,-S)*A*.5:.12}
    if(!v&&st===1){B[4].rotation.set(.45,0,.16);B[5].rotation.set(1.75,0,.35)}else if(!v&&st===2){B[8].rotation.set(-.35,0,-.62);B[9].rotation.set(.9,.0,1.45)}
    B[0].position.y=v?-.018*A*2+.022*A*Math.abs(c)*2-.03*A:0;B[0].rotation.y=v?-.10*A*2*s*.5:0;B[1].rotation.set(-bow-(v?.03:0),v?.14*A*s:0,0);B[2].rotation.set(-bow,0,0);B[3].rotation.set(bow*1.4,v?.05*Math.sin(t*.7+st):.35*Math.sin(t*.35+st*2),0)};
  G.walk(0,0,0);G.stride=k==='k'?6.4:4.3;G.free=()=>{g.dispose();if(o.skeleton.dispose)o.skeleton.dispose()};return G}
