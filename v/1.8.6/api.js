const API = (() => {
  const cfg = window.APP_CONFIG || {};
  const configured = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && !cfg.SUPABASE_URL.includes('COLA_AQUI') && window.supabase);
  const sb = configured ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const ok = (r) => { if (r.error) throw r.error; return r.data; };

  // O Supabase autentica por email; geramos um email interno a partir do nick.
  // O domínio tem de ter registo MX válido, senão o Supabase rejeita o email. Nunca é enviado nada para lá.
  const nickEmail = (nick) =>
    'u' + [...nick.toLowerCase()].map((c) => c.charCodeAt(0).toString(16).padStart(2, '0')).join('') + '@gmail.com';

  async function fetchAll(table, select = '*') {
    const out = [];
    for (let from = 0; ; from += 1000) {
      const page = ok(await sb.from(table).select(select).range(from, from + 999));
      out.push(...page);
      if (page.length < 1000) break;
    }
    return out;
  }

  return {
    configured,
    async session() { return ok(await sb.auth.getSession()).session; },
    async signUp(nick, password) {
      const r = await sb.auth.signUp({ email: nickEmail(nick), password, options: { data: { nick } } });
      if (r.error) throw r.error;
      await sb.auth.signOut();
    },
    async signIn(nick, password) {
      let email = nickEmail(nick);
      const r = await sb.rpc('login_email', { p_nick: nick });
      if (!r.error && r.data) email = r.data;
      return ok(await sb.auth.signInWithPassword({ email, password })).user;
    },
    async changePassword(current, next) {
      const user = ok(await sb.auth.getUser()).user;
      ok(await sb.auth.signInWithPassword({ email: user.email, password: current }));
      ok(await sb.auth.updateUser({ password: next }));
    },
    async myNameRequest(uid) { return ok(await sb.from('name_requests').select('*').eq('user_id', uid).eq('status', 'pendente').maybeSingle()); },
    async requestName(uid, nick) { ok(await sb.from('name_requests').insert({ user_id: uid, novo_nick: nick })); },
    async nameRequests() { return ok(await sb.from('name_requests').select('*').eq('status', 'pendente').order('created_at')); },
    async nameRequestsAll() { return ok(await sb.from('name_requests').select('*').order('created_at', { ascending: false }).limit(100)); },
    async requestPasswordReset(nick) { ok(await sb.rpc('request_password_reset', { p_nick: nick })); },
    async pwRequests() { return ok(await sb.from('password_requests').select('*').eq('status', 'pendente').order('created_at')); },
    async ignorePwRequest(id) { ok(await sb.from('password_requests').update({ status: 'ignorado' }).eq('id', id)); },
    async resetPassword(uid, pw) { ok(await sb.rpc('reset_member_password', { uid, new_pw: pw })); },
    async approveName(id) { ok(await sb.rpc('approve_name', { rid: id })); },
    async rejectName(id) { ok(await sb.rpc('reject_name', { rid: id })); },
    async config() { return ok(await sb.from('app_config').select('*')); },
    async saveConfig(key, value) { ok(await sb.from('app_config').upsert({ key, value, updated_at: new Date().toISOString() })); },
    async roles() { return ok(await sb.from('app_roles').select('*').order('sort')); },
    async saveRole(r) { ok(await sb.from('app_roles').upsert(r)); },
    async deleteRole(id) { ok(await sb.from('app_roles').delete().eq('id', id)); },
    async moveRoleUsers(from, to) { ok(await sb.from('profiles').update({ tags: to ? [to] : [] }).contains('tags', [from])); },
    async pages() { return ok(await sb.from('app_pages').select('*').order('sort').order('created_at')); },
    async savePage(p) { const row = { title: p.title, icon: p.icon, body: p.body, roles: p.roles, updated_at: new Date().toISOString() }; ok(p.id ? await sb.from('app_pages').update(row).eq('id', p.id) : await sb.from('app_pages').insert(row)); },
    async deletePage(id) { ok(await sb.from('app_pages').delete().eq('id', id)); },
    async deleteLevels(tipo) { ok(await sb.from('level_tables').delete().eq('tipo', tipo)); },
    async news() { return ok(await sb.from('news_posts').select('*').order('created_at', { ascending: false })); },
    async saveNews(p) { const row = { version: p.version, body: p.body, updated_at: new Date().toISOString() }; ok(p.id ? await sb.from('news_posts').update(row).eq('id', p.id) : await sb.from('news_posts').insert(row)); },
    async deleteNews(id) { ok(await sb.from('news_posts').delete().eq('id', id)); },
    async farmLogs(user = null, before = null, limit = 200) { return ok(await sb.rpc('farm_logs_list', { p_user: user, p_limit: limit, p_before: before })) || []; },
    async logs() { return ok(await sb.from('audit_log').select('*').order('created_at', { ascending: false }).limit(500)); },
    async signOut() { await sb.auth.signOut(); },
    async godList() { return ok(await sb.rpc('god_list')) || []; },
    async setGodMode(uid, on) { ok(await sb.rpc('set_god_mode', { p_user: uid, p_on: !!on })); },
    async getProfile(id) { return ok(await sb.from('profiles').select('*').eq('id', id).maybeSingle()); },
    async levelTables() { return ok(await sb.from('level_tables').select('*')); },
    async colours() { return ok(await sb.from('colour_values').select('*')); },
    // gráficos (fotografias diárias às 06:00 GMT)
    async histPanel(grp) {
      const out = [];
      for (let from = 0; ; from += 1000) {
        const page = ok(await sb.from('hist_panel').select('chart,day,taken_at,kind,v1,v2').eq('grp', grp).order('taken_at').order('chart').range(from, from + 999));
        out.push(...page); if (page.length < 1000) break;
      }
      return out;
    },
    async histUser(uid) { return ok(await sb.from('hist_user').select('day,total,stacks,boost_stacks,taken_at,kind').eq('user_id', uid).order('taken_at')); },
    async farmLatest(grp) {
      const out = [];
      for (let from = 0; ; from += 1000) {
        const page = ok(await sb.from('farm_latest').select('user_id,tipo,nivel,stacks,boost,net').eq('grp', grp).order('net', { ascending: false }).order('farm_id').range(from, from + 999));
        out.push(...page); if (page.length < 1000) break;
      }
      return out;
    },
    async snapshotDue() { await sb.rpc('take_snapshot_if_due'); },
    async releaseTarget() { const v = ok(await sb.rpc('release_target')); return typeof v === 'string' ? v : null; },
    async pendingReleases() { return ok(await sb.rpc('pending_releases')) || []; },
    async approveRelease(v) { ok(await sb.rpc('approve_release', { p_version: v })); },
    async deleteCharts() { ok(await sb.rpc('delete_all_charts')); },
    async chartUpdates(limit = 500) { return ok(await sb.rpc('list_chart_updates', { p_limit: limit })) || []; },
    async deleteChartUpdate(takenAt, chart = null) { return ok(await sb.rpc('delete_chart_update', { p_taken_at: takenAt, p_chart: chart })); },
    async snapshotNow(scope = 'all', chart = null) { ok(await sb.rpc('snapshot_now', { p_scope: scope, p_chart: chart })); },
    async myFarms(uid) { return ok(await sb.from('farms').select('*').eq('user_id', uid).order('updated_at').order('id')); },
    async saveFarms(uid, rows, removed) {
      if (removed.length) ok(await sb.from('farms').delete().in('id', removed));
      if (rows.length) {
        const now = new Date().toISOString();
        ok(await sb.from('farms').upsert(rows.map((r) => ({
          id: r.id, user_id: uid, cor: r.cor, tipo: r.tipo, nivel: r.nivel, stacks: r.stacks, boost: r.boost, precisa_comb: r.precisa_comb !== false, abastecida: r.abastecida !== false, updated_at: now
        }))));
      }
    },
    async allData() {
      const [profiles, farms] = await Promise.all([fetchAll('profiles'), fetchAll('farms')]);
      return { profiles, farms };
    },
    async allProfiles() { return ok(await sb.from('profiles').select('*').order('created_at')); },
    async updateProfile(id, patch) { ok(await sb.from('profiles').update(patch).eq('id', id)); },
    async saveLevelTables(rows) { if (rows.length) ok(await sb.from('level_tables').upsert(rows)); },
    async saveColours(rows) { if (rows.length) ok(await sb.from('colour_values').upsert(rows)); }
  };
})();
