/* The one "How Can We Help You Right Now?" question (Dec 18 addendum, section 5). Used by the sidebar guide form, Get Help,
   the dashboard team request, the callback request and the expert chat. Same copy, same IDs everywhere.
   - Required: at least one answer. "I don't need additional help right now." cannot be combined with the others
     (picking it clears them; picking another clears it). The server checks the same rules.
   - Picking a need is not consent to be contacted or to be shared with a partner. Consent stays its own checkbox.
   - Works in the browser (window.HFSNeeds) and in Node (build tools render the same markup). */
(function (root, factory) { var N = factory(); if (typeof module === 'object' && module.exports) module.exports = N; else root.HFSNeeds = N; })(this, function () {
  var OPTS = [
    ['restoration-quote', "I'd like a free fire restoration quote."],
    ['insurance-review', "I'd like help reviewing and understanding my insurance claim."],
    ['legal-options', "I'd like to explore my legal options."],
    ['home-value', "I'd like to know what my home is worth in its current condition."],
    ['rebuild-repair', "I'd like help exploring rebuilding or repair options."],
    ['cash-offer', "I'd like an as-is cash offer if I decide to sell."],
    ['no-help', "I don't need additional help right now."]
  ];
  var IDS = OPTS.map(function (o) { return o[0]; });
  var TITLE = 'How Can We Help You Right Now?';
  var INTRO = "Your needs may change throughout your recovery. Tell us what would be helpful today, and remember, we're here to help you every step of the way.";
  var REQ = 'Select all that apply. (Required)';
  var OUTRO = "You don't have to make every decision today. You can always return for additional help as your recovery progresses.";
  var ERR = 'Please choose at least one option, or choose "I don\'t need additional help right now."';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* clean and check a list of IDs: returns { ok, needs, error } (same rules on the server) */
  function check(v) {
    var a = Array.isArray(v) ? v : String(v || '').split(/[,;]\s*/);
    var out = []; a.forEach(function (x) { x = String(x).trim(); if (IDS.indexOf(x) > -1 && out.indexOf(x) < 0) out.push(x); });
    if (!out.length) return { ok: false, needs: [], error: ERR };
    if (out.indexOf('no-help') > -1 && out.length > 1) return { ok: false, needs: out, error: '"I don\'t need additional help right now." cannot be combined with other choices.' };
    return { ok: true, needs: out };
  }
  function label(id) { for (var i = 0; i < OPTS.length; i++) if (OPTS[i][0] === id) return OPTS[i][1]; return id; }
  /* markup: p = unique prefix for element IDs; opts.heading: 'legend' (default) or 'none' when the host already shows the title */
  function html(p, opts) {
    opts = opts || {};
    return '<fieldset class="nq" data-nq="' + esc(p) + '" aria-describedby="' + p + '-nqi ' + p + '-nqe">'
      + '<legend' + (opts.heading === 'none' ? ' class="nq-sr"' : '') + '>' + TITLE + '</legend>'
      + (opts.heading === 'none' ? '' : '<p class="nq-intro" id="' + p + '-nqi">' + INTRO + '</p>')
      + '<p class="nq-req">' + REQ + '</p>'
      + OPTS.map(function (o, i) { return '<label for="' + p + '-nq' + i + '"><input type="checkbox" id="' + p + '-nq' + i + '" name="needs" value="' + o[0] + '"' + (o[0] === 'no-help' ? ' data-nq-none' : '') + '><span>' + esc(o[1]) + '</span></label>'; }).join('')
      + '<p class="nq-err" id="' + p + '-nqe" role="alert"></p>'
      + '<p class="nq-out">' + OUTRO + '</p></fieldset>';
  }
  var api = { OPTS: OPTS, IDS: IDS, TITLE: TITLE, INTRO: INTRO, REQ: REQ, OUTRO: OUTRO, ERR: ERR, check: check, label: label, html: html };
  if (typeof document === 'undefined') return api;

  /* ---------- browser ---------- */
  function boxes(fs) { return [].slice.call(fs.querySelectorAll('input[name=needs]')); }
  function value(fs) { return boxes(fs).filter(function (b) { return b.checked; }).map(function (b) { return b.value; }); }
  function set(fs, ids) { boxes(fs).forEach(function (b) { b.checked = ids.indexOf(b.value) > -1; }); }
  function validate(fs) {
    var r = check(value(fs)), e = fs.querySelector('.nq-err');
    if (e) e.textContent = r.ok ? '' : r.error;
    fs.classList.toggle('nq-bad', !r.ok);
    if (!r.ok) { var f = boxes(fs)[0]; try { fs.scrollIntoView({ block: 'nearest' }); } catch (x) {} if (f) f.focus(); }
    return r;
  }
  function visible(el) { return !!(el && (el.offsetWidth || el.offsetHeight || el.getClientRects().length)); }
  function mount(el, p, opts) { if (!el || el.querySelector('.nq')) return el && el.querySelector('.nq'); el.insertAdjacentHTML('beforeend', html(p, opts)); var fs = el.querySelector('.nq'); prefill(fs); return fs; }
  /* the last answer this visitor gave, as a starting point only (they can change it) */
  function prefill(fs) { try { var j = JSON.parse(localStorage.getItem('hfs_needs') || 'null'); if (j && j.n && Date.now() - j.t < 6048e5) set(fs, check(j.n).needs); } catch (e) {} }
  function remember(ids) { try { localStorage.setItem('hfs_needs', JSON.stringify({ n: ids, t: Date.now() })); } catch (e) {} }
  /* the answer that goes with the next form POST (attr.js adds it to the request) */
  var PENDING = null;
  function hold(fs, src) { var r = check(value(fs)); if (r.ok) { PENDING = { needs: r.needs, src: src || fs.getAttribute('data-nq'), t: Date.now() }; remember(r.needs); } return r; }
  function pending() { return PENDING && Date.now() - PENDING.t < 6e5 ? PENDING : null; }
  function clearPending() { PENDING = null; }
  document.addEventListener('change', function (e) {
    var b = e.target; if (!b || b.name !== 'needs' || !b.closest) return; var fs = b.closest('.nq'); if (!fs) return;
    if (b.checked) boxes(fs).forEach(function (x) { if (x !== b && (b.hasAttribute('data-nq-none') || x.hasAttribute('data-nq-none'))) x.checked = false; });
    if (fs.classList.contains('nq-bad')) validate(fs);
    try { window.HFSS && HFSS.track('cta_clicked', { cta: 'needs:' + b.value, placement: fs.getAttribute('data-nq'), action: b.checked ? 'on' : 'off' }); } catch (x) {}
  });
  /* forms: a required question on screen blocks Next / Submit until it is answered */
  function guard(form, e) {
    var fs = form && form.querySelector('.nq'); if (!fs || !visible(fs)) return true;
    var r = validate(fs); if (r.ok) { hold(fs); return true; }
    e.preventDefault(); e.stopImmediatePropagation(); return false;
  }
  document.addEventListener('submit', function (e) { guard(e.target, e); }, true);
  document.addEventListener('click', function (e) {
    var n = e.target.closest && e.target.closest('.qz-x'); if (!n) return; var form = n.closest('form'); if (!form) return;
    var step = [].slice.call(form.querySelectorAll('.qz-s')).filter(function (s) { return !s.hidden; })[0];
    if (step && step.querySelector('.nq')) guard(step, e);
  }, true);
  function init() { [].forEach.call(document.querySelectorAll('[data-needs-mount]'), function (el) { mount(el, el.getAttribute('data-needs-mount')); }); [].forEach.call(document.querySelectorAll('.nq'), function (fs) { if (!value(fs).length) prefill(fs); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  api.value = value; api.set = set; api.validate = validate; api.mount = mount; api.hold = hold; api.pending = pending; api.clearPending = clearPending; api.remember = remember;
  return api;
});
