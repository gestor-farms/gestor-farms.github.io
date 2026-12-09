/* Modo Deus — só a conta principal. Edita farms, cores, cargos, abas, páginas, temas e textos. (Só em português.)
   Nada é guardado sozinho: tudo fica em rascunho até carregares em «Guardar alterações» (ou aceitares guardar ao sair). */
const God = (() => {
  let C = null; // contexto vindo do app.js: { S, go, render, toast, errText, head, ico, ICON, roleLabel, reload }
  const G = { tab: 'farms', ltab: 'geracao', sel: null, lang: 'pt-PT', q: '', pg: null };
  let D = null, B = null; // D = rascunho, B = estado guardado (para detetar alterações)
  const TABS = [['farms', 'Farms'], ['niveis', 'Tabelas de níveis'], ['cores', 'Cores'], ['cargos', 'Cargos'], ['abas', 'Abas e menu'], ['paginas', 'Páginas'], ['temas', 'Temas'], ['textos', 'Textos'], ['graficos', 'Gráficos']];
  const BASES = [['membro', 'Membro'], ['lider', 'Líder (vê todas as farms)'], ['admin', 'Administrador (gere tudo)']];
  const BTABS = [['painel', 'Painel AMG e BNK'], ['ranking', 'Ranking'], ['painel_pib', 'Painel PIB'], ['ranking_pib', 'Ranking PIB'], ['farms', 'As minhas farms'], ['sim', 'Simulação'], ['aprov', 'Aprovações e permissões'], ['novidades', 'Novidades'], ['logs', 'Logs'], ['god', 'Modo Deus'], ['settings', 'Definições']];
  const TCOLS = [['bg', 'Fundo'], ['p1', 'Painel'], ['p2', 'Painel 2'], ['ln', 'Linhas'], ['tx', 'Texto'], ['mu', 'Texto suave'], ['ac', 'Destaque']];
  const LISTS = ['groups', 'types', 'colours', 'roles', 'pages', 'themes', 'accents'];
  const clone = (x) => JSON.parse(JSON.stringify(x ?? null));
  const e = (x) => esc(x);
  const slug = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 30);
  const ok = () => C.S.me && C.S.me.is_owner;
  let U = 0; const uk = () => 'k' + (++U);
  const L = (name, root = D) => (root && root[name]) || [];
  const norm = (v) => (Array.isArray(v) ? [...v].sort().join('|') : v === undefined || v === null || v === false ? '' : String(v));
  const lab = (it) => String(it.label || it.title || (it.id && C.roleLabel && L('roles').some((r) => r._k === it._k || r.id === it.id) ? C.roleLabel(it.id) : '') || it.id || '?');

  function build() {
    const S = C.S, cfg = S.cfg || {};
    const tag = (arr) => (arr || []).map((x) => ({ ...clone(x), _k: uk() }));
    D = {
      groups: GROUP_DEFS.map((g) => { const l = g.label || (g.key ? t(g.key) : g.id); return { _k: uk(), id: g.id, key: g.key, label: l, _o: l, _cl: g.label }; }),
      types: Object.values(TYPES).map((ty) => ({ _k: uk(), id: ty.id, grp: ty.grp, fuel: !!ty.fuel, levels: lvCount(ty.id), color: !!ty.color, boost: ty.boost || 'double', label: tn(ty.id), _o: tn(ty.id), _cl: ty.label })),
      vals: new Map(),
      colours: CORES.map((id) => ({ _k: uk(), id, hex: COR_HEX[id], _old: true })),
      tabs: clone(cfg.tabs) || {},
      roles: S.rolesRows ? tag(S.rolesRows).sort((a, b) => (a.sort ?? 100) - (b.sort ?? 100)) : null,
      pages: tag(S.pages),
      themes: tag(cfg.themes), accents: tag(cfg.accents), texts: clone(cfg.texts) || {}
    };
    B = { ...clone({ ...D, vals: null }), vals: new Map() };
  }
  const usedType = (id) => ((C.S.all && C.S.all.farms) || []).filter((f) => f.tipo === id).length;
  const usedColour = (id) => ((C.S.all && C.S.all.farms) || []).filter((f) => f.cor === id).length;
  const usedRole = (id) => ((C.S.all && C.S.all.profiles) || []).filter((p) => (p.tags || []).includes(id)).length;
  const TYPES_D = (id) => L('types').find((x) => x.id === id);

  // ---------- alterações ----------
  const survivors = (name) => L(name).filter((x) => L(name, B).some((b) => b._k === x._k)).map((x) => x._k);
  const posChanged = (name, it) => { const a = survivors(name), b = L(name, B).filter((x) => a.includes(x._k)).map((x) => x._k); return a.indexOf(it._k) !== b.indexOf(it._k); };
  const rowState = (name, it, fields) => { const b = L(name, B).find((x) => x._k === it._k); if (!b) return 'new'; return fields.some((f) => norm(it[f]) !== norm(b[f])) ? 'chg' : ''; };
  // estado de um campo (caminho tipo «groups.2.label» ou «tabs.painel.hide»)
  function cur(path) {
    const p = path.split('.');
    if (LISTS.includes(p[0])) {
      const it = L(p[0])[+p[1]]; if (!it) return {};
      const b = L(p[0], B).find((x) => x._k === it._k); if (!b) return { s: 'new' };
      return norm(it[p[2]]) !== norm(b[p[2]]) ? { s: 'chg', o: b[p[2]] } : {};
    }
    if (p[0] === 'tabs') { const a = (D.tabs[p[1]] || {})[p[2]], b = (B.tabs[p[1]] || {})[p[2]]; return norm(a) !== norm(b) ? { s: 'chg', o: b } : {}; }
    return {};
  }
  const show = (v) => (Array.isArray(v) ? (v.length ? v.join(', ') : 'todos') : v === undefined || v === null || v === '' ? '(vazio)' : v === true ? 'sim' : v === false ? 'não' : String(v));
  const dotHtml = (r) => (r && r.s === 'chg' ? `<i class="gdot" title="Alterado — antes: ${e(show(r.o))}">● alterado</i>` : '');
  const newDot = (name, it) => (rowState(name, it, []) === 'new' ? '<i class="gdot nw" title="Ainda não guardado">novo</i>' : '');
  const posDot = (name, it) => (posChanged(name, it) ? '<i class="gdot" title="A posição mudou">↕ posição</i>' : '');
  const rmNote = (name, what) => { const gone = L(name, B).filter((b) => !L(name).some((x) => x._k === b._k)); return gone.length ? `<p class="gdot rm" style="margin:10px 0 0">Removido${gone.length > 1 ? 's' : ''} (por guardar): ${gone.map((b) => `${e(lab(b))} <button type="button" class="btn ghost" data-action="g-restore" data-list="${name}" data-k="${b._k}">Repor</button>`).join(' · ')}</p>` : ''; };

  function changes() {
    if (!D) return [];
    const out = [], add = (s, txt) => out.push({ s, t: txt });
    const lc = (sec, name, fields, nm) => {
      L(name).forEach((it) => { const b = L(name, B).find((x) => x._k === it._k); if (!b) return add(sec, `${nm} novo: ${lab(it)}`); fields.forEach(([f, fl]) => { if (norm(it[f]) !== norm(b[f])) add(sec, `${lab(b)} · ${fl}`); }); });
      L(name, B).forEach((b) => { if (!L(name).some((x) => x._k === b._k)) add(sec, `Removido: ${lab(b)}`); });
      const a = survivors(name); if (a.some((k) => posChanged(name, L(name).find((x) => x._k === k)))) add(sec, `Ordem alterada (${nm.toLowerCase()}s)`);
    };
    lc('farms', 'groups', [['label', 'nome']], 'Grupo');
    lc('farms', 'types', [['label', 'nome'], ['grp', 'grupo'], ['levels', 'níveis'], ['fuel', 'lista de combustível'], ['color', 'tem cor'], ['boost', 'booster']], 'Tipo');
    const vc = new Map(); D.vals.forEach((v, k) => { const [tp, nv] = k.split('|'), b = rowOf(C.S.tables, tp, nv); if ((+v.geracao || 0) !== (+b.geracao || 0) || (+v.combustivel_hora || 0) !== (+b.combustivel_hora || 0)) vc.set(tp, (vc.get(tp) || 0) + 1); });
    vc.forEach((n, tp) => add('farms', `Valores de ${(TYPES_D(tp) || { label: tp }).label}: ${n} nível(is)`));
    lc('cores', 'colours', [['id', 'nome'], ['hex', 'cor']], 'Cor');
    lc('cargos', 'roles', [['label', 'nome'], ['color', 'cor'], ['base', 'nível'], ['norank', 'ranking']], 'Cargo');
    new Set([...Object.keys(D.tabs), ...Object.keys(B.tabs)]).forEach((k) => ['label', 'icon', 'hide', 'order', 'roles'].forEach((f) => { if (norm((D.tabs[k] || {})[f]) !== norm((B.tabs[k] || {})[f])) add('abas', `Aba «${k}» · ${f === 'hide' ? 'visibilidade' : f === 'roles' ? 'cargos' : f === 'order' ? 'ordem' : f === 'icon' ? 'ícone' : 'nome'}`); }));
    lc('paginas', 'pages', [['title', 'título'], ['icon', 'ícone'], ['body', 'texto'], ['roles', 'quem vê']], 'Página');
    lc('temas', 'themes', [['label', 'nome'], ['mode', 'modo'], ...TCOLS.map(([k, l]) => [k, l.toLowerCase()])], 'Tema');
    lc('temas', 'accents', [['label', 'nome'], ['hex', 'cor']], 'Cor de destaque');
    new Set([...Object.keys(D.texts), ...Object.keys(B.texts)]).forEach((lg) => { const a = D.texts[lg] || {}, b = B.texts[lg] || {}; const n = new Set([...Object.keys(a), ...Object.keys(b)]); let c = 0; n.forEach((k) => { if ((a[k] || '') !== (b[k] || '')) c++; }); if (c) add('textos', `Textos (${lg}): ${c} alterado(s)`); });
    return out;
  }
  const dirty = () => !!D && changes().length > 0;

  // ---------- peças ----------
  const wrap = (html, r) => `<span class="gw">${html}${dotHtml(r)}</span>`;
  const inp = (path, val, o = {}) => { const r = cur(path); return wrap(`<input data-g="${path}"${o.k ? ` data-k="${o.k}"` : ''} type="${o.type || 'text'}" value="${e(val ?? '')}"${o.ph ? ` placeholder="${e(o.ph)}"` : ''}${o.w ? ` style="width:${o.w}"` : ''}${o.min !== undefined ? ` min="${o.min}"` : ''}${o.max !== undefined ? ` max="${o.max}"` : ''}${r.s === 'chg' ? ' class="gchg"' : ''}>`, r); };
  const raw = (path, val, o = {}) => `<input data-g="${path}"${o.k ? ` data-k="${o.k}"` : ''} type="${o.type || 'text'}" value="${e(val ?? '')}"${o.ph ? ` placeholder="${e(o.ph)}"` : ''}${o.w ? ` style="width:${o.w}"` : ''}>`;
  const chk = (path, v, label) => { const r = cur(path); return `<label class="row gw" style="gap:6px;align-items:center"><input type="checkbox" data-g="${path}" data-k="bool"${v ? ' checked' : ''}> <span>${label}</span>${dotHtml(r)}</label>`; };
  const sel = (path, pairs, cv, o = {}) => { const r = cur(path); return wrap(`<select data-g="${path}"${o.dis ? ' disabled' : ''}${r.s === 'chg' ? ' class="gchg"' : ''}>${pairs.map(([v, l]) => `<option value="${e(v)}"${String(v) === String(cv) ? ' selected' : ''}>${e(l)}</option>`).join('')}</select>`, r); };
  const btn = (act, label, attrs = '', cls = 'btn') => `<button type="button" class="${cls}" data-action="${act}" ${attrs}>${label}</button>`;
  const card = (title, inner, sub = '') => `<section class="card"><h2 style="margin:0 0 ${sub ? 4 : 12}px">${title}</h2>${sub ? `<p class="mu" style="margin:0 0 12px">${sub}</p>` : ''}${inner}</section>`;
  const table = (heads, rows) => `<div class="tw"><table><thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows || `<tr><td colspan="${heads.length}" class="mu">—</td></tr>`}</tbody></table></div>`;
  const arrows = (list, i) => `${btn('g-up', '▲', `data-list="${list}" data-i="${i}" aria-label="Subir"`)} ${btn('g-down', '▼', `data-list="${list}" data-i="${i}" aria-label="Descer"`)}`;

  function barHtml() {
    const ch = changes(), n = ch.length;
    const list = n ? `<details style="margin-top:6px"><summary class="mu" style="cursor:pointer">Ver o que mudou</summary><ul style="margin:6px 0 0;padding-inline-start:18px">${ch.slice(0, 40).map((c) => `<li>${e(c.t)}</li>`).join('')}${n > 40 ? `<li>…e mais ${n - 40}</li>` : ''}</ul></details>` : '';
    return `<div id="gbar" class="gbar${n ? ' on' : ''}"><div style="flex:1;min-width:0"><b>${n ? n + (n === 1 ? ' alteração por guardar' : ' alterações por guardar') : 'Sem alterações por guardar'}</b>${n ? '' : '<span class="mu"> — nada é guardado sozinho.</span>'}${list}</div>${btn('g-save', 'Guardar alterações', n ? '' : 'disabled', 'btn pr')}${btn('g-discard', 'Descartar', n ? '' : 'disabled')}</div>`;
  }
  function tabsHtml() {
    const cnt = {}; changes().forEach((c) => { cnt[c.s] = (cnt[c.s] || 0) + 1; });
    return TABS.map(([k, l]) => `<button type="button" data-action="g-tab" data-tab="${k}" class="${G.tab === k ? 'on' : ''}">${l}${cnt[k] ? ` <i class="gcnt" title="${cnt[k]} alteração(ões) por guardar">${cnt[k]}</i>` : ''}</button>`).join('');
  }
  function paint() {
    const b = document.getElementById('gbar'); if (b) b.outerHTML = barHtml();
    const t2 = document.getElementById('gtabs'); if (t2) t2.innerHTML = tabsHtml();
  }

  // ---------- Farms ----------
  function vFarms() {
    if (G.sel && TYPES_D(G.sel)) return vVals(TYPES_D(G.sel));
    G.sel = null;
    const gsel = L('groups').map((g) => [g.id, g.label]);
    const grows = L('groups').map((g, i) => `<tr><td>${inp(`groups.${i}.label`, g.label)} ${newDot('groups', g)}</td><td class="mu">${L('types').filter((x) => x.grp === g.id).length}</td><td class="r">${posDot('groups', g)} ${arrows('groups', i)} ${btn('g-del-group', 'Apagar', `data-i="${i}"${L('types').some((x) => x.grp === g.id) ? ' disabled title="Move ou apaga primeiro as farms deste grupo"' : ''}`, 'btn ghost')}</td></tr>`).join('');
    const trow = (ty, i) => `<tr><td>${inp(`types.${i}.label`, ty.label)} ${newDot('types', ty)}<div class="mu" style="font-size:11px">${e(ty.id)}</div></td><td>${sel(`types.${i}.grp`, gsel, ty.grp)}</td>
<td>${inp(`types.${i}.levels`, ty.levels, { type: 'number', k: 'int', min: 0, max: MAXLV, w: '72px' })}<div class="mu" style="font-size:11px">0 = sem níveis · máx. ${MAXLV}</div></td>
<td>${chk(`types.${i}.fuel`, ty.fuel, 'Lista de combustível')}${chk(`types.${i}.color`, ty.color, 'Tem cor')}</td>
<td>${sel(`types.${i}.boost`, [['double', 'Dobro da produção'], ['custom', 'Valor próprio']], ty.boost)}</td>
<td class="r">${posDot('types', ty)} ${arrows('types', i)} ${btn('g-vals', 'Valores', `data-id="${e(ty.id)}"`)} ${btn('g-del-type', 'Apagar', `data-i="${i}"`, 'btn ghost')}</td></tr>`;
    const trows = L('types').map((ty, i) => trow(ty, i)).join('');
    return card('Grupos', table(['Nome', 'Farms', ''], grows) + rmNote('groups') + `<div class="row" style="margin-top:12px;gap:8px">${raw('new.group', G.ng || '', { ph: 'Novo grupo…', w: '220px' })}${btn('g-add-group', 'Adicionar grupo')}</div>`, 'A ordem dos grupos aqui é a ordem em que aparecem nas farms e nas tabelas. Usa ▲▼ para trocar.') +
      card('Tipos de farm', table(['Nome', 'Grupo', 'Níveis', 'Opções', 'Booster', ''], trows) + rmNote('types') + `<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">${raw('new.type', G.nt || '', { ph: 'Novo tipo de farm…', w: '220px' })}${sel('new.typeGrp', gsel, G.ntg || (gsel[0] || [])[0])}${btn('g-add-type', 'Adicionar tipo')}</div>`, 'Cada farm pode ter entre 1 e ' + MAXLV + ' níveis (0 = sem níveis). Sem «lista de combustível», a farm precisa sempre de combustível (Sim) e não gasta. Mudar nomes aplica-se a todas as línguas.');
  }
  const vcell = (tipo, lv, fld) => {
    const k = tipo + '|' + lv, base = rowOf(C.S.tables, tipo, lv), d = D.vals.get(k) || base, ch = (+d[fld] || 0) !== (+base[fld] || 0);
    return `<td><span class="gw"><input type="number" min="0" step="any" data-gv="${e(k)}|${fld}" value="${d[fld] ?? 0}"${ch ? ' class="gchg"' : ''}>${ch ? `<i class="gdot" title="Alterado — antes: ${e(base[fld] ?? 0)}">● alterado</i>` : ''}</span></td>`;
  };
  // tabelas de níveis (todas as farms)
  function vNiveis() {
    const T = L('types'), tab = G.ltab;
    const btns = [['geracao', 'Geração por dia'], ['combustivel_hora', 'Combustível por hora'], ['cacto', 'Sem níveis (cacto e cana)']].map(([k, l]) => `<button type="button" data-action="g-ltab" data-tab="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('');
    let body;
    if (tab === 'cacto') {
      const list = T.filter((x) => !x.levels);
      body = table(['Farm', 'Por dia', 'Por dia com Booster 100%'], list.map((x) => `<tr><th scope="row">${e(x.label)}</th>${vcell(x.id, 1, 'geracao')}${vcell(x.id, 1, 'combustivel_hora')}</tr>`).join(''));
    } else {
      const cols = T.filter((x) => x.levels > 0 && (tab === 'geracao' || x.fuel)), top = Math.max(0, ...cols.map((x) => x.levels));
      body = table(['Nível', ...cols.map((x) => e(x.label))], Array.from({ length: top }, (_, i) => i + 1).map((n) => `<tr><th scope="row">${n}</th>${cols.map((x) => (n <= x.levels ? vcell(x.id, n, tab) : '<td class="mu">—</td>')).join('')}</tr>`).join(''));
    }
    return card('Tabelas de níveis', `<div class="tabs" role="tablist">${btns}</div>` + body, 'Valores por nível de cada farm. O número de níveis de cada farm define-se em «Farms». Também podes abrir uma farm só com «Valores».');
  }
  // página de valores de uma farm
  function vVals(ty) {
    const n = Math.max(1, ty.levels), c2 = ty.fuel ? 'Combustível/hora' : ty.boost === 'custom' ? 'Por dia com Booster 100%' : '', c1 = ty.boost === 'custom' && !ty.fuel ? 'Por dia' : 'Produção/dia';
    const cell = (lv, fld) => vcell(ty.id, lv, fld);
    const rows = Array.from({ length: n }, (_, j) => j + 1).map((lv) => `<tr><th scope="row">${ty.levels ? lv : '—'}</th>${cell(lv, 'geracao')}${c2 ? cell(lv, 'combustivel_hora') : ''}</tr>`).join('');
    return card('Valores de «' + e(ty.label) + '»', `<div class="row" style="margin-bottom:12px">${btn('g-vals-close', '← Voltar às farms')}</div>` + table(['Nível', c1, c2].filter((x) => x), rows),
      `Grupo: ${e((L('groups').find((g) => g.id === ty.grp) || {}).label || '—')} · ${ty.levels ? ty.levels + ' nível(is)' : 'sem níveis'}. As alterações ficam em rascunho até guardares.`);
  }

  // ---------- Cores ----------
  function vCores() {
    const rows = L('colours').map((c, i) => `<tr><td>${wrap(`<input type="color" data-g="colours.${i}.hex" value="${e(c.hex)}"${cur(`colours.${i}.hex`).s === 'chg' ? ' class="gchg"' : ''}>`, cur(`colours.${i}.hex`))}</td><td>${c._old ? `<b>${e(c.id)}</b>` : inp(`colours.${i}.id`, c.id)} ${newDot('colours', c)}</td><td class="mu">${usedColour(c.id)} farms</td><td class="r">${btn('g-del-colour', 'Apagar', `data-i="${i}"`, 'btn ghost')}</td></tr>`).join('');
    return card('Cores das farms', table(['Cor', 'Nome', 'Em uso', ''], rows) + rmNote('colours') + `<div class="row" style="margin-top:12px;gap:8px">${raw('new.colour', G.nc || '', { ph: 'Nova cor…', w: '200px' })}${btn('g-add-colour', 'Adicionar cor')}</div>`, '«Sem cor» é do sistema (cacto e cana).');
  }

  // ---------- Cargos ----------
  function vCargos() {
    if (!D.roles) return card('Cargos', '<p class="mu">A tabela de cargos ainda não existe. Corre o atualizar-tudo.sql no Supabase.</p>');
    const rows = D.roles.map((r, i) => {
      const n = usedRole(r.id);
      return `<tr><td>${wrap(`<input type="color" data-g="roles.${i}.color" value="${e(r.color)}"${cur(`roles.${i}.color`).s === 'chg' ? ' class="gchg"' : ''}>`, cur(`roles.${i}.color`))}</td><td><b>${e(r.id)}</b> ${newDot('roles', r)}${r.builtin ? '<div class="mu" style="font-size:11px">de origem</div>' : ''}</td><td>${inp(`roles.${i}.label`, r.label || '', { ph: C.roleLabel(r.id) })}</td>
<td>${sel(`roles.${i}.base`, BASES, r.base, { dis: r.builtin })}</td><td>${chk(`roles.${i}.norank`, r.norank, 'Sem ranking')}</td><td class="mu">${n}</td>
<td class="r">${posDot('roles', r)} ${arrows('roles', i)} ${r.builtin ? '' : btn('g-del-role', 'Apagar', `data-i="${i}"`, 'btn ghost')}</td></tr>`;
    }).join('');
    return card('Cargos', table(['Cor', 'Id', 'Nome', 'Nível', 'Ranking', 'Pessoas', ''], rows) + rmNote('roles') +
      `<div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap">${raw('new.role', G.nr || '', { ph: 'Novo cargo…', w: '200px' })}${sel('new.roleBase', BASES, G.nrb || 'membro')}${btn('g-add-role', 'Criar cargo')}</div>`,
      'O nível decide o que o cargo faz de verdade na base de dados: Membro (só as suas farms), Líder (vê todas as farms) ou Administrador (gere tudo; só o Chefe/Dono o atribui). A ordem (▲▼) é a ordem do ranking e das listas. Apagar um cargo deixa quem o tinha sem cargo (só quando guardares).');
  }

  // ---------- Abas e menu ----------
  function vAbas() {
    const list = [...BTABS, ...L('pages').filter((p) => p.id).map((p) => ['page:' + p.id, p.title + ' (página)'])];
    const roles = (D.roles || []).map((r) => [r.id, r.label || C.roleLabel(r.id)]);
    const rows = list.map(([k, l]) => {
      const c = D.tabs[k] || {}, lock = k === 'god' || k === 'settings';
      return `<tr><td><b>${e(l)}</b></td><td>${inp(`tabs.${k}.label`, c.label || '', { ph: 'nome' })}</td><td>${sel(`tabs.${k}.icon`, [['', 'por defeito'], ...Object.keys(C.ICON).map((x) => [x, x])], c.icon || '')}</td>
<td>${lock ? '<span class="mu">sempre visível</span>' : chk(`tabs.${k}.hide`, c.hide, 'Esconder')}</td><td>${inp(`tabs.${k}.order`, c.order ?? '', { type: 'number', k: 'num', w: '70px', ph: 'auto' })}</td>
<td><div class="row gw" style="gap:10px;flex-wrap:wrap">${roles.map(([id, lb]) => `<label class="row" style="gap:4px;align-items:center"><input type="checkbox" data-g="tabs.${k}.roles" data-role="${e(id)}"${(c.roles || []).includes(id) ? ' checked' : ''}> <span>${e(lb)}</span></label>`).join('')}${dotHtml(cur(`tabs.${k}.roles`))}</div></td></tr>`;
    }).join('');
    return card('Abas e menu', table(['Aba', 'Nome', 'Ícone', 'Visibilidade', 'Ordem', 'Só para estes cargos (vazio = todos)'], rows),
      'Restringir por cargo esconde a aba a quem não o tem; não dá acesso a dados que a base de dados já não permita. A ordem é um número (menor = mais acima). Páginas novas só aparecem aqui depois de guardadas.');
  }

  // ---------- Páginas ----------
  function vPaginas() {
    const roles = (D.roles || []).map((r) => [r.id, r.label || C.roleLabel(r.id)]);
    const p = G.pg;
    const form = p ? card(p._k ? 'Editar página' : 'Nova página',
      `<label class="fld">Título<input data-pg="title" value="${e(p.title)}" maxlength="40"></label>
<label class="fld">Ícone${sel('pg.icon', Object.keys(C.ICON).map((x) => [x, x]), p.icon || 'list')}</label>
<label class="fld">Texto (# título, - lista, linha em branco separa parágrafos)<textarea data-pg="body" rows="10" style="width:100%">${e(p.body)}</textarea></label>
<div class="fld"><span>Visível só para (vazio = todos)</span><div class="row" style="gap:10px;flex-wrap:wrap">${roles.map(([id, lb]) => `<label class="row" style="gap:4px;align-items:center"><input type="checkbox" data-pgrole="${e(id)}"${(p.roles || []).includes(id) ? ' checked' : ''}> <span>${e(lb)}</span></label>`).join('')}</div></div>
<div class="row" style="gap:8px;margin-top:12px">${btn('g-pg-save', 'Aplicar à página', '', 'btn pr')}${btn('g-pg-cancel', 'Cancelar')}</div>`, 'Isto só altera o rascunho. Para guardar de vez usa «Guardar alterações» no topo.') : '';
    const rows = L('pages').map((x, i) => { const st = rowState('pages', x, ['title', 'icon', 'body', 'roles']); return `<tr><td><b>${e(x.title)}</b> ${st === 'new' ? '<i class="gdot nw">nova</i>' : st === 'chg' ? '<i class="gdot">● alterada</i>' : ''}</td><td class="mu">${(x.roles || []).length ? e(x.roles.join(', ')) : 'todos'}</td><td class="r">${btn('g-pg-edit', 'Editar', `data-i="${i}"`)} ${btn('g-pg-del', 'Apagar', `data-i="${i}"`, 'btn ghost')}</td></tr>`; }).join('');
    return card('Páginas (abas novas)', table(['Página', 'Quem vê', ''], rows) + rmNote('pages') + `<div class="row" style="margin-top:12px">${btn('g-pg-new', 'Nova página', '', 'btn pr')}</div>`, 'Cada página aparece no menu. Podes ordená-la e renomeá-la em «Abas e menu».') + form;
  }

  // ---------- Temas ----------
  function vTemas() {
    const rows = L('themes').map((th, i) => `<tr><td>${inp(`themes.${i}.label`, th.label)} ${newDot('themes', th)}<div class="mu" style="font-size:11px">${e(th.id)}</div></td><td>${sel(`themes.${i}.mode`, [['dark', 'Escuro'], ['light', 'Claro']], th.mode)}</td>${TCOLS.map(([k]) => `<td>${wrap(`<input type="color" data-g="themes.${i}.${k}" value="${e(th[k])}"${cur(`themes.${i}.${k}`).s === 'chg' ? ' class="gchg"' : ''}>`, cur(`themes.${i}.${k}`))}</td>`).join('')}<td class="r">${btn('g-del-theme', 'Apagar', `data-i="${i}"`, 'btn ghost')}</td></tr>`).join('');
    const arows = L('accents').map((a, i) => `<tr><td>${inp(`accents.${i}.label`, a.label)} ${newDot('accents', a)}</td><td>${wrap(`<input type="color" data-g="accents.${i}.hex" value="${e(a.hex)}"${cur(`accents.${i}.hex`).s === 'chg' ? ' class="gchg"' : ''}>`, cur(`accents.${i}.hex`))}</td><td class="r">${btn('g-del-acc', 'Apagar', `data-i="${i}"`, 'btn ghost')}</td></tr>`).join('');
    return card('Temas novos', table(['Nome', 'Modo', ...TCOLS.map((x) => x[1]), ''], rows) + rmNote('themes') + `<div class="row" style="margin-top:12px;gap:8px">${raw('new.theme', G.nth || '', { ph: 'Novo tema…', w: '200px' })}${btn('g-add-theme', 'Criar tema')}</div>`, 'Os temas novos aparecem nas Definições de todos. Começam com as cores do tema escuro.') +
      card('Cores de destaque', table(['Nome', 'Cor', ''], arows) + rmNote('accents') + `<div class="row" style="margin-top:12px;gap:8px">${raw('new.acc', G.nac || '', { ph: 'Nova cor de destaque…', w: '200px' })}${btn('g-add-acc', 'Adicionar')}</div>`);
  }

  // ---------- Textos ----------
  function vTextos() {
    const lang = G.lang, base = Object.assign({}, PT, STR[lang] || {}), q = G.q.trim().toLowerCase();
    const keys = Object.keys(base).filter((k) => typeof base[k] === 'string' && (!q || k.toLowerCase().includes(q) || base[k].toLowerCase().includes(q))).slice(0, 60);
    const cu = (D.texts[lang] = D.texts[lang] || {}), bu = (B.texts[lang] || {});
    const rows = keys.map((k) => { const ch = (cu[k] || '') !== (bu[k] || ''); return `<tr><td class="mu" style="font-size:11px">${e(k)}</td><td class="mu">${e(base[k].slice(0, 120))}</td><td><span class="gw"><input data-tx="${e(k)}" value="${e(cu[k] ?? '')}" placeholder="(original)" style="width:100%"${ch ? ' class="gchg"' : ''}>${ch ? `<i class="gdot" title="Antes: ${e(show(bu[k]))}">● alterado</i>` : ''}</span></td></tr>`; }).join('');
    const n = Object.values(D.texts).reduce((s, m) => s + Object.keys(m || {}).length, 0);
    return card('Textos do app', `<div class="row" style="gap:10px;margin-bottom:12px;flex-wrap:wrap">${sel('lang', LANGS.map((l) => [l.id, l.name]), lang)}<input data-gq type="search" value="${e(G.q)}" placeholder="Procurar texto ou chave…" style="min-width:260px"></div>` + table(['Chave', 'Original', 'O teu texto'], rows),
      `Mostra os primeiros 60 resultados. Escreve um texto para substituir o original; deixa em branco para voltar ao original. Mantém os marcadores como {n}. Textos alterados: ${n}.`);
  }

  // ---------- Gráficos (ações imediatas: não passam pelo rascunho) ----------
  function vGraficos() {
    const b = (scope, chart, label) => btn('g-snap', label, `data-scope="${scope}" data-chart="${chart || ''}"`);
    const row = (title, inner, sub = '') => `<div style="margin:0 0 18px"><h3 style="margin:0 0 6px;font-size:15px">${title}</h3>${sub ? `<p class="mu" style="margin:0 0 8px">${sub}</p>` : ''}<div class="row" style="gap:8px;flex-wrap:wrap">${inner}</div></div>`;
    const danger = `<section class="card gdanger"><h2>Zona perigosa</h2><p class="mu" style="margin:0 0 12px">Apaga <b>todo o histórico de todos os gráficos</b> (painel AMG e BNK, painel PIB, gráficos de cada membro e farms mais produtivas). Não dá para desfazer. Os gráficos voltam a encher a partir da próxima atualização.</p><label class="fld">Para confirmar, escreve <b>DELETE</b> (em maiúsculas)<input data-gdel autocomplete="off" spellcheck="false" style="max-width:260px"></label><div class="row" style="margin-top:12px"><button type="button" id="g-del-btn" class="btn dng" data-action="g-del-charts" disabled>Apagar todos os gráficos</button></div></section>`;
    return card('Atualização dos gráficos', row('Tudo de uma vez', b('all', '', 'Atualizar tudo'), 'Gráficos de todos os utilizadores + gráficos do painel + farms mais produtivas.') +
      row('Por grupo', b('users', '', 'Gráficos de todos os utilizadores') + b('panel', '', 'Gráficos do painel')) +
      row('Gráfico a gráfico (painel)', b('chart', 'total', 'Total produzido') + b('chart', 'avg', 'Média por membro e membros') + b('chart', 'stacks', 'Stacks') + b('chart', 'boost', 'Stacks com boost') + b('chart', 'top', 'Farms mais produtivas')),
      'Estes botões agem logo, sem passar por «Guardar alterações». Cada um tira uma fotografia nova das farms agora e fica registada como atualização manual: aparece nos gráficos de tempo só com o intervalo «Todas as atualizações». As atualizações normais continuam a ser às 06:00 (GMT).') + vUpdates() + danger;
  }
  // lista de atualizações: apagar uma inteira ou só um dos gráficos dela
  const CH_LABEL = { users: 'Utilizadores', total: 'Total produzido', avg: 'Média e membros', stacks: 'Stacks', boost: 'Stacks com boost' };
  const SNAP_PAGE = 50;
  async function loadUpdates() {
    G.snapsLoading = true;
    try { G.snaps = await API.chartUpdates(); G.snapsErr = null; } catch (err) { G.snaps = []; G.snapsErr = C.errText(err); }
    G.snapsLoading = false; if (G.tab === 'graficos') C.render();
  }
  const whenTxt = (iso) => new Date(iso).toLocaleString('pt-PT', { dateStyle: 'short', timeStyle: 'medium' });
  function vUpdates() {
    if (!G.snaps && !G.snapsLoading) { loadUpdates(); }
    const sub = 'Apaga uma atualização específica: o botão «Apagar tudo» tira-a de todos os gráficos; o ✕ ao lado de cada gráfico tira-a só desse gráfico (nos painéis AMG e BNK e PIB). «Utilizadores» são os gráficos de «As minhas farms» e da página de cada membro. Não dá para desfazer.';
    if (!G.snaps) return card('Apagar uma atualização', '<p class="mu">A carregar…</p>', sub);
    const all = G.snaps, n = Math.min(all.length, G.snapsN || SNAP_PAGE);
    const rows = all.slice(0, n).map((s, i) => {
      const parts = [...(s.users ? ['users'] : []), ...(s.charts || []).filter((c) => CH_LABEL[c])];
      const chips = parts.map((c) => `<span class="row" style="display:inline-flex;gap:2px;align-items:center;border:1px solid var(--ln);border-radius:8px;padding:2px 2px 2px 8px;margin:2px">${e(CH_LABEL[c])}${c === 'users' ? ` <span class="mu">(${s.users})</span>` : ''}${btn('g-upd-del', '✕', `data-i="${i}" data-chart="${c}" title="Apagar só «${e(CH_LABEL[c])}» desta atualização" aria-label="Apagar só ${e(CH_LABEL[c])} desta atualização" style="padding:2px 8px;min-height:0"`, 'btn ghost')}</span>`).join('');
      return `<tr><td style="white-space:nowrap"><b>${e(whenTxt(s.taken_at))}</b><div class="mu" style="font-size:11px">${s.kind === 'manual' ? 'manual' : 'automática (06:00)'}</div></td><td>${chips || '<span class="mu">vazia</span>'}</td><td class="r">${btn('g-upd-del', 'Apagar tudo', `data-i="${i}" data-chart="" style="color:#ff6b70;border-color:#e5484d"`, 'btn ghost')}</td></tr>`;
    }).join('');
    const more = all.length > n ? `<div class="row" style="margin-top:12px">${btn('g-upd-more', `Mostrar mais (${all.length - n})`)}</div>` : '';
    const err = G.snapsErr ? `<p class="mu" style="color:var(--er)">${e(G.snapsErr)}</p>` : '';
    return card('Apagar uma atualização', err + `<div class="row" style="margin-bottom:12px;gap:8px">${btn('g-upd-reload', 'Recarregar lista')}<span class="mu">${all.length} atualizações</span></div>` + table(['Atualização', 'Gráficos (✕ apaga só esse)', ''], rows) + more, sub);
  }
  const SECTIONS = { farms: vFarms, niveis: vNiveis, cores: vCores, cargos: vCargos, abas: vAbas, paginas: vPaginas, temas: vTemas, textos: vTextos, graficos: vGraficos };
  function view() {
    if (!ok()) return C.head('Modo Deus', '');
    if (!D) build();
    const inVals = G.tab === 'farms' && G.sel;
    return C.head('Modo Deus', 'Tudo o que o app tem pode ser criado, alterado ou apagado aqui. As alterações valem para todos os utilizadores e só são guardadas quando tu o decides.') +
      barHtml() + (inVals ? '' : `<section class="card" style="padding-bottom:8px"><div class="tabs" role="tablist" id="gtabs">${tabsHtml()}</div></section>`) + SECTIONS[G.tab]();
  }

  // ---------- edição (rascunho) ----------
  function setPath(path, val, el) {
    const p = path.split('.'); let o = D;
    for (let i = 0; i < p.length - 1; i++) { if (o[p[i]] === undefined) o[p[i]] = {}; o = o[p[i]]; }
    const k = p[p.length - 1];
    if (k === 'roles' && el && el.dataset.role) { const a = new Set(o.roles || []); if (el.checked) a.add(el.dataset.role); else a.delete(el.dataset.role); o.roles = [...a]; return; }
    o[k] = val;
  }
  function refresh(el) {
    const d = el.dataset; let r = {};
    if (d.g) r = cur(d.g);
    else if (d.gv) { const [tp, nv, fld] = d.gv.split('|'), b = rowOf(C.S.tables, tp, nv), v = D.vals.get(tp + '|' + nv) || b; r = (+v[fld] || 0) !== (+b[fld] || 0) ? { s: 'chg', o: b[fld] } : {}; }
    else if (d.tx !== undefined) { const a = (D.texts[G.lang] || {})[d.tx] || '', b = (B.texts[G.lang] || {})[d.tx] || ''; r = a !== b ? { s: 'chg', o: b } : {}; }
    const w = el.closest('.gw');
    if (w) { el.classList.toggle('gchg', r.s === 'chg'); const old = w.querySelector('.gdot'); if (old) old.remove(); if (r.s === 'chg') w.insertAdjacentHTML('beforeend', dotHtml(r)); }
    paint();
  }
  function onInput(el, ev) {
    if (!D) return true;
    const d = el.dataset, isChange = !!ev && ev.type === 'change';
    if (d.g) {
      let v = el.type === 'checkbox' ? el.checked : el.value;
      if (d.k === 'num') v = v === '' ? undefined : Number(v);
      if (d.k === 'int') { v = Math.max(0, Math.min(MAXLV, Math.round(Number(v) || 0))); if (isChange) el.value = v; }
      if (d.g.startsWith('new.')) { const m = { 'new.group': 'ng', 'new.type': 'nt', 'new.typeGrp': 'ntg', 'new.colour': 'nc', 'new.role': 'nr', 'new.roleBase': 'nrb', 'new.theme': 'nth', 'new.acc': 'nac' }; G[m[d.g]] = v; return true; }
      if (d.g === 'lang') { if (isChange) { G.lang = v; C.render(); } return true; }
      if (d.g === 'pg.icon') { if (G.pg) G.pg.icon = v; return true; }
      setPath(d.g, v, el);
      if (isChange && /\.(fuel|boost|grp)$/.test(d.g)) { C.render(); return true; }
      refresh(el); return true;
    }
    if (d.gv) { const [tipo, nivel, fld] = d.gv.split('|'), k = tipo + '|' + nivel, cu = D.vals.get(k) || { ...rowOf(C.S.tables, tipo, nivel) }; cu[fld] = Math.max(0, parseFloat(el.value) || 0); D.vals.set(k, cu); refresh(el); return true; }
    if (d.pg !== undefined && G.pg) { G.pg[d.pg] = el.value; return true; }
    if (d.pgrole && G.pg) { const a = new Set(G.pg.roles || []); if (el.checked) a.add(d.pgrole); else a.delete(d.pgrole); G.pg.roles = [...a]; return true; }
    if (d.tx !== undefined) { const m = (D.texts[G.lang] = D.texts[G.lang] || {}); if (el.value.trim()) m[d.tx] = el.value; else delete m[d.tx]; refresh(el); return true; }
    if (d.gq !== undefined) { G.q = el.value; return true; }
    if (d.gdel !== undefined) { const b = document.getElementById('g-del-btn'); if (b) b.disabled = el.value !== 'DELETE'; return true; }
    return false;
  }

  // ---------- guardar ----------
  const clean = (o) => { Object.keys(o).forEach((k) => { const v = o[k]; if (v === '' || v === undefined || v === false || (Array.isArray(v) && !v.length)) delete o[k]; }); return o; };
  const strip = (it) => { const o = { ...it }; Object.keys(o).forEach((k) => { if (k[0] === '_') delete o[k]; }); return o; };
  const saves = {
    farms: async () => {
      const ids = D.types.map((x) => x.id);
      if (new Set(ids).size !== ids.length) throw new Error('Há tipos repetidos.');
      if (D.types.some((x) => !String(x.label || '').trim()) || D.groups.some((g) => !String(g.label || '').trim())) throw new Error('Há grupos ou tipos sem nome.');
      const groups = D.groups.map((g) => { const o = { id: g.id }; if (g.key) o.key = g.key; const lb = g.label !== g._o ? g.label : g._cl; if (lb) o.label = lb; return o; });
      const types = D.types.map((x) => { const o = { id: x.id, grp: x.grp, fuel: !!x.fuel, levels: Math.max(0, Math.min(MAXLV, Math.round(+x.levels || 0))), color: !!x.color, boost: x.boost }; const lb = x.label !== x._o ? x.label : x._cl; if (lb) o.label = lb; return o; });
      await API.saveConfig('groups', groups); await API.saveConfig('types', types);
      const rows = [];
      D.vals.forEach((v, k) => { const [tipo, nivel] = k.split('|'), b = rowOf(C.S.tables, tipo, nivel); if (!TYPES_D(tipo)) return; if ((+v.geracao || 0) === (+b.geracao || 0) && (+v.combustivel_hora || 0) === (+b.combustivel_hora || 0)) return; rows.push({ tipo, nivel: +nivel, geracao: +v.geracao || 0, combustivel_hora: +v.combustivel_hora || 0 }); });
      await API.saveLevelTables(rows);
      for (const b of B.types) if (!D.types.some((x) => x._k === b._k)) await API.deleteLevels(b.id);
    },
    cores: async () => {
      const list = D.colours.map((c) => ({ id: String(c.id).trim(), hex: c.hex })).filter((c) => c.id);
      if (!list.length) throw new Error('Tem de haver pelo menos uma cor.');
      if (new Set(list.map((c) => c.id)).size !== list.length) throw new Error('Há cores repetidas.');
      await API.saveConfig('colours', list);
    },
    cargos: async () => {
      if (!D.roles) return;
      for (const b of L('roles', B)) if (!D.roles.some((r) => r._k === b._k)) { await API.moveRoleUsers(b.id, null); await API.deleteRole(b.id); }
      let i = 0;
      for (const r of D.roles) { i++; await API.saveRole({ id: r.id, label: (r.label || '').trim() || null, color: r.color, base: r.base, norank: !!r.norank, sort: i * 10 }); }
    },
    abas: async () => { const o = {}; Object.entries(D.tabs).forEach(([k, v]) => { const c = clean({ ...v }); if (Object.keys(c).length) o[k] = c; }); await API.saveConfig('tabs', o); },
    paginas: async () => {
      for (const b of L('pages', B)) if (!D.pages.some((p) => p._k === b._k)) await API.deletePage(b.id);
      for (const p of D.pages) { if (rowState('pages', p, ['title', 'icon', 'body', 'roles']) === '') continue; await API.savePage({ id: p.id || null, title: p.title.trim(), icon: p.icon || 'list', body: p.body, roles: p.roles && p.roles.length ? p.roles : null }); }
    },
    temas: async () => {
      const th = D.themes.filter((x) => x.id && x.label).map(strip);
      await API.saveConfig('themes', th); await API.saveConfig('accents', D.accents.filter((a) => a.label && /^#[0-9a-f]{6}$/i.test(a.hex)).map(strip));
    },
    textos: async () => { const o = {}; Object.entries(D.texts).forEach(([l, m]) => { if (m && Object.keys(m).length) o[l] = m; }); await API.saveConfig('texts', o); }
  };
  async function saveAll() {
    const sec = new Set(changes().map((c) => c.s));
    for (const k of ['farms', 'cores', 'cargos', 'abas', 'paginas', 'temas', 'textos']) if (sec.has(k)) await saves[k]();
    await C.reload(); D = null; B = null; G.sel = null; G.pg = null;
  }

  // ---------- perguntar ao sair ----------
  function leave() {
    return new Promise((res) => {
      const ch = changes(), ov = document.createElement('div');
      ov.className = 'gmodal'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Alterações por guardar');
      ov.innerHTML = `<div class="gbox"><h2>Guardar as alterações?</h2><p class="mu" style="margin:6px 0">Tens ${ch.length} ${ch.length === 1 ? 'alteração' : 'alterações'} no Modo Deus que ainda não foram guardadas.</p><ul style="margin:6px 0 14px;padding-inline-start:18px;max-height:30vh;overflow:auto">${ch.slice(0, 8).map((c) => `<li>${e(c.t)}</li>`).join('')}${ch.length > 8 ? `<li>…e mais ${ch.length - 8}</li>` : ''}</ul><div class="row" style="gap:8px"><button type="button" class="btn pr" data-o="save">Guardar e sair</button><button type="button" class="btn" data-o="drop">Sair sem guardar</button><button type="button" class="btn ghost" data-o="stay">Ficar</button></div></div>`;
      const done = (v) => { document.removeEventListener('keydown', onKey, true); ov.remove(); res(v); };
      const onKey = (k) => { if (k.key === 'Escape') { k.preventDefault(); done(false); } };
      document.addEventListener('keydown', onKey, true);
      ov.addEventListener('click', async (ev) => {
        const o = ev.target.closest('[data-o]'); if (!o) return;
        if (o.dataset.o === 'stay') return done(false);
        if (o.dataset.o === 'drop') { D = null; B = null; G.sel = null; G.pg = null; return done(true); }
        ov.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        try { await saveAll(); C.toast('Guardado.'); done(true); } catch (err) { C.toast(C.errText(err), true); ov.querySelectorAll('button').forEach((b) => { b.disabled = false; }); }
      });
      document.body.appendChild(ov);
      const f = ov.querySelector('[data-o="save"]'); if (f) f.focus();
    });
  }

  // ---------- ações ----------
  const moveIn = (name, i, d) => {
    const a = L(name), key = name === 'types' ? 'grp' : null; let j = i + d;
    while (j >= 0 && j < a.length && key && a[j][key] !== a[i][key]) j += d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
  };
  const actions = {
    'g-tab': (el) => { G.tab = el.dataset.tab; G.sel = null; C.render(); },
    'g-save': () => { if (!dirty()) return; return (async () => { try { await saveAll(); C.toast('Guardado.'); C.render(); } catch (err) { C.toast(C.errText(err), true); } })(); },
    'g-discard': () => { if (!dirty()) return; if (!window.confirm('Descartar todas as alterações por guardar?')) return; D = null; B = null; G.sel = null; G.pg = null; C.render(); },
    'g-snap': async (el) => { el.disabled = true; try { await API.snapshotNow(el.dataset.scope, el.dataset.chart || null); C.toast('Gráficos atualizados.'); G.snaps = null; C.render(); } catch (err) { C.toast(C.errText(err), true); } el.disabled = false; },
    'g-upd-reload': () => { G.snaps = null; C.render(); },
    'g-upd-more': () => { G.snapsN = (G.snapsN || SNAP_PAGE) + SNAP_PAGE; C.render(); },
    'g-upd-del': async (el) => {
      const s = (G.snaps || [])[+el.dataset.i]; if (!s) return;
      const ch = el.dataset.chart || null, when = whenTxt(s.taken_at);
      const msg = ch ? `Apagar «${CH_LABEL[ch]}» da atualização de ${when}?\n\nOs outros gráficos dessa atualização ficam. Não dá para desfazer.` : `Apagar a atualização de ${when} de todos os gráficos?\n\nNão dá para desfazer.`;
      if (!window.confirm(msg)) return;
      el.disabled = true;
      try { await API.deleteChartUpdate(s.taken_at, ch); C.toast(ch ? `«${CH_LABEL[ch]}» apagado dessa atualização.` : 'Atualização apagada.'); G.snaps = null; C.render(); }
      catch (err) { C.toast(C.errText(err), true); el.disabled = false; }
    },
    'g-del-charts': async (el) => {
      const inp = document.querySelector('[data-gdel]');
      if (!inp || inp.value !== 'DELETE') return C.toast('Escreve DELETE em maiúsculas para confirmar.', true);
      el.disabled = true;
      try { await API.deleteCharts(); inp.value = ''; C.toast('Todos os gráficos foram apagados.'); G.snaps = null; C.render(); } catch (err) { C.toast(C.errText(err), true); el.disabled = true; }
    },
    'g-ltab': (el) => { G.ltab = el.dataset.tab; C.render(); },
    'g-up': (el) => { moveIn(el.dataset.list, +el.dataset.i, -1); C.render(); },
    'g-down': (el) => { moveIn(el.dataset.list, +el.dataset.i, 1); C.render(); },
    'g-restore': (el) => { const b = L(el.dataset.list, B).find((x) => x._k === el.dataset.k); if (!b) return; D[el.dataset.list].push(clone(b)); C.render(); },
    'g-add-group': () => { const n = (G.ng || '').trim(); if (!n) return C.toast('Escreve primeiro o nome do grupo.', true); let id = slug(n) || 'grupo'; while (D.groups.some((g) => g.id === id)) id += '_'; D.groups.push({ _k: uk(), id, label: n, _o: n }); G.ng = ''; C.render(); },
    'g-del-group': (el) => { D.groups.splice(+el.dataset.i, 1); C.render(); },
    'g-add-type': () => {
      const n = (G.nt || '').trim(), grp = G.ntg || (D.groups[0] || {}).id; if (!n) return C.toast('Escreve primeiro o nome do tipo.', true); if (!grp) return;
      if (D.types.some((x) => x.id.toLowerCase() === n.toLowerCase())) return C.toast('Esse tipo já existe.', true);
      D.types.push({ _k: uk(), id: n, grp, fuel: true, levels: 12, color: true, boost: 'double', label: n, _o: n }); G.nt = ''; C.render();
    },
    'g-del-type': (el) => {
      const ty = D.types[+el.dataset.i], n = usedType(ty.id);
      if (n) return C.toast(n + ' farm(s) usam este tipo. Apaga-as ou muda-as primeiro.', true);
      D.types.splice(+el.dataset.i, 1); if (G.sel === ty.id) G.sel = null; C.render();
    },
    'g-vals': (el) => { G.sel = el.dataset.id; window.scrollTo && window.scrollTo(0, 0); C.render(); },
    'g-vals-close': () => { G.sel = null; C.render(); },
    'g-add-colour': () => { const n = (G.nc || '').trim(); if (!n) return C.toast('Escreve primeiro o nome da cor.', true); if (D.colours.some((c) => String(c.id).toLowerCase() === n.toLowerCase())) return C.toast('Essa cor já existe.', true); D.colours.push({ _k: uk(), id: n, hex: '#888888' }); G.nc = ''; C.render(); },
    'g-del-colour': (el) => { const c = D.colours[+el.dataset.i], n = usedColour(c.id); if (n) return C.toast(n + ' farm(s) usam esta cor.', true); D.colours.splice(+el.dataset.i, 1); C.render(); },
    'g-add-role': () => {
      if (!D.roles) return;
      const n = (G.nr || '').trim(), id = slug(n); if (!n) return C.toast('Escreve primeiro o nome do cargo.', true); if (!id || id.length < 2) return C.toast('Nome de cargo inválido.', true);
      if (D.roles.some((r) => r.id === id)) return C.toast('Já existe um cargo com esse id.', true);
      D.roles.push({ _k: uk(), id, label: n, color: '#8A94A0', base: G.nrb || 'membro', norank: false, builtin: false }); G.nr = ''; C.render();
    },
    'g-del-role': (el) => { const r = D.roles[+el.dataset.i]; if (!r || r.builtin) return; D.roles.splice(+el.dataset.i, 1); C.render(); },
    'g-pg-new': () => { G.pg = { title: '', icon: 'list', body: '', roles: [] }; C.render(); },
    'g-pg-edit': (el) => { G.pg = clone(D.pages[+el.dataset.i]); C.render(); },
    'g-pg-cancel': () => { G.pg = null; C.render(); },
    'g-pg-save': () => {
      const p = G.pg; if (!p || !p.title.trim()) return C.toast('A página precisa de um título.', true);
      const i = p._k ? D.pages.findIndex((x) => x._k === p._k) : -1;
      if (i >= 0) D.pages[i] = { ...D.pages[i], title: p.title.trim(), icon: p.icon || 'list', body: p.body, roles: p.roles || [] };
      else D.pages.push({ _k: uk(), id: '', title: p.title.trim(), icon: p.icon || 'list', body: p.body, roles: p.roles || [] });
      G.pg = null; C.render();
    },
    'g-pg-del': (el) => { D.pages.splice(+el.dataset.i, 1); C.render(); },
    'g-add-theme': () => {
      const n = (G.nth || '').trim(); if (!n) return C.toast('Escreve primeiro o nome do tema.', true); let id = slug(n); if (id.length < 2) id = 'tema_' + id; while (D.themes.some((x) => x.id === id) || Prefs.THEMES[id]) id += '_';
      const b = Prefs.THEMES.dark; D.themes.push({ _k: uk(), id, label: n, mode: 'dark', bg: b.bg, p1: b.p1, p2: b.p2, ln: b.ln, tx: b.tx, mu: b.mu, ac: b.ac }); G.nth = ''; C.render();
    },
    'g-del-theme': (el) => { D.themes.splice(+el.dataset.i, 1); C.render(); },
    'g-add-acc': () => { const n = (G.nac || '').trim(); if (!n) return C.toast('Escreve primeiro o nome da cor.', true); D.accents.push({ _k: uk(), label: n, hex: '#3DDC97' }); G.nac = ''; C.render(); },
    'g-del-acc': (el) => { D.accents.splice(+el.dataset.i, 1); C.render(); }
  };

  return { init(ctx) { C = ctx; }, view, actions, onInput, dirty, leave, reset() { D = null; B = null; G.sel = null; G.pg = null; } };
})();
