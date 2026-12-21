(function(){
'use strict';
var H=window.HFS||{};var $=function(s,r){return (r||document).querySelector(s)};var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
if('scrollRestoration' in history)history.scrollRestoration='manual';
if(!location.hash){var top0=function(){window.scrollTo(0,0)};top0();addEventListener('load',top0);addEventListener('pageshow',top0)}
var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---- anti-bot + validation layer ---- */
var T0=Date.now(),TSTOK='';
var hp=document.createElement('input');hp.type='text';hp.name='company_website';hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');hp.style.cssText='position:absolute;left:-9999px;top:auto;width:1px;height:1px;opacity:0';document.body.appendChild(hp);
if(H.turnstile_key){var tsx=document.createElement('script');tsx.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=hfsTs';tsx.async=true;document.head.appendChild(tsx);
  window.hfsTs=function(){$$('[data-ts]').forEach(function(el){if(el.getAttribute('data-wid'))return;var id=turnstile.render(el,{sitekey:H.turnstile_key,callback:function(t){TSTOK=t},'expired-callback':function(){TSTOK=''},'error-callback':function(){tsFail();return true}});el.setAttribute('data-wid',id)})}}
/*hfs-tsfail*/function tsFail(){$('[data-ts]').forEach(function(el){if(el.querySelector('.ts-fail'))return;var p=document.createElement('p');p.className='ts-fail';p.setAttribute('role','alert');p.style.cssText='margin:8px 0;padding:10px 12px;border-radius:8px;background:#fff4e5;color:#7a3e00;font-size:14px;line-height:1.45';p.innerHTML='The security check didn\u2019t load. Please try again, use another browser, or call <a href="tel:8669341703" style="color:inherit;font-weight:700">(866) 934-1703</a>.';el.appendChild(p)})}
if(H.turnstile_key)setTimeout(function(){if(!window.turnstile&&$('[data-ts]').length)tsFail()},10000);
function tsReset(){TSTOK='';if(window.turnstile)$$('[data-ts]').forEach(function(el){try{turnstile.reset(el.getAttribute('data-wid'))}catch(e){}})}
function post(action,data,cb,noTs){
  if(hp.value){cb(true,'blocked');return}
  if(H.turnstile_key&&!TSTOK&&!noTs){cb(false,'verify');return}
  data.elapsed_ms=Date.now()-T0;data.page=data.page||location.pathname;if(H.turnstile_key)data.turnstile_token=TSTOK;
  if(!action){cb(true,'demo');return}
  fetch(action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}).then(function(r){tsReset();return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,st:r.status,j:j||{}}})},function(){return {ok:false,st:0,j:{}}}).then(function(x){if(x.ok){cb(true);return}var m=(x.j&&x.j.error)||'';cb(false,{kind:x.st===0?'net':x.st===429?'rate':/security/i.test(m)?'verify':x.st>=500?'server':'field',msg:m,toString:function(){return this.kind==='verify'?'verify':'err'}})});
}
function failMsg(why){var k=why&&why.kind;if(why==='verify'||k==='verify')return 'Please complete the security check and try again.';if(k==='net')return 'We could not reach our server. Please check your connection and try again.';if(k==='rate')return 'Too many attempts. Please try again in a minute.';if(k==='field'&&why.msg)return why.msg;return 'Something went wrong on our side. Please try again in a minute, or call us.'}
var EMAIL=/^[^@\s'"<>()]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
var FAKEMAIL=/^((test|asdf|qwer|fake)[^@]*|none|no|na|abc)[0-9_.\-]*@|@(example|test|mailinator|tempmail|guerrillamail|10minutemail|yopmail|trashmail)\./i;
function okEmail(v){return EMAIL.test(v)&&!FAKEMAIL.test(v)}
function digits(v){return v.replace(/\D/g,'')}
function okPhone(v){var d=digits(v);if(d.length===11&&d[0]==='1')d=d.slice(1);if(d.length!==10)return false;if(!/^[2-9]\d{2}[2-9]\d{6}$/.test(d))return false;if(/^(\d)\1{9}$/.test(d)||d==='1234567890'||d.slice(3,6)==='555'&&/^0[0-9]{2}$/.test(d.slice(6,9)))return false;return true}
function okAddr(v){v=v.trim();return v.length>=8&&/\d/.test(v)&&/[A-Za-z]{3}/.test(v)&&v.split(/\s+/).length>=3&&!/(.)\1{4,}/.test(v)&&!/https?:|www\./i.test(v)}
function okName(v){v=v.trim();return v.length>=2&&v.length<=60&&/^\p{L}[\p{L}\p{M} .'\-]*$/u.test(v)&&!/^(.)\1+$/i.test(v.replace(/[ .'\-]/g,''))&&!/^(test|testing|asdf|qwer|none|null|na|n a|abc|xxx|name|first|no|yes|hi|hello)$/i.test(v)}
function fmtPhone(el){el.addEventListener('input',function(){var d=digits(el.value);if(d[0]==='1'&&d.length>10)d=d.slice(1);d=d.slice(0,10);var o=d;if(d.length>6)o='('+d.slice(0,3)+') '+d.slice(3,6)+'-'+d.slice(6);else if(d.length>3)o='('+d.slice(0,3)+') '+d.slice(3);el.value=o})}
$$('input[type=tel]').forEach(fmtPhone);
function checkLead(v,er){ /* v: {name,email,phone,address,consent} -> true if ok */
  if(v.name!==undefined&&!okName(v.name)){er.textContent='Please enter your first name.';return false}
  if(!okEmail(v.email)){er.textContent='Please enter a valid email address.';return false}
  if(!okPhone(v.phone)){er.textContent='Please enter a valid 10-digit US phone number.';return false}
  if(!okAddr(v.address)){er.textContent='Please enter the full property address where the fire happened (street number, street, city).';return false}
  if(!v.consent){er.textContent='Please agree to be contacted so we can send your request.';return false}
  if(H.turnstile_key&&!TSTOK){er.textContent='Please complete the security check.';return false}
  er.textContent='';return true}

/* ---- shared tenant / owner question block ---- */
var RBS='width:100%;box-sizing:border-box;font:inherit;padding:11px 12px;border:1.5px solid #cdd6e4;border-radius:8px;background:#fff;color:#0f1d3d';
function rbSel(id,label,opts){return '<div class="f rbq" style="margin-bottom:12px"><label for="'+id+'" style="display:block;font-weight:600;font-size:14px;color:#0f1d3d;margin-bottom:6px">'+label+'</label><select id="'+id+'" style="'+RBS+'"><option value="">Select…</option>'+opts.map(function(o){return'<option>'+o+'</option>'}).join('')+'</select></div>'}
var RB={
 tenant:function(p){return '<div id="'+p+'-tq" hidden>'+rbSel(p+'-nr','Do you need a new place to live?',['Yes','No'])+rbSel(p+'-ri','Did you have renters insurance?',['Yes','No','Not sure'])+'<div id="'+p+'-ri2" hidden>'+rbSel(p+'-cf','Did you file a claim?',['Yes','No'])+rbSel(p+'-wh','Would you like help understanding and best maximizing your claim?',['Yes','No'])+'</div></div>'},
 html:function(p){return rbSel(p+'-role','Are you a renter or a homeowner / property owner?',['Homeowner / Property Owner','Renter'])+RB.tenant(p)},
 wire:function(p,root){var g=function(s){return root.querySelector('#'+p+s)},r=g('-role'),ri=g('-ri');
  if(r)r.addEventListener('change',function(){g('-tq').hidden=r.value!=='Renter'});
  if(ri)ri.addEventListener('change',function(){g('-ri2').hidden=ri.value!=='Yes'})},
 OS:[['consult','Free 30-minute consultation','/assessment/'],['plan','Personalized Recovery Plan','/services/personalized-recovery-plan/'],['academy','Fire Recovery Academy','/services/fire-recovery-community/'],['network','Trusted Recovery Network','/services/recovery-team-buildout/']],
 svcHtml:function(p){return '<fieldset class="os" id="'+p+'-os"><legend>Also interested in? <span>(optional)</span></legend>'+RB.OS.map(function(x,i){return '<div class="os-r"><label for="'+p+'-os'+i+'"><input type="checkbox" id="'+p+'-os'+i+'" value="'+x[0]+'"><span>'+x[1]+'</span></label>'+(location.pathname===x[2]?'':'<a class="os-m" href="'+x[2]+'" target="_blank" rel="noopener">Learn more<span class="sr-only"> about '+x[1]+' (opens in a new window)</span></a>')+'</div>'}).join('')+'<p class="os-n">Checking a box asks us to follow up about that service. It does not commit you to anything.</p></fieldset>'},
 ST:[['Stage 1: Immediately after the fire','1 \u00b7 Immediately after the fire'],['Stage 2: Insurance claim','2 \u00b7 Insurance claim'],['Stage 3: Restoration contractor','3 \u00b7 Restoration contractor'],['Stage 4: Property value after the fire','4 \u00b7 Property value after the fire'],['Stage 5: Decide to sell or restore','5 \u00b7 Decide to sell or restore'],['Stage 6: Sell for cash as-is','6 \u00b7 I just want to sell for cash as-is']],
 stHtml:function(p){/*hfs-needs-v1*/return '<div class="nq-host" id="'+p+'-st">'+(window.HFSNeeds?HFSNeeds.html(p):'')+'</div>'},
 stGet:function(p,root){var f=root&&root.querySelector&&root.querySelector('#'+p+'-st');return f?Array.prototype.slice.call(f.querySelectorAll('input:checked')).map(function(i){return i.value}).join('; '):''},
 svc:function(p,root){if(!root||root===document||root.querySelector('#'+p+'-os')||root.querySelector('.gh-svcs'))return;var ins=root.querySelector('[data-ts]')||root.querySelector('.consent')||root.querySelector('button[type=submit],.pill');if(ins)ins.insertAdjacentHTML('beforebegin',(root.querySelector('#'+p+'-st')?'':RB.stHtml(p))+(root.id==='gate'?'':RB.svcHtml(p)))},
 svcGet:function(p,root){var f=root&&root.querySelector&&root.querySelector('#'+p+'-os');return f?Array.prototype.slice.call(f.querySelectorAll('input:checked')).map(function(i){return i.value}).join(','):''},
 mount:function(p,root,anchor){if(!anchor||root.querySelector('#'+p+'-role'))return;anchor.insertAdjacentHTML('beforebegin',RB.html(p));RB.wire(p,root);RB.svc(p,root)},
 setTenant:function(p,root,on){var t=root.querySelector('#'+p+'-tq');if(t)t.hidden=!on},
  get:function(p,root,er,forced,partial){var g=function(s){var e=root.querySelector('#'+p+s);return e?e.value:''},role=forced||g('-role');
  if(!role){er.textContent='Please tell us if you are a tenant or a homeowner / property owner.';return null}
  var o={role:role==='Renter'||role==='Tenant'?'Tenant':'Homeowner / Property Owner'};
  if(o.role==='Tenant'){
   if(!g('-nr')){er.textContent='Please tell us if you need a new place to live.';return null}
   if(!g('-ri')){er.textContent='Please tell us if you had renters insurance.';return null}
   o.need_rental=g('-nr');o.renters_insurance=g('-ri');
   if(o.renters_insurance==='Yes'){
    if(!g('-cf')){er.textContent='Please tell us if you filed a claim.';return null}
    if(!g('-wh')){er.textContent='Please tell us if you would like help with your claim.';return null}
    o.claim_filed=g('-cf');o.wants_claim_help=g('-wh')}}
  if(!partial&&root.querySelector&&root.querySelector('#'+p+'-st')){var stg=RB.stGet(p,root);if(!stg){er.textContent="Please choose at least one option, or choose \"I don't need additional help right now.\"";return null}o.stages=stg;o.needs=stg.split('; ')}
  var os=RB.svcGet(p,root);if(os)o.other_services=os;
  return o},
 fill:function(data,o){for(var k in o)data[k]=o[k];data.answers=data.answers||{};for(var k2 in o)data.answers[k2]=o[k2];if(o.other_services)data.services=o.other_services.split(',');return data}
};
/* inline field errors: show each message next to the field it is about, focus it, keep the summary for screen readers */
(function(){var MAP=[[/email/i,'input[type=email]'],[/phone/i,'input[type=tel]'],[/address/i,'input[autocomplete=street-address],#ad,#gz,#aad,#gh-a,#sm-a'],[/zip/i,'input[name=zip],input[autocomplete=postal-code]'],[/first name|your name|enter your name|last name/i,'input[autocomplete=given-name],input[autocomplete=name],input[name=first]'],[/agree|consent|permission/i,'input[type=checkbox][id*=c]']];
 function clearIn(root){root.querySelectorAll('.fe').forEach(function(n){n.remove()});root.querySelectorAll('.fe-sum').forEach(function(n){n.classList.remove('fe-sum')});root.querySelectorAll('[aria-invalid=true]').forEach(function(n){n.removeAttribute('aria-invalid')})}
 function show(er){var txt=(er.textContent||'').trim();var root=er.closest('form,.gate-box,.sv-box,.xp-box,.gh-wrap,.ta-r,.team-ask')||er.parentNode;
  clearIn(root);if(!txt)return;var f=null;for(var i=0;i<MAP.length&&!f;i++){if(MAP[i][0].test(txt)){var c=root.querySelectorAll(MAP[i][1]);for(var k=0;k<c.length;k++){if(c[k].offsetParent!==null&&!c[k].disabled){f=c[k];break}}}}
  if(!f)return;var m=document.createElement('p');m.className='fe';m.setAttribute('role','alert');m.textContent=txt;m.id='fe-'+Math.random().toString(36).slice(2,7);var host=f.closest('.f,.gh-fld,.sv-f,label')||f;host.insertAdjacentElement('afterend',m);er.classList.add('fe-sum');
  f.setAttribute('aria-invalid','true');f.setAttribute('aria-describedby',m.id);try{f.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});f.focus({preventScroll:true})}catch(e){}
  f.addEventListener('input',function h(){m.remove();f.removeAttribute('aria-invalid');f.removeEventListener('input',h)})}
 var mo=new MutationObserver(function(ms){var seen=[];ms.forEach(function(r){var el=r.target.nodeType===1?r.target:r.target.parentNode;if(el&&el.closest){var e=el.closest('.err,.bi-er,.sv-er,#er,#aer,#ger,#gh-er,#sm-e,#bi-er,#sv-er');if(e&&seen.indexOf(e)<0)seen.push(e)}});seen.forEach(show)});
 mo.observe(document.body,{childList:true,characterData:true,subtree:true})})();
