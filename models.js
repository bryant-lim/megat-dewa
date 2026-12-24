// Shapes: a small mesh builder, textures, trees, vehicles, bicycle and rider.
const V3=THREE.Vector3,TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
function rng(s){s=(s*2654435761)>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const RGB=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];

class Mesh3{ // collects quads and triangles with per-face normals, uv and colour
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[]}
  tri(a,b,c,col,uv){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;
    this.p.push(...a,...b,...c);for(let i=0;i<3;i++){this.n.push(x,y,z);this.c.push(...col)}
    this.u.push(...(uv||[0,0,0,0,0,0]))}
  quad(a,b,c,d,col,r){r=r||[0,0,0,0];this.tri(a,b,c,col,[r[0],r[1],r[2],r[1],r[2],r[3]]);this.tri(a,c,d,col,[r[0],r[1],r[2],r[3],r[0],r[3]])}
  box(cx,cy,cz,w,h,d,col,r){const x0=cx-w/2,x1=cx+w/2,y0=cy-h/2,y1=cy+h/2,z0=cz-d/2,z1=cz+d/2;
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,r);this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col,r);
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col,r);this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,r);
    this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],col,r)}
  add(g,m,col){g=g.index?g.toNonIndexed():g.clone();if(m)g.applyMatrix4(m);const p=g.attributes.position.array,n=g.attributes.normal.array;
    for(let i=0;i<p.length;i++){this.p.push(p[i]);this.n.push(n[i])}
    for(let i=0;i<p.length/3;i++){this.u.push(0,0);this.c.push(...col)}return this}
  geo(){const g=new THREE.BufferGeometry(),f=(k,a,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(a,s));
    f('position',this.p,3);f('normal',this.n,3);f('uv',this.u,2);f('color',this.c,3);g.computeBoundingSphere();return g}
}
const M4=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new V3(sx||1,sy||sx||1,sz||sx||1));
const VC=new THREE.MeshLambertMaterial({vertexColors:true});

