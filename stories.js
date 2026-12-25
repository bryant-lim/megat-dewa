// Stories at the landmarks: a picture, a few words and, when there is a recording, somebody's voice.
// The words, pictures and recordings are listed in stories/stories.json; the README says how to add your own.
const STORY={on:false,talk:false,D:null,near:null,t:0,h:null,a:null,
 init(h){this.h=h;const $=h.$;$('sy').onclick=()=>this.near&&this.open(this.near);$('yx').onclick=()=>this.close();$('ya').onclick=()=>this.say();
  fetch('stories/stories.json').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(d=>this.D=d).catch(e=>console.warn('stories',e))},
 // the button shows up beside a place that has a story
 tick(dt){if((this.t-=dt)>0||!this.D)return;this.t=.4;const{P,W,$,tr}=this.h;let n=null,b=1e9;for(const p of W.places){const s=this.D[p.n];if(!s)continue;const d=Math.hypot(p.x-P.x,p.z-P.z);if(d<(s.near||90)&&d<b){b=d;n=p.n}}
  this.near=n;$('sy').hidden=!n;if(n)$('sy').title=tr(n)},
 // tapping the label over a place opens it too
 tap(x,y){if(!this.D)return false;const{W}=this.h;for(const p of W.places)if(p.sc&&p.sp.visible&&this.D[p.n]&&Math.abs(x-p.sc[0])<p.sc[2]+8&&Math.abs(y-p.sc[1])<p.sc[3]+8){this.open(p.n);return true}return false},
 voice(s){const a=s.audio;return!a?null:typeof a==='string'?a:a[LANG]||a.en||a.ms||a.zh||null},
 open(n){const s=this.D&&this.D[n];if(!s||this.on)return;const{$,tr}=this.h;this.h.shut();this.on=true;$('yt').textContent=tr(n);$('yp').textContent=s.text[LANG]||s.text.en;
  const i=$('yi'),c=$('yc');i.hidden=c.hidden=!s.photo;if(s.photo){i.src=s.photo;i.alt=tr(n);c.textContent=s.credit?s.credit[LANG]||s.credit.en||s.credit:tr('Picture from this 3D world')}
  const v=this.voice(s);$('ya').hidden=!v;if(v){this.a=new Audio(v);this.a.preload='none';this.a.onended=()=>this.hush();this.a.onerror=()=>{this.hush();$('ya').hidden=true}}this.label();
  $('story').hidden=false;$('story').scrollTop=$('yb').scrollTop=0;this.h.veil();$('yx').focus({preventScroll:true})},
 label(){const{$,tr}=this.h;$('ya').querySelector('span').textContent=tr(this.talk?'Stop':'Listen');$('ya').setAttribute('aria-pressed',this.talk)},
 // the music waits while somebody is talking
 say(){if(this.talk){this.hush();return}if(!this.a)return;this.talk=true;this.label();this.h.music();this.a.currentTime=0;this.a.play().catch(()=>this.hush())},
 hush(){const t=this.talk;this.talk=false;if(this.a)this.a.pause();this.label();if(t)this.h.music()},
 close(){if(!this.on)return;this.hush();this.a=null;this.on=false;this.h.$('story').hidden=true;this.h.veil()}};