window.HFSV={checkLead:checkLead,post:post,okEmail:okEmail,okName:okName,okPhone:okPhone,RB:RB};
/* typewriter placeholder */
function typer(inp,topics,prefix){
  if(!inp||!topics||!topics.length)return;
  if(reduce){inp.placeholder=prefix+topics[0];return}
  var i=0,c=0,d=1,w=0,live=true;
  inp.addEventListener('focus',function(){live=false;inp.placeholder=prefix});
  inp.addEventListener('blur',function(){if(!inp.value)live=true});
  setInterval(function(){
    if(!live||inp.value)return;
    var t=topics[i];
    if(w>0){w--;return}
    if(d===1){c++;if(c>=t.length){d=-1;w=26}}else{c-=2;if(c<=0){c=0;d=1;i=(i+1)%topics.length;w=4}}
    inp.placeholder=prefix+t.slice(0,c)+'|';
  },55);
}
/* lead card */

/* keep the sticky form card clear of the sticky header / stage bar */
(function(){var c=document.querySelector('aside .card');if(!c)return;var raf=0;function m(){raf=0;var b=0;['header','.cg-jw'].forEach(function(q){var e=document.querySelector(q);if(!e)return;var r=e.getBoundingClientRect();if(r.top<=2&&r.bottom>b)b=r.bottom});document.documentElement.style.setProperty('--stick',Math.round(b)+'px')}
function on(){if(!raf)raf=requestAnimationFrame(m)}window.addEventListener('scroll',on,{passive:true});window.addEventListener('resize',on);m()})();
/* ---- quiz-style guide form: one question at a time, slides to the next ---- */
function quizify(form,p){
  if(!form||form.getAttribute('data-qz'))return;var X=form.getAttribute('data-ids')||'';
  var kids=Array.prototype.slice.call(form.children),g=function(i){var e=form.querySelector(i);return e?e.closest('.f')||e:null};
  var sitF=g('#'+X+'sit'),emF=g('#'+X+'em'),phF=g('#'+X+'ph'),adF=g('#'+X+'ad'),svF=g('#'+X+'svc'),os=form.querySelector('#'+p+'-os'),stF=form.querySelector('#'+p+'-st'),ts=form.querySelector('[data-ts]'),sub=form.querySelector('button[type=submit]'),con=form.querySelector('.consent'),er=form.querySelector('#'+X+'er');
  if(!sitF||!emF||!phF||!adF||!sub||!con||!er)return;
  var roleNodes=kids.slice(0,kids.indexOf(sitF));
  var defs=[{k:'role',n:roleNodes},{k:'sit',n:[sitF]},{k:'em',n:[g('#'+X+'ln'),emF].filter(Boolean)},{k:'ph',n:[phF]},{k:'ad',n:[adF]},{k:'stage',n:[stF].filter(Boolean)},{k:'opt',n:[svF,os].filter(Boolean),opt:true},{k:'fin',n:[ts,sub,con].filter(Boolean),fin:true}],steps=[];
  form.setAttribute('data-qz','1');form.classList.add('qz');
  defs=defs.filter(function(d){return d.n.length});defs.forEach(function(d,i){var w=el('div','qz-s');w.hidden=true;d.n[0].parentNode.insertBefore(w,d.n[0]);d.n.forEach(function(n){w.appendChild(n)});d.w=w;steps.push(d)});
  var head=el('div','qz-h','<span class="qz-c" aria-live="polite"></span><span class="qz-bar" aria-hidden="true"><i></i></span>');form.insertBefore(head,form.firstChild);
  var nav=el('div','qz-n','<button type="button" class="qz-b">&larr; Back</button><button type="button" class="pill qz-x">Next</button>');form.insertBefore(nav,er);
  var back=nav.querySelector('.qz-b'),nx=nav.querySelector('.qz-x'),cur=0;
  function chips(sel,auto){if(!sel||sel.getAttribute('data-ch'))return;sel.setAttribute('data-ch','1');var box=el('div','qz-ch');
    Array.prototype.slice.call(sel.options).forEach(function(o){if(!o.value&&!o.text)return;if(/^select/i.test(o.text))return;var b=el('button','qz-o',esc2(o.text));b.type='button';b.onclick=function(){sel.value=o.value||o.text;sel.dispatchEvent(new Event('change',{bubbles:true}));Array.prototype.forEach.call(box.children,function(c){c.classList.remove('on')});b.classList.add('on');er.textContent='';if(auto(sel))setTimeout(function(){go(1)},reduce?0:220)};box.appendChild(b)});
    sel.style.display='none';sel.parentNode.insertBefore(box,sel.nextSibling)}
  chips(form.querySelector('#'+p+'-role'),function(sel){return sel.value!=='Renter'});
  chips(form.querySelector('#'+X+'sit'),function(){return true});
  function ok(k){er.textContent='';
    if(k==='role')return !!RB.get(p,form,er,undefined,true);
    if(k==='stage'){if(!RB.stGet(p,form)){er.textContent="Please choose at least one option, or choose \"I don't need additional help right now.\"";return false}}
    var fv=function(s){var e=form.querySelector('#'+X+s);return e?e.value:''};if(k==='em'){if(form.querySelector('#'+X+'ln')&&!okName(fv('ln'))){er.textContent='Please enter your first name.';return false}if(!okEmail(fv('em').trim())){er.textContent='Please enter a valid email address.';return false}}
    if(k==='ph'){if(!okPhone(fv('ph'))){er.textContent='Please enter a valid 10-digit phone number.';return false}}
    if(k==='ad'){if(!okAddr(fv('ad'))){er.textContent='Please enter the full property address (number, street, city).';return false}}
    return true}
  function render(dir){var d=steps[cur];steps.forEach(function(x){x.w.hidden=x!==d;x.w.classList.remove('qz-r','qz-l')});
    if(!reduce&&dir)d.w.classList.add(dir>0?'qz-r':'qz-l');
    head.querySelector('.qz-c').textContent='Question '+(cur+1)+' of '+steps.length+(d.opt?' (optional)':'');head.querySelector('.qz-bar i').style.width=Math.round((cur+1)/steps.length*100)+'%';
    back.style.visibility=cur?'visible':'hidden';nx.hidden=!!d.fin;nx.textContent=d.opt?'Skip or continue':'Next';
    if(d.fin){if(window.turnstile&&ts){var w=ts.getAttribute('data-wid');if(w){try{turnstile.remove(w)}catch(e){}ts.removeAttribute('data-wid');ts.innerHTML=''}if(window.hfsTs)hfsTs()}}
    var f=d.w.querySelector('input:not([type=checkbox]):not([type=hidden]),textarea');if(f&&!d.opt&&dir&&!/^(ios|iphone)/i.test(navigator.platform||''))try{f.focus({preventScroll:true})}catch(e){}}
  function go(dir){if(dir>0&&!ok(steps[cur].k))return;var n=cur+dir;if(n<0||n>=steps.length)return;cur=n;render(dir)}
  nx.onclick=function(){go(1)};back.onclick=function(){go(-1)};
  form.addEventListener('submit',function(e){if(!steps[cur].fin){e.preventDefault();e.stopImmediatePropagation();go(1)}});
  render(0)}
var lead=$('#lead');
if(lead){RB.mount('rl',lead,$('#sit').closest('.f'));quizify(lead,'rl');lead.addEventListener('submit',function(e){e.preventDefault();
  var em=$('#em').value.trim(),er=$('#er'),v={name:$('#ln').value,email:em,phone:$('#ph').value,address:$('#ad').value,consent:$('#cs').checked};
  er.textContent='';var rb=RB.get('rl',lead,er);if(!rb)return;
  if(!checkLead(v,er))return;
  post(lead.getAttribute('data-action')||H.form_action,RB.fill({type:'guide',name:v.name.trim(),email:em,phone:v.phone,property_address:v.address,situation:$('#sit').value,answers:{service_ideas:$('#svc').value.trim().slice(0,600)},source:lead.getAttribute('data-source'),consent:true},rb),function(ok,why){
    if(ok){lead.hidden=true;$('#done').hidden=false}else er.textContent=failMsg(why);
  });
})}
/* ---- AI assistant: 2 free questions, then a one-time details form; then 5 a day (limits enforced in the worker) ---- */
function aiNote(out,txt){var n=document.createElement('p');n.className='ai-fine';n.textContent=txt;out.appendChild(n)}
/* question limits: 2 free, then (email on file) a daily allowance; the server decides, these only word the message */
function lockMsg(j){if(j&&j.has_lead)return 'You have asked today\u2019s '+((j&&j.per_day)||5)+' questions. You can ask more tomorrow. For ongoing help, the Fire Recovery Academy includes its own recovery assistant.';return 'You have used your 2 free questions. Leave your details once to keep asking, free, and to open every checklist without another form.'}
function lockBtn(j){return j&&j.has_lead?'Explore The Fire Recovery Academy \u2192':'Keep Asking, Free \u2192'}
function aiMore(out,j){
  out.innerHTML='';var p=document.createElement('p');p.style.margin='0 0 10px';
  p.textContent=lockMsg(j);out.appendChild(p);
  var b=document.createElement('button');b.type='button';b.className='pill';b.textContent=lockBtn(j);
  b.addEventListener('click',function(){if(j&&j.has_lead){window.open(j.skool||H.skool_url,'_blank','noopener');return}aiGate(j)});out.appendChild(b)}
