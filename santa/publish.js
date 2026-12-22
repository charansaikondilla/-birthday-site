/* Santa gift page — publish flow.
   Sign in (email + password, or Google)  →  photos go to Cloudflare R2  →  the gift is saved
   →  pay ₹199 with Razorpay  →  share link + QR code.
   It only talks to the existing Worker through GiftStore (../gift-store.js) and never sees the
   Razorpay secret. The page's own script exposes window.SantaApp = { read() } (the form, cleaned). */
(function () {
  'use strict';
  const PRICE = 199, PLAN = 'santa';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CLOUD = () => window.CLOUD || {};
  const store = () => (typeof GiftStore !== 'undefined' ? GiftStore : null);
  const track = (event, extra) => { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event }, extra || {})); if (typeof gtag === 'function') gtag('event', event, extra || {}); } catch (e) { /* tracking never breaks the page */ } };
  const DRAFT = 'santa-draft-slug';
  const uploaded = new Map(); // a photo already in Cloudflare (by its data) is never uploaded twice
  let busy = false;

  /* ------------------------------ look ------------------------------ */
  function css() {
    if (document.getElementById('sp-css')) return;
    const st = document.createElement('style');
    st.id = 'sp-css';
    st.textContent = `
.sp-back{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(3,8,30,.82);backdrop-filter:blur(4px)}
.sp-card{position:relative;width:min(440px,100%);max-height:94vh;overflow:auto;background:#fff7f2;color:#4a1f2a;border-radius:20px;padding:26px 22px 20px;font:400 15px/1.5 Nunito,system-ui,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.5)}
.sp-card::before{content:"";position:absolute;inset:0 0 auto;height:9px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(-45deg,#e0264a 0 12px,#fff 12px 24px)}
.sp-card h2{margin:6px 0 4px;font:400 1.9rem/1.1 Lobster,Georgia,serif;color:#e0264a}
.sp-card p{margin:0 0 12px}.sp-sub{color:#7a4a55;font-size:.95rem}
.sp-x{position:absolute;right:12px;top:16px;width:34px;height:34px;border:0;border-radius:50%;background:#fff;color:#7a1730;font-size:20px;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}
.sp-steps{display:flex;gap:6px;list-style:none;margin:10px 0 14px;padding:0;font-size:.74rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.sp-steps li{flex:1;text-align:center;padding:6px 2px;border-radius:999px;background:#f3dcd6;color:#9a6a73}
.sp-steps li.on{background:#e0264a;color:#fff}.sp-steps li.done{background:#146844;color:#fff}
.sp-form label{display:block;margin:0 0 10px;font-weight:800;font-size:.78rem;letter-spacing:.06em;text-transform:uppercase;color:#7a1730}
.sp-form input{display:block;width:100%;margin-top:4px;min-height:46px;padding:0 14px;border:2px solid #f0c9c2;border-radius:12px;background:#fff;font:700 1rem Nunito,sans-serif;color:#4a1f2a;text-transform:none;letter-spacing:0}
.sp-form input:focus{outline:none;border-color:#e0264a}
.sp-go{display:block;width:100%;min-height:52px;margin-top:6px;border:0;border-radius:999px;background:linear-gradient(#ff7d95,#e0264a);color:#fff;font:800 1.05rem Nunito,sans-serif;cursor:pointer;box-shadow:0 5px 0 #9c1232}
.sp-go:disabled{opacity:.6;cursor:default}.sp-go:active:not(:disabled){transform:translateY(3px);box-shadow:0 2px 0 #9c1232}
.sp-link{background:none;border:0;color:#b0304d;font:800 .92rem Nunito,sans-serif;text-decoration:underline;cursor:pointer;padding:6px}
.sp-err{margin:0 0 10px;padding:9px 12px;border-radius:10px;background:#ffe3e6;color:#9c1232;font-weight:700;font-size:.9rem}
.sp-err[hidden]{display:none}.sp-ok{color:#146844;font-weight:800}
.sp-or{display:flex;align-items:center;gap:10px;margin:12px 0;color:#9a6a73;font-size:.8rem;font-weight:800;text-transform:uppercase}.sp-or::before,.sp-or::after{content:"";flex:1;height:1px;background:#f0c9c2}
.sp-bar{height:10px;border-radius:99px;background:#f3dcd6;overflow:hidden;margin:10px 0}.sp-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ff7d95,#e0264a);transition:width .3s}
.sp-price{display:flex;justify-content:space-between;align-items:center;margin:8px 0 14px;padding:14px;border:2px solid #e0264a;border-radius:14px;background:#fff}
.sp-price b{font-size:1.8rem;color:#e0264a}.sp-price small{display:block;color:#7a4a55;font-weight:700}
.sp-qr{display:grid;place-items:center;margin:10px 0;padding:12px;background:#fff;border-radius:14px}
.sp-row{display:flex;gap:8px}.sp-row input{flex:1;min-width:0;margin:0}.sp-row .sp-go{width:auto;margin:0;padding:0 18px;min-height:46px;font-size:.95rem}
.sp-2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.sp-2 a,.sp-2 button{display:flex;align-items:center;justify-content:center;min-height:46px;border-radius:999px;border:2px solid #e0264a;background:#fff;color:#e0264a;font:800 .95rem Nunito,sans-serif;text-decoration:none;cursor:pointer}
#acct{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin:-4px 0 6px;font-size:.82rem;font-weight:800;color:#7a4a55}
#acct button{background:none;border:0;color:#b0304d;text-decoration:underline;font:800 .82rem Nunito,sans-serif;cursor:pointer}
#pubBox{margin:16px 0 4px;padding:14px;border:2px dashed #e0264a;border-radius:16px;background:#fff}
#pubBox .pp{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin:0 0 4px;font-weight:800;color:#7a1730}#pubBox .pp b{font-size:1.5rem;color:#e0264a}
#pubBox ul{margin:6px 0 10px;padding-left:18px;font-size:.88rem;color:#7a4a55}`;
    document.head.appendChild(st);
  }

  /* ------------------------------ popup ------------------------------ */
  function modal() {
    css();
    const old = document.getElementById('sp-modal'); if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'sp-modal'; el.className = 'sp-back';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Publish your gift');
    el.innerHTML = '<div class="sp-card"><button type="button" class="sp-x" aria-label="Close">×</button><div class="sp-body"></div></div>';
    document.body.appendChild(el);
    let locked = false, onClose = null;
    const close = () => { window.removeEventListener('keydown', key, true); el.remove(); if (onClose) onClose(); };
    const key = (e) => { if (e.key === 'Escape' && !locked) { e.stopPropagation(); close(); } };
    window.addEventListener('keydown', key, true);
    el.addEventListener('click', (e) => { if (!locked && (e.target === el || e.target.closest('.sp-x'))) close(); });
    return {
      el, close,
      onClose(f) { onClose = f; },
      lock(v) { locked = !!v; el.querySelector('.sp-x').hidden = !!v; },
      set(html) { el.querySelector('.sp-body').innerHTML = html; const f = el.querySelector('input'); if (f && !matchMedia('(pointer:coarse)').matches) f.focus(); },
    };
  }
  const steps = (at) => '<ol class="sp-steps" aria-label="Steps">' + ['Sign in', 'Save', 'Pay', 'Share'].map((n, i) => `<li class="${i < at ? 'done' : i === at ? 'on' : ''}">${i < at ? '✓ ' : ''}${n}</li>`).join('') + '</ol>';

  /* ------------------------------ sign in ------------------------------ */
  let gsi = null;
  const loadGoogle = () => {
    if (window.google && google.accounts && google.accounts.id) return Promise.resolve();
    if (!gsi) gsi = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = () => { gsi = null; no(new Error('google')); }; document.head.appendChild(s); });
    return gsi;
  };
  // Resolves true once signed in, false when the person closes the popup.
  function signIn(m, why) {
    return new Promise((resolve) => {
      let mode = 'signup', done = false;
      const finish = (v) => { if (!done) { done = true; resolve(v); } };
      m.onClose(() => finish(false));
      const clientId = CLOUD().GOOGLE_CLIENT_ID;
      const paint = () => {
        m.lock(false);
        m.set(`<h2>${mode === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
          <p class="sp-sub">${esc(why || 'Your gift is saved to your account, so it is always yours to open and share.')}</p>
          ${steps(0)}
          ${clientId ? '<div id="sp-google" style="display:flex;justify-content:center;min-height:44px"></div><p class="sp-or">or use your email</p>' : ''}
          <form class="sp-form" novalidate>
            ${mode === 'signup' ? '<label>Your name<input name="name" autocomplete="name" maxlength="60" placeholder="Your name"></label>' : ''}
            <label>Email<input name="email" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com"></label>
            <label>Password<input name="password" type="password" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" placeholder="${mode === 'signup' ? 'At least 6 characters' : 'Your password'}"></label>
            <p class="sp-err" role="alert" hidden></p>
            <button type="submit" class="sp-go">${mode === 'signup' ? 'Create account & continue' : 'Sign in & continue'}</button>
          </form>
          <p style="text-align:center;margin:8px 0 0">${mode === 'signup' ? 'Already have an account? <button type="button" class="sp-link" data-mode="login">Sign in</button>' : 'New here? <button type="button" class="sp-link" data-mode="signup">Create an account</button>'}</p>`);
        const err = m.el.querySelector('.sp-err'), say = (t) => { err.textContent = t; err.hidden = !t; };
        const form = m.el.querySelector('form');
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          const f = new FormData(form), email = String(f.get('email') || '').trim(), pw = String(f.get('password') || '');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say('Please enter a valid email address.');
          if (!pw) return say('Please enter your password.');
          if (mode === 'signup' && pw.length < 6) return say('Choose a password with at least 6 characters.');
          const go = form.querySelector('.sp-go'), label = go.textContent;
          go.disabled = true; go.textContent = mode === 'signup' ? 'Creating your account…' : 'Signing in…'; say('');
          try { await store().Auth.withEmail(mode, email, pw, String(f.get('name') || '').trim()); finish(true); }
          catch (ex) { say(ex.message || 'Could not sign in — please try again.'); go.disabled = false; go.textContent = label; }
        });
        m.el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; paint(); }));
        if (clientId) loadGoogle().then(() => {
          const box = m.el.querySelector('#sp-google'); if (!box) return;
          google.accounts.id.initialize({
            client_id: clientId, use_fedcm_for_prompt: true, itp_support: true,
            callback: async ({ credential }) => {
              try { await store().Auth.signInWithGoogle(credential); finish(true); }
              catch (ex) { say(ex.message || 'Could not sign in with Google.'); }
            },
          });
          google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', width: Math.min(300, Math.max(200, (m.el.querySelector('.sp-card').clientWidth || 320) - 50)) });
        }).catch(() => { const b = m.el.querySelector('#sp-google'); if (b) b.remove(); const o = m.el.querySelector('.sp-or'); if (o) o.remove(); });
      };
      paint();
    });
  }

  /* ------------------------ photos → Cloudflare, gift → saved ------------------------ */
  const isData = (u) => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(u);
  async function toFile(dataUrl, name) {
    const blob = await (await fetch(dataUrl)).blob();
    return new File([blob], name, { type: blob.type || 'image/jpeg' });
  }
  async function putPhoto(slug, dataUrl, name) {
    if (!isData(dataUrl)) return dataUrl || ''; // already a Cloudflare address, or none
    if (uploaded.has(dataUrl)) return uploaded.get(dataUrl);
    const up = await store().uploadGiftAsset(slug, await toFile(dataUrl, name));
    uploaded.set(dataUrl, up.url);
    return up.url;
  }
  async function ensureGift(g) {
    const S = store();
    let slug = ''; try { slug = localStorage.getItem(DRAFT) || ''; } catch (e) { /* private mode */ }
    if (slug) { // reuse an earlier, unpaid attempt of this same person
      try { const old = await S.getGift(slug); if (old && old.owner) return old; } catch (e) { /* make a new one */ }
    }
    const gift = await S.createGift({ name: g.n });
    try { localStorage.setItem(DRAFT, gift.slug); } catch (e) { /* private mode */ }
    return gift;
  }
  async function save(m, g) {
    m.lock(true);
    const show = (t, pct) => m.set(`<h2>Saving your gift…</h2><p class="sp-sub">Please keep this window open.</p>${steps(1)}<div class="sp-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div><p class="sp-sub">${esc(t)}</p>`);
    show('Making your gift link…', 6);
    const gift = await ensureGift(g);
    if (gift.paid) return gift; // already paid for earlier: nothing to save again
    const jobs = [['p', g.p, 'main-photo.jpg'], ...[0, 1, 2].slice(0, g.c).map((i) => [i, g.gp[i], `gift-${i + 1}.jpg`])].filter((j) => j[1]);
    const out = { p: g.p, gp: g.gp.slice() };
    let n = 0;
    for (const [k, data, name] of jobs) {
      show(`Uploading photo ${n + 1} of ${jobs.length} to the cloud…`, 10 + Math.round(75 * n / Math.max(1, jobs.length)));
      const url = await putPhoto(gift.slug, data, name);
      if (k === 'p') out.p = url; else out.gp[k] = url;
      n++;
    }
    show('Saving the words…', 92);
    await store().saveGiftConfig(gift.slug, { kind: 'santa', v: 1, n: g.n, f: g.f, w: g.w, c: g.c, m: g.m, gs: g.gs.slice(0, g.c), gp: out.gp.slice(0, 3), p: out.p });
    show('Saved ✓', 100);
    return gift;
  }

  /* ------------------------------ pay (Razorpay) ------------------------------ */
  let sdk = null;
  const loadSdk = () => {
    if (window.Razorpay) return Promise.resolve();
    if (!sdk) sdk = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = ok; s.onerror = () => { sdk = null; no(new Error('Could not load the payment window — check your internet connection.')); }; document.head.appendChild(s); });
    return sdk;
  };
  const viewLink = (slug) => { const u = new URL(location.href); u.hash = ''; u.search = '?gift=' + encodeURIComponent(slug); return u.toString(); };
  function pay(m, gift, g) {
    return new Promise((resolve, reject) => {
      m.lock(false);
      m.set(`<h2>Last step</h2><p class="sp-sub">Pay once. Your gift stays online for good.</p>${steps(2)}
        <div class="sp-price"><span><b>₹${PRICE}</b><small>one gift page · online for good</small></span><span aria-hidden="true" style="font-size:2.2rem">🎁</span></div>
        <ul style="margin:0 0 12px;padding-left:18px;color:#7a4a55;font-size:.9rem"><li>${g.c} ${g.c === 1 ? 'gift' : 'gifts'} + your letter${g.n ? ' for ' + esc(g.n) : ''}</li><li>Your photos stored safely on Cloudflare</li><li>A link and a QR code to send</li></ul>
        <p class="sp-err" role="alert" hidden></p>
        <button type="button" class="sp-go" id="sp-pay">Pay ₹${PRICE} securely</button>
        <p class="sp-sub" style="text-align:center;margin:8px 0 0">UPI, cards and net banking · by Razorpay</p>`);
      let waiting = false, paid = false;
      const err = m.el.querySelector('.sp-err'), say = (t) => { err.textContent = t; err.hidden = !t; };
      const btn = m.el.querySelector('#sp-pay');
      m.onClose(() => { if (!paid) reject(Object.assign(new Error('closed'), { closed: true })); });
      btn.addEventListener('click', async () => {
        if (waiting) return;
        waiting = true; btn.disabled = true; btn.textContent = 'Opening the payment window…'; say('');
        const reset = (t) => { waiting = false; btn.disabled = false; btn.textContent = `Pay ₹${PRICE} securely`; say(t || ''); };
        try {
          const [order] = await Promise.all([store().createPayOrder(gift.slug, PLAN), loadSdk()]);
          const rz = new window.Razorpay({
            key: order.key_id, order_id: order.order_id, amount: order.amount, currency: order.currency,
            name: "Santa's Gift Desk", description: `Christmas gift${g.n ? ' for ' + g.n : ''}`,
            theme: { color: '#e0264a' },
            handler: async (r) => {
              btn.textContent = 'Confirming your payment…';
              try { const done = await store().verifyPay(gift.slug, r); paid = true; resolve(done); }
              catch (ex) { reset(`${ex.message} If money left your account, the gift is switched on within a minute — then press Publish again.`); }
            },
            modal: { ondismiss: () => { if (!paid) reset(''); } },
          });
          rz.on('payment.failed', (r) => reset((r.error && r.error.description) || 'The payment did not go through. Please try again.'));
          rz.open();
        } catch (ex) { reset(ex.message || 'Could not start the payment.'); }
      });
    });
  }

  /* ------------------------------ share ------------------------------ */
  function share(m, gift, g) {
    m.lock(false);
    const link = viewLink(gift.slug);
    const text = `🎅🎁 I made a Christmas surprise for you${g.n ? ', ' + g.n : ''} ❤️\n\nOpen it here: ${link}\n\nTurn your sound on 🔊`;
    m.set(`<h2>It is live! 🎄</h2><p class="sp-ok">Payment done ✓ — your gift is online.</p>${steps(4)}
      <div class="sp-qr" id="sp-qr" aria-label="QR code for your gift link"></div>
      <div class="sp-row"><input id="sp-link" type="text" readonly aria-label="Your gift link" value="${esc(link)}"><button type="button" class="sp-go" id="sp-copy">Copy</button></div>
      <div class="sp-2"><a id="sp-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text)}">WhatsApp</a><a href="${esc(link)}" target="_blank" rel="noopener">Open it</a><button type="button" id="sp-dlqr">Download QR</button><button type="button" id="sp-mine">My gifts</button></div>
      <p class="sp-sub" style="margin:12px 0 0" id="sp-msg" aria-live="polite">Send the link or show the QR code. They just tap and watch.</p>`);
    const box = m.el.querySelector('#sp-qr');
    if (!(store() && store().drawQR(box, link, 180))) box.hidden = true;
    m.el.querySelector('#sp-dlqr').addEventListener('click', () => {
      const img = store().qrImage(box), msg = m.el.querySelector('#sp-msg');
      if (!img) { msg.textContent = 'Take a screenshot of the QR code, or send the link.'; return; }
      const a = document.createElement('a'); a.href = img; a.download = 'santa-gift-qr.png'; document.body.appendChild(a); a.click(); a.remove();
    });
    m.el.querySelector('#sp-mine').addEventListener('click', () => myGifts(m));
    m.el.querySelector('#sp-copy').addEventListener('click', async () => {
      const o = m.el.querySelector('#sp-link'); let ok = false;
      try { await navigator.clipboard.writeText(o.value); ok = true; } catch (e) { try { o.select(); ok = document.execCommand('copy'); } catch (e2) { /* ignore */ } }
      m.el.querySelector('#sp-msg').textContent = ok ? 'Link copied. Paste it in your message.' : 'Press and hold the link to copy it.';
    });
    try { localStorage.removeItem(DRAFT); } catch (e) { /* private mode */ }
  }

  /* ------------------------------ the whole flow ------------------------------ */
  function problem(g) {
    if (!g.n) return 'Please type their name first.';
    return '';
  }
  async function start() {
    if (busy || document.getElementById('sp-modal')) return;
    const app = window.SantaApp, S = store();
    if (!app) return;
    const g = app.read();
    const note = (t) => { const e = document.getElementById('pubNote'); if (e) { e.textContent = t; e.hidden = !t; } };
    note('');
    const p = problem(g);
    if (p) { note(p); const f = document.getElementById('fName'); if (f) f.focus(); return; }
    if (!S || S.mode !== 'cloud') { note('Publishing needs the online server — please open this page from the website.'); return; }
    busy = true; track('publish_start', { page: 'santa' });
    const m = modal();
    try {
      let info = { payments: false };
      try { info = await S.info(); } catch (e) { /* treated as not available */ }
      if (!info.payments) throw new Error('Payments are not open yet. Your gift is not lost — please try again a little later.');
      if (!S.Auth.isSignedIn()) { if (!(await signIn(m))) { m.close(); return; } }
      let gift;
      try { gift = await save(m, g); }
      catch (e) {
        if (/sign in|signed out|401/i.test((e && e.message) || '')) { S.Auth.signOut(); account(); throw new Error('Your sign-in ended — please press Publish again and sign in.'); }
        throw e;
      }
      account();
      track('page_saved', { page: 'santa' });
      if (!gift.paid) {
        gift = await pay(m, gift, g);
        track('purchase', { page: 'santa', plan: PLAN, value: PRICE, currency: 'INR', transaction_id: gift.slug });
      }
      share(m, gift, g);
    } catch (e) {
      if (e && e.closed) return;
      m.lock(false);
      m.set(`<h2>We could not finish</h2><p class="sp-sub">${esc((e && e.message) || 'Something went wrong.')}</p>
        <button type="button" class="sp-go" id="sp-again">Try again</button><p style="text-align:center;margin:8px 0 0"><button type="button" class="sp-link" id="sp-close">Close</button></p>`);
      m.el.querySelector('#sp-again').addEventListener('click', () => { m.close(); busy = false; start(); });
      m.el.querySelector('#sp-close').addEventListener('click', () => m.close());
    } finally { busy = false; }
  }

  /* ------------------------------ my gifts: the link and QR any time ------------------------------ */
  async function myGifts(m) {
    m = m || modal(); m.lock(false);
    m.set('<h2>My gifts</h2><p class="sp-sub">Loading…</p>');
    let list = [];
    try { list = (await store().listMyGifts()).filter((x) => x.config && x.config.kind === 'santa'); }
    catch (e) { m.set('<h2>My gifts</h2><p class="sp-err">' + esc(e.message || 'Could not load your gifts.') + '</p>'); return; }
    if (!list.length) { m.set('<h2>My gifts</h2><p class="sp-sub">You have not made a gift yet. Fill in the form and press Publish.</p>'); return; }
    m.set('<h2>My gifts</h2><p class="sp-sub">Tap a paid gift to get its link and QR code again.</p>' + list.map((x, i) =>
      '<button type="button" class="sp-go" style="margin:0 0 8px;background:' + (x.paid ? 'linear-gradient(#ff7d95,#e0264a)' : '#c9a5ad') + '" data-i="' + i + '">' + esc(x.name || 'Gift') + ' · ' + (x.paid ? 'live ✓' : 'not paid yet') + '</button>').join(''));
    m.el.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
      const x = list[Number(b.dataset.i)];
      if (x.paid) share(m, x, { n: x.name || '' });
      else { m.close(); const n = document.getElementById('pubNote'); if (n) { n.textContent = 'That gift is not paid yet. Press Publish to finish it.'; n.hidden = false; } }
    }));
  }

  /* ------------------------------ the little account chip ------------------------------ */
  function account() {
    css();
    const box = document.getElementById('acct'), S = store();
    if (!box) return;
    const s = S && S.Auth && S.Auth.getSession();
    if (!S || S.mode !== 'cloud') { box.hidden = true; return; }
    box.hidden = false;
    if (s) {
      box.innerHTML = `<span>Signed in as ${esc(s.name || s.email || 'you')}</span><button type="button" id="acct-mine">My gifts</button><button type="button" id="acct-out">Sign out</button>`;
      box.querySelector('#acct-mine').addEventListener('click', () => { if (!document.getElementById('sp-modal')) myGifts(); });
      box.querySelector('#acct-out').addEventListener('click', () => { S.Auth.signOut(); account(); });
    } else {
      box.innerHTML = '<button type="button" id="acct-in">Sign in</button>';
      box.querySelector('#acct-in').addEventListener('click', openSignIn);
    }
  }
  async function openSignIn() {
    if (document.getElementById('sp-modal')) return;
    const m = modal();
    const ok = await signIn(m, 'Sign in to publish your gift and open it again later.');
    m.close(); account();
    if (ok) { const e = document.getElementById('pubNote'); if (e) { e.textContent = 'Signed in ✓ — press Publish when your gift is ready.'; e.hidden = false; } }
  }

  window.SantaPublish = { start, account, openSignIn };
  document.addEventListener('DOMContentLoaded', () => {
    account();
    try { if (new URLSearchParams(location.search).get('signin') === '1' && store() && !store().Auth.isSignedIn() && store().mode === 'cloud') openSignIn(); } catch (e) { /* ignore */ }
  });
  if (document.readyState !== 'loading') { account(); }
})();
