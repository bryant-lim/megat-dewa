// Soft background music, made up as it plays: slow kampung-evening chords, a felt piano on a pentatonic scale
// and a little bamboo flute. Nothing is downloaded and no two rides sound quite the same.
const MUS={on:false,g:null,next:0,bar:0,timer:0,
  start(c){if(this.g||!c)return;const g=this.g=c.createGain();g.gain.value=0;this.c=c;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3400;
    // a small warm room
    const n=c.sampleRate*2.6|0,b=c.createBuffer(2,n,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let q=0;for(let i=0;i<n;i++){q+=((Math.random()*2-1)-q)*.32;d[i]=q*Math.pow(1-i/n,2.6)}}const cv=c.createConvolver();cv.buffer=b;const wet=c.createGain();wet.gain.value=.55;this.lp=lp;this.cv=cv;cv.connect(wet).connect(lp);lp.connect(g);this.bar=0;this.mel=7;this.live=false},
  note(f,t,len,v,kind,pan){const c=this.c,e=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null,os=[];e.gain.setValueAtTime(.0001,t);
    if(kind==='piano'){e.gain.linearRampToValueAtTime(v,t+.012);e.gain.exponentialRampToValueAtTime(v*.32,t+.5);e.gain.exponentialRampToValueAtTime(.0001,t+len);for(const[m,a]of[[1,1],[2.001,.22],[3.004,.07]])os.push([f*m,a,'sine'])}
    else if(kind==='pad'){e.gain.linearRampToValueAtTime(v,t+len*.35);e.gain.linearRampToValueAtTime(.0001,t+len);os.push([f*.998,.5,'triangle'],[f*1.003,.5,'triangle'])}
    else{e.gain.linearRampToValueAtTime(v,t+.14);e.gain.setValueAtTime(v,t+len*.6);e.gain.linearRampToValueAtTime(.0001,t+len);os.push([f,1,'sine'],[f*2,.10,'sine'])}
    for(const[q,a,ty]of os){const o=c.createOscillator(),k=c.createGain();o.type=ty;o.frequency.value=q;k.gain.value=a;if(kind==='flute'){const l=c.createOscillator(),d=c.createGain();l.frequency.value=4.6;d.gain.setValueAtTime(0,t);d.gain.linearRampToValueAtTime(q*.006,t+len*.6);l.connect(d).connect(o.frequency);l.start(t);l.stop(t+len+.05)}o.connect(k).connect(e);o.start(t);o.stop(t+len+.05)}
    if(p){p.pan.value=pan||0;e.connect(p).connect(this.bus)}else e.connect(this.bus)},
  // off means off: a very short fade, then the notes already written ahead are cut from the speakers
  off(){if(!this.live)return;this.live=false;const c=this.c,g=this.g,b=this.bus,t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.01);this.timer=setTimeout(()=>{b.disconnect();g.disconnect()},45)},
  // called a few times a second; writes the next bar shortly before it is due
  tick(play){const c=this.c;if(!c)return;if(!play){this.off();return}
    if(!this.live){this.live=true;clearTimeout(this.timer);const t=c.currentTime;if(this.bus)this.bus.disconnect();this.g.disconnect();this.bus=c.createGain();this.bus.connect(this.lp);this.bus.connect(this.cv);this.g.gain.cancelScheduledValues(t);this.g.gain.setValueAtTime(0,t);this.g.gain.setTargetAtTime(.68,t,1.2);this.g.connect(c.destination);this.next=t+.3}
    if(this.next<c.currentTime-.5)this.next=c.currentTime+.2;if(this.next-c.currentTime>.7)return;
    const beat=60/64,F=n=>261.63*Math.pow(2,n/12),t=this.next,b=this.bar++,R=Math.random,CH=[[-12,4,7,11],[-15,0,4,7],[-19,-3,0,4],[-17,-5,2,5],[-12,4,7,14],[-8,-1,4,7],[-15,0,4,9],[-17,2,5,7]][b%8],SC=[0,2,4,7,9,12,14,16,19,21,24];
    CH.forEach((n,i)=>this.note(F(n),t,beat*4.9,i?.026:.05,'pad',(i-1.5)*.3));
    const arp=[0,2,1,3,2,1,3,2];for(let i=0;i<8;i++){if(i&&R()<.28)continue;this.note(F(CH[arp[i]]+(i%4===3?12:0)),t+beat*i*.5+R()*.02,2.6,(i%4?.045:.07)*(.75+R()*.5),'piano',-.25+R()*.2)}
    if(b%4!==3){let q=R()<.5?0:beat;while(q<beat*3.6){this.mel=clamp(this.mel+(R()*5|0)-2,3,10);const l=beat*[.5,1,1,1.5,2][R()*5|0];if(R()<.72)this.note(F(SC[this.mel]),t+q,3.2,.085*(.7+R()*.5),'piano',.25);q+=l}}
    if(b%8>3&&R()<.6)this.note(F(SC[clamp(this.mel-2,2,8)|0]),t+beat*2,beat*(1.8+R()),.030,'flute',.4);
    this.next=t+beat*4}};
