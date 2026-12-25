// Visitor counter: counts a visit and shows the number on the first page.
// The counting is done by GoatCounter (goatcounter.com): no cookies, and no IP addresses kept.
// code: 'mysite' for mysite.goatcounter.com. While it is empty nothing is sent and nothing is shown.
// page: the name this site is counted under, so other sites on the same account stay out of the number.
const COUNTER={code:'creativatestudio',page:'/megat-dewa',home:'megatdewa.creativatestudio.my',
 // copies of the page, test runs and robots are not visits
 real(){return location.hostname===this.home&&self===top&&!navigator.webdriver},
 async run(){if(!this.code||!this.real())return;const u='https://'+this.code+'.goatcounter.com/',q=new URLSearchParams({p:this.page,t:document.title,r:document.referrer,s:screen.width,rnd:Math.random().toString(36).slice(2,7)});
  // where a shared link was posted, when the link says so: ?ref=facebook
  const ref=new URLSearchParams(location.search).get('ref');if(ref)q.set('q','?ref='+encodeURIComponent(ref.slice(0,40)));
  new Image().src=u+'count?'+q;
  // the service refreshes this number every few hours, so a new visit does not show at once
  try{const r=await fetch(u+'counter/'+this.page+'.json');if(r.ok)this.show(+String((await r.json()).count).replace(/\D/g,''))}catch(e){}},
 show(n){if(!(n>0))return;const e=document.getElementById('vc');e.querySelector('b').textContent=n.toLocaleString('en');e.querySelector('span').textContent=tr(n===1?'visit':'visits');e.hidden=false}};
COUNTER.run();
