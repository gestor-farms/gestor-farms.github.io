/* Só no site (o build-web.js injeta isto depois do prefs.js e põe a versão em VERSION).
   Cada versão vive em v/<versão>/. Atualizar = mostrar o ecrã de atualização e abrir a pasta da versão nova. */
(() => {
  const VERSION = '1.8.5';
  const ok = (v) => /^\d+\.\d+\.\d+$/.test(String(v || ''));
  const num = (v) => String(v).split('.').map((x) => parseInt(x, 10) || 0);
  const newer = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
  let found = null, onPct = null;
  window.farmsHost = {
    web: true,
    version: async () => VERSION,
    onUpdateProgress(cb) { onPct = cb; },
    async checkUpdate(target) {
      found = null;
      if (!ok(target) || !ok(VERSION) || !newer(target, VERSION)) return { available: false, current: VERSION };
      try {
        const info = await (await fetch('../../versions.json', { cache: 'no-store' })).json();
        if ((info.list || []).includes(target)) { found = target; return { available: true, version: target, current: VERSION }; }
        return { available: false, current: VERSION };
      } catch (e) { return { available: false, error: String(e.message || e), current: VERSION }; }
    },
    installUpdate() {
      if (!found) return Promise.resolve(false);
      return new Promise((resolve) => {
        let p = 0;
        const tick = setInterval(() => {
          p = Math.min(100, p + 12); if (onPct) onPct(p);
          if (p >= 100) { clearInterval(tick); location.replace('../' + found + '/' + location.hash); resolve(true); }
        }, 90);
      });
    }
  };
})();
