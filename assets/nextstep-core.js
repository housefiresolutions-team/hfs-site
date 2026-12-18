/* HFS Next Best Step: shared, deterministic recommendation rules (Dec 18 addendum, section 2).
   One file for every surface: tools/build_nextstep.js (static, crawlable default links in each page),
   the browser (journey.js: personalizes with what this visitor already used and their saved location),
   and later the portal (load /assets/resources.json + this file, or call the same rules server-side).
   Rules only pick from the published inventory (/assets/resources.json); they never make up links.
   "phase" means the five-stage framework stage: 1 Stabilize, 2 Document Evidence, 3 Insurance Claim, 4 Compare Options, 5 Restore or Sell. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.HFSNext = factory();
})(this, function () {
  /* Five-stage framework v2 (Dec 18, 2026; tools/stage_registry.js). The "phase" field of a resource or context is the
     STAGE number 1-5 (0 or null = not known / cross-stage). Old 0-8 course phases are no longer used. */
  var PHASES = ['', 'Stabilize', 'Document Evidence', 'Insurance Claim', 'Compare Options', 'Restore or Sell'];
  /* descriptive action labels by stage: what the next step helps the person do (not "Start Here") */
  var ACTION = ['Find My Next Step', 'Plan My First Steps', 'Prepare My Claim Documentation', 'Strengthen My Insurance Claim',
    'Compare My Options', 'Carry Out My Recovery Choice'];
  /* which state topic page covers each stage (state pages: /<state>/<topic>/); Stage 5 selling uses the sale page */
  var STAGE_OF = ['after-a-house-fire', 'after-a-house-fire', 'get-fire-department-report', 'fire-insurance-claim', 'repair-or-sell',
    'fire-restoration-contractors'];
  var LEARN = { guide: 1, question: 1 }, DO = { checklist: 1, tool: 1 };
  function has(a, x) { return !!a && a.indexOf(x) > -1; }
  function shared(a, b) { var n = 0; (a || []).forEach(function (x) { if (has(b, x)) n++; }); return n; }
  function audienceOk(r, aud) { if (!r.a || !r.a.length || !aud) return true; return has(r.a, aud) || (aud === 'owner' && has(r.a, 'landlord')); }
  /* renter- or landlord-only resources are a poor guess when we do not know who is reading */
  function audienceGuess(r, aud) { return (!aud && r.a && r.a.length) ? -35 : 0; }
  /* score one candidate for a context. Higher is better; -1 means never show it. */
  function score(r, c) {
    if (r.id === c.id || (c.used && c.used[r.id])) return -1;
    if (r.cost !== 'free' || r.acct) return -1;                         // free, public resources only
    if (!audienceOk(r, c.aud)) return -1;
    if (!(LEARN[r.type] || DO[r.type])) return -1;                       // state/city pages are added as the local option
    var s = audienceGuess(r, c.aud), p = c.phase;
    if (p != null && r.p != null) { if (r.p === p) s += 30; else if (r.p === p + 1) s += 22; else if (r.p === p - 1) s += 6; else if (Math.abs(r.p - p) > 2) s -= 12; }
    s += Math.min(2, shared(r.t, c.topics)) * 10;
    if (c.type && LEARN[c.type] && DO[r.type]) s += 14;                   // after reading, something to do
    if (c.type && DO[c.type] && LEARN[r.type]) s += 6;
    if (c.safety && has(r.t, 'safety')) s += 40;                          // safety before everything else
    if (has(r.t, 'causes') && !has(c.topics, 'causes')) s -= 30;
    if (has(r.t, 'insurer') && !has(c.topics, 'insurer')) s -= 25;          // one insurer's guide only helps that insurer's customers          // prevention pieces do not help someone already recovering
    if (r.k) s += 3;                                                      // downloadable checklists are useful to keep
    if (c.cats && shared(r.t, c.cats)) s += 8;
    return s;
  }
  /* inv: {resources:[...], states:{slug:{n,stages:[...]}}}; c: context. Returns {primary, alts[<=3]} of resource objects. */
  function recommend(inv, c) {
    c = c || {};
    var list = inv.resources.map(function (r) { return { r: r, s: score(r, c) }; }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s || (a.r.id < b.r.id ? -1 : 1); });
    var primary = c.primary || (list[0] && list[0].r) || null, alts = [], types = {};
    if (primary) types[primary.type] = 1;
    /* a local step page when we know the state and it exists */
    var st = c.state && inv.states && inv.states[c.state];
    if (st && c.phase != null) {
      var stage = (c.phase === 5 && (has(c.topics, 'selling') || c.branch === 'B')) ? 'sell-fire-damaged-house' : STAGE_OF[c.phase], u = '/' + c.state + '/' + stage + '/';
      if (has(st.stages, stage) && u !== c.id && !(c.used && c.used[u])) alts.push({ id: u, type: 'state-step', title: st.n + ': ' + st.labels[stage], d: 'The rules and contacts for this step in ' + st.n + '.', p: c.phase });
    }
    /* pass 1: the best of each kind not shown yet (variety); pass 2: the best of what is left */
    var pid = primary && primary.id, pool = list.map(function (x) { return x.r; }).filter(function (r) { return r.id !== pid; });
    pool.forEach(function (r) { if (alts.length < 3 && !types[r.type]) { alts.push(r); types[r.type] = 1; } });
    pool.forEach(function (r) { if (alts.length < 3 && alts.indexOf(r) < 0) alts.push(r); });
    return { primary: primary, alts: alts.slice(0, 3), action: ACTION[(primary && primary.p ? primary.p : (c.phase || 0))] || ACTION[0] };
  }
  /* AI answers: map a question to a STAGE (1-5) and topics with the same keyword rules used to tag the inventory.
     Safety and shelter win first: the framework never makes someone wait for a later stage to be safe. */
  var RULES = [
    [1, /smoke inhal|toxic|unsafe|is it safe|re-?enter|go back in|tonight|shelter|red cross|where.*stay|temporary housing|who to call|72 hours|48 hours|immediately|board[- ]?up|mitigation/i],
    [3, /public adjuster|attorney|lawyer|legal|sue\b|lawsuit|mortgage|lender|loan servicer|loss draft/i],
    [4, /should i (sell|repair|rebuild|restore)|permit|building code|code upgrade|demolition|as-is|as is|worth|value of|rebuild or|repair or|walk away|estimate|quote|bid/i],
    [5, /closing|sell my|selling|buyer|cash offer|contractor contract|sign .*contract|lien|final inspection|move back|certificate of occupancy|relocat/i],
    [2, /inventory|document|photo|receipt|binder|record|fire report|proof of loss|evidence/i],
    [3, /insurance|claim|adjuster|payout|denied|underpaid|policy|coverage|additional living|\bale\b|deductible|depreciation/i],
    [5, /contractor|restoration|rebuild|repair/i],
    [1, /safe|health|asbestos|mold|odor|clean|first|what to do after/i]];
  var TOPICS = [['insurance', /insur|claim|adjuster|payout|policy|coverage|deductible/i], ['housing', /housing|shelter|stay|rent(?!er)|hotel|additional living|\bale\b/i],
    ['cleanup', /clean|restor|mitigation|odor|board[- ]?up/i], ['smoke-damage', /smoke/i], ['soot', /soot/i], ['wildfires', /wildfire|brush fire|forest fire|evacuat/i],
    ['statistics', /statistic|how many|data|percent|average cost|rate of/i], ['contractor', /contractor|rebuild|repair|estimate|quote/i], ['selling', /\bsell|buyer|cash|as-is|worth|value/i],
    ['renters', /tenant|renter/i], ['landlords', /landlord|rental property/i], ['legal', /legal|attorney|lawyer|rights/i], ['safety', /safe|health|toxic|inhal|asbestos|mold|re-?enter/i],
    ['documents', /inventory|document|record|report|receipt|binder/i], ['mortgage', /mortgage|lender/i], ['insurer', /allstate|state farm|usaa|farmers insurance|liberty mutual|nationwide|progressive|travelers|geico|chubb|erie insurance|american family|citizens property/i],
    ['causes', /cause|prevent|electrical|cooking|chimney|arc fault|space heater|extension cord|lithium|battery|outlet|candle|dryer|catches fire|smoke detector|smoke alarm|grease|kitchen fire|extinguisher|fire safety tips|escape plan|safety analysis|air freshener|is on fire|on fire,|\bfires\b/i]];
  function classify(text) {
    var p = null; for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(text)) { p = RULES[i][0]; break; }
    var t = []; TOPICS.forEach(function (x) { if (x[1].test(text)) t.push(x[0]); });
    return { phase: p, topics: t, safety: /smoke inhal|toxic|unsafe|is it safe|emergency|injur|burn(ed)? (myself|my)|can't breathe|carbon monoxide|gas leak/i.test(text) };
  }
  return { PHASES: PHASES, ACTION: ACTION, STAGE_OF: STAGE_OF, RULES: RULES, TOPICS: TOPICS, classify: classify, score: score, recommend: recommend };
});
