/* Tools & Checklists hub: All / Tools / Checklists views and search. Every card is already in the HTML (crawlable and
   usable without JavaScript, where #tools and #checklists are plain anchors). /tools-checklist/#checklists opens the
   checklist view and moves focus to its heading; #tools does the same for tools. Visiting this page is never a lead. */
(function(){
'use strict';
var main=document.querySelector('[data-tc]');if(!main)return;
var views=[].slice.call(main.querySelectorAll('[data-tcf]')),secT=document.getElementById('tools'),secC=document.getElementById('checklists');
var q=document.getElementById('tcq'),st=document.getElementById('tc-status'),empty=document.getElementById('tc-empty');
var items=[].slice.call(main.querySelectorAll('.tc-item')),view='all',tm;
function track(n,p){try{if(window.HFSS&&HFSS.track)HFSS.track(n,p)}catch(e){}}
function filter(){var t=(q&&q.value||'').trim().toLowerCase(),n=0;
  items.forEach(function(li){var on=!t||li.getAttribute('data-s').indexOf(t)>-1;li.hidden=!on;if(on&&!li.closest('.tc-sec').hidden)n++});
  [].forEach.call(main.querySelectorAll('.tc-grp'),function(g){g.hidden=!g.querySelector('.tc-item:not([hidden])')});
  [secT,secC].forEach(function(s){if(s&&!(view==='tools'&&s===secC)&&!(view==='checklists'&&s===secT))s.hidden=!!t&&!s.querySelector('.tc-item:not([hidden])')});
  empty.hidden=!t||n>0;st.textContent=t?n+' result'+(n===1?'':'s')+' for \u201c'+t+'\u201d':''}
function show(v,focus){view=v;views.forEach(function(a){a.setAttribute('aria-pressed',a.getAttribute('data-tcf')===v?'true':'false')});
  secT.hidden=v==='checklists';secC.hidden=v==='tools';filter();
  if(focus){var s=v==='tools'?secT:v==='checklists'?secC:null;if(s){var h=s.querySelector('h2');s.scrollIntoView({block:'start'});if(h)h.focus({preventScroll:true})}}}
views.forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var v=a.getAttribute('data-tcf');
  try{history.replaceState(null,'',v==='all'?location.pathname+location.search:'#'+v)}catch(x){}show(v,v!=='all');track('nav_interaction',{action:'tools-view',item:v})})});
function fromHash(){var h=location.hash.slice(1);if(h==='tools'||h==='checklists')show(h,true);else if(!h||h==='all')show('all',false)}
window.addEventListener('hashchange',fromHash);
if(q)q.addEventListener('input',function(){filter();clearTimeout(tm);var v=q.value.trim();if(v)tm=setTimeout(function(){track('nav_interaction',{action:'tools-search',item:v.slice(0,40)})},900)});
fromHash();
if(location.hash)window.addEventListener("load",function(){setTimeout(fromHash,50)});
})();
