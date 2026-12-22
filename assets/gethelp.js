document.addEventListener('DOMContentLoaded',function(){
var D=window.GH,$=function(i){return document.getElementById(i)};
var RB=function(){return window.HFSV.RB},role='owner',ST0=$('gh-stage').innerHTML,st=$('gh-stage'),s2=$('gh-s2'),s3=$('gh-s3'),cards=[].slice.call(document.querySelectorAll('.gh-svc'));
var NAMES={consult:'Free 30-Minute Consultation',plan:'Next Steps Recovery Plan + Red Flags To Avoid',community:'Join The Community ($29/month, 7 days free)',team:'Concierge Recovery Program',adjuster:'Find A Public Adjuster / Maximize My Claim',rental:'Find A New Rental'};
function stages(){return role==='tenant'?D.tstages:D.stages}
function setRole(r){role=r;[].forEach.call(document.querySelectorAll('#gh-role .gh-goal'),function(x){x.classList.toggle('on',x.querySelector('input').checked)});
 st.innerHTML='<option value="">Select a stage…</option>'+Object.keys(stages()).map(function(k){return'<option value="'+k+'">'+stages()[k]+'</option>'}).join('');
 cards.forEach(function(c){var x=c.getAttribute('data-r'),show=x==='b'||(x==='t'&&r==='tenant')||(x==='o'&&r==='owner');c.style.display=show?'':'none';if(!show){c.querySelector('input').checked=false;c.classList.remove('on')}});
 $('gh-gs').innerHTML=r==='tenant'?window.GHT:window.GHO;bindGoals();
 $('gh-gl').textContent=r==='tenant'?'What is your goal?':'What is your goal with the property?';
 RB().setTenant('gh',document,r==='tenant');$('gh-ra').classList.toggle('gh-hide',r!=='tenant');$('gh-tn').classList.toggle('gh-hide',r!=='tenant');
 s2.classList.add('gh-hide');s3.classList.add('gh-hide');}
[].forEach.call(document.querySelectorAll('input[name=role]'),function(i){i.addEventListener('change',function(){setRole(i.value)})});
[].forEach.call(document.querySelectorAll('#gh-ins .gh-goal'),function(g){g.addEventListener('change',function(){[].forEach.call(document.querySelectorAll('#gh-ins .gh-goal'),function(x){x.classList.toggle('on',x.querySelector('input').checked)})})});
function render(){var k=st.value;if(!k){s2.classList.add('gh-hide');s3.classList.add('gh-hide');return}
 cards.forEach(function(c){c.querySelector('.how').textContent=D.svc[c.getAttribute('data-s')][k]});
 $('gh-sub').textContent=k==='other'?'Select every service you would like help with.':'Here is how each service can help at the "'+stages()[k]+'" stage. Select every one you want.';
 s2.classList.remove('gh-hide');s3.classList.remove('gh-hide')}
st.addEventListener('change',render);
cards.forEach(function(c){c.addEventListener('change',function(){c.classList.toggle('on',c.querySelector('input').checked)})});
function bindGoals(){[].forEach.call(document.querySelectorAll('#gh-gs .gh-goal'),function(g){g.addEventListener('change',function(){[].forEach.call(document.querySelectorAll('#gh-gs .gh-goal'),function(x){x.classList.toggle('on',x.querySelector('input').checked)})})})}bindGoals();
(function(){var c=$('gh-c'),l=c&&c.closest('label');if(l&&!$('gh-st'))l.insertAdjacentHTML('beforebegin',RB().stHtml('gh'))})();
(function(){var w=$('gh-tqw');w.classList.remove('gh-hide');w.innerHTML=RB().tenant('gh');RB().wire('gh',document)})();
setRole('owner');
var q=new URLSearchParams(location.search);
if(q.get('role')==='tenant'){document.querySelector('input[name=role][value=tenant]').checked=true;setRole('tenant')}
var qst=q.get('stage');/* five-stage framework (Dec 18, 2026): old stage links keep working */var LGS={first48:'s1',insurance:'s3',cleanup:'s1',rebuild:'s4'};if(qst&&!stages()[qst]&&LGS[qst])qst=LGS[qst];if(qst&&stages()[qst]){st.value=qst;render()}
(q.get('service')||'').split(',').forEach(function(s){var c=document.querySelector('.gh-svc[data-s="'+s+'"]');if(c){c.querySelector('input').checked=true;c.classList.add('on');if(!st.value){st.value='other';render()}}});
var d=$('gh-d');d.max=new Date().toISOString().slice(0,10);
document.querySelectorAll('input[type=tel]').forEach(function(){});
var p=$('gh-p');p.addEventListener('input',function(){var x=p.value.replace(/\D/g,'');if(x[0]==='1'&&x.length>10)x=x.slice(1);x=x.slice(0,10);p.value=x.length>6?'('+x.slice(0,3)+') '+x.slice(3,6)+'-'+x.slice(6):x.length>3?'('+x.slice(0,3)+') '+x.slice(3):x});
$('gh-form').addEventListener('submit',function(ev){ev.preventDefault();
 var er=$('gh-er'),V=window.HFSV,H=window.HFS||{};
 var sv=cards.filter(function(c){return c.querySelector('input').checked}).map(function(c){return c.getAttribute('data-s')});
 if(!st.value){er.textContent='Please choose what you need help with.';st.focus();return}
 if(!sv.length){er.textContent='Please select at least one service.';return}
 var v={name:$('gh-n').value,email:$('gh-e').value.trim(),phone:p.value,address:$('gh-a').value,consent:$('gh-c').checked};
 if(!v.name.trim()){er.textContent='Please enter your first name.';return}
 var rb=RB().get('gh',document,er,role==='tenant'?'Tenant':'Homeowner / Property Owner');if(!rb)return;
 if(!$('gh-d').value){er.textContent='Please enter when the fire happened (an estimate is fine).';return} var _t=new Date(),_ts=_t.getFullYear()+'-'+('0'+(_t.getMonth()+1)).slice(-2)+'-'+('0'+_t.getDate()).slice(-2);if($('gh-d').value>_ts){er.textContent='The fire date cannot be in the future. Please check the date.';$('gh-d').focus();return}
 var gl=document.querySelector('input[name=goal]:checked');
 if(!V.checkLead(v,er))return;
 if(!gl){er.textContent=role==='tenant'?'Please choose your goal.':'Please choose your goal with the property.';return}
 var data={type:'get-help',situation:$('gh-fd').value.trim().slice(0,1500),name:v.name.trim(),email:v.email,phone:v.phone,property_address:v.address.trim(),page:location.pathname,consent:true,
  role:role,new_rental_area:$('gh-rar').value.trim(),stage:stages()[st.value],services:sv.map(function(s){return NAMES[s]}).join('; '),fire_date:$('gh-d').value,goal:gl.value,asset:sv.join(','),
  answers:{role:role,new_rental_area:$('gh-rar').value.trim(),stage:stages()[st.value],services:sv,fire_date:$('gh-d').value,goal:gl.value,fire_details:$('gh-fd').value.trim().slice(0,1500),service_ideas:$('gh-sv').value.trim().slice(0,600)}};
 RB().fill(data,rb);var b=$('gh-go');b.disabled=true;
 V.post(H.form_action,data,function(ok,why){b.disabled=false;
  if(!ok){er.textContent=why==='verify'?'Please complete the security check.':'Something went wrong. Please try again.';return}
  $('gh-main').classList.add('gh-hide');$('gh-ok').classList.remove('gh-hide');
  var m=['Thank you. A member of our team will reach out soon.'];
  if(sv.indexOf('consult')>-1)m=['Thank you. We will contact you to schedule your free 30-minute consultation.'];
  $('gh-okp').textContent=m[0]+(sv.indexOf('community')>-1?' You can start your 7 day free trial of the community below.':'');
  if(sv.indexOf('community')>-1)$('gh-sk').classList.remove('gh-hide');
  window.scrollTo({top:0,behavior:'smooth'})})});
});