// Phones close a tab that uses too much memory. Touch screens draw signs and walls at half size,
// and every picture and static mesh is dropped from main memory once the graphics chip has its copy.
const LITE=matchMedia('(pointer:coarse)').matches,freeCv=c=>{c.width=c.height=1};
function canvasTex(w,h,f,rep){const c=document.createElement('canvas'),k=LITE&&Math.max(w,h)>256?.5:1,g=c.getContext('2d');c.width=Math.round(w*k);c.height=Math.round(h*k);if(k<1)g.scale(c.width/w,c.height/h);f(g,w,h);const t=new THREE.CanvasTexture(c);t.onUpdate=()=>freeCv(c);t.anisotropy=4;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
const NOIMG=document.createElement('canvas');freeCv(NOIMG);
function dropArrays(g){if(!g.boundingSphere)g.computeBoundingSphere();const f=function(){this.array=null};for(const k in g.attributes){const a=g.attributes[k];(a.isInterleavedBufferAttribute?a.data:a).onUpload(f)}if(g.index)g.index.onUpload(f)}
// 44 bytes a vertex down to 28: normals and colours fit in single bytes
function slim(root,skip){const seen=new Set(skip||[]);root.traverse(o=>{const g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||!g||!g.attributes||seen.has(g))return;seen.add(g);const put=(k,A,m,lo)=>{const a=g.attributes[k];if(!a||a.itemSize!==3||a.isInstancedBufferAttribute||!(a.array instanceof Float32Array))return;const s=a.array,n=a.count,d=new A(n*4);for(let i=0,p=0,q=0;i<n;i++,q++)for(let j=0;j<3;j++){const v=s[p++];if(!(v>=lo&&v<=1.0001))return;d[q++]=v*m+(v<0?-.5:.5)}g.setAttribute(k,new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(d,4),3,0,true))};put('normal',Int8Array,127,-1.0001);put('color',Uint8Array,255,0);dropArrays(g)})}
// things that never move need their place worked out only once
function still(root){root.updateMatrixWorld(true);root.traverse(o=>{o.matrixAutoUpdate=false});root.updateMatrixWorld=()=>{}}
function photo(k,rep){const t=new THREE.Texture(IMG[k]);t.needsUpdate=true;t.onUpdate=()=>{t.image=NOIMG};t.anisotropy=8;if(rep!==false)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
// photo surfaces shared by the ground, road and water shaders
const TXU={gt:{value:photo('grass')},gn:{value:photo('grass_n')},at:{value:photo('asphalt')},an:{value:photo('asphalt_n')},md:{value:photo('mud')},dt:{value:photo('dirt')},pv:{value:photo('paving')},skyC:{value:new THREE.Color(.7,.8,.9)},tt:{value:0},wetR:{value:0}};
const ENV=photo('env',false);ENV.mapping=THREE.EquirectangularReflectionMapping;
const wcell=(g,k,n)=>g.drawImage(IMG[n?'walls_n':'walls'],k%4*IMG.walls.width/4,(k>>2)*IMG.walls.height/2,IMG.walls.width/4,IMG.walls.height/2,0,0,512,512);
const GL_NOISE=`float rh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1,0)),f.x),mix(rh(i+vec2(0,1)),rh(i+1.),f.x),f.y);}
uniform sampler2D gt,gn,at,an,md,dt,pv;uniform vec3 skyC;uniform float tt;
vec3 turf(vec2 w){vec3 a=texture2D(gt,w*.42).rgb,b=texture2D(gt,w.yx*.093+.3).rgb;float n=rn(w*.06),k=rn(w*.31);vec3 c=mix(a,b,.42);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.80);c*=mix(vec3(.72,.80,.70),vec3(1.10,.97,.86),n);vec3 d=texture2D(dt,w*.27).rgb*vec3(.58,.56,.53);return mix(c,d,smoothstep(.70,.92,k*.65+n*.42)*.62);}
`;
function speck(g,x,y,w,h,n,a,b){const r=rng(n+7);for(let i=0;i<n;i++){const v=lerp(a,b,r())|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(x+r()*w,y+r()*h,1+r()*3,1+r()*3)}}

// ---- building atlas, 4 x 4 cells of 512 px, painted to look weathered
const CELL={plain:0,win:1,door:2,shut:3,zinc:4,tile:5,plank:6,open:7,wwin:8,metal:9,long:10,wdoor:11,flat:12,nako:13,conc:14};
function cell(k){const i=CELL[k],x=i%4,y=i>>2,e=1/128;return[x/4+e,1-(y+1)/4+e,(x+1)/4-e,1-y/4-e]}
const NOISE=[8,20,64,256].map((n,k)=>{const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n),r=rng(40+k);for(let i=0;i<n*n;i++){const v=r()*255;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0);return c});
function grain(g,w,h,a,sx,sy,mode){g.save();g.imageSmoothingEnabled=true;g.globalCompositeOperation=mode||'overlay';NOISE.forEach((c,k)=>{g.globalAlpha=a*[.9,.7,.5,.55][k];g.drawImage(c,0,0,Math.max(2,c.width*(sx||1)),Math.max(2,c.height*(sy||1)),0,0,w,h)});g.restore()}
function patches(g,r,n,x,y,w,h,s,col,a){g.save();g.fillStyle=col;for(let i=0;i<n;i++){const px=x+r()*w,py=y+r()*h,z=s*(.4+r());for(let k=0;k<9;k++){g.globalAlpha=a*r();g.beginPath();g.ellipse(px+(r()-.5)*z*1.6,py+(r()-.5)*z*2,z*(.2+r()*.5),z*(.2+r()*.6),r()*3,0,7);g.fill()}}g.restore()}
function atlas(glow,spec){const N=glow?1024:2048;return canvasTex(N,N,g=>{g.scale(N/2048,N/2048);const r=rng(91);
  const at=(k,f)=>{const i=CELL[k];g.save();g.translate(i%4*512,(i>>2)*512);g.beginPath();g.rect(0,0,512,512);g.clip();f();g.restore()};
  g.fillStyle=glow?'#000':'#fff';g.fillRect(0,0,2048,2048);
  const lg=(x0,y0,x1,y1,...st)=>{const d=g.createLinearGradient(x0,y0,x1,y1);st.forEach(([o,c])=>d.addColorStop(o,c));return d},rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const streak=(x,y,w,n,l,a)=>{for(let i=0;i<n;i++){const sx=x+r()*w,L=l*(.3+r()*.8),t=1+r()*5;rect(lg(0,y,0,y+L,[0,`rgba(70,62,48,${a*r()})`],[1,'rgba(70,62,48,0)']),sx,y,t,L)}};
  const eave=()=>rect(lg(0,0,0,150,[0,'rgba(20,18,20,.55)'],[.35,'rgba(20,18,20,.28)'],[1,'rgba(20,18,20,0)']),0,0,512,150);
  const foot=()=>{rect(lg(0,380,0,512,[0,'rgba(80,66,44,0)'],[.7,'rgba(80,66,44,.22)'],[1,'rgba(62,54,38,.6)']),0,380,512,132);patches(g,r,9,0,470,512,40,26,'#5a5f3c',.12)};
  const wall=()=>{if(glow)return;wcell(g,0);g.globalAlpha=.5;wcell(g,1);g.globalAlpha=1;streak(0,0,512,26,300,.2);
    g.strokeStyle='rgba(70,64,54,.28)';g.lineWidth=1;for(let i=0;i<3;i++){let x=r()*512,y=r()*400;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++)g.lineTo(x+=(r()-.5)*24,y+=r()*17);g.stroke()}foot()};
  const lit=(x,y,w,h)=>{if(spec)return rect('#e0e0e0',x,y,w,h);g.fillStyle=lg(x,y,x,y+h,[0,'#ffd694'],[1,'#c98a3c']);g.fillRect(x,y,w,h);rect('#0008',x+w/2-4,y,8,h)};
  const pane=(x,y,w,h)=>{rect(lg(x,y,x+w*.4,y+h,[0,'#93a6ae'],[.35,'#4d5e64'],[.6,'#27343a'],[1,'#1b2529']),x,y,w,h);rect('rgba(226,216,196,.35)',x,y,w*.3,h);rect('rgba(226,216,196,.22)',x+w*.76,y,w*.24,h);for(let i=0;i<4;i++)rect('rgba(30,26,20,.2)',x+w*(.05+i*.07),y,3,h);
    g.fillStyle='rgba(222,234,240,.16)';g.beginPath();g.moveTo(x+w*.5,y);g.lineTo(x+w*.78,y);g.lineTo(x+w*.4,y+h);g.lineTo(x+w*.12,y+h);g.fill()};
  const reveal=(x,y,w,h)=>{rect('rgba(30,26,22,.55)',x-9,y-9,w+18,h+18);rect('#e9e8e4',x-5,y-5,w+10,h+10)},inner=(x,y,w,h)=>{rect(lg(0,y,0,y+34,[0,'rgba(0,0,0,.62)'],[1,'rgba(0,0,0,0)']),x,y,w,34);rect(lg(x,0,x+20,0,[0,'rgba(0,0,0,.45)'],[1,'rgba(0,0,0,0)']),x,y,20,h)};
  const grille=(x,y,w,h)=>{g.strokeStyle='rgba(238,238,232,.72)';g.lineWidth=2.4;const n=Math.round(w/32);g.beginPath();for(let i=1;i<n;i++){g.moveTo(x+w*i/n,y);g.lineTo(x+w*i/n,y+h)}for(const t of[.18,.82]){g.moveTo(x,y+h*t);g.lineTo(x+w,y+h*t)}g.stroke()};
  const win=(x,y,w,h,gr)=>{if(glow)return lit(x,y,w,h);reveal(x,y,w,h);const n=w>150?3:2;for(let i=0;i<n;i++){pane(x+w*i/n+3,y+3,w/n-6,h-6)}g.fillStyle='#d6d7d4';for(let i=1;i<n;i++)g.fillRect(x+w*i/n-3,y,6,h);if(gr)grille(x,y,w,h);inner(x,y,w,h);rect(lg(0,y+h+4,0,y+h+20,[0,'#f1efe9'],[1,'#aaa69b']),x-16,y+h+4,w+32,14);rect('rgba(30,26,20,.35)',x-14,y+h+18,w+28,7);streak(x-10,y+h+24,w+20,16,130,.4)};
  const louv=(x,y,w,h)=>{if(glow)return lit(x,y,w,h);reveal(x,y,w,h);rect('#1c2428',x,y,w,h);const n=4;for(let i=0;i<n;i++)for(let k=0;k<h-6;k+=17){const X=x+w*i/n+4;rect(lg(0,y+k,0,y+k+14,[0,'#c2d0d2'],[.5,'#7d9095'],[1,'#3d4a4e']),X,y+k+2,w/n-8,12)}for(let i=1;i<n;i++)rect('#dcdcd8',x+w*i/n-3,y,6,h);inner(x,y,w,h);rect('#e6e3dc',x-14,y+h+4,w+28,12);rect('rgba(30,26,20,.35)',x-12,y+h+16,w+24,6);streak(x-10,y+h+22,w+20,14,120,.4)};
  const door=(x,w)=>{if(glow)return;reveal(x,96,w,430);rect(lg(x,0,x+w,0,[0,'#6d4527'],[.5,'#8a5b36'],[1,'#5d391f']),x,96,w,420);g.save();g.globalAlpha=.5;for(let i=0;i<46;i++)rect(`rgba(${40+r()*40|0},24,10,${.1+r()*.25})`,x+r()*w,96,1+r()*2,420);g.restore();
    for(const[py,ph]of[[118,120],[256,92],[366,120]])for(const s of[0,1]){const px=x+14+s*(w/2-5),pw=w/2-22;rect('rgba(20,10,4,.55)',px,py,pw,ph);rect(lg(px,py,px+pw,py+ph,[0,'#5b371d'],[1,'#94633c']),px+4,py+4,pw-7,ph-7)}rect('#d9c069',x+w-22,300,8,24);inner(x,96,w,420)};
  const board=()=>{if(glow)return;wcell(g,4);streak(0,0,512,30,420,.3);foot();if(1)return;for(let y=0;y<512;y+=32){const v=.82+r()*.2;rect(`rgb(${212*v|0},${203*v|0},${188*v|0})`,0,y,512,32);for(let i=0;i<26;i++){const a=r()*512;rect(`rgba(60,42,24,${r()*.17})`,a,y+3+r()*26,60+r()*220,1+r()*1.6)}rect(lg(0,y,0,y+5,[0,'rgba(255,250,235,.35)'],[1,'rgba(255,250,235,0)']),0,y,512,5);rect('rgba(22,14,8,.7)',0,y+28,512,4);if(r()<.6)rect('rgba(22,14,8,.6)',r()*512,y,2.5,30)}grain(g,512,512,.42,1,.4);streak(0,0,512,40,420,.25);patches(g,r,6,0,60,512,400,34,'#6e6a5e',.11);foot()};
  at('plain',()=>{wall();if(!glow)eave()});at('win',()=>{wall();win(120,150,272,200,true);if(!glow)eave()});at('nako',()=>{wall();louv(130,150,252,196);if(!glow)eave()});
  at('door',()=>{wall();door(166,180);if(!glow){for(let i=0;i<5;i++){rect('rgba(25,20,16,.75)',178+i*32,62,22,18)}eave()}});
  at('plank',()=>{board();if(!glow)eave()});
  at('wwin',()=>{board();if(glow)return lit(160,140,192,240);rect('#5a3a20',144,124,224,272);rect('#17130f',160,140,192,240);rect('rgba(210,190,150,.25)',164,140,70,240);inner(160,140,192,240);for(const x of[84,368]){rect(lg(x,0,x+62,0,[0,'#7b5230'],[1,'#a27146']),x,130,62,260);for(let y=146;y<376;y+=13){rect('rgba(24,14,6,.62)',x+8,y,46,5);rect('rgba(255,226,180,.2)',x+8,y+6,46,2)}}for(let i=0;i<7;i++)rect('#8a6138',168+i*27,290,7,90);rect('#7b5230',160,284,192,9);eave()});
  at('wdoor',()=>{board();door(166,180);if(!glow)eave()});
  at('shut',()=>{if(glow)return;wall();rect('#2a2927',20,84,472,428);for(let y=88;y<512;y+=14)rect(lg(0,y,0,y+14,[0,'#d3d7d8'],[.45,'#a9b0b3'],[.85,'#6f777b'],[1,'#3f4548']),26,y,460,14);g.save();g.beginPath();g.rect(26,88,460,424);g.clip();patches(g,r,7,20,380,470,120,26,'#7c4a26',.22);streak(26,88,460,40,420,.35);g.restore();rect('#8d9497',20,72,472,18);eave()});
  at('open',()=>{if(glow){g.fillStyle=lg(0,90,0,430,[0,'#fff0cf'],[1,'#8a5a22']);g.fillRect(24,90,464,330);return}wall();rect('#171513',20,84,472,428);rect(lg(0,84,0,512,[0,'#4b4238'],[.5,'#2f2a25'],[1,'#4e463c']),40,96,432,416);
    for(let y=150;y<430;y+=62){rect('#5d5347',44,y+44,424,6);for(let x=48;x<462;){const w=9+r()*20,h=16+r()*26,c=['#a33a2c','#c39a3d','#3b6a92','#4d7f50','#d8d1c0','#8d5a2f','#c8c9c4'][r()*7|0];rect(c,x,y+44-h,w,h);rect('rgba(0,0,0,.35)',x+w-3,y+44-h,3,h);x+=w+2}}
    rect('#6c675e',20,440,472,72);rect(lg(0,440,0,512,[0,'#9a9284'],[1,'#5f594e']),90,424,330,88);inner(20,84,472,428);rect('#9aa1a3',20,66,472,22);eave()});
  at('zinc',()=>{if(glow){if(spec)rect('#4a4a4a',0,0,512,512);return}wcell(g,2);for(let i=0;i<13;i++){const x=r()*512,y=[0,172,344][r()*3|0],l=50+r()*170;rect(lg(0,y,0,y+l,[0,`rgba(112,58,26,${.2+r()*.4})`],[1,'rgba(112,58,26,0)']),x,y,5+r()*16,l)}patches(g,r,9,0,0,512,512,44,'#74432a',.13);patches(g,r,6,0,0,512,512,40,'#3f3d38',.1);for(const y of[170,342])rect('rgba(20,20,20,.35)',0,y,512,3);if(1)return;for(let x=0;x<512;x+=16)rect(lg(x,0,x+16,0,[0,'#8f9394'],[.3,'#f0f2f2'],[.62,'#bfc3c4'],[1,'#7b7f81']),x,0,16,512);for(const y of[170,342]){rect('rgba(20,20,20,.42)',0,y,512,4);rect('rgba(255,255,255,.22)',0,y+4,512,3);for(let x=8;x<512;x+=64)rect('rgba(60,40,28,.8)',x,y-12,4,4)}
    for(let x=0;x<512;x+=16){if(r()<.55){const y=[0,172,344][r()*3|0],l=40+r()*150;rect(lg(0,y,0,y+l,[0,`rgba(122,66,30,${.25+r()*.4})`],[1,'rgba(122,66,30,0)']),x+r()*4,y,6+r()*9,l)}}patches(g,r,13,0,0,512,512,42,'#7d4a2a',.12);patches(g,r,8,0,0,512,512,36,'#4d4a44',.1);grain(g,512,512,.35)});
  at('tile',()=>{if(glow)return;wcell(g,3);patches(g,r,16,0,0,512,512,42,'#3a3b2c',.2);patches(g,r,7,0,0,512,512,30,'#1f1f1b',.14);if(1)return;rect('#5b5550',0,0,512,512);for(let y=0;y<512;y+=32)for(let x=0;x<512;x+=32){const v=.72+r()*.32,q=c=>`rgb(${c*v|0},${c*v*.985|0},${c*v*.96|0})`;rect(lg(x,0,x+32,0,[0,q(120)],[.3,q(235)],[.65,q(205)],[.9,q(110)],[1,q(80)]),x,y,32,32);rect(lg(0,y+18,0,y+32,[0,'rgba(0,0,0,0)'],[.7,'rgba(0,0,0,.18)'],[1,'rgba(0,0,0,.72)']),x,y+18,32,14)}patches(g,r,14,0,0,512,512,38,'#3f4031',.16);patches(g,r,6,0,0,512,512,30,'#c9c2ad',.08);grain(g,512,512,.35)});
  at('metal',()=>{if(glow){if(spec)rect('#303030',0,0,512,512);return}wcell(g,2);streak(0,0,512,40,460,.22);patches(g,r,9,0,400,512,110,30,'#7d4a2a',.14);foot();eave();if(1)return;for(let x=0;x<512;x+=32)rect(lg(x,0,x+32,0,[0,'#a9adae'],[.12,'#e8eaea'],[.6,'#d6d9d9'],[.72,'#8f9495'],[.8,'#c7caca'],[1,'#d2d5d5']),x,0,32,512);streak(0,0,512,50,460,.25);patches(g,r,9,0,400,512,110,30,'#7d4a2a',.14);grain(g,512,512,.3);rect('rgba(30,30,30,.4)',0,250,512,3);foot();eave()});
  at('long',()=>{wall();win(34,150,196,190,false);win(282,150,196,190,false);if(!glow){rect('rgba(40,38,34,.3)',0,452,512,3);eave()}});
  at('flat',()=>{if(!glow){wcell(g,1)}});at('conc',()=>{if(!glow){wcell(g,5);streak(0,0,512,40,300,.3);patches(g,r,8,0,0,512,512,40,'#5d5f48',.12)}});
})}

