/* Guest journey (Dec 18 addendum, sections 2-4 and the AI footer of section 6).
   - Remembers, on this device only, which public resources were viewed, saved ("Save My Place"), received (downloads) or marked completed:
     resource IDs (public page paths) and times, nothing personal. Viewed, saved and completed are kept apart.
     "Clear" removes all of it. Nothing here is sent to the server.
   - Personalizes the next-step block written into each article by tools/build_nextstep.js (skips what was already used,
     adds the saved state's step page). Without JavaScript the static links stay.
   - "Pick up where you left off" and the suggested next step belong to Steve (steve.js, Dec 21 2026), who reads the history through
     HFSJ.recent(). The older welcome-back pop-up below only runs when Steve is switched off in data/steve-config.json.
   - After every completed AI answer: a next step from the published inventory, optional follow-up questions,
     and, kept separate, "Prefer to speak with a real person?" which opens the callback request (callback.js).
   - The resources thank-you page and the hand-off to it after a checklist download. */
(function(){
if(window.HFSJ)return;
var N=window.HFSNext,me=document.currentScript||document.querySelector('script[data-inv]');
var INV_URL=(me&&me.getAttribute('data-inv'))||'/assets/resources.json';
var K='hfs_j',PRIVATE=/^\/(my-recovery|thank-you|api)\//;
var path=location.pathname.replace(/\/?$/,'/');
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function track(n,p){try{window.HFSS&&HFSS.track(n,p)}catch(e){}}
function load(){try{var j=JSON.parse(localStorage.getItem(K)||'{}');j.seen=j.seen||[];j.saved=j.saved||[];j.got=j.got||[];j.done=j.done||[];return j}catch(e){return{seen:[],saved:[],got:[],done:[]}}}
function store(j){try{localStorage.setItem(K,JSON.stringify(j))}catch(e){}}
function clearAll(){try{localStorage.removeItem(K);sessionStorage.removeItem('hfs_js')}catch(e){}}
var J=load(),now=Date.now();
/* a new visit = more than 30 minutes since the last page view */
var returning=false;try{var ss=sessionStorage.getItem('hfs_js');if(!ss){returning=J.seen.length>0&&J.last&&now-J.last>18e5;sessionStorage.setItem('hfs_js',returning?'r':'n')}else returning=ss==='r'}catch(e){}
J.last=now;
var INV=null,waiting=[];
function inv(cb){if(INV)return cb(INV);waiting.push(cb);if(waiting.length>1)return;fetch(INV_URL).then(function(r){return r.json()}).then(function(j){INV=j;INV.by={};j.resources.forEach(function(r){INV.by[r.id]=r});var w=waiting;waiting=[];w.forEach(function(f){f(INV)})}).catch(function(){waiting=[]})}
function used(extra){var u={};J.seen.forEach(function(x){u[x[0]]=1});J.got.forEach(function(x){u[x]=1});J.done.forEach(function(x){u[x]=1});(extra||[]).forEach(function(x){u[x]=1});return u}
function locState(){var x=window.HFSL&&HFSL.get();return x?x.s:null}
var KL={guide:'Guide',checklist:'Free checklist',tool:'Free worksheet',question:'Answer','state-step':'Local rules'};
function cardHTML(r){return '<li><a href="'+esc(r.id)+'" data-ns-rec="'+esc(r.id)+'"><span class="ns-k">'+esc(KL[r.type]||'Resource')+'</span><b>'+esc(r.title)+'</b>'+(r.d?'<small>'+esc(r.d)+'</small>':'')+'</a></li>'}
/* ---------- record this view (public pages only; reading is not completing) ---------- */
function metaOf(n){var m=document.querySelector('meta[name="'+n+'"]');return m?m.content:''}
/* state and city pages are not in the inventory: keep their public heading so they can be offered again */
function entry(){var e=[path,now],h;if(/^(loc-|city-page|state-page)/.test(metaOf('hfs-cta'))&&(h=document.querySelector('h1')))e.push(h.textContent.replace(/\s+/g,' ').trim().slice(0,90),metaOf('hfs-stage').slice(0,1));return e}
if(!PRIVATE.test(path)){J.seen=J.seen.filter(function(x){return x[0]!==path});J.seen.unshift(entry());J.seen=J.seen.slice(0,30)}
store(J);
/* ---------- next-step block ---------- */
function nsBlock(){var b=document.getElementById('next-step');if(!b||!N)return;
  var ctx={id:b.getAttribute('data-ns-id'),phase:b.getAttribute('data-ns-p')===''?null:+b.getAttribute('data-ns-p'),topics:(b.getAttribute('data-ns-t')||'').split(',').filter(Boolean),type:b.getAttribute('data-ns-type'),aud:(b.getAttribute('data-ns-a')||'').split(',')[0]||null,state:b.getAttribute('data-ns-state')||locState()};
  var save=b.querySelector('[data-ns="save"]'),note=b.querySelector('[data-ns="note"]');
  function saved(){return J.saved.indexOf(ctx.id)>-1}
  function showNote(){if(!saved()){note.hidden=true;save.textContent='Save My Place';save.disabled=false;return}save.textContent='Place saved';save.disabled=true;
    note.innerHTML='Saved on this device only, so you can pick up here later. Nothing personal is stored. <button type="button" data-ns="clear">Clear my saved places</button>';note.hidden=false}
  save.hidden=false;showNote();
  save.addEventListener('click',function(){J=load();if(!saved())J.saved.unshift(ctx.id);J.saved=J.saved.slice(0,20);store(J);showNote();track('resource_saved',{resource:ctx.id.slice(0,60),placement:'save-my-place'})});
  note.addEventListener('click',function(e){if(e.target.getAttribute('data-ns')==='clear'){J=load();J.saved=[];store(J);showNote()}});
  b.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var k=a.getAttribute('data-ns');track('recommendation_clicked',{placement:'article',resource:(a.getAttribute('href')||'').slice(0,60),action:k||'card'})});
  track('cta_impression',{placement:'next-step'});
  inv(function(I){var cur=[].map.call(b.querySelectorAll('a[href]'),function(a){return a.getAttribute('href')});
    var rel=[].map.call(document.querySelectorAll('.rel a[href]'),function(a){return a.getAttribute('href')});
    var prim=b.getAttribute('data-ns-primary');var p=prim&&(I.by[prim]||{id:prim,type:'guide',title:'',p:ctx.phase});
    var c=Object.assign({},ctx,{used:used(rel.concat([ctx.id,prim])),primary:p});
    var rec=N.recommend(I,c);if(!rec.alts.length)return;
    var ul=b.querySelector('.ns-alts');if(!ul){ul=document.createElement('ul');ul.className='ns-alts';b.insertBefore(ul,b.querySelector('.ns-cont'))}
    ul.innerHTML=rec.alts.map(cardHTML).join('')})}
