// Menara Alor Setar on the southern skyline. It stands 22.6 km from the K106 bridge, across the open padi, so it is only seen from there on a clear day.
// Position and height (165.5 m) from OpenStreetMap. True direction; drawn 2.6 times its real size, as a screen shows far things much smaller than the eye does.
const MENARA=(()=>{const X=5026,Z=23429,BIG=2.6;let m=null,u=null;
  return{
    // the open strip of land you look down from the crown of the bridge: no tall trees are planted in it
    line(x,z,far){const c=this.at||(this.at=BR.pos(BR.mc,0)),L=Math.hypot(X-c[0],Z-c[1]),ux=(X-c[0])/L,uz=(Z-c[1])/L,dx=x-c[0],dz=z-c[1],a=dx*ux+dz*uz;return a>5&&a<(far?1700:950)&&Math.abs(dx*uz-dz*ux)<(far?48:26)},
    build(scene){
      const prof=[[9,-40],[8,0],[5.6,14],[4.6,50],[4.4,80],[6,85],[13,90],[15,95],[14.5,100],[10,105],[5,110],[2.6,114],[2,139],[.9,141],[.6,165.5]].map(p=>new THREE.Vector2(p[0],p[1]));
      u={hz:{value:new THREE.Color()},sn:{value:new V3(0,1,0)},sc:{value:new THREE.Color()},dy:{value:1},cl:{value:1},tt:{value:0}};
      m=new THREE.Mesh(new THREE.LatheGeometry(prof,14),new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,uniforms:u,vertexShader:'varying vec3 n;varying float y;void main(){n=normalize(mat3(modelMatrix)*normal);y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`uniform vec3 hz,sn,sc;uniform float dy,cl,tt;varying vec3 n;varying float y;void main(){vec3 h=pow(hz,vec3(2.2));float l=max(dot(normalize(n),sn),0.);vec3 b=h*.36+sc*.10*l;
float pod=smoothstep(86.,89.,y)*smoothstep(106.,102.,y);b*=1.-.35*smoothstep(91.,92.,y)*smoothstep(99.,98.,y);vec3 c=mix(h,b,.80*cl);
float nt=1.-dy;c+=cl*nt*(vec3(1.,.80,.50)*(.05+.55*pod)+vec3(3.,.10,.04)*step(155.,y)*step(.5,fract(tt*.6)));gl_FragColor=vec4(c,1.);}`}));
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
        g.save();g.translate(X+118,0);g.beginPath();g.moveTo(-5,70);g.lineTo(5,70);g.lineTo(9,190);g.lineTo(26,206);g.lineTo(54,236);g.lineTo(58,268);g.lineTo(22,300);g.lineTo(20,480);g.lineTo(38,540);g.lineTo(-38,540);g.lineTo(-20,480);g.lineTo(-22,300);g.lineTo(-58,268);g.lineTo(-54,236);g.lineTo(-26,206);g.lineTo(-9,190);g.fill();g.fillStyle='#6b3a1c';g.fillRect(-50,244,100,10);g.restore();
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