// matching relief for the atlas: photo normals, with glass and doors kept flat
function atlasN(){return canvasTex(2048,2048,g=>{g.fillStyle='#8080ff';g.fillRect(0,0,2048,2048);const src={plain:0,win:0,door:0,shut:0,open:0,long:0,nako:0,plank:4,wwin:4,wdoor:4,zinc:2,metal:2,tile:3,flat:1,conc:5},hole={win:[120,150,272,200],nako:[130,150,252,196],door:[166,96,180,416],wdoor:[166,96,180,416],wwin:[84,124,346,272],shut:[20,84,472,428],open:[20,84,472,428],long:[34,150,444,190]};
  for(const k in src){const i=CELL[k];g.save();g.translate(i%4*512,(i>>2)*512);wcell(g,src[k],true);if(hole[k]){g.fillStyle='#8080ff';g.fillRect(...hole[k])}g.restore()}})}

// ---- foliage: leafy cards with cut-out leaves, normals pointing out from the crown for soft light
const leafTex=photo('leaf',false);
const LEAF=[.004,.008,.492,.992],FROND=[.508,.524,.883,.976],STAND=[.506,.003,.884,.437],BARK=[.894,.02,.938,.98];
function card(m,q,uv,col,nrm){const P=[q[0],q[1],q[2],q[0],q[2],q[3]],T=[[0,1],[2,1],[2,3],[0,1],[2,3],[0,3]];for(const i of[0,1,2,3,4,5]){const p=P[i],n=nrm(p),c=col(p);m.p.push(...p);m.n.push(...n);m.c.push(...c);m.u.push(uv[T[i][0]],uv[T[i][1]])}}
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
function bark(m,g,mx,col){const k=m.u.length;m.add(g,mx,col);for(let i=k;i<m.u.length;i+=2){const j=i/2*3;m.u[i]=lerp(BARK[0],BARK[2],(Math.abs(m.n[j])*.5+.25));m.u[i+1]=lerp(BARK[1],BARK[3],(m.p[j+1]*.23)%1)}}
function palmGeo(far){const m=new Mesh3(),r=rng(3);let px=0;for(let i=0;i<6;i++){const nx=Math.pow((i+1)/6,2)*1,dx=nx-px;bark(m,new THREE.CylinderGeometry(.155-.013*(i+1),.17-.013*i,1.44,far?4:LITE?5:8,1,true),M4((px+nx)/2,i*1.42+.7,0,0,0,-Math.atan2(dx,1.42)),RGB(0x94887a));px=nx}
  const y0=8.5;for(let i=0;i<25;i++){const dead=i>=22,e=dead?-1.15:1.12-1.5*Math.pow(i/21,.85),a=i*2.4+r()*.35,l=(dead?2.5:3.5)+r()*.8,c=Math.cos(a),s=Math.sin(a),tw=(r()-.5)*.5,dr=1.5+r()*.7+(1-e)*.35,pt=(t,w)=>{const h=l*(t-.16*t*t)*Math.cos(clamp(e,-1,.9)*.75),y=y0+l*.62*e*t-dr*t*t-Math.abs(w)*(.45+.5*t)+w*tw*t;return[px+c*h-s*w,y,s*h+c*w]},g=dead?[1.5,1.02,.62]:[.80-.10*(i/21),.86-.10*(i/21),.80].map(v=>v*(.9+r()*.2)),W=t=>.50*Math.pow(Math.sin(Math.PI*clamp(t*.80+.17,0,1)),.6);
    for(let k=0,K=far?2:LITE?3:6;k<K;k++){const t0=k/K,t1=(k+1)/K;for(const sd of[-1,1]){const u0=lerp(FROND[0],FROND[2],t0),u1=lerp(FROND[0],FROND[2],t1),vm=(FROND[1]+FROND[3])/2,ve=sd<0?FROND[1]:FROND[3];card(m,[pt(t0,0),pt(t1,0),pt(t1,sd*W(t1)),pt(t0,sd*W(t0))],[u0,vm,u1,ve],p=>{const q=clamp(.62+.12*Math.hypot(p[0]-px,p[2]),.6,1.05);return g.map(v=>v*q)},()=>unit([c*.35-s*sd*.45,.8,s*.35+c*sd*.45]))}}}
  if(!far)for(let i=0;i<6;i++)bark(m,new THREE.SphereGeometry(.15,LITE?4:7,LITE?3:5),M4(px+Math.cos(i*1.05)*.28,8.2-(i%2)*.15,Math.sin(i*1.05)*.28),RGB(0x8d8a3f));return m.geo()}
