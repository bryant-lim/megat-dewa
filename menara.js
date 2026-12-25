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
    get seen(){return !!m&&m.visible},
    // a point on the tower, by its height in metres, as a direction to look in
    at3(o,h){return o.set(X,BIG*h-12,Z)},
    // the viewpoint for the close look: just past the southern parapet at the crown
    eye(o,W){const a=BR.pos(BR.mc,BR.w+1.1),b=BR.pos(BR.mc,-BR.w-1.1),p=a[1]>b[1]?a:b,c=BR.pos(BR.mc,1.5);return o.set(p[0],W.ground(c[0],c[1],99).y+2.4,p[1])}}})();
