// What the driver's hands and feet are doing. The hands hold the rim and travel with it; when one runs out of room it lets go,
// reaches back and takes a new hold (push-pull steering). The left hand also works the gear lever and handbrake, the left foot the clutch,
// and the right foot moves between accelerator and brake. Everything here is in car space: right +x, up +y, back +z.
const DRIVER=(()=>{
  const RIM=.192,HOME=.34,LO=-.42,HI=1.42,S=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},Q=()=>new THREE.Quaternion(),
    // where the lever sits in reverse, neutral and the four gears: sideways, forwards
    GATE={'-1':[-1.6,1.1],n:[0,0],0:[-1,-1],1:[-1,1],2:[1,-1],3:[1,1]},T=[0,6.5,12,18];
  // one grip per hand: a is the angle on the rim, u runs 0..1 while the hand is off it
  const h=[{a:HOME,u:1,f:HOME,t:HOME},{a:HOME,u:1,f:HOME,t:HOME}];
  let turn=null,gear=0,shown=0,sh=2,from=[0,0],lx=0,lz=0,hb=0,hbk=0,foot=0,gas=0,brk=0,clu=0,lat=0,nod=0,calm=0;
  const X=v3(0,0,0),Y=v3(0,0,0),Z=v3(0,0,0),m=new THREE.Matrix4(),frame=(x,z)=>{Z.copy(z).normalize();X.copy(x).addScaledVector(Z,-x.dot(Z)).normalize();Y.crossVectors(Z,X);return Q().setFromRotationMatrix(m.makeBasis(X,Y,Z))};
  return{
    reset(){turn=null;for(const q of h){q.a=HOME;q.u=1}sh=2;foot=gas=brk=clu=hbk=lat=nod=0},
    // o: turn of the wheel, gas and brake 0..1, handbrake, speed, sideways push. el: last elbow of each arm, to keep the wrists straight
    step(dt,o,el){
      const d=turn===null?0:o.turn-turn;turn=o.turn;const v=Math.abs(o.v||0);calm=Math.abs(d)>dt*.5?0:calm+dt;
      // gears change at the same speeds as the engine sound
      let g=gear<0?0:gear;if(g<3&&v>T[g+1])g++;else if(g&&v<T[g]-1.6)g--;if((o.v||0)<-.25)g=-1;gear=g;
      if(sh>=1&&g!==shown&&h[1].u>=1&&!o.hb&&(calm>.25||g<0)){sh=0;from=GATE[shown];shown=g}
      if(sh<1)sh=Math.min(1,sh+dt/.95);const reach=sh<1?Math.min(S(sh/.30),S((1-sh)/.32)):0,sl=S((sh-.32)/.30),to=GATE[shown];lx=lerp(from[0],to[0],sh<1?sl:1);lz=lerp(from[1],to[1],sh<1?sl:1);
      hb+=((o.hb?1:0)-hb)*Math.min(1,dt*7);hbk=hb<.004?0:hb;
      // steering: right hand angles run up from three o'clock, the left hand is its mirror image
      for(const i of[0,1]){const q=h[i],e=i?-1:1,o2=h[1-i],busy=i&&(reach>0||hbk>.05);
        if(q.u<1){q.u=Math.min(1,q.u+dt/.30);q.t=clamp(q.t+d*e*S(q.u),LO+.05,HI-.05);q.a=lerp(q.f,q.t,S(q.u))}
        else{q.a+=d*e;const over=q.a>HI||q.a<LO,home=Math.abs(turn)<.12&&calm>.2&&Math.abs(q.a-HOME)>.16;
          if(busy)q.a=clamp(q.a+(HOME-q.a)*Math.min(1,dt*6),LO,HI);
          else if(over&&(o2.u>=1||q.a>HI+.35||q.a<LO-.35)||home&&o2.u>=1){q.u=0;q.f=q.a;q.t=home&&!over?HOME:q.a>HI?.02:1.02}}}
      // feet: the right one lifts, crosses and only then presses
      const wantB=o.brake>.05?1:0,cl=sh<1?Math.min(S(sh/.16),S((.80-sh)/.18)):v<.4&&!o.gas?.0:0;
      foot+=clamp(wantB-foot,-dt*5.2,dt*7);brk+=((wantB&&foot>.8?.35+.65*o.brake:0)-brk)*Math.min(1,dt*(wantB?11:16));gas+=((foot<.15?o.gas*(1-cl):0)-gas)*Math.min(1,dt*8);clu+=(cl-clu)*Math.min(1,dt*18);
      // the body leans out of a bend and forward under braking
      lat+=(clamp((o.lat||0)*.008,-.05,.05)-lat)*Math.min(1,dt*3.5);nod+=((brk>.1&&v>1?.045*brk:-.018*gas*(v<14?1:.3))-nod)*Math.min(1,dt*4)},
    get lat(){return lat},get nod(){return nod},get gas(){return gas},get brk(){return brk},get clu(){return clu},get lx(){return lx},get lz(){return lz},get hb(){return hbk},
    // hand i on the rim, or on its way to the lever: writes p and q
    hand(i,o,el,p,q){const r=h[i],a=i?Math.PI-r.a:r.a,off=r.u<1?Math.sin(Math.PI*r.u):0,QW=Q().setFromEuler(new THREE.Euler(-o.tilt,0,0)),R=v3(Math.cos(a),Math.sin(a),0),t=v3(Math.sin(a),-Math.cos(a),0),n=v3(0,0,1);
      p.copy(R).multiplyScalar(RIM+off*.030).addScaledVector(n,off*.045).applyQuaternion(QW).add(o.wheelAt);t.applyQuaternion(QW);
      // palm on the rim, wrist pointing back along the forearm as far as a wrist allows
      const base=R.clone().multiplyScalar(.40).add(n).applyQuaternion(QW).normalize(),w=el.clone().sub(p).normalize(),z=base.clone().lerp(w,.72);z.addScaledVector(t,-z.dot(t)*.45);const x=t;q.copy(frame(x,z));
      if(i){const reach=sh<1?Math.min(S(sh/.30),S((1-sh)/.32)):0;if(reach>0)this.go(p,q,o.knob(lx,lz),v3(1,0,-.15),v3(-.10,.30,1),reach,.045);if(hbk)this.go(p,q,o.grip(hbk),v3(0,.60,-.80),v3(-.12,.75,.62),S(hbk),.03)}},
    go(p,q,at,x,z,k,up){const b=frame(x,z);p.lerp(at,k);p.y+=Math.sin(Math.PI*k)*up;q.slerp(b,k)},
    // foot i: the heel rests on the floor and the ankle rolls the ball of the foot onto the pedal. Writes the ankle, returns pitch and yaw
    foot(i,p){let x,z,y=.286,t,w;if(!i){const k=S(foot),up=Math.sin(Math.PI*k);x=lerp(.362,.272,k);z=lerp(-.512,-.492,k)+up*.022;t=lerp(.50-.17*gas,.66-.20*brk,k)+up*.16;y+=.010*(1-k)+up*.016+.018*k;w=lerp(-.05,.03,k)}
      else{const k=S(clu);x=lerp(.170,.180,k);z=lerp(-.420,-.492,Math.min(1,k*1.6));t=lerp(.10,.52,k)+Math.sin(Math.PI*Math.min(1,clu*1.2))*.10;y+=.014*k;w=lerp(.10,.02,k)}
      const c=Math.cos(t),s=Math.sin(t);p.set(x,y+.088*c+.050*s,z+.088*s-.050*c);return[t,w]}}})();
