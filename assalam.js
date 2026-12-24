// Masjid Jame' Assalam Megat Dewa, modelled by eye on its mapped footprint. Local metres: +z is the entrance side, away from Mecca.
const MJ={x:1264.2,z:1366.3,fx:.933,fz:.361};MJ.to=(X,Z)=>{const a=X-MJ.x,b=Z-MJ.z;return[a*MJ.fz-b*MJ.fx,a*MJ.fx+b*MJ.fz]};
function mjPrep(W){for(const q of W.buildings)if(Math.hypot(q.x-MJ.x,q.z-MJ.z)<45)q.k=9;const o=W.wshopKeep;W.wshopKeep=(x,z)=>{if(o(x,z))return true;if(Math.abs(x-MJ.x)>70||Math.abs(z-MJ.z)>70)return false;const[u,v]=MJ.to(x,z);return u>-35&&u<39&&v>-39&&v<45}}
function assalam(W,scene){const G=new THREE.Group();G.position.set(MJ.x,W.H(MJ.x,MJ.z)+.16,MJ.z);G.rotation.y=Math.atan2(MJ.fx,MJ.fz);scene.add(G);
  const m=new Bld(),w=[.97,.97,.96],ow=[.90,.90,.89],dk=[.20,.205,.22],rf=[.37,.42,.41],gl=[.10,.13,.15];
  // hip roof between two rectangles, dark ribbed sheet with a white fascia under the eave
  const hip=(cx,cz,a,b,y0,c,d,y1,col,fa)=>{const E=[[-a,b],[a,b],[a,-b],[-a,-b]],T=[[-c,d],[c,d],[c,-d],[-c,-d]];for(let i=0;i<4;i++){const j=(i+1)%4,L=i%2?2*b:2*a,n=Math.max(2,Math.round(L/3.2));for(let k=0;k<n;k++){const f=(A,t)=>[lerp(A[i][0],A[j][0],t)+cx,lerp(A[i][1],A[j][1],t)+cz],p=f(E,k/n),q=f(E,(k+1)/n),r=f(T,(k+1)/n),s=f(T,k/n),v=.94+.06*((k*5+i)%3);m.quad([p[0],y0,p[1]],[q[0],y0,q[1]],[r[0],y1,r[1]],[s[0],y1,s[1]],col.map(x=>x*v),cell('zinc'))}}m.b(cx,y0-fa,cz,2*a,fa+.02,2*b,'plain',w,6)};
  // slab canopy: thin flat roof with a deep white edge on dark posts
  const can=(cx,cz,a,b,h)=>{m.b(cx,h,cz,2*a,.75,2*b,'plain',w,5);m.b(cx,h+.75,cz,2*a+.5,.16,2*b+.5,'plain',ow,6)},post=(x,z,h)=>m.b(x,0,z,.42,h,.42,'plain',dk);
  // plinth and prayer hall
  m.b(0,-.3,0,40,.62,35,'conc',[.82,.81,.78],3);m.b(3,-.3,27,53,.56,18,'conc',[.82,.81,.78],3);
  const X=16.4,Zz=14.2;m.b(0,.3,-17.15,38,8.3,.5,'plain',w,4);m.b(0,8.6,-17.15,38.4,.3,.9,'plain',ow,6);for(const x of[-17.05,17.05])m.b(x*1.1,.3,-15.6,.5,8.3,3.2,'plain',w,4);for(const[x,q]of[[-11,2],[-3.6,3],[3.9,3],[11.4,2]]){for(const e of[-1,1])m.b(x+e*(q*.55+.25),.5,-17.44,.26,7.4,.10,'plain',dk);for(let i=0;i<q;i++){const X2=x+(i-(q-1)/2)*1.1;m.b(X2,5.6,-17.42,.86,1.3,.08,'nako',gl);m.b(X2,1.7,-17.42,.86,1.5,.08,'nako',gl)}}for(const[sx,sz,L]of[[0,1,X],[0,-1,X],[1,0,Zz],[-1,0,Zz]]){const n=Math.round(L*2/4.7),st=2*L/n;for(let i=0;i<n;i++){const t=-L+(i+.5)*st,P=(o,d)=>sx?[sx*(X+d),sz*o+t+o*0]:[t,sz*(Zz+d)];const[x,z]=P(0,0),dw=sx?.4:st*.62,dd=sx?st*.62:.4;m.b(x,.3,z,dw,6,dd,'plain',w,3.2);m.b(sx?sx*(X-.25):t,.3,sx?t:sz*(Zz-.25),sx?.1:st,5.4,sx?st:.1,'nako',gl)}}
  for(const x of[-1,1])for(let i=0;i<=6;i++){post(x*18.6,-16+i*5.33,6.1);if(i<6)post(-15.5+i*6.2,x*16.3,6.1)}
  hip(0,0,20,17.6,6.9,13.4,11.6,9.1,rf,.75);
  // clerestory with its band of windows, upper roof and the dark cap under the dome
  m.b(0,8.8,0,26.6,2.5,23,'plain',w,6);for(const s of[-1,1]){for(let i=0;i<4;i++)m.b((i-1.5)*6.3,9.75,s*11.52,5.6,.85,.06,'nako',[.42,.55,.58],2.8);for(let i=0;i<3;i++)m.b(s*13.32,9.75,(i-1)*7.2,.06,.85,6.4,'nako',[.42,.55,.58],2.8)}
  hip(0,0,15.6,13.8,11.4,6.6,6.2,14.1,rf,.34);m.b(0,14.05,0,12.4,.55,11.8,'plain',rf,4);m.b(0,14.6,0,14.4,.22,13.6,'zinc',rf.map(v=>v*.9),4);
  // front arcade: white panels leaning between dark posts, canopies of stepped height
  can(3,28.6,26.3,8,4.55);can(-16.5,37,7.6,3.4,3.9);can(20,37,8.6,3.4,3.9);can(0,18.5,20,3,5.1);
  for(const x of[-22.4,-16.4,-10.4,-4.4,1.6,7.6,13.6,19.6,25.6,28.4]){post(x,36,x<-9||x>11?3.9:4.55);post(x,21.4,4.55)}for(const x of[-23.6,-17,-10,12.2,20,28])post(x,39.8,3.9);for(const z of[25,29.5,33])for(const x of[-22.6,28.6])post(x,z,4.55);
  for(const x of[-19.6,-7.4,-1.4,10.6,22.6])m.quad([x-1.9,.25,35.7],[x+1.9,.25,35.7],[x+1.35,4.55,35.2],[x-1.35,4.55,35.2],w,cell('plain'));for(const[x,L]of[[-16.5,9],[21,11]]){m.b(x,.25,31.4,L,4.3,.3,'plain',ow,3);m.b(x,.25,27.4,L,4.3,.3,'plain',ow,3);m.b(x,.25,36.8,L*.7,1.05,.25,'plain',w,3)}
  hip(3,26,10,5.4,5.5,5.6,1.2,7.3,rf,.3);
  // square minarets edged in dark trim
  const mina=(x,z)=>{const shaft=(y,h,s)=>{m.b(x,y,z,s,h,s,'plain',w,3.4);const e=s/2,t=.24;for(const a of[-1,1])for(const b of[-1,1])m.b(x+a*(e-t/2+.03),y,z+b*(e-t/2+.03),t,h,t,'plain',dk);for(const yy of[y+h-.26,y])for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]])m.b(x+a*(e+.0),yy,z+b*(e+.0),a?.07:s,.26,a?s:.07,'plain',dk)};shaft(0,14.2,4.1);m.b(x,14.2,z,4.7,.34,4.7,'plain',w);shaft(14.54,9.2,3.25);for(const[a,b]of[[0,1],[0,-1],[1,0],[-1,0]])for(const e of[-.62,.62]){m.b(x+a*1.63+(a?0:e),16.4,z+b*1.63+(b?0:e),a?.06:.72,4.6,a?.72:.06,'nako',[.16,.19,.21]);m.b(x+a*2.06+(a?0:e*1.15),6.4,z+b*2.06+(b?0:e*1.15),a?.06:.62,5.6,a?.62:.06,'plain',dk)};m.b(x,23.74,z,3.9,.32,3.9,'plain',w)};
  mina(-19,-15.4);mina(19,-15.4);
  // water tanks on the flat roofs
  const v=new Mesh3();for(const[x,z]of[[-21,37],[-18.6,37],[17,37],[19.6,37]]){v.add(new THREE.CylinderGeometry(.72,.62,1.35,20),M4(x,5.5,z),[.035,.035,.04]);v.add(new THREE.CylinderGeometry(.3,.74,.2,20),M4(x,6.26,z),[.05,.05,.055])}
  G.add(m.mesh());
  // domes, minaret heads and crescents
  const wm=new THREE.MeshPhongMaterial({color:0xf3f4f4,specular:0x3a3d40,shininess:46,envMap:ENV,combine:THREE.MixOperation,reflectivity:.05,side:THREE.DoubleSide}),put=(g,x,y,z,mt)=>{const o=new THREE.Mesh(g,mt||wm);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o},lat=(P,n)=>new THREE.LatheGeometry(P.map(p=>new THREE.Vector2(p[0],p[1])),n||48);
  const dome=(x,y,z,r)=>{const P=[[r*1.05,0],[r*1.05,r*.07],[r*.985,r*.07]];for(let i=0;i<=18;i++){const a=-.10+(Math.PI/2+.10)*i/18;P.push([r*Math.cos(a)*(1+.02*Math.sin(a*2)),r*.17+r*Math.sin(a)*1.03])}put(lat(P),x,y,z);const t=y+r*1.19,k=Math.max(.36,r/5.3);put(lat([[.34*k,0],[.30*k,.25*k],[.12*k,.5*k],[.10*k,1.5*k],[.20*k,1.72*k],[.06*k,1.95*k],[.045*k,2.5*k]],14),x,t-.06,z);const c=put(new THREE.TorusGeometry(.40*k,.075*k,8,24,TAU*.8),x,t+2.86*k,z);c.rotation.z=Math.PI/2+TAU*.1};
  dome(0,14.8,0,5.35);for(const[x,z,h]of[[-19.5,32,5.45],[-9.5,34,5.45],[14.5,34,5.45],[25.5,32,5.45]])dome(x,h,z,2.45);
  for(const x of[-19,19]){put(lat([[.98,0],[.98,1.7],[1.05,1.75]],24),x,24.0,-15.4);const h=put(new THREE.CylinderGeometry(1.52,1.02,1.5,8,1).toNonIndexed(),x,26.5,-15.4,new THREE.MeshPhongMaterial({color:0xc9cdd0,specular:0x222222,flatShading:true}));h.rotation.y=.39;const s=put(new THREE.ConeGeometry(1.54,5,8,1).toNonIndexed(),x,29.75,-15.4,new THREE.MeshPhongMaterial({color:0xf3f4f4,specular:0x333333,flatShading:true}));s.rotation.y=.39}
  // forecourt
  const g=new THREE.PlaneGeometry(74,84).rotateX(-Math.PI/2),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*18,u.getY(i)*21);const y=new THREE.Mesh(g,paveMat);y.position.set(2,.02,3);y.receiveShadow=true;G.add(y)}
