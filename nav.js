// The way ahead. One planner serves auto ride, auto drive and the blue path on the road.
// It fixes a list of road nodes in advance, draws one smooth line through them on the left side of the road,
// and gives every point of that line a safe speed. Straight on has priority; a turn is taken only when it was
// asked for, when the set destination needs it, or when the road ahead is a dead end.
const NAV={W:null,n:null,i:0,free:true,sig:0,used:-1,pts:null,k:0,sh:0,want:0,end:false,key:'',dc:new Map(),
  X(i){return this.W.N[2*i]},Z(i){return this.W.N[2*i+1]},
  seg(a,b){const e=(this.W.adj.get(a)||[]).find(e=>e.n===b);return e&&e.s},
  // signed bend from prev-at to at-next: right is positive
  bend(p,a,b){const ux=this.X(a)-this.X(p),uz=this.Z(a)-this.Z(p),vx=this.X(b)-this.X(a),vz=this.Z(b)-this.Z(a);return Math.atan2(ux*vz-uz*vx,ux*vx+uz*vz)},
  out(i){return this.W.inside(this.X(i),this.Z(i))>this.lim-25},
  // does this way run out within 260 m?
  dead(at,to){const key=at*65536+to;let v=this.dc.get(key);if(v!==undefined)return v;v=true;const q=[[to,at,this.seg(at,to).len]],seen=new Set([at,to]);
    while(q.length){const[n,p,d]=q.pop();if(this.out(n))continue;if(d>260){v=false;break}for(const e of this.W.adj.get(n)||[])if(e.n!==p&&!(e.s.ow&&e.s.a!==n)){if(seen.has(e.n))continue;seen.add(e.n);q.push([e.n,n,d+e.s.len])}}
    this.dc.set(key,v);return v},
  ways(p,at){const L=(this.W.adj.get(at)||[]).filter(e=>e.n!==p&&!this.out(e.n));const ok=L.filter(e=>!(e.s.ow&&e.s.a!==at));return ok.length?ok:[]},
  next(p,at,sig){const f=this.seg(p,at),c=f?f.c:3,L=this.ways(p,at);let b=null,bs=1e9,t=null,ts=1e9;
    for(const e of L){const a=this.bend(p,at,e.n),m=Math.abs(a),s=m+(e.s.c>3&&c<=3?1.1:0)+Math.max(0,e.s.c-c)*.12-(f&&f.nm>=0&&e.s.nm===f.nm?.2:0)+(L.length>1&&this.dead(at,e.n)?1.7:0);if(s<bs){bs=s;b=e}
      if(sig&&L.length>1&&a*sig<-.4&&m<2.7&&e.s.c<5){const q=Math.abs(m-1.45);if(q<ts){ts=q;t=e}}}
    return t?{e:t,took:true}:b?{e:b}:null},
  // the road under the wheels and which way along it
  start(P,walk){const W=this.W,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),low=!!W.ground(P.x,P.z,P.y).under;let b=null,bs=1e9;W.RG.near(P.x,P.z,s=>{if(low&&s.brg)return;const q=segD(P.x,P.z,s),d=(fx*s.dx+fz*s.dz)/s.len,e=Math.max(0,q.d-s.hw),sc=e*1.1+(1-Math.abs(d))*2.4+(s.c>3?1:0)+(s.ow&&d<-.3&&!walk?2:0);if(e<26&&sc<bs){bs=sc;b={s,d,t:q.t}}},1);
    if(!b){const q=W.anyRoad(P.x,P.z);b={s:q.s,d:(fx*q.s.dx+fz*q.s.dz)/q.s.len,t:q.t}}const f=b.s.ow&&!walk?true:b.d>=0;return{s:b.s,f,d:b.d,t:b.t,a:f?b.s.a:b.s.b,b:f?b.s.b:b.s.a}},
  // nodes to a place, allowing for the way the rider faces: turning round costs something
  way(P,to,mode){const W=this.W,q=this.start(P,mode==='foot'),L=q.s.len,on=(q.f?1-q.t:q.t)*L,back=L-on,u=mode==='car'?170:mode==='foot'?0:45,opp=(q.f?q.d:-q.d)<-.3;const A=W.route(q.b,to,mode==='foot'),B=q.s.ow&&mode!=='foot'?null:W.route(q.a,to,mode==='foot');let r=null;const add=(o,p,c)=>{if(!o)return;if(o[1]===p)o=o.slice(1);else o.unshift(p);if(!r||c<r.cost)r={n:o,cost:c}};
    if(A)add(A,q.a,A.cost+on+(A[1]===q.a?u:0)+(opp?u:0));if(B)add(B,q.b,B.cost+back+(opp?0:u));if(r&&r.n.length<2)r.n=[q.a,q.b];return r&&r.n},
  clear(){this.n=null;this.pts=null;this.sig=0;this.used=-1;this.sh=this.want=0;this.end=false;this.key=''},
  follow(n){this.n=n;this.i=0;this.free=false;this.pts=null;this.sig=0;this.used=-1;this.end=false},
  roam(P){const q=this.start(P);this.n=[q.a,q.b];this.i=0;this.free=true;this.pts=null;this.used=-1;this.end=false;this.grow()},
  // keep 420 m of road decided
  grow(){const n=this.n;let d=0;for(let i=this.i;i<n.length-1;i++)d+=this.seg(n[i],n[i+1]).len;this.end=false;while(d<520&&n.length<900){const k=n.length,r=this.next(n[k-2],n[k-1],this.used<0?this.sig:0);if(!r){this.end=true;break}if(r.took)this.used=k-1;n.push(r.e.n);d+=r.e.s.len}
    if(this.i>60){const c=this.i-10;n.splice(0,c);this.i-=c;if(this.used>=0)this.used-=c;this.pts=null}},
  // turn left (1) or right (-1) at the first junction there is still room to slow down for; the other way cancels
  signal(s,v){if(!this.free||!this.n)return 0;if(this.sig&&this.sig!==s)s=0;if(this.sig===s)return s;this.sig=s;this.used=-1;const n=this.n;let d=-this.off(),need=v*v/6+7,i=this.i;for(;i<n.length-2;i++){d+=this.seg(n[i],n[i+1]).len;if(d>need)break}n.length=Math.min(n.length,i+2);this.grow();this.pts=null;return s},
  off(){return this.at||0},
  // metres already done of the current road piece
  along(P){const a=this.n[this.i],s=this.n.length>this.i+1&&this.seg(a,this.n[this.i+1]);if(!s)return 0;const q=segD(P.x,P.z,s);return this.at=(s.a===a?q.t:1-q.t)*s.len},
  // smooth line with speeds from the current road piece to about 260 m ahead
  build(P,o){const W=this.W,n=this.n,C=[],kl=s=>o.foot?s.hw*.72:o.car?Math.min(1.9,s.ow?s.hw*.46:Math.max(.85,s.hw-1.55)):Math.min(1.5,s.hw*.5);let i0=Math.max(0,this.i-2),d=-this.along(P);
    for(let i=i0;i<n.length-1&&d<300;i++){const s=this.seg(n[i],n[i+1]),L=s.len,f=s.a===n[i]?1:-1,dx=s.dx/L*f,dz=s.dz/L*f,k=kl(s);C.push({i,s,L,dx,dz,x:this.X(n[i])+dz*k,z:this.Z(n[i])-dx*k,ex:this.X(n[i+1])+dz*k,ez:this.Z(n[i+1])-dx*k});if(i>=this.i)d+=L}
    if(!C.length)return;const V=[{x:C[0].x,z:C[0].z,c:C[0]}];
    for(let j=1;j<C.length;j++){const a=C[j-1],b=C[j],cr=a.dx*b.dz-a.dz*b.dx;let x=(a.ex+b.x)/2,z=(a.ez+b.z)/2;if(Math.abs(cr)>.12){const t=((b.x-a.ex)*b.dz-(b.z-a.ez)*b.dx)/cr;if(Math.abs(t)<6){x=a.ex+a.dx*t;z=a.ez+a.dz*t}}V.push({x,z,c:b,th:Math.acos(clamp(a.dx*b.dx+a.dz*b.dz,-1,1))})}
    {const e=C[C.length-1];V.push({x:e.ex,z:e.ez,c:e})}
    // round the corners, then walk along in even steps
    const Q=[],put=(x,z,c)=>{const l=Q[Q.length-1];if(!l||Math.hypot(l.x-x,l.z-z)>.05)Q.push({x,z,c})};put(V[0].x,V[0].z,V[0].c);
    for(let j=1;j<V.length-1;j++){const p=V[j-1],v=V[j],q=V[j+1],l1=Math.hypot(v.x-p.x,v.z-p.z),l2=Math.hypot(q.x-v.x,q.z-v.z);if(l1<.01||l2<.01){put(v.x,v.z,v.c);continue}const cut=Math.min((o.car?6:4.5)*Math.tan(Math.min(v.th,2.4)/2),l1*.48,l2*.48);if(cut<.15){put(v.x,v.z,v.c);continue}const ax=v.x+(p.x-v.x)/l1*cut,az=v.z+(p.z-v.z)/l1*cut,bx=v.x+(q.x-v.x)/l2*cut,bz=v.z+(q.z-v.z)/l2*cut;for(let t=0;t<=8;t++){const u=t/8,w=1-u;put(ax*w*w+2*v.x*u*w+bx*u*u,az*w*w+2*v.z*u*w+bz*u*u,u<.5?p.c:v.c)}}
    {const v=V[V.length-1];put(v.x,v.z,v.c)}
    const R=[],ST=1.5;let carry=0;for(let j=1;j<Q.length;j++){const a=Q[j-1],b=Q[j],l=Math.hypot(b.x-a.x,b.z-a.z);let t=carry;for(;t<l;t+=ST)R.push({x:a.x+(b.x-a.x)*t/l,z:a.z+(b.z-a.z)*t/l,c:a.c});carry=t-l}
    if(R.length<4){const e=C[C.length-1];for(let j=R.length;j<4;j++)R.push({x:e.ex+e.dx*j*.4,z:e.ez+e.dz*j*.4,c:e})}
    // a running mean takes the last kinks out of closely spaced map points
    let S=R;const w=2;for(let r=0;r<2;r++)S=S.map((p,j)=>{const h=Math.min(w,j,S.length-1-j);let x=0,z=0;for(let q=-h;q<=h;q++){x+=S[j+q].x;z+=S[j+q].z}return{x:x/(2*h+1),z:z/(2*h+1),c:p.c}});
    let cut=S.findIndex((p,j)=>j>3&&W.inside(p.x,p.z)>this.lim-7);if(cut>0){S.length=cut}const last=cut>0||this.end&&C[C.length-1].i>=n.length-2||!this.free&&C[C.length-1].i>=n.length-2;
    let m=0;for(let j=0;j<S.length;j++){const p=S[j],a=S[Math.max(0,j-1)],b=S[Math.min(S.length-1,j+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;p.dx=(b.x-a.x)/l;p.dz=(b.z-a.z)/l;if(j)m+=Math.hypot(p.x-S[j-1].x,p.z-S[j-1].z);p.m=m}
    const lat=o.car?2.7:2.4;for(let j=0;j<S.length;j++){const a=S[Math.max(0,j-2)],b=S[Math.min(S.length-1,j+2)],t=Math.abs(Math.atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz)),l=Math.max(.5,b.m-a.m),c=S[j].c.s;S[j].r=t/l;S[j].v=Math.min(o.top(c),Math.max(o.car?2.7:2.6,Math.sqrt(lat/Math.max(1e-4,t/l))))}
    if(last){S[S.length-1].v=0}for(let j=S.length-2;j>=0;j--)S[j].v=Math.min(S[j].v,Math.sqrt(S[j+1].v**2+2*(o.car?3.2:2.4)*(S[j+1].m-S[j].m)));
    this.pts=S;this.last=last;this.tot=m;this.key=this.k0(o)},
  k0(o){return this.i+'|'+this.n.length+'|'+(o.car?1:o.foot?2:0)},
  // where we are on the line; builds it again when needed. Returns false when the line has been lost.
  track(P,o){if(!this.n)return false;if(this.free)this.grow();let S=this.pts,fresh=false;if(!S||this.mode!==(o.car?1:o.foot?2:0)){this.mode=o.car?1:o.foot?2:0;this.build(P,o);S=this.pts;this.k=0;fresh=true;if(!S)return false}
    const find=(a,b)=>{let k=a,bd=1e9;for(let j=a;j<=b&&j<S.length;j++){const p=S[j],d=Math.hypot(p.x-P.x,p.z-P.z)+(fresh?0:Math.abs(j-this.k)*.02);if(d<bd){bd=d;k=j}}this.k=k;this.d=bd};
    if(fresh){let e=S.length-1;while(e>0&&S[e].c.i>this.i+1)e--;find(0,e)}else find(Math.max(0,this.k-4),this.k+22);
    const i=S[this.k].c.i;this.i=Math.max(this.i,i);this.along(P);
    if(this.used>=0&&this.i>=this.used){const p=S[this.k];if(p.r<.03){this.sig=0;this.used=-1}}
    // rolled most of the way along the line: lay the next stretch
    if(!fresh&&!this.last&&this.tot-S[this.k].m<190){this.build(P,o);S=this.pts;fresh=true;let a=0,e=S.length-1;while(a<e&&S[a].c.i<this.i-1)a++;while(e>a&&S[e].c.i>this.i+1)e--;find(a,e);if(!S.length)return false}
    return this.d<(o.car?14:16)},
  p(m){const S=this.pts,j=clamp(this.k+Math.round(m/1.5),0,S.length-1);return S[j]},
  left(){return this.tot-this.pts[this.k].m},
  // next real turning: {m: metres, a: angle}
  turn(){const n=this.n;let d=-this.off();for(let i=this.i;i<n.length-2&&d<900;i++){d+=this.seg(n[i],n[i+1]).len;if((this.W.adj.get(n[i+1])||[]).length>2){const a=this.bend(n[i],n[i+1],n[i+2]);if(Math.abs(a)>.6)return{m:Math.max(0,d),a}}}return null},
  // blue path on the road
  N:44,mesh(){const N=this.N,g=new THREE.BufferGeometry(),c=new Float32Array(N*2*2),I=[];for(let i=0;i<N;i++){c.set([0,i/(N-1),1,i/(N-1)],i*4);if(i<N-1)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(c,2));g.setIndex(I);
    const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,uniforms:{k:{value:1},T:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 u;uniform float k,T;void main(){float e=abs(u.x-.5)*2.,edge=1.-smoothstep(.86,1.,e),rim=smoothstep(.70,.88,e),a=(.62+.3*rim)*edge*(1.-smoothstep(.62,1.,u.y))*smoothstep(0.,.04,u.y),w=smoothstep(.93,1.,1.-abs(fract(u.y*3.-T*.55)-.5)*2.*.9);vec3 c=mix(vec3(.030,.20,.95),vec3(.10,.42,1.),rim)+w*vec3(.05,.10,.10);gl_FragColor=vec4(c*k,a);}'});
    this.M=new THREE.Mesh(g,m);this.M.frustumCulled=false;this.M.visible=false;this.M.renderOrder=3;return this.M},
  draw(P,o,T,night){const M=this.M,S=this.pts;if(!o.show||!S||this.d>14){M.visible=false;return}M.visible=true;const A=M.geometry.attributes.position,a=A.array,N=this.N,len=Math.min(o.len,this.left()),w=o.w/2,m0=S[this.k].m;let j=this.k;
    const s0=S[this.k],lx=s0.dz,lz=-s0.dx,off=(P.x-s0.x)*lx+(P.z-s0.z)*lz,al=(P.x-s0.x)*s0.dx+(P.z-s0.z)*s0.dz;
    for(let i=0;i<N;i++){const m=m0+al+o.nose+(len-o.nose)*i/(N-1);while(j<S.length-2&&S[j+1].m<m)j++;const p=S[j],q=S[Math.min(j+1,S.length-1)],t=clamp((m-p.m)/((q.m-p.m)||1),0,1),f=Math.exp(-(m-m0)/(o.car?9:4)),sh=off*f+this.sh*(1-f),dx=p.dx+(q.dx-p.dx)*t,dz=p.dz+(q.dz-p.dz)*t,x=p.x+(q.x-p.x)*t+dz*sh,z=p.z+(q.z-p.z)*t-dx*sh;
      for(let u=0;u<2;u++){const e=u?w:-w,X=x+dz*e,Z=z-dx*e,b=i*6+u*3;a[b]=X;a[b+1]=this.W.segY(X,Z,p.c.s)+.07;a[b+2]=Z}}
    A.needsUpdate=true;M.material.uniforms.T.value=T;M.material.uniforms.k.value=night?.42:1}};
