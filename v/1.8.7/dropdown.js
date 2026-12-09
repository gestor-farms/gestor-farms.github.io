/* Aspeto novo: menus de escolha (<select>) com as cores do tema.
   O <select> continua lá (valor, teclado, acessibilidade); só o menu que abre com o rato/dedo é desenhado por nós.
   No telemóvel abre como painel em baixo. Ao escolher, dispara «input» e «change» como o menu nativo. */
(() => {
  const on = () => document.documentElement.classList.contains('ui2');
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ok = (el) => el && el.tagName === 'SELECT' && !el.multiple && !(el.size > 1) && !el.disabled;
  let box = null, back = null, cur = null;

  function close() {
    if (!box) return;
    const b = box, k = back; box = back = null;
    if (cur) cur.classList.remove('dd-open');
    cur = null;
    b.classList.add('out'); if (k) k.classList.add('out');
    setTimeout(() => { b.remove(); if (k) k.remove(); }, calm() ? 0 : 160);
  }
  function choose(sel, i) {
    close();
    if (sel.selectedIndex === i) return;
    sel.selectedIndex = i;
    sel.dispatchEvent(new Event('input', { bubbles: true }));
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function open(sel) {
    close();
    cur = sel; sel.classList.add('dd-open');
    const sheet = window.innerWidth <= 820;
    box = document.createElement('div');
    box.className = 'dd' + (sheet ? ' sheet' : '');
    box.setAttribute('role', 'listbox');
    const opts = [...sel.options];
    let html = '', grp = null;
    opts.forEach((o, i) => {
      const g = o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement : null;
      if (g !== grp) { grp = g; if (g) html += `<div class="dd-g">${esc(g.label)}</div>`; }
      html += `<button type="button" role="option" class="dd-o${i === sel.selectedIndex ? ' on' : ''}" data-i="${i}"${o.disabled ? ' disabled' : ''} aria-selected="${i === sel.selectedIndex}">${esc(o.textContent)}${i === sel.selectedIndex ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>' : ''}</button>`;
    });
    const label = sel.getAttribute('aria-label') || (sel.closest('label') && sel.closest('label').firstChild && sel.closest('label').firstChild.textContent) || '';
    box.innerHTML = (sheet ? `<div class="dd-h"><i></i>${label ? `<b>${esc(label.trim())}</b>` : ''}</div>` : '') + `<div class="dd-l">${html}</div>`;
    if (sheet) { back = document.createElement('div'); back.className = 'dd-back'; document.body.appendChild(back); back.addEventListener('click', close); }
    document.body.appendChild(box);
    if (!sheet) {
      const r = sel.getBoundingClientRect(), vh = window.innerHeight, w = Math.max(r.width, 180);
      const below = vh - r.bottom - 12, above = r.top - 12, up = below < 240 && above > below;
      box.style.minWidth = w + 'px';
      box.style.maxHeight = Math.max(160, Math.min(380, up ? above : below)) + 'px';
      box.style.left = Math.min(r.left, window.innerWidth - box.offsetWidth - 8) + 'px';
      if (up) { box.style.bottom = (vh - r.top + 6) + 'px'; box.classList.add('up'); } else box.style.top = (r.bottom + 6) + 'px';
    }
    const onb = box.querySelector('.dd-o.on');
    if (onb) { const l = box.querySelector('.dd-l'); l.scrollTop = onb.offsetTop - l.clientHeight / 2 + onb.offsetHeight / 2; }
    box.addEventListener('click', (e) => { const b = e.target.closest('.dd-o'); if (b && !b.disabled) choose(sel, +b.dataset.i); });
  }
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // rato: abre no mousedown (é aí que o nativo abriria)
  document.addEventListener('mousedown', (e) => {
    if (box && !box.contains(e.target) && e.target !== cur) close();
    const sel = e.target.closest && e.target.closest('select');
    if (!on() || !ok(sel) || e.button !== 0) return;
    e.preventDefault(); sel.focus({ preventScroll: true });
    if (cur === sel) close(); else open(sel);
  }, true);
  // dedo: abre no fim do toque (se não foi para deslizar a página)
  let tx = 0, ty = 0;
  document.addEventListener('touchstart', (e) => { const p = e.touches[0]; tx = p.clientX; ty = p.clientY; }, { capture: true, passive: true });
  document.addEventListener('touchend', (e) => {
    const sel = e.target.closest && e.target.closest('select');
    if (!on() || !ok(sel)) return;
    const p = e.changedTouches[0]; if (Math.abs(p.clientX - tx) > 10 || Math.abs(p.clientY - ty) > 10) return;
    e.preventDefault(); open(sel);
  }, { capture: true, passive: false });
  document.addEventListener('keydown', (e) => { if (box && e.key === 'Escape') { e.preventDefault(); const s = cur; close(); if (s) s.focus(); } }, true);
  window.addEventListener('resize', close);
  document.addEventListener('scroll', (e) => { if (box && !box.classList.contains('sheet') && !box.contains(e.target)) close(); }, true);
  // se a página for redesenhada e o <select> desaparecer, fecha
  new MutationObserver(() => { if (cur && !cur.isConnected) close(); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
})();