/* ---------- welcome back (returning visitors; homepage and hubs) ---------- */
function off(){try{return !!localStorage.getItem('hfs_wb_off')}catch(e){return false}}
/* what was read before this page, newest first: [{id,title,p}] */
function recent(cb){if(off())return cb([]);if(!J.saved.length&&J.seen.length<2)return cb([]);inv(function(I){var one=function(x){var r=I.by[x[0]];return r?(r.type==='service'?null:{id:r.id,title:r.title,p:r.p}):x[2]?{id:x[0],title:x[2],p:+x[3]||null}:null};
  cb(J.saved.map(function(id){return one([id])}).concat(J.seen.map(one)).filter(function(r,i,a){return r&&r.id!==path&&a.findIndex(function(y){return y&&y.id===r.id})===i}))})}
function welcome(){if(window.HFSSteveOn||!returning||!/^\/(guides|locations|tools-checklist|homeowners|landlords|tenants)?\/?$/.test(path))return;try{if(sessionStorage.getItem('hfs_wb_x')||localStorage.getItem('hfs_wb_off'))return}catch(e){}
  if(!document.body||!N)return;
  inv(function(I){var recent=J.saved.map(function(id){return I.by[id]}).concat(J.seen.map(function(x){return I.by[x[0]]})).filter(function(r,i,a){return r&&a.indexOf(r)===i&&r.type!=='service'&&r.id!==path}).slice(0,3);
    if(!recent.length)return;var last=recent[0];
    var nx=nextStage(last,recent);
    var w=document.createElement('aside');w.className='wb wb-pop';w.setAttribute('aria-labelledby','wbh');
    w.innerHTML='<button type="button" class="wb-x" data-wb="x" aria-label="Close">&times;</button>'
      +'<p class="wb-k">Welcome back</p><h2 id="wbh">Ready to pick up where you left off?</h2>'
      +'<p class="wb-l">Recently explored</p><ul class="wb-r">'+recent.map(function(r){return '<li><a href="'+esc(r.id)+'">'+esc(r.title)+'</a></li>'}).join('')+'</ul>'
      +(nx?'<a class="wb-go" href="'+esc(nx.id)+'" data-wb="next"><span>Suggested next: Stage '+nx.s+' of 5, '+esc(nx.sn)+'</span>'+esc(nx.title)+' <i aria-hidden="true">&rarr;</i></a>':'')
      +'<div class="wb-b"><button type="button" data-wb="off">Don\'t show again</button><button type="button" data-wb="clear">Clear my history</button></div>';
    document.body.appendChild(w);setTimeout(function(){w.classList.add('on')},reduceMotion()?0:900);track('cta_impression',{placement:'welcome-back'});
    function close(){w.classList.remove('on');setTimeout(function(){w.remove()},reduceMotion()?0:250)}
    document.addEventListener('keydown',function k(e){if(e.key==='Escape'&&document.body.contains(w)){close();document.removeEventListener('keydown',k)}});
    w.addEventListener('click',function(e){var t=e.target.closest('[data-wb]');var k=t&&t.getAttribute('data-wb');if(!k)return;
      if(k==='next')track('recommendation_clicked',{placement:'welcome-back'});
      if(k==='x'||k==='off'||k==='clear'){try{sessionStorage.setItem('hfs_wb_x','1');if(k==='off')localStorage.setItem('hfs_wb_off','1')}catch(err){}if(k==='clear'){clearAll();J=load()}close();track('recommendation_dismissed',{placement:'welcome-back',action:k})}})})}
