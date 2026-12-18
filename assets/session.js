/* House Fire Solutions: one customer, one profile (browser side). Talks only to this site's /api/session, /api/profile, /api/event.
   No personal data is ever put in an event or a URL. Facts come back from the server for this browser's session cookie only. */
(function(){
'use strict';
var H=window.HFS||{},S={facts:{},recognized:false,has_lead:false,has_plan:false,has_help_request:false,saved_count:0,signed_in:false,auth_enabled:false};
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function post(p,b){return fetch(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{}),credentials:'same-origin'}).then(function(r){return r.json().catch(function(){return null})}).catch(function(){return null})}
function touch(){var q=new URLSearchParams(location.search),ref='';try{if(document.referrer){var u=new URL(document.referrer);if(u.host!==location.host)ref=u.host}}catch(e){}
  return{landing:location.pathname,referrer:ref,utm_source:q.get('utm_source')||'',utm_medium:q.get('utm_medium')||'',utm_campaign:q.get('utm_campaign')||''}}
var cache=null;try{cache=JSON.parse(sessionStorage.getItem('hfs_s')||'null')}catch(e){}
function apply(j){if(!j||j.error)return;for(var k in j)S[k]=j[k];S.facts=j.facts||{};window.HFSS.ready=true;prefill();recognizedCtas();saveBtn();document.dispatchEvent(new CustomEvent('hfs:session',{detail:S}))}
window.HFSS={state:S,ready:false,
  track:function(name,props){var d=JSON.stringify({name:name,page:location.pathname,props:props||{}});try{if(navigator.sendBeacon){navigator.sendBeacon('/api/event',new Blob([d],{type:'application/json'}));return}}catch(e){}fetch('/api/event',{method:'POST',headers:{'Content-Type':'application/json'},body:d,keepalive:true}).catch(function(){})},
  fact:function(k,v){var f={};f[k]=v;return post('/api/profile',{facts:f}).then(function(j){if(j&&j.facts){S.facts=j.facts}return j})},
  forget:function(k){return post('/api/profile',{remove:[k]}).then(function(j){if(j&&j.facts)S.facts=j.facts;return j})},
  save:function(id,type,inputs,outputs,assumptions,title){return post('/api/save',{resource_id:id,resource_type:type,inputs:inputs,outputs:outputs,assumptions:assumptions,title:title})},
  refresh:function(){sessionStorage.removeItem('hfs_s');return post('/api/session',{touch:touch()}).then(function(j){if(j&&!j.error)try{sessionStorage.setItem('hfs_s',JSON.stringify({t:Date.now(),j:j}))}catch(e){};apply(j)})}};
/* ---- progressive profiling: fill empty contact fields from what this visitor already told us ---- */
var MAP={'given-name':'name','email':'email','tel':'phone','street-address':'address','postal-code':'zip'};
function prefill(){var f=S.facts;if(!f||!Object.keys(f).length)return;
  $$('input[autocomplete]').forEach(function(i){var k=MAP[i.getAttribute('autocomplete')];if(!k||!f[k]||i.value||i.dataset.pf||i.type==='hidden')return;if(k==='name'&&i.closest('.ta-r')===null&&/last|family/i.test(i.name||''))return;
    i.value=k==='name'?String(f.first_name||f.name).split(' ')[0]:f[k];i.dataset.pf='1';i.dispatchEvent(new Event('input',{bubbles:true}))})}
var mo=null;function watch(){if(mo||!window.MutationObserver)return;var t=0;mo=new MutationObserver(function(){clearTimeout(t);t=setTimeout(prefill,120)});mo.observe(document.body,{childList:true,subtree:true})}
/* ---- Type E: recognized visitors see a continuation, not another acquisition offer ---- */
function recognizedCtas(){
  var main=$('main')||document;
  $$('a[href]',main).forEach(function(a){if(a.dataset.e||a.closest('header,footer,nav'))return;var h=a.getAttribute('href')||'',t=(a.textContent||'').trim();
    if(false&&S.has_plan&&h.indexOf('/services/personalized-recovery-plan/')===0&&/^(get|start|create|generate)/i.test(t)){a.dataset.e='1';a.textContent='Continue My Recovery Plan';a.setAttribute('href','/my-recovery/')}
    else if(false&&S.has_help_request&&h.indexOf('/services/recovery-team-buildout/')===0&&/^(find|get|start|request)/i.test(t)){a.dataset.e='1';a.textContent='View My Request';a.setAttribute('href','/my-recovery/')}});
  var n=$('.nav-my');if(n&&S.recognized)n.textContent=S.signed_in?'My Recovery':'My Recovery Plan'}