/* ---- Chat panel (NerdAI-style) ---- */
var CH=null,CHP='/',CHN=0;
var CONSULT=(H.consult_url||'/assessment/')+'?offer=consultation',TEAM='/recovery-team/';
var LEGAL='You acknowledge you are interacting with an AI chatbot, not a human. You do not need to share personal information to use it, and you should not enter sensitive details such as Social Security numbers, account or card numbers, or passwords. If you share personal information, it is handled under our <a href="/privacy-policy/">Privacy Policy</a>. This assistant offers general information about recovering from a house fire for educational purposes only. Its answers can be inaccurate or incomplete and are not legal, insurance or financial advice, or a determination of coverage or eligibility. See our <a href="/disclaimer/">Disclaimer</a>.';
var METHOD='Answers are generated by AI using House Fire Solutions guides and general fire-recovery knowledge, then paired with related articles from this site. We do not predict claim outcomes, payouts or timelines. Always confirm important decisions with your insurer or a licensed professional. Suggested articles and the services shown are from House Fire Solutions.';
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
function chatBuild(){
  CH=el('div','chat');CH.hidden=true;
  CH.innerHTML='<div class="chat-box" role="dialog" aria-modal="true" aria-label="Steve, your AI fire recovery guide"><aside class="chat-side"><span class="chat-logo" aria-hidden="true">'+SPARK+'</span><button type="button" class="chat-ic" id="chat-new" aria-label="New chat" title="New chat"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg></button></aside><section class="chat-main"><header class="chat-h chat-hs"><div class="chat-who">'+HFSSteve(44)+'<b>Steve<small>Your AI fire recovery guide</small></b></div><span><button type="button" class="chat-ic" id="chat-fs" aria-label="Expand" title="Expand"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button type="button" class="chat-ic" id="chat-x" aria-label="Close"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></span></header><div class="chat-body" id="chat-body" aria-live="polite"></div><div class="chat-foot"><form class="chat-form" id="chat-form"><input type="text" id="chat-q" maxlength="500" autocomplete="off" placeholder="Ask anything about recovering from a house fire…" aria-label="Ask a question"><button type="submit" class="chat-send" aria-label="Send"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form><button type="button" class="chat-human" id="chat-human">Prefer a person? Request a call back</button><button type="button" class="chat-legal-t" id="chat-lt" aria-expanded="false">Legal &amp; Privacy Disclaimer <span aria-hidden="true">▾</span></button><p class="chat-legal" id="chat-legal" hidden>'+LEGAL+'</p></div></section></div>';
  document.body.appendChild(CH);
  var close=function(){CH.hidden=true;document.body.classList.remove('chat-open');document.dispatchEvent(new CustomEvent('hfs:chat-close'))};
  CH.querySelector('#chat-x').onclick=close;CH.addEventListener('click',function(e){if(e.target===CH)close()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!CH.hidden)close()});
  CH.querySelector('#chat-human').onclick=function(){close();if(window.HFSCB)HFSCB.open({source:'steve',page:location.pathname});else location.href='tel:8669341703'};CH.querySelector('#chat-fs').onclick=function(){CH.classList.toggle('full')};
  CH.querySelector('#chat-new').onclick=function(){try{sessionStorage.removeItem('hfs_sch')}catch(e){}chatReset()};
  CH.querySelector('#chat-lt').onclick=function(){var l=CH.querySelector('#chat-legal');l.hidden=!l.hidden;this.setAttribute('aria-expanded',!l.hidden)};
  CH.querySelector('#chat-form').addEventListener('submit',function(e){e.preventDefault();var i=CH.querySelector('#chat-q'),q=i.value.trim();if(!q)return;i.value='';chatAsk(q)});
}
/*hfs-steve*/window.HFSSteveOn=true;window.HFSSteve=function(n){return '<picture><source type="image/webp" srcset="/assets/steve-avatar.webp?v=94d893ff"><img src="/assets/steve-avatar.png?v=01eb5289" width="'+n+'" height="'+n+'" alt="" decoding="async"></picture>'};/*hfs-steve-end*/
var SPARK='<svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z"/></svg>';
/*hfs-concierge*/function hfsHist(q,j){try{var h=JSON.parse(sessionStorage.getItem('hfs_sch')||'[]');h.push({q:q,j:{id:j.id,answer:j.answer,edu:j.edu,action:j.action,articles:j.articles,followups:j.followups,partner:j.partner,emergency:j.emergency}});sessionStorage.setItem('hfs_sch',JSON.stringify(h.slice(-6)))}catch(e){}}
function hfsRestore(){var h=[];try{h=JSON.parse(sessionStorage.getItem('hfs_sch')||'[]')}catch(e){}if(!h.length)return false;var b=CH.querySelector('#chat-body');h.forEach(function(x){b.appendChild(el('div','msg-u','')).textContent=x.q;var a=el('div','msg-a');a.innerHTML='<span class="steve-m"><span class="sr-only">Steve: </span>'+HFSSteve(36)+'</span><div class="msg-c"></div>';b.appendChild(a);chatRender(a.querySelector('.msg-c'),x.j,x.q)});setTimeout(function(){var l=CH.querySelectorAll('.msg-c');chatTop(l[l.length-1])},30);return true}
function chatReset(){var b=CH.querySelector('#chat-body');b.innerHTML='';
  var w=el('div','chat-welcome','<span class="steve-w">'+HFSSteve(64)+'</span><h3>Hey, I’m Steve! <span aria-hidden="true">👋</span></h3><p>Your AI fire recovery guide. Tell me what you’re going through, and I’ll help you figure out your next step.</p><p class="chat-lim">I’m an AI, not a member of our team. You get 2 free questions, then up to 5 a day once your details are on file. In an emergency, call 911.</p>');
  var chips=el('div','chat-chips');((window.HFSSteveCtx&&HFSSteveCtx().chips)||['What should I do in the first 48 hours?','How do I start my insurance claim?','What can I salvage after a house fire?','Should I repair or sell my fire-damaged house?']).forEach(function(t){var c=el('button','chip',t);c.type='button';c.onclick=function(){chatAsk(t)};chips.appendChild(c)});w.appendChild(chips);b.appendChild(w)}
function chatOpen(q,page){if(!CH)chatBuild();CHP=page||location.pathname;CH.hidden=false;document.body.classList.add('chat-open');var b=CH.querySelector('#chat-body');if(!b.children.length&&!hfsRestore())chatReset();setTimeout(function(){CH.querySelector('#chat-q').focus()},50);if(q)chatAsk(q)}
function teamForm(c,q){if(window.HFSStartHere){HFSStartHere.fallback(c,q);chatTop(c);return}
  c.innerHTML='';var w=el('div','team-ask','<h4>I&rsquo;m sorry, I can&rsquo;t answer that.</h4><p>If you would like, leave your details and a House Fire Solutions advisor can follow up.</p><form novalidate><div class="ta-r"><div class="f"><label>First name</label><input type="text" class="ta-n" autocomplete="given-name"></div><div class="f"><label>Email</label><input type="email" class="ta-e" autocomplete="email"></div></div><div class="f"><label>Phone</label><input type="tel" class="ta-p" inputmode="tel" autocomplete="tel" placeholder="(###) ###-####"></div><div class="f"><label>Full property address</label><input type="text" class="ta-a" autocomplete="street-address" placeholder="Street, city, state, ZIP"></div><div class="f"><label>Your question</label><textarea class="ta-q" rows="2" maxlength="600"></textarea></div><label class="consent ta-c"><input type="checkbox" class="ta-k"><span>I agree that House Fire Solutions may contact me by phone, text and email about my question and related fire recovery information. Message and data rates may apply. I can opt out at any time.</span></label><p class="err ta-er" role="alert"></p><button type="submit" class="pill ta-b">Send My Question</button></form><div class="ta-ok" role="status" hidden><b>Thank you.</b> Our team received your question and will reach out soon.</div>');
  c.appendChild(w);var f=w.querySelector('form'),g=function(x){return w.querySelector(x)};g('.ta-q').value=q||'';fmtPhone(g('.ta-p'));
  f.addEventListener('submit',function(e){e.preventDefault();var er=g('.ta-er'),n=g('.ta-n').value.trim(),em=g('.ta-e').value.trim(),ph=g('.ta-p').value.trim(),qq=g('.ta-q').value.trim();er.textContent='';
    if(!okName(n)){er.textContent='Please enter your first name.';return}
    if(!okEmail(em)){er.textContent='Please enter a valid email address.';return}
    if(!okPhone(ph)){er.textContent='Please enter a valid 10-digit US phone number.';return}
    var ad2=g('.ta-a').value.trim();if(!okAddr(ad2)){er.textContent='Please enter the full property address where the fire happened (street number, street, city).';return}
    if(!qq){er.textContent='Please type your question.';return}
    if(!g('.ta-k').checked){er.textContent='Please agree to be contacted so our team can answer you.';return}
    var b=g('.ta-b');b.disabled=true;
    post(H.form_action,{type:'ask-team',name:n,email:em,phone:ph,property_address:ad2,asset:'ai-question',placement:c.closest('.chat')?'steve':'ai-assistant',page:location.pathname,answers:{question:qq.slice(0,600),source:'ai-unavailable'},consent:true},function(ok){b.disabled=false;
      if(!ok){er.textContent='We could not send that just now. Please try again in a moment.';return}
      f.hidden=true;g('.ta-ok').hidden=false},true)});
  try{c.scrollIntoView({block:'nearest'})}catch(e){}}