/* suggested next = the lead article of the stage after the one the visitor was last reading (owner's rule, Dec 18 2026) */
var LEAD={1:['/guides/steps-after-house-fire/','What to Do Immediately After a House Fire','Stabilize'],2:['/guides/house-fire-records/','House Fire Records','Document Evidence'],3:['/guides/fire-insurance-claims/','Fire Insurance Claims','Insurance Claim'],4:['/guides/repair-sell-fire-damaged-house/','Should I Repair or Sell a Fire-Damaged House?','Compare Options'],5:['/recovery/restore-or-sell/','Stage 5: Restore or Sell','Restore or Sell']};
function nextStage(last,recent){var p=+last.p||0,s=Math.min(p+1,5),seen=recent.map(function(r){return r.id});
  while(s<5&&(seen.indexOf(LEAD[s][0])>-1||LEAD[s][0]===path))s++;
  return {id:LEAD[s][0],title:LEAD[s][1],s:s,sn:LEAD[s][2]}}
function reduceMotion(){try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return true}}
/* ---------- AI answers: next step + follow-ups + human option ---------- */
var lastQ='';
document.addEventListener('submit',function(e){var f=e.target;var i=f.querySelector&&f.querySelector('input[type=text],input:not([type]),textarea');if(i&&/ai|ask|chat|home/i.test((f.id||'')+' '+(f.className||'')+' '+(f.parentNode&&f.parentNode.className||'')))lastQ=i.value},true);
function footer(ans,q){if(!N||ans.getAttribute('data-hfs-foot'))return;var txt=(ans.textContent||'').trim();
  if(txt.length<60||ans.querySelector('.loading,.spin,form,.team-ask,.ag-form'))return;  // not finished, or a form (limit/handoff) is showing
  ans.setAttribute('data-hfs-foot','1');var c=N.classify(q||txt.slice(0,300));
  var box=document.createElement('div');box.className='ai-foot';/* in the chat window an answer is a row (avatar + text): the box goes under the text, not beside it */(ans.classList.contains('msg-a')&&ans.querySelector('.msg-c')||ans).appendChild(box);
  inv(function(I){try{fill(I)}catch(e){box.remove()}});function fill(I){var rec=N.recommend(I,{phase:c.phase,topics:c.topics,safety:c.safety,used:used([path]),state:locState(),type:'guide'});var p=rec.primary;var h='';
    if(c.safety)h+='<p class="ai-safe">If anyone is hurt or in danger, call 911 first.</p>';
    if(p)h+='<div class="ai-next"><span>Your next step</span><a href="'+esc(p.id)+'" data-ai="next">'+esc(N.ACTION[p.p!=null?p.p:(c.phase||0)])+': '+esc(p.title)+'</a></div>';
    var fu=(I.ask&&c.phase!=null&&I.ask[c.phase])||[];
    if(fu.length)h+='<div class="ai-fu"><span>You could also ask</span>'+fu.slice(0,2).map(function(x){return '<button type="button" data-ai="ask">'+esc(x)+'</button>'}).join('')+'</div>';
    h+='<div class="ai-human"><p><b>Prefer to speak with a real person?</b> Our team is here to help you understand your options and navigate your recovery.</p><button type="button" class="ns-btn sec" data-ai="callback">Request a Callback</button></div>';
    box.innerHTML=h;track('cta_impression',{placement:'ai-footer'})}
  box.addEventListener('click',function(e){var t=e.target.closest('[data-ai]');if(!t)return;var k=t.getAttribute('data-ai');
    if(k==='next')track('ai_recommendation_clicked',{resource:(t.getAttribute('href')||'').slice(0,60)});
    if(k==='callback'){track('cta_clicked',{cta:'Request a Callback',placement:'ai-footer'});if(window.HFSCB)HFSCB.open({source:ans.closest('.chat')?'steve':'ai',page:path,question:(q||'').slice(0,300)})}
    if(k==='ask'){var form=ans.closest('.chat')?ans.closest('.chat').querySelector('form'):(ans.parentNode&&ans.parentNode.querySelector('form'))||document.getElementById('aiform');var inp=form&&form.querySelector('input,textarea');
      if(inp){inp.value=t.textContent;try{form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}))}catch(err){}}}})}
