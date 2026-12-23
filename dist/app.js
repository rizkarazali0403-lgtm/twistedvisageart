/* ============================================================
   TWISTED VISAGE — site runtime
   Dependency-free hash router, bilingual public content, portfolio,
   commissions, contact tools and the 15-second intro.
   ============================================================ */

(() => {
  'use strict';

  const IMG = 'assets/twisted-visage/';
  const ASSETS = {
    logo: IMG + 'logo.webp',
    lixue: IMG + 'lixue original art.webp',
    lilith: IMG + 'Lilith original art.webp',
    animeHalf: IMG + 'half body (anime).webp',
    chibi: IMG + 'full body chibi form_20261218190351.webp',
    folklore: IMG + 'Javanese folklore original art style.webp'
  };

  const DEFAULT_CONTENT = window.TV_DEFAULT_CONTENT || {};
  const clone = value => JSON.parse(JSON.stringify(value));
  const esc = value => String(value === undefined || value === null ? '' : value)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  /* Public content is editable through the protected admin API. The shipped
     defaults remain the fallback for static/file:// usage. */
  let CONTENT = clone(DEFAULT_CONTENT);
  let TERMS = null;

  const state = {
    route: '',
    world: 'lixue',
    view: 'all',
    filter: 'all',
    persona: 'lixue',
    lang: 'en'
  };

  let renderTimer = null;
  let revealObserver = null;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function safeGet(store, key) { try { return store.getItem(key); } catch (_) { return null; } }
  function safeSet(store, key, value) { try { store.setItem(key, value); } catch (_) { /* storage unavailable */ } }

  function localized(value) {
    if (value && typeof value === 'object') return value[state.lang] || value.en || '';
    return value === undefined || value === null ? '' : String(value);
  }
  function text(value) { return esc(localized(value)); }

  function ui(key, vars) {
    const dictionary = CONTENT.ui && CONTENT.ui[state.lang] ? CONTENT.ui[state.lang] : {};
    const fallback = CONTENT.ui && CONTENT.ui.en ? CONTENT.ui.en : {};
    let value = dictionary[key] !== undefined ? dictionary[key] : (fallback[key] !== undefined ? fallback[key] : key);
    if (vars) Object.keys(vars).forEach(name => {
      value = String(value).replace(new RegExp('\\{' + name + '\\}', 'g'), vars[name]);
    });
    return value;
  }
  function u(key, vars) { return esc(ui(key, vars)); }

  /* The Terms & Conditions document is approved separately and stays intact. */
  function createTerms() {
    return {
      en: [
        {
          id: 'general', title: 'General Rules', items: [
            'Every commission is subject to availability, and the final scope must be confirmed before work begins.',
            'The client provides a clear brief and any reference material. The artist may decline a request that cannot be delivered within the agreed scope or that conflicts with applicable rules.',
            'Service categories, pricing and delivery expectations are agreed before the first payment. Prices are displayed in IDR and USD exactly as supplied; no currency conversion is applied by this website.',
            'All approvals, changes and decisions are recorded through the agreed communication channel so both sides have a clear reference.'
          ]
        },
        {
          id: 'payment', title: 'Payment', items: [
            '<strong>50% DP is paid before work begins.</strong> Work starts only after the deposit has been received and confirmed.',
            '<strong>50% final payment is paid after preview approval.</strong> Final high-resolution files and any purchased source files are delivered after the remaining balance is settled.',
            '<strong>No full payment in one transaction is accepted under the current policy.</strong> The two-stage payment structure applies to every commission.',
            'Additional fees — extra revisions, urgent commission, editable/source file and commercial usage — are quoted separately and must be approved before they are applied.'
          ]
        },
        {
          id: 'revision', title: 'Revision', items: [
            'Every commission includes <strong>two free revisions</strong> within the original agreed brief.',
            'A revision means an adjustment to the existing work, not a new concept or a change of scope.',
            '<strong>Additional revisions are charged according to the commission category, complexity and the requested changes.</strong>',
            '<strong>Additional fees must be approved before the revisions begin.</strong> Unapproved changes are not started.'
          ]
        },
        {
          id: 'process', title: 'Commission Process', items: [
            'Inquiry and brief → scope and price confirmation → 50% DP → sketch or preview → up to two free revisions → 50% final payment → final files.',
            'Progress updates are shared at the agreed stages. The client reviews previews and gives clear approval before the next stage begins.',
            'Any change to the agreed brief, deadline or deliverables is discussed and confirmed in writing before it is made.',
            'Portfolio examples on this website are supplied samples. Future portfolio spaces remain available for additional approved work.'
          ]
        },
        {
          id: 'refund', title: 'Refund & Cancellation', items: [
            '<strong>Full refund:</strong> if the artist cancels after receiving payment but before work begins, the full amount paid is refunded.',
            '<strong>Partial refund:</strong> if the artist cannot complete an ongoing commission, the unfinished portion is refunded.',
            '<strong>Work already completed must be valued when determining refund amounts.</strong> The value of completed work is deducted from any refund of an ongoing commission.',
            '<strong>Client cancellation refunds depend on completed progress.</strong> Work already delivered or completed is valued before any remaining amount is returned.',
            'Refunds are discussed and confirmed through the agreed communication channel.'
          ]
        },
        {
          id: 'copyright', title: 'Copyright & Usage', items: [
            'The artwork remains the artist’s copyright until usage rights are transferred under a written agreement.',
            'Personal use of the final delivered artwork is included. <strong>Commercial usage requires a separate fee of +30–50%</strong> as listed on the commission page.',
            'Editable or source files are separate deliverables with their own <strong>+30–50%</strong> fee and are not included in the base price.',
            'The client may not resell, redistribute as a source file, or claim authorship of the artwork without written agreement.'
          ]
        },
        {
          id: 'communication', title: 'Communication', items: [
            'All commission communication takes place through the agreed channel listed on the Contact page or another channel confirmed in writing.',
            'Messages are answered as soon as reasonably possible. Clear, written feedback keeps revisions and approvals accurate.',
            'The client should keep the agreed contact channel active during an ongoing commission so previews and approvals are not delayed.',
            'Written approval from both sides is required for scope changes, additional fees, cancellations and refunds.'
          ]
        }
      ],
      id: [
        {
          id: 'general', title: 'Aturan Umum', items: [
            'Setiap komisi tergantung pada ketersediaan, dan ruang lingkup akhir harus dikonfirmasi sebelum pekerjaan dimulai.',
            'Klien memberikan brief yang jelas dan referensi yang diperlukan. Seniman dapat menolak permintaan yang tidak dapat dikerjakan sesuai kesepakatan atau bertentangan dengan aturan yang berlaku.',
            'Kategori layanan, harga, dan ekspektasi penyerahan disepakati sebelum pembayaran pertama. Harga ditampilkan dalam IDR dan USD persis seperti yang diberikan; situs ini tidak melakukan konversi mata uang.',
            'Semua persetujuan, perubahan, dan keputusan dicatat melalui kanal komunikasi yang disepakati agar kedua belah pihak memiliki acuan yang jelas.'
          ]
        },
        {
          id: 'payment', title: 'Pembayaran', items: [
            '<strong>DP 50% dibayarkan sebelum pekerjaan dimulai.</strong> Pekerjaan dimulai hanya setelah DP diterima dan dikonfirmasi.',
            '<strong>Pelunasan 50% dibayarkan setelah preview disetujui.</strong> File final resolusi tinggi dan file sumber yang dibeli diserahkan setelah sisa pembayaran selesai.',
            '<strong>Pembayaran penuh dalam satu transaksi tidak diterima sesuai kebijakan saat ini.</strong> Skema dua tahap berlaku untuk setiap komisi.',
            'Biaya tambahan — revisi ekstra, komisi mendesak, file editable/sumber, dan penggunaan komersial — ditagihkan terpisah dan harus disetujui sebelum diterapkan.'
          ]
        },
        {
          id: 'revision', title: 'Revisi', items: [
            'Setiap komisi mencakup <strong>dua revisi gratis</strong> dalam ruang lingkup brief awal yang disepakati.',
            'Revisi berarti penyesuaian pada pekerjaan yang sudah ada, bukan konsep baru atau perubahan ruang lingkup.',
            '<strong>Revisi tambahan dikenakan biaya sesuai kategori komisi, kompleksitas, dan perubahan yang diminta.</strong>',
            '<strong>Biaya tambahan harus disetujui sebelum revisi dimulai.</strong> Perubahan yang belum disetujui tidak akan dikerjakan.'
          ]
        },
        {
          id: 'process', title: 'Proses Komisi', items: [
            'Pertanyaan dan brief → konfirmasi ruang lingkup dan harga → DP 50% → sketsa atau preview → hingga dua revisi gratis → pelunasan 50% → file final.',
            'Pembaruan progres dibagikan pada tahap yang disepakati. Klien meninjau preview dan memberikan persetujuan yang jelas sebelum tahap berikutnya.',
            'Setiap perubahan pada brief, tenggat, atau hasil yang disepakati didiskusikan dan dikonfirmasi tertulis terlebih dahulu.',
            'Contoh portofolio di situs ini adalah sampel yang disediakan. Ruang portofolio tambahan tetap tersedia untuk karya yang disetujui kemudian.'
          ]
        },
        {
          id: 'refund', title: 'Pengembalian Dana & Pembatalan', items: [
            '<strong>Pengembalian penuh:</strong> jika seniman membatalkan setelah menerima pembayaran tetapi sebelum pekerjaan dimulai, seluruh dana yang dibayarkan dikembalikan.',
            '<strong>Pengembalian sebagian:</strong> jika seniman tidak dapat menyelesaikan komisi yang sedang berjalan, bagian yang belum selesai dikembalikan.',
            '<strong>Pekerjaan yang telah selesai harus dinilai dalam penentuan jumlah pengembalian.</strong> Nilai pekerjaan selesai dikurangkan dari pengembalian komisi yang sedang berjalan.',
            '<strong>Pengembalian untuk pembatalan oleh klien bergantung pada progres yang telah selesai.</strong> Pekerjaan yang sudah diserahkan atau selesai dinilai terlebih dahulu sebelum sisa dana dikembalikan.',
            'Pengembalian dana didiskusikan dan dikonfirmasi melalui kanal komunikasi yang disepakati.'
          ]
        },
        {
          id: 'copyright', title: 'Hak Cipta & Penggunaan', items: [
            'Karya tetap menjadi hak cipta seniman hingga hak penggunaan dialihkan melalui perjanjian tertulis.',
            'Penggunaan pribadi atas karya final sudah termasuk. <strong>Penggunaan komersial memerlukan biaya terpisah +30–50%</strong> seperti tercantum di halaman komisi.',
            'File editable atau sumber merupakan hasil penyerahan terpisah dengan biaya <strong>+30–50%</strong> dan tidak termasuk dalam harga dasar.',
            'Klien tidak menjual kembali, menyebarkan sebagai file sumber, atau mengaku sebagai pembuat karya tanpa persetujuan tertulis.'
          ]
        },
        {
          id: 'communication', title: 'Komunikasi', items: [
            'Seluruh komunikasi komisi dilakukan melalui kanal yang tercantum di halaman Kontak atau kanal lain yang disepakati tertulis.',
            'Pesan dijawab secepatnya setelah memungkinkan. Masukan tertulis yang jelas menjaga akurasi revisi dan persetujuan.',
            'Klien menjaga kanal kontak yang disepakati tetap aktif selama komisi berlangsung agar preview dan persetujuan tidak tertunda.',
            'Persetujuan tertulis dari kedua belah pihak diperlukan untuk perubahan ruang lingkup, biaya tambahan, pembatalan, dan pengembalian dana.'
          ]
        }
      ]
    };
  }

  function applyContent(data) {
    if (!data || typeof data !== 'object') return;
    /* Server payloads are complete normalized documents. */
    if (data.ui && data.version >= 2) CONTENT = data;
  }

  async function loadRemoteContent() {
    if (typeof fetch !== 'function') return;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 2500) : null;
    try {
      const response = await fetch('/api/content', { cache: 'no-store', signal: controller ? controller.signal : undefined });
      if (response.ok) {
        const payload = await response.json();
        applyContent(payload && payload.content);
      }
    } catch (_) {
      /* Static hosting still works with the shipped defaults. */
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function observeReveals() {
    const targets = $$('.section-head, .card, .price-block, .persona-card, .char-card, .form-card, .band, .terms-section');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    targets.forEach(el => el.classList.add('reveal'));
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }
    if (revealObserver) revealObserver.disconnect();
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });
    targets.forEach(el => revealObserver.observe(el));
  }

  function setTheme(world) {
    state.world = world;
    document.documentElement.dataset.theme = world === 'lilith' ? 'night' : 'day';
    safeSet(localStorage, 'tv_theme', world);
  }

  function setLanguage(lang) {
    if (lang !== 'en' && lang !== 'id') return;
    state.lang = lang;
    document.documentElement.lang = lang;
    safeSet(localStorage, 'tv_lang', lang);
    syncLoader();
    render();
  }

  function syncLoader() {
    const eyebrow = $('#loader-eyebrow');
    const tagline = $('#loader-tagline');
    const skip = $('#skip-loader');
    const skipLink = $('#skip-link');
    const alt = $('.loader__logo');
    if (eyebrow) eyebrow.textContent = ui('loaderEyebrow');
    if (tagline) tagline.textContent = ui('loaderTagline');
    if (skip) skip.textContent = ui('loaderSkip');
    if (skipLink) skipLink.textContent = ui('skipToContent');
    if (alt) alt.setAttribute('alt', ui('brandHomeLabel'));
  }

  function langSwitchHTML() {
    return `
      <div class="lang-switch lang-switch--header" role="group" aria-label="${u('languageLabel')}">
        <button type="button" data-lang="en" aria-pressed="${state.lang === 'en'}">EN</button>
        <button type="button" data-lang="id" aria-pressed="${state.lang === 'id'}">ID</button>
      </div>`;
  }

  function headerHTML() {
    const nav = [
      ['portfolio', 'navPortfolio'], ['commission', 'navCommission'],
      ['about', 'navAbout'], ['characters', 'navCharacters'],
      ['contact', 'navContact'], ['terms', 'navTerms']
    ].map(([route, key]) => `<a href="#/${route}" data-nav="${route}">${u(key)}</a>`).join('');
    return `
      <div class="container header-inner">
        <a class="brand" href="#/lixue" aria-label="${u('brandHomeLabel')}">
          <img class="brand__mark" src="${ASSETS.logo}" alt="">
          <span><span class="brand__name">TWISTED VISAGE</span><span class="brand__tag">${text(CONTENT.tagline)}</span></span>
        </a>
        <nav class="nav" id="primary-nav" aria-label="${u('openMenu')}">${nav}</nav>
        ${langSwitchHTML()}
        <div class="world-switch" role="group" aria-label="${u('worldSwitchLabel')}">
          <span class="world-switch__thumb" aria-hidden="true"></span>
          <button class="world-switch__option" type="button" data-world="lixue" aria-pressed="${state.world === 'lixue'}" aria-label="${u('lixueDayLabel')}">
            <span class="world-switch__name">LIXUE</span><span class="world-switch__mode">${u('day')}</span>
          </button>
          <button class="world-switch__option" type="button" data-world="lilith" aria-pressed="${state.world === 'lilith'}" aria-label="${u('lilithNightLabel')}">
            <span class="world-switch__name">LILITH</span><span class="world-switch__mode">${u('night')}</span>
          </button>
        </div>
        <button class="menu-toggle" id="menu-toggle" type="button" aria-label="${u('openMenu')}" aria-expanded="false">☰</button>
      </div>`;
  }

  function footerHTML() {
    const rows = [
      [u('emailLabel'), CONTENT.contact && CONTENT.contact.email ? `mailto:${CONTENT.contact.email}` : '', CONTENT.contact && CONTENT.contact.email || u('notConnected')],
      [u('instagramLabel'), CONTENT.contact && CONTENT.contact.instagram || '', CONTENT.contact && CONTENT.contact.instagram ? u('openProfile') : u('notConnected')],
      [u('tiktokLabel'), CONTENT.contact && CONTENT.contact.tiktok || '', CONTENT.contact && CONTENT.contact.tiktok ? u('openProfile') : u('notConnected')]
    ];
    const socials = rows.map(([label, url, status]) => url
      ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`
      : `<span style="color:var(--muted);font-size:.9rem">${label} — ${status}</span>`).join('');
    return `
      <div class="container">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand" href="#/lixue"><img class="brand__mark" src="${ASSETS.logo}" alt=""><span><span class="brand__name">TWISTED VISAGE</span><span class="brand__tag">${text(CONTENT.tagline)}</span></span></a>
            <p>${u('footerIntro')}</p>
            <div class="footer-col">${socials}</div>
          </div>
          <div class="footer-col">
            <h4>${u('footerTwoWorlds')}</h4>
            <a href="#/lixue">${u('lixueDayLabel')}</a>
            <a href="#/lilith">${u('lilithNightLabel')}</a>
            <a href="#/characters">${u('navCharacters')}</a>
          </div>
          <div class="footer-col">
            <h4>${u('footerExplore')}</h4>
            <a href="#/portfolio">${u('navPortfolio')}</a>
            <a href="#/commission">${u('navCommission')}</a>
            <a href="#/about">${u('navAbout')}</a>
            <a href="#/characters">${u('navCharacters')}</a>
            <a href="#/contact">${u('navContact')}</a>
            <a href="#/terms">${u('navTerms')}</a>
          </div>
        </div>
        <div class="footer-bottom">
          <p>© ${new Date().getFullYear()} Twisted Visage. ${text(CONTENT.tagline)}.</p>
          <p>${u('footerBottom')}</p>
        </div>
      </div>`;
  }

  function homeHTML(world) {
    const isLixue = world === 'lixue';
    const source = (CONTENT.copy && CONTENT.copy[world]) || (CONTENT.copy && CONTENT.copy.lixue) || {};
    const services = (CONTENT.services && CONTENT.services[world]) || [];
    const cards = services.map((s, i) => `
      <article class="card"><span class="card__num">${String(i + 1).padStart(2, '0')}</span><h3>${text(s)}</h3><p>${u('cardAvailable', { persona: isLixue ? 'Lixue' : 'Lilith' })}</p></article>`).join('');
    const other = isLixue ? 'lilith' : 'lixue';
    const otherLabel = u(isLixue ? 'lilithNightLabel' : 'lixueDayLabel');
    return `
      <section class="hero">
        <div class="container hero__grid">
          <div class="hero__copy">
            <p class="eyebrow">${text(source.eyebrow)}</p>
            <h1>${text(source.title)} <em>${text(source.emphasis)}</em></h1>
            <p class="lead">${text(source.lead)}</p>
            <div class="hero__meta">${services.map(s => `<span class="pill">${text(s)}</span>`).join('')}</div>
            <div class="btn-row">
              <a class="btn btn--primary" href="#/portfolio">${text(source.cta)} →</a>
              <a class="btn btn--ghost" href="#/commission">${u('homeCommission')}</a>
            </div>
            <p class="world-note"><strong>${u('homeExploreOther')}</strong> <a href="#/${other}">${otherLabel} →</a></p>
          </div>
          <div class="hero__visual">
            <div class="hero__frame"><img src="${isLixue ? ASSETS.lixue : ASSETS.lilith}" alt="${isLixue ? 'Lixue' : 'Lilith'}" width="1400" height="1024"><span class="hero__badge">${text(source.badge)}</span></div>
            <p class="world-note">${text(source.note)}</p>
          </div>
        </div>
      </section>
      <section class="section section--alt">
        <div class="container">
          <div class="section-head"><p class="eyebrow">${u('homeServices')}</p><h2>${u('homeServicesHeading', { persona: isLixue ? 'Lixue' : 'Lilith' })}</h2><p>${u('homeServicesLead')}</p></div>
          <div class="grid grid--3">${cards}</div>
        </div>
      </section>
      <section class="section section--tight">
        <div class="container band">
          <div><p class="eyebrow">${u('homeReady')}</p><h2>${u('homeReadyTitle')}</h2><p>${u('homeReadyLead')}</p></div>
          <div class="btn-row"><a class="btn btn--primary" href="#/commission">${u('homeSeePrices')}</a><a class="btn btn--ghost" href="#/contact">${u('homeContact')}</a></div>
        </div>
      </section>`;
  }

  function portfolioHTML() {
    const groups = (CONTENT.workGroups || []).filter(g => state.view === 'all' || g.persona === state.view);
    const filters = [
      { id: 'all', label: u('viewAll') },
      { id: 'lixue', label: u('lixueDayLabel') },
      { id: 'lilith', label: u('lilithNightLabel') }
    ];
    return `
      <section class="section section--tight portfolio-page">
        <div class="container">
          <div class="section-head portfolio-intro">
            <p class="eyebrow">${u('portfolioEyebrow')}</p>
            <h1>${u('portfolioTitle')}</h1>
            <p class="lead">${text(CONTENT.portfolioIntro)}</p>
          </div>
          <div class="view-tabs" role="group" aria-label="${u('filterByPersona')}">
            ${filters.map(v => `<button class="view-tab" type="button" data-view="${v.id}" aria-pressed="${state.view === v.id}">${v.label}</button>`).join('')}
          </div>
          <div class="filter-groups">
            ${groups.map(g => `
              <div class="filter-group filter-group--${esc(g.persona)}">
                <p class="filter-group__title">${text(g.title)}</p>
                <div class="filters" role="group" aria-label="${u('filterCategories', { title: localized(g.title) })}">
                  ${(g.items || []).map(f => `<button class="filter" type="button" data-filter="${esc(f.id)}" aria-pressed="${state.filter === f.id}">${text(f.label)}</button>`).join('')}
                </div>
              </div>`).join('')}
          </div>
          <div id="work-grid" class="work-grid"></div>
        </div>
      </section>`;
  }

  function renderWork(animate = false) {
    const grid = $('#work-grid');
    if (!grid) return;
    const paint = () => {
      const items = (CONTENT.works || []).filter(w =>
        (state.view === 'all' || w.group === state.view) &&
        (state.filter === 'all' || w.category === state.filter));
      const cards = items.map((w, i) => `
        <button class="work-card${items.length > 2 && i === 0 ? ' work-card--feature' : ''}${w.review ? ' work-card--review' : ''}"
                type="button" data-work="${i}" aria-label="${u('viewWork', { title: localized(w.title) })}" style="--i:${i}">
          <span class="work-card__media"><img src="${esc(w.img)}" alt="${text(w.title)}" loading="lazy"></span>
          <span class="work-card__body">
            <span class="work-card__meta">${text(w.label)} · ${u(w.persona === 'lixue' ? 'workDay' : 'workNight')}</span>
            <h3>${text(w.title)}</h3>
            ${w.review ? `<span class="work-card__flag">${u('reviewFlag')}</span>` : ''}
            <small>${u('viewSample')}</small>
          </span>
        </button>`).join('');
      grid.innerHTML = cards + `<div class="slot"><div><strong>${u('moreWorkTitle')}</strong><span>${u('moreWorkText')}</span></div></div>`;
      grid._items = items;
      grid.classList.remove('is-updating');
      observeReveals();
    };
    if (animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      grid.classList.add('is-updating');
      setTimeout(paint, 130);
    } else {
      paint();
    }
  }

  function pricesHTML(world) {
    const groups = (Array.isArray(CONTENT.prices && CONTENT.prices[world]) ? CONTENT.prices[world] : [])
      .filter(group => group && group.active !== false)
      .map(group => ({ ...group, rows: (group.rows || []).filter(r => r && r.active !== false) }))
      .filter(group => group.rows.length);
    if (!groups.length) return `<p class="empty-state">${esc(ui('noPrices') || (state.lang === 'id' ? 'Belum ada layanan harga yang aktif.' : 'No active price services yet.'))}</p>`;
    return groups.map(group => `
      <section class="price-block">
        <h3>${text(group.title)} <small>${u('priceExact')}</small></h3>
        <div class="table-wrap"><table>
          <caption>${u('priceCaption', { title: localized(group.title) })}</caption>
          <thead><tr><th scope="col">${u('priceType')}</th><th scope="col" class="num">${u('priceIdr')}</th><th scope="col" class="num">${u('priceUsd')}</th></tr></thead>
          <tbody>${group.rows.map(r => `<tr><td>${text(r.type)}</td><td class="num">${esc(r.idr)}</td><td class="num">${esc(r.usd)}</td></tr>`).join('')}</tbody>
        </table></div>
      </section>`).join('');
  }

  function commissionHTML() {
    const personaName = state.persona === 'lixue' ? 'Lixue' : 'Lilith';
    const otherServices = (CONTENT.otherServices && CONTENT.otherServices[state.persona]) || [];
    const img = state.persona === 'lixue' ? ASSETS.lixue : ASSETS.lilith;
    const status = (CONTENT.commission && CONTENT.commission.status) || 'open';
    const statusLabel = status === 'closed' ? ui('statusClosed') : status === 'limited' ? ui('statusLimited') : ui('statusOpen');
    const statusNote = status === 'closed' ? ui('statusClosedNote') : status === 'limited' ? ui('statusLimitedNote') : ui('statusOpenNote');
    const turnaround = text((CONTENT.commission && CONTENT.commission.turnaround) || '');
    const extra = state.persona === 'lixue' ? `
      <div class="price-block"><h3>${u('additionalFees')} <small>${u('chargedSeparately')}</small></h3>
        <div class="fee-grid">${(CONTENT.fees || []).map(f => `<div class="fee"><strong>${text(f.title)}</strong><span>${text(f.text)}</span></div>`).join('')}</div>
        <p class="note"><strong>${u('feesNote')}</strong></p>
      </div>` : '';
    return `
      <section class="section section--tight">
        <div class="container">
          <div class="section-head"><p class="eyebrow">${u('commissionEyebrow')}</p><h1>${u('commissionTitle')}</h1><p class="lead">${u('commissionLead')}</p></div>
          <div class="commission-status" aria-label="${u('commissionStatusLabel')}">
            <span class="commission-status__label">${u('commissionStatusLabel')}</span>
            <span class="status-badge status-badge--${esc(status)}">${esc(statusLabel)}</span>
            <p class="commission-status__note">${esc(statusNote)}</p>
          </div>
          <div class="persona-tabs" role="tablist" aria-label="${u('commissionEyebrow')}">
            <button class="persona-tab" type="button" role="tab" data-persona="lixue" aria-selected="${state.persona === 'lixue'}">${u('personaTabLixue')}</button>
            <button class="persona-tab" type="button" role="tab" data-persona="lilith" aria-selected="${state.persona === 'lilith'}">${u('personaTabLilith')}</button>
          </div>
          <div class="persona-panel" role="tabpanel">
            <div class="persona-intro">
              <div><p class="eyebrow">${u('personaCommission', { persona: personaName })}</p><h2>${u(state.persona === 'lixue' ? 'commissionIntroLixue' : 'commissionIntroLilith')}</h2><p class="lead">${u('commissionIntroLead')}</p></div>
              <img src="${img}" alt="${personaName}" loading="lazy">
            </div>
            ${pricesHTML(state.persona)}
            ${extra}
            <div class="price-block"><h3>${u('otherServicesHeading', { persona: personaName })} <small>${u('customQuote')}</small></h3><p class="lead">${otherServices.length ? `${text(otherServices.map(s => localized(s)).join(' · '))}. ` : ''}${u('otherServicesNote')}</p></div>
            <div class="price-block commission-turnaround">
              <h3>${u('turnaroundTitle')}</h3>
              <p class="lead">${turnaround}</p>
              <p class="note">${u('turnaroundNote')}</p>
            </div>
            <p class="note"><strong>${u('priceNoteTitle')}</strong> ${u('priceNote')}</p>
            <div class="btn-row"><a class="btn btn--primary" href="#/contact?world=${state.persona}">${u('requestCommission', { persona: personaName })}</a><a class="btn btn--ghost" href="#/terms">${u('readTerms')}</a></div>
          </div>
        </div>
      </section>`;
  }

  function termsHTML() {
    const terms = TERMS[state.lang];
    return `
      <section class="section section--tight">
        <div class="container">
          <div class="section-head">
            <p class="eyebrow">${u('termsEyebrow')}</p>
            <h1>${u('termsTitle')}</h1>
            <p class="lead">${u('termsLead')}</p>
            <div class="lang-switch" role="group" aria-label="${u('termsLanguage')}">
              <button type="button" data-lang="en" aria-pressed="${state.lang === 'en'}">English</button>
              <button type="button" data-lang="id" aria-pressed="${state.lang === 'id'}">Bahasa Indonesia</button>
            </div>
          </div>
          <div class="terms-layout">
            <nav class="terms-nav" aria-label="${u('termsLanguage')}">
              ${terms.map(s => `<a href="#/terms" data-scroll="terms-${s.id}">${s.title}</a>`).join('')}
            </nav>
            <div>
              ${terms.map((s, i) => `<section class="terms-section" id="terms-${s.id}"><h2><span>${String(i + 1).padStart(2, '0')}</span>${s.title}</h2><ul>${s.items.map(item => `<li>${item}</li>`).join('')}</ul></section>`).join('')}
              <div class="btn-row"><a class="btn btn--primary" href="#/contact">${u('termsQuestions')}</a></div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function aboutHTML() {
    const services = CONTENT.services || {};
    return `
      <section class="section section--tight">
        <div class="container split">
          <div><p class="eyebrow">${u('aboutEyebrow')}</p><h1>${u('aboutTitle')}</h1><p class="lead">${u('aboutLead')}</p>
            <p>${u('aboutLixue')}</p>
            <p>${u('aboutLilith')}</p>
            <blockquote class="quote">${text(CONTENT.tagline)}.</blockquote>
          </div>
          <img src="${ASSETS.logo}" alt="Twisted Visage" loading="lazy">
        </div>
      </section>
      <section class="section section--alt">
        <div class="container">
          <div class="section-head"><p class="eyebrow">${u('personasEyebrow')}</p><h2>${u('personasTitle')}</h2><p>${u('personasLead')}</p></div>
          <div class="persona-grid">
            <article class="persona-card"><img src="${ASSETS.lixue}" alt="Lixue" loading="lazy"><div class="persona-card__body"><p class="eyebrow">${u('dayMode')}</p><h3>Lixue</h3><p>${text((services.lixue || []).map(s => localized(s)).join(' · '))}</p><a class="btn btn--small btn--ghost" href="#/lixue">${u('visitLixue')}</a></div></article>
            <article class="persona-card"><img src="${ASSETS.lilith}" alt="Lilith" loading="lazy"><div class="persona-card__body"><p class="eyebrow">${u('nightMode')}</p><h3>Lilith</h3><p>${text((services.lilith || []).map(s => localized(s)).join(' · '))}</p><a class="btn btn--small btn--ghost" href="#/lilith">${u('visitLilith')}</a></div></article>
          </div>
        </div>
      </section>
      <section class="section section--tight"><div class="container band"><div><h2>${u('aboutHowTitle')}</h2><p>${u('aboutHowText')}</p></div><a class="btn btn--primary" href="#/terms">${u('readTermsShort')}</a></div></section>`;
  }

  function charactersHTML() {
    const cards = (CONTENT.characters || []).map(c => `
      <article class="char-card">
        ${c.img ? `<img src="${esc(c.img)}" alt="${esc(c.title)}" loading="lazy">` : `<div class="slot"><div><strong>${u('charSlotTitle')}</strong><span>${u('charSlotText')}</span></div></div>`}
        <div class="char-card__body"><h3>${esc(c.title)}</h3><p>${text(c.label)} · ${esc(c.persona === 'lixue' ? 'Lixue' : 'Lilith')}</p><p class="char-card__desc">${text(c.description)}</p></div>
      </article>`).join('');
    return `
      <section class="section section--tight">
        <div class="container">
          <div class="section-head"><p class="eyebrow">${u('charactersEyebrow')}</p><h1>${u('charactersTitle')}</h1><p class="lead">${u('charactersLead')}</p></div>
          <div class="char-grid">${cards}</div>
          <div class="btn-row"><a class="btn btn--primary" href="#/commission">${u('commissionCharacter')}</a><a class="btn btn--ghost" href="#/portfolio">${u('seePortfolio')}</a></div>
        </div>
      </section>`;
  }

  function contactHTML(params) {
    const world = params.get('world') || state.world;
    const contact = CONTENT.contact || {};
    const rows = [
      [u('emailLabel'), contact.email ? `mailto:${contact.email}` : '', contact.email || u('notConnected'), u('openLink')],
      [u('instagramLabel'), contact.instagram || '', contact.instagram ? u('openProfile') : u('notConnected'), u('openLink')],
      [u('tiktokLabel'), contact.tiktok || '', contact.tiktok ? u('openProfile') : u('notConnected'), u('openLink')]
    ].map(([label, url, status, open]) => `<div class="contact-row"><div><strong>${label}</strong><span>${status}</span></div>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${open}</a>` : ''}</div>`).join('');
    return `
      <section class="section section--tight">
        <div class="container">
          <div class="section-head"><p class="eyebrow">${u('contactEyebrow')}</p><h1>${u('contactTitle')}</h1><p class="lead">${u('contactLead')}</p></div>
          <div class="contact-grid">
            <div>
              <h2>${u('reachTitle')}</h2>
              <p class="lead">${u('reachLead')}</p>
              <div class="contact-list">${rows}</div>
              <div class="btn-row"><a class="btn btn--ghost" href="#/terms">${u('readTerms')}</a></div>
            </div>
            <form class="form-card" id="contact-form" novalidate>
              <h2>${u('inquiryTitle')}</h2>
              <div class="field"><label for="c-name">${u('formName')}</label><input id="c-name" name="name" autocomplete="name" required></div>
              <div class="field"><label for="c-email">${u('formEmail')}</label><input id="c-email" name="email" type="email" autocomplete="email" placeholder="${u('formEmailPlaceholder')}" required></div>
              <div class="field"><label for="c-world">${u('formWorld')}</label><select id="c-world" name="world"><option value="lixue" ${world === 'lixue' ? 'selected' : ''}>${u('formWorldLixue')}</option><option value="lilith" ${world === 'lilith' ? 'selected' : ''}>${u('formWorldLilith')}</option></select></div>
              <div class="field"><label for="c-service">${u('formService')}</label><input id="c-service" name="service" placeholder="${u('formServicePlaceholder')}" required></div>
              <div class="field"><label for="c-message">${u('formBrief')}</label><textarea id="c-message" name="message" placeholder="${u('formBriefPlaceholder')}" required></textarea></div>

              <div class="field ref-field">
                <div class="ref-field__head">
                  <div>
                    <label for="c-refs">${u('refLabel')}</label>
                    <p class="ref-field__hint">${u('refHint')}</p>
                  </div>
                  <div class="ref-field__actions">
                    <input id="c-refs" name="references" type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple class="ref-input">
                    <button type="button" class="btn btn--ghost btn--small" id="ref-add-btn">${u('refAdd')}</button>
                  </div>
                </div>
                <p class="ref-field__note">${u('refPolicy')}</p>
                <div id="ref-list" class="ref-list" aria-live="polite"></div>
                <p id="ref-meta" class="ref-meta"></p>
              </div>

              <div class="btn-row">
                <button class="btn btn--primary" type="submit" id="contact-submit">${u('formSubmit')}</button>
                <button class="btn btn--ghost" type="button" id="copy-inquiry-btn">${u('formCopy')}</button>
                <a class="btn btn--ghost" href="#/commission">${u('formCheckPrices')}</a>
              </div>
              <p class="form-status" id="form-status" role="status" aria-live="polite">${u('formStatus')}</p>
              <div id="ref-progress" class="ref-progress" hidden><div id="ref-progress-bar" class="ref-progress__bar"></div></div>
            </form>
          </div>
        </div>
      </section>`;
  }

  function notFoundHTML() {
    return `<section class="section section--tight"><div class="container"><p class="eyebrow">${u('notFoundEyebrow')}</p><h1>${u('notFoundTitle')}</h1><p class="lead">${u('notFoundLead')}</p><div class="btn-row"><a class="btn btn--primary" href="#/lixue">${u('homeLixue')}</a><a class="btn btn--ghost" href="#/lilith">${u('homeLilith')}</a></div></div></section>`;
  }

  const PAGES = {
    lixue: { html: () => homeHTML('lixue'), title: 'pageTitleHomeLixue' },
    lilith: { html: () => homeHTML('lilith'), title: 'pageTitleHomeLilith' },
    portfolio: { html: portfolioHTML, title: 'pageTitlePortfolio' },
    commission: { html: commissionHTML, title: 'pageTitleCommission' },
    terms: { html: termsHTML, title: 'pageTitleTerms' },
    about: { html: aboutHTML, title: 'pageTitleAbout' },
    characters: { html: charactersHTML, title: 'pageTitleCharacters' },
    contact: { html: contactHTML, title: 'pageTitleContact' }
  };

  function parseHash() {
    const raw = (location.hash || '').replace(/^#\/?/, '');
    const [route, query = ''] = raw.split('?');
    return { route: route || 'lixue', params: new URLSearchParams(query) };
  }

  function render() {
    const { route, params } = parseHash();
    const page = PAGES[route];
    const isFirst = !state.route;
    state.route = page ? route : '404';
    document.documentElement.lang = state.lang;
    if (page && (route === 'lixue' || route === 'lilith')) setTheme(route);

    const commit = () => {
      const main = $('#main');
      main.innerHTML = page ? page.html(params) : notFoundHTML();
      $('#site-header').innerHTML = headerHTML();
      $('#site-footer').innerHTML = footerHTML();
      document.title = `${ui(page ? page.title : 'pageTitle404')} — Twisted Visage`;
      $$('[data-nav]').forEach(a => {
        if (a.dataset.nav === route) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
      $('#site-header').classList.remove('is-open');
      const toggle = $('#menu-toggle');
      if (toggle) {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', ui('openMenu'));
      }
      syncLoader();
      if (route === 'portfolio') renderWork(false);
      observeReveals();
      window.scrollTo({ top: 0, behavior: 'auto' });
      main.classList.remove('is-switching');
      renderTimer = null;
    };

    if (renderTimer) clearTimeout(renderTimer);
    if (isFirst || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { commit(); return; }
    $('#main').classList.add('is-switching');
    renderTimer = setTimeout(commit, 150);
  }

  function openModal(index) {
    const grid = $('#work-grid');
    const item = grid && grid._items ? grid._items[index] : null;
    if (!item) return;
    const root = $('#modal-root');
    root.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-label="${text(item.title)}">
        <div class="modal__box">
          <button class="modal__close" type="button" data-close-modal aria-label="${u('modalClose')}">×</button>
          <div class="modal__grid">
            <img src="${esc(item.img)}" alt="${text(item.title)}">
            <div><p class="eyebrow">${u(item.persona === 'lixue' ? 'lixueDayLabel' : 'lilithNightLabel')}</p><h2>${text(item.title)}</h2><p class="lead">${text(item.label)}</p><p>${text(item.detail)}</p><p class="modal__source">${u('modalSource')} ${esc(item.file)}${item.review ? ` · ${u('modalFlagged')}` : ''}</p><a class="btn btn--primary" href="#/commission">${u('modalCta')}</a></div>
          </div>
        </div>
      </div>`;
    document.body.classList.add('is-locked');
    root._returnFocus = document.activeElement;
    $('[data-close-modal]', root).focus();
  }

  function closeModal() {
    const root = $('#modal-root');
    const modal = $('.modal', root);
    if (!modal) return;
    modal.classList.add('is-closing');
    setTimeout(() => {
      root.innerHTML = '';
      document.body.classList.remove('is-locked');
      if (root._returnFocus && root._returnFocus.focus) root._returnFocus.focus();
    }, 150);
  }

  function startLoader() {
    const loader = $('#loading-screen');
    const fill = $('#loader-fill');
    const percent = $('#loader-percent');
    if (!loader || !fill || !percent) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      loader.classList.add('is-complete');
      setTimeout(() => {
        loader.hidden = true;
        document.body.classList.remove('is-locked');
      }, reduced ? 0 : 420);
    };
    try {
      if (safeGet(sessionStorage, 'tv_intro_seen') === '1') return;
      safeSet(sessionStorage, 'tv_intro_seen', '1');
      if (reduced) { finish(); return; }
      loader.hidden = false;
      document.body.classList.add('is-locked');
      const duration = 15000;
      let start = null;
      const tick = now => {
        if (start === null) start = now;
        const p = Math.min(1, (now - start) / duration);
        fill.style.width = `${(p * 100).toFixed(1)}%`;
        percent.textContent = String(Math.round(p * 100));
        if (p < 1) requestAnimationFrame(tick); else finish();
      };
      requestAnimationFrame(tick);
      $('#skip-loader').addEventListener('click', finish, { once: true });
    } catch (_) {
      finish();
    }
  }

  function activateWorld(world) {
    if (world !== 'lixue' && world !== 'lilith') return;
    setTheme(world);
    $$('[data-world]').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.world === world)));
    if (state.route === world) render();
    else location.hash = `#/${world}`;
  }

  async function init() {
    document.documentElement.classList.add('js');
    safeSet(localStorage, 'tv_theme', safeGet(localStorage, 'tv_theme') || 'day');
    setTheme(safeGet(localStorage, 'tv_theme') === 'night' ? 'lilith' : 'lixue');
    state.lang = safeGet(localStorage, 'tv_lang') === 'id' ? 'id' : 'en';
    document.documentElement.lang = state.lang;
    TERMS = createTerms();
    await loadRemoteContent();
    syncLoader();
    render();
    window.addEventListener('hashchange', render);

    document.addEventListener('click', e => {
      const worldBtn = e.target.closest('[data-world]');
      if (worldBtn) { activateWorld(worldBtn.dataset.world); return; }

      const langBtn = e.target.closest('[data-lang]');
      if (langBtn) { setLanguage(langBtn.dataset.lang); return; }

      const menu = e.target.closest('#menu-toggle');
      if (menu) {
        const open = !$('#site-header').classList.contains('is-open');
        $('#site-header').classList.toggle('is-open', open);
        menu.setAttribute('aria-expanded', String(open));
        menu.setAttribute('aria-label', ui(open ? 'closeMenu' : 'openMenu'));
        return;
      }

      const navLink = e.target.closest('[data-nav]');
      if (navLink && $('#site-header').classList.contains('is-open')) {
        $('#site-header').classList.remove('is-open');
        const toggle = $('#menu-toggle');
        if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', ui('openMenu')); }
      }

      const view = e.target.closest('[data-view]');
      if (view) {
        state.view = view.dataset.view;
        state.filter = 'all';
        $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', String(b === view)));
        $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === 'all')));
        render();
        return;
      }

      const filter = e.target.closest('[data-filter]');
      if (filter) {
        state.filter = filter.dataset.filter;
        $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === filter)));
        renderWork(true);
        return;
      }

      const work = e.target.closest('[data-work]');
      if (work) { openModal(Number(work.dataset.work)); return; }

      if (e.target.closest('[data-close-modal]') || e.target.classList.contains('modal')) { closeModal(); return; }

      const persona = e.target.closest('[data-persona]');
      if (persona) { state.persona = persona.dataset.persona; render(); return; }

      const scrollLink = e.target.closest('[data-scroll]');
      if (scrollLink) {
        e.preventDefault();
        const target = document.getElementById(scrollLink.dataset.scroll);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && $('#modal-root').firstChild) { closeModal(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        if (e.target.closest('input, textarea, select, [contenteditable], .modal')) return;
        e.preventDefault();
        activateWorld(e.key === 'ArrowLeft' ? 'lixue' : 'lilith');
      }
    });

    // ---- reference upload state (commission form) ----
  const REF_MAX_MB = 15;
  const REF_MAX_BYTES = REF_MAX_MB * 1024 * 1024;
  const REF_ACCEPT = { 'image/png': true, 'image/jpeg': true, 'image/webp': true, 'image/gif': true };
  let refFiles = []; // { id, file, name, size, type, url, note }

  function refById(id) { return refFiles.find(f => f.id === id); }
  function fmtBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }
  function escapeHtml(v){ return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function setRefStatus(msg, err) {
    const status = $('#form-status');
    if (!status) return;
    status.textContent = msg || '';
    status.classList.toggle('is-error', !!err);
  }
  function renderRefs() {
    const list = $('#ref-list');
    const meta = $('#ref-meta');
    if (!list) return;
    if (!refFiles.length) {
      list.innerHTML = `<p class="ref-empty">${u('refEmpty')}</p>`;
      if (meta) meta.textContent = '';
      return;
    }
    const total = refFiles.reduce((n,f)=>n+f.size,0);
    list.innerHTML = refFiles.map(f => `
      <div class="ref-item" data-ref-id="${escapeHtml(f.id)}">
        <img class="ref-thumb" src="${f.url}" alt="${escapeHtml(f.name)}">
        <div class="ref-item__body">
          <div class="ref-item__top">
            <div class="ref-item__name" title="${escapeHtml(f.name)}">${escapeHtml(f.name)}</div>
            <div class="ref-item__size">${fmtBytes(f.size)}</div>
          </div>
          <input class="ref-note" type="text" data-ref-note="${escapeHtml(f.id)}" value="${escapeHtml(f.note||'')}" placeholder="${escapeHtml(u('refNotePlaceholder'))}" maxlength="500">
          <div class="ref-item__actions">
            <button type="button" class="ref-remove" data-ref-remove="${escapeHtml(f.id)}">${u('refRemove')}</button>
          </div>
        </div>
      </div>`).join('');
    if (meta) meta.textContent = ui('refTotal').replace('{count}', String(refFiles.length)) + ` ? ${fmtBytes(total)}`;
  }
  function addRefFiles(fileList) {
    const files = Array.from(fileList || []);
    for (const file of files) {
      const name = file.name || 'image';
      const type = String(file.type || '').toLowerCase();
      const okType = REF_ACCEPT[type] || /\.(png|jpe?g|webp|gif)$/i.test(name);
      if (!okType) { setRefStatus(ui('refBadType').replace('{name}', name), true); continue; }
      if (file.size > REF_MAX_BYTES) { setRefStatus(ui('refTooLarge').replace('{name}', name).replace('{max}', String(REF_MAX_MB)), true); continue; }
      const id = 'r' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      const url = URL.createObjectURL(file);
      refFiles.push({ id, file, name, size: file.size, type: type || 'image/*', url, note: '' });
    }
    renderRefs();
  }
  function clearRefs() {
    refFiles.forEach(f => { try { URL.revokeObjectURL(f.url); } catch(_){} });
    refFiles = [];
    renderRefs();
    const input = $('#c-refs'); if (input) input.value = '';
  }
  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(new Error('read failed'));
      r.readAsDataURL(file);
    });
  }
  function buildInquiryMessage(data) {
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const service = String(data.get('service') || '').trim();
    const brief = String(data.get('message') || '').trim();
    const lines = [
      ui('inquiryMessageTitle'), '',
      `${ui('inquiryName')} ${name}`,
      `${ui('inquiryWorld')} ${data.get('world')}`
    ];
    if (email) lines.push(`Email: ${email}`);
    lines.push(`${ui('inquiryService')} ${service}`, '', ui('inquiryBrief'), brief, '', ui('inquiryPayment'));
    if (refFiles.length) {
      lines.push('', `Reference images: ${refFiles.length} file(s) attached via website form.`);
      refFiles.forEach((f, i) => { if (f.note && f.note.trim()) lines.push(`- ${f.name}: ${f.note.trim()}`); });
    }
    return lines.join('\n');
  }
  async function copyInquiryMessage(message) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(message);
      return true;
    }
    const temp = document.createElement('textarea');
    temp.value = message;
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.appendChild(temp);
    temp.select();
    const copied = document.execCommand('copy');
    temp.remove();
    return copied;
  }
  async function submitReferenceRequest(form) {
    const status = $('#form-status');
    const progress = $('#ref-progress');
    const bar = $('#ref-progress-bar');
    const submitBtn = $('#contact-submit');
    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const service = String(data.get('service') || '').trim();
    const brief = String(data.get('message') || '').trim();
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !service || !brief) {
      setRefStatus(ui('validationRequired'), true);
      return;
    }
    // client-side file validation again
    for (const f of refFiles) {
      const okType = REF_ACCEPT[f.type] || /\.(png|jpe?g|webp|gif)$/i.test(f.name);
      if (!okType) { setRefStatus(ui('refBadType').replace('{name}', f.name), true); return; }
      if (f.size > REF_MAX_BYTES) { setRefStatus(ui('refTooLarge').replace('{name}', f.name).replace('{max}', String(REF_MAX_MB)), true); return; }
    }

    if (submitBtn) submitBtn.disabled = true;
    if (progress) { progress.hidden = false; }
    if (bar) bar.style.width = '8%';
    setRefStatus(refFiles.length ? ui('refUploading') : ui('refUploading').replace('Uploading references?','Sending request?').replace('Mengunggah referensi?','Mengirim permintaan?'), false);

    try {
      const files = [];
      for (let i = 0; i < refFiles.length; i++) {
        const f = refFiles[i];
        const dataUrl = await readFileAsDataURL(f.file);
        files.push({ name: f.name, data: dataUrl, note: String(f.note || '').trim() });
        if (bar) bar.style.width = Math.round(10 + ((i + 1) / Math.max(refFiles.length, 1)) * 70) + '%';
      }
      const payload = { name, email, world: data.get('world') || 'lixue', service, brief, files };
      const res = await fetch('/api/references', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (bar) bar.style.width = '92%';
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || 'Upload failed');
      if (bar) bar.style.width = '100%';
      const message = buildInquiryMessage(data);
      try { await copyInquiryMessage(message); } catch(_) {}
      setRefStatus(ui('refUploadOk'), false);
      clearRefs();
      form.reset();
    } catch (err) {
      console.error(err);
      setRefStatus((ui('refUploadFail') + (err && err.message ? ' (' + err.message + ')' : '')), true);
      if (bar) bar.style.width = '0%';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      setTimeout(() => { const p = $('#ref-progress'); if (p && !$('#contact-submit')?.disabled) { /* keep visible briefly */ } }, 400);
      setTimeout(() => { const p = $('#ref-progress'); const b=$('#ref-progress-bar'); if (p) p.hidden = true; if (b) b.style.width='0%'; }, 1800);
    }
  }

  document.addEventListener('submit', async e => {
    if (e.target.id !== 'contact-form') return;
    e.preventDefault();
    await submitReferenceRequest(e.target);
  });

  document.addEventListener('click', async e => {
    const addBtn = e.target.closest('#ref-add-btn');
    if (addBtn) {
      const input = $('#c-refs');
      if (input) input.click();
      return;
    }
    const removeBtn = e.target.closest('[data-ref-remove]');
    if (removeBtn) {
      const id = removeBtn.getAttribute('data-ref-remove');
      const item = refById(id);
      if (item) { try { URL.revokeObjectURL(item.url); } catch(_){} }
      refFiles = refFiles.filter(f => f.id !== id);
      renderRefs();
      return;
    }
    const copyBtn = e.target.closest('#copy-inquiry-btn');
    if (copyBtn) {
      const form = $('#contact-form');
      if (!form) return;
      const data = new FormData(form);
      const name = String(data.get('name') || '').trim();
      const service = String(data.get('service') || '').trim();
      const brief = String(data.get('message') || '').trim();
      if (!name || !service || !brief) { setRefStatus(ui('validationRequired'), true); return; }
      const message = buildInquiryMessage(data);
      try {
        const ok = await copyInquiryMessage(message);
        if (!ok) throw new Error('copy unavailable');
        setRefStatus(ui('copied'), false);
      } catch (_) {
        setRefStatus(ui('clipboardFail'), true);
      }
      return;
    }
  });

  document.addEventListener('change', e => {
    const input = e.target;
    if (input && input.id === 'c-refs') {
      addRefFiles(input.files);
      input.value = '';
    }
  });
  document.addEventListener('input', e => {
    const note = e.target.closest('[data-ref-note]');
    if (note) {
      const item = refById(note.getAttribute('data-ref-note'));
      if (item) item.note = note.value;
    }
  });

    startLoader();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