/*hfs-anstop*/var CTOP=null;function chatHold(b){if(b.hfsHold||!window.MutationObserver)return;b.hfsHold=1;/* boxes that load later must not push the answer away; the reader's own scroll or tap ends it */['wheel','touchmove','pointerdown','keydown'].forEach(function(n){b.addEventListener(n,function(){CTOP=null},{passive:true})});new MutationObserver(function(){if(CTOP)chatTop(CTOP)}).observe(b,{childList:true,subtree:true})}
function chatTop(c){if(!CH||!c||!CH.contains(c))return;CTOP=c;var b=CH.querySelector('#chat-body');chatHold(b);var m=c.closest('.msg-a')||c,u=m.previousElementSibling,t=u&&u.classList.contains('msg-u')&&u.offsetHeight<b.clientHeight*0.35?u:m;b.scrollTop+=t.getBoundingClientRect().top-b.getBoundingClientRect().top-14}
function chatScroll(){if(!CH)return;var b=CH.querySelector('#chat-body');b.scrollTop=b.scrollHeight}
function chatAsk(q){document.dispatchEvent(new CustomEvent('hfs:chat-ask'));
  var b=CH.querySelector('#chat-body'),w=b.querySelector('.chat-welcome');if(w)w.remove();
  b.appendChild(el('div','msg-u','')).textContent=q;
  var a=el('div','msg-a');a.innerHTML='<span class="steve-m"><span class="sr-only">Steve: </span>'+HFSSteve(36)+'</span><div class="msg-c"><div class="loading" role="status" aria-label="Thinking"><span class="spin"></span><span class="lt">Thinking</span><span class="dots"><i></i><i></i><i></i></span></div></div>';CTOP=null;b.appendChild(a);chatScroll();if(matchMedia('(pointer:coarse)').matches&&document.activeElement&&CH.contains(document.activeElement))document.activeElement.blur();
  var c=a.querySelector('.msg-c'),form=CH.querySelector('#chat-form');form.classList.add('busy');
  var fin=function(){form.classList.remove('busy')};
  fetch(H.ai_endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:q,page:CHP,hp:hp.value,elapsed_ms:Date.now()-T0,dismissed:hfsDis()})})
   .then(function(r){return r.json().then(function(j){return {s:r.status,j:j}},function(){return {s:r.status,j:null}})})
   .then(function(x){fin();var j=x.j;
     if(!j||x.s===404||x.s===405){teamForm(c,q);return;chatRender(c,{answer:'This is a preview of the assistant. Once the AI backend is connected, a short answer to your question will appear here, with related guides from our site.',articles:[{t:'What To Do After A House Fire',p:'/resources/what-to-do-after-a-house-fire'},{t:'Home Inventory Guide For Fire Insurance Claims',p:'/home-inventory-worksheet-fire-insurance-claims'}],followups:['How do I file my claim?','What should I throw away?'],preview:true},q);return}
     if(j.locked){chatLocked(c,j);return}
     if(!j.answer){teamForm(c,q);return}
     hfsHist(q,j);chatRender(c,j,q)}).catch(function(){fin();teamForm(c,q)})}
function pageTopic(){var h=document.querySelector('main h1,h1');var t=h?h.textContent.trim():'';t=t.replace(/\s*[:|\u2013\u2014-].*$/,'').replace(/\b(Free\s+)?(Checklist|Guide|Worksheet|Template|Tracker)\b/ig,'').replace(/\b(After|After a|After a House|After a Fire)\s*(House\s*)?Fire\b\.?/ig,'').replace(/\s+/g,' ').trim();if(t.length>34)t=t.slice(0,32).replace(/\s+\S*$/,'').trim();return t}
function helpBtns(){var tp=pageTopic();return '<div class="ans-btns"><a class="pill" href="/get-help/">'+(tp?'Help Me With '+esc2(tp):'Help Me With My Fire Recovery')+'</a><a class="pill alt" href="/services/">Learn About All Our Services</a></div>'}
/*hfs-21*/function hfsDis(){try{return JSON.parse(sessionStorage.getItem('hfs_dis')||'[]')}catch(e){return []}}
function e21(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function twoOne(c,j){var ed=(j.edu||[]).filter(function(a){return a&&/^\/[a-z0-9\/-]*$/.test(a.u)}).slice(0,2);
 if(ed.length){c.appendChild(el('h4','ans-h','Helpful next reads'));var l=el('ol','ans-edu');ed.forEach(function(a){var li=el('li'),an=el('a');an.href=a.u;an.setAttribute('data-nav','ai-edu');an.innerHTML='<span class="ans-k">'+e21(a.k||'Guide')+'</span>'+e21(a.t);li.appendChild(an);if(a.why){var sm=el('small');sm.textContent=a.why;li.appendChild(sm)}l.appendChild(li)});c.appendChild(l)}
 var ac=j.action;if(!ac||!ac.label)return;var cb=ac.href==='#callback';if(!cb&&!/^\/get-help\/\?/.test(ac.href))return;
 var w=el('div','ans-act'),a=el(cb?'button':'a','pill');if(cb){a.type='button';a.onclick=function(){if(window.HFSCB)HFSCB.open({source:c.closest('.chat')?'steve':'ai',page:location.pathname});else location.href='tel:8669341703'}}else a.href=(c.closest('.chat')?ac.href.replace('entry=ai','entry=steve'):ac.href)+'&from='+encodeURIComponent(location.pathname);
 a.textContent=ac.label;a.setAttribute('data-nav','ai-action-'+ac.id);var no=el('button','ans-no','Not now');no.type='button';no.onclick=function(){var d=hfsDis();if(d.indexOf(ac.id)<0)d.push(ac.id);try{sessionStorage.setItem('hfs_dis',JSON.stringify(d))}catch(e){}w.remove()};
 w.appendChild(a);w.appendChild(no);c.appendChild(w);try{window.HFSS&&HFSS.track('ai_action_shown',{action:ac.id})}catch(e){}}
function chatRender(c,j,q){
  c.innerHTML='';
  var lines=String(j.answer).split(/\n+/),ul=null;
  lines.forEach(function(l){l=l.trim();if(!l)return;if(/^[-•*]\s+/.test(l)){if(!ul){ul=el('ul','ans-l');c.appendChild(ul)}ul.appendChild(el('li')).textContent=l.replace(/^[-•*]\s+/,'')}else{ul=null;c.appendChild(el('p','ans-p')).textContent=l}});
  if(j.edu&&!j.partner&&!j.emergency){twoOne(c,j)}else if(j.articles&&j.articles.length){c.appendChild(el('h4','ans-h','Related Guides'));var l=el('ul','ans-arts');j.articles.forEach(function(a){var li=el('li'),an=el('a');an.href=a.p+'/';an.textContent=a.t;li.appendChild(an);l.appendChild(li)});c.appendChild(l)}
  var help=j.partner?el('div','ans-help','<h4>Ready To Apply?</h4><div class="ans-btns"><a class="pill" href="/become-a-trusted-partner/">Learn About Becoming an HFS Trusted Partner</a></div>'):el('div','ans-help','<h4>Want Help With Your Situation?</h4>'+helpBtns());if(!j.edu||j.partner||j.emergency)c.appendChild(help);
  var meta=el('div','ans-meta');
  var up=el('button','ans-th','<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 012 2v4h5.5a2 2 0 012 2.3l-1.2 7a2 2 0 01-2 1.7H7"/></svg>');up.type='button';up.setAttribute('aria-label','Helpful');
  var dn=el('button','ans-th dn','<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 13V4h3v9zM17 13l-4 8a2 2 0 01-2-2v-4H5.5a2 2 0 01-2-2.3l1.2-7A2 2 0 016.7 5H17"/></svg>');dn.type='button';dn.setAttribute('aria-label','Not helpful');
  [[up,'up'],[dn,'down']].forEach(function(p){p[0].onclick=function(){up.disabled=dn.disabled=true;p[0].classList.add('on');if(j.id&&!j.preview)fetch((H.ai_endpoint||'').replace(/ask$/,'feedback'),{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:j.id,rating:p[1]})}).catch(function(){})}});
  var dt=el('button','ans-dt','<span aria-hidden="true">▾</span> Disclosures &amp; Methodology');dt.type='button';var dbox=el('div','ans-disc','<p><strong>Methodology:</strong> '+METHOD+'</p><p><strong>Disclosures:</strong> General information only, not legal, insurance or financial advice. Coverage, claim outcomes and timelines depend on your policy, your insurer and your situation. See our <a href="/privacy-policy/">Privacy Policy</a>.</p>');dbox.hidden=true;dt.onclick=function(){dbox.hidden=!dbox.hidden};
  meta.appendChild(up);meta.appendChild(dn);meta.appendChild(dt);c.appendChild(meta);c.appendChild(dbox);
  if(j.remaining===1)c.appendChild(el('p','ans-fine',j.known?'1 question left today.':'1 free question left.'));
  if(j.remaining===0&&j.known){c.appendChild(el('p','ans-fine','That was your last question for today. You can ask more tomorrow.'))}
  else if(j.remaining===0){c.appendChild(el('p','ans-fine','That was your last free question.'));var mb=el('button','pill','Keep Asking, Free →');mb.type='button';mb.onclick=function(){aiGate({skool:H.skool_url})};c.appendChild(mb)}
  if(j.remaining!==0&&j.followups&&j.followups.length){c.appendChild(el('h4','ans-h','Suggested Questions'));var ch=el('div','chat-chips');j.followups.forEach(function(t){var b=el('button','chip',t);b.type='button';b.onclick=function(){if(c.closest('.chat'))chatAsk(t);else inlineAsk(t,c)};ch.appendChild(b)});c.appendChild(ch)}
  chatTop(c)}
function chatLocked(c,j){
  c.innerHTML='';c.appendChild(el('p','ans-p',lockMsg(j)));
  var b=el('button','pill',lockBtn(j));b.type='button';b.onclick=function(){if(j.has_lead){window.open(j.skool||H.skool_url,'_blank','noopener');return}aiGate(j)};c.appendChild(b);
  var h=el('div','ans-help','<h4>Or Get Personal Help Now</h4><div class="ans-btns"><a class="pill" href="'+CONSULT+'">Request A Free 30-Minute Consultation</a><a class="pill alt" href="'+TEAM+'">Find My Recovery Team</a></div>');c.appendChild(h);chatTop(c)}
function HFSAsk(q,page,out){out.hidden=true;chatOpen(q,page)}window.HFSChatOpen=chatOpen;
function inlineAsk(q,out,fallback){out.hidden=false;out.className='ai-ans';out.innerHTML='<div class="loading" role="status"><span class="spin"></span><span class="lt">Reading this page</span></div>';
  fetch(H.ai_endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:q,page:location.pathname,hp:hp.value,elapsed_ms:Date.now()-T0,dismissed:hfsDis()})})
   .then(function(r){return r.json().then(function(j){return {s:r.status,j:j}},function(){return {s:r.status,j:null}})})
   .then(function(x){var j=x.j;if(!j||x.s===404||x.s===405||(!j.answer&&!j.locked)){teamForm(out,q);return}
     if(j.locked){chatLocked(out,j);return}
     chatRender(out,j,q)}).catch(function(){teamForm(out,q)})}