function scan(){var els=document.querySelectorAll('.ai-ans,.msg-a,.mr-ai-ans');for(var i=0;i<els.length;i++){var a=els[i];if(a.hidden||a.getAttribute('data-hfs-foot'))continue;if(a.classList.contains('mr-ai-ans')&&a.parentNode.lastElementChild!==a)continue;/* dashboard history: only the newest answer */
  var q=a.getAttribute('data-q')||'';if(q){}else if(a.classList.contains('msg-a')){var u=a.previousElementSibling;while(u&&!u.classList.contains('msg-u'))u=u.previousElementSibling;q=u?u.textContent:''}else q=lastQ;footer(a,q)}}
var tmr;function later(){clearTimeout(tmr);tmr=setTimeout(scan,900)}
try{new MutationObserver(function(m){for(var i=0;i<m.length;i++){var t=m[i].target;if(t.nodeType!==1)t=t.parentNode;if(t&&t.closest&&t.closest('.ai-foot'))continue;if(t&&t.closest&&t.closest('.ai-ans,.msg-a,.mr-ai-ans,#chat-body')){later();return}}}).observe(document.body,{childList:true,subtree:true,characterData:true})}catch(e){}
/* ---------- checklist downloads: deliver first, then the thank-you page ---------- */
(function(){var ok=document.getElementById('gate-ok');if(!ok)return;var done=false,file='';
  document.addEventListener('click',function(e){var g=e.target.closest&&e.target.closest('[data-gate]');if(g)file=g.getAttribute('data-gate')},true);
  function go(){if(done)return;done=true;var key='hfs_dl:'+path;var first=true;try{first=!sessionStorage.getItem(key);sessionStorage.setItem(key,'1')}catch(e){}
    if(first)track('resource_accessed',{resource:path.slice(0,60),tool:'checklist-download'});
    J=load();if(J.got.indexOf(path)<0)J.got.unshift(path);J.got=J.got.slice(0,50);store(J);  // received, not 'completed': completing is a task someone ticks off
    setTimeout(function(){location.href='/thank-you/resources/?k=checklist&r='+encodeURIComponent(path)},1600)}
  new MutationObserver(function(){if(ok.hidden)return;var direct=/starting/i.test((document.getElementById('gate-okt')||{}).textContent||'');if(direct)go()}).observe(ok,{attributes:true,attributeFilter:['hidden']});
  ok.addEventListener('click',function(e){if(e.target.closest('#gate-dl'))go()})})();
