// Menara Alor Setar on the southern skyline. It stands 22.6 km from the K106 bridge, across the open padi, so it is only seen from there on a clear day.
// Position and height (165.5 m) from OpenStreetMap. True direction; drawn 2.6 times its real size, as a screen shows far things much smaller than the eye does.
const MENARA=(()=>{const X=5026,Z=23429,BIG=2.6;let m=null,u=null;
  return{
    // the open strip of land you look down from the crown of the bridge: no tall trees are planted in it
    line(x,z,far){const c=this.at||(this.at=BR.pos(BR.mc,0)),L=Math.hypot(X-c[0],Z-c[1]),ux=(X-c[0])/L,uz=(Z-c[1])/L,dx=x-c[0],dz=z-c[1],a=dx*ux+dz*uz;return a>5&&a<(far?1700:950)&&Math.abs(dx*uz-dz*ux)<(far?48:26)},
    build(scene){
      // the real tower's outline, in metres: a slim shaft inside four splayed legs that draw in at a ring, then open out to carry the stepped pod
      const P=[],N=[],K=[],put=(k,g,M)=>{const q=g.index?g.toNonIndexed():g;if(M)q.applyMatrix4(M);P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array);for(let i=0;i<q.attributes.position.count;i++)K.push(k)},
        ring=(k,r1,y1,r2,y2,n)=>put(k,new THREE.CylinderGeometry(r2,r1,Math.max(.02,y2-y1),n||32,1,true),new THREE.Matrix4().makeTranslation(0,(y1+y2)/2,0)),rod=(k,a,b,r,n)=>put(k,rodG(v3(...a),v3(...b),r,n||5));
      const TURN=.62;// kinds: 0 white concrete, 1 glass, 2 steel, 3 the shaft, which stands in the shade of the pod, 4 trees
      {const g=new THREE.PlaneGeometry(520,44),a=Math.atan2(1500-X,1050-Z)-TURN;g.applyMatrix4(new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0,4,23)));put(4,g)}/* the park trees round its foot */
      ring(3,4.5,-20,4.5,80,20);for(let i=0;i<4;i++){const a=i*Math.PI/2+.35;put(1,new THREE.BoxGeometry(1.5,76,.5),new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0,40,4.4)))}
      for(const[k,r1,y1,r2,y2]of[[0,4,27,8.6,28.2],[1,8,28.2,8,31],[0,8,31,10.6,31.2],[0,10.6,31.2,10.6,32.6],[0,10.6,32.6,4,32.8]])ring(k,r1,y1,r2,y2);
      for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,L=[[19.5,-14],[17,0],[14.2,17],[11.8,34],[9.8,51],[8.6,69],[11.2,79],[14.6,90],[18.6,101.5]].map(([r,y])=>v3(Math.cos(a)*r,y,Math.sin(a)*r));put(0,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L),30,1.75,8))}
      for(const[k,r1,y1,r2,y2]of[[0,7.6,67.8,9.5,67.8],[0,9.5,67.8,9.5,69.8],[0,9.5,69.8,7.6,69.8],
        [0,4.1,75,8.4,79],[0,8.4,79,8.6,80.6],[1,8.4,80.6,10.2,84],[0,10.2,84,12.6,84.2],[0,12.6,84.2,12.8,86],[1,12.2,86,13.6,89.4],[0,13.6,89.4,15.3,89.6],[0,15.3,89.6,15.5,91.4],[1,14.9,91.4,16.4,94.9],[0,16.4,94.9,17.8,95.1],[0,17.8,95.1,18.1,97],[1,17.5,97,18.6,100.2],[0,18.6,100.2,19.8,100.4],[0,19.8,100.4,19.8,102.3],[0,19.8,102.3,13.2,103.4],
        [1,13.2,103.4,13.4,106.8],[0,13.4,106.8,14.4,107],[0,14.4,107,14.4,108.3],[0,14.4,108.3,8.2,109],[2,8.2,109,8.2,111.6],[0,8.2,111.6,9.2,111.8],[0,9.2,111.8,9.2,112.6],[0,9.2,112.6,5,113.4],[2,5,113.4,3.4,120],[0,3.4,120,4.4,120.2],[0,4.4,120.2,4.4,121],[0,4.4,121,1,121.1]])ring(k,r1,y1,r2,y2);
      for(const[a,r,y,s]of[[.3,5.6,117,1.7],[2.2,5.4,118.5,1.9],[3.9,5.2,116,1.6],[5.2,5.8,122.5,1.5]]){const c=[Math.cos(a)*r,y,Math.sin(a)*r];rod(2,[0,y-1,0],c,.3);put(2,new THREE.SphereGeometry(s,10,7),new THREE.Matrix4().makeTranslation(...c))}
      // lattice mast
      const hw=y=>2.3-(y-121)/31*1.35,C=[[1,1],[1,-1],[-1,-1],[-1,1]],at=(i,y)=>[C[i%4][0]*hw(y),y,C[i%4][1]*hw(y)];for(let y=121,h=5;y<151.9;y+=h,h*=.9){const t=Math.min(152,y+h);for(let i=0;i<4;i++){rod(2,at(i,y),at(i,t),.26,4);rod(2,at(i,t),at(i+1,t),.17,4);rod(2,at(i,y),at(i+1,t),.17,4);rod(2,at(i+1,y),at(i,t),.17,4)}if(t>=152)break}
      ring(2,.42,121,.42,160,6);ring(2,.42,160,.2,165.5,6);
      const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));G.setAttribute('k',new THREE.Float32BufferAttribute(K,1));
      u={hz:{value:new THREE.Color()},sn:{value:new V3(0,1,0)},sc:{value:new THREE.Color()},dy:{value:1},cl:{value:1},tt:{value:0}};
      m=new THREE.Mesh(G,new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,uniforms:u,
        // so far off, the depth buffer cannot tell the legs from the shaft: spread the tower's own depth over the room that is left behind it
        vertexShader:`attribute float k;varying vec3 n,q;varying float vk;void main(){n=normalize(mat3(modelMatrix)*normal);q=position;vk=k;vec4 p=modelViewMatrix*vec4(position,1.),c=modelViewMatrix*vec4(0.,80.,0.,1.);gl_Position=projectionMatrix*p;vec4 e=projectionMatrix*c;float b=e.z/e.w,s=length(modelMatrix[0].xyz)*24.;gl_Position.z=(b-clamp((p.z-c.z)/s,-1.,1.)*.45*(1.-b))*gl_Position.w;}`,
        fragmentShader:`uniform vec3 hz,sn,sc;uniform float dy,cl,tt;varying vec3 n,q;varying float vk;float w(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*12.99)*4375.),fract(sin((i+1.)*12.99)*4375.),f);}void main(){vec3 h=pow(hz,vec3(2.2)),f=normalize(n);if(!gl_FrontFacing)f=-f;float l=max(dot(f,sn),0.),y=q.y,gl=step(.5,vk)*step(vk,1.5),st=step(1.5,vk)*step(vk,2.5),sh=step(2.5,vk)*step(vk,3.5),tr=step(3.5,vk);
vec3 a=mix(vec3(.74,.75,.80),vec3(.13,.17,.24),gl);a=mix(a,vec3(.40,.42,.47),st);a*=1.-.40*sh*smoothstep(20.,76.,y);
// a line of trees round its foot, cut out of one flat strip: crowns on top, thinning out to both sides
float tx=0.,tf=1.;if(tr>.5){tx=length(q.xz)*sign(q.x);float e=1.-smoothstep(90.,250.,abs(tx)),bu=fract(tx*.071+w(tx*.05)),cr=sqrt(max(0.,1.-pow(bu*2.-1.,2.)));tf=e;if(e<.01||y>(2.+9.*w(tx*.045+3.)*e+5.*e*cr+1.6*w(tx*.9))*(.25+.75*e))discard;f=vec3(0.,1.,0.);l=.3;a=vec3(.16,.24,.13)*(.75+.5*w(tx*.4+y*.6));}
// window posts
float an=atan(q.z,q.x),po=smoothstep(.80,.92,abs(fract(an*6.366)-.5)*2.)*gl*step(78.,y);a=mix(a,vec3(.55,.56,.60),po);
vec3 b=a*(h*(.30+.16*f.y)*mix(.55,1.,dy)+sc*.20*l),c=mix(h,b,cl*mix(.93,mix(.35,.72,smoothstep(-6.,8.,y))*tf,tr));
float nt=1.-dy;c+=cl*nt*(vec3(1.,.78,.48)*(gl*(1.-po)*step(78.,y)*.62+(1.-gl)*(1.-st)*(1.-tr)*(.05+.10*smoothstep(0.,1.,-f.y)))+vec3(3.,.10,.04)*step(162.5,y)*step(.5,fract(tt*.6)));gl_FragColor=vec4(c,1.);}`}));
      m.rotation.y=TURN;
      m.matrixAutoUpdate=true;scene.add(m)},
    // keeps its true bearing from wherever you stand, drawn in by the same rule as the far hills, so Gunung Jerai stays behind it
    tick(cam,h,rain,T){if(!m)return;const dx=X-cam.position.x,dz=Z-cam.position.z,d=Math.hypot(dx,dz),k=(5000+3300*(1-Math.exp(-(d-5000)/14000)))/d;m.position.set(cam.position.x+dx*k,cam.position.y*(1-k)-12*k,cam.position.z+dz*k);m.scale.setScalar(k*BIG);u.hz.value.copy(h.hz.value);u.sn.value.copy(h.sn.value);u.sc.value.copy(h.sc.value);u.dy.value=h.dy.value;u.tt.value=T;u.cl.value=Math.max(0,1-rain*2.2);m.visible=u.cl.value>0},
    // brown viewpoint board on the southern wall at the crown, readable from both directions; the arrow points to the tower
    board(W,scene){const{mt,flat}=W.km,k=BR.mc+9,a=BR.pos(k,1),b=BR.pos(k,-1),s=a[1]>b[1]?1:-1,p=BR.pos(k,s*(BR.w+.35)),dx=p[3],dz=-p[2],c=BR.pos(k,1.5),y=W.ground(c[0],c[1],99).y,G=new THREE.Group(),q=new Kit(),st=[.62,.64,.66],w=3.3,h=1.85,cy=3.45,ox=dx<0?.75:-.75;/* leans away from the traffic */
      G.position.set(p[0],y,p[1]);G.rotation.y=Math.atan2(dx,dz);
      for(const x of[-.35,.35])q.add(flat,new THREE.CylinderGeometry(.05,.05,cy-h/2-1.3,10),M4(x+ox*.35,(cy-h/2+1.4)/2,0),st);
      q.b(flat,ox*.35,1.5,0,1,.05,.36,st);q.b(flat,ox,cy-h/2,0,w,h,.12,[.30,.31,.32]);
      const face=right=>canvasTex(1080,600,(g,W2,H2)=>{const F='Overpass,Outfit,Arial,sans-serif',X=right?0:210;g.fillStyle='#f4f1ea';g.fillRect(0,0,W2,H2);g.fillStyle='#6b3a1c';g.beginPath();g.moveTo(14,14);g.lineTo(W2-14,14);g.lineTo(W2-14,H2-14);g.lineTo(14,H2-14);g.fill();
        g.fillStyle='#f4f1ea';g.textBaseline='alphabetic';g.textAlign='left';const t=(s,x,y,px,wt,m)=>{g.font=`${wt} ${px}px ${F}`;g.fillText(s,x,y,m)};
        t('VIEWPOINT',X+205,124,84,700,600);t('Menara',X+205,262,140,900,620);t('Alor Setar',X+205,402,140,900,620);t('22 km',X+205,546,118,900);
        // the tower
        g.save();g.translate(X+118,0);const pl=(...q)=>{g.beginPath();for(let i=0;i<q.length;i+=2)g.lineTo(q[i],q[i+1]);g.fill()};g.strokeStyle='#f4f1ea';g.lineWidth=11;pl(-3,60,3,60,9,176,-9,176);pl(-22,176,22,176,24,196,-24,196);pl(-44,200,44,200,46,214,-46,214);pl(-62,218,62,218,56,244,-56,244);pl(-54,250,54,250,46,274,-46,274);pl(-44,280,44,280,28,304,-28,304);g.fillRect(-10,304,20,236);g.fillRect(-28,342,56,12);
        for(const k of[-1,1]){g.beginPath();g.moveTo(k*54,236);g.quadraticCurveTo(k*26,320,k*25,352);g.quadraticCurveTo(k*30,440,k*50,540);g.stroke()}g.fillRect(-34,452,68,10);g.restore();
        // the arrow, towards the south
        g.save();g.translate(right?958:122,300);if(!right)g.scale(-1,1);g.beginPath();g.moveTo(-78,-24);g.lineTo(6,-24);g.lineTo(6,-74);g.lineTo(88,0);g.lineTo(6,74);g.lineTo(6,24);g.lineTo(-78,24);g.fill();g.restore()});
      for(const f of[-1,1]){const tx=face((f<0)===(dx>0)),m=new THREE.Mesh(new THREE.PlaneGeometry(w-.02,h-.02),new THREE.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.24}));m.position.set(ox,cy,f*.066);if(f<0)m.rotation.y=Math.PI;G.add(m)}
      q.into(G);scene.add(G);W.sites.push({g:G,x:p[0],z:p[1],r:700})},
    // the stopping place on the crown: left lane heading south, looking at the tower
    place(W){const yw=k=>{const p=BR.pos(k,0),q=BR.pos(k+8,0);return Math.atan2(p[0]-q[0],p[1]-q[1])},f=Math.cos(yw(BR.mc-8))<0?1:-1,at=k=>{const p=BR.pos(k,1.5),q=BR.pos(k,-1.5),y=yw(k-4)+(f>0?0:Math.PI),L=[-Math.cos(y),Math.sin(y)];return((p[0]-q[0])*L[0]+(p[1]-q[1])*L[1]>0?p:q).slice(0,2).concat(y)},st=at(BR.mc-11*f);
      W.places.push({n:'Alor Setar Tower viewpoint',k:'x',x:st[0],z:st[1],st,look:Math.atan2(st[0]-X,st[1]-Z),top:14.5,nb:true,br:true})},
    get seen(){return !!m&&m.visible},
    // a point on the tower, by its height in metres, as a direction to look in
    at3(o,h){return o.set(X,BIG*h-12,Z)},
    // the viewpoint for the close look: just past the southern parapet at the crown
    eye(o,W){const a=BR.pos(BR.mc,BR.w+1.1),b=BR.pos(BR.mc,-BR.w-1.1),p=a[1]>b[1]?a:b,c=BR.pos(BR.mc,1.5);return o.set(p[0],W.ground(c[0],c[1],99).y+2.4,p[1])}}})();
