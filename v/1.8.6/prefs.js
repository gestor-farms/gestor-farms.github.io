/* Preferências locais: tema, cor de destaque e sons. Carrega no <head> para não piscar. */
const Prefs = (() => {
  const THEMES = {
    dark:   { mode: 'dark',  bg: '#0E1114', p1: '#151A1F', p2: '#1B2127', ln: '#262E36', tx: '#E8EDF1', mu: '#98A4AE', er: '#FF8A80' },
    light:  { mode: 'light', bg: '#F3F5F7', p1: '#FFFFFF', p2: '#EEF1F4', ln: '#D8DEE4', tx: '#14191E', mu: '#5B6670', er: '#C62828' },
    cute:   { mode: 'light', bg: '#FFF0F6', p1: '#FFFFFF', p2: '#FFE3EE', ln: '#F8C8DC', tx: '#4A2535', mu: '#96627A', er: '#D81B60' },
    neon:   { mode: 'dark',  bg: '#05070D', p1: '#0B1020', p2: '#111A33', ln: '#1E2B52', tx: '#E6F0FF', mu: '#7C8DB5', er: '#FF5C7A' },
    ice:    { mode: 'light', bg: '#EAF3FF', p1: '#FFFFFF', p2: '#DCEBFF', ln: '#BFD6F5', tx: '#0E2240', mu: '#52688A', er: '#D32F2F' },
    sunset: { mode: 'dark',  bg: '#1A0F1F', p1: '#24142B', p2: '#2F1B37', ln: '#442A4D', tx: '#FBEAE0', mu: '#C3A1A8', er: '#FF8A80' },
    forest: { mode: 'dark',  bg: '#0C1510', p1: '#12201A', p2: '#182B22', ln: '#25402F', tx: '#E4F2E8', mu: '#8FB09B', er: '#FF8A80' },
    paper:  { mode: 'light', bg: '#F6F0E4', p1: '#FFFBF2', p2: '#EFE6D4', ln: '#DCCFB5', tx: '#2B2417', mu: '#7A6C52', er: '#B3261E' },
    natal:  { mode: 'dark',  bg: '#0B1A12', p1: '#11261A', p2: '#173222', ln: '#2A4A33', tx: '#F6EFE4', mu: '#B7C7B5', er: '#FFB4A2' },
    natal_claro: { mode: 'light', bg: '#FBF6F0', p1: '#FFFFFF', p2: '#F3EADF', ln: '#E5D6C4', tx: '#2A1D16', mu: '#7C6A5C', er: '#9B1C1C' }
  };
  const TAC = { dark: '#3DDC97', light: '#1FA971', cute: '#FF5FA2', neon: '#2AA3FF', ice: '#2F6BFF', sunset: '#FF7A45', forest: '#7ED957', paper: '#C4552B', natal: '#E5383B', natal_claro: '#C8102E' };
  Object.keys(TAC).forEach((k) => { THEMES[k].ac = TAC[k]; });
  const THEME_LIST = ['dark', 'light', 'system', 'cute', 'neon', 'ice', 'sunset', 'forest', 'paper', 'natal', 'natal_claro'];
  const ACCENTS = { Verde: '#3DDC97', Azul: '#4C9AFF', Roxa: '#A66BFF', Laranja: '#FF8A3D', Rosa: '#F0629E', Turquesa: '#26C6B9' };

  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sem storage */ } };

  function STYLES_KEYS() { return { theme: 1, classic: 1, soft: 1, arcade: 1, bubble: 1, wood: 1, crystal: 1, warm: 1 }; }
  const st = {
    theme: THEME_LIST.includes(get('theme', 'dark')) ? get('theme', 'dark') : 'dark',
    accent: /^#[0-9a-f]{6}$/i.test(get('accent', '')) || get('accent', '') === 'rgb' ? get('accent') : 'auto',
    rgbSpeed: Math.min(1, Math.max(0, parseFloat(get('rgbSpeed', '0.4')) || 0)),
    rgbInt: Math.min(1, Math.max(0, parseFloat(get('rgbInt', '0.8')) || 0)),
    snd: get('snd', '1') === '1',
    vol: Math.min(1, Math.max(0, parseFloat(get('vol', '0.5')) || 0)),
    ui: get('ui', 'new') === 'classic' ? 'classic' : 'new', // aspeto: novo (animado) ou clássico
    sndStyle: get('sndStyle', 'theme') in STYLES_KEYS() ? get('sndStyle', 'theme') : 'theme',
    ev: {}
  };
  // Natal (1 dez – 6 jan): passa uma vez por época para o tema de Natal (claro ou escuro, conforme o tema atual); no fim volta ao anterior
  (() => {
    const d = new Date(), m = d.getMonth(), on = m === 11 || (m === 0 && d.getDate() <= 6), yr = String(m === 0 ? d.getFullYear() - 1 : d.getFullYear()), auto = get('xmasAuto', '');
    if (on && auto !== yr) {
      const light = st.theme === 'system' ? !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) : THEMES[st.theme].mode === 'light';
      put('xmasPrev', get('theme', st.theme)); put('xmasAuto', yr);
      st.theme = light ? 'natal_claro' : 'natal'; put('theme', st.theme);
    } else if (!on && auto && st.theme.startsWith('natal')) {
      const prev = get('xmasPrev', 'dark'); put('theme', prev); put('xmasAuto', ''); // um tema do Modo Deus volta quando o setCustom carregar
      st.theme = THEME_LIST.includes(prev) ? prev : 'dark';
    }
  })();
  ['hover', 'click', 'ok', 'err'].forEach((k) => { const v = get('sndEv_' + k, ''); st.ev[k] = v in STYLES_KEYS() ? v : ''; });

  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
  const resolved = () => (st.theme === 'system' ? (mq && mq.matches ? 'light' : 'dark') : st.theme);
  const textOn = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#101418' : '#FFFFFF';
  };
  // ---- modo RGB: a cor de destaque percorre o círculo cromático ----
  let rgbCur = '#3DDC97', raf = 0, hue = 0, last = 0;
  const hslHex = (h, sat, l) => {
    const a = sat * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return '#' + [f(0), f(8), f(4)].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  };
  function rgbTick(now) {
    if (st.accent !== 'rgb') { raf = 0; return; }
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
    hue = (hue + (4 + st.rgbSpeed * 116) * dt) % 360;
    rgbCur = hslHex(hue, 0.25 + st.rgbInt * 0.75, 0.42 + (1 - st.rgbInt) * 0.12 + 0.08);
    apply();
    raf = requestAnimationFrame(rgbTick);
  }
  function rgbSync() { if (st.accent === 'rgb' && !raf) { last = 0; raf = requestAnimationFrame(rgbTick); } }
  function apply() {
    const th = THEMES[resolved()], s = document.documentElement.style;
    [['bg', 'bg'], ['p1', 'p1'], ['p2', 'p2'], ['ln', 'ln'], ['tx', 'tx'], ['mu', 'mu'], ['er', 'er']].forEach(([v, k]) => s.setProperty('--' + v, th[k]));
    const ac = st.accent === 'auto' ? th.ac : st.accent === 'rgb' ? rgbCur : st.accent;
    s.setProperty('--ac', ac);
    s.setProperty('--act', textOn(ac));
    s.setProperty('--ac-t', th.mode === 'light' ? `color-mix(in srgb, ${ac} 60%, #000)` : ac);
    s.setProperty('color-scheme', th.mode);
    document.documentElement.classList.toggle('ui2', st.ui === 'new');
    document.documentElement.classList.toggle('xmas', resolved().startsWith('natal')); document.documentElement.classList.toggle('xlight', th.mode === 'light'); // neve no tema de Natal (styles.css)
  }
  if (mq) mq.addEventListener('change', () => { if (st.theme === 'system') apply(); });
  apply();
  rgbSync();

  // ---- sons (sintetizados, sem ficheiros) ----
  let ctx = null;
  function tone(f0, f1, dur, gain, type = 'sine', delay = 0) {
    if (!st.snd || st.vol <= 0) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const t0 = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
      const peak = gain * st.vol * st.vol;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* áudio indisponível */ }
  }
  // estilos de som: cada evento é uma lista de notas [freqIni, freqFim, duração, ganho, onda, atraso]
  const STYLES = {
    classic: { hover: [[1500, 1300, 0.035, 0.12, 'sine']], click: [[760, 480, 0.07, 0.4, 'triangle']], ok: [[660, 660, 0.09, 0.35, 'sine'], [990, 990, 0.14, 0.35, 'sine', 0.09]], err: [[220, 160, 0.2, 0.3, 'sawtooth']] },
    soft: { hover: [[900, 800, 0.04, 0.08, 'sine']], click: [[520, 380, 0.09, 0.35, 'sine']], ok: [[523, 523, 0.1, 0.3, 'sine'], [784, 784, 0.16, 0.3, 'sine', 0.1]], err: [[200, 150, 0.18, 0.25, 'sine']] },
    arcade: { hover: [[1200, 1800, 0.03, 0.1, 'square']], click: [[880, 440, 0.06, 0.22, 'square']], ok: [[523, 523, 0.06, 0.2, 'square'], [659, 659, 0.06, 0.2, 'square', 0.06], [784, 784, 0.1, 0.2, 'square', 0.12]], err: [[180, 90, 0.25, 0.22, 'square']] },
    bubble: { hover: [[700, 1100, 0.05, 0.12, 'sine']], click: [[500, 1000, 0.08, 0.4, 'sine']], ok: [[800, 1200, 0.08, 0.3, 'sine'], [1200, 1600, 0.1, 0.3, 'sine', 0.08]], err: [[400, 200, 0.2, 0.3, 'sine']] },
    wood: { hover: [[300, 280, 0.03, 0.15, 'triangle']], click: [[200, 120, 0.06, 0.5, 'triangle']], ok: [[330, 330, 0.07, 0.4, 'triangle'], [440, 440, 0.12, 0.4, 'triangle', 0.08]], err: [[110, 90, 0.18, 0.4, 'triangle']] },
    crystal: { hover: [[2400, 2200, 0.04, 0.07, 'sine']], click: [[1800, 1500, 0.08, 0.25, 'sine']], ok: [[1320, 1320, 0.1, 0.25, 'sine'], [1760, 1760, 0.18, 0.25, 'sine', 0.1]], err: [[600, 300, 0.2, 0.2, 'triangle']] },
    warm: { hover: [[600, 560, 0.04, 0.1, 'triangle']], click: [[440, 330, 0.09, 0.38, 'triangle']], ok: [[392, 392, 0.1, 0.3, 'triangle'], [587, 587, 0.18, 0.3, 'triangle', 0.1]], err: [[180, 140, 0.22, 0.3, 'triangle']] }
  };
  const SND_COLORS = { classic: '#4C9AFF', soft: '#9CA3AF', arcade: '#FF8A3D', bubble: '#F0629E', wood: '#B08968', crystal: '#26C6B9', warm: '#F5C542' };
  const THEME_SND = { dark: 'classic', light: 'soft', cute: 'bubble', neon: 'arcade', ice: 'crystal', sunset: 'warm', forest: 'wood', paper: 'soft', natal: 'crystal', natal_claro: 'crystal' };
  const styleFor = (ev) => (STYLES[st.ev[ev]] ? st.ev[ev] : STYLES[st.sndStyle] ? st.sndStyle : (THEME_SND[resolved()] || 'classic'));
  const playStyle = (style, ev) => { const sty = STYLES[style] || STYLES[THEME_SND[resolved()] || 'classic']; (sty[ev] || []).forEach((a) => tone(...a)); };
  const play = (n) => playStyle(styleFor(n), n);

  const SEL = 'button:not(:disabled),select,label.hs';
  let lastEl = null;
  document.addEventListener('mouseover', (e) => {
    const el = e.target.closest && e.target.closest(SEL);
    if (el && el !== lastEl && !el.hasAttribute('data-nosnd')) play('hover');
    lastEl = el || null;
  });
  document.addEventListener('click', (e) => { const el = e.target.closest && e.target.closest(SEL); if (el && !el.hasAttribute('data-nosnd')) play('click'); }, true);

  return {
    THEMES, THEME_LIST, ACCENTS, state: st, play, resolved,
    // temas e cores de destaque criados no Modo Deus
    setCustom(themes, accents) {
      (this._cthemes || []).forEach((id) => { delete THEMES[id]; const i = THEME_LIST.indexOf(id); if (i >= 0) THEME_LIST.splice(i, 1); delete THEME_SND[id]; });
      this._cthemes = [];
      (themes || []).forEach((x) => {
        if (!x || !/^[a-z0-9_]{2,24}$/.test(x.id || '') || THEMES[x.id]) return;
        const dark = x.mode !== 'light';
        THEMES[x.id] = { label: x.label, mode: dark ? 'dark' : 'light', bg: x.bg, p1: x.p1, p2: x.p2, ln: x.ln, tx: x.tx, mu: x.mu, ac: x.ac, er: dark ? '#FF8A80' : '#C62828' };
        THEME_LIST.push(x.id); THEME_SND[x.id] = dark ? 'classic' : 'soft'; this._cthemes.push(x.id);
      });
      Object.keys(ACCENTS).forEach((k) => { if (ACCENTS[k]._c) delete ACCENTS[k]; });
      const sv = get('theme', ''); if (sv && sv !== st.theme && (THEMES[sv] || sv === 'system')) st.theme = sv;
      if (!THEMES[st.theme] && st.theme !== 'system') { st.theme = 'dark'; }
      apply();
    },
    setUi(id) { st.ui = id === 'classic' ? 'classic' : 'new'; put('ui', st.ui); apply(); },
    setTheme(id) { if (THEME_LIST.includes(id)) { st.theme = id; put('theme', id); apply(); } },
    accentHex() { return st.accent === 'auto' ? THEMES[resolved()].ac : st.accent === 'rgb' ? rgbCur : st.accent; },
    setRgb(o) { if ('speed' in o) { st.rgbSpeed = Math.min(1, Math.max(0, o.speed)); put('rgbSpeed', String(st.rgbSpeed)); } if ('int' in o) { st.rgbInt = Math.min(1, Math.max(0, o.int)); put('rgbInt', String(st.rgbInt)); } },
    setAccent(hex) { if (hex === 'auto' || hex === 'rgb' || /^#[0-9a-f]{6}$/i.test(hex)) { st.accent = hex === 'auto' || hex === 'rgb' ? hex : hex.toUpperCase(); put('accent', st.accent); apply(); rgbSync(); } },
    setSound(on) { st.snd = !!on; put('snd', on ? '1' : '0'); },
    SND_COLORS, playStyle,
    setSndStyle(id) { st.sndStyle = id in STYLES_KEYS() ? id : 'theme'; put('sndStyle', st.sndStyle); },
    setSndEv(ev, id) { if (ev in st.ev) { st.ev[ev] = id in STYLES_KEYS() && id !== 'theme' ? id : ''; put('sndEv_' + ev, st.ev[ev]); } },
    setVol(v) { st.vol = Math.min(1, Math.max(0, v)); put('vol', String(st.vol)); }
  };
})();

try { if (!window.farmsHost) document.documentElement.classList.add('mob'); } catch (e) {}