// crown built from several leaning lobes, so no two sides share an outline
function broadGeo(seed,sq){const m=new Mesh3(),r=rng(seed),br=RGB(0x6f6152),lobes=[];bark(m,new THREE.CylinderGeometry(.13,.27,2.5,LITE?5:8,1,true),M4(0,1.2,0),br);
  for(let i=0;i<6;i++){const a=i*2.4+r()*.8,q=i?.95+r()*.75:0,y=(i?2.95+r()*1.7:4.9)*(.72+.28*sq),R=(i?1.0+r()*.5:1.25);lobes.push([Math.cos(a)*q,y,Math.sin(a)*q,R]);const L=Math.hypot(q,y-2),g=new THREE.CylinderGeometry(.035,.11,L,LITE?3:5,1,true);g.translate(0,L/2,0);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),new V3(Math.cos(a)*q,y-2,Math.sin(a)*q).normalize())));bark(m,g,M4(0,2,0),br)}
  const top=Math.max(...lobes.map(l=>l[1]+l[3])),bot=2.2;for(const[lx,ly,lz,R]of lobes)for(let i=0,N=LITE?9:11;i<N;i++){const u=1-2*(i+.5)/N,a=i*2.399+lx*9,q=Math.sqrt(1-u*u),k=R*(.62+r()*.42),c=[lx+Math.cos(a)*q*k,ly+u*k*.82*sq,lz+Math.sin(a)*q*k],o=unit([c[0]-lx*.5,(c[1]-3.3)*.8+.25,c[2]-lz*.5]),sz=(.72+r()*.42)*(LITE?1.1:1),t=unit([-o[2]+(r()-.5)*1.3,(r()-.5)*1.1,o[0]+(r()-.5)*1.3]),b=unit([o[1]*t[2]-o[2]*t[1]+(r()-.5)*.7,o[2]*t[0]-o[0]*t[2]+.2,o[0]*t[1]-o[1]*t[0]+(r()-.5)*.7]),P=(x,y)=>[0,1,2].map(k=>c[k]+(t[k]*x+b[k]*y)*sz),fl=r()<.5?1:-1,hue=.92+r()*.16;
    card(m,[P(-fl,-1),P(fl,-1),P(fl,1),P(-fl,1)],LEAF,p=>{const d=Math.hypot(p[0]-lx,(p[1]-ly)*1.1,p[2]-lz)/(R*1.25),f=clamp(.42+.38*(p[1]-bot)/(top-bot)+.30*d,.38,1.08)*hue;return[f*1.0,f,f*.88]},p=>unit([p[0]*.55+(p[0]-lx)*.6,(p[1]-3.3)*.55+(p[1]-ly)*.5+.45,p[2]*.55+(p[2]-lz)*.6]))}return m.geo()}
function bananaGeo(){const m=new Mesh3();bark(m,new THREE.CylinderGeometry(.1,.17,2,7,1,true),M4(0,1,0),RGB(0xa2a672));for(let i=0;i<9;i++){const a=i*2.4,c=Math.cos(a),s=Math.sin(a),h=[1.5,.9,.35][i%3],pt=(t,w)=>[c*t*2.2-s*w,1.9+h*1.7*t-1.6*t*t-Math.abs(w)*.3,s*t*2.2+c*w],g=[.62,.74,.34].map(v=>v*(.8+(i%3)*.12));for(let k=0;k<4;k++){const t0=k/4,t1=(k+1)/4,W=t=>.36*Math.sin(Math.PI*Math.min(1,t*.85+.12));for(const sd of[-1,1])card(m,[pt(t0,0),pt(t1,0),pt(t1,sd*W(t1)),pt(t0,sd*W(t0))],sd<0?[.97,.05+t0*.9,.946,.05+t1*.9]:[.97,.05+t0*.9,.994,.05+t1*.9],()=>g.map(v=>v*(sd<0?.86:1)),()=>unit([c*.3-s*sd*.4,.85,s*.3+c*sd*.4]))}}return m.geo()}
function standGeo(){const m=new Mesh3();for(let i=0;i<3;i++){const a=i*Math.PI/3+.2,c=Math.cos(a),s=Math.sin(a);card(m,[[-c,0,-s],[c,0,s],[c,1,s],[-c,1,-s]],STAND,p=>{const f=.7+p[1]*.42;return[f,f,f]},()=>[0,1,0])}return m.geo()}

