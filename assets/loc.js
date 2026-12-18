/* One saved location for the whole site (HFSL).
   Chosen once (on /locations/, a state or city page, or any form) and reused everywhere:
   - this browser: localStorage hfs_loc = "state-slug/city-slug" (+ hfs_loc_cn city name; hfs_geo_state kept for geo.js)
   - the customer profile: state (2 letters) and city via HFSS.fact, which the AI assistant, recovery plan,
     dashboard, consultations and team requests already read on the server.
   Forms that ask for an address or "City, state" get the saved place filled in once; people can change it.
   No registration needed. Built by tools/build_hubs.js, which fills in the state list below. */
(function(){
if(window.HFSL)return;
var ST={"alabama":["Alabama","AL"],"alaska":["Alaska","AK"],"arizona":["Arizona","AZ"],"arkansas":["Arkansas","AR"],"california":["California","CA"],"colorado":["Colorado","CO"],"connecticut":["Connecticut","CT"],"delaware":["Delaware","DE"],"district-of-columbia":["District of Columbia","DC"],"florida":["Florida","FL"],"georgia":["Georgia","GA"],"hawaii":["Hawaii","HI"],"idaho":["Idaho","ID"],"illinois":["Illinois","IL"],"indiana":["Indiana","IN"],"iowa":["Iowa","IA"],"kansas":["Kansas","KS"],"kentucky":["Kentucky","KY"],"louisiana":["Louisiana","LA"],"maine":["Maine","ME"],"maryland":["Maryland","MD"],"massachusetts":["Massachusetts","MA"],"michigan":["Michigan","MI"],"minnesota":["Minnesota","MN"],"mississippi":["Mississippi","MS"],"missouri":["Missouri","MO"],"montana":["Montana","MT"],"nebraska":["Nebraska","NE"],"nevada":["Nevada","NV"],"new-hampshire":["New Hampshire","NH"],"new-jersey":["New Jersey","NJ"],"new-mexico":["New Mexico","NM"],"new-york":["New York","NY"],"north-carolina":["North Carolina","NC"],"north-dakota":["North Dakota","ND"],"ohio":["Ohio","OH"],"oklahoma":["Oklahoma","OK"],"oregon":["Oregon","OR"],"pennsylvania":["Pennsylvania","PA"],"rhode-island":["Rhode Island","RI"],"south-carolina":["South Carolina","SC"],"south-dakota":["South Dakota","SD"],"tennessee":["Tennessee","TN"],"texas":["Texas","TX"],"utah":["Utah","UT"],"vermont":["Vermont","VT"],"virginia":["Virginia","VA"],"washington":["Washington","WA"],"west-virginia":["West Virginia","WV"],"wisconsin":["Wisconsin","WI"],"wyoming":["Wyoming","WY"]};
var AB={},BYAB={};Object.keys(ST).forEach(function(s){AB[s]=ST[s][1];BYAB[ST[s][1]]=s});
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null||v==='')localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function slug(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
function read(){var p=(ls('hfs_loc')||'').split('/');if(p[0]&&ST[p[0]])return{s:p[0],c:p[1]||'',cn:p[1]?(ls('hfs_loc_cn')||''):''};var g=ls('hfs_geo_state');if(g&&ST[g])return{s:g,c:'',cn:''};return null}
function get(){var x=read();if(!x)return null;x.n=ST[x.s][0];x.ab=AB[x.s];x.place=(x.cn?x.cn+', '+x.ab:x.n);return x}
/* a choice made here stays 'pending' until the profile has it, so leaving the page straight away cannot lose it */
function push(){var x=read(),H=window.HFSS;if(!x||!H||!H.fact)return;var key=x.s+'/'+x.c;try{Promise.all([H.fact('state',AB[x.s]),x.cn?H.fact('city',x.cn):(H.state&&H.state.facts&&H.state.facts.city?H.forget('city'):null)]).then(function(a){if(a[0]&&a[0].facts&&a[0].facts.state===AB[x.s]&&(ls('hfs_loc')||'')===key)ls('hfs_loc_p','')})}catch(e){}}
function emit(){try{document.dispatchEvent(new CustomEvent('hfs:location',{detail:get()}))}catch(e){}}
function set(s,c,cn,quiet){if(!ST[s])return;if(!quiet)ls('hfs_loc_p','1');ls('hfs_loc',s+'/'+(c||''));ls('hfs_loc_cn',c?(cn||''):'');ls('hfs_geo_state',s);if(!quiet)push();emit();prefill()}
function clear(){ls('hfs_loc_p','');ls('hfs_loc','');ls('hfs_loc_cn','');ls('hfs_geo_state','');ls('hfs_geo_x','1');var H=window.HFSS;if(H&&H.forget){try{H.forget('state');H.forget('city')}catch(e){}}emit()}
/* fill location fields once per field; never overwrite what someone typed */
var SEL='#ad,#az,#gh-a,input[autocomplete="street-address"],#gh-rar,input[data-loc]';
function prefill(){var x=get();if(!x||!x.cn)return;/* a city is needed: a bare state in an address box only gets in the way */var els=document.querySelectorAll(SEL);for(var i=0;i<els.length;i++){var e=els[i];if(e.value||e.getAttribute('data-loc-done'))continue;e.setAttribute('data-loc-done','1');
  if(e.id==='gh-rar'||e.getAttribute('data-loc')==='place')e.value=x.place;
  else{e.value=x.cn+', '+x.ab;e.setAttribute('data-loc-filled','1');e.addEventListener('focus',function f(){this.removeEventListener('focus',f);try{this.setSelectionRange(0,0)}catch(err){}})}}}
/* the profile (another device, a form sent earlier) wins over this browser */
var synced=false;
document.addEventListener('hfs:session',function(ev){var S=ev.detail||{},f=S.facts||{},x=read();
  if(x&&ls('hfs_loc_p')){push()}
  else if(f.state&&BYAB[f.state]){var s=BYAB[f.state],cn=f.city||'';if(!x||x.s!==s||(cn&&slug(cn)!==x.c))set(s,cn?slug(cn):'',cn,true)}
  else if(x&&!synced){synced=true;push()}
  prefill()});
var mo;try{mo=new MutationObserver(function(){clearTimeout(mo.t);mo.t=setTimeout(prefill,60)});mo.observe(document.body||document.documentElement,{childList:true,subtree:true})}catch(e){}
window.HFSL={get:get,set:set,clear:clear,states:ST,slug:slug};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',prefill);else prefill();
})();