var AIG=null;
function aiGate(j){/*hfs-gate8*/
  if(!AIG){AIG=document.createElement('div');AIG.className='gate';AIG.hidden=true;
   AIG.innerHTML='<div class="gate-box" role="dialog" aria-modal="true" aria-labelledby="agt"><button type="button" class="gate-x" aria-label="Close">×</button><div id="ag-form"><h3 id="agt">Keep Asking, Free</h3><p class="sub">You have used your 2 free questions. Answer a few quick questions once and you can keep asking, up to <span class="ag-pd">5</span> questions a day, and open every checklist on the site without filling in another form.</p><form id="ga-lead" novalidate data-ids="ga-"><div class="f"><label for="ga-sit">What happened?</label><select id="ga-sit" name="situation"><option>A fire in my home</option><option>Smoke or water damage only</option><option>Helping a family member</option><option>Planning ahead</option></select></div><div class="f"><label for="ga-ln">First name</label><input type="text" name="name" autocomplete="given-name" id="ga-ln"></div><div class="f"><label for="ga-em">Email</label><input type="email" name="email" placeholder="you@example.com" autocomplete="email" id="ga-em"></div><div class="f"><label for="ga-ph">Phone</label><input type="tel" name="phone" placeholder="(###) ###-####" inputmode="tel" autocomplete="tel" id="ga-ph"></div><div class="f"><label for="ga-ad">Property address where the fire happened</label><input type="text" name="address" placeholder="Street, city, state, ZIP" autocomplete="street-address" id="ga-ad"></div><div class="f"><label for="ga-svc">Anything else we should know about your situation? (optional)</label><textarea id="ga-svc" rows="3" maxlength="600" placeholder="Optional: anything that would help us understand your situation." style="width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border:1px solid #c9d1dd;border-radius:8px"></textarea></div><div data-ts></div><button class="pill" type="submit" style="height:46px;width:100%">Keep Asking</button><label class="consent" style="font-weight:400"><input type="checkbox" id="ga-cs" name="consent" value="yes"><span>I agree that House Fire Solutions may contact me by phone, text and email about my request and related fire recovery information. Message and data rates may apply. I can opt out at any time.</span></label><p class="err" id="ga-er" role="alert"></p></form></div><div id="ag-ok" hidden><h3>You are all set</h3><p class="sub">Close this window and ask your next question. You can ask up to <span class="ag-pd">5</span> questions a day, and every checklist now opens straight away.</p><button type="button" class="pill ag-done">Back To My Questions</button></div></div>';
   document.body.appendChild(AIG);var F=AIG.querySelector('#ga-lead'),q=function(s){return F.querySelector('#ga-'+s)};
   RB.mount('ga',F,q('sit').closest('.f'));quizify(F,'ga');fmtPhone(q('ph'));
   var close=function(){AIG.hidden=true};AIG.querySelector('.gate-x').addEventListener('click',close);AIG.querySelector('.ag-done').addEventListener('click',close);AIG.addEventListener('click',function(e){if(e.target===AIG)close()});document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
   F.addEventListener('submit',function(e){e.preventDefault();
     var er=q('er'),v={name:q('ln').value,email:q('em').value.trim(),phone:q('ph').value,address:q('ad').value,consent:q('cs').checked};
     er.textContent='';var rb=RB.get('ga',F,er);if(!rb)return;if(!checkLead(v,er))return;var btn=F.querySelector('button[type=submit]');btn.disabled=true;
     post(H.form_action,RB.fill({type:'ai-more',name:v.name.trim(),email:v.email,phone:v.phone,property_address:v.address.trim(),situation:q('sit').value,placement:'ai-assistant',answers:{service_ideas:q('svc').value.trim().slice(0,600)},source:location.pathname,consent:true},rb),function(ok,why){
       btn.disabled=false;if(!ok){er.textContent=failMsg(why);return}if(window.HFSS&&HFSS.state)HFSS.state.has_lead=true;
       AIG.querySelector('#ag-form').hidden=true;AIG.querySelector('#ag-ok').hidden=false})});}
  var pd=(j&&j.per_day)||5;Array.prototype.forEach.call(AIG.querySelectorAll('.ag-pd'),function(s){s.textContent=pd});AIG.hidden=false}
/* article assistant */
var ad=$('#aidata'),aq=$('#aiq'),af=$('#aiform');
function toks(s){return (s.toLowerCase().match(/[a-z0-9]+/g)||[]).filter(function(w){return w.length>2&&!/^(the|and|for|with|that|this|from|your|you|are|was|what|how|why|when|who|does|can|will|have|has|not|but|our|all|any)$/.test(w)})}
function stem(w){return w.replace(/(ing|ed|es|s)$/,'')}
if(ad&&aq&&af){
  var D=JSON.parse(ad.textContent);typer(aq,D.topics,'Ask me a question about ');
  af.addEventListener('submit',function(e){e.preventDefault();
    var q=aq.value.trim();if(!q)return;var out=$('#aians');out.hidden=false;
    if(H.ai_endpoint){inlineAsk(q,out,function(){localAnswer(q,out)});return}
    localAnswer(q,out)});
  /* mobile: AI box follows the reader */
  if(window.matchMedia&&matchMedia('(max-width:700px)').matches&&!window.HFSSteveOn){
    document.body.classList.add('has-dock');
    var dk=el('div','ai-dock','<form role="search"><input type="text" aria-label="Ask a question about this page" enterkeyhint="send"><button type="submit">Ask</button></form><a class="call" href="tel:'+(H.phone_tel||'')+'" aria-label="Call">&#9742;</a>');
    var sh=el('div','ai-sheet','<button type="button" class="x" aria-label="Close">&times;</button><h4></h4><div class="ai-ans" id="aisheetout"></div>');sh.hidden=true;
    document.body.appendChild(dk);document.body.appendChild(sh);
    var di=dk.querySelector('input'),so=sh.querySelector('#aisheetout');typer(di,D.topics,'Ask me a question about ');
    if(!H.phone_tel)dk.querySelector('.call').remove();
    sh.querySelector('.x').onclick=function(){sh.hidden=true};
    dk.querySelector('form').addEventListener('submit',function(e){e.preventDefault();var q=di.value.trim();if(!q)return;sh.hidden=false;sh.querySelector('h4').textContent=q;
      so.hidden=false;if(H.ai_endpoint)inlineAsk(q,so,function(){localAnswer(q,so)});else localAnswer(q,so)});
    if('IntersectionObserver' in window){new IntersectionObserver(function(en){dk.classList.toggle('on',!en[0].isIntersecting)},{threshold:0}).observe(af)}else dk.classList.add('on');
  }
  function localAnswer(q,out){
    var qt=toks(q).map(stem),best=null,bs=0;
    D.sections.forEach(function(s){var st=toks(s.h+' '+s.h+' '+s.t).map(stem),sc=0;qt.forEach(function(t){if(st.indexOf(t)>-1)sc++});if(sc>bs){bs=sc;best=s}});
    out.innerHTML='';
    if(best&&bs>0){var p=document.createElement('p');p.textContent=best.t.split(/(?<=[.!?])\s/).slice(0,2).join(' ')||best.h;var a=document.createElement('a');a.href='#'+best.id;a.textContent='Read more: '+best.h+' →';out.appendChild(p);out.appendChild(a)}
    else{out.innerHTML='<p>We could not find that on this page. <a href="/guides/">Browse all guides</a> or <a href="/get-help/">get help today</a>.</p>'}
    out.appendChild(el('div','ans-help',helpBtns()));
  }
}
/* hub search */
var hq=$('#hubq');
if(hq)hq.addEventListener('input',function(){var v=hq.value.toLowerCase();$$('.hub li').forEach(function(li){li.style.display=li.textContent.toLowerCase().indexOf(v)>-1?'':'none'});$$('.hub h2').forEach(function(h){var u=h.nextElementSibling;h.style.display=$$('li',u).some(function(l){return l.style.display!=='none'})?'':'none'})});
/* assessment */
var as=$('#assess');
if(as){
  var ROLEQ=['Are you a tenant, a homeowner, or a landlord?',['Homeowner / Property Owner','Tenant','Landlord / Property Manager']],
  QT=[['Do you need a new place to live?',['Yes','No']],['Did you have renters insurance?',['Yes','No','Not sure']]],
  CFQ=['Did you file a claim?',['Yes','No']],WHQ=['Would you like help understanding and best maximizing your claim?',['Yes','No']],
  QO=[
   ['Where are you in the process?',['The fire just happened','I am dealing with insurance','I am deciding whether to rebuild or sell','I am already rebuilding']],
   ['What is your biggest concern right now?',['Insurance claim','Finding a contractor','Temporary housing','Rebuild or sell','Documents and paperwork']],
   ['Do you have homeowners insurance?',['Yes','No','Not sure']],
   ['Who is this for?',['Me','A family member','A property I manage']]
  ],Q=[ROLEQ],ans={},n=0,box=$('#astep'),pr=$('#aprog'),LAN='Landlord / Property Manager';
  var pbar=pr.parentNode;pbar.setAttribute('role','progressbar');pbar.setAttribute('aria-valuemin','0');pbar.setAttribute('aria-valuemax','100');pbar.setAttribute('aria-label','Assessment progress');
  var lab=document.createElement('p');lab.id='alab';lab.setAttribute('aria-live','polite');lab.style.cssText='margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#5b6678';pbar.parentNode.insertBefore(lab,pbar);
  function buildQ(){var r=ans[ROLEQ[0]],q=[ROLEQ];if(!r)return q;if(r==='Tenant'){q=q.concat(QT);if(ans[QT[1][0]]==='Yes')q.splice(3,0,CFQ,WHQ)}else q=q.concat(QO);return q}
  function backBtn(){var b=document.createElement('button');b.type='button';b.className='qz-b';b.textContent='\u2190 Back';b.style.cssText='margin-top:14px;background:none;border:0;font:inherit;font-weight:600;color:#076fa3;cursor:pointer;padding:8px 0';b.onclick=function(){n=Math.max(0,n-1);show(true)};return b}
  function show(back){
    Q=buildQ();var tot=Q.length+1,pct=Math.min(100,Math.round((n+1)/tot*100));
    pr.style.width=pct+'%';pbar.setAttribute('aria-valuenow',pct);box.innerHTML='';
    lab.textContent=n<Q.length?(n===0?'Question 1':'Question '+(n+1)+' of '+(tot-1)):'Last step: where to send your next steps';
    if(n<Q.length){var h=document.createElement('h2');h.textContent=Q[n][0];h.style.cssText='font-size:22px;margin:0 0 16px';h.tabIndex=-1;box.appendChild(h);
      var opts=Q[n][1].slice();if(n>0&&Q[n][0]==='Where are you in the process?')opts.push('Not sure');if(n>0&&Q[n][0]==='What is your biggest concern right now?')opts.push('Not sure yet');
      opts.forEach(function(o){var b=document.createElement('button');b.type='button';b.className='opt'+(ans[Q[n][0]]===o?' on':'');b.setAttribute('aria-pressed',ans[Q[n][0]]===o?'true':'false');b.textContent=o;b.onclick=function(){var k=Q[n][0],prev=ans[k];ans[k]=o;if(k===ROLEQ[0]&&prev!==o){Object.keys(ans).forEach(function(x){if(x!==k)delete ans[x]})}n++;show()};box.appendChild(b)});
      if(n>0)box.appendChild(backBtn());
      if(back||n>0)try{h.focus({preventScroll:true})}catch(e){}
    }else{
      box.innerHTML='<h2 style="font-size:22px;margin:0 0 6px">Where should we send your next steps?</h2><p style="color:#4d5b78;margin:0 0 14px">Your answers tailor your guide. If you agree below, we may also follow up with you.</p><form id="af" novalidate><div class="f"><label for="an">First name</label><input id="an" type="text" autocomplete="given-name"></div><div class="f"><label for="ae">Email</label><input id="ae" type="email" autocomplete="email"></div><div class="f"><label for="aph">Phone</label><input id="aph" type="tel" inputmode="tel" autocomplete="tel" placeholder="(###) ###-####"></div><div class="f"><label for="az">Property address where the fire happened</label><input id="az" type="text" autocomplete="street-address" placeholder="Street, city, state, ZIP"></div><div class="f"><label for="asv">What service(s) could we offer that would be helpful to fire victims? (optional)</label><textarea id="asv" rows="3" maxlength="600" placeholder="Tell us what would help most." style="width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border:1px solid #c9d1dd;border-radius:8px"></textarea></div><div data-ts></div><label class="consent"><input type="checkbox" id="ac"><span>I agree that House Fire Solutions may contact me by phone, text and email about my request and related fire recovery information. Message and data rates may apply. I can opt out at any time.</span></label><p class="err" id="aer" role="alert"></p><button class="pill" type="submit" style="width:100%;height:48px">Get My Next Steps</button></form>';
      $$('input[type=tel]',box).forEach(fmtPhone);RB.svc('as',$('#af'));box.appendChild(backBtn());if(window.hfsTs)hfsTs();$('#af').onsubmit=function(e){e.preventDefault();var em=$('#ae').value.trim(),er=$('#aer');
        if(!checkLead({name:$('#an').value,email:em,phone:$('#aph').value,address:$('#az').value,consent:$('#ac').checked},er))return;
        var isT=ans[ROLEQ[0]]==='Tenant',rb={role:isT?'Tenant':(ans[ROLEQ[0]]===LAN?LAN:'Homeowner / Property Owner')};if(isT){rb.need_rental=ans[QT[0][0]];rb.renters_insurance=ans[QT[1][0]];if(ans[CFQ[0]]){rb.claim_filed=ans[CFQ[0]];rb.wants_claim_help=ans[WHQ[0]]}}
        var stg0=RB.stGet('as',$('#af'));if($('#as-st')&&!stg0){er.textContent="Please choose at least one option, or choose \"I don't need additional help right now.\"";return}if(stg0)rb.stages=stg0;
        var os0=RB.svcGet('as',$('#af'));if(os0)rb.other_services=os0;
        post(as.getAttribute('data-action')||H.form_action,RB.fill({type:'assessment',name:$('#an').value,email:em,phone:$('#aph').value,property_address:$('#az').value,answers:Object.assign({},ans,{service_ideas:$('#asv').value.trim().slice(0,600)}),consent:true},rb),function(ok,why){
          if(ok){pr.style.width='100%';box.innerHTML='<div class="ok"><b>Thank you.</b> We are emailing your first next steps now. Check your inbox and your spam folder. A member of our team may also follow up by phone, text or email.</div>'}else er.textContent=failMsg(why)})};
    }
  }
  (function(){var rp=(new URLSearchParams(location.search).get('role')||'').toLowerCase(),mp={tenant:'Tenant',renter:'Tenant',landlord:LAN,owner:'Homeowner / Property Owner',homeowner:'Homeowner / Property Owner'};if(mp[rp]){ans[ROLEQ[0]]=mp[rp];n=1}})();
  show();
}
/* home */
var hm=$('#home');
if(hm){
  var hi=$('#hidx'),IDX=hi?JSON.parse(hi.textContent):[],hin=$('#homeq');
  hin.placeholder='Ask me anything about your fire recovery...';
  $('#homeform').addEventListener('submit',function(e){e.preventDefault();var q=hin.value.trim();if(!q)return;var out=$('#homeans');out.hidden=false;
    if(H.ai_endpoint){HFSAsk(q,'/',out);return}
    var qt=toks(q).map(stem);var sc=IDX.map(function(g){var t=toks(g.t).map(stem),s=0;qt.forEach(function(x){if(t.indexOf(x)>-1)s++});return {s:s,g:g}}).filter(function(x){return x.s>0}).sort(function(a,b){return b.s-a.s}).slice(0,4);
    out.innerHTML=sc.length?'<p style="margin:0 0 8px;font-weight:700">These guides should help:</p>'+sc.map(function(x){return '<a href="'+x.g.p+'">'+x.g.t+' →</a>'}).join(''):'<p style="margin:0">We could not match that to a guide. <a href="/resources/">Browse all guides</a> or <a href="/assessment/">take the assessment</a>.</p>';
  });
  $$('[data-tab]').forEach(function(b){b.addEventListener('click',function(){var t=b.getAttribute('data-tab');$$('[data-tab]').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});$$('[data-pane]').forEach(function(p){p.hidden=p.getAttribute('data-pane')!==t})})});
  $$('[data-cat]').forEach(function(b){b.addEventListener('click',function(){var t=b.getAttribute('data-cat');$$('[data-cat]').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});$$('[data-catpane]').forEach(function(p){p.hidden=p.getAttribute('data-catpane')!==t})})});
  var SD=JSON.parse($('#stdata').textContent),md=$('#stmodal'),last=null;
  function sel(ab){$$('[data-st]').forEach(function(el){var on=el.getAttribute('data-st')===ab;el.classList.toggle('sel',on)})}
  function openSt(ab){var s=SD[ab];if(!s)return;last=ab;sel(ab);md.hidden=false;
    $('#sm-av').hidden=!s.links.length;$('#sm-rq').hidden=!!s.links.length;$('#sm-ok').hidden=true;
    $('#sm-t1').textContent=s.name+' Fire Recovery Guides';
    $('#sm-ls').innerHTML=s.links.map(function(l){return '<li><a href="'+l.p+'">'+l.t+'</a></li>'}).join('');
    $('#sm-t2').textContent="We're Building "+s.name+' Next';
    $('#sm-t3').textContent="We don't have a "+s.name+' guide yet. Tell us where to send it and we\'ll create it and email it to you.';
    $('#sm-b').textContent='Request My '+s.name+' Guide';$('#sm-e').textContent='';$('#sm-x').focus()}
  function closeSt(){md.hidden=true;sel('')}
  $$('[data-st]').forEach(function(el){el.addEventListener('click',function(){openSt(el.getAttribute('data-st'))});el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openSt(el.getAttribute('data-st'))}})});
  $('#sm-x').addEventListener('click',closeSt);md.addEventListener('click',function(e){if(e.target===md)closeSt()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!md.hidden)closeSt()});
  RB.mount('rs',document,$('#sm-n'));(function(){var c=$('#sm-c'),l=c&&c.closest('label');if(l&&!$('#rs-st'))l.insertAdjacentHTML('beforebegin',RB.stHtml('rs'))})();
  $('#sm-b').addEventListener('click',function(){var n=$('#sm-n').value.trim(),em=$('#sm-em').value.trim(),er=$('#sm-e');er.textContent='';var rb=RB.get('rs',document,er);if(!rb)return;
    if(!okName(n)){er.textContent='Please enter your first name.';return}
    if(!okEmail(em)){er.textContent='Please enter a valid email address.';return}
    var smp=$('#sm-ph').value.trim(),sma=$('#sm-ad').value.trim();
    if(!okPhone(smp)){er.textContent='Please enter a valid 10-digit US phone number.';return}
    if(!okAddr(sma)){er.textContent='Please enter the full property address where the fire happened (street number, street, city).';return}
    if(!$('#sm-c').checked){er.textContent='Please agree to receive your guide.';return}
    post(H.form_action,RB.fill({type:'state-guide-request',state:last,name:n,email:em,phone:smp,property_address:sma,answers:{service_ideas:($('#sm-sv').value||'').trim().slice(0,600)},consent:true},rb),function(ok,why){if(ok){$('#sm-rq').hidden=true;$('#sm-ok').hidden=false;$('#sm-t5').textContent="Thank you. We'll create your "+SD[last].name+' guide and send it to you by email.'}else er.textContent=failMsg(why)})});
}
/* ---- Request help: guided, AI-assisted intake ---- */
var PH0=(H.phone||'(866) 934-1703'),PHD0=String(PH0).replace(/[^0-9]/g,'');
var XP=null,XS=null,TXC={'houston':'Houston','spring':'Spring','austin':'Austin','round-rock':'Round Rock','pflugerville':'Pflugerville','plano':'Plano','frisco':'Frisco','mckinney':'McKinney','denton':'Denton','lewisville':'Lewisville','carrollton':'Carrollton','richardson':'Richardson','allen':'Allen'};
var PHONE_D=H.phone_tel||'',PHONE_FMT=(function(d){if(d.length===11&&d[0]==='1')d=d.slice(1);return d.length===10?d.slice(0,3)+'-'+d.slice(3,6)+'-'+d.slice(6):d})(PHONE_D);
var XNEEDS=[["restoration-quote","I'd like a free fire restoration quote."],["insurance-review","I'd like help reviewing and understanding my insurance claim."],["legal-options","I'd like to explore my legal options."],["home-value","I'd like to know what my home is worth in its current condition."],["rebuild-repair","I'd like help exploring rebuilding or repair options."],["cash-offer","I'd like an as-is cash offer if I decide to sell."],["no-help","I don't need additional help right now."]];
function xpCity(t){var s=String(t||'').toLowerCase();for(var k in TXC){if(s.indexOf(TXC[k].toLowerCase())>-1)return k}return ''}
function xpBuild(){
  XP=el('div','xp');XP.hidden=true;
  XP.innerHTML='<div class="xp-box" role="dialog" aria-modal="true" aria-label="Request help from our team"><div class="xp-h"><span class="xp-av" aria-hidden="true">'+SPARK+'</span><div class="xp-t"><b>Request help from our team</b><small>Guided intake with a virtual assistant. Not a live chat with a person. About 2 minutes.</small></div><button type="button" class="xp-x" aria-label="Close chat">&times;</button></div><div class="xp-bar" aria-hidden="true"><i></i></div><div class="xp-body" id="xp-body" aria-live="polite"></div><div class="xp-in" id="xp-in"></div><p class="xp-fine">AI-assisted intake. General information only, not legal, insurance or financial advice. In an emergency call 911. Prefer to talk? Call <a href="tel:'+PHD0+'">'+PH0+'</a>.</p></div>';
  document.body.appendChild(XP);
  XP.querySelector('.xp-x').onclick=xpClose;XP.addEventListener('click',function(e){if(e.target===XP)xpClose()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&XP&&!XP.hidden)xpClose()})}
