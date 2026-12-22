/* First-party lead attribution (Dec 18 addendum, section 9). No third-party tags, nothing sold or shared.
   - First touch and latest non-direct touch: allowlisted campaign fields (utm_source/medium/campaign/term/content), which
     ad click ID was present (gclid, gbraid, wbraid, fbclid, msclkid: the name only, not the value), the referring site
     (host only) and the landing page path.
   - This visit's pages: title and path only (no query strings or fragments), at most 30, never /my-recovery/ or /thank-you/.
   - Global Privacy Control or Do Not Track on: no campaign or referrer details are kept, only this visit's pages
     (sessionStorage, gone when the tab closes). The lead record says so.
   - Every form POST to /api/lead, /api/team gets: attribution, a conversion_id (the same one if the same submission is
     sent again within 10 minutes, so double clicks and retries are recorded once) and the immediate-needs answer
     held by needs.js. */
(function(){
if(window.HFSA)return;
var LIMITED=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||window.doNotTrack==='1';
var path=location.pathname,KEEP=!/^\/(my-recovery|thank-you|api)\//.test(path);
function get(st,k){try{return JSON.parse(st.getItem(k)||'null')}catch(e){return null}}
function put(st,k,v){try{st.setItem(k,JSON.stringify(v))}catch(e){}}
var q=new URLSearchParams(location.search),now=new Date().toISOString();
function touch(){
  var t={source:'',medium:'',campaign:'',term:'',content:'',click:'',ref:'',landing:path,ts:now};
  ['source','medium','campaign','term','content'].forEach(function(k){var v=q.get('utm_'+k);if(v)t[k]=v.slice(0,100)});
  ['gclid','gbraid','wbraid','fbclid','msclkid'].some(function(k){if(q.get(k)){t.click=k;return true}});
  var ref='';try{ref=document.referrer?new URL(document.referrer).hostname:''}catch(e){}
  if(ref&&ref!==location.hostname)t.ref=ref;
  if(!t.source&&t.click)t.source={gclid:'google',gbraid:'google',wbraid:'google',fbclid:'facebook',msclkid:'microsoft'}[t.click];
  if(!t.source&&t.ref){t.source=t.ref.replace(/^www\./,'');t.medium=/google|bing|duckduckgo|yahoo|ecosia|brave/.test(t.ref)?'organic':'referral'}
  return t}
if(!LIMITED){
  var t=touch(),direct=!t.source&&!t.ref&&!t.click;
  if(!get(localStorage,'hfs_ft'))put(localStorage,'hfs_ft',t);              // first touch (direct counts: it was the first)
  if(!direct)put(localStorage,'hfs_lt',t);                                  // latest touch that came from somewhere
}else{try{localStorage.removeItem('hfs_ft');localStorage.removeItem('hfs_lt')}catch(e){}}
/* this visit's pages */
var J=get(sessionStorage,'hfs_jr')||[];
if(KEEP){var title=(document.title||'').replace(/\s*\|\s*House Fire Solutions.*$/i,'').slice(0,120);
  if(!J.length||J[J.length-1].u!==path)J.push({t:title,u:path,ts:now});J=J.slice(-30);put(sessionStorage,'hfs_jr',J)}
function conv(){var c=J.length?J[J.length-1]:{t:document.title,u:path};if(KEEP)c={t:(document.title||'').replace(/\s*\|\s*House Fire Solutions.*$/i,''),u:path};return {t:c.t,u:c.u}}
function attribution(){return {first:LIMITED?null:get(localStorage,'hfs_ft'),latest:LIMITED?null:get(localStorage,'hfs_lt'),journey:get(sessionStorage,'hfs_jr')||[],conv:conv(),limited:LIMITED}}
/* conversion IDs: one per distinct submission */
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)}
function rid(){var a=new Uint8Array(12);(window.crypto||window.msCrypto).getRandomValues(a);return 'cv_'+Array.prototype.map.call(a,function(x){return ('0'+x.toString(16)).slice(-2)}).join('')}
function convId(d){var key=hash([d.type,d.email,d.phone,d.name,d.page||path,d.category,JSON.stringify(d.needs||'')].join('|'));
  var m=get(sessionStorage,'hfs_cv')||{},t=Date.now();Object.keys(m).forEach(function(k){if(t-m[k].t>6e5)delete m[k]});
  if(!m[key])m[key]={id:rid(),t:t};put(sessionStorage,'hfs_cv',m);return m[key].id}
/* add it to form POSTs */
var F=window.fetch;
if(F)window.fetch=function(u,o){
  try{var url=typeof u==='string'?u:(u&&u.url)||'';
    if(o&&/post/i.test(o.method||'')&&typeof o.body==='string'&&/^(https?:\/\/[^/]+)?\/api\/(lead|team)\b/.test(url)&&(url.charAt(0)==='/'||url.indexOf(location.origin)===0)){
      var d=JSON.parse(o.body),p=window.HFSNeeds&&HFSNeeds.pending&&HFSNeeds.pending();
      if(p&&d.needs==null&&!/^(partner-|network-|business|privacy|state-guide|expert-chat-start)/.test(d.type||''))d.needs=p.needs;
      if(!d.attribution)d.attribution=attribution();
      if(!d.conversion_id)d.conversion_id=convId(d);
      o=Object.assign({},o,{body:JSON.stringify(d)});
      return F.call(this,u,o).then(function(r){if(r.ok&&p&&window.HFSNeeds)HFSNeeds.clearPending();if(r.ok)try{window.HFSS&&HFSS.track('form_completed',{source:String(d.type||'').slice(0,40),placement:(d.placement||'').slice(0,40)});r.clone().json().then(function(j){if(!j.duplicate)dispatchEvent(new CustomEvent('hfs:lead',{detail:{type:d.type||'',j:j}}))}).catch(function(){})}catch(e){}return r})}
  }catch(e){}
  return F.apply(this,arguments)};
window.HFSA={attribution:attribution,convId:convId,limited:LIMITED};
})();
