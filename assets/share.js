/* "Save this page" under the byline (bookmark tip). No tracking, no third-party scripts.
   Pages with "Save to My Fire Recovery" (session.js) already have their own save button, so nothing is added there. */
(function(){
var by=document.querySelector('main p.by,p.by');if(!by||document.querySelector('.hfs-share'))return;
var p=location.pathname;if(/^\/(guides|checklist|questions|tools)\/[a-z0-9-]+\/$/.test(p)||/^\/[a-z-]+\/(after-a-house-fire|fire-insurance-claim|public-adjuster|fire-restoration-contractors|repair-or-sell|sell-fire-damaged-house)\/$/.test(p))return;
var st=document.createElement('style');st.textContent='.hfs-share{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:10px 0 4px;font:600 13px/1 Inter,system-ui,sans-serif}.hfs-share button{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 13px;border:1px solid #d5dde8;border-radius:999px;background:#fff;color:#33425e;font:inherit;cursor:pointer;transition:border-color .15s,background .15s,color .15s}.hfs-share button:hover{border-color:#076fa3;background:#f3f9fd;color:#05299b}.hfs-share button:focus-visible{outline:3px solid #0f1d3d;outline-offset:2px}.hfs-share svg{flex:none}.hfs-sh-note{font-weight:500;color:#4d5b78;font-size:13px}@media(prefers-reduced-motion:reduce){.hfs-share button{transition:none}}';document.head.appendChild(st);
var w=document.createElement('div');w.className='hfs-share';w.setAttribute('role','group');w.setAttribute('aria-label','Save this page');
w.innerHTML='<button type="button" id="hfs-bm"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12a1 1 0 011 1v17l-7-4-7 4V4a1 1 0 011-1z"/></svg>Save this page</button><span class="hfs-sh-note" id="hfs-sh-n" role="status" aria-live="polite"></span>';
by.parentNode.insertBefore(w,by.nextSibling);
w.querySelector('#hfs-bm').addEventListener('click',function(){
 var n=document.getElementById('hfs-sh-n'),mac=/Mac|iPhone|iPad/i.test(navigator.platform||navigator.userAgent||''),touch=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
 n.textContent=touch?'Tap your browser\u2019s share or menu button, then choose Add Bookmark.':'Press '+(mac?'\u2318 + D':'Ctrl + D')+' to bookmark this page.';
 clearTimeout(n._t);n._t=setTimeout(function(){n.textContent=''},9000)});
})();
