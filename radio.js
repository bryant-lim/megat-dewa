// Live radio, the default music: Melody FM's own stream, played straight from its server.
// Nothing is fetched until the ride starts, and switching music off or to the soft music stops the download.
// If the station drops out it stays quiet and tries again; the soft music never fills in for it.
const RADIO={list:{melody:['FM Live','https://stream.rcs.revma.com/2u1n6dtbv4uvv']},
  a:null,cur:null,want:'',timer:0,again:0,tries:0,run:0,told:false,
  // some hosts of this page forbid outside sound altogether; the browser reports that apart from a station being down
  blocked:false,
  // called from taps and key presses, because browsers only let sound start from one
  set(k,tell){if(!this.list[k]){this.stop();return}if(this.want===k)return;this.stop();this.want=k;this.tell=tell;this.open()},
  open(){const k=this.want,s=this.list[k];if(!s)return;const tell=this.tell;if(this.blocked){tell('blocked',s[0]);return}
    this.hush();const n=++this.run,mine=()=>n===this.run,a=this.a=this.a||new Audio();this.cur=k;a.preload='none';a.volume=.45;
    const fail=tap=>{if(!mine())return;this.hush();setTimeout(()=>{if(this.want!==k)return;if(this.blocked){tell('blocked',s[0]);return}if(!this.told&&!tap){this.told=true;tell('fail',s[0])}
        const go=()=>{clearTimeout(this.again);for(const t of['pointerup','keydown'])removeEventListener(t,go,true);if(this.want===k&&!this.cur)this.open()};
        // the browser wants a tap before sound may start again, otherwise wait a little longer each time
        if(tap)for(const t of['pointerup','keydown'])addEventListener(t,go,true);else this.again=setTimeout(go,Math.min(60,5*Math.pow(2,this.tries++))*1000)},60)},
      late=()=>{clearTimeout(this.timer);this.timer=setTimeout(fail,15000)};
    a.onplaying=()=>{if(!mine())return;clearTimeout(this.timer);this.tries=0;this.told=false;if(!this.heard){this.heard=true;tell('on',s[0])}};a.onwaiting=late;a.onerror=a.onended=()=>fail();late();a.src=s[1];if(!this.tries&&!this.told)tell('wait',s[0]);const p=a.play();if(p)p.catch(e=>{if(e.name!=='AbortError')fail(e.name==='NotAllowedError')})},
  // silence the player but remember what was asked for
  hush(){clearTimeout(this.timer);clearTimeout(this.again);this.run++;this.cur=null;const a=this.a;if(a){a.onplaying=a.onwaiting=a.onerror=a.onended=null;a.pause();if(a.hasAttribute('src')){a.removeAttribute('src');a.load()}}},
  stop(){this.want='';this.tries=0;this.told=this.heard=false;this.hush()}};
document.addEventListener('securitypolicyviolation',e=>{if(/^media-src|^default-src/.test(e.effectiveDirective||e.violatedDirective)&&/revma\.com/.test(e.blockedURI))RADIO.blocked=true});
