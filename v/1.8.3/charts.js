/* Gráficos em SVG (sem bibliotecas). Os dados vêm de fotografias diárias tiradas às 06:00 GMT. Textos traduzidos com t(). */
const Charts = (() => {
  const RANGES = ['1', '3', '5', '7', '14', '30', '60', '120', '180', '365', 'all'].map((k) => [k, 'chR' + k]);
  const INTERVALS = [['auto', 'chIAuto'], ['day', 'chIDay'], ['week', 'chIWeek'], ['month', 'chIMonth'], ['all', 'chIAll']];
  const TOPS = [5, 10, 20, 50, 100, 200, 300, 500, 1000];
  const esc2 = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const iso = (d) => d.toISOString().slice(0, 10);
  // o «dia» dos gráficos começa às 06:00 GMT
  const today = () => iso(new Date(Date.now() - 6 * 3600 * 1000));
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const inRange = (rows, key) => (key === 'all' ? rows : rows.filter((r) => r.day >= addDays(today(), -Number(key))));
  // intervalo entre pontos: dia a dia (até 1 mês), semana a semana (2 a 6 meses), mês a mês (1 ano e desde sempre)
  const modeFor = (range, sel) => (sel && sel !== 'auto' ? sel : ['60', '120', '180'].includes(String(range)) ? 'week' : ['365', 'all'].includes(String(range)) ? 'month' : 'day');
  const monday = (s) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return iso(d); };
  const bucket = (rows, mode) => {
    const by = (a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0);
    if (mode === 'all') return [...rows].sort(by); // todas, incluindo as pedidas pelo Dono
    const auto = rows.filter((r) => (r.kind || 'auto') === 'auto').sort(by);
    if (mode === 'day') return auto;
    const m = new Map(); auto.forEach((r) => m.set(mode === 'week' ? monday(r.day) : r.day.slice(0, 7), r)); // fica o último de cada semana / mês
    return [...m.values()];
  };
  const short = (n) => {
    const a = Math.abs(n);
    if (a >= 1e9) return (n / 1e9).toFixed(a >= 1e10 ? 0 : 1).replace(/\.0$/, '') + ' mM';
    if (a >= 1e6) return (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(/\.0$/, '') + ' M';
    if (a >= 1e3) return (n / 1e3).toFixed(a >= 1e4 ? 0 : 1).replace(/\.0$/, '') + ' k';
    return String(Math.round(n * 10) / 10);
  };
  const dm = (s) => s.slice(8, 10) + '/' + s.slice(5, 7);
  const dmy = (s) => s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4);
  const hhmm = (k) => k.slice(11, 16);
  const when = (k) => t('chAt', { d: dmy(k), h: hhmm(k) });
  const iso8 = (at, day) => { const d = at ? new Date(at) : null; return d && !isNaN(d) ? d.toISOString() : day + 'T06:00:00.000Z'; };
  const nice = (max) => { if (!(max > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(max))), m = max / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; };
  const plain = (n) => Math.round(n).toLocaleString(typeof locale === 'function' ? locale() : 'pt-PT');
  const f1 = (n) => n.toFixed(1);
  // curva suave (cúbica monótona: não passa abaixo dos pontos nem faz «ondas» falsas)
  const smooth = (p) => {
    const n = p.length;
    if (n < 3) return 'M' + p.map((q) => f1(q[0]) + ',' + f1(q[1])).join(' L');
    const dx = [], m = [], t = [];
    for (let i = 0; i < n - 1; i++) { dx[i] = p[i + 1][0] - p[i][0] || 1e-6; m[i] = (p[i + 1][1] - p[i][1]) / dx[i]; }
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (let i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (let i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
      const a = t[i] / m[i], b = t[i + 1] / m[i], q = a * a + b * b;
      if (q > 9) { const k = 3 / Math.sqrt(q); t[i] = k * a * m[i]; t[i + 1] = k * b * m[i]; }
    }
    let d = 'M' + f1(p[0][0]) + ',' + f1(p[0][1]);
    for (let i = 0; i < n - 1; i++) d += ` C${f1(p[i][0] + dx[i] / 3)},${f1(p[i][1] + (t[i] * dx[i]) / 3)} ${f1(p[i + 1][0] - dx[i] / 3)},${f1(p[i + 1][1] - (t[i + 1] * dx[i]) / 3)} ${f1(p[i + 1][0])},${f1(p[i + 1][1])}`;
    return d;
  };
  const M = { l: 62, t: 26, b: 44 };
  let uid = 0;

  const tipHtml = (head, rows) => esc2(`<div class="th">${head}</div>${rows.map(([c, l, v]) => `<div class="tr">${c ? `<i style="background:${c}"></i>` : ''}<span>${l}</span><b>${v}</b></div>`).join('')}`);

  // séries: [{ name, color, axis: 'l'|'r', dash?, fmt?, pts: [[dia, valor]] }]; o.at = { dia: instante da fotografia }
  function line(series, o = {}) {
    const W = o.w || 760, H = o.h || 260, R = series.some((s) => s.axis === 'r') ? 62 : 16, pw = W - M.l - R, ph = H - M.t - M.b;
    const days = [...new Set(series.flatMap((s) => s.pts.map((p) => p[0])))].sort();
    if (!days.length) return `<p class="mu" style="margin:24px 0;text-align:center">${t('chNoData')}</p>`;
    const t0 = Date.parse(days[0]), t1 = Date.parse(days[days.length - 1]);
    const X = (d) => M.l + (days.length === 1 || t1 === t0 ? pw / 2 : ((Date.parse(d) - t0) / (t1 - t0)) * pw);
    const mx = { l: 0, r: 0 };
    series.forEach((s) => s.pts.forEach((p) => { const a = s.axis === 'r' ? 'r' : 'l'; if (p[1] > mx[a]) mx[a] = p[1]; }));
    const top = { l: nice(mx.l), r: nice(mx.r) };
    const Y = (v, a) => M.t + ph - (v / top[a]) * ph, base = M.t + ph;
    const id = 'cg' + (++uid);
    let defs = '', g = '';
    series.forEach((s, i) => { defs += `<linearGradient id="${id}-${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".5"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`; });
    for (let i = 0; i <= 4; i++) {
      const y = M.t + (ph * i) / 4;
      g += `<line x1="${M.l}" x2="${W - R}" y1="${y}" y2="${y}" stroke="var(--ln)" stroke-width="1" stroke-dasharray="2 5"/>`;
      g += `<text x="${M.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--mu)">${short(top.l * (1 - i / 4))}</text>`;
      if (R > 20) g += `<text x="${W - R + 8}" y="${y + 4}" font-size="11" fill="var(--mu)">${short(top.r * (1 - i / 4))}</text>`;
    }
    // datas e horas por baixo, sem se tocarem (mínimo de espaço entre rótulos)
    const GAP = 56, shown = [];
    days.forEach((d, i) => { const x = X(d); if (!shown.length || x - shown[shown.length - 1][1] >= GAP) shown.push([d, x]); else if (i === days.length - 1) { while (shown.length > 1 && x - shown[shown.length - 1][1] < GAP) shown.pop(); shown.push([d, x]); } });
    shown.forEach(([d, x]) => { g += `<text x="${x}" y="${H - 22}" text-anchor="middle" font-size="11" fill="var(--mu)">${dm(d)}</text><text x="${x}" y="${H - 9}" text-anchor="middle" font-size="10" fill="var(--mu)" fill-opacity=".8">${hhmm(d)}</text>`; });
    series.forEach((s, i) => {
      const a = s.axis === 'r' ? 'r' : 'l', xy = s.pts.map((p) => [X(p[0]), Y(p[1], a)]);
      if (xy.length > 1) {
        const d = smooth(xy);
        g += `<path fill="url(#${id}-${i})" d="${d} L${f1(xy[xy.length - 1][0])},${base} L${f1(xy[0][0])},${base} Z"/>`;
        g += `<path fill="none" stroke="${s.color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"${s.dash ? ` stroke-dasharray="${s.dash}"` : ''} style="filter:drop-shadow(0 0 5px ${s.color})" d="${d}"/>`;
      }
      if (xy.length <= 40) xy.forEach((q) => { g += `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${xy.length === 1 ? 4.5 : 2.6}" fill="${s.color}"/>`; });
    });
    // primeira série: média (tracejada), máximo e mínimo com valor, dia e hora
    const s0 = series[0], a0 = s0.axis === 'r' ? 'r' : 'l';
    if (s0.pts.length > 1) {
      const vals = s0.pts.map((p) => p[1]), avg = vals.reduce((x, y) => x + y, 0) / vals.length, ay = Y(avg, a0);
      g += `<line x1="${M.l}" x2="${W - R}" y1="${ay}" y2="${ay}" stroke="var(--mu)" stroke-width="1" stroke-dasharray="4 4" stroke-opacity=".7"/><text x="${M.l + 4}" y="${ay - 4}" font-size="10" fill="var(--mu)">${t('chAvgAbbr')} ${short(avg)}</text>`;
      const hi = s0.pts.reduce((b2, p) => (p[1] > b2[1] ? p : b2)), lo = s0.pts.reduce((b2, p) => (p[1] < b2[1] ? p : b2));
      const mark = (p, up) => {
        const px = X(p[0]), py = Y(p[1], a0), anc = px > W - R - 120 ? 'end' : px < M.l + 120 ? 'start' : 'middle', ty = up ? Math.max(12, py - 10) : Math.min(M.t + ph + 12, py + 18);
        return `<circle cx="${f1(px)}" cy="${f1(py)}" r="4" fill="${s0.color}" stroke="var(--p1)" stroke-width="1.5"/><text x="${f1(px)}" y="${f1(ty)}" text-anchor="${anc}" font-size="11" font-weight="700" fill="var(--tx)">${short(p[1])} <tspan font-weight="400" fill="var(--mu)">· ${dm(p[0])} ${hhmm(p[0])}</tspan></text>`;
      };
      g += mark(hi, true); if (lo[1] !== hi[1]) g += mark(lo, false);
    }
    const bw = Math.max(10, pw / Math.max(days.length, 1));
    days.forEach((d) => {
      const x = X(d), rows = series.map((s) => { const p = s.pts.find((q) => q[0] === d); return p ? { s, v: p[1] } : null; }).filter(Boolean);
      const tip = tipHtml(when(d), rows.map((r) => [r.s.color, esc2(r.s.name), esc2((r.s.tfmt || plain)(r.v))]));
      g += `<g class="hv" tabindex="0" data-tip="${tip}"><rect x="${x - bw / 2}" y="${M.t}" width="${bw}" height="${ph}" fill="transparent"/><g class="gd"><line x1="${x}" x2="${x}" y1="${M.t}" y2="${M.t + ph}" stroke="var(--mu)" stroke-dasharray="3 3"/>${rows.map((r) => `<circle cx="${x}" cy="${Y(r.v, r.s.axis === 'r' ? 'r' : 'l')}" r="5.5" fill="${r.s.color}" stroke="var(--p1)" stroke-width="2"/>`).join('')}</g></g>`;
    });
    const legend = series.length > 1 ? `<div class="chl">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc2(s.name)}</span>`).join('')}</div>` : '';
    return `${legend}<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc2(t('chAria', { l: o.label || t('chGraph'), n: days.length, a: dmy(days[0]), b: dmy(days[days.length - 1]) }))}">${`<defs>${defs}</defs>`}${g}</svg>`;
  }

  // gráfico de pontos: pts = [{ v, title, rows: [[rótulo, valor]] }] já ordenados do maior para o menor
  function dots(pts, o = {}) {
    const W = o.w || 760, H = o.h || 300, pw = W - M.l - 16, ph = H - M.t - 30;
    if (!pts.length) return `<p class="mu" style="margin:24px 0;text-align:center">${t('chNoFarms')}</p>`;
    const top = nice(Math.max(...pts.map((p) => p.v)));
    const X = (i) => M.l + (pts.length === 1 ? pw / 2 : (i / (pts.length - 1)) * pw), Y = (v) => M.t + ph - (Math.max(0, v) / top) * ph;
    const r = pts.length > 300 ? 2.4 : pts.length > 100 ? 3.2 : pts.length > 30 ? 4 : 5.5;
    let g = '';
    for (let i = 0; i <= 4; i++) {
      const y = M.t + (ph * i) / 4;
      g += `<line x1="${M.l}" x2="${W - 16}" y1="${y}" y2="${y}" stroke="var(--ln)"/><text x="${M.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="var(--mu)">${short(top * (1 - i / 4))}</text>`;
    }
    g += `<text x="${M.l}" y="${H - 8}" font-size="11" fill="var(--mu)">${t('chOrd', { n: 1 })}</text><text x="${W - 16}" y="${H - 8}" text-anchor="end" font-size="11" fill="var(--mu)">${t('chOrd', { n: pts.length })}</text>`;
    pts.forEach((p, i) => { g += `<circle class="dt" tabindex="0" cx="${X(i).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="${r}" fill="var(--ac)" fill-opacity=".85" data-tip="${tipHtml(`#${i + 1} · ${esc2(p.title)}`, p.rows.map(([l, v]) => ['', esc2(l), esc2(v)]))}"/>`; });
    return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc2(t('chAriaDots', { l: o.label || t('chTop'), n: pts.length }))}">${g}</svg>`;
  }

  const rangeSel = (key, cur) => `<select data-cr="${key}" aria-label="${t('chPeriod')}">${RANGES.map(([k, l]) => `<option value="${k}"${k === String(cur) ? ' selected' : ''}>${t(l)}</option>`).join('')}</select>`;
  const intSel = (key, cur) => `<select data-ci="${key}" aria-label="${t('chInterval')}">${INTERVALS.map(([k, l]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${t(l)}</option>`).join('')}</select>`;
  const topSel = (cur, total) => `<select data-ctop aria-label="${t('chNFarms')}">${TOPS.map((n) => `<option value="${n}"${String(n) === String(cur) ? ' selected' : ''}${n > total ? ' disabled' : ''}>${n}</option>`).join('')}<option value="all"${cur === 'all' ? ' selected' : ''}>${t('chAllN')}${total ? ` (${total})` : ''}</option></select>`;
  const card = (id, title, ctl, inner, note = '') => `<section class="card"><div class="head" style="margin-bottom:8px"><h2 style="margin:0">${title}</h2><div class="row">${ctl}</div></div><div id="${id}">${inner}</div>${note ? `<p class="mu" style="margin:8px 0 0;font-size:12px">${note}</p>` : ''}</section>`;
  const sizeBar = (cur) => `<div class="row" style="align-items:center;gap:10px"><span class="mu">${t('chSize')}</span><div class="seg" role="group" aria-label="${t('chSize')}">${[['large', t('chBig')], ['small', t('chSmall')]].map(([k, l]) => `<button type="button" data-action="csize" data-size="${k}" class="${cur === k ? 'on' : ''}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div></div>`;

  // caixa de informação ao passar o rato
  let tip = null;
  const hide = () => { if (tip) tip.style.display = 'none'; };
  const show = (html, x, y) => {
    if (!tip) { tip = document.createElement('div'); tip.className = 'ctip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    tip.innerHTML = html; tip.style.display = 'block';
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(6, Math.min(x + 16, window.innerWidth - w - 6)) + 'px';
    tip.style.top = Math.max(6, Math.min(y + 16, window.innerHeight - h - 6)) + 'px';
  };
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('mousemove', (e) => { const el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null; if (el) show(el.getAttribute('data-tip'), e.clientX, e.clientY); else hide(); });
    document.addEventListener('focusin', (e) => { const el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null; if (el) { const b = el.getBoundingClientRect(); show(el.getAttribute('data-tip'), b.left + b.width / 2, b.top); } });
    document.addEventListener('focusout', hide);
    document.addEventListener('scroll', hide, true);
  }
  return { iso8, RANGES, TOPS, inRange, modeFor, bucket, line, dots, rangeSel, intSel, topSel, card, sizeBar, today, short, dmy, plain };
})();
