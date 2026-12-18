/* Recovery Guides hub (/guides/): the education library.
   The five stage sections, roadmap and checklists are written into the page by tools/build_hubs.js (crawlable);
   this script adds search, "show all" and, when a location is saved (HFSL), a short line of that state's guides.
   The location finder itself lives on /locations/. */
(function(){
var D=JSON.parse(document.getElementById('gd').textContent);
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function card(g){var t=D.topics[g.c];return '<a class="rc-card" href="'+esc(g.p)+'"><div class="rc-art c'+g.c+'"><img src="'+esc(g.img||t.img)+'" alt="" loading="lazy">'+(g.k?'<span class="rc-badge">Free Checklist</span>':'')+'</div><div class="rc-bd"><span class="rc-cat">'+esc(t.n)+'</span><span class="rc-ti">'+esc(g.t)+'</span>'+((g.d||t.d)?'<p class="rc-ds">'+esc(g.d||t.d)+'</p>':'')+'<span class="rc-rd">Read more →</span></div></a>'}
function track(n,p){try{window.HFSS&&HFSS.track(n,p)}catch(e){}}
/* show all guides in a stage */
document.addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;var i=+b.getAttribute('data-m');var cards=document.querySelectorAll('[data-g="'+i+'"] .rc-card[hidden]');for(var k=0;k<cards.length;k++){cards[k].hidden=false;cards[k].removeAttribute("data-h")}b.hidden=true;if(cards[0])cards[0].focus()});
/* topic filter: narrows the cards inside the five stage groups (stages stay the structure) */
var tf=null;function filt(){var cards=document.querySelectorAll("#phases .rc-card"),secs=document.querySelectorAll("#phases .rc-sec"),n=0;
  for(var k=0;k<cards.length;k++){var c=cards[k],on=tf==null||c.getAttribute("data-c")===tf;if(tf!=null){c.hidden=!on;if(on)n++}else c.hidden=c.hasAttribute("data-h");}
  for(var j=0;j<secs.length;j++){var any=secs[j].querySelector(".rc-card:not([hidden])");secs[j].hidden=tf!=null&&!any;var m=secs[j].querySelector("[data-m]");if(m)m.hidden=tf!=null}
  var nt=$("tfnote");if(nt){nt.hidden=tf==null;if(tf!=null)nt.textContent=n+" guide"+(n===1?"":"s")+" about "+D.topics[+tf].n+", grouped by recovery stage."}}
(function(){var cs=document.querySelectorAll("#phases .rc-card[hidden]");for(var k=0;k<cs.length;k++)cs[k].setAttribute("data-h","")})();
document.addEventListener("click",function(e){var b=e.target.closest("[data-tf]");if(!b)return;var v=b.getAttribute("data-tf");tf=tf===v?null:v;var all=document.querySelectorAll("[data-tf]");for(var k=0;k<all.length;k++)all[k].setAttribute("aria-pressed",all[k].getAttribute("data-tf")===tf?"true":"false");filt();if(tf!=null){var p=$("phases");if(p)p.scrollIntoView({behavior:"smooth",block:"start"});track("nav_interaction",{action:"topic-filter",item:D.topics[+tf].n})}});
/* smooth jump from roadmap and topic chips */
document.addEventListener('click',function(e){var a=e.target.closest('[data-a]');if(!a)return;var t=$(a.getAttribute('data-a'));if(t){e.preventDefault();t.scrollIntoView({behavior:'smooth',block:'start'});track('nav_interaction',{action:'topic',item:a.getAttribute('data-a')})}});
/* search */
var q=$('gq'),term='',hide=['roadmap','ask','checklists','phases','further'],tm;
function search(){var r=term?D.gen.filter(function(g){return (g.t+' '+(g.d||'')+' '+D.topics[g.c].n).toLowerCase().indexOf(term)>-1}):[];var on=!!term;$('results').hidden=!on;hide.forEach(function(id){var x=$(id);if(x)x.hidden=on});
  if(on){$('rt').textContent=r.length+' result'+(r.length===1?'':'s')+' for "'+term+'"';$('rg').innerHTML=r.map(card).join('');$('empty').hidden=r.length>0;clearTimeout(tm);var said=term,n=r.length;tm=setTimeout(function(){track('nav_interaction',{action:'search',item:said.slice(0,40),state:String(n)})},900)}}
if(q){q.addEventListener('input',function(){term=this.value.trim().toLowerCase();search()});q.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();if(term)$('results').scrollIntoView({behavior:'smooth',block:'start'})}})}
var rc=$('rclear');if(rc)rc.addEventListener('click',function(){q.value='';term='';search();q.focus()});
/* guides for the saved location (location-specific links, only where they apply) */
var box=$('forloc'),L=null;
function forLoc(){if(!box||!window.HFSL)return;var x=HFSL.get();if(!x){box.hidden=true;return}
  var go=function(){var s=null;for(var i=0;i<L.states.length;i++)if(L.states[i].s===x.s)s=L.states[i];if(!s){box.hidden=true;return}
    var city=null;s.cities.forEach(function(c){if(c.c===x.c)city=c});
    var h='<b>Guides for '+esc(city?city.n+', '+s.ab:s.n)+':</b> ';
    h+=L.stages.map(function(k){var u=(city&&city.t.indexOf(k)>-1)?city.u+k+'/':s.u+k+'/';return '<a href="'+u+'">'+esc(L.short[k])+'</a>'}).join(' · ');
    h+=' · <a href="/locations/#'+s.s+(city?'/'+city.c:'')+'">All local resources →</a><button type="button" id="forloc-x">Change</button>';
    box.innerHTML=h;box.hidden=false;$('forloc-x').onclick=function(){location.href='/locations/#find'}};
  if(L)go();else fetch(box.getAttribute('data-src')).then(function(r){return r.json()}).then(function(j){L=j;go()}).catch(function(){})}
/* guides.js loads before loc.js on this page: wait until every deferred script has run */
if(window.HFSL)forLoc();else document.addEventListener('DOMContentLoaded',forLoc);document.addEventListener('hfs:location',forLoc);
})();
