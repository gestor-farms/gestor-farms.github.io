(() => {
  const $app = document.getElementById('app');
  const $toast = document.getElementById('toast');

  const S = {
    me: null, route: 'farms', param: null, cr: { total: '30', avg: '30', stacks: '30', boost: '30', mine: '30' }, ci: { total: 'auto', avg: 'auto', stacks: 'auto', boost: 'auto', mine: 'auto' }, ctop: '10', csize: (() => { try { return localStorage.getItem('farms.csize') === 'large' ? 'large' : 'small'; } catch (e) { return 'small'; } })(),
    tables: new Map(), colours: [],
    authMode: 'login', authMsg: '', authErr: false,
    draft: [], removed: [], dirty: false,
    all: null, profiles: [],
    tab: 'geracao', grp: 'main', atab: 'pend', saveSt: '', tdraft: new Map(), cdraft: new Map()
  };

  const ICON = {
    farm: 'M12 21v-9 M12 12c0-4 3-6 7-6 0 4-3 6-7 6 M12 15c0-3-2-5-6-5 0 3 2 5 6 5',
    grid: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
    trophy: 'M8 21h8 M12 17v4 M7 4h10v5a5 5 0 0 1-10 0z M7 6H4v1a3 3 0 0 0 3 3 M17 6h3v1a3 3 0 0 1-3 3',
    check: 'M5 12l5 5 9-10',
    table: 'M3 5h18v14H3z M3 10h18 M9 10v9',
    crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z',
    spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z',
    list: 'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
    refresh: 'M21 12a9 9 0 1 1-3-6.7 M21 3v6h-6',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',
    edit: 'M12 20h9 M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
    out: 'M15 4h4v16h-4 M10 8l-4 4 4 4 M6 12h10',
    plus: 'M12 5v14 M5 12h14',
    x: 'M6 6l12 12 M18 6L6 18',
    globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3a14 14 0 0 1 0 18 M12 3a14 14 0 0 0 0 18',
    palette: 'M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3.5 3H16a2 2 0 0 0-1.4 3.4A1.6 1.6 0 0 1 12 21z M7.5 11.5h.01 M10 7.5h.01 M14.5 7.5h.01 M17 11h.01',
    drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
    sound: 'M11 5L6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9 9 0 0 1 0 13',
    down: 'M12 4v12 M7 11l5 5 5-5 M5 20h14',
    trash: 'M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3',
    user: 'M20 21a8 8 0 0 0-16 0 M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10z',
    key: 'M15 7a4 4 0 1 1-3.9 4.9L4 19v2h3v-2h2v-2h2l1.1-1.1A4 4 0 0 1 15 7z M16 8h.01',
    pen: 'M4 20h4L19 9l-4-4L4 16z M14 6l4 4',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    cog: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z'
  };
  const ico = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[n]}"/></svg>`;
  const dot = (c) => `<span class="dot" style="background:${COR_HEX[c] || '#888'}"></span>`;
  const ROLE_KEY = { membro: 'rMembro', lider: 'rLider', admin: 'rAdmin' };
  const roleLabel = (r) => t(ROLE_KEY[r]);
  // Cargos: valores de origem; o Modo Deus pode criar outros e mudar nome, cor, nível e ordem.
  const DEF_ROLES = [
    { id: 'farms', key: 'tgFarms', color: '#2FBF71', base: 'membro', sort: 70 }, { id: 'pvp', key: 'tgPvp', color: '#E5484D', base: 'membro', sort: 80 },
    { id: 'lider_farms', key: 'tgLFarms', color: '#2FBF71', base: 'lider', sort: 30 }, { id: 'lider_pvp', key: 'tgLPvp', color: '#E5484D', base: 'lider', sort: 40 },
    { id: 'pib', key: 'tgPib', color: '#A66BFF', base: 'membro', sort: 60 }, { id: 'chefe_pib', key: 'tgChefePib', color: '#8B5CF6', base: 'membro', sort: 50 },
    { id: 'admin', key: 'tgAdmin', color: '#F5902E', base: 'admin', sort: 20 }, { id: 'chefe', key: 'tgChefe', color: '#3B82F6', base: 'admin', sort: 10 },
    { id: 'no_rank', key: 'tgNoRank', color: '#8A94A0', base: 'membro', sort: 90, norank: true }
  ];
  const TAGS = [], TAGC = {}, SOLID = [], TAGK = {}, ROLE_ORD = [], NORANK = [], ROLE_BASE = {};
  function applyRoles(rows) {
    const defs = DEF_ROLES.map((d) => ({ ...d, builtin: true })), by = Object.fromEntries(defs.map((d) => [d.id, d]));
    (rows || []).forEach((r) => {
      const d = by[r.id] || (by[r.id] = (defs.push({ id: r.id, builtin: false }), defs[defs.length - 1]));
      d.label = r.label || undefined; d.color = r.color || d.color; d.base = r.base; d.norank = !!r.norank; d.sort = r.sort;
    });
    const disp = (d) => { const i = DEF_ROLES.findIndex((x) => x.id === d.id); return i >= 0 ? i : 100 + (d.sort || 0); };
    TAGS.length = 0; SOLID.length = 0; ROLE_ORD.length = 0; NORANK.length = 0;
    [TAGC, TAGK, ROLE_BASE].forEach((o) => Object.keys(o).forEach((k) => delete o[k]));
    defs.slice().sort((x, y) => disp(x) - disp(y)).forEach((d) => { TAGS.push([d.id, d.label || d.key || d.id]); });
    defs.slice().sort((x, y) => (x.sort || 0) - (y.sort || 0)).forEach((d) => ROLE_ORD.push(d.id));
    defs.forEach((d) => { TAGC[d.id] = d.color; TAGK[d.id] = d.label || d.key || d.id; ROLE_BASE[d.id] = d.base; if (d.base !== 'membro' || d.id === 'chefe_pib') SOLID.push(d.id); if (d.norank) NORANK.push(d.id); });
  }
  applyRoles(null);
  const isNoRank = (p) => tagsOf(p).some((x) => NORANK.includes(x));
  const roleLabel0 = (id) => t(TAGK[id] || id);
  const eff = (p) => (p.is_owner ? 'admin' : p.role);
  const isChefe = (p) => !!p.is_owner || tagsOf(p).includes('chefe');
  const inPib = (p) => { const g = p.tags || []; return g.includes('pib') || g.includes('chefe_pib'); };
  const canMain = (p) => eff(p) !== 'membro';
  const canPib = (p) => isChefe(p) || (p.tags || []).includes('chefe_pib');
  const ptitle = () => (S.grp === 'pib' ? t('navPainelPib') : t('pTitle'));
  const gsuf = () => (S.grp === 'pib' ? ' · PIB' : '');
  const tagsOf = (p) => (p.tags && p.tags.length ? p.tags : p.role === 'admin' ? ['chefe'] : p.role === 'lider' ? ['lider_farms'] : []);
  const tagPill = (id) => `<span class="tag${SOLID.includes(id) ? ' s' : ''}" style="--tc:${TAGC[id]}">${t(TAGK[id])}</span>`;
  // God Mode: cargo extra e invisível; quem o tem age como a conta principal (root = a conta principal verdadeira)
  async function getMe(id) {
    const p = await API.getProfile(id); if (!p) return p;
    p.root = !!p.is_owner;
    const g = await API.godList().catch(() => []);
    S.gods = new Set(g || []);
    if (!p.is_owner && S.gods.has(p.id)) { p.is_owner = true; p.god = true; }
    return p;
  }
  const godPill = (p) => (S.gods && S.gods.has(p.id) ? ' <span class="tag god" title="God Mode: acesso total (só quem tem God Mode vê isto)">God Mode</span>' : '');
  const tagRow = (p) => { const a = TAGS.map(([id]) => id).filter((id) => tagsOf(p).includes(id)); return (a.length ? a.map(tagPill).join(' ') : `<span class="pill">${t('rMembro')}</span>`) + godPill(p); };
  const topLabel = (p) => { const tg = tagsOf(p); const top = ROLE_ORD.find((id) => tg.includes(id)); return top ? t(TAGK[top]) : t('rMembro'); };
  const avatar = (p, sz = '') => (p.avatar ? `<img class="av ${sz}" src="${esc(p.avatar)}" alt="">` : `<span class="av ${sz}">${esc(p.nick.slice(0, 2).toUpperCase())}</span>`);
  const farmSnap = () => JSON.stringify(S.draft.map((f) => [f.id, f.cor, f.tipo, +f.nivel, +f.stacks, !!f.boost, f.precisa_comb !== false, f.abastecida !== false]));
  const snapOf = (list) => JSON.stringify(list.map((f) => [f.id, f.cor, f.tipo, +f.nivel, +f.stacks, !!f.boost, f.precisa_comb !== false, f.abastecida !== false]));
  let saveTimer = 0, saving = false, again = false;
  const saveStatus = (k) => { S.saveSt = k || ''; const el = document.getElementById('save-st'); if (el) { el.textContent = k ? t(k) : ''; el.className = 'sst ' + (k || ''); } };
  const farmRoute = () => S.route === 'farms' || S.route === 'user';
  const markDirty = (sched = true) => {
    if (S.route === 'sim') { saveSim(); return; }
    S.dirty = S.removed.length > 0 || farmSnap() !== S.orig;
    if (!sched) return;
    clearTimeout(saveTimer);
    if (S.dirty) { saveStatus('asSaving'); saveTimer = setTimeout(autosave, 800); } else saveStatus('');
  };
  async function autosave() {
    if (!farmRoute() || !S.dirty) return;
    if (saving) { again = true; return; }
    saving = true; saveStatus('asSaving');
    const owner = S.route === 'user' ? S.param : S.me.id;
    const rows = S.draft.map((f) => ({ ...f })), removed = [...S.removed];
    try {
      await API.saveFarms(owner, rows, removed);
      const now = new Date().toISOString(), ids = new Set(rows.map((f) => f.id));
      S.draft.forEach((f) => { if (ids.has(f.id) && !f.updated_at) f.updated_at = now; });
      S.removed = S.removed.filter((id) => !removed.includes(id));
      S.orig = snapOf(rows);
      markDirty(false);
      saveStatus(S.dirty ? 'asSaving' : 'asSaved');
    } catch (e) { saveStatus('asErr'); toast(errText(e), true); }
    saving = false;
    if (again) { again = false; if (S.dirty) autosave(); }
  }
  async function flushSave() {
    clearTimeout(saveTimer);
    while (saving) await new Promise((r) => setTimeout(r, 50));
    if (S.dirty) await autosave();
  }
  // Pode sair? Nas farms guarda sozinho; só pergunta se não conseguir guardar.
  async function leaveOk() {
    if (S.route === 'god' && God.dirty()) return God.leave();
    if (!S.dirty) return true;
    if (farmRoute()) { await flushSave(); if (!S.dirty) return true; }
    return confirm(t('unsaved'));
  }
  window.addEventListener('beforeunload', () => { if (farmRoute() && S.dirty) autosave(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && farmRoute() && S.dirty) { clearTimeout(saveTimer); autosave(); } });
  const $q = (sel) => $app.querySelector(sel);
  const readFile = (file) => new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = () => rej(new Error(t('acPhotoBad')));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => rej(new Error(t('acPhotoBad')));
      img.onload = () => {
        const sz = 160, c = document.createElement('canvas'); c.width = c.height = sz;
        const m = Math.min(img.width, img.height);
        c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, sz, sz);
        res(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
  const dt = (iso) => new Date(iso).toLocaleString(locale(), { dateStyle: 'short', timeStyle: 'short' });
  const brText = (k) => t(k).replace('\n', '<br>');

  function toast(msg, bad = false) {
    Prefs.play(bad ? 'err' : 'ok');
    $toast.textContent = msg;
    $toast.className = 'show' + (bad ? ' bad' : '');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => ($toast.className = ''), 3500);
  }
  const errText = (e) => {
    const m = (e && e.message) || String(e);
    if (/Invalid login/i.test(m)) return t('eLogin');
    if (/already registered|duplicate key|Database error saving/i.test(m)) return t('eNick');
    if (/not confirmed/i.test(m)) return t('eConfirm');
    if (/rate limit/i.test(m)) return t('eRate');
    return m;
  };

  // ---------- arranque ----------
  async function boot(skipUpd) {
    if (!API.configured) return renderSetup();
    if (!skipUpd && (await autoUpdate())) return;
    const sp = setTimeout(() => { if (!S.me) splash(); }, 300);
    try {
      const session = await API.session();
      if (session) { await enter(session.user.id); clearTimeout(sp); return; }
    } catch (e) { S.authMsg = errText(e); S.authErr = true; }
    clearTimeout(sp);
    renderAuth();
  }

  async function enter(uid) {
    try {
      const prof = await getMe(uid);
      if (!prof || prof.status !== 'ativo') {
        await API.signOut();
        S.authMsg = prof && prof.status === 'recusado' ? t('aRefused') : t('aPending');
        S.authErr = false;
        return renderAuth();
      }
      S.me = prof; S.grp = 'main';
      await loadTables();
      go(eff(prof) === 'membro' ? 'farms' : 'painel', null, true);
      if (prof.is_owner) API.pwRequests().then((r) => { if (r.length) toast(t('pwToast', { n: r.length })); }).catch(() => {});
      if (prof.is_owner) API.pendingReleases().then((r) => { S.pendRel = r; if (r.length) { setTimeout(() => toast(`Atualização ${r[0].version} à espera da tua aprovação (Novidades).`), 1200); if (S.me) render(); } }).catch(() => {});
    } catch (e) { S.authMsg = errText(e); S.authErr = true; renderAuth(); }
  }

  async function loadTables() {
    const [lt, cv] = await Promise.all([API.levelTables(), API.colours()]);
    S.tables = new Map(lt.map((r) => [r.tipo + '|' + r.nivel, r]));
    S.colours = cv;
    await loadCfg();
  }
  // configuração do Modo Deus (se as tabelas ainda não existirem, o app usa os valores de origem)
  async function loadCfg() {
    const [rows, roles, pages] = await Promise.all([API.config().catch(() => null), API.roles().catch(() => null), API.pages().catch(() => null)]);
    S.cfg = {}; (rows || []).forEach((r) => { S.cfg[r.key] = r.value; });
    S.rolesRows = roles; S.pages = pages || [];
    applyRoles(roles); applyConfig();
  }
  let cAcc = [];
  function applyConfig() {
    const c = S.cfg || {};
    setCatalog(c.groups, c.types); setColours(c.colours);
    Object.keys(OVR).forEach((k) => delete OVR[k]); Object.keys(TYPE_LABEL).forEach((k) => delete TYPE_LABEL[k]);
    Object.values(TYPES).forEach((ty) => { if (ty.label) { TYPE_LABEL[ty.id] = ty.label; LANGS.forEach((l) => { (OVR[l.id] = OVR[l.id] || {})['t_' + ty.id.replace(/ /g, '_')] = ty.label; }); } });
    Object.entries(c.texts || {}).forEach(([lg, m]) => { OVR[lg] = { ...(OVR[lg] || {}), ...m }; });
    cAcc.forEach((k) => { delete Prefs.ACCENTS[k]; }); cAcc = [];
    (c.accents || []).forEach((a) => { if (a && a.label && /^#[0-9a-f]{6}$/i.test(a.hex || '')) { Prefs.ACCENTS[a.label] = a.hex; cAcc.push(a.label); } });
    Prefs.setCustom(c.themes, c.accents);
    S.tabsCfg = c.tabs || {};
  }

  async function go(route, param = null, force = false) {
    if (!force && !(await leaveOk())) return;
    clearTimeout(saveTimer); S.dirty = false; S.saveSt = ''; S.pwShown = null; S.route = route; S.param = param;
    const ld = setTimeout(loadingOn, 220);
    try {
      if (route === 'farms') { S.draft = (await API.myFarms(S.me.id)).map((r) => ({ ...r, cor: noColor(r.tipo) ? SEM_COR : r.cor })); S.removed = []; S.orig = farmSnap(); await API.snapshotDue().catch(() => {}); S.mine = await API.histUser(S.me.id).catch(() => null); }
      else if (route === 'sim') { S.draft = loadSim(); S.removed = []; S.orig = farmSnap(); }
      else if (route === 'painel' || route === 'ranking' || route === 'membro' || route.startsWith('rk-')) {
        S.all = await API.allData();
        if (route === 'membro') S.mine = await API.histUser(S.param).catch(() => null);
        if (route === 'painel') { await API.snapshotDue().catch(() => {}); S.hist = await API.histPanel(S.grp).catch(() => null); S.latest = await API.farmLatest(S.grp).catch(() => []); if (S.hist === null) S.latest = []; const n = S.latest.length; if (S.ctop !== 'all' && +S.ctop > n) S.ctop = n >= 10 ? '10' : 'all'; }
      }
      else if (route === 'aprov' || route === 'user') {
        S.all = await API.allData(); S.profiles = S.all.profiles;
        if (route === 'aprov') S.nameReqs = await API.nameRequestsAll().catch(() => []);
        if (route === 'user') { S.mine = await API.histUser(S.param).catch(() => null); S.draft = S.all.farms.filter((f) => f.user_id === S.param).map((f) => ({ ...f, cor: noColor(f.tipo) ? SEM_COR : f.cor })); S.removed = []; S.orig = farmSnap(); }
      }
      else if (route === 'account') { S.nameReq = await API.myNameRequest(S.me.id).catch(() => null); S.pwReqs = S.me.is_owner ? await API.pwRequests().catch(() => []) : []; }
      else if (route === 'novidades') { S.news = await API.news().catch(() => null); S.nwEdit = null; if (S.me.is_owner) S.pendRel = await API.pendingReleases().catch(() => []); }
      else if (route === 'god') { S.all = await API.allData(); await loadTables(); God.reset(); }
      else if (route === 'logs') { S.logs = S.me.is_owner ? await API.logs() : []; }
      else if (route === 'logsf') { S.flogs = S.me.is_owner ? await API.farmLogs() : []; S.flMore = S.flogs.length >= 200; }
      else if (route === 'tabelas') { await loadTables(); S.tdraft = new Map(); S.cdraft = new Map(); }
    } catch (e) { toast(errText(e), true); }
    clearTimeout(ld); loadingOff();
    render();
  }

  // ---------- atualizações: automáticas ao abrir a app (sem avisos) ----------
  const HOST = window.farmsHost || {};
  const updBanner = () => '';
  const withTimeout = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(() => r(null), ms))]);
  function renderUpdating() {
    const u = S.upd || {}, mob = !!HOST.android, pct = u.ready ? 100 : (u.pct || 0);
    $app.innerHTML = `<div class="updscr"><div class="updbox" role="status" aria-live="polite">
<h1>${t('updScrT', { v: esc(u.version || '') })}</h1>
<div class="updbar${u.ready ? ' done' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i id="upd-bar" style="width:${pct}%"></i></div>
<p class="updpct" id="upd-pct">${u.ready ? t('updScrReady') : pct + '%'}</p>
<ul class="updpts"><li>${t('updScr1')}</li><li>${t(mob ? 'updScrAnd' : 'updScrPc')}</li></ul>
${u.ready ? `<div class="row updact"><button type="button" class="btn pr" data-action="upd-install">${t('updInstall')}</button><button type="button" class="btn ghost" data-action="upd-skip">${t('updSkip')}</button></div>` : ''}
</div></div>`;
  }
  const setPct = (p) => {
    if (!S.upd || S.upd.ready) return;
    S.upd.pct = p = Math.max(0, Math.min(100, Math.round(p)));
    const b = document.getElementById('upd-bar'); if (b) { b.style.width = p + '%'; b.parentNode.setAttribute('aria-valuenow', p); }
    const n = document.getElementById('upd-pct'); if (n) n.textContent = p + '%';
  };
  if (HOST.onUpdateProgress) HOST.onUpdateProgress(setPct);
  // true = a app fica no ecrã de atualização (PC: fecha e volta a abrir; Android: espera pelo «Instalar»)
  async function runUpdate(r) {
    S.upd = { version: r.version, pct: 0 };
    renderUpdating();
    let res = false;
    try { res = await HOST.installUpdate(); } catch (e) { res = false; }
    if (res === true || res === 'ready') markTried(r.version);
    if (res === true) return true;
    if (res === 'ready') { S.upd.ready = true; renderUpdating(); return true; }
    S.upd = null;
    if (res === 'external') toast(t('updApk')); else toast(t('updFail'), true);
    return false;
  }
  // proteção contra loops: a mesma versão só é tentada sozinha uma vez a cada 15 min (o botão manual funciona sempre)
  const UPD_KEY = 'updTry';
  const triedRecently = (v) => { try { const x = JSON.parse(localStorage.getItem(UPD_KEY) || 'null'); return !!x && x.v === v && Date.now() - x.t < 15 * 60 * 1000; } catch (e) { return false; } };
  const markTried = (v) => { try { localStorage.setItem(UPD_KEY, JSON.stringify({ v, t: Date.now() })); } catch (e) { /* sem storage */ } };
  async function autoUpdate() {
    if (!HOST.checkUpdate) return false;
    const splash = setTimeout(() => { if (!S.upd) $app.innerHTML = `<div class="updscr"><div class="updbox"><p class="mu" role="status">${t('updChecking')}</p></div></div>`; }, 400);
    try { const target = await withTimeout(API.releaseTarget().catch(() => null), 5000); const r = target ? await withTimeout(HOST.checkUpdate(target), 5000) : null; clearTimeout(splash); if (r && r.available && !triedRecently(r.version)) return await runUpdate(r); } catch (e) { /* segue sem atualizar */ }
    clearTimeout(splash);
    return false;
  }
  async function checkUpd(manual) { // só pelo botão «Procurar atualizações» nas Definições
    if (!HOST.checkUpdate) return manual && toast(t('updNone'));
    try {
      const target = await API.releaseTarget();
      const r = await HOST.checkUpdate(target);
      if (r && r.available) { try { await flushSave(); } catch (e) { /* nada */ } if (!(await runUpdate(r))) render(); }
      else if (manual) toast(r && r.error ? t('updFail') : t('updNone'), !!(r && r.error));
    } catch (e) { if (manual) toast(t('updFail'), true); }
  }

  // ---------- estrutura ----------
  function shell(inner) {
    const r = eff(S.me);
    const items = [];
    if (r !== 'membro') items.push(['painel', 'grid', 'navPainel', 'main'], ['ranking', 'trophy', 'navRanking', 'main']);
    if (canPib(S.me)) items.push(['painel', 'grid', 'navPainelPib', 'pib'], ['ranking', 'trophy', 'navRankingPib', 'pib']);
    items.push(['farms', 'farm', 'navFarms'], ['sim', 'table', 'simT']);
    if (r === 'admin') {
      items.push(['aprov', 'check', 'navAprov']);
    } else if (canPib(S.me)) items.push(['aprov', 'check', 'navPibM']);
    items.push(['novidades', 'spark', 'navNews']);
    if (S.me.is_owner) items.push(['logs', 'list', 'navLogs'], ['logsf', 'farm', 'Logs farms'], ['god', 'crown', 'navGod']);
    items.push(['settings', 'cog', 'navSet']);
    (S.pages || []).forEach((p) => items.push(['page', p.icon || 'list', p.title, null, p.id]));
    const myTags = tagsOf(S.me), cfgT = S.tabsCfg || {};
    const keyOf = (it) => (it[0] === 'page' ? 'page:' + it[4] : it[0] + (it[3] === 'pib' ? '_pib' : ''));
    const vis = items.map((it, i) => ({ it, i, c: cfgT[keyOf(it)] || {}, k: keyOf(it) })).filter(({ c, k }) => S.me.is_owner && (k === 'god' || k === 'settings') ? true : !c.hide && !(c.roles && c.roles.length && !S.me.is_owner && !c.roles.some((x) => myTags.includes(x))));
    vis.sort((x, y) => (x.c.order ?? (x.it[0] === 'page' ? 500 + x.i : x.i * 10)) - (y.c.order ?? (y.it[0] === 'page' ? 500 + y.i : y.i * 10)));
    const navItems = vis.map(({ it, c }) => [it[0], c.icon || it[1], c.label || it[2], it[3], it[4]]);
    const active = S.route === 'membro' ? 'ranking' : S.route === 'account' ? '' : S.route === 'user' ? 'aprov' : S.route.startsWith('rk-') ? 'painel' : S.route;
    const nav = navItems.map(([k, i, l, g, pid]) => `<button type="button" data-action="nav" data-route="${k}"${g ? ` data-grp="${g}"` : ''}${pid ? ` data-param="${pid}"` : ''} class="${k === active && (!g || g === S.grp) && (!pid || pid === S.param) ? 'on' : ''}">${ico(i)}<span class="lb">${esc(t(l))}</span>${k === 'novidades' && S.me.is_owner && (S.pendRel || []).length ? '<i class="nbadge" aria-label="1"></i>' : ''}</button>`).join('');
    return `<div class="layout"><aside class="side"><div class="sidein"><div class="brand"><span class="logo">${ico('farm', 20)}</span><span class="lb">Gestor de Farms</span></div>
<nav class="nav" aria-label="${t('navAria')}">${nav}</nav>
<button type="button" class="rf" data-action="refresh" aria-label="${t('refresh')}">${ico('refresh')}<span class="lb">${t('refresh')}</span></button>
<div class="me">${avatar(S.me)}<span class="t lb"><b>${esc(S.me.nick)}</b><span>${esc(topLabel(S.me))}</span></span><button type="button" data-action="nav" data-route="account" class="${S.route === 'account' ? 'on' : ''}" aria-label="${t('acTitle')}" title="${t('acTitle')}">${ico('cog')}</button><button type="button" data-action="logout" aria-label="${t('logout')}">${ico('out')}</button></div></div></aside>
<main class="main">${updBanner()}${inner}</main></div>`;
  }
  const sh = (icon, title) => `<h2 class="sh"><span class="ci">${ico(icon, 17)}</span>${title}</h2>`;
  const head = (ti, sub, right = '') => `<header class="head"><div><h1>${ti}</h1><p>${sub}</p></div><div class="row">${right}</div></header>`;
  const kpi = (l, v, s = '', ac = false, id = '', route = '') => `<div class="kpi${route ? ' click' : ''}"${route ? ` data-action="nav" data-route="${route}" role="button" tabindex="0"` : ''}><span class="l">${l}</span><span class="v${ac ? ' ac' : ''}"${id ? ` id="${id}"` : ''}>${v}</span><span class="s">${s}</span></div>`;
  const lvlOf = (f) => (noLevels(f.tipo) ? '—' : t('lvl', { n: f.nivel }));
  const farmName = (tipo) => t('farmOf', { t: esc(tn(tipo)) });

  function render() {
    if (!S.me) return renderAuth();
    const views = { farms: vFarms, sim: vSim, painel: vPainel, ranking: vRanking, membro: vMembro, aprov: vAprov, tabelas: vTabelas, settings: vSettings, account: vAccount, user: vUser, novidades: vNews, logs: vLogs, logsf: vLogsFarms, god: God.view, page: vPage, 'rk-stacks': vRkStacks, 'rk-boost': vRkBoost, 'rk-farms': vRkFarms };
    const pb = $q('.sidein'); S.navX = pb ? pb.scrollLeft : undefined;
    $app.innerHTML = shell((views[S.route] || vFarms)());
    if (S.route === 'farms' || S.route === 'user' || S.route === 'sim') { refreshFarmCalc(); saveStatus(S.saveSt); }
    // animação de entrada só quando se muda de página (não em cada redesenho)
    const key = S.route + '|' + (S.param || '') + '|' + S.grp;
    const changed = key !== render.last;
    if (changed) { render.last = key; const m = $q('.main'); if (m && ui2()) { m.classList.add('enter'); countUp(m); setTimeout(() => m.classList.remove('enter'), 900); } }
    // telemóvel: a barra de baixo desliza até ao separador ativo
    const bar = $q('.sidein'), on = $q('.sidein .nav button.on');
    if (bar && on && bar.scrollWidth > bar.clientWidth + 4) { const x = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2; if (S.navX !== undefined) bar.scrollLeft = S.navX; bar.scrollTo({ left: Math.max(0, x), behavior: changed && ui2() && !calm() ? 'smooth' : 'auto' }); }
  }
  const ui2 = () => document.documentElement.classList.contains('ui2');
  const calm = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // números dos cartões sobem até ao valor (só os que são números simples e não são recalculados depois)
  function countUp(root) {
    if (calm()) return;
    root.querySelectorAll('.kpi .v:not([id])').forEach((el) => {
      const txt = el.textContent.trim(), m = txt.match(/^([^\d-]*)(-?[\d\s.,  ]*\d)([^\d]*)$/);
      if (!m) return;
      const digits = m[2].replace(/[^\d-]/g, ''), sep = (m[2].match(/[\s.,  ]/) || [''])[0];
      if (!/^-?\d{1,12}$/.test(digits) || (sep && !/^-?\d{1,3}([\s.,  ]\d{3})*$/.test(m[2]))) return;
      const end = +digits; if (Math.abs(end) < 10) return;
      const fmt = (n) => { const a = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, sep); return (n < 0 ? '-' : '') + a; };
      const t0 = performance.now(), dur = 700;
      const step = (now) => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = m[1] + fmt(Math.round(end * e)) + m[3]; if (k < 1 && el.isConnected) requestAnimationFrame(step); else el.textContent = txt; };
      requestAnimationFrame(step);
    });
  }
  // carregamento: só aparece se a página demorar
  const $ld = (() => { const d = document.createElement('div'); d.id = 'ldbar'; document.body.appendChild(d); return d; })();
  function loadingOn() {
    $ld.classList.add('on');
    const m = $q('.main');
    if (m && ui2()) m.innerHTML = `<div class="skel" aria-busy="true" aria-label="${t('ldOpen')}"><i class="h"></i><div class="k"><i></i><i></i><i></i></div><i class="c"></i><i class="c"></i></div>`;
  }
  const loadingOff = () => $ld.classList.remove('on');
  function splash() { $app.innerHTML = `<div class="splash" role="status" aria-label="${t('ldOpen')}"><span class="logo">${ico('farm', 30)}</span><b>Gestor de Farms</b><div class="dots"><i></i><i></i><i></i></div></div>`; }

  // ---------- login ----------
  function renderSetup() {
    $app.innerHTML = `<div class="setup"><h1>${t('sTitle')}</h1><p>${t('sBody')}</p></div>`;
  }
  function langSelect() {
    return `<label class="f">${t('aLang')}<select data-lang-select aria-label="${t('aLang')}">${LANGS.map((l) => `<option value="${l.id}"${l.id === LANG ? ' selected' : ''}>${l.name}</option>`).join('')}</select></label>`;
  }
  function renderAuth() {
    const reg = S.authMode === 'reg';
    const field = (l, n, ty = 'text', ph = '') => `<label class="f">${l}<input name="${n}" type="${ty}" placeholder="${ph}" required autocomplete="off"></label>`;
    const msg = S.authMsg ? `<p class="note ${S.authErr ? 'err' : 'okm'}" role="alert">${esc(S.authMsg)}</p>` : '';
    $app.innerHTML = `<div class="auth"><div class="l">
<div class="brand"><span class="logo">${ico('farm', 22)}</span>Gestor de Farms</div>
<div><h1>${brText('aTitle')}</h1><p>${t('aSub')}</p></div>
<div></div></div>
<div class="rr">${updBanner()}<form id="auth-form" novalidate>
<div class="seg" role="tablist"><button type="button" role="tab" data-action="auth-tab" data-mode="login" class="${reg ? '' : 'on'}">${t('aLogin')}</button><button type="button" role="tab" data-action="auth-tab" data-mode="reg" class="${reg ? 'on' : ''}">${t('aReg')}</button></div>
${field(t('aNick'), 'nick', 'text', t('aNickPh'))}
${field(t('aPw'), 'pw', 'password', reg ? t('aPwPh') : '••••••••')}
${reg ? field(t('aPw2'), 'pw2', 'password', t('aPw2Ph')) : ''}
<button class="btn pr" style="justify-content:center;min-height:48px" type="submit">${reg ? t('aSubmit') : t('aLogin')}</button>
${msg}
${reg ? '' : `<button type="button" class="btn link" style="justify-content:center;width:100%" data-action="pw-forgot">${t('pwForgot')}</button>`}
<p class="note">${reg ? t('aNoteReg') : t('aNoteLogin')}</p>
${langSelect()}
</form></div></div>`;
  }
  async function doAuth(fd) {
    const nick = String(fd.get('nick') || '').trim(), pw = String(fd.get('pw') || '');
    S.authMsg = ''; S.authErr = true;
    if (!/^[A-Za-z0-9_-]{3,16}$/.test(nick)) { S.authMsg = t('aBadNick'); return renderAuth(); }
    try {
      if (S.authMode === 'reg') {
        if (pw.length < 8) { S.authMsg = t('aPwShort'); return renderAuth(); }
        if (pw !== fd.get('pw2')) { S.authMsg = t('aPwMis'); return renderAuth(); }
        await API.signUp(nick, pw);
        S.authMode = 'login'; S.authErr = false; S.authMsg = t('aSent');
        return renderAuth();
      }
      const user = await API.signIn(nick, pw);
      await enter(user.id);
    } catch (e) { S.authMsg = errText(e); S.authErr = true; renderAuth(); }
  }

  // ---------- As minhas farms ----------
  const opts = (pairs, cur) => pairs.map(([v, l]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`).join('');
  const firstTipo = () => { const g = GROUPS.find((x) => x[1].length); return g ? g[1][0] : 'Galinha'; };
  const corOpts = (f) => (noColor(f.tipo) ? opts([[SEM_COR, cn(SEM_COR)]], SEM_COR) : opts(CORES.map((c) => [c, cn(c)]), f.cor));
  function farmRow(f, i) {
    return `<tr data-i="${i}"><td><span class="cw"><span class="dot" data-dot style="background:${COR_HEX[noColor(f.tipo) ? SEM_COR : f.cor]}"></span><select data-f="cor" aria-label="${t('thColor')}"${noColor(f.tipo) ? ' disabled' : ''}>${corOpts(f)}</select></span></td>
<td><select data-f="tipo" aria-label="${t('thFarm')}">${GROUPS.map(([g, list]) => `<optgroup label="${esc(t(g))}">${opts(list.map((x) => [x, t('farmOf', { t: tn(x) })]), f.tipo)}</optgroup>`).join('')}</select></td>
<td><input data-f="nivel" type="number" min="1" max="${maxLv(f.tipo)}" value="${noLevels(f.tipo) ? 1 : Math.min(f.nivel, maxLv(f.tipo))}" aria-label="${t('thLevel')}" style="width:62px"${noLevels(f.tipo) ? ' disabled' : ''}></td>
<td><input data-f="stacks" type="number" min="0" value="${f.stacks}" aria-label="${t('thStacks')}"></td>
<td><select data-f="boost" aria-label="${t('thBoost')}">${opts([['y', t('yes')], ['n', t('no')]], f.boost ? 'y' : 'n')}</select></td>
<td><select data-f="precisa_comb" aria-label="${esc(t('qNeed'))}" title="${esc(t('qNeed'))}"${noFuelList(f.tipo) ? ' disabled' : ''}>${opts([['y', t('yes')], ['n', t('no')]], f.precisa_comb === false && !noFuelList(f.tipo) ? 'n' : 'y')}</select></td>
<td><select data-f="abastecida" aria-label="${esc(t('qSup'))}" title="${esc(t('qSup'))}"${f.precisa_comb === false && !noFuelList(f.tipo) ? ' disabled' : ''}>${opts([['y', t('yes')], ['n', t('no')]], f.abastecida === false ? 'n' : 'y')}</select></td>
<td class="r mu" data-c="fuel"></td><td class="r mu" data-c="gross"></td><td class="r b" data-c="net"></td>
<td><button type="button" class="btn ghost" data-action="del-farm" data-i="${i}" aria-label="${t('remove')}" style="padding:0 10px">${ico('x', 16)}</button></td></tr>`;
  }
  function farmTable(btns = '') {
    const rows = S.draft.map(farmRow).join('');
    const heads = ['thColor', 'thFarm', 'thLevel', 'thStacks', 'thBoost', 'thNeed', 'thSup', 'thFuel', 'thProd', 'thTotal', ''];
    const th = heads.map((h, i) => `<th scope="col"${i >= 7 && i <= 9 ? ' class="r"' : ''}>${h ? t(h) : ''}</th>`).join('');
    return `<section class="card"><div class="head" style="margin-bottom:8px"><h2 style="margin:0">${t('fCard')}</h2><div class="row">${btns}</div></div><div class="tw"><table><thead><tr>${th}</tr></thead><tbody id="farm-rows">${rows || `<tr><td colspan="11" class="mu">${t('fEmpty')}</td></tr>`}</tbody></table></div><div class="row" style="margin-top:12px"><button class="btn" type="button" data-action="add-farm">${ico('plus', 16)}${t('fAdd')}</button></div></section>`;
  }

  // ---------- gráficos (fotografias das 06:00 GMT) ----------
  const panelRows = (chart) => (S.hist || []).filter((r) => r.chart === chart).map((r) => ({ day: r.day, at: Charts.iso8(r.taken_at, r.day), kind: r.kind, v: +r.v1, v2: +r.v2 }));
  const mineRows = () => (S.mine || []).map((r) => ({ day: r.day, at: Charts.iso8(r.taken_at, r.day), kind: r.kind, total: +r.total, stacks: +r.stacks, boost: +r.boost_stacks }));
  const csize = () => S.csize || 'small';
  const dims = () => (csize() === 'small' ? { w: 520, h: 230 } : { w: 760, h: 270 });
  function chartInner(key) {
    if (key === 'top') {
      const names = new Map((S.all ? S.all.profiles : []).map((p) => [p.id, p.nick]));
      const all = S.latest || [], n = S.ctop === 'all' || +S.ctop > all.length ? all.length : +S.ctop;
      return Charts.dots(all.slice(0, n).map((f) => ({
        v: +f.net, title: farmName(f.tipo).replace(/<[^>]*>/g, ''),
        rows: [[t('chGen'), fmt(+f.net)], [t('chOwner'), names.get(f.user_id) || '?'], [t('chStacks'), String(f.stacks) + (f.boost ? ' ' + t('chWithBoost') : '')], ...(noLevels(f.tipo) ? [] : [[t('chLevel'), String(f.nivel)]])]
      })), { w: 760, h: 300, label: t('chTop') });
    }
    const d = key === 'mine' ? { w: 760, h: 270 } : dims(), rg = S.cr[key], mode = Charts.modeFor(rg, S.ci[key]);
    const r = Charts.bucket(Charts.inRange(key === 'mine' ? mineRows() : panelRows(key), rg), mode);
    if (key === 'mine') {
      return Charts.line([
        { name: t('chTotal'), color: 'var(--ac)', axis: 'l', tfmt: fmt, pts: r.map((x) => [x.at, x.total]) },
        { name: t('chStacks'), color: '#5AA9FF', axis: 'r', pts: r.map((x) => [x.at, x.stacks]) },
        { name: t('chBoostS'), color: '#F5B942', axis: 'r', dash: '5 4', pts: r.map((x) => [x.at, x.boost]) }
      ], { ...d, label: t('chLMine') });
    }
    if (key === 'total') return Charts.line([{ name: t('chTotal'), color: 'var(--ac)', tfmt: fmt, pts: r.map((x) => [x.at, x.v]) }], { ...d, label: t('chLTotal') });
    if (key === 'avg') return Charts.line([{ name: t('chAvgM'), color: 'var(--ac)', axis: 'l', tfmt: fmt, pts: r.map((x) => [x.at, x.v]) }, { name: t('chMembers'), color: '#5AA9FF', axis: 'r', dash: '5 4', pts: r.map((x) => [x.at, x.v2]) }], { ...d, label: t('chLAvg') });
    if (key === 'stacks') return Charts.line([{ name: t('chStacks'), color: '#5AA9FF', pts: r.map((x) => [x.at, x.v]) }], { ...d, label: t('chLStacks') });
    return Charts.line([{ name: t('chBoostS'), color: '#F5B942', pts: r.map((x) => [x.at, x.v]) }], { ...d, label: t('chLBoost') });
  }
  function paintChart(key) { const el = document.getElementById('ch-' + key); if (el) el.innerHTML = chartInner(key); }
  const lastAt = (rows) => { if (!rows.length) return ''; const k = rows.reduce((m, r) => (r.at > m ? r.at : m), ''); return t('chLast', { d: Charts.dmy(k), h: k.slice(11, 16) }); };
  const chartNote = (rows) => t('chNote') + lastAt(rows);
  const ctl = (k) => Charts.intSel(k, S.ci[k]) + Charts.rangeSel(k, S.cr[k]);
  const grid = (inner) => `<div class="cgrid ${csize()}">${inner}</div>`;
  function chartsPanel() {
    if (S.hist === null) return `<section class="card mu">${t('chNA')}</section>`;
    const c = Charts.card, nt = (k) => chartNote(panelRows(k));
    return Charts.sizeBar(csize()) + grid(
      c('ch-total', t('chLTotal'), ctl('total'), chartInner('total'), nt('total')) +
      c('ch-avg', t('chLAvg'), ctl('avg'), chartInner('avg'), nt('avg')) +
      c('ch-stacks', t('chTStacks'), ctl('stacks'), chartInner('stacks'), nt('stacks')) +
      c('ch-boost', t('chTBoost'), ctl('boost'), chartInner('boost'), nt('boost')) +
      c('ch-top', t('chTop'), Charts.topSel(S.ctop, (S.latest || []).length), chartInner('top'), t('chTopNote')));
  }
  function chartsMine() {
    if (S.mine === null) return `<section class="card mu">${t('chNA')}</section>`;
    return Charts.card('ch-mine', t('chMineT'), ctl('mine'), chartInner('mine'), chartNote(mineRows()));
  }

  // ---------- simulação (só no teu PC, não conta para nada) ----------
  const simKey = () => 'farms.sim.' + (S.me ? S.me.id : '');
  function saveSim() { try { localStorage.setItem(simKey(), JSON.stringify(S.draft)); } catch (e) { /* sem espaço: ignora */ } }
  function loadSim() { try { const a = JSON.parse(localStorage.getItem(simKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function vSim() {
    return head(t('simT'), t('simSub'),
      `<button class="btn" type="button" data-action="sim-copy">${t('simCopy')}</button><button class="btn" type="button" data-action="sim-clear">${t('simClear')}</button><button class="btn" type="button" data-action="add-farm">${ico('plus', 16)}${t('fAdd')}</button>`) +
      `<div class="row">${kpi(t('fkTotal'), '0', t('fkTotalS'), true, 'k-total')}${kpi(t('fkStacks'), '0', '', false, 'k-stacks')}${kpi(t('fkBoost'), '0', t('fkBoostS'), false, 'k-boost')}</div>
${farmTable()}
<section class="card"><h2>${t('fColor')}</h2><div class="cs" id="k-cores"></div></section>`;
  }
  function vFarms() {
    const last = S.draft.reduce((m, f) => (f.updated_at && f.updated_at > m ? f.updated_at : m), '');
    const lastTxt = last ? dt(last) : '—';
    return head(t('fTitle'), t('fSub') + '<br>' + t('fHint'),
      `<span id="save-st" class="sst"></span><button class="btn" type="button" data-action="add-farm">${ico('plus', 16)}${t('fAdd')}</button>`) +
      `<div class="row">${kpi(t('fkTotal'), '0', t('fkTotalS'), true, 'k-total')}${kpi(t('fkStacks'), '0', '', false, 'k-stacks')}${kpi(t('fkBoost'), '0', t('fkBoostS'), false, 'k-boost')}${kpi(t('fkLast'), lastTxt, t('fkLastS'))}</div>
${farmTable()}
<section class="card"><h2>${t('fColor')}</h2><div class="cs" id="k-cores"></div></section>` + chartsMine();
  }
  function refreshFarmCalc() {
    let tot = 0, st = 0, bo = 0;
    const byColor = Object.fromEntries(CORES.map((c) => [c, 0]));
    S.draft.forEach((f, i) => {
      const c = calcFarm(f, S.tables);
      tot += c.net; st += +f.stacks || 0; if (f.boost) bo += +f.stacks || 0; byColor[f.cor] += +f.stacks || 0;
      const tr = document.querySelector(`#farm-rows tr[data-i="${i}"]`);
      if (!tr) return;
      tween(tr.querySelector('[data-c=fuel]'), c.fuel, fmt, -1);
      tween(tr.querySelector('[data-c=gross]'), c.gross, fmt);
      tween(tr.querySelector('[data-c=net]'), c.net, fmt);
      tr.querySelector('[data-dot]').style.background = COR_HEX[f.cor];
    });
    const set = (id, v, f) => tween(document.getElementById(id), v, f);
    set('k-total', tot, fmt); set('k-stacks', st, String); set('k-boost', bo, String);
    const kc = document.getElementById('k-cores');
    if (kc) {
      const bs = kc.querySelectorAll('b[data-cor]');
      if (bs.length === CORES.length) bs.forEach((b) => tween(b, byColor[b.dataset.cor], String));
      else kc.innerHTML = CORES.map((c) => `<div>${dot(c)}<span><small>${cn(c)}</small><b data-cor="${esc(c)}">${byColor[c]}</b> <small style="display:inline">${t('stacksW')}</small></span></div>`).join('');
    }
  }
  // aspeto novo: os números deslizam até ao valor novo e piscam a verde (sobe) ou vermelho (desce)
  // sign = -1 para valores em que subir é mau (combustível)
  function tween(el, to, f, sign = 1) {
    if (!el) return;
    to = +to || 0;
    const from = el._v;
    el._v = to;
    if (from === undefined || from === to || !ui2() || calm()) { cancelAnimationFrame(el._raf); el.textContent = f(to); return; }
    const start = el._cur !== undefined ? el._cur : from, t0 = performance.now(), dur = 520;
    cancelAnimationFrame(el._raf);
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el._cur = start + (to - start) * e;
      el.textContent = f(k < 1 ? Math.round(el._cur) : to);
      if (k < 1) el._raf = requestAnimationFrame(step); else el._cur = undefined;
    };
    el._raf = requestAnimationFrame(step);
    const good = (to > from) === (sign > 0);
    el.classList.remove('nup', 'ndn'); void el.offsetWidth; el.classList.add(good ? 'nup' : 'ndn');
    clearTimeout(el._ft); el._ft = setTimeout(() => el.classList.remove('nup', 'ndn'), 900);
  }
  function onFarmEdit(el) {
    const tr = el.closest('tr[data-i]'); if (!tr) return;
    const f = S.draft[+tr.dataset.i], k = el.dataset.f; if (!f || !k) return;
    if (k === 'nivel') f.nivel = Math.min(maxLv(f.tipo), Math.max(1, parseInt(el.value, 10) || 1));
    else if (k === 'stacks') f.stacks = Math.max(0, parseInt(el.value, 10) || 0);
    else if (k === 'boost' || k === 'precisa_comb' || k === 'abastecida') {
      f[k] = el.value === 'y';
      if (k === 'precisa_comb') { const sup = tr.querySelector('[data-f=abastecida]'); if (sup) sup.disabled = !f.precisa_comb; }
    }
    else {
      f[k] = el.value;
      if (k === 'tipo') {
        if (noLevels(f.tipo)) f.nivel = 1; else f.nivel = Math.min(f.nivel, maxLv(f.tipo));
        { const nv = tr.querySelector('[data-f=nivel]'); if (nv) nv.max = maxLv(f.tipo); }
        if (noFuelList(f.tipo)) f.precisa_comb = true;
        f.cor = noColor(f.tipo) ? SEM_COR : (f.cor === SEM_COR ? CORES[0] : f.cor);
        const q = (n) => tr.querySelector('[data-f=' + n + ']');
        q('cor').innerHTML = corOpts(f); q('cor').value = f.cor; q('cor').disabled = noColor(f.tipo); tr.querySelector('[data-dot]').style.background = COR_HEX[f.cor];
        q('nivel').value = f.nivel; q('nivel').disabled = noLevels(f.tipo);
        q('precisa_comb').value = f.precisa_comb === false ? 'n' : 'y'; q('precisa_comb').disabled = noFuelList(f.tipo);
        q('abastecida').disabled = f.precisa_comb === false;
      }
    }
    markDirty(); refreshFarmCalc();
  }
  // ---------- estatísticas (líder/admin) ----------
  function stats() {
    return S.all.profiles.filter((p) => p.status === 'ativo' && !isNoRank(p) && (S.grp === 'pib' ? inPib(p) : !inPib(p))).map((p) => {
      const rows = S.all.farms.filter((f) => f.user_id === p.id).map((f) => ({ f, ...calcFarm(f, S.tables) }));
      const best = rows.reduce((b, r) => (!b || r.net > b.net ? r : b), null);
      return {
        p, rows, best,
        total: rows.reduce((s, r) => s + r.net, 0),
        stacks: rows.reduce((s, r) => s + (+r.f.stacks || 0), 0),
        boost: rows.reduce((s, r) => s + (r.f.boost ? +r.f.stacks || 0 : 0), 0)
      };
    }).filter((m) => m.rows.length).sort((a, b) => b.total - a.total);
  }
  function colorStrip(rows) {
    return `<div class="cs">${CORES.map((c) => `<div>${dot(c)}<span><small>${cn(c)}</small><b>${rows.filter((r) => r.f.cor === c).reduce((s, r) => s + (+r.f.stacks || 0), 0)}</b> <small style="display:inline">${t('stacksW')}</small></span></div>`).join('')}</div>`;
  }

  function vPainel() {
    const ms = stats();
    if (!ms.length) return head(ptitle(), t('pSub')) + `<section class="card mu">${t('pEmpty')}</section>`;
    const total = ms.reduce((s, m) => s + m.total, 0);
    const all = ms.flatMap((m) => m.rows.map((r) => ({ ...r, nick: m.p.nick })));
    const bf = all.reduce((b, r) => (r.net > b.net ? r : b));
    const mostStacks = ms.reduce((b, m) => (m.stacks > b.stacks ? m : b));
    const top = ms.slice(0, 5);
    const bars = top.map((m, i) => `<div class="bar"><span class="p${i === 0 ? ' f' : ''}">${t('ord', { n: i + 1 })}</span><span class="n">${esc(m.p.nick)}</span><span class="tr"><i class="${i === 0 ? 'f' : ''}" style="width:${Math.max(0, (m.total / (top[0].total || 1)) * 100).toFixed(1)}%"></i></span><span class="m">${fmt(m.total)}</span></div>`).join('');
    const topCard = `<div class="head" style="margin-bottom:18px"><h2>${t('pTop5')}</h2><button class="btn link" type="button" data-action="nav" data-route="ranking">${t('seeRank')}</button></div><div class="bars">${bars}</div>`;
    const colCard = `<h2 style="margin-bottom:16px">${t('fColor')}</h2>${colorStrip(all)}`;
    return head(ptitle(), t('pSub')) +
      `<div class="row">${kpi(t('pkTotal'), fmt(total), t('perDay'), true)}${kpi(t('pkAvg'), fmt(total / ms.length), t('nMembers', { n: ms.length }))}${kpi(t('pkTop'), esc(ms[0].p.nick), fmt(ms[0].total))}${kpi(t('pkLow'), esc(ms[ms.length - 1].p.nick), fmt(ms[ms.length - 1].total))}</div>
<div class="row" style="align-items:stretch"><section class="card" style="flex:3 1 480px">${topCard}</section><section class="card" style="flex:2 1 320px">${colCard}</section></div>
<div class="row">${kpi(t('pkMost'), esc(mostStacks.p.nick), t('nStacks', { n: mostStacks.stacks }), false, '', 'rk-stacks')}${kpi(t('pkBoost'), ms.reduce((s, m) => s + m.boost, 0), t('pBoostS'), false, '', 'rk-boost')}${kpi(t('pkBest'), farmName(bf.f.tipo), t('pBestSub', { n: bf.f.nivel, nick: esc(bf.nick), v: fmt(bf.net) }), false, '', 'rk-farms')}</div>` + chartsPanel();
  }

  function vRanking() {
    const ms = stats();
    const heads = ['rkPos', 'rkMember', 'rkRole', 'rkTotal', 'thStacks', 'rkBest', 'rkBoost', ''];
    const th = heads.map((h, i) => `<th scope="col"${i >= 3 && i <= 6 ? ' class="r"' : ''}>${h ? t(h) : ''}</th>`).join('');
    const tr = ms.map((m, i) => `<tr><td class="b" style="color:${i < 3 ? 'var(--ac)' : 'var(--mu)'}">${t('ord', { n: i + 1 })}</td><td class="b">${esc(m.p.nick)}</td><td>${tagRow(m.p)}</td><td class="r">${fmt(m.total)}</td><td class="r">${m.stacks}</td><td class="r mu">${esc(tn(m.best.f.tipo))} ${lvlOf(m.best.f)}</td><td class="r">${m.boost}</td><td class="r"><button class="btn link" type="button" data-action="open-member" data-id="${m.p.id}">${t('open')}</button></td></tr>`).join('');
    return head(t('rkTitle') + gsuf(), t('rkSub')) +
      `<section class="card"><div class="tw"><table><thead><tr>${th}</tr></thead><tbody>${tr || `<tr><td colspan="8" class="mu">${t('pEmpty')}</td></tr>`}</tbody></table></div></section>`;
  }

  const rkBack = () => `<button class="back" type="button" data-action="nav" data-route="painel">← ${S.grp === 'pib' ? t('navPainelPib') : t('navPainel')}</button>`;
  const rkWho = (p) => `<span class="cw">${avatar(p, 'sm')}<b>${esc(p.nick)}</b></span>`;
  const rkPos = (i) => `<td class="b" style="color:${i < 3 ? 'var(--ac-t)' : 'var(--mu)'}">${t('ord', { n: i + 1 })}</td>`;
  function vRkStacks() {
    const ms = stats().sort((a, b) => b.stacks - a.stacks);
    const tr = ms.map((m, i) => `<tr>${rkPos(i)}<td>${rkWho(m.p)}</td><td class="r b">${m.stacks}</td><td class="r"><button class="btn link" type="button" data-action="open-member" data-id="${m.p.id}">${t('open')}</button></td></tr>`).join('');
    return rkBack() + head(t('rkStTitle') + gsuf(), t('rkStSub')) + `<section class="card"><div class="tw"><table><thead><tr><th scope="col">${t('rkPos')}</th><th scope="col">${t('rkMember')}</th><th scope="col" class="r">${t('thStacks')}</th><th scope="col"></th></tr></thead><tbody>${tr || `<tr><td colspan="4" class="mu">${t('pEmpty')}</td></tr>`}</tbody></table></div></section>`;
  }
  function vRkBoost() {
    const ms = stats().sort((a, b) => b.boost - a.boost);
    const tr = ms.map((m, i) => `<tr>${rkPos(i)}<td>${rkWho(m.p)}</td><td class="r b">${m.boost}</td><td class="r mu">${m.stacks}</td></tr>`).join('');
    return rkBack() + head(t('rkBoTitle') + gsuf(), t('rkBoSub')) + `<section class="card"><div class="tw"><table><thead><tr><th scope="col">${t('rkPos')}</th><th scope="col">${t('rkMember')}</th><th scope="col" class="r">${t('pkBoost')}</th><th scope="col" class="r">${t('thStacks')}</th></tr></thead><tbody>${tr || `<tr><td colspan="4" class="mu">${t('pEmpty')}</td></tr>`}</tbody></table></div></section>`;
  }
  function vRkFarms() {
    const all = stats().flatMap((m) => m.rows.map((r) => ({ ...r, p: m.p }))).sort((a, b) => b.net - a.net);
    const tr = all.map((r, i) => `<tr>${rkPos(i)}<td><span class="cw">${dot(r.f.cor)}${farmName(r.f.tipo)}</span></td><td>${lvlOf(r.f)}</td><td>${r.f.stacks}</td><td>${rkWho(r.p)}</td><td class="r b">${fmt(r.net)}</td></tr>`).join('');
    return rkBack() + head(t('rkFaTitle') + gsuf(), t('rkFaSub')) + `<section class="card"><div class="tw"><table><thead><tr><th scope="col">${t('rkPos')}</th><th scope="col">${t('thFarm')}</th><th scope="col">${t('thLevel')}</th><th scope="col">${t('thStacks')}</th><th scope="col">${t('rkMember')}</th><th scope="col" class="r">${t('rkTotal')}</th></tr></thead><tbody>${tr || `<tr><td colspan="6" class="mu">${t('pEmpty')}</td></tr>`}</tbody></table></div></section>`;
  }
  function vMembro() {
    const ms = stats(); const idx = ms.findIndex((m) => m.p.id === S.param); const m = ms[idx];
    const back = `<button class="back" type="button" data-action="nav" data-route="ranking">${t('mBack')}</button>`;
    if (!m) return back + `<section class="card mu">${t('mEmpty')}</section>`;
    const heads = ['thColor', 'thFarm', 'thLevel', 'thStacks', 'thBoost', 'thNeed', 'thSup', 'thFuel', 'thProd', 'thTotal'];
    const th = heads.map((h, i) => `<th scope="col"${i >= 7 ? ' class="r"' : ''}>${t(h)}</th>`).join('');
    const tr = m.rows.map((r) => `<tr><td><span class="cw">${dot(r.f.cor)}${esc(cn(r.f.cor))}</span></td><td>${farmName(r.f.tipo)}</td><td>${r.f.nivel}</td><td>${r.f.stacks}</td><td><span class="pill${r.f.boost ? ' ok' : ''}">${r.f.boost ? t('yes') : t('no')}</span></td><td><span class="pill">${r.f.precisa_comb === false ? t('no') : t('yes')}</span></td><td><span class="pill">${r.f.abastecida === false ? t('no') : t('yes')}</span></td><td class="r mu">${fmt(r.fuel)}</td><td class="r mu">${fmt(r.gross)}</td><td class="r b">${fmt(r.net)}</td></tr>`).join('');
    const last = m.rows.reduce((a, r) => (r.f.updated_at > a ? r.f.updated_at : a), '');
    return back + head(esc(m.p.nick), t('mSub')) +
      `<div class="prof">${avatar(m.p, 'lg')}<div class="col"><div class="row" style="gap:6px">${tagRow(m.p)}</div>${m.p.bio ? `<p class="mu" style="margin:0;max-width:520px">${esc(m.p.bio)}</p>` : ''}</div></div><div class="row">${kpi(t('fkTotal'), fmt(m.total), t('fkTotalS'), true)}${kpi(t('mkPos'), t('ord', { n: idx + 1 }), t('ofN', { n: ms.length }))}${kpi(t('fkStacks'), m.stacks, t('nRows', { n: m.rows.length }))}${kpi(t('fkLast'), dt(last))}</div>
<section class="card"><h2>${t('fCard')}</h2><div class="tw"><table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div></section>` + chartsMine();
  }

  // ---------- admin: aprovações ----------
  function vAprov() {
    const pibOnly = eff(S.me) !== 'admin';
    const profs = pibOnly ? S.profiles.filter((p) => inPib(p) && p.status === 'ativo') : S.profiles;
    const pend = S.profiles.filter((p) => p.status === 'pendente');
    const reqs = (S.nameReqs || []).filter((q) => !pibOnly || (q.user_id !== S.me.id && profs.some((p) => p.id === q.user_id))), pendNames = reqs.filter((q) => q.status === 'pendente');
    const iAmChefe = isChefe(S.me), canOpen = iAmChefe || pibOnly;
    const tab = S.atab;
    const nick = (id) => { const u = S.profiles.find((p) => p.id === id); return u ? u.nick : '?'; };
    const tabs = [['pend', 'apPend', pend.length], ['names', 'navNames', pendNames.length], ['users', 'navUsers', 0]]
      .map(([k, l, n]) => `<button type="button" data-action="atab" data-tab="${k}" class="${tab === k ? 'on' : ''}">${t(l)}${n ? ` <span class="pill n">${n}</span>` : ''}</button>`).join('');
    let body = '';
    if (tab === 'pend') {
      const pr = pend.map((p) => `<tr><td class="b">${esc(p.nick)}</td><td class="mu">${dt(p.created_at)}</td><td class="r"><button class="btn" type="button" data-action="reject" data-id="${p.id}">${t('reject')}</button> <button class="btn pr" type="button" data-action="approve" data-id="${p.id}">${t('approve')}</button></td></tr>`).join('');
      body = `<table><thead><tr><th scope="col">${t('thNick')}</th><th scope="col">${t('thReq')}</th><th scope="col" class="r">${t('thAct')}</th></tr></thead><tbody>${pr || `<tr><td colspan="3" class="mu">${t('apNone')}</td></tr>`}</tbody></table>`;
    } else if (tab === 'names') {
      const pr = pendNames.map((q) => `<tr><td class="b">${esc(nick(q.user_id))}</td><td>→ <b>${esc(q.novo_nick)}</b></td><td class="mu">${dt(q.created_at)}</td><td class="r"><button class="btn" type="button" data-action="reject-name" data-id="${q.id}">${t('reject')}</button> <button class="btn pr" type="button" data-action="approve-name" data-id="${q.id}">${t('approve')}</button></td></tr>`).join('');
      const hr = reqs.filter((q) => q.status !== 'pendente').map((q) => `<tr><td class="b">${esc(nick(q.user_id))}</td><td>→ ${esc(q.novo_nick)}</td><td class="mu">${dt(q.created_at)}</td><td class="r"><span class="pill${q.status === 'aprovado' ? ' ok' : ''}">${q.status === 'aprovado' ? t('stAppr') : t('stRej')}</span></td></tr>`).join('');
      body = `<table><tbody>${pr || `<tr><td class="mu">${t('nrNone')}</td></tr>`}</tbody></table>${hr ? `<h2 style="margin:24px 0 8px">${t('nrTitle')}</h2><table><tbody>${hr}</tbody></table>` : ''}`;
    } else {
      const cargoIdx = (p) => { const i = ROLE_ORD.indexOf(tagsOf(p)[0]); return i < 0 ? 99 : i; };
      const nf = (p) => S.all.farms.filter((f) => f.user_id === p.id).length;
      const cmp = {
        nome: (x, y) => x.nick.localeCompare(y.nick),
        cargo: (x, y) => cargoIdx(x) - cargoIdx(y) || x.nick.localeCompare(y.nick),
        farms: (x, y) => nf(y) - nf(x) || x.nick.localeCompare(y.nick),
        novos: (x, y) => String(y.created_at).localeCompare(String(x.created_at)),
        antigos: (x, y) => String(x.created_at).localeCompare(String(y.created_at))
      }[S.usort] || ((x, y) => x.nick.localeCompare(y.nick));
      const sortSel = `<label class="fld" style="max-width:260px;margin:0 0 12px"><span>${t('usSort')}</span><select data-action="usort">${[['nome', 'usSName'], ['cargo', 'usSRole'], ['farms', 'usSFarms'], ['novos', 'usSNew'], ['antigos', 'usSOld']].map(([v, k]) => `<option value="${v}"${(S.usort || 'nome') === v ? ' selected' : ''}>${t(k)}</option>`).join('')}</select></label>`;
      const rows = [...profs].sort(cmp).map((p) => {
        const self = p.id === S.me.id, have = tagsOf(p), fs = S.all.farms.filter((f) => f.user_id === p.id);
        const locked = pibOnly ? self : (!iAmChefe && (have.some((x) => ROLE_BASE[x] === 'admin' || x === 'chefe_pib'))) || (self && have.includes('chefe') && !p.is_owner);
        const cargos = p.status === 'ativo'
          ? `<div class="tgs">${TAGS.filter(([id]) => !pibOnly || id === 'pib' || id === 'chefe_pib').map(([id, k]) => {
            const on = have.includes(id), dis = locked || (pibOnly && on) || ((id === 'admin' || id === 'chefe' || ROLE_BASE[id] === 'admin' || (id === 'chefe_pib' && !pibOnly)) && !iAmChefe);
            return `<button type="button" class="tg${on ? ' on' : ''}" style="--tc:${TAGC[id]}" data-action="toggle-tag" data-id="${p.id}" data-tag="${id}" aria-pressed="${on}"${dis ? ' disabled' : ''}>${t(k)}</button>`;
          }).join('')}</div>`
          : '<span class="mu">—</span>';
        const stt = p.status === 'ativo' ? `<span class="pill ok">${t('active')}</span>` : p.status === 'pendente' ? `<span class="pill n">${t('stPend')}</span>` : `<span class="pill">${t('stRej')}</span>`;
        const acts = [canOpen ? `<button class="btn link" type="button" data-action="open-user" data-id="${p.id}">${t('open')}</button>` : '',
          p.status === 'recusado' ? `<button class="btn" type="button" data-action="approve" data-id="${p.id}">${t('approve')}</button>` : '',
          p.status === 'ativo' && !self && !p.is_owner && !pibOnly ? `<button class="btn ghost" type="button" data-action="reject" data-id="${p.id}">${t('removeM')}</button>` : ''].join(' ');
        return `<tr${canOpen ? ` class="dbl" data-uid="${p.id}" title="${t('open')}"` : ''}><td class="b"><span class="cw">${avatar(p, 'sm')}${esc(p.nick)}${godPill(p)}</span></td><td>${cargos}</td><td>${stt}</td><td class="r">${fs.length}</td><td class="mu">${dt(p.created_at)}</td><td class="r">${acts}</td></tr>`;
      }).join('');
      body = `<p class="mu" style="margin:0 0 8px">${t('tgHint')}</p>${sortSel}<div class="tw"><table><thead><tr><th scope="col">${t('thNick')}</th><th scope="col">${t('acTags')}</th><th scope="col">${t('thState')}</th><th scope="col" class="r">${t('tgFarms')}</th><th scope="col">${t('usJoined')}</th><th scope="col"></th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }
    return head(pibOnly ? t('navPibM') : t('apTitle'), t('apSub')) + `<section class="card"><div class="tabs" role="tablist">${tabs}</div>${body}</section>`;
  }
  function vUser() {
    const p = S.profiles.find((x) => x.id === S.param);
    const back = `<button class="back" type="button" data-action="back-users">← ${t('apTitle')}</button>`;
    if (!p) return back + `<section class="card mu">${t('mEmpty')}</section>`;
    const rows = S.all.farms.filter((f) => f.user_id === p.id).map((f) => ({ f, ...calcFarm(f, S.tables) }));
    const total = rows.reduce((s2, r) => s2 + r.net, 0), stacks = rows.reduce((s2, r) => s2 + (+r.f.stacks || 0), 0);
    const stt = p.status === 'ativo' ? t('active') : p.status === 'pendente' ? t('stPend') : t('stRej');
    return back + head(esc(p.nick), t('usSub')) +
      `<section class="card"><div class="prof">${avatar(p, 'lg')}<div class="col"><div class="row" style="gap:6px">${tagRow(p)}</div><p class="mu" style="margin:0;max-width:520px">${p.bio ? esc(p.bio) : t('usNoBio')}</p></div></div></section>
<div class="row">${kpi(t('thState'), stt)}${kpi(t('usJoined'), dt(p.created_at))}${kpi(t('fkStacks'), '0', '', false, 'k-stacks')}${kpi(t('fkTotal'), '0', t('fkTotalS'), true, 'k-total')}</div>
${farmTable(`<span id="save-st" class="sst"></span><button class="btn" type="button" data-action="add-farm">${ico('plus', 16)}${t('fAdd')}</button>`)}
${S.me.root && !p.is_owner ? `<section class="card godc">${sh('shield', 'God Mode')}<p class="mu" style="margin:0 0 12px">Acesso total, igual ao teu: vê e mexe em tudo, incluindo Modo Deus, Logs e aprovação de atualizações. É invisível: só quem tem God Mode vê quem mais o tem. Só tu o podes dar ou tirar.</p>${S.gods && S.gods.has(p.id) ? `<button class="btn dng" type="button" data-action="god-set" data-id="${p.id}" data-on="0">Tirar God Mode</button>` : `<button class="btn pr" type="button" data-action="god-set" data-id="${p.id}" data-on="1">Dar God Mode</button>`}</section>` : ''}
<section class="card"><h2>${t('usForce')}</h2><p class="mu" style="margin:0">${t('usForceHint')}</p><label class="fld">${t('acNameNew')}<input id="force-nick" maxlength="16" autocomplete="off"></label><div style="margin-top:12px"><button class="btn pr" type="button" data-action="force-name" data-id="${p.id}">${t('usForceBtn')}</button></div></section>` + chartsMine();
  }
  function pwCard() {
    const rows = (S.pwReqs || []).map((q) => `<tr><td class="b">${esc(q.nick)}</td><td class="mu">${dt(q.created_at)}</td><td class="r"><button class="btn" type="button" data-action="pw-ignore" data-id="${q.id}">${t('pwIgnore')}</button> <button class="btn pr" type="button" data-action="pw-gen" data-uid="${q.user_id}" data-nick="${esc(q.nick)}">${t('pwGen')}</button></td></tr>`).join('');
    const shown = S.pwShown ? `<div class="upd" style="margin-top:12px;flex-wrap:wrap"><span>${t('pwNew', { u: esc(S.pwShown.nick) })}: <b style="font-family:monospace;font-size:18px;user-select:all">${esc(S.pwShown.pw)}</b></span><span><button type="button" class="btn" data-action="pw-copy">${t('pwCopy')}</button> <button type="button" class="btn ghost" data-action="pw-hide">${t('pwHide')}</button></span><small class="mu" style="flex-basis:100%">${t('pwNote')}</small></div>` : '';
    return `<section class="card"><div class="cw" style="margin-bottom:8px"><h2 style="margin:0">${t('pwTitle')}</h2><span class="pill n">${(S.pwReqs || []).length}</span></div><p class="mu" style="margin:0 0 8px">${t('pwDesc')}</p><table><tbody>${rows || `<tr><td class="mu">${t('pwNone')}</td></tr>`}</tbody></table>${shown}</section>`;
  }

  // ---------- novidades e logs ----------
  const CHANGELOG = [{ v: '1.4.0', items: ['nw1', 'nw2', 'nw3', 'nw4'] }];
  const nwLines = (b) => String(b || '').split('\n').map((x) => x.replace(/^\s*[-•*]\s*/, '').trim()).filter(Boolean);
  function vNews() {
    const owner = !!S.me.is_owner;
    const posts = Array.isArray(S.news) && S.news.length ? S.news : null;
    const form = (p) => `<section class="card"><label class="fld">${t('nwVerL')}<input data-nw="version" maxlength="20" value="${esc(p.version || '')}" autocomplete="off" style="max-width:160px"></label><label class="fld">${t('nwBodyL')}<textarea data-nw="body" rows="8" style="width:100%">${esc(p.body || '')}</textarea></label><div class="row" style="gap:8px;margin-top:12px"><button class="btn pr" type="button" data-action="nw-save" data-id="${p.id || ''}">${t('save')}</button><button class="btn" type="button" data-action="nw-cancel">${t('nwCancel')}</button></div></section>`;
    let body;
    if (!posts) { // sem posts (ou migração por correr): mostra o texto fixo da versão
      const c = CHANGELOG[0];
      body = `<section class="card"><h2 style="margin:0 0 12px">${t('nwVer', { v: esc(c.v) })}</h2><ul class="news">${c.items.map((k) => `<li>${t(k)}</li>`).join('')}</ul></section>`;
    } else {
      body = posts.map((p) => (S.nwEdit === p.id ? form(p)
        : `<section class="card"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:12px"><h2 style="margin:0">${t('nwVer', { v: esc(p.version) })} <small class="mu" style="font-weight:400">· ${new Date(p.created_at).toLocaleDateString(locale())}</small></h2>${owner ? `<div class="row" style="gap:8px"><button class="btn" type="button" data-action="nw-edit" data-id="${p.id}">${t('nwEdit')}</button><button class="btn ghost" type="button" data-action="nw-del" data-id="${p.id}">${t('nwDel')}</button></div>` : ''}</div><ul class="news">${nwLines(p.body).map((l) => `<li>${esc(l)}</li>`).join('')}</ul></section>`)).join('');
    }
    const add = owner && posts ? (S.nwEdit === 'new' ? form({}) : '') : '';
    const right = owner && posts && S.nwEdit !== 'new' ? `<button class="btn pr" type="button" data-action="nw-new">${t('nwNew')}</button>` : '';
    return head(t('navNews'), t('nwSub'), right) + relCard() + add + body;
  }
  // Dono: atualizações à espera de aprovação (só ele as recebe até aprovar)
  function relCard() {
    if (!S.me.is_owner || !(S.pendRel || []).length) return '';
    if (!S.ver && HOST.version) HOST.version().then((v) => { S.ver = v; if (S.route === 'novidades') render(); });
    return (S.pendRel || []).map((r, i) => `<section class="card relc"><div class="relh"><span class="pill n">Por aprovar</span><h2>Atualização ${esc(r.version)}</h2></div>
<p class="mu" style="margin:0 0 10px">Só tu a recebeste. Ao aprovar, o texto abaixo vai para as Novidades e todos os utilizadores passam a poder atualizar a app (PC e Android).${S.ver ? ` Estás na versão <b>${esc(S.ver)}</b>.` : ''}</p>
${nwLines(r.notes).length ? `<ul class="news">${nwLines(r.notes).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : '<p class="mu">Sem texto para as Novidades.</p>'}
<div class="row" style="margin-top:14px">${i === 0 ? `<button class="btn pr" type="button" data-action="rel-approve" data-v="${esc(r.version)}">${ico('check', 16)}Aprovar e publicar</button>` : '<span class="mu">Fica aprovada junto com a versão acima.</span>'}</div></section>`).join('');
  }
  const LOG_ACTIONS = ['account_created', 'account_accepted', 'account_rejected', 'account_removed', 'account_reactivated', 'account_deleted', 'role_changed', 'name_requested', 'name_approved', 'name_rejected', 'name_forced', 'password_requested', 'password_reset', 'password_ignored', 'profile_edited', 'status_changed', 'config_changed'];
  function logDetail(l) {
    const d = l.detail || {}, tg = (a) => (a && a.length ? a.map((x) => { const e = TAGS.find((z) => z[0] === x); return esc(e ? t(e[1]) : x); }).join(', ') : esc(t('lgNoRole')));
    switch (l.action) {
      case 'role_changed': return `${tg(d.from)} → <b>${tg(d.to)}</b>`;
      case 'account_accepted': return d.tags && d.tags.length ? `→ <b>${tg(d.tags)}</b>` : '';
      case 'account_deleted': return tg(d.tags);
      case 'name_requested': case 'name_approved': case 'name_rejected': case 'name_forced': return `${esc(d.from || '?')} → <b>${esc(d.to || '?')}</b>`;
      case 'config_changed': return esc((d.area || '').replace('app_', '') + ' · ' + (d.op || ''));
      case 'profile_edited': return [d.bio ? t('lgBio') : '', d.avatar ? t('lgAvatar') : ''].filter(Boolean).join(', ');
      default: return '';
    }
  }
  function vLogs() {
    if (!S.me.is_owner) return head(t('navLogs'), '');
    const q = (S.logq || '').trim().toLowerCase(), f = S.logf || '';
    const list = (S.logs || []).filter((l) => (!f || l.action === f) && (!q || [l.actor_nick, l.target_nick].some((n) => String(n || '').toLowerCase().includes(q))));
    const rows = list.map((l) => {
      const good = /accepted|approved|reset|created|reactivated/.test(l.action), bad = /rejected|removed|deleted|forced|ignored/.test(l.action);
      return `<tr><td class="mu" style="white-space:nowrap">${dt(l.created_at)}</td><td><span class="pill${good ? ' ok' : ''}">${esc(t('lg_' + l.action))}</span></td><td class="b">${l.actor_nick ? esc(l.actor_nick) : `<span class="mu">${t('lgDb')}</span>`}</td><td>${l.target_nick ? esc(l.target_nick) : '—'}</td><td class="mu">${logDetail(l)}</td></tr>`;
    }).join('');
    const sel = `<select data-action="logf" aria-label="${t('lgAction')}"><option value="">${t('lgAll')}</option>${LOG_ACTIONS.map((a) => `<option value="${a}"${f === a ? ' selected' : ''}>${esc(t('lg_' + a))}</option>`).join('')}</select>`;
    const tools = `<div class="row" style="gap:10px;margin:0 0 12px;flex-wrap:wrap">${sel}<input data-logq type="search" value="${esc(S.logq || '')}" placeholder="${esc(t('lgSearch'))}" aria-label="${esc(t('lgSearch'))}" style="max-width:240px"></div>`;
    return head(t('navLogs'), t('lgSub')) +
      `<section class="card">${tools}<div class="tw"><table><thead><tr><th scope="col">${t('lgWhen')}</th><th scope="col">${t('lgAction')}</th><th scope="col">${t('lgBy')}</th><th scope="col">${t('lgTarget')}</th><th scope="col">${t('lgDetail')}</th></tr></thead><tbody>${rows || `<tr><td colspan="5" class="mu">${t('lgEmpty')}</td></tr>`}</tbody></table></div></section>`;
  }
  // ---------- Logs farms (só o Dono): todas as alterações às farms ----------
  const FL_LAB = { tipo: 'Tipo', cor: 'Cor', nivel: 'Nível', stacks: 'Stacks', boost: 'Boost', precisa_comb: 'Precisa de combustível', abastecida: 'Abastecida' };
  const flNum = (n) => (n === null || n === undefined ? '—' : Math.round(+n).toLocaleString('pt-PT'));
  const flVal = (k, v) => (v === null || v === undefined ? '—' : typeof v === 'boolean' ? (v ? 'Sim' : 'Não') : k === 'tipo' ? esc(tn(v)) : k === 'cor' ? esc(cn(v)) : esc(String(v)));
  const flFarm = (x) => (x ? `${farmName(x.tipo)}${x.cor && !noColor(x.tipo) ? ` <span class="mu">(${esc(cn(x.cor))})</span>` : ''}` : '—');
  const flDelta = (a, b) => { const d = Math.round((+b || 0) - (+a || 0)); return d ? ` <b class="${d > 0 ? 'fl-up' : 'fl-dn'}">(${d > 0 ? '+' : '−'}${Math.abs(d).toLocaleString('pt-PT')})</b>` : ''; };
  function flDetail(l) {
    const b = l.before || {}, a = l.after || {}, out = [];
    if (l.op === 'update') {
      Object.keys(FL_LAB).forEach((k) => { if (JSON.stringify(b[k]) !== JSON.stringify(a[k])) out.push(`${FL_LAB[k]}: ${flVal(k, b[k])} → <b>${flVal(k, a[k])}</b>${k === 'stacks' || k === 'nivel' ? flDelta(b[k], a[k]) : ''}`); });
    } else {
      const x = l.op === 'insert' ? a : b;
      out.push(['nivel', 'stacks', 'boost', 'precisa_comb', 'abastecida'].map((k) => `${FL_LAB[k]}: ${flVal(k, x[k])}`).join(' · '));
    }
    const pb = l.net_before, pa = l.net_after;
    out.push(`<span class="mu">Produção/dia: ${flNum(pb)} → ${flNum(pa)}</span>${pb !== null && pa !== null ? flDelta(pb, pa) : ''}`);
    return out.map((x) => `<div>${x}</div>`).join('');
  }
  function vLogsFarms() {
    if (!S.me.is_owner) return head('Logs farms', '');
    const q = (S.flq || '').trim().toLowerCase(), op = S.flop || '', who = S.flwho || '';
    const all = S.flogs || [];
    const nicks = [...new Set(all.flatMap((l) => [l.owner_nick, l.actor_nick]).filter(Boolean))].sort((x, y) => x.localeCompare(y));
    const list = all.filter((l) => (!op || l.op === op) && (!who || l.owner_nick === who || l.actor_nick === who) && (!q || [l.owner_nick, l.actor_nick, (l.after || l.before || {}).tipo].some((n) => String(n || '').toLowerCase().includes(q))));
    const OPL = { insert: ['Criou', 'ok'], update: ['Alterou', ''], delete: ['Apagou', 'dl'] };
    const rows = list.map((l) => {
      const [lab, cls] = OPL[l.op] || [l.op, ''], other = l.actor_id && l.owner_id && l.actor_id !== l.owner_id;
      return `<tr class="fl-row"><td class="mu" style="white-space:nowrap">${dt(l.created_at)}</td><td><span class="pill ${cls}">${lab}</span></td><td class="b">${l.actor_nick ? esc(l.actor_nick) : '<span class="mu">sistema</span>'}${other ? ' <span class="pill fl-oth" title="Mexeu na farm de outra pessoa">noutra conta</span>' : ''}</td><td>${l.owner_nick ? esc(l.owner_nick) : '—'}</td><td>${flFarm(l.after || l.before)}</td><td class="fl-det">${flDetail(l)}</td></tr>`;
    }).join('');
    const sel = (attr, cur, opts) => `<select ${attr}>${opts.map(([v, l]) => `<option value="${esc(v)}"${cur === v ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const tools = `<div class="row" style="gap:10px;margin:0 0 12px;flex-wrap:wrap">${sel('data-flop aria-label="Ação"', op, [['', 'Todas as ações'], ['insert', 'Criou'], ['update', 'Alterou'], ['delete', 'Apagou']])}${sel('data-flwho aria-label="Utilizador"', who, [['', 'Todos os utilizadores'], ...nicks.map((n) => [n, n])])}<input data-flq type="search" value="${esc(S.flq || '')}" placeholder="Procurar nick ou farm…" aria-label="Procurar" style="max-width:240px"><span class="mu" style="align-self:center">${list.length} registos</span></div>`;
    const more = S.flMore ? `<div class="row" style="margin-top:12px"><button class="btn" type="button" data-action="fl-more">Carregar mais antigos</button></div>` : '';
    return head('Logs farms', 'Todas as alterações às farms: quem mexeu, de quem era a farm, o que mudou e a produção antes e depois. Só tu vês esta página.') +
      `<section class="card">${tools}<div class="tw"><table><thead><tr><th scope="col">Quando</th><th scope="col">Ação</th><th scope="col">Quem mexeu</th><th scope="col">Dono da farm</th><th scope="col">Farm</th><th scope="col">O que mudou</th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="mu">Ainda não há alterações registadas. A partir de agora, todas as mudanças às farms aparecem aqui.</td></tr>'}</tbody></table></div>${more}</section>`;
  }
  function vPage() {
    const p = (S.pages || []).find((x) => x.id === S.param);
    if (!p) return head(t('mEmpty'), '');
    const out = []; let ul = [];
    const flush = () => { if (ul.length) { out.push(`<ul class="news">${ul.join('')}</ul>`); ul = []; } };
    String(p.body || '').split('\n').forEach((ln) => {
      const x = ln.trim();
      if (!x) return flush();
      if (/^#\s/.test(x)) { flush(); out.push(`<h2>${esc(x.replace(/^#\s+/, ''))}</h2>`); } else if (/^[-*•]\s/.test(x)) ul.push(`<li>${esc(x.replace(/^[-*•]\s+/, ''))}</li>`); else { flush(); out.push(`<p>${esc(x)}</p>`); }
    });
    flush();
    return head(esc(p.title), '') + `<section class="card">${out.join('') || `<p class="mu">—</p>`}</section>`;
  }
  function vAccount() {
    const me = S.me, pend = S.nameReq;
    const nameForm = pend
      ? `<p class="mu" style="margin:12px 0 0"><span class="pill n">${esc(t('acNamePend', { n: pend.novo_nick }))}</span></p>`
      : `<label class="fld">${t('acNameNew')}<input id="new-nick" maxlength="16" autocomplete="off"></label><div style="margin-top:12px"><button class="btn" type="button" data-action="req-name">${t('acNameSend')}</button></div>`;
    const pw = (id, l) => `<label class="fld">${l}<input id="${id}" type="password" autocomplete="off"></label>`;
    return head(t('acTitle'), t('acSub')) +
      `<section class="card acc-hero">${sh('user', t('acPhoto'))}<div class="prof" style="margin-top:12px">${avatar(me, 'lg')}<div class="col"><div class="row" style="gap:6px">${tagRow(me)}</div><div class="row" style="gap:8px"><button class="btn" type="button" data-action="pick-photo">${t('acPhotoBtn')}</button>${me.avatar ? `<button class="btn ghost" type="button" data-action="del-photo">${t('acPhotoDel')}</button>` : ''}</div><input type="file" accept="image/*" data-avatar-file hidden></div></div></section>
<section class="card">${sh('pen', t('acName'))}<p class="mu" style="margin:0"><b style="color:var(--tx)">${esc(me.nick)}</b></p>${nameForm}</section>
<section class="card">${sh('edit', t('acBio'))}<label class="fld"><textarea id="bio" rows="3" maxlength="200" placeholder="${esc(t('acBioPh'))}">${esc(me.bio || '')}</textarea></label><div style="margin-top:12px"><button class="btn pr" type="button" data-action="save-bio">${t('save')}</button></div></section>
${me.is_owner ? `<section class="card">${sh('shield', t('owTitle'))}<p class="mu" style="margin:0">${t('owDesc')}</p><div class="tgs">${TAGS.map(([id, k]) => { const on = tagsOf(me).includes(id); return `<button type="button" class="tg${on ? ' on' : ''}" style="--tc:${TAGC[id]}" data-action="owner-tag" data-tag="${id}" aria-pressed="${on}">${t(k)}</button>`; }).join('')}</div></section>` : ''}
${me.is_owner ? pwCard() : ''}
<section class="card">${sh('key', t('acPw'))}${pw('pw-cur', t('acPwCur'))}${pw('pw-new', t('acPwNew'))}${pw('pw-new2', t('acPwNew2'))}<div style="margin-top:12px"><button class="btn pr" type="button" data-action="save-pw">${t('acPwBtn')}</button></div></section>`;
  }
  async function setProfile(id, patch, okMsg) {
    try { await API.updateProfile(id, patch); toast(okMsg); await go('aprov', null, true); }
    catch (e) { toast(errText(e), true); await go('aprov', null, true); }
  }

  // ---------- admin: tabelas de níveis ----------
  const TAB_KEY = { geracao: 'tbGer', combustivel_hora: 'tbComb', cacto: 'tbCactus' };
  function vTabelas() {
    const tabs = Object.entries(TAB_KEY).map(([k, l]) => `<button type="button" data-action="tab" data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${t(l)}</button>`).join('');
    let body;
    const cell = (x, n, fld) => {
      const k = x + '|' + n; const d = S.tdraft.get(k) || rowOf(S.tables, x, n);
      return `<td><input type="number" min="0" step="any" data-t="${x}" data-n="${n}"${fld ? ` data-fld="${fld}"` : ''} value="${d[fld || S.tab] ?? 0}" aria-label="${esc(t('tbAria', { t: tn(x), n }))}"></td>`;
    };
    if (S.tab === 'cacto') {
      const list = Object.values(TYPES).filter((ty) => lvCount(ty.id) === 0).map((ty) => ty.id);
      body = `<div class="tw"><table class="grid"><thead><tr><th scope="col">${t('thFarm')}</th><th scope="col" class="r">${t('tbPerDay')}</th><th scope="col" class="r">${t('tbPerDayB')}</th></tr></thead><tbody>${list.map((x) => `<tr><th scope="row">${esc(tn(x))}</th>${cell(x, 1, 'geracao')}${cell(x, 1, 'combustivel_hora')}</tr>`).join('')}</tbody></table></div>`;
    } else {
      const cols = Object.values(TYPES).filter((ty) => lvCount(ty.id) > 0 && (S.tab === 'geracao' || ty.fuel)).map((ty) => ty.id);
      const th = `<th scope="col">${t('tbLevel')}</th>` + cols.map((x) => `<th scope="col" class="r">${esc(tn(x))}</th>`).join('');
      const top = Math.max(12, ...cols.map(lvCount)), tr = Array.from({ length: top }, (_, i) => i + 1).map((n) => `<tr><th scope="row">${n}</th>${cols.map((x) => (n <= lvCount(x) ? cell(x, n) : '<td class="mu">—</td>')).join('')}</tr>`).join('');
      body = `<div class="tw"><table class="grid"><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table></div>`;
    }
    return head(t('tbTitle'), t('tbSub'), `<button class="btn pr" type="button" data-action="save-tabelas">${t('save')}</button>`) +
      `<section class="card"><div class="tabs" role="tablist">${tabs}</div>${body}</section>`;
  }
  async function saveTabelas() {
    try {
      const rows = [...S.tdraft.entries()].map(([k, v]) => { const [tipo, nivel] = k.split('|'); return { tipo, nivel: +nivel, geracao: +v.geracao || 0, combustivel_hora: +v.combustivel_hora || 0 }; });
      const cols = [...S.cdraft.entries()].map(([cor, v]) => ({ cor, valor: v === '' ? null : +v }));
      await API.saveLevelTables(rows); await API.saveColours(cols);
      S.dirty = false; toast(t('tbOk')); await go('tabelas', null, true);
    } catch (e) { toast(errText(e), true); }
  }

  // ---------- definições ----------
  function vSettings() {
    if (!S.ver && HOST.version) HOST.version().then((v) => { S.ver = v; if (S.route === 'settings') render(); });
    const P = Prefs, st = P.state;
    const items = LANGS.map((l) => `<button type="button" class="lang${l.id === LANG ? ' on' : ''}" data-action="set-lang" data-lang="${l.id}" lang="${l.id}" aria-pressed="${l.id === LANG}"><span>${l.name}</span>${l.id === LANG ? ico('check', 16) : ''}</button>`).join('');
    const TM = { dark: 'tmDark', light: 'tmLight', system: 'tmSys', cute: 'tmCute', neon: 'tmNeon', ice: 'tmIce', sunset: 'tmSunset', forest: 'tmForest', paper: 'tmPaper', natal: 'tmXmas', natal_claro: 'tmXmasL' };
    const swatch = (id) => (id === 'system' ? `linear-gradient(135deg,${P.THEMES.dark.bg} 50%,${P.THEMES.light.bg} 50%)` : `linear-gradient(135deg,${P.THEMES[id].bg} 50%,${P.THEMES[id].ac} 50%)`);
    const themes = P.THEME_LIST.map((id) => `<button type="button" class="opt${st.theme === id ? ' on' : ''}" data-action="set-theme" data-theme="${id}" aria-pressed="${st.theme === id}"><span class="sw" style="background:${swatch(id)}"></span>${TM[id] ? t(TM[id]) : esc((P.THEMES[id] && P.THEMES[id].label) || id)}</button>`).join('');
    const AC = [['Verde', t('acGreen')], ['Azul', cn('Azul')], ['Roxa', cn('Roxa')], ['Laranja', cn('Laranja')], ['Rosa', cn('Rosa')], ['Turquesa', t('acTeal')], ...cAcc.map((k) => [k, k])];
    const known = Object.values(P.ACCENTS).map((h) => h.toUpperCase()), auto = st.accent === 'auto', rgb = st.accent === 'rgb';
    const accs = `<button type="button" class="opt${auto ? ' on' : ''}" data-action="set-acc" data-hex="auto" aria-pressed="${auto}"><span class="cdot acc-auto"></span>${t('acTheme')}</button>` +
      `<button type="button" class="opt${rgb ? ' on' : ''}" data-action="set-acc" data-hex="rgb" aria-pressed="${rgb}"><span class="cdot acc-rgb"></span>${t('acRgb')}</button>` +
      AC.map(([k, l]) => `<button type="button" class="opt${st.accent.toUpperCase() === P.ACCENTS[k] ? ' on' : ''}" data-action="set-acc" data-hex="${P.ACCENTS[k]}" aria-pressed="${st.accent.toUpperCase() === P.ACCENTS[k]}"><span class="cdot" style="background:${P.ACCENTS[k]}"></span>${l}</button>`).join('') +
      `<label class="opt${!auto && !rgb && !known.includes(st.accent.toUpperCase()) ? ' on' : ''}"><input type="color" data-acc-custom value="${P.accentHex().toLowerCase()}" aria-label="${t('acCustom')}">${t('acCustom')}</label>`;
    const SK = { classic: 'sdClassic', soft: 'sdSoft', arcade: 'sdArcade', bubble: 'sdBubble', wood: 'sdWood', crystal: 'sdCrystal', warm: 'sdWarm' };
    const sdot = (id) => `<span class="cdot" style="background:${P.SND_COLORS[id]}"></span>`;
    const chips = `<button type="button" data-nosnd class="opt${st.sndStyle === 'theme' ? ' on' : ''}" data-action="set-snd" data-style="theme" aria-pressed="${st.sndStyle === 'theme'}"><span class="cdot acc-auto"></span>${t('sndTheme')}</button>` +
      Object.keys(SK).map((id) => `<button type="button" data-nosnd class="opt${st.sndStyle === id ? ' on' : ''}" data-action="set-snd" data-style="${id}" aria-pressed="${st.sndStyle === id}">${sdot(id)}${t(SK[id])}</button>`).join('');
    const opts = (cur) => `<option value=""${cur === '' ? ' selected' : ''}>${t('sndDef')}</option>` + Object.keys(SK).map((id) => `<option value="${id}"${cur === id ? ' selected' : ''}>${t(SK[id])}</option>`).join('');
    const evs = [['hover', 'sndEvHover'], ['click', 'sndEvClick'], ['ok', 'sndEvOk'], ['err', 'sndEvErr']].map(([k, l]) => `<label class="fld"><span>${t(l)}</span><select data-snd-ev="${k}">${opts(st.ev[k])}</select></label>`).join('');
    const sndUi = `<h3 class="sub">${t('sndStyle')}</h3><div class="accs">${chips}</div><h3 class="sub">${t('sndCustom')}</h3><div class="evs">${evs}</div>`;
    const uiOpt = (id, k, sw) => `<button type="button" class="opt${st.ui === id ? ' on' : ''}" data-action="set-ui" data-ui="${id}" aria-pressed="${st.ui === id}"><span class="sw" style="background:${sw}"></span>${t(k)}</button>`;
    const uiCard = `<section class="card">${sh('spark', t('uiTitle'))}<p class="mu" style="margin:0">${t('uiDesc')}</p><div class="themes">${uiOpt('new', 'uiNew', 'linear-gradient(135deg,var(--ac),color-mix(in srgb,var(--ac) 40%,var(--p2)))')}${uiOpt('classic', 'uiClassic', 'var(--p2)')}</div></section>`;
    return head(t('stTitle'), t('stSub')) + uiCard +
      `<section class="card">${sh('globe', t('stLang'))}<p class="mu" style="margin:0">${t('stDesc')}</p><div class="langs">${items}</div></section>
<section class="card">${sh('palette', t('stTheme'))}<div class="themes">${themes}</div></section>
<section class="card">${sh('drop', t('stAccent'))}<div class="accs">${accs}</div>${rgb ? `<div class="snd"><label><span class="mu">${t('rgbSpeed')}</span><input type="range" min="0" max="100" value="${Math.round(st.rgbSpeed * 100)}" data-rgb-speed aria-label="${t('rgbSpeed')}"></label><label><span class="mu">${t('rgbInt')}</span><input type="range" min="0" max="100" value="${Math.round(st.rgbInt * 100)}" data-rgb-int aria-label="${t('rgbInt')}"></label></div>` : ''}</section>
<section class="card">${sh('sound', t('stSound'))}<div class="snd"><label class="hs"><input type="checkbox" data-snd-on${st.snd ? ' checked' : ''}>${t('sndOn')}</label>
<label><span class="mu">${t('sndVol')}</span><input type="range" min="0" max="100" value="${Math.round(st.vol * 100)}" data-snd-vol aria-label="${t('sndVol')}"></label></div>${sndUi}</section>
<section class="card${HOST.checkUpdate ? '' : ' desk'}">${sh('down', t('updTitle'))}<p class="mu" style="margin:0">${t('updVer', { v: esc(S.ver || '') })}</p><button type="button" class="btn" data-action="check-upd">${t('updCheck')}</button></section>
<section class="card desk">${sh('trash', t('unTitle'))}<p class="mu" style="margin:0">${t('unDesc')}</p><button type="button" class="btn dg" data-action="uninstall">${t('unBtn')}</button></section>`;
  }
  function changeLang(id) {
    setLang(id);
    S.authMsg = '';
    render();
  }

  // ---------- eventos ----------
  const actions = {
    nav: async (el) => {
      const g = el.dataset.grp;
      if (g && g !== S.grp) { if (!(await leaveOk())) return; S.grp = g; }
      go(el.dataset.route, el.dataset.param || null);
    },
    refresh: async () => {
      if (!(await leaveOk())) return;
      try {
        const prof = await getMe(S.me.id);
        if (!prof || prof.status !== 'ativo') { await API.signOut(); S.me = null; S.dirty = false; S.authMsg = prof && prof.status === 'recusado' ? t('aRefused') : t('aPending'); S.authErr = false; return renderAuth(); }
        S.me = prof; await loadTables();
        const lvl = eff(prof), chefe = isChefe(prof), gok = S.grp === 'pib' ? canPib(prof) : lvl !== 'membro';
        const ok = { farms: 1, account: 1, settings: 1, painel: gok, 'rk-stacks': gok, 'rk-boost': gok, 'rk-farms': gok, ranking: gok, membro: gok, aprov: lvl === 'admin' || canPib(prof), tabelas: lvl === 'admin', novidades: 1, logs: !!prof.is_owner, god: !!prof.is_owner, page: 1, user: chefe || canPib(prof) }[S.route];
        if (ok) await go(S.route, S.param, true); else await go(lvl === 'membro' ? 'farms' : 'painel', null, true);
      } catch (e) { toast(errText(e), true); }
    },
    logout: async () => { if (!(await leaveOk())) return; await API.signOut(); S.me = null; S.dirty = false; S.authMsg = ''; S.authMode = 'login'; renderAuth(); },
    'pw-forgot': async () => {
      const nick = String(($q('#auth-form input[name=nick]') || {}).value || '').trim();
      S.authErr = true;
      if (!/^[A-Za-z0-9_-]{3,16}$/.test(nick)) { S.authMsg = t('pwNeedNick'); return renderAuth(); }
      try { await API.requestPasswordReset(nick); S.authErr = false; S.authMsg = t('pwSent'); } catch (e) { S.authMsg = errText(e); }
      renderAuth();
    },
    'pw-gen': async (el) => {
      if (!confirm(t('pwConfirm', { u: el.dataset.nick }))) return;
      const A = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = new Uint32Array(12); crypto.getRandomValues(r);
      const pwd = Array.from(r, (n) => A[n % A.length]).join('');
      try { await API.resetPassword(el.dataset.uid, pwd); S.pwShown = { nick: el.dataset.nick, pw: pwd }; S.pwReqs = await API.pwRequests().catch(() => []); render(); }
      catch (e) { toast(errText(e), true); }
    },
    'pw-ignore': async (el) => { try { await API.ignorePwRequest(el.dataset.id); S.pwReqs = await API.pwRequests().catch(() => []); render(); } catch (e) { toast(errText(e), true); } },
    'pw-copy': async () => { try { await navigator.clipboard.writeText(S.pwShown.pw); toast(t('pwCopied')); } catch (e) { toast(S.pwShown.pw); } },
    'pw-hide': () => { S.pwShown = null; render(); },
    'auth-tab': (el) => { S.authMode = el.dataset.mode; S.authMsg = ''; renderAuth(); },
    csize: (el) => { S.csize = el.dataset.size === 'large' ? 'large' : 'small'; try { localStorage.setItem('farms.csize', S.csize); } catch (e) { /* ignora */ } render(); },
    'sim-copy': async () => { try { const rows = await API.myFarms(S.me.id); S.draft.length = 0; rows.forEach((r) => S.draft.push({ id: crypto.randomUUID(), cor: noColor(r.tipo) ? SEM_COR : r.cor, tipo: r.tipo, nivel: r.nivel, stacks: r.stacks, boost: !!r.boost, precisa_comb: r.precisa_comb !== false, abastecida: r.abastecida !== false })); saveSim(); render(); } catch (e) { toast(errText(e), true); } },
    'sim-clear': () => { if (S.draft.length && !window.confirm(t('simClearAsk'))) return; S.draft.length = 0; saveSim(); render(); },
    'add-farm': () => { S.draft.push({ id: crypto.randomUUID(), cor: noColor(firstTipo()) ? SEM_COR : CORES[0], tipo: firstTipo(), nivel: 1, stacks: 1, boost: false, precisa_comb: true, abastecida: true }); markDirty(); render(); },
    'del-farm': (el) => { const f = S.draft.splice(+el.dataset.i, 1)[0]; if (f && f.updated_at) S.removed.push(f.id); markDirty(); render(); },
    'save-farms': flushSave,
    'open-member': (el) => go('membro', el.dataset.id),
    approve: (el) => setProfile(el.dataset.id, eff(S.me) === 'admin' ? { status: 'ativo' } : { status: 'ativo', tags: ['pib'] }, t('okAppr')),
    reject: (el) => setProfile(el.dataset.id, { status: 'recusado' }, t('okRem')),
    tab: (el) => { S.tab = el.dataset.tab; render(); },
    'save-tabelas': saveTabelas,
    'set-lang': (el) => changeLang(el.dataset.lang),
    'pick-photo': () => $q('[data-avatar-file]').click(),
    'del-photo': async () => { try { await API.updateProfile(S.me.id, { avatar: null }); S.me.avatar = null; toast(t('acSaved')); render(); } catch (e) { toast(errText(e), true); } },
    'save-bio': async () => { const v = $q('#bio').value.slice(0, 200); try { await API.updateProfile(S.me.id, { bio: v }); S.me.bio = v; toast(t('acSaved')); } catch (e) { toast(errText(e), true); } },
    'req-name': async () => {
      const v = $q('#new-nick').value.trim();
      if (!/^[A-Za-z0-9_-]{3,16}$/.test(v)) return toast(t('aBadNick'), true);
      try { await API.requestName(S.me.id, v); toast(t('acNameOk')); await go('account', null, true); } catch (e) { toast(errText(e), true); }
    },
    'save-pw': async () => {
      const cur = $q('#pw-cur').value, nw = $q('#pw-new').value;
      if (nw.length < 8) return toast(t('aPwShort'), true);
      if (nw !== $q('#pw-new2').value) return toast(t('aPwMis'), true);
      try { await API.changePassword(cur, nw); toast(t('acPwOk')); render(); }
      catch (e) { toast(/Invalid login/i.test(e.message || '') ? t('acPwBad') : errText(e), true); }
    },
    'owner-tag': async (el) => {
      const cur = tagsOf(S.me), id = el.dataset.tag;
      try {
        await API.updateProfile(S.me.id, { tags: cur.includes(id) ? [] : [id] });
        S.me = await getMe(S.me.id); toast(t('okRole')); render();
      } catch (e) { toast(errText(e), true); }
    },
    'toggle-tag': (el) => {
      const p = S.profiles.find((x) => x.id === el.dataset.id); if (!p) return;
      const cur = tagsOf(p), id = el.dataset.tag;
      setProfile(p.id, { tags: cur.includes(id) ? [] : [id] }, t('okRole'));
    },
    'nw-new': () => { S.nwEdit = 'new'; render(); },
    'nw-edit': (el) => { S.nwEdit = el.dataset.id; render(); },
    'nw-cancel': () => { S.nwEdit = null; render(); },
    'nw-save': async (el) => {
      const v = String(($q('[data-nw=version]') || {}).value || '').trim(), b = String(($q('[data-nw=body]') || {}).value || '').trim();
      if (!b) return;
      try { await API.saveNews({ id: el.dataset.id || null, version: v, body: b }); toast(t('nwOk')); await go('novidades', null, true); } catch (e) { toast(errText(e), true); }
    },
    'nw-del': async (el) => {
      if (!window.confirm(t('nwDelAsk'))) return;
      try { await API.deleteNews(el.dataset.id); toast(t('nwOk')); await go('novidades', null, true); } catch (e) { toast(errText(e), true); }
    },
    'open-user': (el) => go('user', el.dataset.id),
    'upd-install': async () => { try { await HOST.openInstaller(); } catch (e) { toast(t('updFail'), true); } },
    'upd-skip': () => { S.upd = null; boot(true); },
    'check-upd': () => checkUpd(true),
    'god-set': async (el) => {
      const on = el.dataset.on === '1', p = (S.profiles || []).find((x) => x.id === el.dataset.id), nick = p ? p.nick : '';
      if (!confirm(on ? `Dar God Mode a ${nick}?\n\nFica com acesso total, igual ao teu.` : `Tirar o God Mode a ${nick}?`)) return;
      el.disabled = true;
      try { await API.setGodMode(el.dataset.id, on); S.gods = new Set(await API.godList().catch(() => [])); toast(on ? `${nick} tem agora God Mode.` : `${nick} já não tem God Mode.`); render(); }
      catch (e) { el.disabled = false; toast(errText(e), true); }
    },
    'fl-more': async (el) => {
      const last = (S.flogs || [])[S.flogs.length - 1]; if (!last) return;
      el.disabled = true;
      try { const more = await API.farmLogs(null, last.created_at); S.flogs = S.flogs.concat(more); S.flMore = more.length >= 200; render(); } catch (e) { el.disabled = false; toast(errText(e), true); }
    },
    'rel-approve': async (el) => {
      const v = el.dataset.v;
      if (!confirm(`Aprovar a atualização ${v}?

O texto vai para as Novidades e todos os utilizadores passam a recebê-la ao abrir a app.`)) return;
      el.disabled = true;
      try { await API.approveRelease(v); toast(`Atualização ${v} aprovada e publicada.`); await go('novidades', null, true); }
      catch (e) { el.disabled = false; toast(errText(e), true); }
    },
    'set-snd': (el) => { Prefs.setSndStyle(el.dataset.style); Prefs.playStyle(el.dataset.style === 'theme' ? null : el.dataset.style, 'ok'); render(); },
    'back-users': () => { S.atab = 'users'; go('aprov'); },
    atab: (el) => { S.atab = el.dataset.tab; render(); },
    'force-name': async (el) => {
      const v = $q('#force-nick').value.trim();
      if (!/^[A-Za-z0-9_-]{3,16}$/.test(v)) return toast(t('aBadNick'), true);
      try { await API.updateProfile(el.dataset.id, { nick: v }); toast(t('okName')); if (el.dataset.id === S.me.id) S.me.nick = v; await go('user', el.dataset.id, true); } catch (e) { toast(errText(e), true); }
    },
    'approve-name': async (el) => { try { await API.approveName(el.dataset.id); toast(t('okName')); } catch (e) { toast(errText(e), true); } await go('aprov', null, true); },
    'reject-name': async (el) => { try { await API.rejectName(el.dataset.id); toast(t('okRem')); } catch (e) { toast(errText(e), true); } await go('aprov', null, true); },
    'set-theme': (el) => { Prefs.setTheme(el.dataset.theme); render(); },
    'set-ui': (el) => { Prefs.setUi(el.dataset.ui); render.last = ''; render(); },
    'set-acc': (el) => { Prefs.setAccent(el.dataset.hex); render(); },
    uninstall: async () => {
      if (!confirm(t('unConfirm'))) return;
      try { if (!(await window.farmsHost.uninstall())) toast('Erro', true); } catch (e) { toast(errText(e), true); }
    }
  };
  $app.addEventListener('dblclick', (e) => {
    const om = e.target.closest('tr') && e.target.closest('tr').querySelector('[data-action="open-member"]');
    if (om && !e.target.closest('button,a,input,select')) { window.getSelection().removeAllRanges(); return go('membro', om.dataset.id); } const tr = e.target.closest('tr[data-uid]'); if (tr && !e.target.closest('button,a,input,select')) { window.getSelection().removeAllRanges(); go('user', tr.dataset.uid); } });
  // aspeto novo: onda ao tocar nos botões
  $app.addEventListener('pointerdown', (e) => {
    if (!ui2() || calm()) return;
    const b = e.target.closest('.btn,.nav button,.opt,.lang,.tabs button,.seg button'); if (!b || b.disabled) return;
    const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2, w = document.createElement('span');
    w.className = 'rip'; w.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
    b.style.overflow = 'hidden'; b.appendChild(w); setTimeout(() => w.remove(), 600);
  });
  $app.addEventListener('click', (e) => { const el = e.target.closest('[data-action]'); if (!el) return; const a = actions[el.dataset.action] || (God.actions && God.actions[el.dataset.action]); if (a) a(el); });
  $app.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('click')) { e.preventDefault(); e.target.click(); } });
  $app.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.id === 'auth-form') doAuth(new FormData(e.target)); });
  const onEdit = (e) => {
    const el = e.target;
    if (S.route === 'settings') {
      if (el.hasAttribute('data-snd-vol')) { Prefs.setVol(el.value / 100); }
      else if (el.hasAttribute('data-rgb-speed')) { Prefs.setRgb({ speed: el.value / 100 }); }
      else if (el.hasAttribute('data-rgb-int')) { Prefs.setRgb({ int: el.value / 100 }); }
      else if (el.hasAttribute('data-acc-custom')) { Prefs.setAccent(el.value); }
      return;
    }
    if (S.route === 'god') { God.onInput(el, e); return; }
    if (el.dataset && (el.dataset.cr || el.dataset.ci || el.dataset.ctop !== undefined)) return;
    if (S.route === 'farms' || S.route === 'user' || S.route === 'sim') return onFarmEdit(el);
    if (S.route === 'tabelas') {
      if (el.dataset.t) {
        const k = el.dataset.t + '|' + el.dataset.n;
        const cur = S.tdraft.get(k) || { ...rowOf(S.tables, el.dataset.t, el.dataset.n) };
        cur[el.dataset.fld || S.tab] = Math.max(0, parseFloat(el.value) || 0); S.tdraft.set(k, cur); S.dirty = true;
      } else if (el.dataset.cor) { S.cdraft.set(el.dataset.cor, el.value); S.dirty = true; }
    }
  };
  $app.addEventListener('input', onEdit);
  $app.addEventListener('change', (e) => {
    const d0 = e.target.dataset || {};
    if (d0.cr) { S.cr[d0.cr] = e.target.value; paintChart(d0.cr); return; }
    if (d0.ci) { S.ci[d0.ci] = e.target.value; paintChart(d0.ci); return; }
    if (d0.ctop !== undefined) { S.ctop = e.target.value; paintChart('top'); return; }
    if (e.target.dataset && e.target.dataset.sndEv) { Prefs.setSndEv(e.target.dataset.sndEv, e.target.value); Prefs.play(e.target.dataset.sndEv === 'hover' ? 'hover' : e.target.dataset.sndEv); return; }
    if (S.route === 'god' && e.target.dataset && e.target.dataset.gq !== undefined) { God.onInput(e.target); return render(); }
    if (e.target.dataset && e.target.dataset.action === 'logf') { S.logf = e.target.value; return render(); }
    if (d0.flop !== undefined) { S.flop = e.target.value; return render(); }
    if (d0.flwho !== undefined) { S.flwho = e.target.value; return render(); }
    if (d0.flq !== undefined) { S.flq = e.target.value; return render(); }
    if (e.target.dataset && e.target.dataset.logq !== undefined) { S.logq = e.target.value; return render(); }
    if (e.target.dataset && e.target.dataset.action === 'usort') { S.usort = e.target.value; return render(); }
    if (e.target.hasAttribute('data-avatar-file')) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      return readFile(f).then(async (url) => { await API.updateProfile(S.me.id, { avatar: url }); S.me.avatar = url; toast(t('acSaved')); render(); }).catch((er) => toast(errText(er), true));
    }
    if (e.target.hasAttribute('data-snd-on')) { Prefs.setSound(e.target.checked); if (e.target.checked) Prefs.play('ok'); return; }
    if (e.target.hasAttribute('data-acc-custom')) { Prefs.setAccent(e.target.value); return render(); }
    if (e.target.hasAttribute('data-snd-vol')) { Prefs.play('click'); return; }
    if (e.target.hasAttribute('data-rgb-speed') || e.target.hasAttribute('data-rgb-int')) return;
    if (e.target.hasAttribute('data-lang-select')) { setLang(e.target.value); S.authMsg = ''; return renderAuth(); }
    if (e.target.dataset.roleFor) return setProfile(e.target.dataset.roleFor, { role: e.target.value }, t('okRole'));
    onEdit(e);
  });

  God.init({ S, render, toast, go, errText, head, ico, ICON, roleLabel: roleLabel0, reload: async () => { await loadTables(); } });
  boot();
})();
