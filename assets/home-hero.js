/* Homepage hero cards (Homepage Hero Update brief, Dec 18 2026).
   - "Get Answers" opens the existing assistant: scrolls to it and puts the cursor in the question box. No second assistant.
   - Each card click is its own event; none of them creates a lead (leads only come from /api/lead form posts).
   - Navigation is ordinary links, so first-party attribution (attr.js) carries on to the next page as before. */
(function(){
  var hero=document.querySelector('.hh');if(!hero)return;
  function track(n,p){try{window.HFSS&&HFSS.track(n,p)}catch(e){}}
  hero.addEventListener('click',function(e){
    var el=e.target.closest&&e.target.closest('[data-hh]');if(!el)return;
    var k=el.getAttribute('data-hh'),dest=el.getAttribute('href')||'';
    if(k==='answers'){
      track('home_card_clicked',{item:'get-answers',placement:'home-hero'});
      var q=document.getElementById('homeq'),f=document.getElementById('homeform');
      if(f&&f.scrollIntoView)f.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});
      if(q)setTimeout(function(){q.focus({preventScroll:true})},250);
      return}
    if(k==='organized')track('plan_requested',{placement:'home-hero-card',dest:dest});
    else if(k==='help')track('home_card_clicked',{item:'get-the-right-help',placement:'home-hero',dest:dest});
    else if(/^stage-\d$/.test(k))track('stage_navigated',{step:k.slice(6),placement:'home-hero',dest:dest});
  });
  var cta=document.querySelector('[data-hh-cta]');
  if(cta)cta.addEventListener('click',function(){track('plan_requested',{placement:'home-hero-cta',dest:cta.getAttribute('href')||''})});
  // questions typed in the hero box are already tracked as ai_question_submitted (session.js), page "/"
})();
