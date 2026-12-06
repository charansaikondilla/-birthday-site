/* Razorpay checkout for a gift: PremierePay.open(gift, onPaid)
   Shows the three plans, opens Razorpay's own payment window, then asks the Worker to verify
   the payment. The Razorpay key SECRET never reaches this file — only the public key id the
   Worker hands back with each order. */
(function () {
  const PLANS = [
    { key: '24h', name: '24 hours', price: '₹199', note: 'For the big day itself' },
    { key: '7d', name: '7 days', price: '₹399', note: 'A whole birthday week', pick: true },
    { key: 'unlimited', name: 'Unlimited', price: '₹599', note: 'Kept for ever' },
  ];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let sdk = null;
  function loadSdk() {
    if (window.Razorpay) return Promise.resolve();
    if (!sdk) sdk = new Promise((ok, no) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.onload = ok;
      s.onerror = () => { sdk = null; no(new Error('Could not load the payment window — check your internet connection.')); };
      document.head.appendChild(s);
    });
    return sdk;
  }
  function style() {
    if (document.getElementById('pay-style')) return;
    const st = document.createElement('style');
    st.id = 'pay-style';
    st.textContent = `.pay-back{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.78);display:flex;align-items:center;justify-content:center;padding:16px}
.pay-card{width:min(460px,100%);background:#181818;color:#fff;border-radius:12px;padding:24px 20px 18px;font-family:system-ui,sans-serif;max-height:92vh;overflow:auto}
.pay-card h2{margin:0 0 4px;font-size:20px}.pay-card p{margin:0 0 14px;color:#b3b3b3;font-size:13.5px}
.pay-plan{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;margin:0 0 8px;padding:14px;border:1.5px solid #3a3a3a;border-radius:10px;background:transparent;color:#fff;cursor:pointer;text-align:left;font:inherit}
.pay-plan:hover,.pay-plan:focus-visible{border-color:#fff}.pay-plan.is-on{border-color:#e50914;background:rgba(229,9,20,.12)}
.pay-plan b{display:block;font-size:15px}.pay-plan small{color:#9a9a9a}.pay-plan .pr{font-size:18px;font-weight:800}
.pay-go{width:100%;margin-top:6px;padding:13px;border:0;border-radius:8px;background:#e50914;color:#fff;font-weight:800;font-size:15px;cursor:pointer}
.pay-go:disabled{opacity:.6;cursor:default}.pay-x{margin-top:8px;width:100%;background:none;border:0;color:#b3b3b3;cursor:pointer;padding:8px}
.pay-msg{min-height:18px;margin:8px 0 0;font-size:13px;color:#ffb4b8}.pay-msg.ok{color:#46d369}`;
    document.head.appendChild(st);
  }
  function open(gift, onPaid, onClose) {
    if (!gift || document.getElementById('pay-modal')) return;
    style();
    let plan = '7d', busy = false, paid = false;
    try { const want = sessionStorage.getItem('pub-plan'); if (PLANS.some((x) => x.key === want)) plan = want; } catch (e) { /* private mode */ }
    const back = document.createElement('div');
    back.className = 'pay-back'; back.id = 'pay-modal';
    back.setAttribute('role', 'dialog'); back.setAttribute('aria-modal', 'true'); back.setAttribute('aria-label', 'Choose a plan');
    back.innerHTML = `<div class="pay-card"><h2>Choose how long it stays online</h2>
      <p>Same full birthday page on every plan — only the time differs. Pay securely with UPI, card or net banking.</p>
      ${PLANS.map((p) => `<button type="button" class="pay-plan${p.key === plan ? ' is-on' : ''}" data-plan="${p.key}"><span><b>${esc(p.name)}</b><small>${esc(p.note)}</small></span><span class="pr">${esc(p.price)}</span></button>`).join('')}
      <button type="button" class="pay-go" id="pay-go"></button><p class="pay-msg" id="pay-msg" role="status"></p>
      <button type="button" class="pay-x" id="pay-x">Not now</button></div>`;
    document.body.appendChild(back);
    const $ = (s) => back.querySelector(s), msg = (t, ok) => { $('#pay-msg').textContent = t; $('#pay-msg').className = 'pay-msg' + (ok ? ' ok' : ''); };
    const label = () => { const p = PLANS.find((x) => x.key === plan); $('#pay-go').textContent = `Pay ${p.price}`; };
    const close = () => { window.removeEventListener('keydown', onKey, true); back.remove(); if (!paid && onClose) onClose(); };
    const onKey = (e) => { if (e.key === 'Escape' && !busy) { e.stopPropagation(); close(); } };
    window.addEventListener('keydown', onKey, true);
    label();
    back.addEventListener('click', async (e) => {
      if (e.target === back && !busy) { close(); return; }
      const pl = e.target.closest('[data-plan]');
      if (pl && !busy) { plan = pl.dataset.plan; back.querySelectorAll('[data-plan]').forEach((b) => b.classList.toggle('is-on', b === pl)); label(); return; }
      if (e.target.id === 'pay-x' && !busy) { close(); return; }
      if (e.target.id !== 'pay-go' || busy) return;
      busy = true; $('#pay-go').disabled = true; msg('Opening the payment window…');
      try {
        const [order] = await Promise.all([GiftStore.createPayOrder(gift.slug, plan), loadSdk()]);
        const name = (gift.name || '').trim();
        const rz = new window.Razorpay({
          key: order.key_id, order_id: order.order_id, amount: order.amount, currency: order.currency,
          name: 'Premiere', description: `Birthday page${name ? ' for ' + name : ''} · ${PLANS.find((x) => x.key === plan).name}`,
          theme: { color: '#e50914' },
          handler: async (r) => {
            msg('Confirming your payment…');
            try {
              const g = await GiftStore.verifyPay(gift.slug, r);
              paid = true;
              msg('Paid ✓ — your page is online.', true);
              setTimeout(() => { close(); if (onPaid) onPaid(g); }, 900);
            } catch (err) {
              busy = false; $('#pay-go').disabled = false;
              msg(`${err.message} If money left your account it will be applied automatically within a minute — refresh this page.`);
            }
          },
          modal: { ondismiss: () => { if (!$('#pay-go').disabled) return; busy = false; $('#pay-go').disabled = false; msg(''); } },
        });
        rz.on('payment.failed', (r) => { busy = false; $('#pay-go').disabled = false; msg((r.error && r.error.description) || 'The payment did not go through. Please try again.'); });
        rz.open();
      } catch (err) {
        busy = false; $('#pay-go').disabled = false; msg(err.message || 'Could not start the payment.');
      }
    });
    $('#pay-go').focus();
  }
  window.PremierePay = { open, plans: PLANS };
})();