// ---- vehicles, nose toward -z
const VCs=new THREE.MeshPhongMaterial({vertexColors:true,shininess:90,specular:0x6a7076,envMap:ENV,combine:THREE.MixOperation,reflectivity:.2});
function wheelSet(m,r,list){for(const[x,z,w]of list){m.add(new THREE.CylinderGeometry(r,r,w,20),M4(x,r,z,0,0,Math.PI/2),RGB(0x17181a));m.add(new THREE.CylinderGeometry(r*.6,r*.6,w+.02,14),M4(x,r,z,0,0,Math.PI/2),RGB(0xa9adb0));m.add(new THREE.CylinderGeometry(r*.2,r*.2,w+.04,8),M4(x,r,z,0,0,Math.PI/2),RGB(0x4a4d50))}}
// side profile [z,y] pushed out to a width with rounded edges
function hull(m,pts,w,col,bev){const s=new THREE.Shape();pts.forEach((p,i)=>s[i?'lineTo':'moveTo'](p[0],p[1]));const b=bev===undefined?.07:bev,g=new THREE.ExtrudeGeometry(s,{depth:w-b*2,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:6});g.translate(0,0,-(w-b*2)/2);g.rotateY(-Math.PI/2);m.add(g,null,col)}
// car body lofted from cross sections, so paint and glass shade as one smooth skin. Front is -z.
const CARS={ // half length, half width, belt, roof, bonnet nose height, windscreen base/top, rear glass top/base, tail height, wheel z, wheel radius
  sedan:{L:2.22,W:.85,belt:.92,roof:1.45,nose:.70,cowl:-.98,wt:-.22,rt:.82,rb:1.52,tail:.93,wz:[-1.36,1.28],r:.31},
  hatch:{L:1.86,W:.82,belt:.95,roof:1.50,nose:.74,cowl:-.98,wt:-.30,rt:1.34,rb:1.72,tail:.90,wz:[-1.22,1.18],r:.29},
  van:{L:2.16,W:.86,belt:1.02,roof:1.74,nose:.88,cowl:-1.42,wt:-.62,rt:1.86,rb:2.04,tail:.96,wz:[-1.38,1.30],r:.32}};
function loftCar(col,kind){const k=CARS[kind],fc=typeof FACE!=='undefined'&&FACE[kind],m=new Mesh3(),c=RGB(col),gl=[.045,.055,.065],tr=[.05,.052,.055],sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},Z=[],mz=(k.wt+k.rt)/2-.02,doors=[k.cowl+.18,mz,kind==='van'?1.12:Math.min(k.rb-.42,1.12)];
  for(let i=0;i<=64;i++)Z.push(-k.L+2*k.L*i/64);for(const d of doors)Z.push(d-.007,d+.007);for(const e of[k.cowl,k.wt,k.rt,k.rb])Z.push(e);Z.sort((a,b)=>a-b);
  const sec=z=>{const e=z<0?(-z-(k.L-.62))/.62:(z-(k.L-.5))/.5,cv=sm(e)*(z<0?k.cf||.17:k.cr||.10),end=Math.pow(clamp(z<0?(-z-(k.L-.13))/.13:(z-(k.L-.10))/.10,0,1),2),w=k.W-cv-end*(k.ce||.10),wA=k.wz.map(q=>Math.abs(z-q)),rr=k.r+.065,ar=Math.min(...wA)<rr?Math.sqrt(Math.max(0,rr*rr-Math.min(...wA)**2))+k.r:0,sill=Math.max(.20+end*.12,ar);
    const f=z<k.cowl?lerp(k.nose,k.belt+.02,Math.pow(sm((z+k.L)/(k.cowl+k.L)),.62)):z>k.rb?lerp(k.belt+.03,k.tail-.02,sm((z-k.rb)/(k.L-k.rb))):k.belt+.02,deck=f-end*(k.ce||.10),b=Math.min(k.belt,deck-.055);
    let up=0;if(z>=k.cowl&&z<=k.rb)up=z<k.wt?sm((z-k.cowl)/(k.wt-k.cowl))*.35+.65*(z-k.cowl)/(k.wt-k.cowl):z>k.rt?1-Math.pow((z-k.rt)/(k.rb-k.rt),1.25):1;const crown=1-.035*Math.pow((z-(k.wt+k.rt)/2)/(k.rt-k.wt)*1.6,2),top=lerp(deck,k.roof*crown,up),gw=w-.035-.17*up;
    return[[w-.045,sill],[w-.012,Math.max(sill+.03,.34)],[w,Math.max(sill+.05,.56)],[w-.008,Math.max(sill+.06,b-.10)],[w-.035,Math.max(sill+.07,b)],[gw+.015*(1-up),lerp(b+.02,top-.075,up)],[gw-.075,lerp(deck-.014,top-.022,up)],[gw*.55,lerp(deck+.006,top+.004,up)],[0,lerp(deck+.012,top+.014,up)]]};
  const R=Z.map(sec),n=9,P=[],ix=[],K=[];for(let i=0;i<Z.length;i++)for(let j=0;j<2*n-1;j++){const q=R[i][j<n?j:2*n-2-j],s=j<n?1:-1;P.push(s*q[0],q[1],Z[i])}
  const N=2*n-1;for(let i=0;i<Z.length-1;i++)for(let j=0;j<N-1;j++){const a=i*N+j,zc=(Z[i]+Z[i+1])/2,jj=j<n-1?j:N-2-j,seam=Z[i+1]-Z[i]<.0145&&doors.some(d=>Math.abs(zc-d)<.004);let q=c;if(jj===0)q=tr;const gh=zc>k.cowl+.03&&zc<k.rb-.02;
    if(jj===4&&zc>k.cowl+.24&&zc<k.rb-(k.cp||(kind==='sedan'?.36:.2))&&Math.abs(zc-mz)>.045&&!(kind==='van'&&Math.abs(zc-1.12)<.05))q=gl;else if(jj>=6&&gh&&(zc<k.wt-.03||zc>k.rt+.05))q=gl;else if(seam&&jj>0&&jj<4)q=c.map(v=>v*.22);ix.push([a,a+1,a+N+1,q],[a,a+N+1,a+N,q])}
  const nr=new Float32Array(P.length),v=i=>[P[3*i],P[3*i+1],P[3*i+2]];for(const[a,b,d]of ix){const A=v(a),B=v(b),C=v(d),u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],w=[C[0]-A[0],C[1]-A[1],C[2]-A[2]],x=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];for(const i of[a,b,d])for(let t=0;t<3;t++)nr[3*i+t]+=x[t]}
  let sg=0;{const i=(Z.length>>1)*N+n-1;sg=nr[3*i+1]<0?-1:1}for(const[a,b,d,q]of ix)for(const i of sg<0?[a,d,b]:[a,b,d]){const l=sg*(Math.hypot(nr[3*i],nr[3*i+1],nr[3*i+2])||1);m.p.push(...v(i));m.n.push(nr[3*i]/l,nr[3*i+1]/l,nr[3*i+2]/l);m.c.push(...q);m.u.push(0,0)}
  // closed ends, floor and wheel wells
  for(const e of[0,Z.length-1]){const s=e?1:-1,a=R[e];for(let j=0;j<n-1;j++){const p=a[j],q=a[j+1];m.quad([-p[0]*s,p[1],Z[e]],[p[0]*s,p[1],Z[e]],[q[0]*s,q[1],Z[e]],[-q[0]*s,q[1],Z[e]],j<1?tr:c)}}
  m.box(0,.30,0,k.W*1.72,.16,k.L*1.86,tr);for(const z of k.wz)m.box(0,.5,z,k.W*1.80,.46,k.r*2.1,[.02,.02,.022]);
  const t=.19;for(const z of k.wz)for(const s of[-1,1]){const x=s*(k.W-t/2-.012),X=s*(k.W-.008);m.add(new THREE.CylinderGeometry(k.r,k.r,t,28),M4(x,k.r,z,0,0,Math.PI/2),[.055,.055,.058]);m.add(new THREE.CylinderGeometry(k.r*.67,k.r*.67,t+.012,24),M4(x,k.r,z,0,0,Math.PI/2),fc?[.06,.06,.065]:[.20,.205,.21]);m.add(new THREE.TorusGeometry(k.r*.655,.014,6,28),M4(X,k.r,z,0,Math.PI/2),kind==='myvi'?[.10,.10,.11]:[.80,.81,.82]);
    for(let i=0;i<(fc?10:5);i++){const a=i*TAU/(fc?10:5)+.3+(fc&&i%2?-.22:0),o=tube(new V3(X,k.r+Math.sin(a)*.05,z+Math.cos(a)*.05),new V3(X-s*.006,k.r+Math.sin(a)*k.r*.64,z+Math.cos(a)*k.r*.64),fc?.013:.022,VC,6);o.updateMatrix();m.add(o.geometry,o.matrix,[.76,.77,.78])}m.add(new THREE.CylinderGeometry(.045,.045,.03,12),M4(X,k.r,z,0,0,Math.PI/2),[.62,.63,.64])}
  // lamps, grille, bumpers, plates, mirrors and handles
  const S=(x,y,z,a,b,d,q)=>m.add(new THREE.SphereGeometry(1,14,9),M4(x,y,z,0,0,0,a,b,d),q),w=k.W;if(fc)fc(m,k,c,(x,y,z,a,b,d,q,ry)=>m.add(new THREE.SphereGeometry(1,16,10),M4(x,y,z,0,ry||0,0,a,b,d),q),{b:(...a)=>m.box(...a)});for(const s of[-1,1]){if(!fc){S(s*(w-.31),k.nose-.075,-k.L+.115,.20,.075,.12,[1.0,1.02,1.04]);S(s*(w-.35),k.nose-.078,-k.L+.04,.07,.05,.06,[1.5,1.5,1.45]);S(s*(w-.24),k.nose-.36,-k.L+.10,.075,.05,.06,[.9,.9,.86])}
    if(kind==='sedan')S(s*(w-.24),k.tail-.13,k.L-.075,.19,.085,.085,[.62,.03,.03]);else S(s*(w-.21),k.tail-.09,k.L-.055,.095,.13,.06,[.62,.03,.03]);S(s*(w+.085),k.belt+.075,k.cowl+.34,.095,.068,.055,c);m.box(s*(w+.02),k.belt+.03,k.cowl+.33,.09,.03,.05,tr);for(const z of[mz-.12,doors[2]-.12])m.box(s*(w-.006),k.belt-.115,z,.022,.026,.17,c.map(v=>v*.9))}
  if(!fc){m.box(0,k.nose-.10,-k.L-.004,w*.78,.085,.03,tr);m.box(0,k.nose-.31,-k.L-.004,w*1.15,.12,.03,tr);m.box(0,k.nose-.105,-k.L-.02,.12,.05,.02,[.8,.81,.82])}const fo=fc?.09:0;m.box(0,k.nose-.225-fo,-k.L-.018-fo,.46,.105,.02,[.04,.04,.045]);m.box(0,k.nose-.225-fo,-k.L-.031-fo,.36,.05,.004,[.85,.85,.85]);
  const py=kind==='sedan'?k.tail-.19:k.tail-.16;m.box(0,py,k.L+.004,.46,.105,.02,[.04,.04,.045]);m.box(0,py,k.L+.017,.36,.05,.004,[.85,.85,.85]);m.box(0,.36,k.L+.0,w*1.5,.1,.03,tr);return m.geo()}
