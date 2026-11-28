/* Página de entrada do site: pergunta ao Supabase qual a versão aprovada (o Dono e God Mode recebem também as pendentes)
   e abre essa versão em v/<versão>/. Todas as versões partilham a mesma sessão (mesmo site = mesmo localStorage). */
(async () => {
  const num = (v) => String(v).split('.').map((x) => parseInt(x, 10) || 0);
  const cmp = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };
  const ok = (v) => /^\d+\.\d+\.\d+$/.test(String(v || ''));
  let info = { stable: null, list: [] };
  try { info = await (await fetch('versions.json', { cache: 'no-store' })).json(); } catch (e) { /* usa o que houver */ }
  const list = (info.list || []).filter(ok).sort(cmp);
  let target = null;
  try {
    const C = window.APP_CONFIG || {}, ref = new URL(C.SUPABASE_URL).hostname.split('.')[0];
    let token = C.SUPABASE_ANON_KEY;
    try { const s = JSON.parse(localStorage.getItem('sb-' + ref + '-auth-token') || 'null'); if (s && s.access_token && s.expires_at * 1000 > Date.now() + 30000) token = s.access_token; } catch (e) { /* sem sessão */ }
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 5000);
    const r = await fetch(C.SUPABASE_URL + '/rest/v1/rpc/release_target', { method: 'POST', signal: ctl.signal, headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: '{}' });
    if (r.ok) target = await r.json();
  } catch (e) { /* sem rede: usa a versão estável */ }
  let pick = null;
  if (ok(target)) pick = list.filter((v) => cmp(v, target) <= 0).pop() || null;
  if (!pick) pick = ok(info.stable) && list.includes(info.stable) ? info.stable : list[list.length - 1];
  if (!pick) { document.body.textContent = 'Site em manutenção. Tenta daqui a pouco.'; return; }
  location.replace('v/' + pick + '/' + location.search + location.hash);
})();
