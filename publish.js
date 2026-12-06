/* Publish flow for netflix.html — loaded BEFORE script.js, used by it.
   A visitor customises the page right away (a "draft": a PREVIEW watermark is on top, nothing is online).
   "Save & publish" then walks them through four steps in one popup:
     1 Sign in  →  2 Save the page to their own gift  →  3 Pay (Razorpay)  →  4 Share (link + QR)
   The watermark goes away only when the payment is confirmed by the Worker (gift.paid).
   Everything here reads script.js's globals (cfg, giftCtx, …) at call time, never at load time. */
(function () {
  'use strict';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CLOUD = () => (window.CLOUD || {});
  const store = () => (typeof GiftStore !== 'undefined' ? GiftStore : null);
  const ctx = () => { try { return giftCtx; } catch (e) { return null; } }; // script.js's `let giftCtx`
  let busy = false;
  const track = (event, extra) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, extra || {})); if (typeof gtag === 'function') gtag('event', event, extra || {}); } catch (e) { /* tracking must never break the page */ } };
  const PRICE = { '24h': 199, '7d': 399, unlimited: 599 };
  let made = null; // the gift created by this visit — a retry reuses it instead of making a second one

  /* ---------------------------- the PREVIEW watermark ---------------------------- */
  const wmSvg = "data:image/svg+xml;utf8," + encodeURIComponent(
    "<svg xmlns='http://www.w3.org/2000/svg' width='360' height='240'><text x='180' y='130' text-anchor='middle' transform='rotate(-24 180 120)' " +
    "font-family='Arial,Helvetica,sans-serif' font-weight='800' font-size='38' letter-spacing='6' fill='rgba(255,255,255,0.20)' stroke='rgba(0,0,0,0.28)' stroke-width='1'>PREVIEW</text></svg>");
  function needsWatermark() {
    const g = ctx();
    if (g) return !(g.gift && g.gift.paid);
    return document.body.classList.contains('is-draft');
  }
  function paintWatermark() {
    const on = needsWatermark();
    let el = document.getElementById('wm');
    if (on && !el) {
      el = document.createElement('div');
      el.id = 'wm';
      el.setAttribute('aria-hidden', 'true');
      el.style.backgroundImage = `url("${wmSvg}")`;
      el.innerHTML = '<span class="wm-tag">PREVIEW</span>';
      document.body.appendChild(el);
    } else if (!on && el) el.remove();
    document.body.classList.toggle('has-wm', on);
    paintOwnerPay();
  }
  // The creator's bar gets a "Remove watermark" button while the gift is unpaid.
  function paintOwnerPay() {
    const bar = document.getElementById('owner-bar');
    if (!bar) return;
    const g = ctx();
    const want = !!(g && g.owner && !(g.gift && g.gift.paid));
    let b = bar.querySelector('[data-pub="pay"]');
    if (want && !b) {
      b = document.createElement('button');
      b.type = 'button'; b.className = 'ob-btn ob-pay'; b.dataset.pub = 'pay';
      b.title = 'Pay once to remove the PREVIEW watermark and keep the page online';
      b.innerHTML = '<span>Remove watermark</span>';
      const actions = bar.querySelector('.ob-actions');
      if (actions) actions.insertBefore(b, actions.firstChild);
    } else if (!want && b) b.remove();
  }

  /* ------------------------------ the draft bar ------------------------------ */
  function mount() {
    document.body.classList.add('is-draft');
    try { const pl = new URLSearchParams(location.search).get('plan'); if (pl) sessionStorage.setItem('pub-plan', pl); } catch (e) { /* private mode */ }
    if (!document.getElementById('draft-bar')) {
      const bar = document.createElement('div');
      bar.id = 'draft-bar';
      bar.className = 'draft-bar';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'Publish your page');
      bar.innerHTML = '<span class="draft-msg"><b>PREVIEW</b><i> · only on this device until you publish</i></span>' +
        '<button type="button" class="draft-go" id="draft-go">Save &amp; publish</button>';
      document.body.appendChild(bar);
      bar.querySelector('#draft-go').addEventListener('click', () => start());
    }
    paintWatermark();
    welcome();
  }
  function unmountDraft() {
    document.body.classList.remove('is-draft');
    const bar = document.getElementById('draft-bar');
    if (bar) bar.remove();
  }
  // A short welcome, once per visit: what the four steps are.
  function welcome() {
    try { if (sessionStorage.getItem('pub-welcome')) return; sessionStorage.setItem('pub-welcome', '1'); } catch (e) { /* private mode */ }
    const m = modal();
    m.set(`<h2>Make it yours</h2>
      <p class="share-sub">This is the real page. Tap any photo, video or text to change it — add your own pictures and videos.</p>
      ${steps(0)}
      <div class="share-actions"><button type="button" class="share-go" data-pub-do="close">Start customising</button></div>`);
    m.el.addEventListener('click', (e) => { if (e.target.closest('[data-pub-do="close"]')) m.close(); });
  }

  /* -------------------------------- popup shell -------------------------------- */
  function steps(at) {
    const names = ['Customise', 'Sign in', 'Pay', 'Share'];
    return '<ol class="pub-steps" aria-label="Steps">' + names.map((n, i) => `<li class="${i < at ? 'is-done' : i === at ? 'is-on' : ''}"><i>${i < at ? '✓' : i + 1}</i><span>${n}</span></li>`).join('') + '</ol>';
  }
  function modal() {
    let el = document.getElementById('pub-modal');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pub-modal';
      el.className = 'share-modal pub-modal';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-modal', 'true');
      el.innerHTML = '<div class="share-card pub-card"><button type="button" class="share-x" data-pub-x aria-label="Close">×</button><div class="pub-body"></div></div>';
      document.body.appendChild(el);
      el._key = (e) => { if (e.key === 'Escape' && !el._locked) { e.stopPropagation(); close(); } };
      window.addEventListener('keydown', el._key, true);
      el.addEventListener('click', (e) => { if (!el._locked && (e.target === el || e.target.closest('[data-pub-x]'))) close(); });
    }
    const body = el.querySelector('.pub-body');
    function close() { window.removeEventListener('keydown', el._key, true); el.remove(); }
    return {
      el, close,
      lock(v) { el._locked = !!v; el.querySelector('[data-pub-x]').hidden = !!v; },
      set(html) { body.innerHTML = html; const f = body.querySelector('input,button.share-go'); if (f && !matchMedia('(pointer:coarse)').matches) f.focus(); },
    };
  }

  /* --------------------------------- step: sign in --------------------------------- */
  let gsiLoading = null;
  function loadGoogle() {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    if (!gsiLoading) gsiLoading = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = ok; s.onerror = () => { gsiLoading = null; no(new Error('google')); };
      document.head.appendChild(s);
    });
    return gsiLoading;
  }
  // Resolves true once signed in, false when the person closes the popup.
  function signIn(m) {
    return new Promise((resolve) => {
      let mode = 'signup';
      const clientId = CLOUD().GOOGLE_CLIENT_ID;
      const paint = () => {
        m.lock(false);
        m.set(`<h2>${mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
          <p class="share-sub">Your page is saved to your account, so it is yours to edit and share any time.</p>
          ${steps(1)}
          ${clientId ? '<div id="pub-google" class="pub-google"></div><p class="pub-or"><span>or use your email</span></p>' : ''}
          <form class="pub-form" novalidate>
            ${mode === 'signup' ? '<label>Your name<input name="name" autocomplete="name" maxlength="60" placeholder="Your name"></label>' : ''}
            <label>Email<input name="email" type="email" inputmode="email" autocomplete="email" required placeholder="you@example.com"></label>
            <label>Password<input name="password" type="password" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" required minlength="6" placeholder="${mode === 'signup' ? 'At least 6 characters' : 'Your password'}"></label>
            <p class="pub-err" role="alert" hidden></p>
            <button type="submit" class="share-go pub-primary">${mode === 'signup' ? 'Create account & continue' : 'Sign in & continue'}</button>
          </form>
          <p class="pub-switch">${mode === 'signup' ? 'Already have an account? <button type="button" data-pub-mode="login">Sign in</button>' : 'New here? <button type="button" data-pub-mode="signup">Create an account</button>'}</p>`);
        const err = m.el.querySelector('.pub-err');
        const say = (t) => { err.textContent = t; err.hidden = !t; };
        const form = m.el.querySelector('form');
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const f = new FormData(form), email = String(f.get('email') || '').trim(), pw = String(f.get('password') || '');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { say('Please enter a valid email address.'); return; }
          if (!pw) { say('Please enter your password.'); return; }
          if (mode === 'signup' && pw.length < 6) { say('Choose a password with at least 6 characters.'); return; }
          const go = form.querySelector('button[type=submit]'), label = go.textContent;
          go.disabled = true; go.textContent = mode === 'signup' ? 'Creating your account…' : 'Signing in…'; say('');
          try { await store().Auth.withEmail(mode, email, pw, String(f.get('name') || '').trim()); resolve(true); }
          catch (ex) { say(ex.message || 'Could not sign in — please try again.'); go.disabled = false; go.textContent = label; }
        });
        if (clientId) {
          loadGoogle().then(() => {
            const box = m.el.querySelector('#pub-google');
            if (!box) return;
            google.accounts.id.initialize({
              client_id: clientId, use_fedcm_for_prompt: true, itp_support: true,
              callback: async ({ credential }) => {
                try { await store().Auth.signInWithGoogle(credential); try { localStorage.setItem('google-returning', '1'); } catch (e2) { /* private mode */ } resolve(true); }
                catch (ex) { say(ex.message || 'Could not sign in with Google.'); }
              },
            });
            google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', width: Math.min(280, Math.max(200, (m.el.querySelector('.pub-card').clientWidth || 300) - 60)) });
          }).catch(() => { const box = m.el.querySelector('#pub-google'); if (box) box.remove(); const or = m.el.querySelector('.pub-or'); if (or) or.remove(); });
        }
      };
      m.el.addEventListener('click', (e) => {
        const sw = e.target.closest('[data-pub-mode]');
        if (sw) { mode = sw.dataset.pubMode; paint(); }
        if (e.target === m.el || e.target.closest('[data-pub-x]')) resolve(false);
      });
      paint();
    });
  }

  /* ------------------------------ step: whose birthday ------------------------------ */
  function recipientName() {
    let n = '';
    try { n = giftName(); } catch (e) { n = ''; }
    if (!n) { try { n = sessionStorage.getItem('premiere-draft-name') || ''; } catch (e) { n = ''; } }
    return String(n || '').trim();
  }
  function askName(m, first) {
    return new Promise((resolve) => {
      m.lock(false);
      m.set(`<h2>Who is this page for?</h2>
        <p class="share-sub">Their name goes on the page and on the share message.</p>
        <form class="pub-form" novalidate><label>Name<input name="name" maxlength="60" autocomplete="off" placeholder="e.g. Aarav" value="${esc(first)}"></label>
        <p class="pub-err" role="alert" hidden></p><button type="submit" class="share-go pub-primary">Save my page</button></form>`);
      const form = m.el.querySelector('form'), err = m.el.querySelector('.pub-err');
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const v = String(new FormData(form).get('name') || '').trim();
        if (!v) { err.textContent = 'Please type their name.'; err.hidden = false; return; }
        resolve(v);
      });
      m.el.addEventListener('click', (e) => { if (e.target === m.el || e.target.closest('[data-pub-x]')) resolve(null); });
    });
  }

  /* ------------------------ step: make the gift, upload the page ------------------------ */
  async function saveDraft(m, name) {
    m.lock(true);
    const show = (t, pct) => m.set(`<h2>Saving your page…</h2><p class="share-sub">Please keep this window open.</p>${steps(1)}
      <div class="pub-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div><p class="share-note pub-note">${esc(t)}</p>`);
    show('Creating your page…', 4);
    if (!made) {
      const gift = await store().createGift({ name });
      made = { gift };
      giftCtx = { slug: gift.slug, owner: true, gift, media: [] };
    }
    const total = Math.max(1, [...collectRefs(cfg)].length);
    const failed = await copyLocalPageIntoGift(cfg, (i) => show(`Uploading your photos and videos… ${i} of ${total}`, 8 + Math.round(80 * Math.min(i, total) / total)));
    show('Saved ✓', 100);
    // The draft becomes the creator's gift page.
    unmountDraft();
    const eb = document.getElementById('edit-bar'); if (eb) eb.remove(); // it is rebuilt for the creator
    document.body.classList.add('is-gift-owner');
    try { history.replaceState(null, '', store().viewLinkFor(giftCtx.slug)); } catch (e) { /* file:// */ }
    setEditMode(false);
    renderProfiles(); renderHome(); renderPlayer();
    showOwnerBar();
    paintWatermark();
    return failed;
  }

  /* -------------------------------------- step: pay -------------------------------------- */
  async function payAvailable() {
    try { const i = await store().info(); return !!i.payments && typeof PremierePay !== 'undefined'; } catch (e) { return false; }
  }
  function paidNow(g) {
    const c = ctx();
    if (c) c.gift = { ...c.gift, ...(g || {}), paid: true };
    const plan = (c && c.gift && c.gift.plan) || (g && g.plan) || '';
    track('purchase', { plan, value: PRICE[plan] || 0, currency: 'INR', transaction_id: (c && c.slug) || '' });
    paintWatermark();
    try { paintOwnerBar(); } catch (e) { /* bar not built */ }
    celebrate();
  }
  // Payment done → the share popup (link, QR, WhatsApp, download) opens straight away.
  function celebrate() {
    const m = document.getElementById('pub-modal'); if (m) m.remove();
    try { openShare('page'); } catch (e) { /* share needs the creator */ }
    const c = document.getElementById('share-card') || document.querySelector('#share-modal .share-card');
    if (c && !c.querySelector('.pub-paid')) {
      const t = document.createElement('p');
      t.className = 'pub-paid';
      t.textContent = 'Payment done ✓ — your page is live. Send the link or the QR code.';
      c.insertBefore(t, c.querySelector('h2').nextSibling);
    }
  }
  async function pay() {
    const c = ctx();
    if (!c || !c.owner) return;
    if (c.gift.paid) { celebrate(); return; }
    if (!(await payAvailable())) {
      showEditHint('Payments are not open yet — your page is saved as a preview. Please try again a little later.', true);
      return;
    }
    PremierePay.open(c.gift, (g) => paidNow(g), () => {
      showEditHint('Saved ✓ — tap “Remove watermark” at the top any time to pay and publish.');
    });
  }
  // After the creator saves (Done): pay first if the gift is still a preview, then share.
  function afterSave() {
    const c = ctx();
    if (c && c.owner && !c.gift.paid) { pay(); return true; }
    return false;
  }

  /* ------------------------------------ the whole flow ------------------------------------ */
  async function start() {
    if (busy || document.getElementById('pub-modal')) return;
    const S = store();
    if (!S || S.mode !== 'cloud') {
      showEditHint('Publishing needs the online server — please open this page from the website.', true);
      return;
    }
    busy = true;
    track('publish_start');
    const m = modal();
    try {
      if (isEditing()) setEditMode(false);
      if (!S.Auth.isSignedIn()) {
        const ok = await signIn(m);
        if (!ok) { m.close(); return; }
      }
      let name = recipientName();
      if (!name || (!giftName() && !made)) {
        name = await askName(m, name);
        if (!name) { m.close(); return; }
        cfg.name = name; try { cfg.playerTitle = fullTitle(); } catch (e) { /* optional */ }
      }
      try { await saveDraft(m, name); }
      catch (e) {
        if (/sign in|signed out|401/i.test(e && e.message || '')) { S.Auth.signOut(); made = null; giftCtx = null; throw new Error('Your sign-in ended — please press Save & publish again and sign in.'); }
        throw e;
      }
      m.close();
      track('page_saved');
      if (await payAvailable()) { pay(); }
      else {
        showEditHint('Saved ✓ as a preview — payments are not open yet.', false);
        try { openShare('page'); } catch (e) { /* ignore */ }
      }
    } catch (e) {
      m.lock(false);
      m.set(`<h2>We could not finish</h2><p class="share-sub">${esc((e && e.message) || 'Something went wrong.')}</p>
        <div class="share-actions"><button type="button" class="share-go" data-pub-do="again">Try again</button><button type="button" data-pub-do="close">Close</button></div>`);
      m.el.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-pub-do]'); if (!b) return;
        m.close(); busy = false;
        if (b.dataset.pubDo === 'again') start();
      });
    } finally { busy = false; }
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-pub="pay"]')) pay();
  });

  window.Publish = { mount, start, pay, afterSave, paintWatermark, isDraft: () => document.body.classList.contains('is-draft') };
})();
