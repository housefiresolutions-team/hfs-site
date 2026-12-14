(function(){
var D=JSON.parse(document.getElementById('gd').textContent);
var $=function(i){return document.getElementById(i)};
var ICON={flame:'<path d="M12 3c1 3 4 5 4 9a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-8z"/>',shield:'<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',house:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',tool:'<path d="M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2z"/>',heart:'<path d="M12 20s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',key:'<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H21m-3 0v3m-3-3v2"/>',alert:'<path d="M12 4l9 16H3z"/><path d="M12 10v5m0 3v.1"/>',doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',pin:'<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>'};
function svg(k){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICON[k]||ICON.doc)+'</svg>'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function card(href,cls,icon,badge,cat,title,desc,img){return '<a class="rc-card" href="'+esc(href)+'"><div class="rc-art '+cls+'">'+(img?'<img src="'+esc(img)+'" alt="" loading="lazy">':svg(icon))+(badge?'<span class="rc-badge">'+esc(badge)+'</span>':'')+'</div><div class="rc-bd"><span class="rc-cat">'+esc(cat)+'</span><span class="rc-ti">'+esc(title)+'</span>'+(desc?'<p class="rc-ds">'+esc(desc)+'</p>':'')+'<span class="rc-rd">Read more →</span></div></a>'}
var TI={};D.topics.forEach(function(t,i){TI[t.n]=i});
function famTopic(f){return TI[D.fams[f].n]==null?0:TI[D.fams[f].n]}
var FAMDESC=['Local steps, contacts and resources for the first days after a fire.','How insurance claims work where you live, plus local tips.','Local assistance programs, shelters and support for fire victims.','Tenant and landlord responsibilities after a rental fire.','How to request fire reports and public records locally.','Selling a fire-damaged house locally: process, buyers and disclosure.'];
function locCard(a,place,badge){var f=a[0],t=famTopic(f);return card(a[1],'c'+t,D.topics[t].i,'',D.fams[f].n,D.fams[f].t.replace('{x}',place),FAMDESC[f],D.topics[t].img)}
function genCard(g){var t=D.topics[g.c];return card(g.p,'c'+g.c,t.i,g.k?'Free Checklist':'',t.n,g.t,g.d||t.d,g.img||t.img)}
/* state/city selects + autocomplete */
var st=$('st'),ct=$('ct'),q=$('locq'),list=$('locl'),stateIdx={};
D.states.forEach(function(s){stateIdx[s.s]=s;var o=document.createElement('option');o.value=s.s;o.textContent=s.n+(D.locs[s.s]?'':'');st.appendChild(o)});
function fillCities(sl,sel){ct.innerHTML='<option value="">'+(sl?'All cities in '+stateIdx[sl].n:'All cities')+'</option>';var L=D.locs[sl];ct.disabled=!(L&&Object.keys(L.c).length);if(L){Object.keys(L.c).sort(function(a,b){return L.c[a].n<L.c[b].n?-1:1}).forEach(function(c){var o=document.createElement('option');o.value=c;o.textContent=L.c[c].n;ct.appendChild(o)})}if(sel)ct.value=sel}
st.addEventListener('change',function(){fillCities(st.value);q.value='';});
var entries=[];D.states.forEach(function(s){entries.push({k:'s',s:s.s,l:s.n,sub:'State',has:!!D.locs[s.s],key:s.n.toLowerCase()+' '+s.ab.toLowerCase()})});
Object.keys(D.locs).forEach(function(s){var L=D.locs[s],ab=stateIdx[s].ab;Object.keys(L.c).forEach(function(c){entries.push({k:'c',s:s,c:c,l:L.c[c].n+', '+ab,sub:'City',has:true,key:L.c[c].n.toLowerCase()+' '+ab.toLowerCase()+' '+L.n.toLowerCase()})})});
var act=-1,cur=[];
function suggest(){var v=q.value.trim().toLowerCase();if(!v){list.hidden=true;return}cur=entries.filter(function(e){return e.key.indexOf(v)>-1}).sort(function(a,b){var ap=a.key.indexOf(v)===0?0:1,bp=b.key.indexOf(v)===0?0:1;return ap-bp||(a.has===b.has?0:a.has?-1:1)||(a.l<b.l?-1:1)}).slice(0,8);act=-1;list.innerHTML=cur.map(function(e,i){return '<li role="option" data-i="'+i+'"><span>'+esc(e.l)+'</span><small>'+e.sub+'</small></li>'}).join('')||'<li role="option" aria-disabled="true"><span>No guide for that city yet. Choose your state below and we will show state guides.</span></li>';list.hidden=false}
q.addEventListener('input',suggest);q.addEventListener('focus',suggest);
q.addEventListener('keydown',function(e){var li=list.querySelectorAll('li[data-i]');if(e.key==='ArrowDown'){e.preventDefault();act=Math.min(act+1,li.length-1)}else if(e.key==='ArrowUp'){e.preventDefault();act=Math.max(act-1,0)}else if(e.key==='Enter'){e.preventDefault();if(cur.length)choose(cur[act<0?0:act]);return}else if(e.key==='Escape'){list.hidden=true;return}else return;li.forEach(function(x,i){x.setAttribute('aria-selected',i===act)})});
list.addEventListener('mousedown',function(e){var li=e.target.closest('li[data-i]');if(li){e.preventDefault();choose(cur[+li.getAttribute('data-i')])}});
document.addEventListener('click',function(e){if(!e.target.closest('.rc-ac'))list.hidden=true});
function choose(e){q.value=e.l;list.hidden=true;st.value=e.s;fillCities(e.s,e.c||'');show(e.s,e.c||'',true)}
$('go').addEventListener('click',function(){if(!st.value){if(q.value&&cur.length){choose(cur[0]);return}$('locnote').textContent='Choose a state or start typing your city to see local guides.';st.focus();return}show(st.value,ct.value,true)});
/* local results */
function show(s,c,scroll){var L=D.locs[s],sn=stateIdx[s].n,ab=stateIdx[s].ab,sec=$('local'),cityObj=L&&c?L.c[c]:null,place,lg=[],note='',more=[];
try{localStorage.setItem('hfs_loc',s+'/'+(c||''))}catch(e){}
try{history.replaceState(null,'','#'+s+(c?'/'+c:''))}catch(e){}
$('lk').textContent=cityObj?'City guides':'State guides';
if(cityObj){place=cityObj.n+', '+ab;lg=cityObj.a.map(function(a){return locCard(a,place,cityObj.n)});if(L.a.length){more=L.a.map(function(a){return locCard(a,sn,sn)})}}
else if(L&&L.a.length){place=sn;lg=L.a.map(function(a){return locCard(a,sn,sn)});if(c){}}
$('lt').textContent='Guides For '+(cityObj?place:sn);
if(c&&!cityObj){var cn=ct.options[ct.selectedIndex]?ct.options[ct.selectedIndex].text:'your city';note='We do not have a guide for '+cn+' yet. Here are the guides for '+sn+'.'}
if(cityObj&&!cityObj.a.length)lg=[];
if(!lg.length){note='We do not have local guides for '+(L?sn:sn)+' yet. These general guides apply anywhere, and we are adding more states.';lg=D.gen.filter(function(x){return !x.k&&(x.c===0||x.c===1)}).slice(0,6).map(genCard)}
$('ln').hidden=!note;$('ln').textContent=note;$('lg').innerHTML=lg.join('');
$('lmore').hidden=!more.length;if(more.length){$('lmt').textContent='More For '+sn;$('lmg').innerHTML=more.join('')}
var others=L?Object.keys(L.c).filter(function(x){return x!==c}):[];$('lcities').hidden=!others.length;if(others.length){$('lct').textContent='Other Cities In '+sn;$('lcc').innerHTML='';others.sort(function(a,b){return L.c[a].n<L.c[b].n?-1:1}).forEach(function(k){var b=document.createElement('button');b.type='button';b.textContent=L.c[k].n;b.addEventListener('click',function(){ct.value=k;show(s,k,true)});$('lcc').appendChild(b)})}
sec.hidden=false;if(scroll)sec.scrollIntoView({behavior:'smooth',block:'start'})}
$('clear').addEventListener('click',function(){$('local').hidden=true;try{localStorage.removeItem('hfs_loc');history.replaceState(null,'',location.pathname)}catch(e){}st.value='';fillCities('');q.value='';$('loc').scrollIntoView({behavior:'smooth',block:'center'});q.focus()});
/* roadmap, popular checklists, phases */
var PH=[0,1,2,3,4],EX=[5,6],SHOW=3;
var G=D.gen.filter(function(g){return !g.k});
$('pop').innerHTML=D.pop.map(function(p){var g=D.gen.filter(function(x){return x.p===p})[0];return g?genCard(g):''}).join('');
$('herochips').innerHTML=PH.concat(EX).map(function(i){return '<button type="button" data-a="s'+i+'">'+esc(D.topics[i].n)+'</button>'}).join('');
$('road').innerHTML=PH.map(function(i,n){return '<li><a href="#s'+i+'" data-a="s'+i+'"><span class="rc-num c'+i+'">'+(n+1)+'</span><b>'+esc(D.topics[i].n)+'</b><small>'+esc(D.topics[i].d)+'</small></a></li>'}).join('');
function sec(i,label){var items=G.filter(function(g){return g.c===i});if(!items.length)return '';var more=items.length>SHOW;return '<section class="rc-sec'+(i%2?' rc-soft':'')+'" id="s'+i+'"><div class="wrap"><div class="rc-sh"><div><p class="rc-kicker">'+label+'</p><h2>'+esc(D.topics[i].n)+'</h2><p class="rc-pd">'+esc(D.topics[i].d)+'</p></div><span class="rc-count">'+items.length+' guides</span></div><div class="rc-grid" data-g="'+i+'">'+items.slice(0,SHOW).map(genCard).join('')+'</div>'+(more?'<div class="rc-more"><button class="rc-btn" type="button" data-m="'+i+'">Show All '+items.length+' Guides</button></div>':'')+'</div></section>'}
$('phases').innerHTML=PH.map(function(i,n){return sec(i,'Phase '+(n+1))}).join('')+EX.map(function(i){return sec(i,'More Guides')}).join('');
$('phases').addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;var i=+b.getAttribute('data-m');document.querySelector('[data-g="'+i+'"]').innerHTML=G.filter(function(g){return g.c===i}).map(genCard).join('');b.parentNode.hidden=true});
function go(e){var a=e.target.closest('[data-a]');if(a){e.preventDefault();var t=document.getElementById(a.getAttribute('data-a'));if(t)t.scrollIntoView({behavior:'smooth',block:'start'})}}
$('road').addEventListener('click',go);$('herochips').addEventListener('click',go);
var term='';
function search(){var r=term?G.concat(D.gen.filter(function(g){return g.k})).filter(function(g){return (g.t+' '+g.d).toLowerCase().indexOf(term)>-1}):[];var on=!!term;$('results').hidden=!on;$('phases').hidden=on;$('checklists').hidden=on;if(on){$('rt').textContent=r.length+' result'+(r.length===1?'':'s')+' for "'+term+'"';$('rg').innerHTML=r.map(genCard).join('');$('empty').hidden=r.length>0}}
$('gq').addEventListener('input',function(){term=this.value.trim().toLowerCase();search()});
$('rclear').addEventListener('click',function(){$('gq').value='';term='';search()});
/* restore location */
var h=location.hash.replace('#',''),saved='';try{saved=localStorage.getItem('hfs_loc')||''}catch(e){}
var pick=h&&h.indexOf('/')>-1||stateIdx[h]?h:saved;if(pick){var p=pick.split('/');if(stateIdx[p[0]]){st.value=p[0];fillCities(p[0],p[1]||'');if(p[1]&&!ct.value)p[1]='';show(p[0],p[1]||'',!!h)}}
})();
