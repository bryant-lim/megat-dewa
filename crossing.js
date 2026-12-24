// Barriers, flashing lights and bell at the level crossing south of the K106 bridge.
// Each side has two arms. The one over the entry lane drops first, the exit side follows, so nobody is shut in.
const XG={arms:[],lit:null,on:false,stop:false,bell:0,ux:.832,uz:-.555,AT:6.1,
  build(W,scene){const{flat}=W.km,G=new THREE.Group(),k=new Kit(),n=new Kit(),wh=[.80,.79,.74],rd=[.62,.05,.04],gy=[.42,.44,.45],dk=[.05,.05,.055];scene.add(G);W.sites.push({g:G,x:LX.x,z:LX.z,r:600});
    this.lit=[0,1].map(()=>new THREE.MeshBasicMaterial({color:0x1c0404}));const disc=new THREE.CircleGeometry(.125,20);
    for(const sd of[-1,1]){const q=W.road(LX.x+this.ux*sd*this.AT,LX.z+this.uz*sd*this.AT,1);if(!q)continue;const f=q.s.dx*this.ux+q.s.dz*this.uz>0?1:-1,ux=q.s.dx/q.s.len*f,uz=q.s.dz/q.s.len*f,tx=-sd*ux,tz=-sd*uz,lx=tz,lz=-tx,hw=q.s.hw,Y=(x,z)=>W.ground(x,z).y;
      // tx,tz points at the rails; lx,lz is the driver's left
      for(const e of[1,-1]){const o=(hw+.62)*e,x=q.x+lx*o,z=q.z+lz*o,y=Y(x,z),ex=-lx*e,ez=-lz*e,len=hw+.5,yaw=Math.atan2(-ez,ex),B=new Kit();
        // motor cabinet and post, local x runs along the arm
        B.b(flat,0,-.3,0,.62,.42,.62,[.5,.49,.46]);B.b(flat,0,.12,0,.36,.92,.42,wh);B.b(flat,0,.50,0,.375,.16,.435,rd);B.b(flat,0,1.04,0,.42,.05,.48,gy);B.b(flat,-.02,.3,.215,.22,.4,.012,gy);k.merge(B,M4(x,y,z,0,yaw,0));
        const g=new THREE.Group(),p=new THREE.Group(),a=new Kit();g.position.set(x,y+.93,z);g.rotation.y=yaw;g.add(p);G.add(g);const N=Math.round(len/.45);
        for(let i=0;i<N;i++){const w=len/N,h=lerp(.13,.085,i/N);a.b(flat,.1+w*(i+.5),-h/2,.29,w,h,.045,i%2?wh:rd)}
        a.b(flat,-.05,-.09,.29,.42,.18,.07,gy);a.b(flat,-.62,-.05,.29,.8,.10,.05,gy);a.b(flat,-.92,-.17,.29,.34,.34,.16,dk);a.add(flat,new THREE.CylinderGeometry(.075,.075,.34,16),M4(0,0,.16,Math.PI/2,0,0),gy);a.into(p);
        [.55,.97].forEach((t,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),this.lit[i]);m.position.set(.1+len*t-.05,.09,.29);p.add(m)});
        const A={x,z,ex,ez,ux,uz,len:len+.1,k:0,v:0,p,entry:e===1,sd};this.arms.push(A);
        if(e===1){// warning mast, a little before the arm
          const mx=x-tx*.95+lx*.25,mz=z-tz*.95+lz*.25,my=Y(mx,mz),S=new Kit(),face=Math.atan2(-tx,-tz);S.b(flat,0,-.3,0,.4,.42,.4,[.5,.49,.46]);for(let i=0;i<7;i++)S.add(flat,new THREE.CylinderGeometry(.045,.045,.5,12),M4(0,.35+i*.5,0),i%2?wh:dk);
          for(const r of[-.7,.7]){S.add(flat,new THREE.BoxGeometry(1.25,.2,.02),M4(0,3.2,.075+(r>0?.012:0),0,0,r),rd);S.add(flat,new THREE.BoxGeometry(1.17,.12,.02),M4(0,3.2,.084+(r>0?.012:0),0,0,r),wh)}
          S.b(flat,0,2.36,.03,.78,.07,.06,dk);S.add(flat,new THREE.CylinderGeometry(.12,.15,.09,16),M4(0,3.78,0),gy);
          for(const i of[0,1]){const u=i?.3:-.3;S.add(flat,new THREE.CylinderGeometry(.21,.21,.03,22),M4(u,2.40,.07,Math.PI/2,0,0),dk);S.add(flat,new THREE.CylinderGeometry(.145,.145,.2,18,1,true,Math.PI*.5,Math.PI),M4(u,2.40,.18,Math.PI/2,0,0),dk);const m=new THREE.Mesh(disc,this.lit[i]);const c=Math.cos(face),s=Math.sin(face);m.position.set(mx+u*c+.092*s,my+2.40,mz-u*s+.092*c);m.rotation.y=face;G.add(m)}
          k.merge(S,M4(mx,my,mz,0,face,0));
          // stop line over the entry lane
          const M=8;for(let i=0;i<M;i++){const P=(t,b)=>{const u=lerp(.1,hw-.15,t),X=q.x+lx*u-tx*(.75+b),Z=q.z+lz*u-tz*(.75+b);return[X,Y(X,Z)+.03,Z]};n.q(flat,P(i/M,.32),P((i+1)/M,.32),P((i+1)/M,0),P(i/M,0),[.84,.84,.80])}}}}
    k.into(G);n.into(G,true);this.pose()},
  pose(){for(const a of this.arms){a.p.rotation.z=(1-a.k)*1.43;a.p.updateMatrix();a.p.updateMatrixWorld(true)}},
  // who: everything on wheels or on foot that must not be hit, as [x,z,half length]
  tick(dt,e,V,who,T,ring){const was=this.on;this.on=e!==null&&e>-17*V&&e<TRAIN.off[TRAIN.off.length-1]+16;
    let up=0,mv=false;for(const a of this.arms){let t=this.on&&(e>-14*V&&a.entry||e>-10.5*V)?1:0;
      if(t&&a.k<.45)for(const[x,z,h]of who){const s=(x-a.x)*a.ux+(z-a.z)*a.uz,l=(x-a.x)*a.ex+(z-a.z)*a.ez,c=(x-LX.x)*a.ux+(z-LX.z)*a.uz;if(l<-1||l>a.len*2+1)continue;if(Math.abs(s)<h+.7||!a.entry&&Math.abs(c)<this.AT){t=0;break}}
      const w=clamp((t-a.k)*3,-.36,.30);a.v+=(w-a.v)*Math.min(1,dt*5);const k=clamp(a.k+a.v*dt,0,1);if(k!==a.k){a.k=k;mv=true}if(a.k<.004&&!t||a.k>.996&&t){if(a.k!==t){a.k=t;mv=true}a.v=0}up=Math.max(up,a.k)}
    if(mv)this.pose();this.stop=this.on||up>.22;
    if(this.lit&&(this.on||was)){const f=this.on?(T*1.7%1<.5?0:1):-1;this.lit.forEach((m,i)=>i===f?m.color.setRGB(6,.22,.14):m.color.setRGB(.10,.012,.01))}
    if(this.on&&(this.bell-=dt)<0){this.bell=.46;ring()}},
  // a lowered arm is solid from the outside; from the rails you can always get out. r: how close the point may get; from: where the mover was
  hit(x,z,r,px,pz){for(const a of this.arms){if(a.k<.4||((px-a.x)*a.ux+(pz-a.z)*a.uz)*a.sd<0)continue;const l=(x-a.x)*a.ex+(z-a.z)*a.ez;if(l<-.3||l>a.len+.12)continue;const s=(x-a.x)*a.ux+(z-a.z)*a.uz;if(Math.abs(s)>=r)continue;const d=a.sd*r-s;return[x+a.ux*d,z+a.uz*d]}return null},
  // keep the rails clear: metres to the line if a queue on the far side leaves no room, else Infinity
  full(c,dx,dz,cars,P){const p=c.m.position,X=LX.x-p.x,Z=LX.z-p.z,d=Math.hypot(X,Z);if(d>30||d<6.7||(X*dx+Z*dz)/d<.72)return Infinity;const room=c.k.big?21:14.5,at=(x,z)=>{const u=(x-LX.x)*dx+(z-LX.z)*dz;return u>-6&&u<room&&Math.abs((x-LX.x)*dz-(z-LX.z)*dx)<4};
    if(P&&at(P.x,P.z))return d-6.9;for(const o of cars)if(o!==c&&o.v<1.2&&-Math.sin(o.yaw)*dx-Math.cos(o.yaw)*dz>.2&&at(o.m.position.x,o.m.position.z))return d-6.9;return Infinity},
  // people on foot wait outside the arms
  hold(p,dx,dz){if(!this.stop||dx===undefined)return false;const X=LX.x-p.x,Z=LX.z-p.z,d=Math.hypot(X,Z);return d>6.6&&d<9.5&&(X*dx+Z*dz)/d>.6}};