function xpClose(){XP.hidden=true;document.body.classList.remove('chat-open')}
function xpOpen(pre){if(!XP)xpBuild();XP.hidden=false;document.body.classList.add('chat-open');if(!XS||XS.finished||!XS.started)xpStart(pre);else{var i=XP.querySelector('input,textarea');if(i)i.focus()}}
function xpBody(){return XP.querySelector('#xp-body')}
function xpScroll(){var b=xpBody();b.scrollTop=b.scrollHeight}
function xpBot(html,cb){var b=xpBody(),m=el('div','xp-m xp-bot','<span class="xp-av s" aria-hidden="true">'+SPARK+'</span><div class="xp-c"><span class="xp-dots"><i></i><i></i><i></i></span></div>');b.appendChild(m);xpScroll();
  setTimeout(function(){m.querySelector('.xp-c').innerHTML=html;xpScroll();if(cb)cb()},reduce?0:520)}
function xpUser(t){var m=el('div','xp-m xp-me');m.textContent=t;xpBody().appendChild(m);xpScroll()}
function xpProg(){var n=XS.i,tot=XS.steps.length;XP.querySelector('.xp-bar i').style.width=Math.min(100,Math.round(n/tot*100))+'%'}
function xpClear(){XP.querySelector('#xp-in').innerHTML=''}
function xpText(st,cb){var inw=XP.querySelector('#xp-in');xpClear();
  var f=el('form','xp-f');var inp=st.multi?el('textarea'):el('input');if(!st.multi)inp.type=st.itype||'text';inp.placeholder=st.ph||'Type here';inp.setAttribute('aria-label',st.ph||'Your answer');if(st.ac)inp.autocomplete=st.ac;if(st.multi)inp.rows=3;if(st.inputmode)inp.inputMode=st.inputmode;
  var btn=el('button','xp-send','Send');btn.type='submit';var er=el('p','xp-er');er.setAttribute('role','alert');
  f.appendChild(inp);f.appendChild(btn);inw.appendChild(f);inw.appendChild(er);if(!/^(ios|iphone)/i.test(navigator.platform||''))inp.focus();
  if(st.multi)inp.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();f.requestSubmit?f.requestSubmit():btn.click()}});
  f.addEventListener('submit',function(e){e.preventDefault();var v=inp.value.trim();var msg=st.check?st.check(v):'';if(msg){er.textContent=msg;return}xpClear();cb(v)})}
