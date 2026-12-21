/* Five-stage hubs: role switcher (Homeowner / Landlord / Tenant, remembered on this device only) and the saved state's
   local page for this stage. Every step is in the HTML already; this only changes which role's wording shows. */
(function () {
  'use strict';
  var bodies = [].slice.call(document.querySelectorAll('.rs-body'));
  var btns = [].slice.call(document.querySelectorAll('.rs-roles button[data-r]'));
  if (!bodies.length) return;
  var ok = { homeowner: 1, landlord: 1, tenant: 1 };
  function get() { try { var r = localStorage.getItem('hfs_role5'); return ok[r] ? r : null; } catch (e) { return null; } }
  function set(r, remember) {
    if (!ok[r]) return;
    bodies.forEach(function (b) { b.setAttribute('data-show', r); });
    btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-r') === r ? 'true' : 'false'); });
    if (remember) { try { localStorage.setItem('hfs_role5', r); } catch (e) {} }
  }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var r = b.getAttribute('data-r'); set(r, true);
      if (window.HFSS && window.HFSS.track) window.HFSS.track('cta_clicked', { source: 'stage-role-' + r });
    });
  });
  var saved = get(); if (saved) set(saved, false);
  /* the saved state (loc.js) gets its own line above the full state list */
  var mine = document.getElementById('rsmine'), list = document.querySelector('.rs-local .cg-cl');
  if (mine && list) {
    var loc = ''; try { loc = (localStorage.getItem('hfs_loc') || '').split('/')[0]; } catch (e) {}
    var a = loc ? [].slice.call(list.querySelectorAll('a[data-st="' + loc.replace(/[^a-z-]/g, '') + '"]')) : [];
    if (a.length) { mine.textContent = 'Your saved state: '; a.forEach(function (x) { var p = x.parentNode; mine.appendChild((p.hasAttribute('data-role') ? p : x).cloneNode(true)); }); mine.hidden = false; } /* one link per role where the state page differs */
  }
})();