function carGeo(col,kind){const m=new Mesh3(),c=RGB(col),gl=RGB(0x161d22),tr=RGB(0x25282b),R=[.95,.06,.04],Lw=[1.3,1.3,1.2];const arch=z=>[[z-.38,.3],[z-.3,.55],[z-.12,.68],[z+.12,.68],[z+.3,.55],[z+.38,.3]].reverse();
  if(kind==='lorry'){hull(m,[[-3.3,.5],[-3.35,1.4],[-3.1,2.35],[-1.9,2.4],[-1.8,.5]],2,c,.08);hull(m,[[-3.42,1.45],[-3.18,2.2],[-2.9,2.2],[-2.9,1.45]],1.8,gl,.02);for(const s of[-1,1])m.box(s*1.005,1.8,-2.6,.02,.6,.7,gl);m.box(0,.75,.9,1,.22,5.2,tr);m.box(0,2.05,.95,2.15,2.3,5,RGB(0xb9b4a6));for(let i=0;i<9;i++)for(const s of[-1,1])m.box(s*1.09,2.05,-1.4+i*.59,.04,2.2,.07,RGB(0x99948a));wheelSet(m,.46,[[-.9,-2.5,.3],[.9,-2.5,.3],[-.85,1.6,.5],[.85,1.6,.5],[-.85,2.65,.5],[.85,2.65,.5]]);for(const s of[-.8,.8]){m.box(s,.85,-3.42,.3,.18,.05,Lw);m.box(s,.8,3.47,.3,.14,.05,R)}return m.geo()}
  if(kind!=='pickup')return loftCar(col,kind);
  const L={sedan:[[-2.05,.32],[-2.1,.62],[-1.95,.8],[-.95,.94],[1.2,.98],[2.0,.94],[2.08,.7],[2.04,.32]],hatch:[[-1.72,.32],[-1.78,.62],[-1.6,.82],[-.85,.96],[1.55,1],[1.72,.75],[1.68,.32]],pickup:[[-2.45,.45],[-2.5,.95],[-2.3,1.1],[-1.05,1.16],[2.5,1.14],[2.55,.45]],van:[[-2,.32],[-2.05,.75],[-1.75,1.08],[1.95,1.1],[2,.32]]}[kind],
    K={sedan:[[-1.02,.93],[-.32,1.42],[.85,1.43],[1.5,.97]],hatch:[[-.95,.95],[-.3,1.5],[1.25,1.52],[1.62,1]],pickup:[[-1.15,1.13],[-.55,1.72],[.75,1.74],[.95,1.13]],van:[[-1.8,1.06],[-1.15,1.92],[1.85,1.95],[1.95,1.08]]}[kind],w=kind==='pickup'?1.84:kind==='van'?1.72:1.68,wr=kind==='pickup'?.39:.31,fz=L[0][0]+.78,rz=L[L.length-1][0]-.8;
  const low=[...L.slice(0)].reverse();hull(m,[...L,...arch(rz),...arch(fz)],w,c,.075);
  hull(m,K,w-.22,gl,.05);const A=K[1],B=K[2];hull(m,[[A[0]-.04,A[1]-.05],[A[0]+.05,A[1]+.045],[B[0]-.02,B[1]+.045],[B[0]+.07,B[1]-.05]],w-.2,c,.05);
  for(const s of[-1,1]){const x=s*(w/2-.1),pil=(p,q,t)=>{const o=tube(new V3(x,p[1]-.02,p[0]),new V3(x*.985,q[1],q[0]),t,VC,6);o.updateMatrix();m.add(o.geometry,o.matrix,c)};pil(K[0],A,.035);pil(K[3],B,.05);const mz=(A[0]+B[0])/2;pil([mz,K[0][1]],[mz,A[1]],.035);if(kind==='van')m.box(s*(w/2-.09),1.5,1.1,.05,.78,1.4,c);
    m.box(s*(w/2+.09),K[0][1]+.1,K[0][0]+.28,.16,.13,.09,c);m.box(s*(w/2+.005),.8,mz+.3,.02,.03,.16,tr);m.box(s*(w/2-.3),L[1][1]+.06,L[1][0]-.045,.36,.14,.05,Lw);m.box(s*(w/2-.2),kind==='pickup'?.95:.82,L[L.length-2][0]+.06,.26,.17,.05,R)}
  if(kind==='pickup'){m.box(0,1.19,1.72,1.5,.05,1.45,RGB(0x15171a));m.box(0,.55,2.62,1.75,.16,.12,RGB(0xb9bdc0))}
  m.box(0,.45,L[0][0]-.06,w-.2,.16,.06,tr);m.box(0,.62,L[1][0]-.055,.7,.12,.04,tr);for(const e of[L[0][0]-.1,L[L.length-1][0]+.09])m.box(0,.52,e,.5,.12,.02,RGB(0x101010));m.box(0,.3,0,w-.3,.14,rz-fz+1.4,tr);
  wheelSet(m,wr,[[-w/2+.11,fz,.22],[w/2-.11,fz,.22],[-w/2+.11,rz,.22],[w/2-.11,rz,.22]]);return m.geo()}