function xpChips(opts,multi,cb,doneLabel){var inw=XP.querySelector('#xp-in');xpClear();var sel={};var w=el('div','xp-chips');
  opts.forEach(function(o){var k=o[0],lab=o[1];var b=el('button','xp-chip',lab);b.type='button';b.setAttribute('data-k',k);
    b.onclick=function(){if(!multi){xpClear();cb(k,lab);return}if(sel[k]){delete sel[k];b.classList.remove('on')}else{if(k==='no-help'||sel['no-help']){Object.keys(sel).forEach(function(x){delete sel[x]});[].forEach.call(w.querySelectorAll('.xp-chip.on'),function(c){c.classList.remove('on')})}sel[k]=lab;b.classList.add('on')}go.disabled=!Object.keys(sel).length};w.appendChild(b)});
  inw.appendChild(w);var go;
  if(multi){go=el('button','xp-go',doneLabel||'Continue');go.type='button';go.disabled=true;go.onclick=function(){var ks=Object.keys(sel);xpClear();cb(ks,ks.map(function(k){return sel[k]}))};inw.appendChild(go)}}
function xpStart(pre){
  var C=XP;xpBody().innerHTML='';xpClear();
  XS={a:{},i:0,started:true,finished:false,saved:false,consent:false,t0:Date.now(),page:location.pathname,steps:[]};
  var S=XS.steps,A=XS.a;
  S.push({id:'name',q:'Please tell us your first and last name.',t:'text',ph:'First and last name',ac:'name',check:function(v){
    var w=v.trim().split(/\s+/);
    if(!okName(v.trim().split(/\s+/)[0])||(v.replace(/[^A-Za-z]/g,'').length<2))return 'Please enter your first and last name.';
    if(/[?!@\d]/.test(v)||w.length>4||v.length>40||/\b(fire|house|home|what|how|can|help|need|offer|just|had|my|insurance|claim|please|do you|you guys)\b/i.test(v)){if(v.length>8)A.first_msg=v.slice(0,500);return 'That sounds like your question. Please first enter just your first and last name, like Jane Smith, and I will pass your message along.'}
    return ''}});
  S.push({id:'phone',q:function(){return 'Thanks, '+A.name.split(' ')[0]+'. What is the best phone number to reach you?'},t:'text',ph:'(555) 123-4567',itype:'tel',ac:'tel',check:function(v){return okPhone(v)?'':'Please enter a valid 10-digit phone number.'}});
  S.push({id:'email',q:'And your email address?',t:'text',ph:'you@email.com',itype:'email',ac:'email',check:function(v){return okEmail(v)?'':'Please enter a valid email address.'}});
  S.push({id:'consent',q:'Do we have your OK to contact you by phone, text and email about your request and related fire recovery services? Message and data rates may apply. You can opt out at any time. See our <a href="/privacy-policy/" target="_blank" rel="noopener">Privacy Policy</a>.',t:'chips',opts:[['yes','Yes, that is fine'],['no','No thanks']]});
  S.push({id:'situation',q:'Hi, I am a virtual assistant for House Fire Solutions. This is a guided intake, not a live chat. I will collect a few details and pass them to our team, who follow up with you. To start, please tell us a little about what happened and where things stand right now. (For a quick answer right now, use the free assistant on any page.)',t:'text',multi:true,ph:'For example: the fire was in my kitchen, we are staying with family, and my insurance has not called back...',check:function(v){return v.length<10?'Please tell us a little more so we can help.':''}});
  S.push({id:'role',q:'Which of these describes you?',t:'chips',opts:[['owner','Homeowner'],['tenant','Renter'],['landlord','Landlord or property owner renting it out'],['other','Someone else']]});
  S.push({id:'where',q:'What city and state (or ZIP code) is the property in?',t:'text',ph:'City, State or ZIP',check:function(v){return v.length<3?'Please enter a city and state or a ZIP code.':''}});
  S.push({id:'when',q:'When did the fire happen?',t:'chips',opts:[['48h','In the last 48 hours'],['week','In the last week'],['month','In the last month'],['6mo','1 to 6 months ago'],['old','More than 6 months ago']]});
  S.push({id:'ins',q:function(){return A.role==='tenant'?'Do you have renters insurance?':'Is the property insured?'},t:'chips',opts:[['yes','Yes'],['no','No'],['unsure','Not sure']]});
  S.push({id:'claim',q:'Where are you with your insurance claim?',t:'chips',skip:function(){return A.ins!=='yes'},opts:[['none','Not filed yet'],['filed','Filed, waiting to hear back'],['low','Filed, but the offer seems too low'],['denied','Denied or delayed']]});
  S.push({id:'needs',q:"<b>How Can We Help You Right Now?</b></p><p>Your needs may change throughout your recovery. Tell us what would be helpful today, and remember, we're here to help you every step of the way.</p><p>Select all that apply. (Required)",t:'multi',opts:XNEEDS});
  S.push({id:'urgency',q:'How soon do you need help?',t:'chips',opts:[['now','Right now'],['week','This week'],['soon','Within a month'],['research','Just researching']]});
  S.push({id:'extra',q:'Is there anything else we should know? You can skip this.',t:'text',multi:true,ph:'Optional',skippable:true});
  S.unshift(S.splice(S.findIndex(function(x){return x.id==='situation'}),1)[0]);
  XS.pre=pre;xpNext();
}
function xpAnswer(st,val,label){A_set(st,val,label)}
function A_set(st,val,label){XS.a[st.id]=val;if(label)XS.a[st.id+'_label']=label}
function xpNext(){
  var st=XS.steps[XS.i];while(st&&st.skip&&st.skip()){XS.i++;st=XS.steps[XS.i]}
  xpProg();if(!st){xpFinish();return}
  var q=typeof st.q==='function'?st.q():st.q;
  xpBot('<p>'+q+'</p>',function(){
    var adv=function(){XS.i++;xpNext()};
    if(st.t==='text'){xpText(st,function(v){xpUser(v);A_set(st,v);if(st.id==='email'&&0){}adv()});
      if(st.skippable){var sk=el('button','xp-skip','Skip');sk.type='button';sk.onclick=function(){xpClear();xpUser('Skip');adv()};XP.querySelector('#xp-in').appendChild(sk)}}
    else if(st.t==='chips'){xpChips(st.opts,false,function(k,lab){xpUser(lab);A_set(st,k,lab);
      if(st.id==='consent'){if(k==='no'){XS.consent=false;xpDecline();return}XS.consent=true;xpSave('expert-chat-start')}adv()})}
    else if(st.t==='multi'){xpChips(typeof st.opts==='function'?st.opts():st.opts,true,function(ks,labs){xpUser(labs.join(', '));A_set(st,ks,labs.join(', '));adv()},'Continue')}
  })}
function xpDecline(){xpBot('<p>No problem. I have not saved your information. You can call us at <a href="tel:'+PHONE_D+'">'+PHONE_FMT+'</a> or browse our free <a href="/guides/">guides</a> and <a href="/tools/">checklists</a>.</p>',function(){XS.finished=true;xpClear()})}
function xpPayload(type){var a=XS.a,r={type:type,needs:(type==='expert-chat'&&a.needs&&a.needs.length)?a.needs:undefined,name:a.name||'',email:a.email||'',phone:a.phone||'',situation:a.situation||'',role:a.role_label||'',consent:!!XS.consent,placement:'chat-with-an-expert',page:XS.page,
  answers:{where:a.where||'',fire_date:a.when_label||'',insured:a.ins_label||'',claim_status:a.claim_label||'',needs:a.needs_label||'',urgency:a.urgency_label||'',extra:a.extra||'',first_message:a.first_msg||'',page_topic:(window.HFS_XT||'').slice(0,60),tier:XS.tier||'',source:'chat-with-an-expert'}};
  return r}
function xpSave(type,cb){var p=xpPayload(type);p.elapsed_ms=Date.now()-T0;p.hp=hp.value;
  if(!H.form_action){if(cb)cb(true);return}
  fetch(H.form_action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(p)}).then(function(r){if(type==='expert-chat')XS.saved=r.ok;if(cb)cb(r.ok)}).catch(function(){if(cb)cb(false)})}
function xpTier(){var a=XS.a,hot=(a.urgency==='now'||a.when==='48h'||a.when==='week'),needs=(a.needs||[]).filter(function(x){return x!=='no-help'}).length;
  if(a.urgency==='research')return 'cold';if(hot&&needs)return 'hot';return 'warm'}
function xpRecs(){var a=XS.a,n=a.needs||[],r=[],c=xpCity(a.where),has=function(k){var M={claim:['insurance-review'],records:['insurance-review'],inventory:['insurance-review'],adjuster:['insurance-review','legal-options'],rights:['legal-options'],contractor:['restoration-quote','rebuild-repair'],secure:['restoration-quote'],sell:['cash-offer','home-value']};return n.indexOf(k)>-1||(M[k]||[]).some(function(x){return n.indexOf(x)>-1})},tenant=a.role==='tenant',add=function(t,u,d){if(!r.some(function(x){return x.u===u}))r.push({t:t,u:u,d:d})};
  if(has('claim')){add('Fire insurance claim tips','/guides/house-fire-insurance-claim-tips/','How to start and stay on top of your claim.');if(a.claim==='denied'||a.claim==='low')add('If your claim is denied or too low','/guides/appeal-denied-fire-insurance-claim/','Steps to appeal and what to ask for.');add('Documents to gather for your claim','/checklist/documents-evidence-gather-fire-insurance-claim/','A checklist so nothing is missed.')}
  if(has('adjuster')){add('Public adjuster comparison checklist','/checklist/public-adjuster-comparison-checklist/','Questions to ask before you hire anyone.');add('How to find a public adjuster','/guides/find-best-public-adjuster-fire-damage/','What they do and what to watch for.')}
  if(has('contractor'))add('Restoration contractor vetting checklist','/checklist/fire-restoration-contractor-vetting-checklist/','Check licenses, insurance and references first.');
  if(has('housing'))add('Temporary housing tips','/checklist/temporary-housing-rental-tips-after-fire/','Where to look and what your policy may cover.');
  if(has('inventory'))add('Create a total-loss inventory list','/guides/how-create-total-loss-inventory-list/','Build the list your insurer will ask for.');
  if(has('inventory'))add('What is salvageable after a fire','/guides/salvageable-after-house-fire/','What can be cleaned and what to toss.');
  if(c){var base='/texas/'+c+'/';if(has('secure'))add('Secure a fire-damaged property in '+TXC[c],base+'secure-fire-damaged-property/','Local steps to board up and protect the home.');
    if(has('records'))add('Get a fire department report in '+TXC[c],base+'get-fire-department-report/','Who to call and what to bring.');
    if(has('sell')&&!tenant)add('Selling a fire-damaged house in '+TXC[c],base+'sell-fire-damaged-house/','Your options, explained plainly.');
    if(has('rights')||tenant)add('Tenant and landlord help in '+TXC[c],base+'landlords/','Your rights after a fire.');
    add('Your '+TXC[c]+' fire recovery guide',base,'Step-by-step help, local numbers and rules.')}
  else{if(has('secure'))add('What to do after a total-loss fire','/guides/what-to-do-after-a-total-loss-fire/','First steps to protect the property.');if(has('sell')&&!tenant)add('Selling a fire-damaged house','/guides/companies-buy-fire-damaged-houses/','What to know before you sell.');if(has('rights')||tenant)add('After an apartment fire','/guides/what-to-do-after-an-apartment-fire/','What renters should do first.')}
  if(!r.length)add('Fire recovery checklists','/tools/','Free step-by-step checklists.');
  return r.slice(0,5)}
