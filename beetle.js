// The cream 1960s Beetle you can drive, shaped by eye from one photograph. Nose toward -z, right-hand drive.
// One smooth body shell; windows, rubber seals, chrome trim and panel gaps are cut into it per pixel, so they stay sharp up close.
function makeBeetle(){
  const G=new THREE.Group(),body=new THREE.Group(),cream=0xc7ba9c,CR=RGB(cream);G.add(body);
  const spl=(K,n)=>{const c=[];for(let i=0;i<=n;i++){const t=i/n*(K.length-1),k=Math.min(K.length-2,Math.floor(t)),u=t-k,a=K[Math.max(0,k-1)],b=K[k],d=K[k+1],e=K[Math.min(K.length-1,k+2)];c.push(b.map((_,j)=>.5*(2*b[j]+(d[j]-a[j])*u+(2*a[j]-5*b[j]+4*d[j]-e[j])*u*u+(3*b[j]-a[j]-3*d[j]+e[j])*u*u*u)))}return c};
  // grid of points to an indexed, smooth-shaded surface; k marks shell (0) or mudguard (1)
  const grid=(R,k,f)=>{const n=R[0].length,P=[],U=[],I=[];for(const r of R)for(const p of r){P.push(...p);U.push(k,0)}for(let i=0;i<R.length-1;i++)for(let j=0;j<n-1;j++){const a=i*n+j;f?I.push(a,a+n+1,a+1,a,a+n,a+n+1):I.push(a,a+1,a+n+1,a,a+n+1,a+n)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g};
  // z, roof line, waist, sill, half width, squareness
  const S=[[-1.819,.492,.485,.478,.004,2],[-1.815,.535,.50,.45,.05,2],[-1.805,.60,.50,.40,.13,2],[-1.76,.70,.50,.34,.21,2.05],[-1.66,.805,.51,.29,.295,2.1],[-1.50,.895,.54,.26,.375,2.15],[-1.28,.965,.60,.25,.455,2.2],[-1.05,1.005,.70,.25,.53,2.25],[-.86,1.025,.82,.25,.60,2.3],[-.74,1.055,.90,.25,.635,2.4],[-.62,1.205,.93,.25,.652,2.65],[-.50,1.335,.94,.25,.660,2.8],[-.36,1.425,.945,.25,.665,2.75],[-.15,1.478,.945,.25,.668,2.65],[.12,1.497,.945,.25,.668,2.6],[.40,1.480,.945,.25,.665,2.55],[.66,1.425,.94,.25,.655,2.5],[.90,1.330,.925,.25,.630,2.45],[1.12,1.205,.89,.26,.590,2.4],[1.32,1.065,.83,.27,.530,2.3],[1.50,.915,.74,.29,.455,2.25],[1.65,.765,.64,.32,.37,2.2],[1.76,.62,.54,.36,.275,2.1],[1.81,.52,.47,.40,.17,2],[1.82,.47,.45,.43,.05,2],[1.823,.455,.45,.445,.004,2]];
  const N=spl(S,LITE?92:138),M=LITE?15:21,shell=grid(N.map(([z,t,b,y,w,e])=>{const L=[],hi=Math.max(.004,t-b);for(let i=0;i<=5;i++){const u=i/5;L.push([w*(1-.075*Math.pow(1-u,2.2)),lerp(y,b,u)])}for(let i=1;i<=M;i++){const a=i/M*Math.PI/2;L.push([w*Math.pow(Math.cos(a),2/e),b+hi*Math.pow(Math.sin(a),2/e)])}L[L.length-1][0]=0;return[...L.map(p=>[-p[0],p[1],z]),...L.slice(0,-1).reverse().map(p=>[p[0],p[1],z])]}),0,1);
  // mudguards: a crown line over the wheel rolled down to the lip of the wheel opening
  const guard=(C,Lp,s,xc,xl,xi)=>{const n=LITE?26:40,c=spl(C,n),l=spl(Lp,n),R=[];for(let i=0;i<=n;i++){const r=[],[cz,cy]=c[i],[lz,ly]=l[i],q=i/n,e=Math.pow(Math.abs(q*2-1),5),X=xc-e*.03;r.push([s*xi,cy-.05,cz],[s*(X-.12),cy-.006,cz]);for(let j=0;j<=9;j++){const a=j/9*Math.PI/2;r.push([s*(X+(xl-X)*Math.sin(a)),lerp(ly,cy,Math.cos(a)),lerp(lz,cz,Math.cos(a))])}r.push([s*(xl-.012),lerp(ly,cy,-.03),lz],[s*(xl-.05),ly,lz]);R.push(s>0?r:r.reverse())}return grid(R,1,C[0][0]>0)};
  const ring=(z,y,r,a,b)=>{const o=[];for(let i=0;i<=8;i++){const t=lerp(a,b,i/8);o.push([z+Math.cos(t)*r,y+Math.sin(t)*r])}return o},FZ=-1.2,RZ=1.2,WR=.325;
  const fC=[[-.62,.285],[-.70,.44],[-.82,.605],[-.99,.735],[-1.19,.790],[-1.40,.775],[-1.57,.700],[-1.70,.580],[-1.765,.45],[-1.765,.33]],fL=ring(FZ,WR,.395,-.10,Math.PI+.02),rC=[[.60,.285],[.67,.45],[.80,.62],[.98,.730],[1.18,.765],[1.38,.735],[1.55,.645],[1.67,.52],[1.73,.41],[1.73,.31]],rL=ring(RZ,WR,.385,Math.PI+.10,-.02);
  const guards=[];for(const s of[-1,1])guards.push(guard(fC,fL,s,.60,.765,.30),guard(rC,rL,s,.62,.775,.34));
  // ---- paint: one shader for shell, seals, trim, gaps and the cloth inside
  const cut=`float box2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float pl(vec2 p,vec2 a,vec2 b){vec2 e=normalize(b-a);return dot(p-a,vec2(e.y,-e.x));}
float sm(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*k*.25;}
float quad4(vec2 p,vec2 a,vec2 b,vec2 c,vec2 d,float k){return sm(sm(pl(p,a,b),pl(p,b,c),k),sm(pl(p,c,d),pl(p,d,a),k),k);}
float fSide(vec3 p){return quad4(p.zy,vec2(-.545,1.005),vec2(.305,1.005),vec2(.305,1.352),vec2(-.325,1.352),.09);}
float fQuar(vec3 p){return quad4(p.zy,vec2(.405,1.005),vec2(1.02,1.02),vec2(.80,1.335),vec2(.405,1.352),.16);}
float fScr(vec3 p){vec2 q=vec2(abs(p.x),p.y);float e=.030*(1.-q.x*q.x*4.);return sm(sm(q.x-mix(.545,.455,clamp((p.y-1.05)/.33,0.,1.)),1.062-p.y,.07),p.y-1.372-e,.10);}
float fRear(vec3 p){return box2(vec2(p.x,p.y-1.215),vec2(.40,.100),.085);}
float win(vec3 p){float a=1e3;if(abs(p.x)>.36&&p.z>-.75&&p.z<1.1)a=min(fSide(p),fQuar(p));if(p.z<-.30)a=min(a,fScr(p));if(p.z>.72)a=min(a,fRear(p));return a;}
float fDoor(vec3 p){return quad4(p.zy,vec2(-.615,.335),vec2(.355,.335),vec2(.355,1.412),vec2(-.375,1.412),.10)-.0;}
float door(vec3 p){vec2 q=p.zy;float a=sm(sm(q.x-.355,-.615-q.x,.10),sm(.335-q.y,q.y-1.412,.10),.10);return sm(a,pl(q,vec2(-.36,1.412),vec2(-.615,.98)),.06);}
`;
  // the sky picture is small, so paint blurs it over a few taps instead of showing its pixels
  const TAP='textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) )',ENVS=THREE.ShaderChunk.envmap_fragment.replace(TAP,'softSky( vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) )'),SOFT='\n#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE )\nvec4 softSky(vec3 v){v=normalize(v);vec3 a=normalize(cross(v,vec3(.3,.9,.2))),b=cross(v,a);vec4 c=textureCube(envMap,v)*.2;for(int i=0;i<8;i++){float t=float(i)*.7854;c+=textureCube(envMap,v+(a*cos(t)+b*sin(t))*(i-(i/2)*2==0?.045:.10))*.1;}return c;}\n#endif\n';if(!THREE.ShaderChunk.envmap_fragment.includes(TAP))console.warn('beetle env');
  const vtx=s=>{s.vertexShader='varying vec3 vB;varying float vK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;vK=uv.x;')};
  // festive paper-cuts on the paint, off until CNY dresses the car: red channel is paper, green is gold
  const FU={fOn:{value:0},fS:{value:null},fB:{value:null}};
  const mk=(part,o)=>{const m=new THREE.MeshPhongMaterial(Object.assign({color:cream,shininess:110,specular:0x8a8c8c,envMap:ENV,combine:THREE.MixOperation,reflectivity:.17,side:THREE.DoubleSide},o));m.defines={USE_UV:''};m.customProgramCacheKey=()=>'vw-paint'+part;m.onBeforeCompile=s=>{vtx(s);Object.assign(s.uniforms,FU);s.fragmentShader='varying vec3 vB;varying float vK;float vShine;uniform float fOn;uniform sampler2D fS;uniform sampler2D fB;\n'+s.fragmentShader.replace('void main() {',cut+SOFT+'void main() {').replace('#include <color_fragment>',`#include <color_fragment>
{vec3 p=vB;float dk=0.;bool dR=p.x>0.;float dt=(p.z+.62)/1.62,dh=(p.y-.34)/.62;vec2 dq=vec2(.5-p.x/.46,.5+((p.z+1.32)*.95+(p.y-.87)*.33)/.46);vec3 dS=texture2D(fS,vec2(dR?1.-dt:dt,dh*.5+(dR?.5:0.))).rgb,dB=texture2D(fB,dq).rgb;float aa=length(vec2(length(dFdx(p)),length(dFdy(p))))*.75+1e-5;vShine=1.;bool sh=vK<.5;float w=sh?win(p):1.,d=door(p);if(sh){float gw=length(vec2(length(vec2(dFdx(w),dFdy(w)))))/(length(vec2(length(dFdx(p)),length(dFdy(p))))+1e-6);if(w>-.012&&w<.2)w/=clamp(gw*1.15,.22,1.);}bool rd=sh&&p.x>.3&&d<0.;
${part?'if(!rd)discard;':'if(rd)discard;'}
if(w<-.012)discard;if(!sh&&abs(p.x)<.47&&p.z>-.83&&p.z<0.)discard;
#define LN(x,h) (1.-smoothstep(h,h+aa*1.6,abs(x)))
if(!gl_FrontFacing){vec3 hl=vec3(.74,.65,.53),vn=vec3(.62,.53,.43),gm=vec3(.20,.37,.29);vec3 c=sh?(p.z<-.78||p.z>1.12?vec3(.05):mix(vn,p.y>1.385+.03*step(.0,p.z)&&p.z>-.40&&w>.05?hl:gm,smoothstep(.925,.931,p.y))):vec3(.035);if(sh&&abs(p.y-.915)<.007&&p.z>-.6)c=vec3(.50,.49,.46);if(sh&&p.y<.905&&p.y>.35&&p.z>-.78&&p.z<1.12)c*=.66+.34*smoothstep(.0,.006,abs(p.y-.70))*smoothstep(.0,.006,abs(p.z+.46))*smoothstep(.0,.006,abs(p.z-.27));if(sh&&p.y<.34)c=vec3(.08);if(sh&&p.y>.42&&p.y<.688&&p.z>-.44&&p.z<.255)c*=.90+.10*smoothstep(0.,.16,abs(fract(p.z*21.)-.5));if(sh&&p.z>-.78&&p.z<1.12)c*=mix(.50,1.,smoothstep(.30,1.02,p.y))*(1.-.16*smoothstep(1.30,1.46,p.y));if(w<.014)c=vec3(.05);diffuseColor.rgb=pow(c,vec3(2.2));vShine=0.;}
else if(sh){
 if(fOn>.5){vec3 m=vec3(0.);if(abs(p.x)>.4&&dt>0.&&dt<1.&&dh>0.&&dh<1.)m=dS;else if(p.z<-1.0&&p.y>.6&&abs(dq.x-.5)<.5&&abs(dq.y-.5)<.5)m=dB;dk=m.r;diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.50,.008,.014),vec3(.72,.42,.07),clamp(m.g/max(m.r,.01),0.,1.)),dk);}
 float g=0.;if(p.y>.33)g=max(g,LN(d,.0022)*step(.3,abs(p.x)));
 if(p.z<-.70){float hw=mix(.085,.505,pow(clamp((p.z+1.83)/1.03,0.,1.),.62));float e=max(abs(p.x)-hw,p.z+.80);g=max(g,LN(e,.0022));}
 if(p.z>1.0){float e=box2(vec2(p.x,p.y-.70),vec2(.40-.10*clamp((.95-p.y)/.45,0.,1.),.295),.14);g=max(g,LN(e,.0022));
  float v=box2(vec2(abs(p.x)-.155,p.y-.985+.00),vec2(.125,.030),.012);if(p.y>.9&&v<0.)g=max(g,smoothstep(.1,.25,abs(fract(p.x*62.)-.5)));}
 diffuseColor.rgb*=1.-.88*g;vShine=1.-g;
 float ch=LN(p.y-.968,.0062)*step(.36,abs(p.x))*step(-.80,p.z)*step(p.z,1.10);
 if(p.z<-.86&&p.z>-1.74)ch=max(ch,LN(p.x,.0065)*step(.55,p.y)*(1.-dk));
 ch=max(ch,smoothstep(aa,-aa,abs(w-.0175)-.0042));
 if(ch>.0){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.27,.28),ch);vShine=mix(vShine,3.2,ch);}
 float ru=smoothstep(.0135+aa,.0135-aa,w);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.004),ru);vShine*=1.-ru*.85;
}else{if(p.y<.33)diffuseColor.rgb*=.8;}}`).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directSpecular*=min(vShine,1.);').replace('#include <envmap_fragment>',`{float keep=vShine;vec3 before=outgoingLight;
${ENVS}
float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight=before+(outgoingLight-before)*keep*(.55+1.9*pow(1.-nv,3.));}`)};return m};
  const glass=part=>{const m=new THREE.MeshPhongMaterial({color:0x1c2a28,transparent:true,opacity:.30,shininess:200,specular:0xffffff,envMap:ENV,combine:THREE.MixOperation,reflectivity:.42,side:THREE.DoubleSide,depthWrite:false});m.defines={USE_UV:''};m.customProgramCacheKey=()=>'vw-glass'+part;m.onBeforeCompile=s=>{vtx(s);s.fragmentShader='varying vec3 vB;varying float vK;\n'+s.fragmentShader.replace('void main() {',cut+'void main() {').replace('#include <color_fragment>',`#include <color_fragment>
{bool rd=vB.x>.3&&door(vB)<0.;if(${part?'!rd':'rd'}||win(vB)>-.006)discard;}`)};return m};
  const mesh=(g,m,to,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;to.add(o);return o},P0=mk(0),P1=mk(1);P0.shadowSide=P1.shadowSide=THREE.BackSide;
  mesh(shell,P0,body,true);for(const g of guards)mesh(g,P0,body,true);
  // the driver's door is the same shell, hinged at its front edge
  const HX=.655,HZ=-.60,door=new THREE.Group(),dI=new THREE.Group();door.position.set(HX,0,HZ);dI.position.set(-HX,0,-HZ);door.add(dI);body.add(door);mesh(shell,P1,dI);
  const gl=[mesh(shell,glass(0),body),mesh(shell,glass(1),dI)];gl.forEach(o=>{o.renderOrder=3;o.receiveShadow=false});
  // ---- bright work
  const ph=(c,o)=>new THREE.MeshPhongMaterial(Object.assign({color:c,shininess:30,specular:0x333333},o)),chrome=ph(0x8b8f92,{shininess:160,specular:0xe8ecee,envMap:ENV,combine:THREE.MixOperation,reflectivity:.52}),paint=ph(cream,{shininess:110,specular:0x8a8c8c,envMap:ENV,combine:THREE.MixOperation,reflectivity:.17}),blk=ph(0x161617,{shininess:16}),rub=ph(0x1b1b1c,{shininess:10,specular:0x1c1c1c}),amb=ph(0xd96a14,{shininess:120,specular:0xffc080}),vin=ph(0xa8937a,{shininess:24,specular:0x2c2822}),vinD=ph(0x86735d,{shininess:16,specular:0x201c18}),pipe=ph(0xddd6c4,{shininess:40,specular:0x444444}),grn=ph(0x2f5a45,{shininess:90,specular:0x6a7a72,envMap:ENV,combine:THREE.MixOperation,reflectivity:.12}),cane=ph(0xa06c34,{shininess:30,specular:0x3a2a18}),gold=ph(0xb08a3c,{shininess:120,specular:0xffe0a0}),carp=ph(0x7d6048,{shininess:3,specular:0x050505}),mat=ph(0x3b3733,{shininess:4,specular:0x050505}),ivory=ph(0xcfc6ab,{shininess:70,specular:0x666666}),lens=ph(0xd9dedd,{shininess:200,specular:0xffffff,envMap:ENV,combine:THREE.MixOperation,reflectivity:.30}),mir=ph(0x9aa2a4,{shininess:200,specular:0xffffff,envMap:ENV,combine:THREE.MixOperation,reflectivity:.55}),red=new THREE.MeshPhongMaterial({color:0x8c120e,shininess:120,specular:0xff9a90}),head=new THREE.MeshBasicMaterial({color:0xaeb3b0});
  // inside the cabin light only comes from the windows: darker towards the floor and under the dashboard, with a little grain in the vinyl
  for(const m of[vin,vinD,carp,mat,cane,pipe,grn]){const g=m===vin||m===vinD?1:m===mat||m===carp?2:0;m.customProgramCacheKey=()=>'vw-cab'+g;m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
    s.fragmentShader='varying vec3 vB;\nfloat hc(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.5);}float nc(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hc(i),hc(i+vec3(1,0,0)),f.x),mix(hc(i+vec3(0,1,0)),hc(i+vec3(1,1,0)),f.x),f.y),mix(mix(hc(i+vec3(0,0,1)),hc(i+vec3(1,0,1)),f.x),mix(hc(i+vec3(0,1,1)),hc(i+vec3(1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 p=vB;float a=mix(.44,1.,smoothstep(.26,.98,p.y));a*=1.-.55*smoothstep(-.44,-.62,p.z)*smoothstep(.80,.68,p.y);${g===1?'float k=length(fwidth(p));a*=.90+.16*nc(p*vec3(26.,19.,26.));if(k<.004)a*=.93+.14*nc(p*430.);a*=1.-.30*smoothstep(.10,.0,abs(p.y-.585))*smoothstep(.30,.42,p.z)*step(p.z,.6);':g===2?'a*=.80+.40*nc(p*160.);':''}diffuseColor.rgb*=a;}`)}}
  const X=new Mrg(),v=v3,Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
  const pad=(w,h,d,e)=>{const g=new THREE.SphereGeometry(1,LITE?12:22,LITE?8:14),a=g.attributes.position,p=e||.32,f=q=>Math.sign(q)*Math.pow(Math.abs(q),p);for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),r=Math.hypot(x,z)||1,cy=Math.sqrt(Math.max(0,1-y*y));a.setXYZ(i,f(x/r)*Math.pow(cy,p)*w/2,f(y)*h/2,f(z/r)*Math.pow(cy,p)*d/2)}g.computeVertexNormals();return g};
  const LD=[];for(const s of[-1,1]){
    // sloping headlamps in the front mudguards
    const q=new THREE.Quaternion().setFromUnitVectors(v(0,0,1),v(s*.10,.40,-1).normalize()),c=v(s*.585,.630,-1.650),T=new THREE.Matrix4().compose(c,q,v(1,1.06,1)),L2=(p,n)=>{const g=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),n||(LITE?22:36));g.rotateX(Math.PI/2);return g};
    X.add(paint,L2([[.118,.030],[.122,-.03],[.118,-.12],[.09,-.22],[.05,-.30],[.0,-.33]].reverse()),T).add(chrome,L2([[.103,.052],[.112,.050],[.121,.040],[.124,.022],[.120,.008]].reverse()),T).add(lens,L2([[.104,.050],[.085,.068],[.055,.081],[.025,.087],[.0,.088]]),T);
    const o=new THREE.Mesh(new THREE.CircleGeometry(.036,20),head);o.position.copy(c).add(v(0,0,.0905).applyQuaternion(q));o.quaternion.copy(q);body.add(o);LD.push(o);
    // indicators on the crown, horn grilles below the lamps
    X.add(chrome,pad(.052,.030,.115,.7),M4(s*.605,.798,-1.33,.12)).add(amb,pad(.044,.040,.080,.8),M4(s*.605,.803,-1.375,.15));
    X.add(chrome,new THREE.CylinderGeometry(.047,.050,.012,22),M4(s*.415,.505,-1.700,-Math.PI/2+.25,0,0)).add(blk,Bx(.062,.004,.006),M4(s*.415,.520,-1.708));for(const y of[.505,.490])X.add(blk,Bx(.066,.005,.006),M4(s*.415,y,-1.709));
    // running boards
    X.add(rub,pad(.175,.034,1.30,.12),M4(s*.690,.292,-.01));for(let i=0;i<5;i++)X.add(blk,Bx(.008,.006,1.20),M4(s*(.640+i*.022),.310,-.01));X.add(chrome,pad(.012,.026,1.28,.4),M4(s*.777,.298,-.01));
    // bumpers: main blade, overriders and the upper rail
    for(const[z,k]of[[-1.985,1],[1.965,-1]]){X.add(chrome,pad(.052,.185,.060,.55),M4(s*.375,.510,z+k*.005)).add(chrome,rodG(v(s*.375,.605,z+k*.02),v(s*.375,.545,z+k*.10),.016,10)).add(blk,rodG(v(s*.36,.42,z+k*.05),v(s*.34,.40,z+k*.34),.018,8))}
    // teardrop tail lamps, handles, hinges
    X.add(paint,pad(.115,.175,.12,.75),M4(s*.615,.665,1.560,.45)).add(chrome,pad(.104,.166,.040,.75),M4(s*.617,.672,1.616,.45)).add(amb,pad(.080,.062,.050,.8),M4(s*.618,.718,1.606,.45));
    const tl=new THREE.Mesh(pad(.084,.086,.052,.8),red);tl.position.set(s*.618,.654,1.638);tl.rotation.x=.45;body.add(tl);
    X.add(rub,Bx(.03,.02,.02),M4(s*.645,.46,-.632)).add(paint,rodG(v(s*.668,.50,-.628),v(s*.668,.56,-.628),.012,10)).add(paint,rodG(v(s*.672,.84,-.628),v(s*.672,.90,-.628),.012,10));
    X.add(blk,rodG(v(s*.12,.275,1.80),v(s*.12,.262,2.00),.0165,14)).add(chrome,rodG(v(s*.12,.263,1.96),v(s*.12,.258,2.045),.0185,14));
    X.add(blk,Bx(.30,.02,.40),M4(s*.56,.690,FZ)).add(blk,Bx(.30,.02,.40),M4(s*.56,.675,RZ)).add(blk,Bx(.02,.34,.74),M4(s*.32,.43,FZ)).add(blk,Bx(.02,.34,.74),M4(s*.36,.43,RZ))}
  const blade=(z,k)=>{const n=26,g=(y,r,w,b)=>curG([[-w,y,z+k*(b+.13)],[-w+.05,y,z+k*(b*.55)],[-.45,y,z+k*.012],[0,y,z-k*.010],[.45,y,z+k*.012],[w-.05,y,z+k*(b*.55)],[w,y,z+k*(b+.13)]],r,n*2,12);X.add(chrome,g(0,.048,.765,.10),M4(0,.432-.0,0,0,0,0,1,1.22,1).multiply(M4(0,0,0)));X.add(chrome,g(.605,.0165,.70,.075))};blade(-1.985,1);blade(1.965,-1);
  // bonnet handle, badge, wipers, mirror, aerial, engine-lid lamp and handles
  X.add(chrome,curG([[0,.700,-1.782],[0,.725,-1.812],[0,.765,-1.800],[0,.790,-1.742]],.0095,14,10)).add(chrome,new THREE.TorusGeometry(.036,.0045,8,30),M4(0,.862,-1.590,-1.02)).add(chrome,pad(.14,.050,.075,.8),M4(0,.800,1.665,.75)).add(chrome,pad(.105,.022,.03,.7),M4(0,.505,1.835));
  for(const x of[-.30,.16])X.add(blk,rodG(v(x,1.045,-.775),v(x+.05,1.085,-.735),.0065,8)).add(chrome,rodG(v(x+.05,1.082,-.742),v(x+.29,1.098,-.712),.0042,6)).add(blk,rodG(v(x+.03,1.092,-.724),v(x+.40,1.112,-.700),.0052,6));
  X.add(chrome,rodG(v(-.60,.985,-.79),v(-.60,1.72,-.72),.0024,6)).add(chrome,rodG(v(-.60,.955,-.79),v(-.60,.995,-.79),.009,10));
  X.add(paint,pad(.86,.17,.20,.5),M4(0,.400,-1.690)).add(paint,pad(.86,.18,.16,.5),M4(0,.395,1.700));
  X.into(body);
  // number plates carry a name, not a registration
  const pt=canvasTex(512,112,(g,w,h)=>{g.fillStyle='#0b0b0c';g.fillRect(0,0,w,h);g.strokeStyle='#8a8a88';g.lineWidth=4;g.strokeRect(5,5,w-10,h-10);g.fillStyle='#f4f4f1';g.font='700 78px Outfit,Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('MEGAT DEWA',w/2,h/2+5,w-46)}),pm=ph(0xffffff,{map:pt});
  for(const[y,z,r,t]of[[.440,-2.055,Math.PI,0],[.640,1.800,0,-.42]]){const o=new THREE.Mesh(new THREE.PlaneGeometry(.50,.11),pm),b=new THREE.Mesh(Bx(.515,.125,.012),blk);o.position.set(0,y,z);o.rotation.set(t,r,0,'YXZ');b.position.copy(o.position).add(v(0,r?0:-.003,r?.009:-.008));b.rotation.copy(o.rotation);body.add(b,o)}
  // ---- cabin
  const I=new Mrg(),DX=.325;
  for(const s of[-1,1])I.add(carp,pad(.17,.40,.26,.3),M4(s*.505,.45,-.705)).add(carp,Bx(.25,.46,.012),M4(s*.44,.50,-.790,-.25));
  I.add(mat,Bx(1.20,.03,1.75),M4(0,.268,.12)).add(carp,Bx(1.16,.46,.03),M4(0,.48,-.80,-.25)).add(mat,pad(.24,.17,1.55,.35),M4(0,.31,.10)).add(mat,Bx(1.16,.50,.03),M4(0,.50,1.06,.18));
  for(const s of[-1,1]){const x=s*DX;I.add(vin,pad(.47,.17,.50,.42),M4(x,.505,.20,.10)).add(vinD,pad(.42,.12,.42,.4),M4(x,.40,.20)).add(vin,pad(.45,.58,.13,.45),M4(x,.785,.485,.20)).add(chrome,rodG(v(x-.20,.30,.02),v(x-.20,.30,.44),.010,8)).add(chrome,rodG(v(x+.20,.30,.02),v(x+.20,.30,.44),.010,8));for(let i=-3;i<=3;i++)I.add(vinD,pad(.007,.40,.010,.6),M4(x+i*.055,.785,.416,.20)).add(vinD,pad(.007,.010,.38,.6),M4(x+i*.055,.590,.185,.10));const lp=(w,h,f)=>{const P=[];for(let i=0;i<28;i++){const a=i/28*TAU,c=Math.cos(a),s=Math.sin(a);P.push(f(Math.sign(c)*Math.pow(Math.abs(c),.45)*w,Math.sign(s)*Math.pow(Math.abs(s),.45)*h))}return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,true),LITE?56:90,.0055,6,true)};I.add(pipe,lp(.216,.232,(a,b)=>v(x+a,.505+.050-b*.0998,.20+b))).add(pipe,lp(.210,.275,(a,b)=>v(x+a,.785+b*.98+.008,.485-.044+b*.199)))}
  I.add(vin,pad(1.12,.17,.40,.36),M4(0,.50,.88,.06)).add(vin,pad(1.12,.46,.12,.4),M4(0,.76,1.095,.26)).add(mat,Bx(.90,.02,.26),M4(0,.945,1.16,.05));
  // painted metal dashboard with one round dial, chrome speaker grille and glovebox
  {const F=(y,o)=>-.587-(y-.90)*-.12+(o||0),d=new THREE.CylinderGeometry(.045,.045,1.20,18,1,false,0,TAU);
    const rr=(w,h,q)=>{const p=new THREE.Shape(),x=w/2,y=h/2;p.moveTo(-x+q,-y);p.lineTo(x-q,-y);p.quadraticCurveTo(x,-y,x,-y+q);p.lineTo(x,y-q);p.quadraticCurveTo(x,y,x-q,y);p.lineTo(-x+q,y);p.quadraticCurveTo(-x,y,-x,y-q);p.lineTo(-x,-y+q);p.quadraticCurveTo(-x,-y,-x+q,-y);return p},pl=(m,w,h,q,x,y,z,t)=>I.add(m,new THREE.ExtrudeGeometry(rr(w,h,q),{depth:t||.004,bevelEnabled:false,curveSegments:8}),M4(x,y,z,.12));
    // the outline of a rounded panel, as a thin raised bead
    const bead=(m,w,h,q,x,y,o,r)=>{const P=rr(w,h,q).getPoints(8).map(k=>v(x+k.x,y+k.y,F(y+k.y,o)));P.pop();I.add(m,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,true,'catmullrom',.1),LITE?60:110,r,6,true))};
    I.add(grn,d,M4(0,.998,-.632,0,0,Math.PI/2)).add(grn,Bx(1.22,.235,.05),M4(0,.882,-.612,.12)).add(blk,Bx(1.02,.012,.13),M4(0,1.022,-.690,.02)).add(blk,Bx(1.16,.03,.05),M4(0,.755,-.60));
    bead(grn,.60,.150,.04,.262,.910,.001,.004);bead(grn,.60,.150,.04,-.262,.910,.001,.004);
    // chrome slats with the clock in the middle
    pl(blk,.262,.112,.02,0,.912,F(.912,.0005),.002);bead(chrome,.268,.118,.022,0,.912,.004,.0042);for(let i=0;i<9;i++){const y=.866+i*.0115;I.add(chrome,Bx(.254,.0050,.007),M4(0,y,F(y,.005),.5))}
    I.add(chrome,new THREE.TorusGeometry(.047,.0055,10,36),M4(0,.912,F(.912,.013),.12)).add(blk,new THREE.CylinderGeometry(.046,.046,.012,32),M4(0,.912,F(.912,.006),Math.PI/2+.12));
    // ashtray and glovebox on the passenger's side, small gauge by the speedometer
    pl(grn,.052,.092,.014,-.175,.912,F(.912,.001),.007);bead(blk,.056,.096,.015,-.175,.912,.001,.0018);I.add(chrome,pad(.024,.010,.012,.6),M4(-.175,.940,F(.94,.011)));
    pl(grn,.285,.104,.024,-.388,.912,F(.912,.001),.007);bead(blk,.291,.110,.025,-.388,.912,.001,.0020);I.add(chrome,new THREE.CylinderGeometry(.011,.012,.012,16),M4(-.388,.938,F(.938,.012),Math.PI/2)).add(chrome,pad(.030,.007,.010,.6),M4(-.388,.888,F(.888,.011)));
    I.add(chrome,new THREE.TorusGeometry(.030,.0040,8,28),M4(.482,.915,F(.915,.005),.12));
    // radio with its keys, and the ivory knobs beside it
    pl(chrome,.150,.044,.008,0,.806,F(.806,.0),.010);for(let i=0;i<5;i++)I.add(ivory,Bx(.0165,.010,.010),M4(-.042+i*.021,.795,F(.795,.013),.12));for(const x of[-.100,.100,-.148,.148,-.196,.196])I.add(ivory,new THREE.CylinderGeometry(.0125,.0145,.020,18),M4(x,.806,F(.806,.014),Math.PI/2+.12)).add(chrome,new THREE.CylinderGeometry(.017,.017,.004,18),M4(x,.806,F(.806,.003),Math.PI/2+.12));
    // drawn faces: clock, small gauge, radio scale
    const face=(w,h,x,y,o,f)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshPhongMaterial({map:canvasTex(256,Math.round(256*h/w),f),transparent:true,shininess:60,specular:0x222222}));m.position.set(x,y,F(y,o));m.rotation.x=-.12;body.add(m)},disc=(g,w)=>{g.beginPath();g.arc(w/2,w/2,w/2-2,0,7);g.fillStyle='#141516';g.fill();g.translate(w/2,w/2);g.lineCap='round'},hand=(g,a,l,k,c)=>{g.strokeStyle=c;g.lineWidth=k;g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(a)*l,-Math.cos(a)*l);g.stroke()};
    face(.086,.086,0,.912,.0135,(g,w)=>{disc(g,w);for(let i=0;i<12;i++){const a=i/12*TAU,q=i%3?100:88;g.strokeStyle='#ece6d2';g.lineWidth=i%3?5:9;g.beginPath();g.moveTo(Math.sin(a)*q,-Math.cos(a)*q);g.lineTo(Math.sin(a)*114,-Math.cos(a)*114);g.stroke()}hand(g,5.27,52,10,'#ece6d2');hand(g,1.05,84,7,'#ece6d2')});
    face(.056,.056,.482,.915,.0050,(g,w)=>{disc(g,w);g.strokeStyle='#ece6d2';g.lineWidth=8;for(let i=0;i<5;i++){const a=-1.1+i*.55;g.beginPath();g.moveTo(Math.sin(a)*84,-Math.cos(a)*84);g.lineTo(Math.sin(a)*108,-Math.cos(a)*108);g.stroke()}hand(g,.55,78,9,'#e8502a')});
    face(.104,.013,0,.816,.0112,(g,w,h)=>{g.fillStyle='#17150f';g.fillRect(0,0,w,h);g.fillStyle='#e6cf92';for(let i=0;i<24;i++)g.fillRect(8+i*10.4,h*.5,2.5,i%4?h*.22:h*.4);g.fillStyle='#e8502a';g.fillRect(w*.62,2,4,h-4)});
    // woven cane shelf under the dashboard
    const sx=.53,dz=u=>-.470-.030*u*u*4*.9+0,rim=[];for(let i=0;i<=16;i++){const u=i/16-.5;rim.push([u*2*sx,.700,dz(u)])}I.add(cane,curG(rim,.0095,48,8)).add(cane,rodG(v(-sx,.728,-.605),v(sx,.728,-.605),.007,8));{const r2=rim.map(p=>[p[0],p[1]+.022,p[2]-.004]);I.add(cane,curG(r2,.0055,48,6))}
    const n=LITE?26:40;for(let i=0;i<=n;i++)for(const q of[-1,1]){const u=i/n-.5,w=clamp(u+q*.075,-.5,.5);I.add(cane,rodG(v(u*2*sx,.700,dz(u)),v(w*2*sx,.726,-.603),.0024,4))}
    for(const u of[-.5,-.17,.17,.5])I.add(cane,rodG(v(u*2*sx,.702,dz(u)),v(u*2*sx,.730,-.605),.0075,8));I.add(ivory,curG([[-.50,1.075,-.60],[-.44,1.085,-.555],[-.32,1.085,-.55],[-.26,1.075,-.60]],.010,16,8))}
  I.add(blk,rodG(v(0,.31,-.302),v(0,.385,-.297),.030,14,.012));
  // things the driver moves, each turning about its own hinge: gear lever, handbrake, clutch, brake and accelerator
  const hinge=(x,y,z,f)=>{const g=new THREE.Group(),m=new Mrg();g.position.set(x,y,z);f((mt,geo,mx)=>m.add(mt,geo,new THREE.Matrix4().makeTranslation(-x,-y,-z).multiply(mx||new THREE.Matrix4())));m.into(g);body.add(g);return g};
  const LEV=hinge(0,.33,-.30,a=>{a(chrome,curG([[0,.33,-.30],[0,.45,-.285],[0,.57,-.235],[0,.655,-.215]],.0065,16,8));a(ivory,new THREE.SphereGeometry(.023,16,12),M4(0,.668,-.213,0,0,0,1,.82,1))}),HBK=hinge(0,.37,.12,a=>{a(chrome,rodG(v(0,.37,.12),v(0,.50,-.05),.011,8));a(blk,rodG(v(0,.485,-.03),v(0,.515,-.07),.015,8))}),
    PED=[.178,.268].map(x=>hinge(x,.28,-.72,a=>{a(blk,pad(.058,.012,.052,.4),M4(x,.40,-.675,.95));a(chrome,pad(.062,.006,.056,.4),M4(x,.397,-.679,.95));for(let i=-2;i<=2;i++)a(rub,Bx(.050,.004,.004),M4(x,.4035+i*.0085,-.6695-i*.006,.95));a(blk,rodG(v(x,.28,-.72),v(x,.40,-.685),.007,8))}));PED.push(hinge(.362,.318,-.612,a=>{a(blk,pad(.050,.014,.16,.4),M4(.362,.375,-.67,.75));for(let i=-4;i<=4;i++)a(rub,Bx(.040,.004,.005),M4(.362,.3802+i*.0112,-.6645-i*.0120,.75))}));
  I.add(chrome,rodG(v(0,1.395,-.43),v(0,1.335,-.40),.006,8)).add(chrome,pad(.21,.060,.022,.45),M4(0,1.322,-.395,.0,.16)).add(chrome,pad(.060,.030,.030,.7),M4(0,1.398,-.425)).add(mir,Bx(.19,.045,.002),M4(0.002,1.322,-.3825,0,.16));for(const s of[-1,1])I.add(ivory,pad(.36,.12,.014,.3),M4(s*.25,1.388,-.265,1.30));
  I.add(blk,rodG(v(DX,.62,-.60),v(DX,.875,-.215),.019,14));I.into(body);
  // door inside: pull, winder and handle move with the door
  {const D=new Mrg();for(const s of[1])D.add(chrome,rodG(v(s*.633,.70,-.17),v(s*.605,.70,-.17),.012,10)).add(chrome,rodG(v(s*.605,.70,-.17),v(s*.605,.63,-.13),.006,8)).add(ivory,new THREE.SphereGeometry(.014,10,8),M4(s*.598,.63,-.13)).add(chrome,rodG(v(s*.62,.80,.02),v(s*.62,.80,.13),.007,8)).add(vinD,pad(.05,.05,.26,.5),M4(s*.615,.83,-.10));D.add(chrome,pad(.018,.030,.12,.6),M4(.684,.872,.235)).add(chrome,rodG(v(.660,.872,.19),v(.686,.872,.19),.009,8)).add(chrome,rodG(v(.660,.872,.28),v(.686,.872,.28),.011,10));
    D.add(chrome,rodG(v(.650,.985,-.52),v(.735,1.075,-.545),.0045,8)).add(chrome,new THREE.SphereGeometry(.052,20,12,0,TAU,0,1.45),M4(.745,1.095,-.548,-Math.PI/2)).add(mir,new THREE.CylinderGeometry(.050,.050,.004,22),M4(.745,1.095,-.541,Math.PI/2));D.into(dI);
    const L=new Mrg();L.add(chrome,pad(.018,.030,.12,.6),M4(-.684,.872,.235)).add(chrome,rodG(v(-.660,.872,.19),v(-.686,.872,.19),.009,8)).add(chrome,rodG(v(-.660,.872,.28),v(-.686,.872,.28),.011,10)).add(vinD,pad(.05,.05,.26,.5),M4(-.615,.83,-.10)).add(chrome,rodG(v(-.62,.70,-.17),v(-.60,.63,-.13),.006,8));L.into(body)}
  // round speedometer, drawn live
  const dc=document.createElement('canvas');dc.width=dc.height=256;const dT=new THREE.CanvasTexture(dc);dT.anisotropy=4;const dial=new THREE.Mesh(new THREE.CircleGeometry(.064,40),new THREE.MeshBasicMaterial({map:dT})),dr=new THREE.Mesh(new THREE.TorusGeometry(.066,.006,10,40),chrome);for(const o of[dial,dr]){o.position.set(DX,.910,-.578);o.rotation.x=-.12;body.add(o)}
  let ds=-1;const speedo=(k,nt)=>{k=Math.round(k);if(ds===k+(nt?.5:0))return;ds=k+(nt?.5:0);const g=dc.getContext('2d'),an=q=>(-.5+q/140*1.5)*Math.PI-Math.PI*.75+Math.PI*.0;g.fillStyle=nt?'#1d2a1c':'#17181a';g.fillRect(0,0,256,256);g.translate(128,128);g.textAlign='center';g.textBaseline='middle';for(let q=0;q<=140;q+=10){const a=an(q),c=Math.cos(a),s=Math.sin(a);g.strokeStyle='#e9e4d2';g.lineWidth=q%20?3:5;g.beginPath();g.moveTo(c*112,s*112);g.lineTo(c*(q%20?100:94),s*(q%20?100:94));g.stroke();if(q%20===0){g.fillStyle='#e9e4d2';g.font='700 24px Outfit,sans-serif';g.fillText(q,c*74,s*74)}}g.fillStyle='#b9b39f';g.font='600 18px Outfit,sans-serif';g.fillText('km/h',0,48);const a=an(Math.min(140,k));g.strokeStyle='#e8502a';g.lineWidth=6;g.beginPath();g.moveTo(-Math.cos(a)*18,-Math.sin(a)*18);g.lineTo(Math.cos(a)*96,Math.sin(a)*96);g.stroke();g.fillStyle='#0c0c0d';g.beginPath();g.arc(0,0,12,0,7);g.fill();g.setTransform(1,0,0,1,0,0);dT.needsUpdate=true};speedo(0);
  // ivory steering wheel: three spokes, each a fan of four chrome wires
  const SW=v(DX,.885,-.200),TL=.60,col=new THREE.Group(),sw=new THREE.Group();col.position.copy(SW);col.rotation.x=-TL;col.add(sw);body.add(col);{const m=new Mrg();m.add(ivory,new THREE.TorusGeometry(.192,.0112,14,64)).add(ivory,new THREE.CylinderGeometry(.034,.046,.040,26),M4(0,0,-.018,Math.PI/2)).add(chrome,new THREE.TorusGeometry(.036,.0045,8,32),M4(0,0,.003)).add(blk,new THREE.CylinderGeometry(.031,.033,.008,26),M4(0,0,.004,Math.PI/2)).add(gold,new THREE.CylinderGeometry(.016,.018,.005,6),M4(0,0,.009,Math.PI/2));
    for(const a of[Math.PI/6,Math.PI*5/6,Math.PI*1.5]){const c=Math.cos(a),q=Math.sin(a),at=(r,o,z)=>v(c*r-q*o,q*r+c*o,z);for(const o of[-1.5,-.5,.5,1.5])m.add(chrome,rodG(at(.034,o*.0065,-.012),at(.186,o*.0085,-.002),.0021,6));m.add(ivory,pad(.040,.034,.016,.6),new THREE.Matrix4().makeRotationZ(a).multiply(M4(.176,0,-.002))).add(ivory,pad(.012,.034,.010,.6),new THREE.Matrix4().makeRotationZ(a).multiply(M4(.105,0,-.007)))}m.into(sw)}
  // ---- wheels: black tyre, cream rim with slots, chrome hub cap
  const wG=new Mrg(),lz=(p,n)=>{const g=new THREE.LatheGeometry(p.map(a=>new THREE.Vector2(...a)),n||(LITE?26:44));g.rotateZ(-Math.PI/2);return g};// +x is the outside face
  wG.add(rub,lz([[.205,-.075],[.225,-.083],[.285,-.080],[.315,-.066],[.325,-.045],[.325,.045],[.315,.066],[.285,.080],[.225,.083],[.205,.075]])).add(blk,lz([[.0,-.03],[.205,-.055],[.205,-.075]].reverse()));for(const x of[-.028,0,.028])wG.add(blk,new THREE.TorusGeometry(.3252,.0022,4,48),M4(x,0,0,0,Math.PI/2));
  wG.add(paint,lz([[.212,.074],[.205,.080],[.196,.072],[.190,.040],[.176,.032],[.150,.052],[.125,.058],[.05,.056],[.0,.056]])).add(chrome,lz([[.127,.058],[.126,.070],[.112,.086],[.085,.098],[.045,.106],[.0,.109]])).add(chrome,new THREE.TorusGeometry(.036,.003,6,28),M4(.1065,0,0,0,Math.PI/2));
  for(let i=0;i<10;i++){const a=i/10*TAU;wG.add(blk,pad(.012,.016,.052,.6),new THREE.Matrix4().makeRotationX(a).multiply(M4(.0415,.166,0)))}
  const W4=[];for(const[x,z]of[[1,FZ],[-1,FZ],[1,RZ],[-1,RZ]]){const st=new THREE.Group(),sp=new THREE.Group();wG.into(sp);if(x<0)sp.scale.x=1;st.rotation.y=x<0?Math.PI:0;st.position.set(x*.655,WR,z);st.add(sp);G.add(st);W4.push({st,sp,x})}
  G.traverse(o=>{if(o.isMesh&&!gl.includes(o)&&o.geometry!==shell)o.castShadow=o.receiveShadow=true});
  const RF=new Map();G.traverse(o=>{const m=o.material;if(m&&m.envMap)RF.set(m,m.reflectivity)});
  let turn=0,dA=0;const api={G,body,gl,DX,fest:FU,kmh:0,st:0,seat:v(DX,.615,.235),wheelAt:SW,tilt:TL,
    // the knob for a lever position, the handbrake grip for a pull 0..1, and moving all of them to where DRIVER has them
    knob:(x,z)=>{LEV.rotation.set(z*.115,0,-x*.080);return v(0,.352,.092).applyEuler(LEV.rotation).add(LEV.position)},grip:k=>v(0,.128,-.170).applyEuler(new THREE.Euler(k*.42,0,0)).add(HBK.position),
    controls(q){LEV.rotation.set(q.lz*.115,0,-q.lx*.080);HBK.rotation.x=q.hb*.42;PED[0].rotation.x=-q.clu*.34;PED[1].rotation.x=-q.brk*.26;PED[2].rotation.x=-.15-q.gas*.17},get turn(){return turn},get door(){return dA},want:0,
    // steering angle, metres rolled, seconds
    tick(dt,steer,dist,kmh,night,brake){this.kmh=kmh;this.st=steer;turn+=(clamp(steer*4.4,-2.1,2.1)-turn)*(dt?Math.min(1,dt*14):1);sw.rotation.z=turn;for(const w of W4){if(w.st.position.z<0)w.st.rotation.y=(w.x<0?Math.PI:0)+steer;w.sp.rotation.x+=(w.x<0?1:-1)*dist/WR}dA+=clamp(this.want-dA,-dt*3.2,dt*2.6);door.rotation.y=dA;red.emissive.setRGB(brake?1.1:night?.42:0,brake?.05:night?.02:0,.01);head.color.set(night?0xfff6dc:0xaeb3b0);if(night)head.color.multiplyScalar(2.2);lens.emissive.setHex(night?0x6a6350:0);speedo(kmh,night)},
    // daylight 0..1 dims every reflection
    sky(d){for(const[m,k]of RF)m.reflectivity=k*d},
    layer(l){G.traverse(o=>o.layers.set(l));for(const o of gl)o.visible=l===0}};
  return api}

