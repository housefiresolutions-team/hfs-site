/* Microsoft Clarity (project zx47i3f3of): heatmaps and session replay.
   - Live site only, so staging and local tests never reach the reports.
   - Not loaded for visitors who send Global Privacy Control or Do Not Track, or on My Recovery (personal account page).
   - Forms, AI questions and answers, pop-ups and thank-you messages are masked: Clarity records the layout, not the words. */
(function () {
  'use strict';
  var ID = 'zx47i3f3of', D = document, N = navigator;
  if (!/^(www\.)?housefiresolutions\.com$/.test(location.hostname)) return;
  if (N.globalPrivacyControl === true || N.doNotTrack === '1' || window.doNotTrack === '1') return;
  if (/^\/my-recovery(\/|$)/.test(location.pathname)) return;
  var PRIVATE = 'form,dialog,[role=dialog],#hfs-intake,#lead,#rmh,#aians,#homeans,#assess,.ai-ans,.chat,.steve-c,.cb,.sv-dlg,.gate,.crp-card,section.tool';
  function mask(n) {
    if (n.nodeType !== 1) return;
    if (n.matches(PRIVATE)) n.setAttribute('data-clarity-mask', 'true');
    [].forEach.call(n.querySelectorAll(PRIVATE), function (e) { e.setAttribute('data-clarity-mask', 'true'); });
  }
  mask(D.documentElement);
  new MutationObserver(function (L) { L.forEach(function (m) { [].forEach.call(m.addedNodes, mask); }); }).observe(D.documentElement, { childList: true, subtree: true });
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, D, 'clarity', 'script', ID);
})();
