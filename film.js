// Linear-light rendering, volumetric clouds and the film pipeline. Loaded before every material is made.
// Methods follow the direction guides in github.com/code-frames/claude-3d-worlds (MIT): one sun vector for sky, haze and shadow,
// linear light until the final grade, scattering before bloom, metered exposure, ranked dither. Shaders here are written for this game.
(()=>{const C=THREE.ShaderChunk,rep=(k,a,b)=>{if(!C[k].includes(a))console.warn('chunk',k);C[k]=C[k].replace(a,b)};
  C.color_fragment+='\ndiffuseColor.rgb=pow(max(diffuseColor.rgb,vec3(0.)),vec3(2.2));';
  C.emissivemap_fragment+='\ntotalEmissiveRadiance=pow(max(totalEmissiveRadiance,vec3(0.)),vec3(2.2))*3.2;';
  rep('envmap_fragment','envColor = envMapTexelToLinear( envColor );','envColor = envMapTexelToLinear( envColor );envColor.rgb=pow(envColor.rgb,vec3(2.2))*1.25;');
  rep('lights_phong_fragment','material.specularColor = specular;','material.specularColor = pow(specular,vec3(1.7));');
  rep('fog_fragment','fogColor, fogFactor','pow(fogColor,vec3(2.2))*1.25, fogFactor')})();
