/* House Fire Solutions global header behaviour (markup from tools/build_nav.js, styles in /assets/nav.css).
   - Dropdowns: click or tap toggles, hover opens on mouse devices, ArrowDown/ArrowUp/Home/End move through items, Escape closes and returns focus,
     clicking elsewhere or tabbing away closes. Mobile menu: accordions, Escape closes, focus returns to the menu button.
   - Visitor state comes from /api/session (via session.js when present): hn-auth = verified sign-in, hn-plan = has a recovery plan.
     The state is remembered in localStorage (two words, no personal data) so the head script can set it before the page paints.
   - Tracking: nav_interaction, sign_in_clicked and cta_clicked (placement header). Labels and destinations only, never personal data. */
(function(){
'use strict';
var root=document.documentElement,hdr=document.querySelector('header.hn');if(!hdr)return;
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
function track(name,props){props=props||{};
  if(window.HFSS&&window.HFSS.track)return window.HFSS.track(name,props);
  var d=JSON.stringify({name:name,page:location.pathname,props:props});
  try{if(navigator.sendBeacon){navigator.sendBeacon('/api/event',new Blob([d],{type:'application/json'}));return}}catch(e){}
  fetch('/api/event',{method:'POST',headers:{'Content-Type':'application/json'},body:d,keepalive:true}).catch(function(){})}
function state(){var c=[];if(root.classList.contains('hn-auth'))c.push('auth');if(root.classList.contains('hn-plan'))c.push('plan');return c.join('+')||'visitor'}

/* ---------- desktop dropdowns ---------- */
var open=null,hoverT=0,fine=window.matchMedia&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
function items(m){return $$('a,button',m).filter(function(x){return x.offsetParent!==null})}
function show(dd,focus){if(open&&open!==dd)hide(open);var b=dd.querySelector('.hn-btn'),m=dd.querySelector('.hn-menu');if(!b||!m)return;
  if(b.getAttribute('aria-expanded')!=='true'){b.setAttribute('aria-expanded','true');m.hidden=false;track('nav_interaction',{action:'open',menu:b.getAttribute('data-menu')||'',state:state()})}
  open=dd;if(focus){var it=items(m);if(it.length)(focus==='last'?it[it.length-1]:it[0]).focus()}}
function hide(dd,refocus){if(!dd)return;var b=dd.querySelector('.hn-btn'),m=dd.querySelector('.hn-menu');if(b)b.setAttribute('aria-expanded','false');if(m)m.hidden=true;if(open===dd)open=null;if(refocus&&b)b.focus()}
$$('.hn-dd',hdr).forEach(function(dd){
  var b=dd.querySelector('.hn-btn'),m=dd.querySelector('.hn-menu');if(!b||!m)return;
  b.addEventListener('click',function(){if(dd._hov){dd._hov=false;show(dd);return}/* a click right after hover-open keeps it open */if(b.getAttribute('aria-expanded')==='true')hide(dd);else show(dd)});
  b.addEventListener('keydown',function(e){if(e.key==='ArrowDown'){e.preventDefault();show(dd,'first')}else if(e.key==='ArrowUp'){e.preventDefault();show(dd,'last')}});
  m.addEventListener('keydown',function(e){var it=items(m),i=it.indexOf(document.activeElement);
    if(e.key==='ArrowDown'){e.preventDefault();it[(i+1)%it.length].focus()}
    else if(e.key==='ArrowUp'){e.preventDefault();it[(i-1+it.length)%it.length].focus()}
    else if(e.key==='Home'){e.preventDefault();it[0].focus()}
    else if(e.key==='End'){e.preventDefault();it[it.length-1].focus()}});
  dd.addEventListener('focusout',function(e){if(!dd.contains(e.relatedTarget))hide(dd)});
  if(fine){dd.addEventListener('mouseenter',function(){clearTimeout(hoverT);if(b.getAttribute('aria-expanded')!=='true')dd._hov=true;show(dd)});dd.addEventListener('mouseleave',function(){clearTimeout(hoverT);hoverT=setTimeout(function(){dd._hov=false;if(!dd.contains(document.activeElement))hide(dd)},180)})}
});
document.addEventListener('click',function(e){if(open&&!open.contains(e.target))hide(open)});

/* ---------- mobile menu ---------- */
var burger=hdr.querySelector('.hn-burger'),mob=document.getElementById('hn-mob');
function mobClose(refocus){if(!burger||!mob||mob.hidden)return;mob.hidden=true;burger.setAttribute('aria-expanded','false');burger.setAttribute('aria-label','Open menu');if(refocus)burger.focus()}
if(burger&&mob){
  burger.addEventListener('click',function(){var on=burger.getAttribute('aria-expanded')!=='true';mob.hidden=!on;burger.setAttribute('aria-expanded',on?'true':'false');burger.setAttribute('aria-label',on?'Close menu':'Open menu');
    if(on){track('nav_interaction',{action:'open',menu:'mobile',state:state()});var f=items(mob)[0];if(f)f.focus()}});
  $$('.hn-acc>button',mob).forEach(function(b){var sub=document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click',function(){var on=b.getAttribute('aria-expanded')!=='true';b.setAttribute('aria-expanded',on?'true':'false');if(sub)sub.hidden=!on;if(on)track('nav_interaction',{action:'open',menu:'mobile-'+(b.getAttribute('data-menu')||''),state:state()})})});
  window.addEventListener('resize',function(){if(window.innerWidth>960)mobClose(false)});
}
document.addEventListener('keydown',function(e){if(e.key!=='Escape')return;if(open){hide(open,true);return}if(mob&&!mob.hidden)mobClose(true)});

/* ---------- tracking and sign-out ---------- */
hdr.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a,button[data-signout]');if(!a)return;
  if(a.hasAttribute('data-signout')){e.preventDefault();track('nav_interaction',{action:'sign_out',state:state()});
    fetch('/api/auth/signout',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',credentials:'same-origin'}).catch(function(){}).then(function(){
      try{localStorage.removeItem('hfs_nav');sessionStorage.removeItem('hfs_s')}catch(x){}root.classList.remove('hn-auth');location.href='/'});return}
  var kind=a.getAttribute('data-nav')||'',label=((a.querySelector('.l')||a).textContent||'').replace(/\s+/g,' ').trim().slice(0,40),dest=(a.getAttribute('href')||'').split('#')[0].slice(0,80);
  if(/^cta-/.test(kind))track('cta_clicked',{cta:label,placement:'header',variant:kind,dest:dest,state:state()});
  else if(kind==='sign-in')track('sign_in_clicked',{placement:a.closest('#hn-mob')?'mobile-menu':'header'});
  else if(kind)track('nav_interaction',{action:'click',item:kind,dest:dest,state:state()});});

/* ---------- sidebar lead form: people we already know get a continuation card instead (form hidden by nav.css on html.hn-lead) ---------- */
function guideCard(f,lead){var g=document.getElementById('guide');if(!g)return;var c=document.getElementById('hn-known');
  if(!lead){if(c)c.hidden=true;return}
  if(!c){c=document.createElement('section');c.id='hn-known';c.className='card hn-known';c.setAttribute('aria-labelledby','hn-known-h');
    var h=document.createElement('h2');h.id='hn-known-h';var p=document.createElement('p');p.className='sub';p.textContent='We already have your details, so there is no need to fill this out again. Ask our team about your situation, or see where you are in the five recovery stages.';
    var a=document.createElement('a');a.className='pill';a.href='/get-help/';a.textContent='Request Help';a.setAttribute('data-nav','cta-request-help-sidebar');
    var q=document.createElement('p');q.className='hn-known-l';var l=document.createElement('a');l.href='/recovery/';l.textContent='See the five recovery stages';q.appendChild(l);
    c.appendChild(h);c.appendChild(p);c.appendChild(a);c.appendChild(q);g.parentNode.insertBefore(c,g);
    a.addEventListener('click',function(){track('cta_clicked',{cta:'Request Help',placement:'sidebar',state:state()})})}
  var n=String(f.first_name||f.name||'').split(' ')[0].slice(0,40);c.querySelector('h2').textContent=n?'Welcome back, '+n:'Welcome back';c.hidden=false}

/* ---------- visitor state ---------- */
function apply(S){if(!S||S.error)return;var f=S.facts||{},plan=!!(S.has_plan||(f.role&&f.state)),auth=!!S.signed_in,lead=!!(S.has_lead||auth);
  root.classList.toggle('hn-plan',plan);root.classList.toggle('hn-auth',auth);root.classList.toggle('hn-lead',lead);guideCard(f,lead);
  var v=(auth?'hn-auth ':'')+(plan?'hn-plan ':'')+(lead?'hn-lead':'');try{if(v.trim())localStorage.setItem('hfs_nav',v.trim());else localStorage.removeItem('hfs_nav')}catch(e){}}
if(root.classList.contains('hn-lead'))guideCard({},true);/* remembered from last visit: show the card at once, name filled in when the session arrives */
document.addEventListener('hfs:session',function(e){apply(e.detail)});
if(window.HFSS&&window.HFSS.ready)apply(window.HFSS.state);
else if(!document.querySelector('script[src*="/assets/session.js"]'))
  fetch('/api/session',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}',credentials:'same-origin'}).then(function(r){return r.json()}).then(apply).catch(function(){});
})();
