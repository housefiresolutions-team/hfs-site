/* My Fire Recovery: the customer recovery command center.
   Data: /api/dashboard (details, plan progress, saved items, requests, one recommendation; every device's once signed in)
   and /assets/recovery-plan.json (v3: the five-stage framework, 30 steps worded per role, Stage 5 paths, team, Academy).
   Five stages: Stabilize, Document Evidence, Insurance Claim, Compare Options, Restore or Sell. Stages 1-4 have five steps;
   Stage 5 counts only the chosen path's five steps (25 core steps). Each step's status is set by the person: open,
   in progress, done, needs help or not applicable. Nothing is marked done for them; items from the older 0-8 plan
   only appear as "you checked this in your earlier plan" hints.
   Sections are hash routes: #home, #plan, #ask, #toolkit, #team (#team/<category>), #account.
   Everything is written with textContent; nothing from the server is inserted as HTML. */
(function(){
'use strict';
var root=document.getElementById('mr');if(!root)return;
function post(p,b){return fetch(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b||{}),credentials:'same-origin'}).then(function(r){return r.json().catch(function(){return {}})}).catch(function(){return {error:'net'}})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function link(txt,href,c){var a=el('a',c||null,txt);a.href=/^(\/[a-z0-9\/#?=&_.-]*|#[a-z\/-]*)$/i.test(href)?href:(/^https:\/\/www\.skool\.com\//.test(href)?href:'/');if(/^https:/.test(a.href)&&a.href.indexOf(location.host)<0){a.target='_blank';a.rel='noopener'}return a}
function add(p){for(var i=1;i<arguments.length;i++)if(arguments[i])p.appendChild(arguments[i]);return p}
function btn(txt,c,fn){var b=el('button',c||'mr-link',txt);b.type='button';if(fn)b.addEventListener('click',fn);return b}
function track(n,p){if(window.HFSS)window.HFSS.track(n,p)}
function nocache(){try{sessionStorage.removeItem('hfs_s')}catch(e){}}
var D=null,P=null,busy=false,planView=null,chat=[];
var ROLE_LABEL={Homeowner:'Homeowner',Tenant:'Renter',Landlord:'Landlord',Other:'Other'};
var CONTACT={name:'Name',email:'Email',phone:'Phone',address:'Property address'};
var OPTS={
  insurance_status:['Homeowners insurance','Renters insurance','Landlord or rental property insurance','No insurance','Not sure'],
  claim_status:['Not filed yet','Filed, waiting on the insurer','Adjuster has inspected','Received an offer','Denied or the offer seems low','Settled'],
  living_situation:['Still living in the home','With family or friends','Hotel or short-term rental','Rental paid by insurance','Other']};
var FIELDS=[['role','You are a'],['state','State'],['city','City'],['zip','ZIP code'],['fire_date','Date of the fire'],['insurance_status','Insurance'],['claim_status','Claim status'],['living_situation','Where you are staying']];
var NAV=[['home','Home','M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'],['plan','My Recovery Plan','M9 5h11M9 12h11M9 19h11M4 5l1 1 2-2M4 12l1 1 2-2M4 19l1 1 2-2'],['ask','My AI Assistant','M4 5h16v11H9l-5 4z'],['toolkit','My Toolkit','M3 8h18v12H3zM8 8V5h8v3'],['team','My Professionals','M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6M2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5']];
var SHORT={plan:'Plan',ask:'Ask AI',toolkit:'Toolkit',team:'Team',home:'Home'};

// ---------- facts and plan helpers
function F(){return D.facts||{}}
function role(){var r=F().role;return r==='Tenant'?'renter':r==='Landlord'?'landlord':r?'owner':''}
function rkey(){var r=role();return r==='renter'?'tenant':r==='landlord'?'landlord':'homeowner'}
function sOf(id){return (D.plan.steps||{})[id]||'open'}
function stage(n){return P.stages[n-1]}
function path(){return D.plan.path==='A'||D.plan.path==='B'?D.plan.path:'undecided'}
function pathName(p){return P.paths[p][role()==='renter'?'tenant':'owner']}
function stepsOf(n,p){return P.steps.filter(function(x){return x.stage===n&&(n<5||!p||x.path===p)})}
function core(){var p=path(),l=P.steps.filter(function(x){return x.stage<5});return p==='undecided'?l:l.concat(stepsOf(5,p))}
function counted(l){return l.filter(function(x){return sOf(x.id)!=='not_applicable'})}
function isDone(x){return sOf(x.id)==='done'}
function isOpen(x){var v=sOf(x.id);return v!=='done'&&v!=='not_applicable'}
function stitle(x){return x.title[rkey()]||x.title.homeowner}
function sguide(x){return x.guide[rkey()]||x.guide.homeowner}
function touched(){return Object.keys(D.plan.steps||{}).length>0}
function current(){if(D.plan.stage)return D.plan.stage;if(!touched()&&D.plan.suggested_stage)return D.plan.suggested_stage;var c=core();for(var n=1;n<=5;n++)if(c.some(function(x){return x.stage===n&&isOpen(x)}))return n;return 5}
function stageLabel(n){return 'Stage '+n+' of 5: '+stage(n).name}
function stageSteps(n){return n<5?stepsOf(n):(path()==='undecided'?[]:stepsOf(5,path()))}
function legacyHint(id){var L=D.plan.legacy||{},T=(P.legacy&&P.legacy.tasks)||{};return (L.completed||[]).filter(function(k){return T[k]&&T[k].step===id}).map(function(k){return T[k].t})}
function stateInfo(){var c=F().state;return c&&P.states[c]?P.states[c]:null}
function metro(){var st=stateInfo(),c=String(F().city||'').toLowerCase().replace(/[^a-z ]/g,'').trim().replace(/\s+/g,'-');if(c==='fort-worth')c='dallas';var k=st?st.slug+'/'+c:'';return P.metros[k]?{key:k,n:P.metros[k].n,pages:P.metros[k].pages}:null}
function daysSince(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return null;var n=Math.floor((Date.now()-new Date(d+'T12:00:00').getTime())/864e5);return n>=0?n:null}
/* one to three suggestions: steps you said you are working on or need help with, then urgent open steps in your stage, then the next open ones */
function nextSteps(){var cur=current(),c=core(),out=[],push=function(x){if(out.length<3&&out.indexOf(x)<0)out.push(x)};
  c.forEach(function(x){var v=sOf(x.id);if(v==='needs_help'||v==='in_progress')push(x)});
  c.forEach(function(x){if(x.stage===cur&&isOpen(x)&&/urgent/i.test(x.priority))push(x)});
  c.forEach(function(x){if(x.stage>=cur&&isOpen(x))push(x)});
  c.forEach(function(x){if(isOpen(x))push(x)});return out}
function teamCat(id){for(var i=0;i<P.team.length;i++)if(P.team[i].id===id)return P.team[i];return null}
function hired(){return String(F().hired_professionals||'').split(',').filter(Boolean)}
function reqFor(id){for(var i=0;i<D.requests.length;i++)if(D.requests[i].category===id)return D.requests[i];return null}
function card(t,c,id){var s=el('section','mr-card'+(c?' '+c:''));if(id)s.id=id;if(t)add(s,el('h2',null,t));return s}

// ---------- shell: sidebar on desktop, bottom bar on phones
function route(){var h=(location.hash||'#home').slice(1).split('/');var v=h[0];if(['home','plan','ask','toolkit','team','account'].indexOf(v)<0)v='home';return{v:v,arg:h[1]||''}}
function icon(d){var ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',d);s.appendChild(p);return s}
function shell(){
  root.textContent='';var r=route();
  var app=el('div','mr-app'),side=el('nav','mr-side'),main=el('div','mr-body'),bar=el('nav','mr-tabs');
  side.setAttribute('aria-label','My Fire Recovery');bar.setAttribute('aria-label','My Fire Recovery sections');
  var ul=el('ul'),ub=el('ul');
  NAV.forEach(function(n){[[ul,n[1]],[ub,SHORT[n[0]]]].forEach(function(pair){var li=el('li'),a=el('a');a.href='#'+n[0];add(a,icon(n[2]),el('span',null,pair[1]));if(r.v===n[0])a.setAttribute('aria-current','page');li.appendChild(a);pair[0].appendChild(li)})});
  side.appendChild(ul);
  var acc=el('a','mr-acct');acc.href='#account';acc.textContent=D.signed_in?'My account':'My details and sign-in';if(r.v==='account')acc.setAttribute('aria-current','page');side.appendChild(acc);
  bar.appendChild(ub);var am=el('a','mr-acct-m',D.signed_in?'My account':'My details and sign-in');am.href='#account';main.appendChild(am);add(app,side,main);add(root,app,bar);
  ({home:home,plan:planPage,ask:askPage,toolkit:toolkit,team:teamPage,account:accountPage})[r.v](main,r.arg);
  if(window.__mrFlash){var fl=el('p','mr-flash',window.__mrFlash);fl.setAttribute('role','alert');main.insertBefore(fl,main.firstChild);window.__mrFlash=''}
}
function h1(main,t,sub){add(main,el('h1',null,t));if(sub)main.appendChild(el('p','mr-sub',sub))}

// ---------- Home
function home(main){
  var f=F(),cur=current(),cs=stage(cur);
  h1(main,D.first_name?'Welcome back, '+String(D.first_name).split(' ')[0]+'.':'Welcome to My Fire Recovery.','Five stages. One step at a time.');
  var chips=el('p','mr-chips'),ds=daysSince(f.fire_date),st=stateInfo(),m=metro();
  if(ds!=null)add(chips,el('span',null,ds===0?'Your fire was today':ds===1?'1 day since your fire':ds+' days since your fire'));
  if(st)add(chips,el('span',null,(m?m.n+', ':'')+st.n));if(f.role)add(chips,el('span',null,ROLE_LABEL[f.role]||f.role));
  if(chips.childNodes.length)main.appendChild(chips);
  if(!f.role||!f.state)main.appendChild(quickForm(f));
  if(D.emergency){var em=card(null,'mr-alert');add(em,el('strong',null,'If anyone is in danger, call 911 first.'),el('p',null,'Need shelter, food or clothing tonight? The American Red Cross helps after a home fire at 1-800-733-2767, or dial 2-1-1.'));main.appendChild(em)}
  // progress
  var pc=card('Your recovery journey','mr-progress');main.appendChild(pc);
  add(pc,el('p','mr-phase',stageLabel(cur)),el('p',null,cs.q));
  if(!D.plan.stage&&D.plan.suggested_stage&&!touched())pc.appendChild(el('p','mr-n','Suggested from your earlier plan. Open My Recovery Plan to confirm the stage you are on.'));
  var c=counted(core());pc.appendChild(progress(c.filter(isDone).length,c.length));
  if(path()==='undecided')pc.appendChild(el('p','mr-n','Your 25 core steps include the five steps of the Stage 5 path you choose. Until then, 20 are counted.'));
  var dots=el('ol','mr-dots');dots.setAttribute('aria-label','The five recovery stages');P.stages.forEach(function(sx){var l=counted(stageSteps(sx.n)),k=l.filter(isDone).length,li=el('li'),a=el('a',null,String(sx.n));a.href='#plan';a.title=stageLabel(sx.n)+(l.length?': '+k+' of '+l.length+' done':'');a.setAttribute('aria-label',a.title);a.addEventListener('click',function(){planView=sx.n});li.className=(l.length&&k===l.length?'fin ':'')+(sx.n===cur?'cur':'');li.appendChild(a);dots.appendChild(li)});pc.appendChild(dots);
  // next steps
  var ns=card('My next steps','mr-next');main.appendChild(ns);
  var next=nextSteps();
  if(next.length)ns.appendChild(stepList(next,true));else ns.appendChild(el('p',null,path()==='undecided'?'You\u2019ve covered every step in Stages 1 to 4. Choose your Stage 5 path when you\u2019re ready.':'You\u2019ve covered every step in your plan. Well done.'));
  add(ns,add(el('p'),link('Continue My Recovery Plan','#plan','pill')));
  // AI
  var ai=card('What do you need help with today?','mr-ai');main.appendChild(ai);aiBox(ai,cs,2);
  // toolkit
  var tk=card('My Toolkit','mr-tk');main.appendChild(tk);tk.appendChild(toolGrid());
  // team
  var tm=card('My Professionals','mr-team');main.appendChild(tm);teamSummary(tm,cur);
  // one recommendation
  if(D.recommendation)main.appendChild(recCard(D.recommendation));
  // academy
  main.appendChild(academyCard(cs));
}
function progress(dn,all){var w=el('div','mr-prog'),bar=el('div','mr-bar'),fb=el('span');fb.style.width=(all?Math.round(dn*100/all):0)+'%';bar.appendChild(fb);
  bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(all));bar.setAttribute('aria-valuenow',String(dn));bar.setAttribute('aria-label','Core steps marked done');
  add(w,el('p',null,dn+' of '+all+' core steps marked done'),bar);return w}
/* each step: its status (chosen by the person), the role's wording, how-to link, details and any earlier-plan hint */
function stepList(steps,brief,preview){var ul=el('ul','mr-tasks mr-steps5');steps.forEach(function(x){var li=el('li'),id='s-'+x.id.replace('.','-'),box=el('div'),v=sOf(x.id);
    li.className='st-'+v;
    var lb=el('label',null,stitle(x));lb.htmlFor=id;add(box,el('p','mr-sid','Step '+x.id+(/urgent/i.test(x.priority)?' \u00b7 Urgent':'')),lb);
    if(!preview){var sel=el('select','mr-st');sel.id=id;(P.statuses||[]).forEach(function(o){var op=el('option',null,o[1]);op.value=o[0];if(o[0]===v)op.selected=true;sel.appendChild(op)});
      sel.addEventListener('change',function(){var b={set:{}};b.set[x.id]=sel.value;save(b,id)});box.appendChild(sel)}
    var row=el('p','mr-trow');if(x.href)row.appendChild(link('How to do this',x.href,'mr-how'));
    if(brief)row.appendChild(el('span','mr-tag',stageLabel(x.stage)));box.appendChild(row);
    if(!brief){var d=el('details'),sm=el('summary',null,'What this step involves');add(d,sm,el('p',null,sguide(x)));if(x.verifyLocal)d.appendChild(el('p','mr-n','Rules differ by state and city. Confirm the details with your local officials or a licensed professional.'));box.appendChild(d)}
    var lh=legacyHint(x.id);if(lh.length&&v!=='done')box.appendChild(el('p','mr-n mr-hint','In your earlier plan you checked: '+lh.slice(0,2).join('; ')+'. Mark this step done only if it is.'));
    li.appendChild(box);ul.appendChild(li)});return ul}

// ---------- Plan
function planPage(main){
  var cur=current();if(planView==null||planView<1||planView>5)planView=cur;
  h1(main,'My Recovery Plan','Five stages, one step at a time. Based on the House Fire Solutions 5-Stage Recovery Framework.');
  if(!F().role||!F().state)main.appendChild(quickForm(F()));
  var c=counted(core());main.appendChild(progress(c.filter(isDone).length,c.length));
  main.appendChild(el('p','mr-n','The stages often overlap. Safety, shelter and urgent deadlines come first, whatever stage you are in. Set each step\u2019s status yourself; nothing is marked done for you.'));
  if(role()==='renter')main.appendChild(el('p','mr-n','Your steps are written for renters. Repairing or selling the building is your landlord\u2019s decision, so your Stage 5 is about returning home or relocating.'));
  var nav=el('ol','mr-steps');nav.setAttribute('aria-label','The five recovery stages');
  P.stages.forEach(function(sx){var li=el('li'),b=el('button'),l=counted(stageSteps(sx.n)),k=l.filter(isDone).length;b.type='button';
    add(b,el('i',null,l.length&&k===l.length?'\u2713':String(sx.n)),el('span',null,sx.name),el('small',null,l.length?k+' of '+l.length:(sx.n===5?'Choose a path':'')));
    var cls=[];if(sx.n===planView){cls.push('on');b.setAttribute('aria-current','step')}if(sx.n===D.plan.stage)cls.push('cur');if(l.length&&k===l.length)cls.push('fin');li.className=cls.join(' ');
    b.setAttribute('aria-label',stageLabel(sx.n)+(l.length?', '+k+' of '+l.length+' marked done':''));
    b.addEventListener('click',function(){planView=sx.n;shell();var p=document.getElementById('step');if(p)p.focus()});li.appendChild(b);nav.appendChild(li)});
  main.appendChild(nav);
  var sx=stage(planView),pn=el('section','mr-panel');pn.id='step';pn.tabIndex=-1;main.appendChild(pn);
  add(pn,el('h2',null,stageLabel(sx.n)),el('p','mr-sub',sx.q),el('p',null,sx.goal));
  if(D.plan.stage!==sx.n)pn.appendChild(btn('This is the stage I\u2019m on now','mr-link',function(){save({stage:sx.n})}));
  else pn.appendChild(el('p','mr-n mr-here','You told us this is the stage you\u2019re on.'));
  if(sx.n<5)pn.appendChild(stepList(stepsOf(sx.n)));
  else{var p=path(),pc=el('fieldset','mr-path');add(pc,el('legend',null,role()==='renter'?'Your Stage 5 path: return home or relocate?':'Your Stage 5 path: restore or sell?'));
    [['A','5A '+pathName('A')],['B','5B '+pathName('B')],['undecided','Still deciding']].forEach(function(o){var w=el('label','mr-ck'),i=el('input');i.type='radio';i.name='mr-path';i.value=o[0];i.checked=p===o[0];i.addEventListener('change',function(){if(i.checked)save({path:o[0]})});add(w,i,el('span',null,o[1]));pc.appendChild(w)});
    pn.appendChild(pc);
    if(p==='undecided'){pn.appendChild(el('p','mr-n','Both paths are shown as a preview and are not counted until you choose. You can change your mind if new facts come up.'));
      ['A','B'].forEach(function(k){add(pn,el('h3',null,'Path 5'+k+': '+pathName(k)));pn.appendChild(stepList(stepsOf(5,k),false,true))})}
    else{pn.appendChild(stepList(stepsOf(5,p)));pn.appendChild(el('p','mr-n','The insurance claim can continue on either path.'))}}
  var st=stateInfo(),m=metro(),more=el('p','mr-more'),topic=sx.n===5&&path()==='B'&&role()!=='renter'&&sx.topicB?sx.topicB:sx.topic;
  if(m&&m.pages.indexOf(topic)>-1)add(more,link('Local help in '+m.n+' for this stage','/'+m.key+'/'+topic+'/'));
  if(st&&st.pages.indexOf(topic)>-1)add(more,link(st.n+' rules for this stage','/'+st.slug+'/'+topic+'/'));
  add(more,link('Explore '+stageLabel(sx.n),sx.hub),link('Ask the AI about this stage','#ask'));pn.appendChild(more);
  pn.appendChild(el('p','mr-n',sx.check));
  if(sx.n<5)pn.appendChild(btn('Look at Stage '+(sx.n+1)+': '+stage(sx.n+1).name,'pill',function(){planView=sx.n+1;shell();var q=document.getElementById('step');if(q)q.focus()}));
}

// ---------- AI assistant (uses the same limits as the rest of the site: 2 free questions, then 5 a day once your email is on file)
function aiBox(box,ph,nq){
  box.appendChild(el('p','mr-n','The assistant already knows the details you\u2019ve given us, your stage, the steps you\u2019ve marked and what you\u2019ve saved, so you don\u2019t have to explain again. General information only, not legal or insurance advice.'));
  var log=el('div','mr-chat');log.setAttribute('aria-live','polite');box.appendChild(log);
  chat.forEach(function(m){log.appendChild(bubble(m))});
  var qs=el('p','mr-chips mr-q');(ph&&ph.ask||[]).slice(0,nq).forEach(function(q){qs.appendChild(btn(q,'mr-chip',function(){ask(q)}))});box.appendChild(qs);
  var fm=el('form','mr-askf');fm.noValidate=true;var i=el('input');i.type='text';i.maxLength=500;i.setAttribute('aria-label','Your question');i.placeholder='Type your question';var b=el('button','pill','Ask');b.type='submit';add(fm,i,b);box.appendChild(fm);
  var t0=Date.now();
  fm.addEventListener('submit',function(e){e.preventDefault();ask(i.value)});
  function ask(q){q=String(q||'').trim();if(q.length<3||busy)return;busy=true;i.value='';var mq={who:'me',t:q},qb=bubble(mq);chat.push(mq);log.appendChild(qb);var wait=bubble({who:'ai',t:'Thinking\u2026'});log.appendChild(wait);
    track('ai_question_submitted');
    post('/api/ask',{q:q,page:'/my-recovery/',elapsed_ms:Math.max(2500,Date.now()-t0)}).then(function(j){busy=false;log.removeChild(wait);var m;
      if(j&&j.answer){m={who:'ai',t:j.answer,arts:j.articles||[],remaining:j.remaining,known:j.known,q:q};track('ai_answer_displayed')}
      else if(j&&j.locked)m={who:'ai',t:j.has_lead?(j.daily_limit?'You\u2019ve used today\u2019s '+j.per_day+' questions. Come back tomorrow, or book a free consultation to talk to a person.':'Question limit reached.'):'You\u2019ve used your free questions. Share your email once on the main assistant and you\u2019ll get '+j.per_day+' questions a day here.',lock:!j.has_lead};
      else m={who:'ai',t:(j&&j.error)||'The assistant is unavailable right now. Please try again in a moment.'};
      chat.push(m);log.appendChild(bubble(m));/* open at the start of the answer: question at the top, first line under it */if(window.HFSAnsTop)HFSAnsTop(qb);else qb.scrollIntoView({block:'start'})})}
}
function bubble(m){var d=el('div','mr-msg '+(m.who==='me'?'me':'ai'));if(m.who==='ai'&&m.q&&!m.lock){d.className+=' mr-ai-ans';d.setAttribute('data-q',String(m.q).slice(0,300))}/* journey.js adds the next step and callback option under finished answers */String(m.t).split('\n').forEach(function(line){if(line.trim())d.appendChild(el('p',null,line))});
  if(m.arts&&m.arts.length){var u=el('ul');m.arts.forEach(function(a){if(a&&a.u){var li=el('li');li.appendChild(link(a.t||a.u,a.u));u.appendChild(li)}});d.appendChild(u)}
  if(m.lock)d.appendChild(link('Unlock more questions','/#ask','mr-link'));
  if(m.who==='ai'&&typeof m.remaining==='number')d.appendChild(el('small',null,m.remaining+' question'+(m.remaining===1?'':'s')+' left'+(m.known?' today':'')));
  return d}
function askPage(main){var cs=stage(current());
  h1(main,'My AI Assistant','Ask anything about your recovery. Answers come first, then one next step.');
  var c=card(null,'mr-ai');main.appendChild(c);aiBox(c,cs,3);
  main.appendChild(el('p','mr-n','In an emergency, call 911. The assistant never shares your information, books paid services or changes your permissions.'))}

// ---------- Toolkit
function savedOf(fn){return D.saved.filter(fn)}
function toolGrid(){var g=el('ul','mr-grid'),tools=savedOf(function(r){return r.type==='tool-result'}),res=savedOf(function(r){return r.type!=='tool-result'}),appts=D.requests.filter(function(r){return r.appointment});
  [['saved','Saved Resources',res.length?res.length+' saved':'Nothing saved yet','#toolkit/saved'],
   ['estimates','My Estimates',tools.length?tools.length+' saved result'+(tools.length===1?'':'s'):'Save a calculator result','#toolkit/estimates'],
   ['expenses','My Expenses','Track every receipt','/tools/house-fire-emergency-expense-tracker/'],
   ['documents','My Documents','Coming once secure storage is ready','#toolkit/documents'],
   ['appointments','My Appointments',appts.length?appts.length+' requested':'None yet','#toolkit/appointments'],
   ['contacts','My Contacts','Your recovery contacts','#toolkit/contacts'],
   ['learning','My Learning',D.member?'Academy member':'Lessons and guides','#toolkit/learning'],
   ['tasks','My Steps',openCount()+' not done yet','#plan']].forEach(function(x){var li=el('li'),a=link('',x[3]);add(a,el('strong',null,x[1]),el('span',null,x[2]));li.appendChild(a);g.appendChild(li)});return g}
function openCount(){return core().filter(isOpen).length}
function toolkit(main,arg){
  h1(main,'My Toolkit','Everything you\u2019ve saved, in one place.');
  if(!arg){main.appendChild(toolGrid());return}
  main.appendChild(add(el('p'),link('\u2190 All tools','#toolkit','mr-link')));
  var c=card(null);main.appendChild(c);
  if(arg==='saved'||arg==='estimates'){var est=arg==='estimates',items=savedOf(function(r){return est?r.type==='tool-result':r.type!=='tool-result'});add(c,el('h2',null,est?'My Estimates':'Saved Resources'));
    if(!items.length)c.appendChild(el('p',null,est?'Use a calculator such as the claim payout estimator and choose \u201cSave to My Fire Recovery\u201d to keep the result here.':'Use \u201cSave to My Fire Recovery\u201d on any guide, checklist or tool to keep it here.'));
    else{var u=el('ul','mr-saved');items.forEach(function(r){var li=el('li'),href=r.id.charAt(0)==='/'?r.id:'/'+r.id,name=r.title||href.replace(/^\/|\/$/g,'').replace(/.*\//,'').replace(/-/g,' ');add(li,link(name,href));
      if(r.outputs&&typeof r.outputs==='object')li.appendChild(el('small',null,Object.keys(r.outputs).slice(0,4).map(function(k){return k+': '+r.outputs[k]}).join(' \u00b7 ')));
      li.appendChild(el('small',null,'Saved '+String(r.saved_at||'').slice(0,10)));
      var rb=btn('Remove','mr-x',function(){post('/api/save',{resource_id:r.id,remove:true}).then(function(){nocache();load()})});rb.setAttribute('aria-label','Remove '+name);li.appendChild(rb);u.appendChild(li)});c.appendChild(u)}
    if(est)add(c,add(el('p'),link('Open the claim payout estimator','/tools/fire-insurance-claim-payout-estimator/','mr-link')))}
  else if(arg==='documents'){add(c,el('h2',null,'My Documents'),el('p',null,'Uploading photos, policies and receipts is not available yet. We will only add it once storage is encrypted and access is limited to you, so for now we never ask you to upload sensitive records.'),el('p',null,'Until then, keep originals in a cloud folder you control and follow the binder checklist.'),add(el('p'),link('Build a fire recovery binder','/checklist/build-fire-recovery-binder/','mr-link')))}
  else if(arg==='appointments'){add(c,el('h2',null,'My Appointments'));var ap=D.requests;if(!ap.length)c.appendChild(el('p',null,'You haven\u2019t asked for an introduction or appointment yet.'));else c.appendChild(reqList(ap));add(c,add(el('p'),link('Book a free 30-minute consultation','/assessment/?offer=consultation','mr-link')))}
  else if(arg==='contacts'){add(c,el('h2',null,'My Contacts'),el('p',null,'Saving your adjuster, contractor and lender contacts here is coming in a later update. For now, the guide\u2019s local directory worksheet lists who to write down: your claim number, adjuster, fire department incident number, loan servicer\u2019s loss draft line, building department, county assessor and utilities.'),add(el('p'),link('Who to call after a house fire','/checklist/who-call-immediately-after-house-fire/','mr-link')))}
  else if(arg==='learning'){add(c,el('h2',null,'My Learning'));c.appendChild(academyBody(null));var gl=savedOf(function(r){return r.type==='guide'||r.type==='checklist'});if(gl.length)add(c,el('p',null,'You have '+gl.length+' saved guide'+(gl.length===1?'':'s')+' and checklist'+(gl.length===1?'':'s')+' in Saved Resources.'))}
  else location.hash='#toolkit';
}

// ---------- Recovery Team
function reqList(list){var u=el('ul','mr-reqs');list.forEach(function(r){var c=teamCat(r.category),li=el('li');add(li,el('strong',null,c?c.n:String(r.category).replace(/-/g,' ')),el('span',null,'Status: '+String(r.status||'requested').replace(/-/g,' ')+(r.appointment?' \u00b7 appointment '+String(r.appointment).replace(/-/g,' '):'')+' \u00b7 sent '+String(r.created_at||'').slice(0,10)));u.appendChild(li)});return u}
function relevant(n){return P.team.filter(function(c){return (c.stages||[]).indexOf(n)>-1&&!(c.owner&&role()==='renter')})}
function teamSummary(box,stageN){
  var h=hired(),reqs=D.requests;
  if(reqs.length){box.appendChild(el('p',null,'Your requests:'));box.appendChild(reqList(reqs))}
  if(h.length)box.appendChild(el('p',null,'Working with: '+h.map(function(id){var c=teamCat(id);return c?c.n.toLowerCase():id}).join(', ')+'.'));
  var miss=relevant(stageN).filter(function(c){return h.indexOf(c.id)<0&&!reqFor(c.id)});
  if(miss.length)box.appendChild(el('p',null,'Help that often matters at this stage: '+miss.map(function(c){return c.n.toLowerCase()}).join(', ')+'.'));
  if(!D.texas)box.appendChild(el('p','mr-n','Our Trusted Recovery Network is in Texas for now. Wherever you are, we\u2019ll point you to free public resources and how to check any professional.'));
  add(box,add(el('p'),link('See my recovery team','#team','pill')))}
function teamPage(main,arg){
  h1(main,'My Professionals','The professionals helping you, and the help you may still need.');
  if(arg&&teamCat(arg))return teamForm(main,teamCat(arg));
  if(D.requests.length){var rc=card('Your requests');rc.appendChild(reqList(D.requests));main.appendChild(rc)}
  if(!D.texas){var out=card('Outside Texas','mr-n2');add(out,el('p',null,'Our Trusted Recovery Network only covers Texas right now, so we can\u2019t introduce professionals where you are. These free public resources work anywhere:'));
    var u=el('ul');[['Your state Department of Insurance (find it at naic.org): claim questions, complaints and public adjuster license checks.'],['Your state contractor license lookup: search your state name plus \u201ccontractor license lookup\u201d before any site visit.'],['Dial 2-1-1 for local emergency funds, housing help and legal aid referrals.'],['American Red Cross: 1-800-733-2767 for emergency shelter, food and clothing.']].forEach(function(x){u.appendChild(el('li',null,x[0]))});out.appendChild(u);
    var st=stateInfo();if(st&&st.pages.length)add(out,add(el('p'),link(st.n+' fire recovery rules','/'+st.slug+'/','mr-link')));main.appendChild(out)}
  var h=hired();
  P.team.forEach(function(c){if(c.owner&&role()==='renter')return;var s=card(c.n,'mr-cat');add(s,el('p',null,c.d));var r=reqFor(c.id);
    if(r)s.appendChild(el('p','mr-n mr-ok','Requested \u00b7 status: '+String(r.status).replace(/-/g,' ')));
    else if(h.indexOf(c.id)>-1)s.appendChild(el('p','mr-n mr-ok','You told us you already have one.'));
    var row=el('p','mr-acts');
    if(!r&&h.indexOf(c.id)<0){
      if(D.texas&&c.intro&&D.team_intro.indexOf(c.id)>-1)row.appendChild(link('Ask for an introduction','#team/'+c.id,'pill'));
      else if(D.texas)row.appendChild(link('Talk to our team (free consultation)','/assessment/?offer=consultation','mr-link'));}
    row.appendChild(btn(h.indexOf(c.id)>-1?'I don\u2019t have one':'I already have one','mr-mini',function(){var x=hired(),i=x.indexOf(c.id);if(i>-1)x.splice(i,1);else x.push(c.id);post('/api/profile',{facts:{hired_professionals:x.join(',')}}).then(function(j){if(j&&j.facts){D.facts=j.facts;nocache();shell()}})}));
    s.appendChild(row);
    if(D.texas&&c.intro)s.appendChild(el('p','mr-disc','How we are paid: '+c.paid));
    main.appendChild(s)});
  main.appendChild(add(el('p','mr-n'),link('Read our full partner disclosure',P.disclosure||'/partner-disclosure/')))}
function teamForm(main,c){
  main.appendChild(add(el('p'),link('\u2190 My Recovery Team','#team','mr-link')));
  var s=card('Ask for an introduction: '+c.n.toLowerCase());main.appendChild(s);
  if(!D.texas){add(s,el('p',null,'This is only available in Texas right now.'));return}
  if(!(c.intro&&D.team_intro.indexOf(c.id)>-1)){add(s,el('p',null,'We\u2019re not making introductions in this category yet. Our team can talk it through with you for free.'),add(el('p'),link('Book a free consultation','/assessment/?offer=consultation','pill')));return}
  var f=F(),miss=['name','phone','email','address'].filter(function(k){return!f[k]});if(!f.zip&&!f.state)miss.push('zip');
  s.appendChild(el('p',null,'We\u2019ll use what you\u2019ve already told us, so you only fill in what\u2019s missing.'));
  var known=['name','phone','email','address'].filter(function(k){return f[k]});
  if(known.length||f.role||f.fire_date){var dl=el('dl','mr-d');known.forEach(function(k){add(dl,el('dt',null,CONTACT[k]),el('dd',null,f[k]))});if(f.role)add(dl,el('dt',null,'You are a'),el('dd',null,ROLE_LABEL[f.role]||f.role));if(f.zip||f.state)add(dl,el('dt',null,'Location'),el('dd',null,[f.city,f.state,f.zip].filter(Boolean).join(', ')));if(f.fire_date)add(dl,el('dt',null,'Fire date'),el('dd',null,f.fire_date));s.appendChild(dl);
    s.appendChild(add(el('p','mr-n'),el('span',null,'Something wrong? '),link('Update your details','#account')))}
  var fm=el('form','mr-form');fm.noValidate=true;var inp={};
  var LBL={name:'Your name',phone:'Phone',email:'Email',address:'Property address',zip:'Property ZIP code'};
  miss.forEach(function(k){var i=el('input');i.name=k;i.type=k==='email'?'email':k==='phone'?'tel':'text';if(k==='zip'){i.inputMode='numeric';i.maxLength=5}i.autocomplete={name:'given-name',phone:'tel',email:'email',address:'street-address',zip:'postal-code'}[k];inp[k]=i;fm.appendChild(field(LBL[k],i))});
  var nqh=el('div','mr-wide');fm.appendChild(nqh);var nq=window.HFSNeeds?HFSNeeds.mount(nqh,'tm'):null;/* the standard 'How Can We Help You Right Now?' question */
  var need=el('textarea');need.maxLength=300;need.rows=3;var nf=field('Anything else we should know? (optional)',need);nf.className+=' mr-wide';fm.appendChild(nf);
  var when=select('when',[['Weekday mornings','Weekday mornings'],['Weekday afternoons','Weekday afternoons'],['Evenings','Evenings'],['Weekends','Weekends'],['As soon as possible','As soon as possible']],'','Any time');fm.appendChild(field('Best time to reach you',when));
  var hp=el('input');hp.name='company_website';hp.tabIndex=-1;hp.autocomplete='off';hp.className='mr-hp';hp.setAttribute('aria-hidden','true');fm.appendChild(hp);
  function box(txt){var w=el('label','mr-ck'),i=el('input');i.type='checkbox';add(w,i,el('span',null,txt));fm.appendChild(w);return i}
  var c1=box('House Fire Solutions may contact me by phone, text or email about this request.');
  var c2=box('Share my request and the details above with '+({restoration:'a fire restoration contractor','rebuilding':'a rebuilding contractor','home-buyer':'a fire-damaged home buyer'}[c.id]||'a professional')+' in the House Fire Solutions network.');
  fm.appendChild(el('p','mr-disc','How we are paid: '+c.paid+' You don\u2019t have to hire anyone, and you can ask us to stop at any time.'));
  var b=el('button','pill','Send my request');b.type='submit';var msg=el('p','mr-n');msg.setAttribute('role','status');msg.tabIndex=-1;add(fm,b,msg);s.appendChild(fm);oneAtATime(fm);
  fm.addEventListener('submit',function(e){e.preventDefault();msg.textContent='';
    var nr=nq?HFSNeeds.validate(nq):{ok:true,needs:null};if(!nr.ok)return;
    if(!c1.checked||!c2.checked){msg.textContent='Please tick both boxes. We never share your request without your permission.';msg.focus();return}
    var body={category:c.id,need:need.value,when:when.value,contact_ok:true,authorize:true,hp:hp.value,needs:nr.needs||undefined};for(var k in inp){var v=String(inp[k].value||'').trim();if(!v){msg.textContent='Please fill in '+LBL[k].toLowerCase()+'.';inp[k].focus();return}body[k]=v}
    if(body.zip&&!/^\d{5}$/.test(body.zip)){msg.textContent='Please enter a 5-digit ZIP code.';return}
    b.disabled=true;post('/api/team',body).then(function(j){b.disabled=false;
      if(j&&j.ok){track('referral_authorized',{service:c.id});nocache();window.__mrFlash=j.duplicate?'You already have a request for this with our team.':'Thank you. Your request is with our team, and we\u2019ll contact you to confirm the details.';location.hash='#team';load()}
      else if(j&&j.covered===false){window.__mrFlash='That address is outside our Texas coverage, so we can\u2019t make an introduction. Here are free resources that work anywhere.';load()}
      else{msg.textContent=(j&&j.error)||'That didn\u2019t send. Please try again.';msg.focus()}})})}

// ---------- One recommendation (paid status always shown)
function recCard(r){var s=card('Recommended for you','mr-rec mr-'+r.kind);add(s,el('h3',null,r.title),el('p',null,'Why: '+r.why));
  if(r.paid&&r.disclose){var dsc=r.disclose==='academy'?'Paid membership: '+(P.academy&&P.academy.price||'')+'':(teamCat(r.disclose)?'How we are paid: '+teamCat(r.disclose).paid:'');if(dsc)s.appendChild(el('p','mr-disc',dsc))}
  else if(r.kind!=='safety'&&r.kind!=='request')s.appendChild(el('p','mr-disc','Free. No one pays us for this suggestion.'));
  var row=el('p','mr-acts'),a=link(r.cta,r.href,'pill');a.addEventListener('click',function(){post('/api/rec',{id:r.id,action:'click'});if(r.event)track(r.event)});row.appendChild(a);
  if(r.kind!=='safety')row.appendChild(btn('Remind me later','mr-mini',function(){post('/api/rec',{id:r.id,action:'postpone'}).then(load)}));
  if(r.kind!=='safety'&&r.kind!=='request')row.appendChild(btn('Not interested','mr-mini',function(){post('/api/rec',{id:r.id,action:'dismiss'}).then(load)}));
  s.appendChild(row);if(!r._shown){r._shown=1;post('/api/rec',{id:r.id,action:'shown'})}return s}

// ---------- Academy (members get access, not a pitch)
function academyBody(ph){var w=el('div'),A=P.academy||{};
  if(D.member){add(w,el('p',null,'You\u2019re a Fire Recovery Academy member.'+(ph?' Lessons for Stage '+ph.n+', '+ph.name+', are in the Academy.':'')),add(el('p'),link('Open the Academy',A.url,'pill')))}
  else{add(w,el('p',null,'Step-by-step video lessons, community support and AI-powered recovery help, so you understand your options before you decide.'),el('p','mr-disc','Paid membership: '+(A.price||'')),add(el('p'),link('Learn about the Academy',A.page||'/services/fire-recovery-community/','mr-link')));
    w.appendChild(el('p','mr-n','Already a member? Sign in on Skool to open your lessons. Your membership is not linked to this dashboard yet.'))}
  return w}
function academyCard(ph){var s=card('Fire Recovery Academy','mr-acad');s.appendChild(academyBody(ph));return s}

// ---------- forms shared by several sections
function select(name,opts,val,blank){var s=el('select');s.name=name;var o0=el('option',null,blank||'Choose\u2026');o0.value='';s.appendChild(o0);
  opts.forEach(function(o){var op=el('option',null,o[1]);op.value=o[0];if(o[0]===val)op.selected=true;s.appendChild(op)});
  if(val&&!opts.some(function(o){return o[0]===val})){var op2=el('option',null,val);op2.value=val;op2.selected=true;s.appendChild(op2)}return s}
function stateOpts(){return Object.keys(P.states).map(function(c){return[c,P.states[c].n]}).sort(function(a,b){return a[1]<b[1]?-1:1})}
function roleOpts(){return[['Homeowner','Homeowner'],['Tenant','Renter'],['Landlord','Landlord']]}
function field(lbl,input){var w=el('label','mr-fld');add(w,el('span',null,lbl),input);return w}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
/* phones: one question at a time (mobile-quiz.js), once the form is on the page */
function oneAtATime(fm){setTimeout(function(){if(window.HFSMQ&&fm.isConnected)HFSMQ.attach(fm)},0)}
function quickForm(f){var fm=el('form','mr-quick');fm.noValidate=true;
  add(fm,el('p',null,'Answer three quick questions and we\u2019ll fit your plan to your situation.'));
  var r=select('role',roleOpts(),f.role),s=select('state',stateOpts(),f.state),d=el('input');d.type='date';d.name='fire_date';d.max=today();if(f.fire_date)d.value=f.fire_date;
  add(fm,field('Are you a homeowner, renter or landlord?',r),field('Which state was the fire in?',s),field('When was the fire? (optional)',d));
  var b=el('button','pill','Personalize my plan');b.type='submit';var msg=el('p','mr-n');msg.setAttribute('role','status');add(fm,b,msg);oneAtATime(fm);
  fm.addEventListener('submit',function(e){e.preventDefault();var x={};if(r.value)x.role=r.value;if(s.value)x.state=s.value;if(d.value){if(d.value>today()){msg.textContent='The fire date can\u2019t be in the future.';return}x.fire_date=d.value}
    if(!Object.keys(x).length){msg.textContent='Choose at least one answer.';return}
    post('/api/profile',{facts:x}).then(function(j){if(!j||j.error){msg.textContent=(j&&j.error)||'That didn\u2019t save. Please try again.';return}planView=null;nocache();track('plan_generated');load()})});
  return fm}
function accountPage(main){h1(main,D.signed_in?'My account':'My details and sign-in');main.appendChild(details(F()));main.appendChild(account())}
function details(f){var s=card('Your details');s.id='details';
  s.appendChild(el('p',null,'These help us and the assistant give advice that fits your situation. Change anything that\u2019s out of date, or clear a box to remove it.'));
  var fm=el('form','mr-form');fm.noValidate=true;var inputs={};
  FIELDS.forEach(function(x){var k=x[0],v=f[k]||'',i;
    if(k==='role')i=select(k,roleOpts(),v,'Not set');else if(k==='state')i=select(k,stateOpts(),v,'Not set');
    else if(OPTS[k])i=select(k,OPTS[k].map(function(o){return[o,o]}),v,'Not set');
    else{i=el('input');i.name=k;i.value=v;if(k==='fire_date'){i.type='date';i.max=today()}else if(k==='zip'){i.type='text';i.inputMode='numeric';i.maxLength=5;i.autocomplete='postal-code'}else{i.type='text';i.maxLength=60}}
    inputs[k]=i;fm.appendChild(field(x[1],i))});
  var b=el('button','pill','Save my details');b.type='submit';var msg=el('p','mr-n');msg.setAttribute('role','status');msg.tabIndex=-1;add(fm,b,msg);
  fm.addEventListener('submit',function(e){e.preventDefault();var set={},rem=[];FIELDS.forEach(function(x){var k=x[0],v=String(inputs[k].value||'').trim();if(v&&v!==(f[k]||''))set[k]=v;else if(!v&&f[k])rem.push(k)});
    if(set.zip&&!/^\d{5}$/.test(set.zip)){msg.textContent='Please enter a 5-digit ZIP code.';return}
    if(set.fire_date&&set.fire_date>today()){msg.textContent='The fire date can\u2019t be in the future.';return}
    if(!Object.keys(set).length&&!rem.length){msg.textContent='Nothing has changed.';return}
    post('/api/profile',{facts:set,remove:rem}).then(function(j){if(!j||j.error||!j.facts){msg.textContent=(j&&j.error)||'That didn\u2019t save. Please try again.';return}
      var bad=Object.keys(set).filter(function(k){return j.facts[k]!==set[k]});nocache();
      window.__mrFlash=bad.length?'Saved, except: '+bad.map(function(k){return FIELDS.filter(function(x){return x[0]===k})[0][1]}).join(', ')+'. Please check how it is written.':'Your details are saved.';load()})});
  s.appendChild(fm);
  var ck=Object.keys(CONTACT).filter(function(k){return f[k]});
  if(ck.length){add(s,el('h3',null,'Contact details from your forms'));var dl=el('dl','mr-d');ck.forEach(function(k){dl.appendChild(el('dt',null,CONTACT[k]));var dd=el('dd');dd.appendChild(el('span',null,f[k]));var rb=btn('Remove','mr-x',function(){post('/api/profile',{remove:[k]}).then(function(){nocache();load()})});rb.setAttribute('aria-label','Remove '+CONTACT[k]);dd.appendChild(rb);dl.appendChild(dd)});s.appendChild(dl);
    s.appendChild(el('p','mr-n','To change your contact details, send us a new request with the right details. Removing them here deletes them from this saved session. A request you already sent stays with our team; you can ask us to remove it using the contact details in our Privacy Policy.'))}
  return s}
function account(){var s=card(D.signed_in?'Your account':'Open your plan on another device');
  if(D.signed_in){s.appendChild(el('p',null,'You\u2019re signed in, so your plan and saved items follow you to any device where you sign in.'));s.appendChild(btn('Sign out','pill',function(){post('/api/auth/signout').then(function(){try{localStorage.removeItem('hfs_nav');sessionStorage.removeItem('hfs_s')}catch(e){}location.href='/my-recovery/'})}));
    s.appendChild(btn('Delete my account','mr-del',function(){if(confirm('Delete your account, your recovery plan and the details saved with it? This cannot be undone.'))post('/api/account/delete').then(function(j){alert(j.note||j.error||'Done.');location.href='/'})}))}
  else if(D.auth_enabled){s.appendChild(el('p',null,'Enter the email you used with us and we\u2019ll send you a one-time sign-in link. No password.'));var fm=el('form','mr-f');fm.noValidate=true;var i=el('input');i.type='email';i.autocomplete='email';i.setAttribute('aria-label','Email address');i.placeholder='Email address';var b=el('button','pill','Email me a link');b.type='submit';var m=el('p','mr-n');m.setAttribute('role','status');add(fm,i,b,m);var t0=Date.now();
    fm.addEventListener('submit',function(e){e.preventDefault();m.textContent='';post('/api/auth/request',{email:i.value,elapsed_ms:Date.now()-t0}).then(function(j){m.textContent=j.error?j.error:'If that email is on file, a sign-in link is on its way. It works once and expires in 15 minutes.'})});s.appendChild(fm)}
  else s.appendChild(el('p',null,'Your plan is saved in this browser. Signing in from other devices is coming soon. Until then, come back to this page on this device to pick up where you left off.'));
  return s}

// ---------- data
function save(b,focusId){if(busy)return;busy=true;post('/api/plan',b).then(function(j){busy=false;
  if(j&&j.plan){D.plan=j.plan;D.plan.steps=D.plan.steps||{};if(b.stage!=null)planView=b.stage;if(b.set&&Object.keys(b.set).some(function(k){return b.set[k]==='done'}))track('recovery_task_completed');var y=window.scrollY;
    if(b.set||b.stage!=null||b.path){post('/api/dashboard').then(function(d){if(d&&d.plan){D.recommendation=d.recommendation}shell();window.scrollTo(0,y);var c=focusId&&document.getElementById(focusId);if(c)c.focus()})}else{shell();window.scrollTo(0,y)}}
  else{window.__mrFlash='That didn\u2019t save. Please check your connection and try again.';load()}})}
function fail(){root.textContent='';add(root,el('h1',null,'My Fire Recovery'),el('p',null,'We couldn\u2019t load your plan right now. Please refresh the page in a moment.'))}
function load(){Promise.all([post('/api/dashboard'),P?Promise.resolve(P):fetch((document.getElementById('mr')&&document.getElementById('mr').getAttribute('data-plan'))||'/assets/recovery-plan.json').then(function(r){return r.json()})]).then(function(r){D=r[0]||{};P=r[1];
  if(D.error||!D.plan||!P||!P.stages||!P.steps)return fail();D.saved=D.saved||[];D.requests=D.requests||[];D.plan.steps=D.plan.steps||{};D.plan.legacy=D.plan.legacy||{};D.team_intro=D.team_intro||[];shell()}).catch(fail)}
window.addEventListener('hashchange',function(){if(D&&P){shell();window.scrollTo(0,0);var h=document.querySelector('.mr-body h1');if(h){h.tabIndex=-1;h.focus()}}});
var t=new URLSearchParams(location.search).get('t');
if(t&&/^[0-9a-f]{64}$/.test(t)){root.textContent='Signing you in\u2026';post('/api/auth/verify',{token:t}).then(function(j){history.replaceState(null,'','/my-recovery/');if(j&&j.ok)track('account_verified');else window.__mrFlash=(j&&j.error)||'That link did not work.';load()})}
else{load();track('dashboard_viewed')}
})();
