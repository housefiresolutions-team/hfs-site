/* Local Recovery Resources (/locations/): the geographic finder.
   Data: /assets/locations.json (one dataset, made by tools/build_hubs.js from the pages that exist).
   The choice is saved once with HFSL (assets/loc.js) and reused by the AI, guides, plans and forms.
   The state directory below the finder is plain HTML (crawlable); this script only adds the finder. */
(function(){
var $=function(i){return document.getElementById(i)};
var q=$('lq'),list=$('ll'),st=$('ls'),ct=$('lcity'),res=$('lres'),L=null,BY={},entries=[],cur=[],act=-1;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function track(n,p){try{window.HFSS&&HFSS.track(n,p)}catch(e){}}
fetch($('lcfind').getAttribute('data-src')).then(function(r){return r.json()}).then(function(j){L=j;init()}).catch(function(){$('lfine').textContent='The finder could not load. Use the state list below.'});
function init(){
  L.states.forEach(function(s){BY[s.s]=s;var o=document.createElement('option');o.value=s.s;o.textContent=s.n;st.appendChild(o);
    entries.push({s:s.s,c:'',l:s.n,sub:s.cities.length?s.cities.length+' city guides':'State guide',key:(s.n+' '+s.ab).toLowerCase()});
    s.cities.forEach(function(c){entries.push({s:s.s,c:c.c,l:c.n+', '+s.ab,sub:'City guide',key:(c.n+' '+s.ab+' '+s.n).toLowerCase()})})});
  st.disabled=false;
  var h=decodeURIComponent(location.hash.slice(1)),p=h.split('/');
  if(p[0]&&BY[p[0]]){var card=$(p[0]);if(card&&!p[1]&&card.tagName==='DETAILS'){card.open=true}pick(p[0],p[1]||'',false,true);return}
  var x=window.HFSL&&HFSL.get();if(x&&BY[x.s])pick(x.s,x.c,false,false);
}
function cities(s,sel){var S=BY[s];ct.innerHTML='<option value="">'+(S&&S.cities.length?'Any city (optional)':'None yet')+'</option>';ct.disabled=!(S&&S.cities.length);if(S)S.cities.forEach(function(c){var o=document.createElement('option');o.value=c.c;o.textContent=c.n;ct.appendChild(o)});ct.value=sel||''}
st.addEventListener('change',function(){cities(st.value,'');q.value=''});
function suggest(){var v=q.value.trim().toLowerCase();if(!v||!L){list.hidden=true;q.setAttribute('aria-expanded','false');return}
  cur=entries.filter(function(e){return e.key.indexOf(v)>-1}).sort(function(a,b){return (a.key.indexOf(v)?1:0)-(b.key.indexOf(v)?1:0)||(a.c?1:0)-(b.c?1:0)||(a.l<b.l?-1:1)}).slice(0,8);act=-1;
  list.innerHTML=cur.length?cur.map(function(e,i){return '<li role="option" id="lo'+i+'" data-i="'+i+'"><span>'+esc(e.l)+'</span><small>'+esc(e.sub)+'</small></li>'}).join(''):'<li role="option" aria-disabled="true"><span>No city guide with that name yet. Choose your state and we will show its guide.</span></li>';
  list.hidden=false;q.setAttribute('aria-expanded','true')}
q.addEventListener('input',suggest);q.addEventListener('focus',suggest);
q.addEventListener('keydown',function(e){var li=list.querySelectorAll('li[data-i]');if(e.key==='ArrowDown'){e.preventDefault();act=Math.min(act+1,li.length-1)}else if(e.key==='ArrowUp'){e.preventDefault();act=Math.max(act-1,0)}else if(e.key==='Enter'){e.preventDefault();if(cur.length)choose(cur[act<0?0:act]);return}else if(e.key==='Escape'){list.hidden=true;return}else return;
  li.forEach(function(x,i){x.setAttribute('aria-selected',i===act?'true':'false')});if(li[act])q.setAttribute('aria-activedescendant',li[act].id)});
list.addEventListener('mousedown',function(e){var li=e.target.closest('li[data-i]');if(li){e.preventDefault();choose(cur[+li.getAttribute('data-i')])}});
document.addEventListener('click',function(e){if(!e.target.closest('.lc-ac'))list.hidden=true});
function choose(e){q.value=e.l;list.hidden=true;pick(e.s,e.c,true,true)}
$('lgo').addEventListener('click',function(){if(!st.value){if(q.value.trim()&&cur.length){choose(cur[0]);return}$('lfine').textContent='Choose your state, or start typing your city.';st.focus();return}pick(st.value,ct.value,true,true)});
function li(u,t,extra){return '<li><a href="'+esc(u)+'">'+esc(t)+'</a>'+(extra||'')+'</li>'}
function pick(s,c,save,scroll){var S=BY[s];if(!S)return;st.value=s;cities(s,c);var C=null;S.cities.forEach(function(x){if(x.c===c)C=x});
  if(save&&window.HFSL)HFSL.set(s,C?C.c:'',C?C.n:'');
  try{history.replaceState(null,'','#'+s+(C?'/'+C.c:''))}catch(e){}
  var T=L.topics,place=C?C.n+', '+S.ab:S.n,h='';
  h+='<div class="lc-head"><div><p class="rc-kicker">Local recovery resources</p><h2>'+esc(place)+'</h2></div><button class="rc-link" type="button" id="lchg">Change location</button></div>';
  if(c&&!C)h+='<p class="lc-note">We do not have a city guide for that city yet. Here is the '+esc(S.n)+' guide, which covers state rules and statewide contacts.</p>';
  else if(!C&&S.cities.length)h+='';
  /* main guide: the city guide if there is one, else the state guide */
  h+='<div class="lc-main"><div><b>'+esc(C?'House Fire Help in '+place:'House Fire Help in '+S.n)+'</b><span>'+(C?'Local offices, contacts and programs in '+esc(C.n)+', plus '+esc(S.n)+' rules.':'The six recovery steps and state rules for '+esc(S.n)+'.')+'</span></div><a class="hb-btn" href="'+esc(C?C.u:S.u)+'">Open the '+(C?'city':'state')+' guide</a></div>';
  /* Trusted Recovery Network: only where it actually operates */
  var net=S.net||[];
  if(net.length){var inNet=C&&net.indexOf(C.c)>-1;
    h+='<div class="lc-main lc-net"><div><b>Trusted Recovery Network'+(inNet?' in '+esc(C.n):' in '+esc(S.n))+'</b><span>'+(inNet?'Vetted local professionals for your claim, repairs and next steps.':'Available in '+esc(net.map(function(k){var n=k;S.cities.forEach(function(x){if(x.c===k)n=x.n});return n}).join(', '))+'. Outside these areas we can still point you to the right kind of help.')+'</span></div><a class="hb-btn" href="/services/recovery-team-buildout/" data-nav="lc-network">'+(inNet?'Find my recovery team':'See where we help')+'</a></div>'}
  var top=function(k){return (C&&C.t.indexOf(k)>-1)?C.u+k+'/':(S.t.indexOf(k)>-1?S.u+k+'/':'')};
  var box=function(title,desc,keys,cls){var items=keys.map(function(k){var u=top(k);return u?li(u,T[k]):''}).join('');return items?'<div class="lc-box"><h3>'+title+'</h3><p>'+desc+'</p><ul'+(cls?' class="'+cls+'"':'')+'>'+items+'</ul></div>':''};
  h+='<div class="lc-cols">';
  h+=box('Recovery steps in '+esc(place),(C?'Local guides':'State rules')+' for each step, from the first days to selling.',L.stages,'lc-steps');
  h+='<div>';
  h+=box('Local government contacts','Fire reports, fire marshal and local offices.',['get-fire-department-report']);
  h+=box('Assistance programs','Emergency housing, aid and support for fire victims.',['fire-victim-assistance']);
  h+=box('Recovery requirements','Securing the property and landlord and renter rules.',['secure-fire-damaged-property','landlords']);
  h+='<div class="lc-box"><h3>Professional assistance</h3><p>Who can help, and how to choose them.</p><ul>'+[['public-adjuster','Public adjusters and attorneys'],['fire-restoration-contractors','Restoration contractors']].map(function(a){var u=top(a[0]);return u?li(u,a[1]):''}).join('')+li('/get-help/','Ask our team for help')+'</ul></div>';
  h+='</div></div>';
  if(S.cities.length){h+='<h3 class="rc-h3">City guides in '+esc(S.n)+'</h3><div class="lc-chipr">'+S.cities.map(function(x){return '<a href="'+esc(x.u)+'"'+(C&&x.c===C.c?' aria-current="page"':'')+'>'+esc(x.n)+(net.indexOf(x.c)>-1?'<span class="lc-badge">Network</span>':'')+'</a>'}).join('')+'</div>'}
  res.innerHTML=h;res.hidden=false;$('lchg').onclick=function(){q.value='';q.focus();$('lcfind').scrollIntoView({behavior:'smooth',block:'center'})};
  if(save)track('nav_interaction',{action:'location',item:S.ab+(C?'/'+C.c:''),state:C?'city':(c?'city-missing':'state')});
  if(scroll)res.scrollIntoView({behavior:'smooth',block:'start'})}
document.addEventListener('hfs:location',function(e){var x=e.detail;if(x&&L&&BY[x.s]&&res.hidden)pick(x.s,x.c,false,false)});
})();
