/* Só no site (o build-web.js injeta isto no fim da página).
   - impede que o site seja aberto dentro de outro site (clickjacking)
   - trava tentativas de login/criação de conta em excesso neste navegador (o Supabase também limita no servidor)
   - aviso de armazenamento (sem cookies de rastreio) e ligações para Privacidade, Termos e Créditos */
(() => {
  if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch (e) { document.documentElement.innerHTML = ''; } return; }

  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  };

  // ---- limite de tentativas ----
  const LOCK = 'webLoginLock';
  const lockLeft = () => { const s = store.get(LOCK); return s && s.until > Date.now() ? Math.ceil((s.until - Date.now()) / 1000) : 0; };
  const wait = (s) => (s >= 60 ? Math.ceil(s / 60) + ' min' : s + ' s');
  function failed() {
    const s = store.get(LOCK) || { n: 0, until: 0 };
    s.n += 1;
    if (s.n >= 5) s.until = Date.now() + Math.min(15 * 60, 30 * Math.pow(2, s.n - 5)) * 1000; // 30 s, 1 min, 2 min… até 15 min
    store.set(LOCK, s);
  }
  if (typeof API !== 'undefined' && typeof API.signIn === 'function') {
    const signIn = API.signIn.bind(API);
    API.signIn = async (nick, pw) => {
      const l = lockLeft(); if (l) throw new Error('Demasiadas tentativas. Tenta de novo daqui a ' + wait(l) + '.');
      try { const u = await signIn(nick, pw); store.set(LOCK, null); return u; } catch (e) { failed(); throw e; }
    };
  }
  const limitHour = (name, max, msg) => {
    if (typeof API === 'undefined' || typeof API[name] !== 'function') return;
    const fn = API[name].bind(API), key = 'webLim_' + name;
    API[name] = async (...a) => {
      const now = Date.now(), list = (store.get(key) || []).filter((t) => now - t < 3600e3);
      if (list.length >= max) throw new Error(msg);
      list.push(now); store.set(key, list);
      return fn(...a);
    };
  };
  limitHour('signUp', 3, 'Demasiadas contas criadas neste navegador. Tenta mais tarde.');
  limitHour('requestPasswordReset', 3, 'Já pediste várias vezes. Tenta mais tarde.');

  // ---- aviso de armazenamento + ligações legais ----
  const css = document.createElement('style');
  css.textContent = `.wlegal{position:fixed;left:0;right:0;bottom:0;z-index:50;display:flex;gap:14px;justify-content:center;flex-wrap:wrap;padding:8px 12px calc(8px + env(safe-area-inset-bottom));font-size:12px;background:linear-gradient(transparent,color-mix(in srgb,var(--bg,#0b1411) 85%,transparent))}
body:has(.wlegal) .auth{padding-bottom:84px}
.wlegal span{color:var(--mu,#9ab);opacity:.8;width:100%;text-align:center}.wlegal a{color:var(--mu,#9ab);text-decoration:none}.wlegal a:hover{text-decoration:underline}
.wck{position:fixed;left:12px;right:12px;bottom:calc(44px + env(safe-area-inset-bottom));z-index:60;max-width:520px;margin:0 auto;padding:14px 16px;border-radius:16px;border:1px solid var(--ln,#2a3a35);background:var(--p1,#132019);color:var(--tx,#dfe);box-shadow:0 10px 40px #0008;font-size:13px;line-height:1.45}
.wck p{margin:0 0 10px}.wck a{color:var(--ac,#3DDC97)}.wck .r{display:flex;gap:8px;justify-content:flex-end}
.wck button{font:inherit;padding:8px 16px;border-radius:10px;border:0;background:var(--ac,#3DDC97);color:#06231A;font-weight:600;cursor:pointer}`;
  document.head.appendChild(css);
  const LINKS = '<span>Ao usar a app aceitas os Termos e a Política de Privacidade.</span><a href="../../privacidade.html">Privacidade</a><a href="../../termos.html">Termos</a><a href="../../creditos.html">Créditos</a>';
  const foot = document.createElement('nav'); foot.className = 'wlegal'; foot.setAttribute('aria-label', 'Informação legal'); foot.innerHTML = LINKS;
  const app = document.getElementById('app');
  const sync = () => { const onAuth = !!(app && app.querySelector('.auth')); if (onAuth && !foot.isConnected) document.body.appendChild(foot); else if (!onAuth && foot.isConnected) foot.remove(); };
  if (app) new MutationObserver(sync).observe(app, { childList: true }); sync();

  if (!store.get('webNotice1')) {
    const b = document.createElement('div'); b.className = 'wck'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Aviso de cookies');
    b.innerHTML = '<p><b>Sem cookies de publicidade nem de estatísticas.</b> Este site só guarda no teu navegador o essencial para funcionar: a sessão de login e as tuas preferências (tema, idioma, sons). Sabe mais na <a href="../../privacidade.html#armazenamento">Política de Privacidade</a>.</p><div class="r"><button type="button">Entendi</button></div>';
    b.querySelector('button').addEventListener('click', () => { store.set('webNotice1', Date.now()); b.remove(); });
    document.body.appendChild(b);
  }
})();
