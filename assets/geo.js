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
 var st=document.createElement('style');st.textContent='#geo-box{margin:12px 0 14px;position:relative;font:14px/1.4 Inter,system-ui,sans-serif;color:#0f1d3d}.geo-r{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:9px 36px 9px 12px;border:1px solid #dbe6f0;border-radius:14px;background:linear-gradient(90deg,#f6fafd,#fff);box-shadow:0 1px 2px rgba(15,29,61,.04)}.geo-pin{flex:none;width:28px;height:28px;border-radius:50%;background:#e3f2f9;display:grid;place-items:center}.geo-t{font-weight:600;color:#33425e;margin-right:2px}.geo-c{display:inline-flex;align-items:center;gap:6px;max-width:100%;padding:6px 12px;border-radius:999px;background:#fff;border:1px solid #cfe0ee;color:#05299b;font-weight:700;font-size:13.5px;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:border-color .15s,background .15s,transform .15s}.geo-c:hover{border-color:#076fa3;background:#eef6fb;transform:translateY(-1px)}.geo-c:focus-visible,.geo-sel:focus-visible,.geo-x:focus-visible{outline:3px solid #0f1d3d;outline-offset:2px}.geo-sel{font:600 13px Inter,system-ui,sans-serif;color:#4d5b78;background:transparent;border:0;border-bottom:1px dashed #9db3c9;padding:2px 2px;cursor:pointer;width:auto;max-width:86px;margin-left:auto;font-size:12.5px}.geo-x{position:absolute;top:50%;right:8px;transform:translateY(-50%);width:28px;height:28px;border:0;border-radius:50%;background:none;color:#6a768e;font-size:18px;line-height:1;cursor:pointer}.geo-x:hover{background:#eef3f7;color:#0f1d3d}@media(max-width:600px){.geo-t{flex:1 1 100%}.geo-c{white-space:normal}}@media(prefers-reduced-motion:reduce){.geo-c{transition:none}.geo-c:hover{transform:none}}';document.head.appendChild(st);
 var box=document.createElement('aside');box.id='geo-box';box.setAttribute('aria-label','Local resources');
 var pin='<span class="geo-pin" aria-hidden="true"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#076fa3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.6 7-11a7 7 0 10-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></span>';
 var opts='<option value="">'+(sk&&G.s[sk]?'Change':'Choose your state')+'</option>'+Object.keys(G.s).sort().map(function(k){return'<option value="'+k+'">'+esc(G.s[k].n)+'</option>'}).join('');
 function sel(lbl){return'<select id="geo-sel" class="geo-sel" aria-label="'+lbl+'">'+opts+'</select>'}
 var S=sk&&G.s[sk];
 if(!S){ if(LS.get('hfs_geo_x')==='1')return;
  box.innerHTML='<div class="geo-r">'+pin+'<span class="geo-t">Get local fire-recovery help</span>'+sel('Choose your state')+close()+'</div>';attach();return}
 var C=cityKey&&S.cities[cityKey];var picks=[];
 function add(p){if(p&&path!==p[1]&&!picks.some(function(x){return x[1]===p[1]}))picks.push(p)}
 /* city first, then the state resource, then one topic-matched local guide */
 if(C&&C.p&&C.p[0]&&C.p[0][0]==='hub')picks.push([ 'city',C.p[0][1],C.n+' resources' ]);
 S.p.filter(function(p){return p[0]==='state'}).forEach(function(p){if(path!==p[1])picks.push(['state',p[1],S.n+' fire recovery hub'])});
 var pool=(C?C.p:[]).concat(S.p);
 pool.filter(function(p){return topic&&p[0]===topic&&p[0]!=='state'}).forEach(function(p){if(path!==p[1]&&!picks.some(function(x){return x[1]===p[1]}))picks.push(p)});
 if(!picks.length){pool.forEach(add)}
 if(!picks.length)return;
 picks=picks.slice(0,window.innerWidth<600?2:3);
 box.innerHTML='<div class="geo-r">'+pin+'<span class="geo-t">Local help for '+esc(S.n)+'</span>'+picks.map(function(p){return'<a class="geo-c" href="'+p[1]+'" title="'+esc(p[2])+'">'+esc(p[2].length>46?p[2].slice(0,44).replace(/\s+\S*$/,'')+'\u2026':p[2])+' <span aria-hidden="true">\u2192</span></a>'}).join('')+sel('Change state')+close()+'</div>';
 attach();
 function attach(){var share=document.querySelector('.hfs-share'),by=document.querySelector('main p.by,p.by'),at=share||by||h1;at.parentNode.insertBefore(box,at.nextSibling);
  var s=box.querySelector('#geo-sel');if(s)s.addEventListener('change',function(){if(s.value){LS.set('hfs_geo_state',s.value);location.reload()}});
  var x=box.querySelector('.geo-x');if(x)x.addEventListener('click',function(){box.remove();LS.set('hfs_geo_x','1')});}
 function close(){return'<button type="button" class="geo-x" aria-label="Dismiss local resources">&times;</button>'}
}
})();
