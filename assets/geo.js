/* Location-aware local content suggestion. Uses approximate location from Cloudflare (no browser permission); visitor can override. */
(function(){
var h1=document.querySelector('main h1,h1');if(!h1||document.getElementById('geo-box'))return;
var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
var path=location.pathname.replace(/\/?$/,'/');
var seg=path.split('/').filter(Boolean);var topic=seg[0]==='resources'?seg[1]:'';
if(LS.get('hfs_geo_x')==='1'&&!LS.get('hfs_geo_state'))return;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function slug(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}
Promise.all([fetch('/assets/geo.json').then(function(r){return r.json()}),LS.get('hfs_geo_state')?Promise.resolve({}):fetch('/api/geo',{cache:'no-store'}).then(function(r){return r.ok?r.json():{}}).catch(function(){return{}})]).then(function(a){
 var G=a[0],loc=a[1]||{};var sk=LS.get('hfs_geo_state')||(loc.country==='US'&&loc.regionCode?G.k[loc.regionCode]:'');
 var city=LS.get('hfs_geo_state')?'':slug(loc.city);
 render(G,sk,city,loc.city)});
function render(G,sk,cityKey,cityName){
 var box=document.createElement('aside');box.id='geo-box';box.setAttribute('aria-label','Local resources');
 box.style.cssText='margin:14px 0 18px;padding:12px 36px 12px 14px;border:1px solid #cfe0ee;background:#f3f9fd;border-radius:12px;font:14px/1.45 Inter,system-ui,sans-serif;color:#0f1d3d;position:relative';
 var opts='<option value="">Choose your state</option>'+Object.keys(G.s).sort().map(function(k){return'<option value="'+k+'"'+(k===sk?' selected':'')+'>'+esc(G.s[k].n)+'</option>'}).join('');
 var sel='<label style="font-size:13px;color:#4d5b78">Not there? <select id="geo-sel" style="font:inherit;padding:3px 6px;border:1px solid #c9d1dd;border-radius:6px;color:#0f1d3d;background:#fff">'+opts+'</select></label>';
 var S=sk&&G.s[sk];
 if(!S){ if(LS.get('hfs_geo_x')==='1')return;
  box.innerHTML='<b>Want local help?</b> Tell us your state and we will point you to guides for where you live. '+sel+close();attach();return}
 var here=path.indexOf('/'+sk+'/')>-1;
 var C=cityKey&&S.cities[cityKey];var picks=[];
 function add(p){if(p&&path!==p[1]&&!picks.some(function(x){return x[1]===p[1]}))picks.push(p)}
 var pool=(C?C.p:[]).concat(S.p);
 pool.filter(function(p){return topic&&p[0]===topic}).forEach(add);pool.forEach(add);
 if(here&&!C){ /* already on a page for this state */ }
 if(!picks.length)return;
 picks=picks.slice(0,window.innerWidth<600?2:4);
 var where=C?C.n+', '+S.n:(cityName&&!LS.get('hfs_geo_state')?S.n:S.n);
 box.innerHTML='<b>Reading from '+esc(S.n)+'?</b> We have local guides for '+esc(where)+':<ul style="margin:6px 0 8px 18px;padding:0">'+picks.map(function(p){return'<li style="margin:3px 0"><a href="'+p[1]+'" style="color:#076fa3;font-weight:600">'+esc(p[2])+'</a></li>'}).join('')+'</ul>'+sel+close();
 attach();
 function attach(){h1.parentNode.insertBefore(box,h1.nextSibling);
  var s=box.querySelector('#geo-sel');if(s)s.addEventListener('change',function(){if(s.value){LS.set('hfs_geo_state',s.value);location.reload()}});
  var x=box.querySelector('.geo-x');if(x)x.addEventListener('click',function(){box.remove();LS.set('hfs_geo_x','1')});}
 function close(){return'<button type="button" class="geo-x" aria-label="Dismiss" style="position:absolute;top:6px;right:10px;border:0;background:none;font-size:20px;color:#4d5b78;cursor:pointer">&times;</button>'}
}
})();