// air-cooled flat four: one second of uneven firing pulses, looped and sped up with the engine
function vwEngine(c){const sr=c.sampleRate,n=sr,b=c.createBuffer(1,n,sr),d=b.getChannelData(0),r=rng(41),F=48,K=[1,.78,.93,.70];let lp=0;
  for(let k=0;k<F;k++){const a=Math.floor((k+(k%4===1?.07:k%4===3?-.05:0))/F*n),g=K[k%4]*(.92+r()*.16);for(let i=0;i<sr*.05;i++){const t=i/sr,e=Math.exp(-t*85),x=g*(Math.sin(TAU*92*t)*e+.55*Math.sin(TAU*188*t+.4)*Math.exp(-t*140)+.34*Math.sin(TAU*410*t)*Math.exp(-t*230)+(r()*2-1)*.30*Math.exp(-t*170));d[(a+i)%n]+=x}}
  for(let i=0;i<n;i++){lp+=((r()*2-1)-lp)*.25;d[i]+=lp*.05}let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<n;i++)d[i]*=.9/m;
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;f.type='lowpass';f.frequency.value=700;g.gain.value=0;s.connect(f).connect(g).connect(c.destination);s.start();let rpm=800,gear=0;const T=[0,6.5,12,18,40];
  return{set(on,v,load,dt){v=Math.abs(v);if(gear<3&&v>T[gear+1])gear++;else if(gear&&v<T[gear]-1.6)gear--;const top=[7,13,19.5,30][gear],want=Math.max(820+load*260,(v/top)*3500);rpm+=(want-rpm)*Math.min(1,dt*(want>rpm?5:7));s.playbackRate.value=rpm/60*2/F;f.frequency.value=520+rpm*.17+load*650;g.gain.value+=((on?.085+load*.055+rpm*.000008:0)-g.gain.value)*Math.min(1,dt*9)},get rpm(){return rpm},get gear(){return gear}}}