// ---- villagers: body plus four swinging limbs
function person(r){const pick=a=>a[r()*a.length|0],sk=RGB(pick([0xa9785a,0x8f6246,0xc09472,0x7a5038])),fem=r()<.5,tud=fem&&r()<.75,top=RGB(pick([0x5f7f9a,0x9a5a4e,0xd8d4c8,0x4b6b58,0x7a5a80,0xb89858,0x34424e,0xb7c4c4])),bot=RGB(pick([0x2b3440,0x4a4338,0x5c5f66,0x232628])),g=new THREE.Group(),m=new Mesh3(),S=(rad,x,y,z,sx,sy,sz,c)=>m.add(new THREE.SphereGeometry(rad,14,10),M4(x,y,z,0,0,0,sx,sy,sz),c),
  lathe=(pts,c,zs)=>{const q=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),16);q.computeVertexNormals();m.add(q,M4(0,0,0,0,0,0,1,1,zs||.62),c)};
  if(tud)lathe([[.2,.12],[.205,.5],[.17,.9],[.155,1.05],[.185,1.28],[.17,1.4],[.06,1.47]],top,.7);else lathe([[.155,.86],[.16,.95],[.15,1.08],[.185,1.3],[.17,1.4],[.06,1.47]],top);
  S(.1,0,1.6,0,.88,1.16,1,sk);m.add(new THREE.CylinderGeometry(.045,.05,.12,8),M4(0,1.48,0),sk);S(.016,0,1.59,-.1,1,1,1,sk);
  if(tud){const h=RGB(pick([0xe5dfd2,0x8c6f77,0x39434f,0xa5b3a0]));S(.125,0,1.615,.022,.92,1.14,.95,h);m.add(new THREE.CylinderGeometry(.08,.2,.24,14,1,true),M4(0,1.4,.01,0,0,0,1,1,.75),h)}else{const h=RGB(0x17120f);S(.112,0,1.64,.018,.92,1.02,1,h);if(fem)S(.055,0,1.5,.085,1.2,2.4,.7,h);else if(r()<.3)m.add(new THREE.CylinderGeometry(.098,.106,.09,16),M4(0,1.71,0,0,0,0,.92,1,1.12),RGB(0x141418))}
  const body=new THREE.Mesh(m.geo(),VC);g.add(body);const limb=(x,y,len,ra,rb,c1,c2,cut,foot)=>{const q=new Mesh3();q.add(new THREE.CylinderGeometry(ra,lerp(ra,rb,cut),len*cut,9),M4(0,-len*cut/2,0),c1);q.add(new THREE.CylinderGeometry(lerp(ra,rb,cut)*.93,rb,len*(1-cut),9),M4(0,-len*(1+cut)/2,0),c2);if(foot)q.add(new THREE.BoxGeometry(.085,.06,.23),M4(0,-len,-.05),RGB(0x2a2420));else q.add(new THREE.SphereGeometry(rb*1.25,8,6),M4(0,-len-.02,0,0,0,0,.8,1.5,1),sk);const o=new THREE.Mesh(q.geo(),VC);o.position.set(x,y,0);g.add(o);return o};
  g.L=[limb(-.08,.88,.84,.082,.045,bot,bot,.5,true),limb(.08,.88,.84,.082,.045,bot,bot,.5,true)];g.A=[limb(-.2,1.36,.56,.05,.033,top,tud?top:sk,tud?.8:.4),limb(.2,1.36,.56,.05,.033,top,tud?top:sk,tud?.8:.4)];g.A[0].rotation.z=-.09;g.A[1].rotation.z=.09;g.scale.setScalar(fem?.93:1+r()*.05);g.tud=tud;g.traverse(o=>o.castShadow=true);return g}
function motoGeo(col,sh,bare){// small underbone motorbike, front towards -z
  const m=new Mesh3(),c=RGB(col),s=RGB(sh),sk=RGB(0xb58560),bk=[.05,.05,.055],gr=[.42,.44,.46],cr=[.70,.72,.74],dk=c.map(v=>v*.55),V=a=>new V3(...a),tu=(P,r,k,n)=>m.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(V)),n||8,r,8),M4(0,0,0),k),el=(x,y,z,a,b,d,k,rx,ry,rz)=>m.add(new THREE.SphereGeometry(1,16,11),M4(x,y,z,rx||0,ry||0,rz||0,a,b,d),k),cy=(x,y,z,r,l,k,rx,rz,r2)=>m.add(new THREE.CylinderGeometry(r2===undefined?r:r2,r,l,14),M4(x,y,z,rx||0,0,rz||0),k);
  for(const z of[-.6,.6]){m.add(new THREE.TorusGeometry(.243,.042,10,26),M4(0,.285,z,0,Math.PI/2),bk);m.add(new THREE.TorusGeometry(.196,.014,6,24),M4(0,.285,z,0,Math.PI/2),cr);cy(0,.285,z,.055,.13,gr,0,Math.PI/2);for(let i=0;i<5;i++){const a=i/5*TAU;tu([[0,.285+Math.sin(a)*.04,z+Math.cos(a)*.04],[0,.285+Math.sin(a+.2)*.12,z+Math.cos(a+.2)*.12],[0,.285+Math.sin(a+.3)*.19,z+Math.cos(a+.3)*.19]],.011,gr,3)}}
  // fork, front mudguard, leg shield and nose
  for(const k of[-1,1]){tu([[k*.085,.285,-.60],[k*.085,.50,-.53],[k*.06,.80,-.42]],.019,gr,5);tu([[k*.10,.285,.60],[k*.11,.34,.30],[k*.07,.42,.10]],.018,bk,5);cy(k*.115,.47,.50,.026,.30,cr,-.45)}
  m.add(new THREE.TorusGeometry(.305,.055,8,18,2.0),M4(0,.285,-.6,0,Math.PI/2,0,1,1,1).multiply(new THREE.Matrix4().makeRotationZ(.35)),c);m.add(new THREE.TorusGeometry(.31,.050,8,16,1.5),M4(0,.30,.6,0,Math.PI/2,0).multiply(new THREE.Matrix4().makeRotationZ(1.45)),bk);
  for(const k of[-1,1])el(k*.13,.60,-.33,.085,.27,.045,c,-.30,k*.5,k*.05);el(0,.70,-.37,.12,.20,.055,c,-.30);el(0,.58,-.30,.13,.20,.03,bk,-.30);el(0,.93,-.42,.135,.085,.13,c);el(0,.935,-.515,.085,.055,.045,[1,1,.92]);for(const k of[-1,1])el(k*.115,.92,-.47,.030,.024,.05,[.95,.48,.10]);
  tu([[-.33,1.00,-.24],[-.20,1.03,-.33],[0,1.00,-.40],[.20,1.03,-.33],[.33,1.00,-.24]],.013,bk,12);for(const k of[-1,1]){tu([[k*.24,1.015,-.305],[k*.35,.995,-.225]],.020,bk,2);tu([[k*.19,1.03,-.33],[k*.24,1.14,-.32],[k*.27,1.20,-.30]],.006,bk,5);el(k*.275,1.215,-.29,.055,.034,.012,bk)}
  // body, engine, seat, exhaust
  el(0,.50,.02,.085,.075,.32,dk,.10);for(const k of[-1,1])el(k*.075,.585,.40,.055,.095,.37,c,.16);el(0,.60,.46,.095,.085,.34,dk,.16);el(0,.725,.20,.125,.060,.27,bk,.03);el(0,.765,.46,.115,.055,.24,bk,.05);tu([[-.10,.70,.60],[-.11,.76,.78],[0,.78,.84],[.11,.76,.78],[.10,.70,.60]],.013,cr,14);
  m.add(new THREE.CylinderGeometry(.095,.095,.22,16),M4(0,.33,.04,0,0,Math.PI/2),gr);m.add(new THREE.CylinderGeometry(.065,.07,.20,14),M4(0,.40,-.12,1.35),gr);for(let i=0;i<4;i++)m.add(new THREE.CylinderGeometry(.083,.083,.012,14),M4(0,.395,-.06-i*.038,1.35),cr);tu([[.05,.36,-.18],[.12,.25,-.10],[.15,.24,.20],[.155,.27,.42]],.017,cr,10);m.add(new THREE.CylinderGeometry(.045,.036,.42,14),M4(.158,.31,.62,1.42),bk);el(.158,.34,.83,.026,.026,.02,cr);
  for(const k of[-1,1])tu([[k*.05,.27,.10],[k*.27,.26,.10]],.016,bk,2);el(0,.675,.80,.075,.045,.05,[.75,.07,.05],.2);m.box(0,.56,.86,.17,.12,.008,[.09,.09,.09]);m.box(0,.56,.866,.15,.09,.004,[.88,.88,.86]);
  if(!bare){const pt=RGB(0x39435a);el(0,.86,.20,.150,.115,.150,pt);el(0,1.04,.15,.160,.200,.115,s,-.10);el(0,1.22,.11,.175,.130,.108,s,-.15);cy(0,1.36,.075,.050,.12,sk,-.2);el(0,1.475,.045,.082,.105,.095,sk);
    m.add(new THREE.SphereGeometry(1,20,12,0,TAU,0,1.85),M4(0,1.505,.055,-.06,0,0,.128,.132,.146),RGB(sh^0xffffff));el(0,1.485,-.052,.082,.045,.045,[.06,.07,.08]);
    for(const k of[-1,1]){tu([[k*.165,1.28,.10],[k*.215,1.16,.06],[k*.235,1.10,.01]],.054,s,5);tu([[k*.225,1.12,.03],[k*.27,1.04,-.04],[k*.285,1.02,-.16],[k*.295,1.015,-.25]],.032,sk,8);el(k*.298,1.02,-.265,.035,.032,.045,sk);tu([[k*.085,.85,.17],[k*.135,.83,-.02],[k*.165,.79,-.16]],.076,pt,6);tu([[k*.165,.79,-.16],[k*.175,.58,-.07],[k*.18,.37,.05]],.048,pt,6);el(k*.165,.79,-.165,.066,.066,.066,pt);el(k*.19,.31,.03,.045,.035,.115,[.14,.13,.13])}}
  return m.geo()}