/* ---- "Save to My Fire Recovery" on guides, checklists, questions, tools and state step pages ---- */
function saveBtn(){/*hfs-app-off*/return;if($('.hfs-save'))return;var p=location.pathname;if(!/^\/(guides|checklist|questions|tools)\/[a-z0-9-]+\/$/.test(p)&&!/^\/[a-z-]+\/(after-a-house-fire|fire-insurance-claim|public-adjuster|fire-restoration-contractors|repair-or-sell|sell-fire-damaged-house)\/$/.test(p))return;
  var h1=$('main h1');if(!h1)return;var after=h1.nextElementSibling&&h1.nextElementSibling.matches('p.by,p.sg-up')?h1.nextElementSibling:h1;
  var ids=S.saved_ids||[],on=ids.indexOf(p)>-1,w=document.createElement('p'),b=document.createElement('button'),v=document.createElement('a');
  b.type='button';b.className='hfs-save';v.href='/my-recovery/#saved';v.textContent='View My Fire Recovery';
  function set(x){on=x;b.setAttribute('aria-pressed',x?'true':'false');b.textContent=x?'\u2713 Saved to My Fire Recovery':'\u2606 Save to My Fire Recovery';v.hidden=!x}
  set(on);b.addEventListener('click',function(){var was=on;set(!was);b.disabled=true;
    var req=was?post('/api/save',{resource_id:p,remove:true}):window.HFSS.save(p,/^\/(checklist|tools)\//.test(p)?'checklist':'guide',null,null,null,(h1.textContent||'').trim().slice(0,140));
    req.then(function(j){b.disabled=false;if(!j||!j.ok){set(was);return}S.saved_ids=was?ids.filter(function(x){return x!==p}):[p].concat(ids);ids=S.saved_ids;sessionStorage.removeItem('hfs_s');if(!was)window.HFSS.track('resource_saved',{resource:p.slice(0,60)})})});
  w.className='hfs-save-w';w.appendChild(b);w.appendChild(v);after.insertAdjacentElement('afterend',w)}
/* ---- Type A: suggested questions from data (page category set by the build in <meta name="hfs-cta">) ---- */
function chips(){var m=$('meta[name="hfs-cta"]');if(!m)return;var cat=m.content;if(cat==='homepage'||$('#homeform'))return;/* homepage hero stays uncluttered: no suggested questions */var pl=($('meta[name="hfs-place"]')||{}).content||'';
  var form=$('#homeform')||$('#aiform');if(!form||$('.hfs-sq'))return;var inp=form.querySelector('input[type=text]');if(!inp)return;
  fetch('/assets/cta-config.json?v=18bffe5d').then(function(r){return r.json()}).then(function(C){var c=C.categories[cat];if(!c||c.type!=='A'||!c.questions.length)return;
    var w=document.createElement('div');w.className='hfs-sq';w.setAttribute('role','group');w.setAttribute('aria-label','Suggested questions');
    c.questions.slice(0,2).forEach(function(q){q=q.replace(/\{place\}/g,pl||'your area');var b=document.createElement('button');b.type='button';b.textContent=q;b.addEventListener('click',function(){inp.value=q;window.HFSS.track('cta_clicked',{cta:'suggested-question',category:cat});if(form.requestSubmit)form.requestSubmit();else form.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))});w.appendChild(b)});
    var anchor=$('#homeans')||$('#aians')||form;form.insertAdjacentElement('afterend',w)}).catch(function(){})}
document.addEventListener('submit',function(e){if(e.target&&(e.target.id==='homeform'||e.target.id==='aiform'))window.HFSS.track('ai_question_submitted',{category:(($('meta[name="hfs-cta"]')||{}).content)||''})},true);
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a.pill,a.hfs-e-cta,a[data-expert]');if(a)window.HFSS.track('cta_clicked',{cta:(a.textContent||'').trim().slice(0,40),category:(($('meta[name="hfs-cta"]')||{}).content)||''})});
function start(){watch();chips();if(cache&&Date.now()-cache.t<120000){apply(cache.j)}else window.HFSS.refresh()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