// Seen from above, leaves between the camera and the rider or the road ahead thin out. a: screen centre, radius in pixels, depth; b: pixels to view space; c: height that stays whole, squash, camera height
const CUTA={a:{value:new THREE.Vector4()},b:{value:new THREE.Vector4()},c:{value:new THREE.Vector4()}};
const cutaway=m=>{const o=m.onBeforeCompile,ck=m.customProgramCacheKey();m.customProgramCacheKey=()=>ck+'cut';m.onBeforeCompile=(s,r)=>{o.call(m,s,r);s.uniforms.cutA=CUTA.a;s.uniforms.cutB=CUTA.b;s.uniforms.cutC=CUTA.c;s.fragmentShader='uniform vec4 cutA,cutB,cutC;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
#ifdef USE_FOG
if(cutA.z>0.&&fogDepth<cutA.w){vec2 q=(gl_FragCoord.xy-cutA.xy)/cutA.z;q.y*=cutC.y;float r=dot(q,q);if(r<1.){vec3 v=vec3((gl_FragCoord.xy*cutB.xy-1.)*cutB.zw*fogDepth,-fogDepth);float y=cutC.z+dot(viewMatrix[1].xyz,v);if(y>cutC.x&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>smoothstep(.55,1.,r)*.95+.05)discard;}}
#endif`)};return m};
const LIN=c=>c.clone().convertGammaToLinear(2.2);

// tiling random tile, green holds the next slice so one fetch gives smooth 3D noise
const NZ=(()=>{const n=256,a=new Uint8Array(n*n*4),r=(()=>{let s=1234567;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296}})(),v=new Uint8Array(n*n);for(let i=0;i<n*n;i++)v[i]=r()*256;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;a[i*4]=v[i];a[i*4+1]=v[((y-17)&255)*n+((x-37)&255)];a[i*4+2]=v[((y+91)&255)*n+((x+53)&255)];a[i*4+3]=255}
  const t=new THREE.DataTexture(a,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const SKU={zm:{value:1},top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color()},cov:{value:.3},nt:{value:0},d0:{value:null},d1:{value:null},dx:{value:1}};
const GL_SKY=`uniform vec3 top,hor,sd,sc;uniform float cov,nt,dx,zm;uniform sampler2D d0,d1;
vec3 skyAir(vec3 v){float y=max(v.y,0.),s=max(dot(v,sd),0.);vec3 c=mix(hor,top,pow(y,.46));c+=sc*(pow(s,60.)*.22+pow(s,7.)*.17)*(1.-cov*.85);return pow(c,vec3(2.2))*1.25;}
vec4 dome(vec3 v){vec2 q=vec2(atan(v.x,-v.z)/6.2831853+.5,sqrt(asin(clamp(v.y,0.,1.))/1.5707963));return mix(texture2D(d0,q),texture2D(d1,q),dx);}
vec3 skyAll(vec3 v){vec3 c=skyAir(v);vec4 k=dome(v);return c*(1.-k.a)+k.rgb;}
`;
const VTX='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const Pass=(fs,un)=>{const s=new THREE.Scene(),m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,fog:false,uniforms:un,vertexShader:VTX,fragmentShader:'precision highp float;varying vec2 u;\n'+fs}),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);const c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);return{m,u:un,go(R,rt){R.setRenderTarget(rt);R.render(s,c)}}};

// ---- cumulus over Kedah: marched once into a dome picture, a strip per frame, then cross-faded
function makeClouds(R){const f2=R.capabilities.isWebGL2,W=1280,H=400,mk=()=>{const t=new THREE.WebGLRenderTarget(W,H,{type:f2&&(R.getContext().getExtension('EXT_color_buffer_float')||R.getContext().getExtension('EXT_color_buffer_half_float'))?THREE.HalfFloatType:THREE.UnsignedByteType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});t.texture.wrapS=THREE.RepeatWrapping;return t};
  let A=mk(),B=mk(),N=mk(),strip=-1,age=0,mix=1,key=null;const S=20,un={nz:{value:NZ},t:{value:0},sL:{value:new THREE.Color()},aT:{value:new THREE.Color()},aH:{value:new THREE.Color()}};for(const k of['top','hor','sc'])un[k]={value:new THREE.Color()};un.sd={value:new THREE.Vector3(0,1,0)};for(const k of['cov','nt','dx'])un[k]={value:0};un.d0=un.d1={value:NZ};
  const p=Pass(GL_SKY+`uniform sampler2D nz;uniform float t;uniform vec3 sL,aT,aH;
float n3(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 q=p.xz+vec2(37.,17.)*p.y+f.xz;vec2 r=texture2D(nz,(q+.5)/256.).xy;return mix(r.x,r.y,f.y);}
const float B0=780.,TH=1150.;
float den(vec3 p,bool fine){float h=(p.y-B0)/TH;if(h<0.||h>1.)return 0.;vec3 q=p+vec3(t*7.,0.,t*3.);
 float c=n3(vec3(q.x/2300.,3.,q.z/2300.))*.62+n3(vec3(q.x/900.,9.,q.z/900.))*.38;float lo=mix(.60,.12,smoothstep(.2,1.,cov));c=smoothstep(lo,lo+.30,c);if(c<=0.)return 0.;
 float hm=mix(.42,1.,n3(vec3(q.x/1500.,20.,q.z/1500.)));float d=c-pow(h/hm,1.35)*.98;if(d<-.35)return 0.;
 float e=n3(q/330.)*.5+n3(q/150.+7.)*.28;if(fine)e+=n3(q/66.+3.)*.15+n3(q/29.)*.09;else e+=.12;d+=(e-.53)*1.05;return clamp(d*2.6,0.,1.)*smoothstep(0.,.05,h);}
float hg(float m,float g){return (1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
void main(){float az=(u.x-.5)*6.2831853,el=u.y*u.y*1.5707963;vec3 v=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));float sy=max(v.y,.012);
 float a=B0/sy,b=min((B0+TH)/sy,a+9000.);float st=(b-a)/64.;float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 float tr=1.,mu=dot(v,sd);vec3 L=vec3(0.);float dw=0.,dd=0.;float ph=mix(hg(mu,.62),hg(mu,-.18),.55)*.5+.28;
 for(int i=0;i<64;i++){float s=a+(float(i)+j)*st;vec3 p=v*s;float d=den(p,true);if(d>.004){float o=0.,g=46.;vec3 q=p;for(int k=0;k<6;k++){q+=sd*g;o+=den(q,k<2)*g;g*=1.55;}
   float be=exp(-o*.0085)*.72+exp(-o*.0021)*.28;float h=clamp((p.y-B0)/TH,0.,1.);vec3 am=mix(aH*.52,aT*.9+aH*.42,smoothstep(0.,.75,h));
   vec3 S=sL*be*ph*(1.-exp(-d*5.))*1.25+am;float k=1.-exp(-d*st*.0125);L+=tr*k*S;dw+=tr*k;dd+=tr*k*s;tr*=1.-k;if(tr<.012)break;}}
 float al=1.-tr;float ds=dw>0.?dd/dw:a;float hz=exp(-ds/24000.);vec3 air=skyAir(v);L=mix(air*al,L,hz);al*=smoothstep(.0,.035,v.y);L*=smoothstep(.0,.035,v.y);gl_FragColor=vec4(L,al);}`,un);
  const freeze=(T)=>{un.t.value=T;for(const k of['top','hor','sc'])un[k].value.copy(SKU[k].value);un.sd.value.copy(SKU.sd.value.y>.02?SKU.sd.value:new THREE.Vector3(-.45,.62,-.55).normalize());un.cov.value=SKU.cov.value;un.nt.value=SKU.nt.value;const n=SKU.nt.value,g=Math.max(0,Math.min(1,(SKU.cov.value-.45)/.55));un.sL.value.copy(LIN(SKU.sc.value)).multiplyScalar(2.5*(1-.8*g));un.sL.value.lerp(new THREE.Color(.012,.016,.028),Math.min(1,n*2.2));un.aT.value.copy(LIN(SKU.top.value)).multiplyScalar(.75);un.aH.value.copy(LIN(SKU.hor.value)).multiplyScalar(.95*(1-.35*g))};
  const run=(i,n)=>{const x0=Math.floor(W*i/S),x1=Math.floor(W*(i+n)/S);N.scissorTest=true;N.scissor.set(x0,0,x1-x0,H);p.go(R,N)};
  const swap=()=>{const o=A;A=B;B=N;N=o;SKU.d0.value=A.texture;SKU.d1.value=B.texture};
  return{tick(dt,T,hr){const k=[hr,SKU.cov.value];if(!key||Math.abs(k[0]-key[0])>.2||Math.abs(k[1]-key[1])>.34){key=k;freeze(T);run(0,S);swap();run(0,S);swap();mix=1;strip=-1;age=0;SKU.dx.value=1;return}
    age+=dt;if(strip<0){if(mix>=1&&age>3){freeze(T);key=k;strip=0}}else{run(strip,1);if(++strip>=S){strip=-1;swap();mix=0;age=0}}if(mix<1){mix=Math.min(1,mix+dt/5);if(mix>=1)age=0}SKU.dx.value=mix}}}

// ---- the frame: world, long shadows, haze and contact shading, wet reflections, bloom, grade
function makeFilm(R,scene,cam,O){const gl=R.getContext(),two=R.capabilities.isWebGL2,hf=two&&(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')),TY=hf?THREE.HalfFloatType:THREE.UnsignedByteType,v=new THREE.Vector2(),V=THREE.Vector3;
  const op=x=>Object.assign({type:TY,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false},x);let rt,fp,mist,comp,bl=[],tier='',FS=null;
  const sm=new THREE.OrthographicCamera(-1,1,1,-1,1,1400),smM=new THREE.Matrix4(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),ovr=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,color:0xffffff});let sAt=null,sDir=new V(),sT=9,sN=-1;
  const cu={tn:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2(.5,9500)},cw:{value:new THREE.Matrix4()},eye:{value:new V()},dz:{value:null}},sh={fs:{value:null},fm:{value:smM},fr:{value:200},ld:{value:new V(0,1,0)}};
  const COM=`uniform sampler2D dz;uniform vec2 tn,nf;uniform mat4 cw;uniform vec3 eye;
float Z(vec2 q){float d=texture2D(dz,q).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
vec3 VP(vec2 q,float z){return vec3((q*2.-1.)*tn*z,-z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
uniform sampler2D fs;uniform mat4 fm;uniform vec3 ld;uniform float fr;
float farS(vec3 p,float b){vec4 q=fm*vec4(p,1.);vec3 c=q.xyz;if(c.x<.002||c.y<.002||c.x>.998||c.y>.998)return 1.;return step(c.z-b,texture2D(fs,c.xy).r);}
vec3 NV(vec2 q,vec3 P,vec2 px){float r=Z(q+vec2(px.x,0.)),l=Z(q-vec2(px.x,0.)),t=Z(q+vec2(0.,px.y)),b=Z(q-vec2(0.,px.y));float z=-P.z;vec3 dx=abs(r-z)<abs(z-l)?VP(q+vec2(px.x,0.),r)-P:P-VP(q-vec2(px.x,0.),l);vec3 dy=abs(t-z)<abs(z-b)?VP(q+vec2(0.,px.y),t)-P:P-VP(q-vec2(0.,px.y),b);return normalize(cross(dx,dy));}
`;
  const wu={mistD:{value:.002},gy:{value:0},sL:{value:new THREE.Color()},aL:{value:new THREE.Color()},sLum:{value:1},aLum:{value:.3},wet:{value:0},T:{value:0},nr0:{value:0},cs:{value:0},nz:{value:NZ},fogR:{value:new THREE.Vector2()},lf:{value:null},lfo:{value:new THREE.Vector4()},lfa:{value:new THREE.Color(1,1,1)},lfg:{value:new THREE.Color(1,1,1)},lfm:{value:new THREE.Color(1,1,1)},hp:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4())},hd:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4())},hk:{value:new THREE.Vector2(1,0)},hI:{value:0}};
  const px=()=>({value:new THREE.Vector2()}),mpx=px(),cpx=px();let pMist,pComp;
  const build=()=>{const q=tier;
   pMist=Pass(`#define NA ${q==='high'?14:q==='med'?10:7}\n#define NF ${q==='high'?20:q==='med'?12:6}\n`+COM+`uniform vec2 px;uniform float mistD,gy;uniform vec3 sL,aL;
void main(){float z=Z(u);vec3 P=VP(u,z);float ao=1.;float j=ign(gl_FragCoord.xy);
if(z<150.){vec3 N=NV(u,P,px);float rw=mix(.55,2.2,smoothstep(4.,60.,z)),R1=min(rw/(z*tn.y*2.),.16),s=0.;for(int i=0;i<NA;i++){float f=(float(i)+j)/float(NA),a=(float(i)+j)*2.399963+j*6.283;vec2 q=u+vec2(cos(a)*tn.y/tn.x,sin(a))*R1*(.06+.94*f);vec3 d=VP(q,Z(q))-P;float vv=dot(d,d),vn=dot(d,N);float w=max(1.-vv/(rw*rw),0.);s+=w*w*max((vn-.012*z*.12-.02)/(sqrt(vv)+.02),0.);}ao=clamp(1.-s*2.5/float(NA),0.,1.);ao=mix(ao,1.,smoothstep(90.,150.,z));}
vec3 r=(cw*vec4(VP(u,1.),0.)).xyz;float L=length(r);r/=L;float lim=min(140.,z*L),ds=lim/float(NF),tr=1.,g=.70,m=dot(r,ld);float ph=(1.-g*g)/pow(1.+g*g-2.*g*m,1.5)*.24+.10;vec3 I=vec3(0.);
for(int i=0;i<NF;i++){vec3 p=eye+r*((float(i)+j)*ds);float d=mistD*exp(-max(p.y-gy,0.)*.045);float l=1.-exp(-ds*d);I+=tr*l*(aL+sL*ph*farS(p,.0006));tr*=1.-l;}
gl_FragColor=vec4(I,ao);}`,Object.assign({px:mpx,mistD:wu.mistD,gy:wu.gy,sL:wu.sL,aL:wu.aL},cu,sh));
   pComp=Pass(`#define NB ${q==='low'?2:q==='med'?4:6}
#define SSR ${q==='low'?0:q==='med'?14:22}\n#define FR ${q==='low'?'1024.':'1536.'}\n`+COM+GL_SKY+`uniform sampler2D t,ms,nz,lf;uniform vec4 lfo,hp[6],hd[6];uniform vec3 lfa,lfg,lfm;uniform vec2 hk;uniform float hI;uniform vec2 px,mx,fogR;uniform float mistD,gy,sLum,aLum,wet,T,nr0,cs;
vec4 up(float z){vec2 l=u/mx-.5,f=fract(l),b=floor(l)+.5;vec4 s=vec4(0.);float w=0.;for(int i=0;i<2;i++)for(int k=0;k<2;k++){vec2 o=vec2(float(i),float(k)),q=(b+o)*mx;float a=(i==0?1.-f.x:f.x)*(k==0?1.-f.y:f.y)*1.;a=(a+.02)/(.02*z+.004*z*z+abs(Z(q)-z));s+=texture2D(ms,q)*a;w+=a;}return s/w;}
float n2(vec2 p){return texture2D(nz,p/256.).r;}
// a dipped headlamp: wide soft spread, bright middle, dark above the cut-off, which lifts towards the left kerb.
// p: lamp centre, half the gap between the two lamps; d: heading x z, slope of the road, strength; k: car (1) or bicycle (0)
vec3 beam(vec4 p,vec4 d,vec2 k,vec3 w,vec3 n){vec3 r=w-p.xyz;float f=dot(r.xz,d.xy);if(f<.05||f>95.)return vec3(0.);float s=r.x*-d.y+r.z*d.x,v=r.y-f*d.z,E=0.;
 for(int i=0;i<2;i++){float g=i==0?p.w:-p.w,a=(s+g)/(f+.06)+sign(g)*.012,e=v/(f+.06),t=e-.05*smoothstep(0.,-.35,a);
  float h=mix(.34,.42,k.x);E+=(exp(-a*a/(h*h))*.42+exp(-a*a/.0145)*1.05)*(exp(-pow((e+.03)/.17,2.))+.42*exp(-pow((e+.12)/.42,2.)))*mix(1.,.045,smoothstep(-.012,.035,t));}
 float q=dot(r,r),nl=max(dot(n,-r)/sqrt(q),0.);return mix(vec3(1.,.93,.80),vec3(1.,.85,.62),k.x)*(d.w*E*(.24+.76*nl)/(1.+q/150.)*smoothstep(95.,45.,f));}
void main(){vec4 s4=texture2D(t,u);vec3 c=s4.rgb;float z=Z(u);if(z<nf.y*.92){vec3 P=VP(u,z),w=(cw*vec4(P,1.)).xyz;vec3 N=normalize((cw*vec4(NV(u,P,px),0.)).xyz);float nl=max(dot(N,ld),0.);
 vec4 m=vec4(0.,0.,0.,1.);float j=ign(gl_FragCoord.xy);
 // long shadows past the reach of the sharp map
 float k=smoothstep(nr0,nr0+9.,length(w-eye));
#if SSR==0
 if(sLum>.02&&nl>0.){float b=(.16+z*.004)/1400.+.0004,a=j*6.283,S=0.;vec4 q=fm*vec4(w+N*.16,1.);vec2 e2=abs(q.xy-.5);k=1.-smoothstep(.43,.49,max(e2.x,e2.y));if(k>0.)for(int i=0;i<3;i++){float f=float(i);vec2 o=(q.xy+vec2(cos(a+f*2.1),sin(a+f*2.1))*.0007)*FR-.5,g=fract(o);o=(floor(o)+.5)/FR;float t=1./FR,d=q.z-b;S+=mix(mix(step(d,texture2D(fs,o).r),step(d,texture2D(fs,o+vec2(t,0.)).r),g.x),mix(step(d,texture2D(fs,o+vec2(0.,t)).r),step(d,texture2D(fs,o+vec2(t,t)).r),g.x),g.y);}else S=3.;c*=mix(1.,aLum/(aLum+sLum*nl),(1.-S/3.)*k);}
#else
 if(k>0.&&sLum>.02){float b=(.35+z*.004)/1400.+.0007,a=j*6.283,r=.0011+z*.0000022,S=0.;for(int i=0;i<5;i++){float f=float(i);vec2 o=vec2(cos(a+f*2.4),sin(a+f*2.4))*r*sqrt((f+.5)/5.);vec4 q=fm*vec4(w+N*.12,1.);q.xy+=o;S+=(q.x<.003||q.y<.003||q.x>.997||q.y>.997)?1.:step(q.z-b,texture2D(fs,q.xy).r);}S/=5.;c*=mix(1.,aLum/(aLum+sLum*nl),(1.-S)*k);}
#endif
 // cloud shadow drifting over the padi
 if(cs>0.){vec2 q=(w.xz+vec2(T*7.,T*3.)+ld.xz/max(ld.y,.2)*900.)/2300.*1.;float h=n2(q+.5)*.62+n2(q*2.55+9.)*.38;c*=1.-cs*smoothstep(.55,.72,h);}
 // lamps at night. What a surface shows under moon and sky gives its own colour; lamp light then falls on that
 if(lfo.w>0.||hI>0.){vec3 lit=vec3(0.),n=normalize(mix(N,vec3(0.,1.,0.),smoothstep(60.,220.,z)*.7));float gz=step(.95,s4.a)*step(s4.a,.998);n=normalize(mix(n,vec3(0.,1.,0.),gz*.85));
  if(lfo.w>0.){vec2 q=(w.xz-lfo.xy)*lfo.z,e=min(q,1.-q);float fd=smoothstep(0.,.08,min(e.x,e.y));if(fd>0.){vec4 k=texture2D(lf,q);float I=k.b*k.b*2.*fd;if(I>.0004){float H=k.a*62.-2.-w.y;vec2 o=(k.rg*2.-1.)*36.;vec3 l=normalize(vec3(o.x,max(H,.4),o.y));lit+=vec3(1.,.73,.43)*(.62*I*min((max(dot(n,l),0.)*.82+.18)/max(l.y*.82+.18,.4),1.7)*smoothstep(.1,3.,H));}}}
  for(int i=0;i<NB;i++)if(hd[i].w>0.)lit+=beam(hp[i],hd[i],i==0?hk:vec2(1.,0.),w,n);
  if(lit.r>.0005){lit*=1.-.35*gz;vec3 a=c/(mix(lfg,lfa,n.y*.5+.5)+lfm*max(dot(n,ld),0.)+.004);a/=1.+max(0.,max(a.r,max(a.g,a.b))-.22)*2.6;c+=a*lit;}}
 m=up(z);c*=mix(vec3(m.a),vec3(1.),pow(clamp(c,0.,1.),vec3(.8))*.35);
 // wet road, canals and flooded padi. Surfaces write how mirror-like they are into alpha
 float rf=1.-s4.a;if(rf>.04&&N.y>(z<40.?.8:.2)){vec2 q=w.xz;float am=.012+.03*wet;vec3 n=normalize(vec3((n2(q*6.+T*3.)-.5)*am+(n2(q*23.-T*7.)-.5)*am*.8,1.,(n2(q.yx*6.7-T*2.6)-.5)*am+(n2(q.yx*21.+T*6.)-.5)*am*.8));vec3 V=normalize(w-eye),r=reflect(V,n);r.y=abs(r.y)+.004;float F=.025+.975*pow(1.-clamp(dot(-V,n),0.,1.),5.);vec3 e=skyAll(normalize(r));
#if SSR>0
  mat3 iw=mat3(cw[0].xyz,cw[1].xyz,cw[2].xyz);const float K=${q==='med'?'1.42':'1.27'};vec3 rv=r*iw;float d=.25+j*.07;for(int i=0;i<SSR;i++){vec3 h=P+rv*d;if(h.z>-.3)break;vec2 q2=h.xy/(-h.z*tn)*.5+.5;if(q2.x<0.||q2.x>1.||q2.y<0.||q2.y>1.)break;float g=-h.z-Z(q2);if(g>0.&&g<d*.34+.25){float ed=smoothstep(0.,.08,min(min(q2.x,1.-q2.x),1.-q2.y));float a=d/K,b=d;for(int k=0;k<4;k++){float o=(a+b)*.5;h=P+rv*o;q2=h.xy/(-h.z*tn)*.5+.5;if(-h.z-Z(q2)>0.)b=o;else a=o;}e=mix(e,texture2D(t,q2).rgb,ed*(1.-smoothstep(d*.2+.12,d*.34+.25,g)));break;}d*=K;}
#endif
  c=mix(c,e,min(1.,F*1.15)*rf);}
 vec3 rr=w-eye;float L=length(rr);float tm=exp(-mistD*min(L,140.)*exp(-max(mix(eye.y,w.y,.5)-gy,0.)*.045));c=c*tm+m.rgb;
 // the sun side of the distance glows with the sky behind it
 float ff=smoothstep(fogR.x,fogR.y,z),sg=max(dot(rr/L,sd),0.);c+=pow(sc,vec3(2.2))*(pow(sg,7.)*.17+pow(sg,60.)*.1)*ff*(1.-cov*.85);
 }else c+=up(z).rgb*.6;
gl_FragColor=vec4(max(c,0.),1.);}`,Object.assign({t:{value:null},ms:{value:null},px:cpx,mx:mpx,mistD:wu.mistD,gy:wu.gy,sLum:wu.sLum,aLum:wu.aLum,wet:wu.wet,T:wu.T,nr0:wu.nr0,cs:wu.cs,nz:wu.nz,fogR:wu.fogR,lf:wu.lf,lfo:wu.lfo,lfa:wu.lfa,lfg:wu.lfg,lfm:wu.lfm,hp:wu.hp,hd:wu.hd,hk:wu.hk,hI:wu.hI},cu,sh,SKU))};
  const pB=Pass(`uniform sampler2D t;uniform vec2 px;uniform float th;vec3 tap(vec2 o){vec3 c=min(texture2D(t,u+o).rgb,vec3(24.));float p=max(c.r,max(c.g,c.b));return th>0.?c*max(0.,p-th)/max(p,.001):c;}void main(){vec2 d=px*1.1;gl_FragColor=vec4((tap(d)+tap(-d)+tap(vec2(d.x,-d.y))+tap(vec2(-d.x,d.y)))*.25,1.);}`,{t:{value:null},px:px(),th:{value:0}});
  const pG=Pass(COM+`uniform sampler2D t,f,b0,b1,b2,b3;uniform float ex,wet,nite,fpo,sh,T,aa;uniform vec2 px;uniform mat4 pv;uniform vec4 me;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 src(vec2 q){return texture2D(t,q).rgb;}
void main(){vec3 c=src(u);float z=Z(u);float j=ign(gl_FragCoord.xy+fract(T*7.)*61.);
 if(aa>.5){vec3 n=src(u+vec2(0.,px.y)),s=src(u-vec2(0.,px.y)),e=src(u+vec2(px.x,0.)),w=src(u-vec2(px.x,0.));vec3 W=vec3(.3,.59,.11);float a=dot(n,W),b=dot(s,W),g=dot(e,W),h=dot(w,W),l=dot(c,W),mx=max(l,max(max(a,b),max(g,h))),mn=min(l,min(min(a,b),min(g,h)));if(mx-mn>mx*.18){vec2 d=vec2(-(a-b),g-h);d/=max(abs(d.x),abs(d.y))+1e-4;c=(src(u+d*px*.5)+src(u-d*px*.5)+c)*.3333;}else{vec3 k=c*4.-n-s-e-w;c=max(c+clamp(k*.16,-c*.16,c*.16),0.);}}
 if(sh>0.){vec3 w=(cw*vec4(VP(u,min(z,900.)),1.)).xyz;float ms=smoothstep(me.w,me.w+.5,length(w-me.xyz));vec4 q=pv*vec4(w,1.);vec2 d=(u-(q.xy/q.w*.5+.5))*sh*ms;float l=length(d);d*=min(1.,.035/max(l,1e-5));if(l>.0006){vec3 a=vec3(0.);for(int i=0;i<8;i++)a+=src(clamp(u-d*((float(i)+j)/8.-.5),.001,.999));c=a/8.;}}
 if(fpo>.5){vec4 k=texture2D(f,u);c=c*(1.-clamp(k.a,0.,1.))+k.rgb;}
 c+=texture2D(b0,u).rgb*.12+texture2D(b1,u).rgb*.10+texture2D(b2,u).rgb*.085+texture2D(b3,u).rgb*.08;
 float m=0.;for(int i=0;i<8;i++){float a=float(i)*2.4;m+=dot(min(texture2D(b3,vec2(.5,.48)+vec2(cos(a),sin(a))*(.10+.035*float(i))).rgb,vec3(4.)),vec3(.21,.72,.07))*.125;}
 float e=ex*mix(clamp(1.12/(.78+.34*m*ex),.8,1.28),1.,nite);vec2 p=u-vec2(.5,.52);c*=e*(1.-.62*dot(p,p));
 c=pow(aces(c*1.04),vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.22);float l=dot(c,vec3(.3,.59,.11));{float mx=max(c.r,max(c.g,c.b)),sa=(mx-min(c.r,min(c.g,c.b)))/max(mx,.02);c=mix(vec3(l),c,.95-.24*sa*sa-wet*.12);}float gr=smoothstep(.02,.25,c.g-max(c.r*.94,c.b));c=mix(c,vec3(l)*vec3(1.02,1.0,.62),gr*.34);c+=vec3(.012,.004,-.010)*smoothstep(.5,1.,l)+vec3(-.006,.0,.010)*(1.-smoothstep(0.,.4,l));
 float g=ign(gl_FragCoord.xy+17.*fract(T*3.1))-.5;c+=g*(1.6/255.);gl_FragColor=vec4(c,1.);}`,{t:{value:null},f:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},ex:{value:.6},wet:{value:0},nite:{value:0},fpo:{value:0},sh:{value:0},T:{value:0},aa:{value:0},px:cpx,pv:{value:new THREE.Matrix4()},me:{value:new THREE.Vector4()},dz:cu.dz,tn:cu.tn,nf:cu.nf,cw:cu.cw,eye:cu.eye,fs:sh.fs,fm:sh.fm,ld:sh.ld,fr:sh.fr});
  const pvN=new THREE.Matrix4(),pvO=new THREE.Matrix4();let first=true;
  const api={get rt(){return rt},get fp(){return fp},wu,
   size(gfx){R.getDrawingBufferSize(v);for(const o of[rt,fp,mist,comp,...bl])if(o){if(o.depthTexture)o.depthTexture.dispose();o.dispose()}const w=v.x,h=v.y,dt=()=>{const d=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;return d};
     const mk=(a,b,o)=>{if(two&&gfx!=='low'&&o.ms){const t=new THREE.WebGLMultisampleRenderTarget(a,b,op({depthBuffer:true}));t.samples=4;return t}return new THREE.WebGLRenderTarget(a,b,op({depthBuffer:!!o.d}))};
     rt=mk(w,h,{ms:1,d:1});rt.depthTexture=dt();fp=mk(w,h,{ms:1,d:1});const mw=Math.ceil(w/2),mh=Math.ceil(h/2);mist=mk(mw,mh,{});mist.texture.minFilter=mist.texture.magFilter=THREE.NearestFilter;comp=mk(w,h,{});bl=[4,8,16,32].map(s=>mk(Math.max(2,Math.ceil(w/s)),Math.max(2,Math.ceil(h/s)),{}));mpx.value.set(1/mw,1/mh);cpx.value.set(1/w,1/h);cu.dz.value=rt.depthTexture;first=true;
     if(tier!==gfx){tier=gfx;build();if(FS){FS.depthTexture.dispose();FS.dispose()}const n=gfx==='high'?2048:gfx==='med'?1536:1024;FS=new THREE.WebGLRenderTarget(n,n,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});FS.depthTexture=new THREE.DepthTexture(n,n,THREE.UnsignedIntType);FS.depthTexture.minFilter=FS.depthTexture.magFilter=THREE.NearestFilter;sh.fs.value=FS.depthTexture;sh.fr.value=gfx==='high'?300:gfx==='med'?260:80;sAt=null}},
   // sun's view of the surroundings, redrawn only after riding on or when the light turns
   shadow(dt,x,y,z,dir,on,nch){sT+=dt;if(!on)return;const r=sh.fr.value;if(sAt&&Math.hypot(x-sAt.x,z-sAt.z)<r*(tier==='low'?.22:.13)&&sDir.dot(dir)>.99985&&(sN===nch||sT<1.2))return;sAt=new V(x,y,z);sDir.copy(dir);sT=0;sN=nch;sh.ld.value.copy(dir);
     Object.assign(sm,{left:-r,right:r,top:r,bottom:-r,near:1,far:1401});sm.position.set(x,y,z).addScaledVector(dir,700);sm.up.set(0,1,0);sm.lookAt(x,y,z);const q=2*r/FS.width;sm.updateMatrixWorld();sm.updateProjectionMatrix();smM.copy(bias).multiply(sm.projectionMatrix).multiply(sm.matrixWorldInverse);
     const h=O.hide().filter(o=>o&&o.visible);h.forEach(o=>o.visible=false);const f=scene.fog,au=R.shadowMap.autoUpdate;scene.fog=null;scene.overrideMaterial=ovr;R.shadowMap.autoUpdate=false;R.setRenderTarget(FS);R.clear();R.render(scene,sm);scene.overrideMaterial=null;scene.fog=f;R.shadowMap.autoUpdate=au;h.forEach(o=>o.visible=true)},
   draw(o){cam.updateMatrixWorld();cu.cw.value.copy(cam.matrixWorld);cu.eye.value.setFromMatrixPosition(cam.matrixWorld);const th=Math.tan(cam.fov*Math.PI/360);cu.tn.value.set(th*cam.aspect,th);cu.nf.value.set(cam.near,cam.far);
     pMist.go(R,mist);pComp.u.t.value=rt.texture;pComp.u.ms.value=mist.texture;pComp.go(R,comp);
     let s=comp;bl.forEach((b,i)=>{pB.u.t.value=s.texture;pB.u.px.value.set(1/s.width,1/s.height);pB.u.th.value=i?0:o.th;pB.go(R,b);s=b});
     pvN.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const u=pG.u;u.t.value=comp.texture;u.f.value=fp.texture;u.fpo.value=o.fp?1:0;bl.forEach((b,i)=>u['b'+i].value=b.texture);u.ex.value=o.ex;u.wet.value=o.wet;u.nite.value=o.nite;u.T.value=o.T;u.aa.value=tier==='low'?1:0;u.sh.value=first||tier==='low'||!o.blur?0:Math.min(1.4,.5*.0167/Math.max(.004,o.dt)*1.6);u.pv.value.copy(first?pvN:pvO);u.me.value.set(o.me.x,o.me.y,o.me.z,o.me.r);pG.go(R,null);pvO.copy(pvN);first=false}};
  return api}