// someone on an ordinary bicycle
function cycleGeo(top,bot){const m=new Mesh3(),sk=RGB(0xa1704f),t=RGB(top),b=RGB(bot),fr=RGB(0x2f4a5e),T=(a,c,r,k)=>{const o=tube(new V3(...a),new V3(...c),r,VC,7);o.updateMatrix();m.add(o.geometry,o.matrix,k)};
  for(const z of[-.54,.54]){m.add(new THREE.TorusGeometry(.32,.022,6,24),M4(0,.34,z,0,Math.PI/2),RGB(0x18191a));for(let i=0;i<4;i++){const a=i*Math.PI/4;T([0,.34-Math.sin(a)*.31,z-Math.cos(a)*.31],[0,.34+Math.sin(a)*.31,z+Math.cos(a)*.31],.004,RGB(0xb5b8ba))}}
  T([0,.34,.54],[0,.32,.05],.015,fr);T([0,.32,.05],[0,.86,.24],.018,fr);T([0,.32,.05],[0,.78,-.36],.02,fr);T([0,.34,.54],[0,.8,.22],.013,fr);T([0,.34,-.54],[0,.98,-.38],.018,fr);T([-.27,1.02,-.3],[.27,1.02,-.3],.014,RGB(0x9fa3a6));m.box(0,.89,.27,.16,.06,.25,RGB(0x1b1b1c));
  T([0,.95,.24],[0,1.42,.04],.145,t);T([0,1.42,.04],[0,1.5,0],.06,sk);m.add(new THREE.SphereGeometry(.108,12,9),M4(0,1.62,-.02),sk);m.add(new THREE.SphereGeometry(.116,12,9),M4(0,1.655,.012),RGB(0x17120f));
  for(const s of[-1,1]){T([s*.16,1.36,.04],[s*.25,1.05,-.27],.042,t);T([s*.09,.93,.2],[s*.1,.72+s*.08,-.16],.075,b);T([s*.1,.72+s*.08,-.16],[s*.11,.24+s*.13,.02],.05,b);m.box(s*.12,.2+s*.13,-.04,.09,.06,.24,RGB(0x2a2420))}return m.geo()}
function coachGeo(nose){const m=new Mesh3(),w=RGB(0xe9ecee),b=RGB(0x1d3f8f),y=RGB(0xf2b91e),g=RGB(0x1c262c);m.box(0,1.75,0,2.8,2.5,22,w);m.box(0,.9,0,2.84,.35,22,b);m.box(0,1.15,0,2.83,.12,22,y);m.box(0,2.15,0,2.85,.7,20.5,g);m.box(0,3.15,0,2.3,.35,21,RGB(0xaeb6ba));
  if(nose){const k=nose;m.box(0,1.45,-k*12,2.5,1.7,2.2,b);m.box(0,2.3,-k*11.5,2.4,.8,1.4,g);m.box(-.8,1.2,-k*13.12,.3,.2,.05,[1,1,.9]);m.box(.8,1.2,-k*13.12,.3,.2,.05,[1,1,.9])}m.box(0,.4,-7,2,.7,3,RGB(0x333333));m.box(0,.4,7,2,.7,3,RGB(0x333333));return m.geo()}

// ---- the player's bicycle and rider. Forward is -z, ground is y 0.
function tube(a,b,r,mat,seg){const d=new V3().subVectors(b,a),g=new THREE.CylinderGeometry(r,r,d.length(),seg||8),o=new THREE.Mesh(g,mat);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());return o}
class Limb{ // two bones joined by a bending joint
  constructor(par,a,b,ra,rb,ma,mb,bend){this.a=a;this.b=b;this.bend=bend;
    const mk=(l,r1,r2,m)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,l,10),m);o.geometry.translate(0,l/2,0);const j=new THREE.Mesh(new THREE.SphereGeometry(r1*1.02,10,8),m);o.add(j);par.add(o);return o};
    this.u=mk(a,ra,ra*.82,ma);this.l=mk(b,ra*.84,rb,mb)}
  set(h,f){const d=new V3().subVectors(f,h),L=Math.min(d.length(),this.a+this.b-.002),n=d.normalize(),x=(this.a*this.a-this.b*this.b+L*L)/(2*L),y=Math.sqrt(Math.max(0,this.a*this.a-x*x));
    const s=this.bend.clone().addScaledVector(n,-this.bend.dot(n)).normalize(),k=h.clone().addScaledVector(n,x).addScaledVector(s,y),up=new V3(0,1,0);
    this.u.position.copy(h);this.u.quaternion.setFromUnitVectors(up,k.clone().sub(h).normalize());this.l.position.copy(k);this.l.quaternion.setFromUnitVectors(up,f.clone().sub(k).normalize())}
}
