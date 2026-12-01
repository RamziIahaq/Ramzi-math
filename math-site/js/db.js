/* =====================================================================
   db.js — تسجيل الدخول وحفظ النتائج
   ---------------------------------------------------------------------
   وظيفة هذا الملف: يتعامل مع قاعدة البيانات (Supabase) إذا كانت مضبوطة في
   config.js، وإلا يعمل بوضع تجريبي: الحساب = اسم فقط، والنتائج تُحفظ في
   متصفح الجهاز. باقي الموقع لا يعرف أي وضع يعمل، فقط يستدعي دوال DB.
   الدوال: init, user, signUp, signIn, signOut, localLogin, loadAttempts, saveAttempt
   ===================================================================== */
(function () {
  const C = window.APP_CONFIG;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } },
  };
  let sb = null, user = null;
  const ATT = 'math.attempts.v1.';
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  function setUser(u) {
    user = u ? { id: u.id, email: u.email, name: (u.user_metadata && u.user_metadata.name) || (u.email || '').split('@')[0] } : null;
  }
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2));

  /* تحويل رسائل أخطاء Supabase إلى عربي */
  function arErr(e) {
    const m = String((e && e.message) || e);
    if (/Invalid login/i.test(m)) return 'البريد أو كلمة المرور غير صحيحة';
    if (/already registered|already been registered/i.test(m)) return 'هذا البريد مسجّل مسبقًا، جرّب تسجيل الدخول';
    if (/at least 6/i.test(m)) return 'كلمة المرور يجب أن تكون 6 أحرف على الأقل';
    if (/not confirmed/i.test(m)) return 'يجب تفعيل البريد أولًا من الرسالة المرسلة إليك';
    if (/valid email|invalid.*email/i.test(m)) return 'البريد الإلكتروني غير صالح';
    if (/rate limit/i.test(m)) return 'محاولات كثيرة، انتظر قليلًا ثم حاول';
    if (/network|fetch/i.test(m)) return 'تعذّر الاتصال بالإنترنت';
    return 'حدث خطأ: ' + m;
  }

  const DB = {
    mode: 'local', store,
    async init() {
      if (C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase) {
        try {
          sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
          DB.mode = 'cloud';
          const { data } = await sb.auth.getSession();
          setUser(data.session && data.session.user);
        } catch (e) { console.warn('Supabase غير متاح', e); sb = null; DB.mode = 'local'; }
      }
      if (DB.mode === 'local') { const n = store.get('math.localUser'); if (n) user = { id: 'local:' + n, name: n, local: true }; }
    },
    user() { return user; },
    uid() { return user ? user.id : 'guest'; },

    /* ---- وضع تجريبي: اسم فقط ---- */
    localLogin(name) { name = String(name || '').trim(); if (!name) throw new Error('اكتب اسمك'); store.set('math.localUser', name); user = { id: 'local:' + name, name, local: true }; },

    /* ---- Supabase ---- */
    async signUp(name, email, password) {
      const { data, error } = await sb.auth.signUp({ email, password, options: { data: { name } } });
      if (error) throw new Error(arErr(error));
      if (!data.session) return { needConfirm: true };
      setUser(data.user); await DB.migrateGuest(); return {};
    },
    async signIn(email, password) {
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(arErr(error));
      setUser(data.user); await DB.migrateGuest();
    },
    async signOut() { if (sb) await sb.auth.signOut(); store.del('math.localUser'); user = null; },

    /* نقل نتائج الزائر (قبل تسجيل الدخول) إلى حسابه */
    async migrateGuest() {
      const g = store.get(ATT + 'guest') || [];
      const mine = [];
      for (const a of g) { if (!(await DB._insert(a))) a.pending = true; mine.push(a); }
      if (g.length) {
        store.del(ATT + 'guest');
        const key = ATT + DB.uid(), cur = store.get(key) || [];     // نحفظ نسخة محلية عند الحساب أيضًا
        store.set(key, cur.concat(mine));
      }
    },
    // يرجع true إذا حُفظت النتيجة في القاعدة. نرسل معرّف المحاولة نفسه حتى لا تتكرر عند إعادة المحاولة
    async _insert(a) {
      if (DB.mode !== 'cloud' || !user || user.local) return false;
      try {
        const row = { kind: a.kind, ref: a.ref, score: a.score, total: a.total, duration_sec: a.durationSec, items: a.items, created_at: a.createdAt };
        if (UUID_RE.test(a.id || '')) row.id = a.id;
        const { error } = await sb.from('attempts').insert(row);
        if (error && error.code !== '23505') throw error;     // 23505 = محفوظة مسبقًا
        return true;
      } catch (e) { console.warn('تعذر حفظ النتيجة في القاعدة', e); return false; }
    },
    // محاولات لم تصل للقاعدة (انقطع الإنترنت مثلًا) نعيد إرسالها لاحقًا بدل أن تضيع
    async syncPending() {
      if (DB.mode !== 'cloud' || !user || user.local) return;
      const key = ATT + DB.uid(), list = store.get(key) || []; let changed = false;
      for (const a of list) if (a.pending && await DB._insert(a)) { delete a.pending; changed = true; }
      if (changed) store.set(key, list);
    },

    /* ---- النتائج ---- */
    async loadAttempts() {
      const key = ATT + DB.uid();
      if (DB.mode === 'cloud' && user && !user.local) {
        try {
          await DB.syncPending();
          const { data, error } = await sb.from('attempts').select('*').order('created_at', { ascending: true }).limit(2000);
          if (error) throw error;
          const list = data.map(r => ({ id: r.id, kind: r.kind, ref: r.ref, score: r.score, total: r.total, durationSec: r.duration_sec, items: r.items || [], createdAt: r.created_at }));
          const have = new Set(list.map(a => a.id));
          const pend = (store.get(key) || []).filter(a => a.pending && !have.has(a.id));   // لا نفقد ما لم يُرسل بعد
          const all = list.concat(pend); store.set(key, all); return all;
        } catch (e) { console.warn('استعمال النسخة المحلية', e); }
      }
      return store.get(key) || [];
    },
    async saveAttempt(a) {
      a.id = uuid(); a.createdAt = new Date().toISOString();
      const key = ATT + DB.uid(); const list = store.get(key) || [];
      const cloud = DB.mode === 'cloud' && user && !user.local;
      if (cloud) a.pending = true;                       // تُزال العلامة بعد نجاح الحفظ في القاعدة
      list.push(a); store.set(key, list);
      if (cloud && await DB._insert(a)) { delete a.pending; store.set(key, list); }
      return a;
    },
  };
  window.DB = DB;
})();