/* ---------- the thank-you page ---------- */
function thanks(){if(path!=='/thank-you/resources/')return;var q=new URLSearchParams(location.search),k=q.get('k')==='tool'?'tool':'checklist',id=q.get('r')||'';
  inv(function(I){var r=/^\/[a-z0-9\/-]+\/$/.test(id)&&I.by[id];var ok=document.getElementById('ty-ok'),ag=document.getElementById('ty-again');
    if(r&&k==='checklist'){ok.textContent='Your checklist is ready: '+r.title+'.';if(r.k){ag.innerHTML='<a class="ns-btn" href="'+esc(r.k)+'" download data-ns="again">Download My Checklist Again</a>';ag.hidden=false}}
    else if(r&&k==='tool'){ok.textContent='You finished '+r.title+'.';ag.innerHTML='<a class="ns-btn" href="'+esc(r.id)+'#results" data-ns="results">View My Results</a>';ag.hidden=false}
    else ok.textContent='Thank you. Here is where to go next.';
    var key='hfs_ty:'+k+':'+id,first=true;try{first=!sessionStorage.getItem(key);sessionStorage.setItem(key,'1')}catch(e){}
    if(first)track('cta_impression',{placement:'thank-you',resource:id.slice(0,60),tool:k});
    var rec=N&&N.recommend(I,r?{id:r.id,phase:r.p,topics:r.t,type:r.type,aud:(r.a||[])[0]||null,used:used([r.id]),state:locState()}:{phase:1,used:used(),type:'guide'});
    var list=rec?[rec.primary].concat(rec.alts).filter(function(x){return x&&x.id!==id}).slice(0,3):[];
    if(list.length===3)document.getElementById('ty-more').innerHTML=list.map(cardHTML).join('');
    document.querySelector('.ty').addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;track(a.getAttribute('data-ns')==='account'?'cta_clicked':'recommendation_clicked',{placement:'thank-you',cta:(a.getAttribute('data-ns')||'card'),resource:(a.getAttribute('href')||'').slice(0,60)})})})}
function start(){N=window.HFSNext;nsBlock();welcome();thanks();scan()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.HFSJ={returning:function(){return returning&&!off()},recent:recent,seen:function(){return J.seen.map(function(x){return x[0]})},off:function(){try{localStorage.setItem('hfs_wb_off','1')}catch(e){}},clear:function(){clearAll();J=load()},state:function(){return load()},markDone:function(id){J=load();if(J.done.indexOf(id)<0)J.done.unshift(id);store(J)}};
})();
