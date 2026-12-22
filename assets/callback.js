/* "Prefer to speak with a real person?" callback request (Dec 18 addendum, section 6).
   No live calendar is connected, so this is a REQUEST: the visitor gives preferred times and our team confirms.
   Five steps: situation, how we can help (the standard needs question), contact + preferred time, permissions, request sent.
   Posts type "callback-request" to /api/lead (phone required, email optional, no address). attr.js adds attribution and an
   idempotent conversion ID. Asking for a callback is permission to call about this request only; marketing and sharing with
   a partner are separate, unticked and optional. */
(function(){
if(window.HFSCB)return;
var M=null,ctx={},step=0,done=false,T0=Date.now(),busy=false;
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function track(n,p){try{window.HFSS&&HFSS.track(n,p)}catch(e){}}
function $(s){return M.querySelector(s)}
function tz(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}}
var TZ=[['America/New_York','Eastern'],['America/Chicago','Central'],['America/Denver','Mountain'],['America/Phoenix','Arizona'],['America/Los_Angeles','Pacific'],['America/Anchorage','Alaska'],['Pacific/Honolulu','Hawaii']];
var TIMES=['As soon as possible','Weekday morning (9 am to 12 pm)','Weekday afternoon (12 to 5 pm)','Weekday evening (5 to 7 pm)','Saturday'];
function phoneOk(v){var d=String(v||'').replace(/\D/g,'');if(d.length===11&&d[0]==='1')d=d.slice(1);return d.length===10&&/^[2-9]\d{2}[2-9]/.test(d)}
function build(){
  M=document.createElement('div');M.className='cb';M.hidden=true;
  var f=(window.HFSS&&HFSS.state&&HFSS.state.facts)||{};
  var my=tz(),opts=TZ.map(function(z){return '<option value="'+z[0]+'"'+(z[0]===my?' selected':'')+'>'+z[1]+'</option>'}).join('')+(my&&!TZ.some(function(z){return z[0]===my})?'<option value="'+esc(my)+'" selected>'+esc(my)+'</option>':'');
  M.innerHTML='<div class="cb-box" role="dialog" aria-modal="true" aria-labelledby="cb-h"><button type="button" class="cb-x" aria-label="Close">&times;</button>'
  +'<form novalidate id="cb-f"><input type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;height:0;width:0;opacity:0">'
  /* 1 */+'<div class="cb-s" data-s="1"><p class="cb-step">Step 1 of 4</p><h2 id="cb-h">Request a Callback</h2><p class="cb-fine">Our team is here to help you understand your options and navigate your recovery. Tell us a little first so the right person calls.</p>'
  +'<div class="f"><label for="cb-sit">What happened?</label><select id="cb-sit"><option>A fire in my home</option><option>Smoke or water damage only</option><option>Helping a family member</option><option>Planning ahead</option></select></div>'
  +'<div class="f"><label for="cb-note">Anything you would like us to know before we call? (optional)</label><textarea id="cb-note" maxlength="600"></textarea></div></div>'
  /* 2 */+'<div class="cb-s" data-s="2" hidden><p class="cb-step">Step 2 of 4</p><div id="cb-nq"></div></div>'
  /* 3 */+'<div class="cb-s" data-s="3" hidden><p class="cb-step">Step 3 of 4</p><h2>How should we reach you?</h2>'
  +'<div class="cb-row"><div class="f"><label for="cb-n">First name</label><input type="text" id="cb-n" autocomplete="given-name" maxlength="60" value="'+esc(f.first_name||'')+'"></div>'
  +'<div class="f"><label for="cb-p">Phone</label><input type="tel" id="cb-p" autocomplete="tel" inputmode="tel" placeholder="(###) ###-####" maxlength="20"></div></div>'
  +'<div class="f"><label for="cb-e">Email (optional)</label><input type="email" id="cb-e" autocomplete="email" maxlength="120" placeholder="you@example.com"></div>'
  +'<div class="cb-row"><div class="f"><label for="cb-t">Best time for a call</label><select id="cb-t">'+TIMES.map(function(t){return '<option>'+t+'</option>'}).join('')+'</select></div>'
  +'<div class="f"><label for="cb-z">Your time zone</label><select id="cb-z">'+opts+'</select></div></div>'
  +'<div class="f"><label for="cb-d">Preferred day (optional)</label><input type="date" id="cb-d"></div></div>'
  /* 4 */+'<div class="cb-s" data-s="4" hidden><p class="cb-step">Step 4 of 4</p><h2>Your permission</h2>'
  +'<label class="cb-chk"><input type="checkbox" id="cb-ok"><span>Yes, House Fire Solutions may call or text me at the number I gave about this request. (Required)</span></label>'
  +'<label class="cb-chk"><input type="checkbox" id="cb-mk"><span>Also send me fire recovery tips and updates by email or text. (Optional. You can opt out at any time.)</span></label>'
  +'<label class="cb-chk"><input type="checkbox" id="cb-pt"><span>If it would help, you may share my request with a vetted Trusted Recovery Network partner where you have one. (Optional. Nothing is shared without this.)</span></label>'
  +'<p class="cb-fine">This is a request, not a booked appointment. Our team will contact you to confirm a time. Message and data rates may apply. <a href="/privacy-policy/" target="_blank" rel="noopener">Privacy</a></p></div>'
  /* 5 */+'<div class="cb-s" data-s="5" hidden><h2 tabindex="-1" id="cb-dh">Your callback request was sent</h2><p>Thank you<span id="cb-dn"></span>. Our team will contact you to confirm a time. It is not booked until we confirm it with you.</p>'
  +'<p class="cb-fine" id="cb-dt"></p><ul class="ns-alts" id="cb-routes" style="grid-template-columns:1fr;margin:12px 0"></ul>'
  +'<div class="cb-nav"><button type="button" class="ns-btn sec" data-cb="back">Back to where I was</button><a class="ns-btn" href="/guides/" data-cb="browse">Keep exploring guides</a></div></div>'
  +'<p class="cb-err" id="cb-er" role="alert"></p>'
  +'<div class="cb-nav" id="cb-nav"><button type="button" class="ns-btn sec" id="cb-bk">Back</button><button type="submit" class="ns-btn" id="cb-go">Continue</button></div>'
  +'</form><p class="cb-fine" style="margin:10px 0 0">No obligation. Recover at your own pace.</p></div>';
  document.body.appendChild(M);
  window.HFSNeeds&&HFSNeeds.mount($('#cb-nq'),'cb');
  $('.cb-x').onclick=close;M.addEventListener('click',function(e){if(e.target===M)close()});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&M&&!M.hidden)close()});
  $('#cb-bk').onclick=function(){if(step>1)show(step-1)};
  $('#cb-f').addEventListener('submit',function(e){e.preventDefault();e.stopImmediatePropagation();next()});
  M.querySelector('[data-cb="back"]').onclick=close;
}
function show(n){step=n;[].forEach.call(M.querySelectorAll('.cb-s'),function(s){s.hidden=+s.getAttribute('data-s')!==n});
  $('#cb-er').textContent='';$('#cb-nav').hidden=n===5;$('#cb-bk').style.visibility=n>1?'visible':'hidden';$('#cb-go').textContent=n===4?'Request a Callback':'Continue';
  var h=M.querySelector('.cb-s[data-s="'+n+'"] h2, .cb-s[data-s="'+n+'"] legend');var first=M.querySelector('.cb-s[data-s="'+n+'"] input:not([type=hidden]),.cb-s[data-s="'+n+'"] select');
  try{(n===5?$('#cb-dh'):first||h).focus()}catch(e){}
  [].forEach.call(M.querySelectorAll('#cb-nav .mq-b'),function(b){b.hidden=true});$('#cb-bk').classList.toggle('mq-hide',false);
  if(window.HFSMQ&&n<4){var cs=M.querySelector('.cb-s[data-s="'+n+'"]');if(cs.hfsMQ)cs.hfsMQ.refresh();else HFSMQ.attach(cs,{next:$('#cb-go'),back:$('#cb-bk'),err:$('#cb-er')})}
  if(n<5)track('callback_step',{step:String(n),source:ctx.source||''})}