function xpLocalMsg(){var a=XS.a,f=(a.name||'').split(' ')[0],hot=XS.tier==='hot';
  return 'Thank you, '+f+'. I am sorry you are dealing with this. '+(hot?'Because this is recent and urgent, I have marked your request as a priority. ':'')+'I passed your answers to a House Fire Solutions advisor, who will review them and reach out by phone, text or email. Here are some resources that match what you told me.'}
function xpFinish(){
  XS.finished=true;XS.tier=xpTier();xpClear();XP.querySelector('.xp-bar i').style.width='100%';
  var wait=el('div','xp-m xp-bot','<span class="xp-av s" aria-hidden="true">'+SPARK+'</span><div class="xp-c"><span class="xp-dots"><i></i><i></i><i></i></span></div>');xpBody().appendChild(wait);xpScroll();
  var recs=xpRecs(),shown=false;
  var show=function(msg){if(shown)return;shown=true;wait.remove();
    var tn=XS.a.role==='tenant';
    var nx='<div class="xp-next"><h4>What happens next</h4><ol><li>A House Fire Solutions advisor reviews your answers.</li><li>They reach out by phone, text or email. If this is urgent, call '+PHONE_FMT+' and we will pick it up from your answers.</li><li>We are also emailing you a short list of first steps.</li>'+(tn?'<li>Meanwhile: tell your landlord about the fire in writing and keep a copy, contact your renters insurer if you have a policy, and keep receipts for hotels, food and other extra costs.</li>':'<li>Meanwhile, the guides below are free to use. You do not need to do anything else for us to follow up.</li>')+'</ol></div>';
    var h='<p>'+esc2(msg)+'</p>'+nx+'<div class="xp-recs"><h4>Recommended for you</h4>'+recs.map(function(x){return '<a class="xp-rec" href="'+x.u+'"><b>'+esc2(x.t)+'</b><span>'+esc2(x.d)+'</span></a>'}).join('')+'</div><p class="xp-intro">With your permission, we can also introduce you to licensed professionals in your area, such as public adjusters, attorneys and restoration contractors. We only make introductions with your OK.</p><div class="xp-cta"><a class="pill" href="'+CONSULT+'">Request A Free 30-Minute Consultation</a><a class="pill alt" href="tel:'+PHONE_D+'">Call '+PHONE_FMT+'</a></div><p class="xp-more"><button type="button" class="xp-ask">Ask the assistant a question</button></p>';
    var m=el('div','xp-m xp-bot','<span class="xp-av s" aria-hidden="true">'+SPARK+'</span><div class="xp-c">'+h+'</div>');xpBody().appendChild(m);xpScroll();
    m.querySelector('.xp-ask').onclick=function(){xpClose();chatOpen('',location.pathname)}};
  xpSave('expert-chat',function(){});
  if(!H.ai_endpoint){setTimeout(function(){show(xpLocalMsg())},reduce?0:700);return}
  var a=XS.a,body={role:a.role_label,where:a.where,fire_date:a.when_label,insured:a.ins_label,claim_status:a.claim_label||'',needs:a.needs_label,urgency:a.urgency_label,situation:(a.situation||'').slice(0,600),first:(a.name||'').split(' ')[0],hp:hp.value,elapsed_ms:Date.now()-T0};
  var t=setTimeout(function(){show(xpLocalMsg())},9000);
  fetch(H.ai_endpoint.replace(/ask$/,'intake'),{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){return r.ok?r.json():null}).then(function(j){clearTimeout(t);show(j&&j.message?j.message:xpLocalMsg())}).catch(function(){clearTimeout(t);show(xpLocalMsg())})}
function esc2(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[data-expert]');if(!a)return;e.preventDefault();window.HFS_XT=a.getAttribute('data-topic')||'';xpOpen()});
window.HFSExpert=xpOpen;



})();

/* lead-gated download */
(function(){
var g=document.getElementById('gate');if(!g)return;
var H=window.HFS||{},RB=window.HFSV.RB;RB.mount('rg',g,document.getElementById('gn').closest('.f'));var file='',nm='',src='',mode='',ans={},doneMsg='';
function close(){g.hidden=true}
/* email already on file (any earlier form): no form, straight to the file. The server checks the same thing before serving it. */
function known(){var S=window.HFSS&&window.HFSS.state;return !!(S&&S.has_lead)}
function saveBtn(){/*hfs-app-off*/return;var ok=document.getElementById('gate-ok'),s=document.getElementById('gate-save');if(!s){s=document.createElement('button');s.type='button';s.id='gate-save';s.className='pill alt';s.style.cssText='display:flex;justify-content:center;width:100%;margin-top:10px;height:48px';ok.insertBefore(s,document.getElementById('gate-more'))}
  s.disabled=false;s.textContent='Save to My Fire Recovery';s.onclick=function(){s.disabled=true;fetch('/api/save',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({resource_id:location.pathname.replace(/\/+$/,'')||'/',resource_type:'checklist'})}).then(function(r){return r.json()}).then(function(j){if(j&&j.ok){s.textContent='Saved. Find it any time in My Fire Recovery';if(window.HFSS&&HFSS.track)HFSS.track('resource_saved',{resource:nm})}else{s.disabled=false;s.textContent='Could not save. Try again'}}).catch(function(){s.disabled=false;s.textContent='Could not save. Try again'})}}
var DLTXT=document.getElementById('gate-dl').textContent;
function ready(direct){document.getElementById('gate-form').hidden=true;document.getElementById('gate-ok').hidden=false;var a=document.getElementById('gate-dl');a.hidden=false;a.href=file;a.setAttribute('download','');a.textContent=DLTXT;
  document.getElementById('gate-okt').textContent=direct?'Your download is starting':'Your checklist is ready';document.getElementById('gate-okp').textContent=direct?'Your details are already on file, so every checklist opens straight away. If the download did not start, use the button below.':'If the download did not start, use the button below.';
  var gm=document.getElementById('gate-more');if(gm)gm.hidden=false;saveBtn();if(window.HFSS&&HFSS.track)HFSS.track('resource_accessed',{resource:nm});try{a.click()}catch(e){}}
Array.prototype.forEach.call(document.querySelectorAll('[data-gate]'),function(b){b.addEventListener('click',function(){file=b.getAttribute('data-gate');if(b.getAttribute('data-mode')!=='tool'&&known()){nm=b.getAttribute('data-name');g.hidden=false;ready(true);document.getElementById('gate-dl').focus();return}nm=b.getAttribute('data-name');src=b.getAttribute('data-where');mode=b.getAttribute('data-mode')||'';doneMsg=b.getAttribute('data-done')||'';ans={};if(mode==='tool'){var card=b.closest('.tool');Array.prototype.forEach.call(card.querySelectorAll('select'),function(sl){ans[sl.getAttribute('data-q')]=sl.value})}var sw=document.getElementById('gshare-w'),sc=document.getElementById('gshare');if(sw){sw.hidden=!b.hasAttribute('data-share');if(sc)sc.checked=false}document.getElementById('gt1').textContent=b.getAttribute('data-title')||('Get Your Free '+nm);if(window.HFSGate7)HFSGate7(mode);document.getElementById('gate-form').hidden=false;document.getElementById('gate-ok').hidden=true;g.hidden=false;document.getElementById('gn').focus()})});
document.getElementById('gate-x').addEventListener('click',close);g.addEventListener('click',function(e){if(e.target===g)close()});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!g.hidden)close()});
document.getElementById('gsub').addEventListener('click',function(){
  var er=document.getElementById('ger'),v={name:document.getElementById('gn').value,email:document.getElementById('ge').value.trim(),phone:document.getElementById('gp').value,address:document.getElementById('gz').value,consent:(mode==='tool'||!document.getElementById('gc-w'))?document.getElementById('gc').checked:true};/*hfs-gate7*/
  er.textContent='';var rb=RB.get('rg',g,er);if(!rb)return;var V=window.HFSV;if(!V.checkLead(v,er))return;var shW=document.getElementById('gshare-w'),shC=document.getElementById('gshare'),shared=!!(shW&&!shW.hidden);if(shared&&!(shC&&shC.checked)){er.textContent='To request this review, please tick the separate permission box so we can share your request with a Trusted Partner public adjuster.';return}
  var data={type:mode==='tool'?'tool-request':'checklist-download',asset:nm,name:v.name.trim(),email:v.email,phone:v.phone,property_address:v.address.trim(),page:location.pathname,placement:src,consent:(mode==='tool'||!document.getElementById('gc-w'))?true:document.getElementById('gc').checked,terms_accepted:mode!=='tool'};
  data.answers=ans;if(shared)ans.partner_share_permission='yes';ans.service_ideas=((document.getElementById('gsv')||{}).value||'').trim().slice(0,600);if(mode==='tool'){data.tool=nm}RB.fill(data,rb);
  var btn=this;btn.disabled=true;
  function done(){if(window.HFSS&&HFSS.state)HFSS.state.has_lead=true;document.getElementById('gate-form').hidden=true;document.getElementById('gate-ok').hidden=false;var a=document.getElementById('gate-dl');
    if(mode==='tool'){var gs=document.getElementById('gate-save');if(gs)gs.remove();document.getElementById('gate-okt').textContent='Request received';document.getElementById('gate-okp').textContent=doneMsg;a.hidden=false;a.removeAttribute('download');a.href='/services/';a.textContent='See All Our Services'}
    else ready(false);btn.disabled=false}
  V.post(H.form_action,data,function(ok,why){btn.disabled=false;if(ok)done();else er.textContent=why==='verify'?'Please complete the security check.':'Something went wrong. Please try again in a minute.'});
});
})();

(function(){document.addEventListener("contextmenu",function(e){if(e.target&&e.target.closest&&e.target.closest(".ph,.rc-art"))e.preventDefault()});document.addEventListener("dragstart",function(e){if(e.target&&e.target.tagName==="IMG")e.preventDefault()})})();

/*hfs-jwmini*/(function(){var w=document.querySelector('.cg-jw');if(!w||!window.matchMedia)return;var mq=matchMedia('(max-width:700px)'),r=document.documentElement,s=document.createElement('div'),on=false,full=0,q=0;s.setAttribute('aria-hidden','true');w.parentNode.insertBefore(s,w);
 function set(v){if(v===on)return;if(v){full=w.offsetHeight;r.classList.add('cg-mini');w.style.marginBottom=Math.max(0,full-w.offsetHeight)+'px'}else{r.classList.remove('cg-mini');w.style.marginBottom=''}on=v}
 function u(){q=0;if(!mq.matches){set(false);return}var top=s.getBoundingClientRect().top+scrollY,h=on?full:w.offsetHeight;set(scrollY>top+h)}
 addEventListener('scroll',function(){if(!q)q=requestAnimationFrame(u)},{passive:true});addEventListener('resize',u);u()})();

/*hfs-aiview*/window.HFSAnsTop=function(x){var pin=0;[].forEach.call(document.querySelectorAll('header,.cg-j,.cg-jw'),function(h){var c=getComputedStyle(h);if(/sticky|fixed/.test(c.position)&&h.offsetHeight<innerHeight*0.4)pin=Math.max(pin,(parseFloat(c.top)||0)+h.offsetHeight)});var r=x.getBoundingClientRect();if(r.top>=pin&&r.top<=innerHeight*0.5)return;scrollTo({top:Math.max(0,scrollY+r.top-pin-14),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
(function(){var a=document.getElementById('aians');if(!a||!window.MutationObserver)return;var was='';
 new MutationObserver(function(){var n=a.hidden||!a.textContent.trim()?'':a.querySelector('.loading')?'wait':'done';if(n===was)return;was=n;if(n)HFSAnsTop(a)}).observe(a,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']})})();

/* release 2026-12-21b */
