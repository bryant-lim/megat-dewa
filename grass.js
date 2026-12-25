// Grass and young padi close to the rider: clumps of real blades that lean, sway and part around you.
// The clumps live in a square that travels with the rider. One that falls off the back edge is planted again at the front,
// so only a handful are worked out per frame. Colour is set at planting; shape and wind are done on the graphics chip.
const GRASS=(()=>{const canvas2=n=>{const c=document.createElement('canvas');c.width=c.height=n;return c.getContext('2d')};
  const LV={low:{n:1700,box:28,b:8},med:{n:5000,box:34,b:14},high:{n:12000,box:46,b:17}};
  // the average colour of the lawn photograph, so that a clump's foot matches the ground it stands in
  const AV=(()=>{try{const g=canvas2(1);g.drawImage(IMG.grass,0,0,1,1);return[...g.getImageData(0,0,1,1).data].slice(0,3).map(v=>v/255)}catch(e){return[.33,.36,.17]}})();
  const un={tt:TXU.tt,gR:{value:20},gE:{value:new THREE.Vector4()},gn8:{value:0}};
  const mat=new THREE.MeshLambertMaterial({side:THREE.DoubleSide});
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,un);
    s.vertexShader=`attribute vec4 iA;attribute vec3 iB,iC,iD;attribute vec2 sd;uniform float tt,gR,gn8;uniform vec4 gE;varying vec3 gC;
`+s.vertexShader.replace('#include <beginnormal_vertex>',`float gc=cos(iB.x),gs=sin(iB.x);vec3 gp=vec3(position.x*gc-position.z*gs,position.y,position.x*gs+position.z*gc);
vec2 gs2=vec2(sd.x*gc-sd.y*gs,sd.x*gs+sd.y*gc),g2=iA.xz-gE.xy;float gd=length(g2),gf=1.-smoothstep(gR*.70,gR,gd),gy=gp.y;
vec3 objectNormal=normalize(vec3(gp.x*.5,1.,gp.z*.5));`).replace('#include <begin_vertex>',`float gH=iA.w*gf,gw=iB.y,wd=1.+gd*.11;
vec3 transformed=vec3(gp.x*gw+gs2.x*wd,gy*gH,gp.z*gw+gs2.y*wd);
{float gu=.55+.45*sin(tt*.9+iA.x*.11+iA.z*.07),b=gy*gy*gH;transformed.x+=b*(.30*gu*sin(tt*1.9+iA.x*.4+iA.z*.3)+.10);transformed.z+=b*.16*sin(tt*2.6+iA.z*.5+iB.x);
float k=1.-smoothstep(.25,.95,gd);vec2 o=g2/max(gd,.05);transformed.xz+=o*k*gE.w*gy*(.25+gH*.5);transformed.y*=1.-.6*k*gE.w;}
transformed+=iA.xyz;if(gH<.004)transformed.y-=2.;
gC=mix(iC,iD,gy);`).replace('#include <lights_lambert_vertex>',`#include <lights_lambert_vertex>
#if NUM_DIR_LIGHTS>0
{vec3 L=directionalLights[0].direction;float bk=pow(clamp(dot(-geometry.viewDir,L),0.,1.),3.);vLightFront+=directionalLights[0].color*vec3(.9,1.,.35)*gy*(.10+.75*bk)*(1.-gn8);}
#endif
vLightFront*=.72+.34*gy;vIndirectFront*=.66+.42*gy;vLightFront*=1.-.15*gn8;vIndirectFront*=1.-.15*gn8;vLightBack=vLightFront;vIndirectBack=vIndirectFront;`);
    s.fragmentShader='varying vec3 gC;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=gC;diffuseColor.a=.965;')};
  let m=null,L=[],A,B,C,D,lv=null,fr=true,X=1e9,Z=1e9;const q=rng(911);
  // the same soft noise as the lawn shader, worked out once per clump when it is planted
  const fr1=v=>v-Math.floor(v),gh=(x,y)=>{x=fr1(x*.1031);y=fr1(y*.1030);const d=x*(y+33.33)+y*(x+33.33);x+=d;y+=d;return fr1((x+y)*x)},gv=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(gh(i,j),gh(i+1,j),u),lerp(gh(i,j+1),gh(i+1,j+1),u),v)};
  const C1=new Float32Array(3),C2=new Float32Array(3),two=(a,b,f)=>{for(let q=0;q<3;q++){C1[q]=Math.max(0,a[q]*f);C2[q]=Math.max(0,b[q]*f)}};
  function tint(x,z,k,rr){if(k<.5){const n=gv(x*.06,z*.06),g=AV[0]*.3+AV[1]*.59+AV[2]*.11,v=fr1(rr*7.3),lo=[.72,.80,.70],hi=[1.10,.97,.86],ve=[.98,.88,.92],t0=[.80,.84,.72],t1=[1.10,1.24,.78],ad=[.03,.045,0],dry=[.62,.55,.34];
      for(let q=0;q<3;q++){const c=lerp(g,AV[q],.8)*lerp(lo[q],hi[q],n)*ve[q]*lerp(t0[q],t1[q],v);C1[q]=c*.80;C2[q]=c*1.42+ad[q];if(v>.86)C2[q]=lerp(C2[q],dry[q],.7)}}
    else if(k<1.5)two([.16,.25,.08],[.45,.58,.20],.86+.3*fr1(rr*5.1));else if(k<2.5)two([.34,.32,.12],[.86,.69,.30],.84+.3*fr1(rr*5.1));else two([.20,.30,.10],[.44,.62,.24],1);
    for(let q=0;q<3;q++){C1[q]=Math.pow(C1[q],2.2);C2[q]=Math.pow(C2[q],2.2)}}
  const mod=(a,b)=>(a%b+b)%b;
  // one clump: thin blades fan out from a loose foot, each a single tapering leaf. sd holds the half width, kept apart so far blades can be drawn wider
  const clump=b=>{const p=[],w=[],ix=[],r=rng(77);for(let i=0;i<b;i++){const a=i*2.399+r()*.6,c=Math.cos(a),s=Math.sin(a),f=.52*Math.sqrt((i+.5)/b),h=.50+r()*.55,le=.14+r()*.34,wd=.011+r()*.006,o=p.length/3,t=r()*6.3,u=Math.cos(t)*wd,v=Math.sin(t)*wd;
      p.push(c*f,0,s*f,c*f,0,s*f,c*(f+le),h,s*(f+le));w.push(u,v,-u,-v,0,0);ix.push(o,o+1,o+2)}return{p,w,ix}};
  function build(scene,gfx){const v=LV[gfx]||LV.med;if(m){scene.remove(m);m.geometry.dispose()}lv=v;const c=clump(v.b),g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(c.p,3));g.setAttribute('sd',new THREE.Float32BufferAttribute(c.w,2));g.setIndex(c.ix);
    A=new THREE.InstancedBufferAttribute(new Float32Array(v.n*4),4).setUsage(THREE.DynamicDrawUsage);B=new THREE.InstancedBufferAttribute(new Float32Array(v.n*3),3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('iA',A);g.setAttribute('iB',B);C=new THREE.InstancedBufferAttribute(new Float32Array(v.n*3),3).setUsage(THREE.DynamicDrawUsage);D=new THREE.InstancedBufferAttribute(new Float32Array(v.n*3),3).setUsage(THREE.DynamicDrawUsage);g.setAttribute('iC',C);g.setAttribute('iD',D);g.instanceCount=v.n;
    m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.receiveShadow=true;m.matrixAutoUpdate=false;un.gR.value=v.box/2;L=[];for(let i=0;i<v.n;i++)L.push(q()*v.box,q()*v.box,q());scene.add(m);X=1e9;fr=true;return m}
  // what grows here: height, width, kind, ground height. null where nothing does
  const o={h:0,w:0,k:0,y:0};
  function plant(W,x,z,k,season){if(W.paved(x,z))return null;if(Math.abs(x-1480)<270&&Math.abs(z-1050)<140){const b=BR.at(x,z);if(b&&b.d<6)return null}const r=W.road(x,z),e=r?r.e:9;if(e<.30)return null;const vg=r&&e<2.2&&r.s.c<4;if(!vg&&(W.mask(x,z,2)>.3||W.keep(x,z)))return null;if(W.bld(x,z,.3))return null;const c=W.canal(x,z),ce=c?c.e:9;if(ce<.5)return null;const y=W.H(x,z),v=Math.max(W.mask(x,z,0),W.mask(x,z,1)*.8);
    if(v<.17&&e>2.6&&ce>3.5&&y<1){const s=Math.hypot(x-1180,z-1560)<700?0:season;o.k=s===0?3:s;o.h=s===0?.30:.80*(.86+k*.28);o.w=s===0?.42:.62;o.y=y-.03;return o}
    // short by the wheel tracks, taller where nobody walks
    o.k=0;o.h=(e<1.2?.07:.09)+k*k*k*(e<1.2?.14:.30);o.w=.55+k*.30;o.y=y+(e<1.1?r.s.y-.10:e<2.4?Math.max(0,lerp(r.s.y-.10,-.1,(e-1.1)/1.3)):ce<2?.24:0)-.015;return o}
  // part: how strongly blades bend away from the rider (0 when driving)
  function tick(W,P,season,part){if(!m)return;un.gE.value.set(P.x,P.z,0,part);if(Math.abs(P.x-X)<.02&&Math.abs(P.z-Z)<.02)return;X=P.x;Z=P.z;const n=lv.n,b=lv.box,a=A.array,d=B.array;let ch=false;
    for(let i=0;i<n;i++){const x=P.x+mod(L[i*3]-P.x+b/2,b)-b/2,z=P.z+mod(L[i*3+1]-P.z+b/2,b)-b/2,j=i*4;if(!fr&&Math.abs(x-a[j])<.05&&Math.abs(z-a[j+2])<.05)continue;ch=true;const k=L[i*3+2],g=plant(W,x,z,k,season);a[j]=x;a[j+2]=z;if(g){a[j+1]=g.y;a[j+3]=g.h;d[i*3]=k*40;d[i*3+1]=g.w;d[i*3+2]=g.k;tint(x,z,g.k,k*40);C.array.set(C1,i*3);D.array.set(C2,i*3)}else{a[j+1]=-9;a[j+3]=0;d[i*3+2]=0}}
    fr=false;if(ch){A.needsUpdate=B.needsUpdate=C.needsUpdate=D.needsUpdate=true}}
  return{build,tick,plant,fresh(){X=1e9;fr=true},night(v){un.gn8.value=v},get mesh(){return m}}})();