function err(m,el){$('#cb-er').textContent=m;if(el)try{el.focus()}catch(e){}return false}
function check(n){
  if(n===2){var fs=$('#cb-nq .nq');var r=window.HFSNeeds?HFSNeeds.validate(fs):{ok:true};if(!r.ok)return false;HFSNeeds.hold(fs,'callback');return true}
  if(n===3){var nm=$('#cb-n').value.trim();if(!/^[A-Za-z][A-Za-z .'\-]{1,59}$/.test(nm))return err('Please enter your first name.',$('#cb-n'));
    if(!phoneOk($('#cb-p').value))return err('Please enter a 10-digit U.S. phone number so we can call you.',$('#cb-p'));
    var em=$('#cb-e').value.trim();if(em&&!/^[^@\s]+@[^@\s]+\.[A-Za-z]{2,}$/.test(em))return err('Please check your email, or leave it empty.',$('#cb-e'));
    var d=$('#cb-d').value;if(d&&d<new Date().toISOString().slice(0,10))return err('Please choose today or a later day.',$('#cb-d'));return true}
  if(n===4){if(!$('#cb-ok').checked)return err('Please confirm we may call you back about this request.',$('#cb-ok'));return true}
  return true}
function next(){if(busy)return;if(!check(step))return;if(step<4){show(step+1);return}send()}
function send(){busy=true;$('#cb-go').disabled=true;$('#cb-go').textContent='Sending…';
  var needs=window.HFSNeeds?HFSNeeds.value($('#cb-nq .nq')):[];
  var tzl=$('#cb-z').options[$('#cb-z').selectedIndex].text,when=$('#cb-t').value+($('#cb-d').value?' on '+$('#cb-d').value:'');
  var body={type:'callback-request',name:$('#cb-n').value.trim(),phone:$('#cb-p').value.trim(),email:$('#cb-e').value.trim(),situation:$('#cb-sit').value,
    needs:needs,consent:true,callback_ok:true,marketing_opt_in:$('#cb-mk').checked||undefined,placement:ctx.source||'callback',page:ctx.page||location.pathname,
    answers:{preferred_time:when,timezone:tzl+' ('+$('#cb-z').value+')',note:$('#cb-note').value.trim().slice(0,600),question:(ctx.question||'').slice(0,300),source:ctx.source||'',partner_share_permission:$('#cb-pt').checked?'yes':''},
    company_website:M.querySelector('[name=company_website]').value,elapsed_ms:Date.now()-T0};
  fetch('/api/lead',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  .then(function(r){return r.json().catch(function(){return {}}).then(function(j){return {ok:r.ok,j:j}})},function(){return {ok:false,j:{}}})
  .then(function(x){busy=false;$('#cb-go').disabled=false;
    if(!x.ok){$('#cb-go').textContent='Request a Callback';var m=(x.j&&x.j.error)||'We could not send that just now. Please try again in a moment.';err(m);if(x.j&&x.j.errors&&x.j.errors.needs)show(2);return}
    done=true;$('#cb-dn').textContent=', '+body.name;$('#cb-dt').textContent='You asked for: '+when+', '+tzl+' time.';
    var rt=(x.j&&x.j.routes)||[];$('#cb-routes').innerHTML=rt.length?rt.slice(0,3).map(function(r){return '<li><a href="'+esc(r.url)+'"><span class="ns-k">While you wait</span><b>'+esc(r.title)+'</b></a></li>'}).join(''):'';
    try{window.HFSNeeds&&HFSNeeds.remember(needs)}catch(e){}
    track('callback_completed',{source:ctx.source||'',placement:ctx.source||''});show(5)})}
function open(c){if(c&&/^(steve|ai)$/.test(c.source||'')&&window.HFSStartHere){HFSStartHere.callback(c);return}/* one request path: Start Here */ctx=c||{};if(!M)build();if(done){done=false;M.remove();M=null;build()}
  T0=Date.now();M.hidden=false;document.body.classList.add('cb-open');ctx.prev=document.activeElement;show(1);track('callback_started',{source:ctx.source||'',placement:ctx.source||''})}
function close(){if(!M||M.hidden)return;M.hidden=true;document.body.classList.remove('cb-open');if(!done)track('callback_abandoned',{step:String(step),source:ctx.source||''});try{ctx.prev&&ctx.prev.focus()}catch(e){}}
/* any link or button with data-callback opens it (e.g. "Request a Callback" in footers) */
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-callback]');if(!t)return;e.preventDefault();open({source:t.getAttribute('data-callback')||'link',page:location.pathname})});
window.HFSCB={open:open,close:close};
})();
