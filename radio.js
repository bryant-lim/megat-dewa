// Live radio, the default music: Melody FM's own stream, played straight from its server.
// Nothing is fetched until the ride starts, and switching music off or to the soft music stops the download.
const RADIO={list:{melody:['FM Live','https://stream.rcs.revma.com/2u1n6dtbv4uvv']},
  a:null,cur:null,timer:0,
  // called from taps and key presses, because browsers only let sound start from one
  set(k,tell){const s=this.list[k];if(!s){this.stop();return}if(this.cur===k)return;this.stop();this.cur=k;const a=this.a=new Audio();a.preload='none';a.volume=.45;let done=false;
    const fail=()=>{if(done||this.a!==a)return;done=true;this.stop();tell('fail',s[0])};
    a.onplaying=()=>{clearTimeout(this.timer);if(!this.heard){this.heard=true;tell('on',s[0])}};a.onerror=fail;a.onended=fail;this.timer=setTimeout(fail,15000);a.src=s[1];tell('wait',s[0]);const p=a.play();if(p)p.catch(e=>{if(e.name!=='AbortError')fail()})},
  stop(){clearTimeout(this.timer);const a=this.a;this.a=this.cur=null;this.heard=false;if(a){a.onplaying=a.onerror=a.onended=null;a.pause();a.removeAttribute('src');a.load()}}};
