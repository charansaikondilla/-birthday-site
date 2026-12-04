/* =====================================================================
   PREMIERE LANDING PAGE — builds the whole page from landing-content.js
   ---------------------------------------------------------------------
   To change words or pictures, edit landing-content.js — not this file.
   This file turns that content into the page and wires up:
     • the audience switch (partner / friends & family)   → setAudience()
     • the hero video — a real recording of the sample birthday page — and
       the title card under it, where a visitor types the name
     • the guided chat, which carries the audience and the name into
       gift-create.html (sessionStorage: premiere-audience, premiere-draft-name)
     • the three price plans (the chosen one is remembered as premiere-plan)
     • the "experience" screen that flips through real screenshots
     • reveal-on-scroll, the header, the mobile menu, the sticky mobile button
   Motion is optional everywhere: with "reduce motion" switched on, or in a
   browser without IntersectionObserver, everything is simply visible.
   ===================================================================== */
(() => {
  const S = window.SITE;
  if (!S || !S.audiences) return;

  const DAYS = (window.CLOUD && window.CLOUD.TRIAL_DAYS) || 7;
  const NAME_KEY = 'premiere-draft-name';
  const AUD_KEY = 'premiere-audience';
  const PLAN_KEY = 'premiere-plan';
  const AUD_KEYS = Object.keys(S.audiences);
  const MAX_NAME = 24;

  // Content is author-written (landing-content.js), so it may contain simple markup like <em>.
  // Anything a visitor types (the name) always goes through esc().
  const t = (s = '') => String(s).replace(/\{days\}/g, DAYS);
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const link = key => (S.links && S.links[key]) || '#';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* private mode — the page still works */ } },
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canObserve = 'IntersectionObserver' in window;
  const pad2 = n => String(n).padStart(2, '0');

  // Labels with safe fallbacks, so a missing line in the content file never breaks the page.
  const L = Object.assign({
    skip: 'Skip to content', signIn: 'Sign in', menu: 'Open navigation', watchSample: 'Watch the sample',
    nowShowing: 'Now showing', previewAria: 'A short video of the sample birthday page',
    previewPlay: 'Play the preview', previewPause: 'Pause the preview', previewFull: 'Watch the preview full screen', previewChapter: 'Jump to',
    nameTry: 'Type their name — this is the title on their page', openSample: 'Open the full sample page', factsAria: 'Premiere at a glance',
    stepsEyebrow: 'How it works', stepWord: 'Act', rolesEyebrow: 'Who’s involved', ideasEyebrow: 'What to put in it',
    previewVersion: 'Preview this version', wayActive: 'Showing now', comingSoon: 'Coming soon',
  }, S.labels || {});
  // Prices: until checkout is really connected (pricing.paymentsLive), the page says gifts are free
  // for now. Any line in the content file can be marked `when: 'free'` or `when: 'paid'`.
  const PAID = !!(S.pricing && S.pricing.paymentsLive);
  const MODE = PAID ? 'paid' : 'free';
  const on = x => !(x && typeof x === 'object' && x.when) || x.when === MODE;
  const txt = x => (x && typeof x === 'object' ? (x.text != null ? x.text : x[MODE] || '') : x || '');
  const PV = (S.preview && S.preview.video) ? S.preview : null;   // the hero video (optional)
  const C = S.chat || null;                       // the guided chat (optional)
  const CT = Object.assign({ kicker: 'Admit one', title: 'A birthday premiere', forLabel: 'Made for', starLabel: 'Starring', priceLabel: 'Price', empty: '· · ·', foot: '' }, (C && C.ticket) || {});

  const pickAudience = () => {
    const fromUrl = new URLSearchParams(location.search).get('for');
    if (AUD_KEYS.includes(fromUrl)) return fromUrl;
    const saved = store.get(AUD_KEY);
    if (AUD_KEYS.includes(saved)) return saved;
    return AUD_KEYS.includes(S.defaultAudience) ? S.defaultAudience : AUD_KEYS[0];
  };
  let aud = pickAudience();
  const A = () => S.audiences[aud];

  /* ---------------- Small building blocks ---------------- */
  const ARROW = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>';
  const PLAY = '<svg class="ic ic-fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg>';
  const PAUSE = '<svg class="ic ic-fill ic-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 5h4v14h-4zM13.5 5h4v14h-4z"/></svg>';
  const FULL = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const mmss = s => `${Math.floor(s / 60)}:${pad2(Math.floor(s % 60))}`;
  const DOTS = '<span class="msg-dots" aria-hidden="true"><i></i><i></i><i></i></span>';

  // The main call-to-action: a gold "ticket" with a tear-off stub.
  const ticketBtn = (labelHtml, attrs = '', cls = '') =>
    `<a class="btn btn-ticket ${cls}" href="${link('create')}" data-create ${attrs}><span class="btn-label">${labelHtml}</span><span class="btn-stub" aria-hidden="true">${ARROW}</span></a>`;

  const brand = `<a class="brand" href="index.html" aria-label="${esc(S.brand.name)} home"><span class="brand-mark" aria-hidden="true">${esc(S.brand.mark)}<span>✦</span></span><span>${esc(S.brand.name)}<span class="brand-period">.</span></span></a>`;
  const head = (sec, id) => `<p class="eyebrow">${t(sec.eyebrow)}</p><h2 id="${id}">${t(sec.title)}</h2>`;
  const navLinks = (S.nav || []).map(n => `<a href="${n.href}">${t(n.label)}</a>`).join('');

  // Wraps every word of a headline so the words can rise in one after another.
  const splitWords = html => {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    let n = 0;
    const walk = node => [...node.childNodes].forEach(ch => {
      if (ch.nodeType === 1) { walk(ch); return; }
      if (ch.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span');
        w.className = 'w';
        w.style.setProperty('--w', n++);
        w.textContent = part;
        frag.appendChild(w);
      });
      ch.replaceWith(frag);
    });
    walk(tpl.content);
    return tpl.innerHTML;
  };

  /* ---------------- Static shell ---------------- */
  const header = `
    <header class="site-header">
      <div class="header-bg" aria-hidden="true"></div>
      <div class="shell header-inner">
        ${brand}
        <nav class="desktop-nav" aria-label="Main navigation">${navLinks}</nav>
        <a class="header-signin" href="${link('signIn')}">${t(L.signIn)}</a>
        ${ticketBtn('<span data-slot="cta-label"></span>', '', 'btn-sm header-cta')}
        <details class="mobile-menu">
          <summary aria-label="${esc(L.menu)}"><span></span><span></span><span></span></summary>
          <nav aria-label="Mobile navigation">
            ${navLinks}
            <a href="${link('signIn')}">${t(L.signIn)}</a>
            <a class="menu-cta" href="${link('create')}" data-create data-slot="cta-label"></a>
          </nav>
        </details>
      </div>
      <div class="scroll-progress" aria-hidden="true"><i></i></div>
    </header>`;

  // The hero video's chapters: in order, the first one at 0. They become the tappable parts under the video.
  const pvLen = PV ? Math.max(1, Number(PV.seconds) || 30) : 0;
  const pvChapters = PV
    ? (Array.isArray(PV.chapters) && PV.chapters.length ? PV.chapters : [{ at: 0, label: '' }])
        .map(c => ({ at: Math.max(0, Number(c.at) || 0), label: String(c.label || '') }))
        .sort((x, y) => x.at - y.at)
    : [];
  if (pvChapters.length) pvChapters[0].at = 0;

  const poster = (PV && PV.poster) || (S.experience && S.experience.screenshot) || (A().hero.images || [])[0] || '';
  const hero = `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-stage" aria-hidden="true"><i class="beam beam-l"></i><i class="beam beam-r"></i><i class="hero-haze"></i></div>
      <div class="shell hero-grid">
        <div class="hero-copy">
          <div class="aud-row">
            <span class="aud-ask" aria-hidden="true">${t(S.switchLabel)}</span>
            <div class="aud-switch" role="group" aria-label="${esc(S.switchLabel)}">
              ${AUD_KEYS.map(k => `<button type="button" data-aud="${k}"><span aria-hidden="true">${S.audiences[k].icon}</span> ${t(S.audiences[k].label)}</button>`).join('')}
              <i class="aud-pill" aria-hidden="true"></i>
            </div>
          </div>
          <div class="swap" data-slot="hero-copy" aria-live="polite"></div>
          <div class="hero-actions">
            ${ticketBtn('<span data-slot="cta-label"></span>', '', 'btn-lg')}
            <a class="btn btn-ghost" href="${link('sample')}"><span class="btn-play" aria-hidden="true">${PLAY}</span><span class="btn-label">${t(L.watchSample)}</span></a>
          </div>
        </div>
        <div class="hero-visual">
          <p class="now-showing" aria-hidden="true"><i></i><i></i><i></i><span>${t(L.nowShowing)}</span><i></i><i></i><i></i></p>
          <div class="cinema" role="region" aria-label="${esc(L.previewAria)}">
            <div class="cinema-screen" id="hero-screen">
              <img class="pv-poster" src="${esc(poster)}" alt="${esc((PV && PV.posterAlt) || '')}" width="1280" height="720" fetchpriority="high">
              ${PV ? `<video id="hero-video" class="pv-video" muted playsinline webkit-playsinline loop preload="none" disablepictureinpicture disableremoteplayback controlslist="nodownload noplaybackrate noremoteplayback" tabindex="-1" aria-hidden="true"></video>
              <button type="button" class="pv-big" id="pv-big" hidden><b>${PLAY}</b><span>${t(PV.bigPlay || L.previewPlay)}</span></button>` : ''}
            </div>
            ${PV ? `<div class="pv-ui" id="pv-ui">
              <button type="button" class="pv-btn pv-toggle" aria-label="${esc(L.previewPlay)}">${PAUSE}${PLAY}</button>
              <div class="pv-mid">
                <p class="pv-chapter" aria-hidden="true"><b>01</b><span>${esc(pvChapters[0].label)}</span></p>
                <div class="pv-segs">${pvChapters.map((c, i) => `<button type="button" class="pv-seg" aria-label="${esc(`${L.previewChapter} ${i + 1}: ${c.label}`)}" title="${esc(c.label)}"><i></i></button>`).join('')}</div>
              </div>
              <span class="pv-time" aria-hidden="true">0:00 / ${mmss(pvLen)}</span>
              <button type="button" class="pv-btn pv-full" aria-label="${esc(L.previewFull)}">${FULL}</button>
            </div>` : ''}
          </div>
          <label class="title-card" for="name-try">
            <span class="tc-label">${t(L.nameTry)}</span>
            <span class="tc-line"><span class="tc-title" data-slot="tc-title"></span><input id="name-try" type="text" maxlength="${MAX_NAME}" autocomplete="off" autocapitalize="words" spellcheck="false"></span>
          </label>
          <a class="link-btn visual-sample" href="${link('sample')}">${t(L.openSample)} <span aria-hidden="true">↗</span></a>
        </div>
        <ul class="hero-chips swap" data-slot="chips" aria-label="What is included"></ul>
      </div>
    </section>`;

  const reel = (() => {
    const imgs = (S.reel || []).map(src => `<img src="${esc(src)}" alt="" loading="lazy" width="248" height="140">`).join('');
    return imgs ? `<div class="reel" aria-hidden="true"><div class="reel-track">${imgs}${imgs}</div></div>` : '';
  })();

  const factList = (S.facts || []).filter(on);
  const facts = factList.length ? `
    <section class="facts" aria-label="${esc(L.factsAria)}">
      <div class="shell facts-grid">
        ${factList.map((f, i) => `<div class="fact reveal" style="--d:${i * 70}ms"><strong>${t(f.value)}</strong><span>${t(f.label)}</span></div>`).join('')}
      </div>
    </section>` : '';

  // The price on the little ticket beside the chat: pricing.ticketPrice ({ free, paid }), or the first plan.
  const P0 = S.pricing || {};
  const plan0 = (P0.plans || []).filter(on)[0];
  const ticketPrice = P0.ticketPrice ? txt(P0.ticketPrice) : (plan0 && plan0.price ? `${plan0.price} <small>${plan0.period || ''}</small>` : '');
  const chat = C ? `
    <section class="section chat-sec" id="start" aria-labelledby="start-title">
      <div class="shell chat-grid">
        <div class="chat-intro reveal">${head(C, 'start-title')}<p>${t(C.lead || '')}</p></div>
        <div class="chat reveal" id="chat" style="--d:80ms">
          <div class="chat-head">
            <span class="chat-avatar" aria-hidden="true">${esc(S.brand.mark)}</span>
            <span class="chat-who"><strong>${t(C.host)}</strong><small>${t(C.hostStatus)}</small></span>
          </div>
          <div class="chat-log" id="chat-log" role="log" aria-live="polite" aria-label="${esc(C.host)}" tabindex="-1"></div>
          <div class="chat-controls" id="chat-controls"></div>
        </div>
        <aside class="ticket reveal" style="--d:160ms" aria-label="${esc(CT.title)}">
          <div class="ticket-main">
            <p class="ticket-kicker">${t(CT.kicker)}</p>
            <p class="ticket-title">${t(CT.title)}</p>
            <dl>
              <div><dt>${t(CT.forLabel)}</dt><dd data-slot="ticket-for"></dd></div>
              <div><dt>${t(CT.starLabel)}</dt><dd class="hand" data-slot="ticket-star"></dd></div>
              ${ticketPrice ? `<div><dt>${t(CT.priceLabel)}</dt><dd>${t(ticketPrice)}</dd></div>` : ''}
            </dl>
          </div>
          <div class="ticket-stub"><span class="ticket-brand">${esc(S.brand.name)}<i>.</i></span>${CT.foot ? `<small>${t(CT.foot)}</small>` : ''}</div>
        </aside>
      </div>
    </section>` : '';

  const steps = `
    <section class="section process" id="how" aria-labelledby="how-title">
      <div class="shell">
        <div class="section-intro reveal"><p class="eyebrow">${t(L.stepsEyebrow)}</p><h2 id="how-title" data-slot="steps-title"></h2><p data-slot="steps-lead"></p></div>
        <ol class="steps" data-slot="steps"></ol>
      </div>
    </section>`;

  const ways = S.ways ? `
    <section class="section ways" id="ways" aria-labelledby="ways-title">
      <div class="shell">
        <div class="section-intro reveal">${head(S.ways, 'ways-title')}</div>
        <div class="way-grid">
          ${S.ways.cards.map((c, i) => `
            <article class="way reveal" data-way="${c.audience}" data-tone="${c.audience}" style="--d:${i * 110}ms">
              <div class="way-media">
                <img src="${esc(c.image)}" alt="" loading="lazy" width="736" height="414">
                <span class="way-tag"><span aria-hidden="true">${S.audiences[c.audience].icon}</span> ${t(c.tag)}</span>
                <span class="way-live">${t(L.wayActive)}</span>
              </div>
              <div class="way-body">
                <h3>${t(c.title)}</h3>
                <p>${t(c.text)}</p>
                <ul>${c.points.map(p => `<li>${t(p)}</li>`).join('')}</ul>
                <div class="way-actions">
                  ${ticketBtn(t(c.cta), `data-set-aud="${c.audience}"`)}
                  <button type="button" class="link-btn" data-preview-aud="${c.audience}">${t(L.previewVersion)} <span aria-hidden="true">↑</span></button>
                </div>
              </div>
            </article>`).join('')}
        </div>
      </div>
    </section>` : '';

  const roles = `
    <section class="section roles" id="roles" aria-labelledby="roles-title">
      <div class="shell">
        <div class="section-intro reveal"><p class="eyebrow">${t(L.rolesEyebrow)}</p><h2 id="roles-title" data-slot="roles-title"></h2></div>
        <div class="role-grid" data-slot="roles"></div>
      </div>
    </section>`;

  const ideas = `
    <section class="section ideas" aria-labelledby="ideas-title">
      <div class="shell ideas-grid">
        <div class="reveal"><p class="eyebrow">${t(L.ideasEyebrow)}</p><h2 id="ideas-title" data-slot="ideas-title"></h2><p class="ideas-lead" data-slot="ideas-lead"></p></div>
        <ul class="idea-list" data-slot="ideas"></ul>
      </div>
    </section>`;

  // The experience section shows REAL screenshots of the birthday page (assets/landing/).
  const e = S.experience;
  const shots = e ? e.features.map(f => ({ ...f, image: f.image || e.screenshot, alt: f.alt || e.screenshotAlt || '' })) : [];
  const experience = e ? `
    <section class="section experience" id="experience" aria-labelledby="experience-title">
      <div class="shell">
        <div class="section-intro reveal">${head(e, 'experience-title')}<p>${t(e.lead)}</p></div>
        <div class="xp reveal" id="xp">
          <div class="xp-screen">
            <div class="screen-bar"><span class="screen-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="screen-url">${t(e.screenLabel)}</span><a href="${link('sample')}" aria-label="${esc(e.cta)}">${ARROW}</a></div>
            <div class="xp-stage">
              ${shots.map((f, i) => `
                <figure class="xp-shot${i === 0 ? ' is-on' : ''}${f.phone ? ' has-phone' : ''}" data-shot="${i}"${i === 0 ? '' : ' aria-hidden="true"'}>
                  <img src="${esc(f.image)}" alt="${esc(f.alt)}" loading="lazy" width="1600" height="900">
                  ${f.phone ? `<span class="xp-phone"><img src="${esc(f.phone)}" alt="" loading="lazy" width="780" height="1688"></span>` : ''}
                </figure>`).join('')}
            </div>
          </div>
          <div class="xp-tabs" role="group" aria-label="${esc(e.eyebrow)}">
            ${shots.map((f, i) => `
              <button type="button" class="xp-tab" data-xp="${i}" aria-pressed="${i === 0}">
                <span class="xp-num" aria-hidden="true">${pad2(i + 1)}</span>
                <span class="xp-text"><strong>${t(f.title)}</strong><small>${t(f.text)}</small></span>
                <i class="xp-bar" aria-hidden="true"></i>
              </button>`).join('')}
          </div>
        </div>
        ${e.sampleNote ? `<p class="xp-note reveal">${t(e.sampleNote)}</p>` : ''}
        <div class="center reveal"><a class="btn btn-outline" href="${link('sample')}"><span class="btn-label">${t(e.cta)}</span>${ARROW}</a></div>
      </div>
    </section>` : '';

  // Testimonials and the activity feed are written examples while isSample is true —
  // the page says so, visibly, right next to them.
  const T = S.testimonials;
  const testimonials = T ? `
    <section class="section voices" id="stories" aria-labelledby="stories-title">
      <div class="shell">
        <div class="section-intro reveal">
          ${head(T, 'stories-title')}<p>${t(T.lead || '')}</p>
          ${T.isSample ? `<p class="sample-tag">${t(T.sampleTag || 'Illustrative examples')}</p>` : ''}
        </div>
        <div class="voice-grid" data-slot="voices"></div>
        ${T.isSample ? `<p class="sample-note">${t(T.sampleNote || 'Illustrative examples.')}</p>` : ''}
      </div>
    </section>` : '';

  const AC = S.activity;
  const activity = AC && AC.items && AC.items.length ? `
    <section class="activity" aria-label="${esc(AC.title)}">
      <div class="shell activity-inner">
        ${AC.isSample ? `<span class="sample-tag">${t(AC.sampleTag || 'Example')}</span>` : '<span class="activity-dot" aria-hidden="true"></span>'}
        <strong>${t(AC.title)}</strong>
        <div class="activity-feed">${AC.items.map((x, i) => `<span class="activity-item${i === 0 ? ' is-on' : ''}">${t(x)}</span>`).join('')}</div>
        ${AC.isSample ? `<small class="activity-note">${t(AC.sampleNote || 'Example feed.')}</small>` : ''}
      </div>
    </section>` : '';

  // Pricing: one paper ticket per plan. While checkout is not connected (paymentsLive: false)
  // the page says so and every button reads pricing.freeCta — see the note in landing-content.js.
  const P = S.pricing;
  const plans = P ? (P.plans || []).filter(on) : [];
  const planCta = p => t((!PAID && P.freeCta) || p.cta || '');
  const pricing = P && plans.length ? `
    <section class="section pricing" id="pricing" aria-labelledby="pricing-title">
      <div class="shell">
        <div class="section-intro reveal">
          ${head(P, 'pricing-title')}${P.lead ? `<p>${t(P.lead)}</p>` : ''}
          ${!PAID && P.freeNote ? `<p class="price-note">${t(P.freeNote)}</p>` : ''}
        </div>
        <div class="pass-grid" data-count="${Math.min(plans.length, 3)}">
          ${plans.map((p, i) => `
            <article class="pass reveal${p.featured ? ' is-featured' : ''}" style="--d:${i * 90}ms">
              <div class="pass-main">
                ${p.badge ? `<span class="pass-badge">${t(p.badge)}</span>` : ''}
                <h3>${t(p.name)}</h3>
                <p class="pass-price">${p.price ? `<strong>${t(p.price)}</strong><span>${t(p.period || '')}</span>` : `<strong class="soon">${t(L.comingSoon)}</strong>`}</p>
                <p class="pass-text">${t(p.text || '')}</p>
                <ul>${(p.features || []).map(f => `<li>${t(f)}</li>`).join('')}</ul>
              </div>
              <div class="pass-stub">
                ${P.ticketLabel ? `<span class="pass-label">${t(P.ticketLabel)}</span>` : ''}
                <a class="btn btn-dark" href="${link('create')}" data-create${p.key ? ` data-plan="${esc(p.key)}"` : ''} aria-label="${esc(`${planCta(p)} — ${t(p.name)}`)}"><span class="btn-label">${planCta(p)}</span>${ARROW}</a>
                ${p.note ? `<p class="pass-note">${t(p.note)}</p>` : ''}
              </div>
            </article>`).join('')}
        </div>
        ${P.sameNote ? `<p class="pass-same reveal">${t(P.sameNote)}</p>` : ''}
      </div>
    </section>` : '';

  const faq = S.faq ? `
    <section class="section faq" id="faq" aria-labelledby="faq-title">
      <div class="shell faq-grid">
        <div class="reveal">${head(S.faq, 'faq-title')}</div>
        <div class="faq-list reveal">
          ${S.faq.items.filter(on).map(f => `<details><summary><span>${t(f.q)}</span><i aria-hidden="true"></i></summary><p>${t(f.a)}</p></details>`).join('')}
        </div>
      </div>
    </section>` : '';

  const CL = S.closing || {};
  const closing = `
    <section class="closing" aria-labelledby="closing-title">
      <div class="closing-stage" aria-hidden="true"></div>
      <div class="shell closing-inner">
        ${CL.credits && CL.credits.length ? `<ul class="credits reveal">${CL.credits.map(c => `<li><small>${t(c.role)}</small>${/\{name\}/.test(c.name)
          ? `<strong class="hand" data-credit="${esc(t(c.name))}"></strong>`
          : `<strong>${t(c.name)}</strong>`}</li>`).join('')}</ul>` : ''}
        <div class="reveal">
          <p class="eyebrow">${t(CL.eyebrow)}</p>
          <h2 id="closing-title">${t(CL.title)}</h2>
          <p class="closing-text">${t(CL.text)}</p>
          <div class="closing-actions">
            ${AUD_KEYS.map(k => `<a class="btn" href="${link('create')}" data-create data-set-aud="${k}" data-closing="${k}"><span class="btn-label"><span aria-hidden="true">${S.audiences[k].icon}</span>&nbsp; ${t(S.audiences[k].hero.primaryCta)}</span>${ARROW}</a>`).join('')}
          </div>
          ${txt(CL.note) ? `<p class="closing-note">${t(txt(CL.note))}</p>` : ''}
        </div>
      </div>
    </section>`;

  const footer = `
    <footer class="site-footer">
      <div class="shell footer-main">
        ${brand}
        <p>${t(S.brand.tagline)}</p>
        <nav aria-label="Footer navigation">${((S.footer && S.footer.links) || []).map(l => `<a href="${l.href}">${t(l.label)}</a>`).join('')}</nav>
      </div>
      <div class="shell footer-bottom"><span>${t((S.footer || {}).copyright)}</span><span>${t((S.footer || {}).note)}</span></div>
      <p class="footer-word" aria-hidden="true">${esc(S.brand.name)}</p>
    </footer>
    <div class="mobile-cta"><a class="btn btn-ticket" href="${link('create')}" data-create><span class="btn-label" data-slot="cta-label"></span><span class="btn-stub" aria-hidden="true">${ARROW}</span></a></div>`;

  $('#app').innerHTML = `
    <a class="skip-link" href="#main">${t(L.skip)}</a>
    ${header}
    <main id="main">${hero}${reel}${facts}${chat}${steps}${ways}${roles}${ideas}${experience}${testimonials}${activity}${pricing}${faq}${closing}</main>
    ${footer}`;

  /* ---------------- Reveal on scroll ----------------
     Elements are only hidden-until-seen when the browser can tell us they were
     seen (IntersectionObserver) and motion is welcome. Otherwise nothing is hidden. */
  const io = (!reduced && canObserve)
    ? new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      }), { rootMargin: '0px 0px -48px 0px' })
    : null;
  if (io) document.documentElement.classList.add('reveal-on');
  const reveal = els => els.forEach(el => (io ? io.observe(el) : el.classList.add('is-in')));

  /* ---------------- The name (title card under the video, chat, ticket, credits) ---------------- */
  const slot = name => $$(`[data-slot="${name}"]`);
  const fill = (name, html) => slot(name).forEach(el => { el.innerHTML = html; });
  // A line on the paper ticket: written once when it first gets a value (it "stamps" in),
  // then simply updated — so typing a name never flickers.
  const emptyMark = () => `<span class="ticket-empty">${t(CT.empty)}</span>`;
  const stamp = (name, html) => slot(name).forEach(el => {
    const next = html || '';
    if (el.dataset.v === next && el.firstChild) return;
    const first = next && !el.dataset.v;
    el.dataset.v = next;
    el.innerHTML = next ? (first ? `<span class="stamp">${next}</span>` : next) : emptyMark();
  });
  const input = $('#name-try');
  let draftName = '';

  /* ---------------- The hero video ----------------
     A real screen recording of the sample birthday page (landing-content.js → preview).
     It is an ordinary muted video, so it plays inside the page on every phone.
       • It starts by itself while it is on screen, and pauses when it is not.
       • It waits for a tap instead when the visitor asked for less motion or less data,
         or when the browser refuses to start it (for example in low-power mode).
       • If the file cannot be played at all, the still picture simply stays. */
  (() => {
    const video = $('#hero-video');
    const screen = $('#hero-screen');
    const ui = $('#pv-ui');
    if (!PV || !video || !screen || !ui) return;
    const big = $('#pv-big');
    const toggle = $('.pv-toggle', ui);
    const fullBtn = $('.pv-full', ui);
    const segs = $$('.pv-seg', ui);
    const fills = segs.map(s => $('i', s));
    const chapNum = $('.pv-chapter b', ui);
    const chapText = $('.pv-chapter span', ui);
    const timeEl = $('.pv-time', ui);
    const conn = navigator.connection || {};
    const lowData = !!conn.saveData || /^(slow-2g|2g|3g)$/.test(conn.effectiveType || '');
    const src = (lowData && PV.videoSmall) || PV.video;

    let len = pvLen;                    // seconds; replaced by the real length once the file is known
    let wanted = !reduced && !lowData;  // may it start by itself?
    let userPaused = false;             // the visitor pressed pause
    let blocked = false;                // the browser refused to start it without a tap
    let visible = !canObserve;
    let loaded = false, failed = false, raf = 0, chap = -1, seekTo = null;

    const inFull = () => (document.fullscreenElement || document.webkitFullscreenElement) === video || !!video.webkitDisplayingFullscreen;
    const ends = () => pvChapters.map((c, i) => (i + 1 < pvChapters.length ? Math.min(len, pvChapters[i + 1].at) : len));
    const layout = () => { const e = ends(); segs.forEach((s, i) => { s.style.flexGrow = Math.max(.6, e[i] - pvChapters[i].at).toFixed(2); }); };

    const paint = () => {
      const now = Math.max(0, Math.min(len, video.currentTime || 0));
      const e = ends();
      let cur = 0;
      pvChapters.forEach((c, i) => {
        const k = Math.min(1, Math.max(0, (now - c.at) / Math.max(.01, e[i] - c.at)));
        fills[i].style.transform = `scaleX(${k.toFixed(4)})`;
        if (now >= c.at) cur = i;
      });
      if (cur !== chap) {
        chap = cur;
        segs.forEach((s, i) => s.classList.toggle('is-on', i === cur));
        chapNum.textContent = pad2(cur + 1);
        chapText.textContent = pvChapters[cur].label;
      }
      timeEl.textContent = `${mmss(now)} / ${mmss(len)}`;
    };
    const tick = () => { paint(); raf = video.paused ? 0 : requestAnimationFrame(tick); };

    const setUi = () => {
      const playing = !video.paused && !failed;
      screen.classList.toggle('is-playing', playing);
      toggle.classList.toggle('is-playing', playing);
      toggle.setAttribute('aria-label', playing ? L.previewPause : L.previewPlay);
      // The big button shows whenever the video will not start by itself.
      big.hidden = failed || playing || (wanted && !userPaused && !blocked);
    };

    const fail = () => {
      if (failed) return;
      failed = true;
      cancelAnimationFrame(raf);
      try { video.pause(); } catch { /* nothing to stop */ }
      video.hidden = true;
      ui.hidden = true;
      big.hidden = true;
      screen.classList.remove('is-playing', 'has-frame');
      screen.classList.add('is-failed');
    };

    const load = () => { if (!loaded && !failed) { loaded = true; video.src = src; } };
    const play = () => {
      if (failed) return;
      load();
      let p;
      try { p = video.play(); } catch { p = null; }
      if (p && p.catch) p.catch(err => {
        const name = (err && err.name) || '';
        if (name === 'NotSupportedError') fail();
        else if (name === 'NotAllowedError') { blocked = true; setUi(); }
        // AbortError = it was paused again before it could start (scrolled away) — nothing to do.
      });
    };
    // Plays while it is wanted, on screen and in an open tab; otherwise rests.
    const sync = () => {
      if (failed || inFull()) return;
      const should = wanted && !userPaused && !blocked && visible && !document.hidden;
      if (should && video.paused) play();
      else if (!should && !video.paused) video.pause();
      setUi();
    };
    const userPlay = () => { wanted = true; userPaused = false; blocked = false; play(); setUi(); };
    const userToggle = () => {
      if (failed) return;
      if (video.paused) userPlay();
      else { userPaused = true; video.pause(); setUi(); }
    };
    const seek = at => {
      if (failed) return;
      seekTo = at;
      if (video.readyState >= 1) { try { video.currentTime = at; seekTo = null; } catch { /* applied when it is ready */ } }
      userPlay();
      paint();
    };

    video.addEventListener('loadedmetadata', () => {
      if (isFinite(video.duration) && video.duration > 1) len = video.duration;
      layout();
      if (seekTo != null) { try { video.currentTime = seekTo; } catch { /* stay at the start */ } seekTo = null; }
      paint();
    });
    const shown = () => screen.classList.add('has-frame');
    video.addEventListener('loadeddata', shown);
    video.addEventListener('playing', shown);
    video.addEventListener('play', () => { setUi(); if (!raf) raf = requestAnimationFrame(tick); });
    video.addEventListener('pause', () => { setUi(); paint(); });
    video.addEventListener('seeked', paint);
    video.addEventListener('timeupdate', () => { if (!raf) paint(); });
    video.addEventListener('error', fail);

    // A tap on the picture, the big button or the small one: play / pause.
    screen.addEventListener('click', () => { if (!inFull()) userToggle(); });
    toggle.addEventListener('click', userToggle);
    segs.forEach((s, i) => s.addEventListener('click', () => seek(pvChapters[i].at)));

    // Full screen. Phones use their own video player for this (iPhone: webkitEnterFullscreen).
    const enterFull = () => {
      try {
        if (video.requestFullscreen) { const r = video.requestFullscreen(); if (r && r.catch) r.catch(() => {}); }
        else if (video.webkitRequestFullscreen) video.webkitRequestFullscreen();
        else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      } catch { /* the video keeps playing in the page */ }
    };
    if (!(video.requestFullscreen || video.webkitRequestFullscreen || video.webkitEnterFullscreen)) fullBtn.hidden = true;
    fullBtn.addEventListener('click', () => {
      if (failed) return;
      userPlay();
      enterFull();
    });
    const onFullChange = () => {
      const full = inFull();
      video.controls = full;                         // the browser's own controls, only while full screen
      if (!full) { userPaused = video.paused && !document.hidden && visible; sync(); }
    };
    document.addEventListener('fullscreenchange', onFullChange);
    document.addEventListener('webkitfullscreenchange', onFullChange);
    video.addEventListener('webkitendfullscreen', () => setTimeout(() => { userPaused = false; sync(); }, 350));

    document.addEventListener('visibilitychange', sync);
    if (canObserve) new IntersectionObserver(en => { visible = en[en.length - 1].intersectionRatio >= 0.35; sync(); }, { threshold: [0, 0.35] }).observe(screen);

    layout();
    paint();
    sync();
  })();

  /* ---------------- The guided chat ----------------
     step 0: "Who is it for?"  → two buttons (this is the audience switch: setAudience)
     step 1: "What's their name?" → a text box (the same name as on the title card under the video)
     step 2: a button to the gift form — audience + name are already saved for it */
  const chatEl = $('#chat');
  const logEl = $('#chat-log');
  const controlsEl = $('#chat-controls');
  const chatState = { step: 0, name: '' };
  const ac = () => A().chat || {};
  const sayName = (s, name) => esc(t(s || '')).replace(/\{name\}/g, esc(name));

  const chatMessages = () => {
    const a = ac();
    const m = [
      { who: 'bot', key: 'hello', text: esc(t(C.hello)) },
      { who: 'bot', key: 'ask-who', text: esc(t(C.askWho)) },
    ];
    if (chatState.step >= 1) m.push(
      { who: 'me', key: `picked-${aud}`, text: esc(t(a.picked || A().label)).replace(/ (\S{1,2})$/, ' $1') },   // a closing ♥ / ✦ never wraps alone
      { who: 'bot', key: `reply-${aud}`, text: esc(t(a.reply || '')) },
      { who: 'bot', key: `ask-name-${aud}`, text: esc(t(a.askName || C.nameLabel)) },
    );
    if (chatState.step >= 2) {
      const n = chatState.name;
      m.push(
        { who: 'me', key: `name-${n}`, text: n ? esc(n) : esc(t(C.skipped)) },
        { who: 'bot', key: `ready-${aud}-${n}`, text: n ? sayName(a.ready, n) : esc(t(a.readyNoName || '')) },
      );
    }
    return m.filter(x => x.text);
  };

  const chatCtaLabel = () => (draftName ? sayName(ac().cta || A().hero.primaryCta, draftName) : esc(t(ac().ctaNoName || A().hero.primaryCta)));

  const chatControls = () => {
    if (chatState.step === 0) {
      return `<div class="chat-options" role="group" aria-label="${esc(C.askWho)}">${AUD_KEYS.map(k =>
        `<button type="button" class="chip-btn" data-chat-aud="${k}" data-tone="${k}"><span aria-hidden="true">${S.audiences[k].icon}</span> ${t((S.audiences[k].chat || {}).option || S.audiences[k].label)}</button>`).join('')}</div>`;
    }
    if (chatState.step === 1) {
      return `
        <form class="chat-form" id="chat-form" novalidate>
          <label class="sr-only" for="chat-name">${t(C.nameLabel)}</label>
          <input id="chat-name" type="text" maxlength="${MAX_NAME}" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="send" placeholder="${esc(A().hero.previewPlaceholder)}" value="${esc(draftName)}">
          <button type="submit" class="chat-send" aria-label="${esc(C.send)}">${ARROW}</button>
        </form>
        <div class="chat-links"><button type="button" class="link-btn" data-chat-skip>${t(C.skipName)}</button><button type="button" class="link-btn" data-chat-restart>${t(C.restart)}</button></div>`;
    }
    return `
      ${ticketBtn(`<span data-slot="chat-cta-label">${chatCtaLabel()}</span>`, `data-set-aud="${aud}"`, 'chat-cta')}
      <div class="chat-links"><a class="link-btn" href="${link('sample')}">${t(C.sampleCta)}</a><button type="button" class="link-btn" data-chat-restart>${t(C.restart)}</button></div>`;
  };

  // Only messages that actually changed are touched, so a screen reader hears each new line once.
  const renderChat = ({ fresh = false, quiet = false } = {}) => {
    if (!C || !logEl) return;
    logEl.setAttribute('aria-live', quiet ? 'off' : 'polite');
    const msgs = chatMessages();
    const kids = [...logEl.children];
    let i = 0;
    while (i < kids.length && i < msgs.length && kids[i].dataset.key === msgs[i].key) i++;
    kids.slice(i).forEach(k => k.remove());
    let n = 0;
    msgs.slice(i).forEach(m => {
      const el = document.createElement('div');
      el.className = `msg msg-${m.who}${fresh ? ' is-new' : ''}`;
      el.dataset.key = m.key;
      el.style.setProperty('--n', n.toFixed(2));
      el.innerHTML = `${m.who === 'bot' ? DOTS : ''}<span class="msg-text">${m.text}</span>`;
      logEl.appendChild(el);
      n += m.who === 'bot' ? 1 : 0.4;       // the host "types" for a beat; your own line is instant
    });
    controlsEl.className = `chat-controls step-${chatState.step}${fresh ? ' is-new' : ''}`;
    controlsEl.style.setProperty('--n', n.toFixed(2));
    controlsEl.innerHTML = chatControls();
    logEl.scrollTop = logEl.scrollHeight;
    stamp('ticket-for', chatState.step >= 1 ? t(ac().ticketFor || A().label) : '');
  };

  const focusChat = sel => {
    const el = sel && $(sel, chatEl);
    if (el) { try { el.focus({ preventScroll: true }); } catch { el.focus(); } }
  };
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Keeps an element where it is on screen while the page above it changes height.
  const keepPlace = (el, fn) => {
    const before = el.getBoundingClientRect().top;
    fn();
    requestAnimationFrame(() => {
      const d = el.getBoundingClientRect().top - before;
      if (Math.abs(d) <= 1) return;
      try { window.scrollBy({ top: d, left: 0, behavior: 'instant' }); } catch (err) { window.scrollBy(0, d); }
    });
  };

  /* ---------------- Audience-dependent parts ---------------- */
  const paintName = () => {
    const n = draftName;
    stamp('ticket-star', n ? esc(n) : '');
    $$('[data-credit]').forEach(el => { el.textContent = el.dataset.credit.replace(/\{name\}/g, n || t(CL.creditsNoName || A().hero.previewDefaultName)); });
    if (C) fill('chat-cta-label', chatCtaLabel());
  };

  const render = ({ chatFresh = false, chatQuiet = true } = {}) => {
    const a = A();
    const h = a.hero;
    document.body.dataset.audience = aud;

    $$('.aud-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.aud === aud)));
    $('.aud-switch').dataset.active = String(AUD_KEYS.indexOf(aud));

    fill('hero-copy', `
      <p class="eyebrow"><span class="eyebrow-star" aria-hidden="true">${a.icon}</span> ${t(h.eyebrow)}</p>
      <h1 id="hero-title">${splitWords(t(h.title))}</h1>
      <p class="hero-lead">${t(h.lead)}</p>`);
    fill('chips', (h.chips || []).filter(on).map((c, i) => `<li style="--d:${i * 70}ms">${t(txt(c))}</li>`).join(''));
    fill('cta-label', t(h.primaryCta));
    fill('tc-title', esc(t(h.previewTitle || '')));
    input.placeholder = h.previewPlaceholder || '';
    input.setAttribute('aria-label', `${t(h.previewTitle || '')} — ${h.previewPlaceholder || ''}`);

    fill('steps-title', t(a.steps.title));
    fill('steps-lead', t(a.steps.lead));
    fill('steps', a.steps.items.map((s, i) => `
      <li class="step reveal" style="--d:${i * 110}ms">
        <span class="step-number" aria-hidden="true">${pad2(i + 1)}</span>
        <p class="step-act">${t(L.stepWord)} ${i + 1}</p>
        <div class="step-icon" aria-hidden="true">${s.icon}</div>
        <h3>${t(s.title)}</h3>
        <p>${t(s.text)}</p>
      </li>`).join(''));

    fill('roles-title', t(a.roles.title));
    fill('roles', a.roles.items.map((r, i) => `
      <article class="role reveal" style="--d:${i * 100}ms">
        <span class="role-tag">${t(r.tag)}</span>
        <h3>${t(r.title)}</h3>
        <ul>${r.points.map(p => `<li>${t(p)}</li>`).join('')}</ul>
      </article>`).join(''));

    fill('ideas-title', t(a.ideas.title));
    fill('ideas-lead', t(a.ideas.lead));
    fill('ideas', a.ideas.items.map((it, i) => `<li class="reveal" style="--d:${i * 45}ms"><span aria-hidden="true">${pad2(i + 1)}</span>${t(it)}</li>`).join(''));

    if (T) {
      // Quotes for the current audience come first. Stars are only shown for an item with its own `rating`.
      const ordered = [...T.items].sort((x, y) => (y.audience === aud) - (x.audience === aud));
      fill('voices', ordered.map((v, i) => {
        const r = Math.max(0, Math.min(5, Math.round(Number(v.rating) || 0)));
        return `
        <figure class="voice reveal${v.audience === aud ? ' is-match' : ''}" style="--d:${(i % 3) * 90}ms">
          ${r ? `<span class="stars" role="img" aria-label="${r} out of 5">${'★'.repeat(r)}</span>` : ''}
          <blockquote>“${esc(v.quote)}”</blockquote>
          <figcaption>
            <img src="${esc(v.image)}" alt="" loading="lazy" width="44" height="44">
            <span><strong>${esc(v.name)}</strong><small>${esc(v.role)}${v.place ? ' · ' + esc(v.place) : ''}</small></span>
          </figcaption>
        </figure>`;
      }).join(''));
    }

    $$('[data-way]').forEach(c => c.classList.toggle('is-active', c.dataset.way === aud));
    $$('[data-closing]').forEach(b => {
      const match = b.dataset.closing === aud;
      b.classList.toggle('btn-gold', match);
      b.classList.toggle('btn-outline', !match);
      if (match && b.parentElement.firstElementChild !== b) b.parentElement.prepend(b);   // the matching one leads
    });

    renderChat({ fresh: chatFresh, quiet: chatQuiet });
    paintName();
    reveal($$('.reveal:not(.is-in)'));
  };

  const setAudience = (key, { animate = true, chatFresh = false } = {}) => {
    if (!AUD_KEYS.includes(key) || key === aud) return;
    aud = key;
    store.set(AUD_KEY, aud);
    const url = new URL(location.href);
    url.searchParams.set('for', aud);
    history.replaceState(null, '', url);
    const swaps = $$('.swap');
    if (!animate || reduced) { render({ chatFresh, chatQuiet: !chatFresh }); return; }
    swaps.forEach(el => el.classList.add('is-out'));
    setTimeout(() => { render({ chatFresh, chatQuiet: !chatFresh }); swaps.forEach(el => el.classList.remove('is-out')); }, 180);
  };

  // The name typed anywhere is the same name everywhere, and it travels to the gift form.
  const setName = (value, from) => {
    draftName = String(value || '').trim().slice(0, MAX_NAME);
    if (from !== 'hero' && input.value.trim() !== draftName) input.value = draftName;
    const chatInput = $('#chat-name');
    if (from !== 'chat' && chatInput && chatInput.value.trim() !== draftName) chatInput.value = draftName;
    store.set(NAME_KEY, draftName);
    paintName();
  };

  const savedName = (store.get(NAME_KEY) || '').trim().slice(0, MAX_NAME);
  if (savedName) { draftName = savedName; input.value = savedName; }
  render({ chatFresh: !reduced, chatQuiet: true });
  store.set(AUD_KEY, aud);

  /* ---------------- Events ---------------- */
  $$('.aud-switch button').forEach(b => b.addEventListener('click', () => setAudience(b.dataset.aud)));

  $$('[data-preview-aud]').forEach(b => b.addEventListener('click', () => {
    setAudience(b.dataset.previewAud, { animate: false });
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }));

  input.addEventListener('input', () => setName(input.value, 'hero'));

  // Every "create" button: remember the audience, the name and (from a price ticket) the plan
  // for gift-create.html.
  document.addEventListener('click', ev => {
    const a = ev.target.closest('[data-create]');
    if (!a) return;
    if (a.dataset.setAud) store.set(AUD_KEY, a.dataset.setAud);
    if (a.dataset.plan) store.set(PLAN_KEY, a.dataset.plan);
    if (draftName) store.set(NAME_KEY, draftName);
  });

  if (C && chatEl) {
    const chooseAudience = key => {
      if (!AUD_KEYS.includes(key)) return;
      chatState.step = 1;
      if (key === aud) renderChat({ fresh: !reduced });
      else keepPlace(chatEl, () => setAudience(key, { animate: false, chatFresh: !reduced }));
      focusChat(finePointer ? '#chat-name' : '#chat-log');
    };
    const finish = value => {
      setName(value, 'chat');
      chatState.name = draftName;
      chatState.step = 2;
      renderChat({ fresh: !reduced });
      focusChat('.chat-cta');
    };
    const restart = () => {
      chatState.step = 0;
      chatState.name = '';
      renderChat({ fresh: false });
      focusChat('[data-chat-aud]');
    };
    chatEl.addEventListener('click', ev => {
      const pick = ev.target.closest('[data-chat-aud]');
      if (pick) { chooseAudience(pick.dataset.chatAud); return; }
      if (ev.target.closest('[data-chat-skip]')) { finish(''); return; }
      if (ev.target.closest('[data-chat-restart]')) restart();
    });
    chatEl.addEventListener('submit', ev => {
      ev.preventDefault();                       // nothing is sent anywhere — the answer stays in this tab
      const field = $('#chat-name', chatEl);
      finish(field ? field.value : '');
    });
    chatEl.addEventListener('input', ev => { if (ev.target.id === 'chat-name') setName(ev.target.value, 'chat'); });
  }

  /* ---------------- The experience screen (real screenshots) ---------------- */
  const xp = $('#xp');
  if (xp && shots.length > 1) {
    const tabs = $$('.xp-tab', xp);
    const figs = $$('.xp-shot', xp);
    let cur = 0, timer = 0, auto = !reduced, seen = !canObserve;
    const show = i => {
      cur = (i + shots.length) % shots.length;
      tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === cur)));
      figs.forEach((f, k) => {
        f.classList.toggle('is-on', k === cur);
        if (k === cur) f.removeAttribute('aria-hidden'); else f.setAttribute('aria-hidden', 'true');
      });
    };
    const stop = () => { clearInterval(timer); timer = 0; xp.classList.remove('is-auto'); };
    const run = () => {
      stop();
      if (!auto || !seen || document.hidden) return;
      xp.classList.add('is-auto');
      timer = setInterval(() => show(cur + 1), 4200);
    };
    tabs.forEach((b, k) => b.addEventListener('click', () => { auto = false; stop(); show(k); }));
    xp.addEventListener('pointerenter', stop);
    xp.addEventListener('pointerleave', run);
    xp.addEventListener('focusin', stop);
    xp.addEventListener('focusout', run);
    document.addEventListener('visibilitychange', run);
    if (canObserve) new IntersectionObserver(en => { seen = en[en.length - 1].isIntersecting; run(); }, { threshold: 0.35 }).observe(xp);
    else run();
  }

  /* ---------------- Header, progress line, sticky mobile button ---------------- */
  const headerEl = $('.site-header');
  const progressEl = $('.scroll-progress i');
  const mobileCta = $('.mobile-cta');
  const closingEl = $('.closing');
  const pricingEl = $('#pricing');
  let typing = false, ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    headerEl.classList.toggle('is-scrolled', scrollY > 10);
    progressEl.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : 0})`;
    // The sticky button (phones) only shows when no other "create" button is on screen,
    // and never over the chat, the price tickets (each has its own button) or the end of the page.
    const nearEnd = closingEl.getBoundingClientRect().top < innerHeight;
    const over = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.top < innerHeight * 0.85 && r.bottom > innerHeight * 0.25; };
    const inChat = over(chatEl) || over(pricingEl);
    const ctaInView = $$('main [data-create]').some(a => { const r = a.getBoundingClientRect(); return r.height > 0 && r.bottom > 70 && r.top < innerHeight - 30; });
    mobileCta.classList.toggle('is-on', scrollY > innerHeight * 0.7 && !nearEnd && !inChat && !ctaInView && !typing);
  };
  const queueScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll, { passive: true });
  // The sticky button steps aside while someone is typing (it would sit on top of the keyboard).
  document.addEventListener('focusin', ev => { typing = ev.target.matches('input, textarea'); queueScroll(); });
  document.addEventListener('focusout', () => { typing = false; queueScroll(); });
  onScroll();

  // Rotating activity line (with reduced motion every line is simply listed)
  const feed = $$('.activity-item');
  if (feed.length > 1 && !reduced) {
    let n = 0;
    setInterval(() => {
      if (document.hidden) return;
      feed[n].classList.remove('is-on');
      n = (n + 1) % feed.length;
      feed[n].classList.add('is-on');
    }, 3400);
  }

  const menu = $('.mobile-menu');
  $$('a', menu).forEach(a => a.addEventListener('click', () => menu.removeAttribute('open')));
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && menu.open) { menu.removeAttribute('open'); $('summary', menu).focus(); }
  });
})();
