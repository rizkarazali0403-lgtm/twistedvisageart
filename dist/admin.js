/* ============================================================
   TWISTED VISAGE — private studio admin runtime
   No credentials or secrets live in this file. Every write goes
   through the session-protected API in server.js.
   ============================================================ */
(() => {
  'use strict';

  const state = {
    authenticated: false,
    email: '',
    adminConfigured: true,
    content: null,
    tab: 'overview',
    editingId: null,
    dirty: false,
    theme: 'day'
  };

  const TABS = [
    { id: 'overview', label: 'Dashboard Overview' },
    { id: 'portfolio', label: 'Portfolio Management' },
    { id: 'references', label: 'Client References' },
    { id: 'categories', label: 'Service & Category Management' },
    { id: 'pricing', label: 'Price Management' },
    { id: 'queue', label: 'Commission Queue' },
    { id: 'content', label: 'Website Content' },
    { id: 'characters', label: 'Character Management' },
    { id: 'contacts', label: 'Contact Settings' },
    { id: 'languages', label: 'Language Management' },
    { id: 'account', label: 'Account/Security Settings' }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const app = () => $('#admin-app');

  function esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function clone(value) { return JSON.parse(JSON.stringify(value)); }
  function asset(src) { const value = String(src || '').replace(/^\.\//, ''); return value.startsWith('/') ? value : `/${value}`; }
  function lines(values) { return Array.isArray(values) ? values.map(v => typeof v === 'object' ? (v.en || v.id || '') : v).join('\n') : ''; }
  function splitLines(value, limit = 60) {
    return String(value || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).slice(0, limit);
  }
  function splitTriple(value, limit = 60) {
    return splitLines(value, limit).map(line => {
      const parts = line.split('|').map(s => s.trim());
      const id = (parts[0] || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return id && parts[1] ? { id, en: parts[1], idText: parts[2] || parts[1] } : null;
    }).filter(Boolean);
  }
  function splitPairLocalized(value, limit = 60) {
    return splitLines(value, limit).map(line => {
      const parts = line.split('|').map(s => s.trim());
      return parts[0] ? { en: parts[0], id: parts[1] || parts[0] } : null;
    }).filter(Boolean);
  }
  function localized(value, lang = 'en') {
    if (value && typeof value === 'object') return value[lang] || value.en || '';
    return value === undefined || value === null ? '' : String(value);
  }
  function label(value) {
    if (value && typeof value === 'object') return value.en === value.id ? value.en : `${value.en} / ${value.id}`;
    return String(value || '');
  }
  function pair(value, fallback = '') {
    if (value && typeof value === 'object') return { en: value.en || fallback, id: value.id || value.en || fallback };
    return { en: value || fallback, id: value || fallback };
  }
  function titleCase(key) { return key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()); }

  async function api(url, options = {}) {
    const isForm = typeof FormData !== 'undefined' && options.body instanceof FormData;
    const response = await fetch(url, {
      credentials: 'same-origin',
      ...options,
      headers: options.body && !isForm ? { 'Content-Type': 'application/json', ...(options.headers || {}) } : (options.headers || {})
    });
    const text = await response.text();
    let data = {};
    try { data = text ? JSON.parse(text) : {}; } catch (_) { /* non-JSON response */ }
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }

  function flash(message, type = 'success') {
    const target = $('#admin-flash');
    if (!target) return;
    target.innerHTML = message ? `<p class="admin-notice admin-notice--${esc(type)}">${esc(message)}</p>` : '';
  }

  function updateStatus() {
    const status = $('#admin-status');
    if (!status) return;
    status.textContent = state.dirty ? 'Unsaved changes' : 'All changes saved';
    status.classList.toggle('admin-status--dirty', state.dirty);
  }

  function markDirty() {
    if (!state.dirty) { state.dirty = true; updateStatus(); }
  }

  function defaultContent() { return clone(window.TV_DEFAULT_CONTENT || {}); }

  // ---------------------------------------------------------------- login
  function renderLogin() {
    app().innerHTML = `
      <div class="admin-login">
        <aside class="admin-login__aside">
          <div>
            <img class="admin-login__mark" src="/assets/twisted-visage/logo.webp" alt="">
            <p class="admin-login__worlds">Private studio access</p>
            <h1>One brand.<br>Two worlds.</h1>
            <p>This area is reserved for the Twisted Visage owner. Public visitors never see these controls.</p>
          </div>
          <p class="admin-login__worlds">Lixue — Day · Lilith — Night</p>
        </aside>
        <section class="admin-login__panel">
          <div class="admin-login__card">
            <p class="eyebrow">Administrator login</p>
            <h2>Studio access</h2>
            <p>Sign in with the owner account configured on this device.</p>
            <div id="admin-flash"></div>
            ${state.adminConfigured ? '' : '<p class="admin-notice admin-notice--error">No administrator exists yet. Run <code>node setup-admin.js</code> on the server, then reload.</p>'}
            <form id="login-form" class="admin-form">
              <div class="admin-field"><label for="login-email">Email</label><input id="login-email" name="email" type="email" autocomplete="username" required></div>
              <div class="admin-field"><label for="login-password">Password</label><input id="login-password" name="password" type="password" autocomplete="current-password" required></div>
              <div class="admin-btn-row"><button class="admin-btn admin-btn--primary" type="submit">Sign in</button><a class="admin-btn" href="/index.html">Back to public site</a></div>
            </form>
            <p class="admin-hint">Passwords are stored as scrypt hashes outside the public files.</p>
          </div>
        </section>
      </div>`;

    $('#login-form').addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const button = $('button[type="submit"]', form);
      button.disabled = true;
      flash('Signing in…');
      try {
        const result = await api('/api/login', {
          method: 'POST',
          body: JSON.stringify({ email: form.email.value, password: form.password.value })
        });
        state.authenticated = true;
        state.email = result.email;
        if (location.pathname === '/admin/login') window.history.replaceState({}, '', '/admin');
        await loadContent();
        renderShell();
      } catch (error) {
        flash(error.message, 'error');
        button.disabled = false;
      }
    });
  }

  async function loadContent() {
    try {
      const data = await api('/api/admin/content');
      state.content = data.content || defaultContent();
    } catch (error) {
      state.content = defaultContent();
      flash(`Could not load saved content: ${error.message}`, 'error');
    }
  }

  // ---------------------------------------------------------------- shell
  function renderShell() {
    app().innerHTML = `
      <div class="admin-shell">
        <div class="admin-overlay" id="admin-overlay" aria-hidden="true"></div>
        <aside class="admin-sidebar" id="admin-sidebar">
          <div style="display:flex;align-items:center;gap:10px;">
            <a class="admin-sidebar__brand" href="/admin" style="flex:1;min-width:0;">
              <img src="/assets/twisted-visage/logo.webp" alt="">
              <span><strong>TWISTED VISAGE</strong><span>Private studio</span></span>
            </a>
            <button class="admin-btn admin-btn--small admin-sidebar__close" type="button" id="admin-close-nav" aria-label="Close menu">Close</button>
          </div>
          <nav class="admin-nav" aria-label="Admin sections">
            ${TABS.map(tab => `<button type="button" data-admin-tab="${tab.id}" aria-current="${state.tab === tab.id ? 'page' : 'false'}">${tab.label}</button>`).join('')}
          </nav>
          <div class="admin-sidebar__foot"><strong>${esc(state.email)}</strong>Administrator access - session protected</div>
        </aside>
        <main class="admin-main">
          <div class="admin-mobile-bar">
            <button class="admin-drawer-btn" type="button" id="admin-open-nav" aria-label="Open menu" aria-expanded="false">Menu</button>
            <span class="admin-mobile-bar__title">Studio Admin</span>
          </div>
          <header class="admin-topbar">
            <div class="admin-topbar__title">Studio Admin</div>
            <span class="admin-status" id="admin-status">All changes saved</span>
            <button class="admin-btn admin-btn--small" type="button" data-admin-theme="day">Lixue preview</button>
            <button class="admin-btn admin-btn--small" type="button" data-admin-theme="lilith">Lilith preview</button>
            <button class="admin-btn admin-btn--small admin-btn--primary" type="button" data-admin-action="save">Save changes</button>
            <button class="admin-btn admin-btn--small" type="button" data-admin-action="preview">Preview public site</button>
            <button class="admin-btn admin-btn--small" type="button" data-admin-action="logout">Log out</button>
          </header>
          <div class="admin-content">
            <div id="admin-flash"></div>
            <div id="admin-view"></div>
          </div>
        </main>
      </div>`;

    const sidebar = $('#admin-sidebar');
    const overlay = $('#admin-overlay');
    const openNav = $('#admin-open-nav');
    const closeNav = $('#admin-close-nav');
    const setNav = (open) => {
      if (!sidebar) return;
      sidebar.classList.toggle('is-open', open);
      if (overlay) overlay.classList.toggle('is-open', open);
      if (openNav) openNav.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    if (openNav) openNav.addEventListener('click', () => setNav(true));
    if (closeNav) closeNav.addEventListener('click', () => setNav(false));
    if (overlay) overlay.addEventListener('click', () => setNav(false));

    $$('[data-admin-tab]').forEach(button => button.addEventListener('click', () => {
      collectCurrentTab();
      state.tab = button.dataset.adminTab;
      state.editingId = null;
      $$('[data-admin-tab]').forEach(item => item.setAttribute('aria-current', String(item === button)));
      renderTab();
      flash('');
      setNav(false);
    }));

    $$('[data-admin-theme]').forEach(button => button.addEventListener('click', () => {
      state.theme = button.dataset.adminTheme;
      document.documentElement.dataset.theme = state.theme === 'lilith' ? 'night' : 'day';
      flash(`Admin preview theme set to ${state.theme === 'lilith' ? 'Lilith — Night' : 'Lixue — Day'}.`);
    }));

    $('[data-admin-action="save"]').addEventListener('click', () => saveChanges());
    $('[data-admin-action="preview"]').addEventListener('click', () => previewPublic());
    $('[data-admin-action="logout"]').addEventListener('click', async () => {
      try { await api('/api/logout', { method: 'POST' }); } catch (_) { /* clear locally anyway */ }
      state.authenticated = false;
      state.dirty = false;
      state.content = null;
      document.documentElement.dataset.theme = 'day';
      renderLogin();
    });

    renderTab();
  }

  function renderTab() {
    const view = $('#admin-view');
    if (!view) return;
    if (state.tab === 'portfolio') renderPortfolio(view);
    else if (state.tab === 'references') renderReferences(view);
    else if (state.tab === 'categories') renderCategories(view);
    else if (state.tab === 'pricing') renderPricing(view);
    else if (state.tab === 'queue') renderQueue(view);
    else if (state.tab === 'content') renderContent(view);
    else if (state.tab === 'characters') renderCharacters(view);
    else if (state.tab === 'contacts') renderContacts(view);
    else if (state.tab === 'languages') renderLanguages(view);
    else if (state.tab === 'account') renderAccount(view);
    else renderOverview(view);
    updateStatus();
  }

  // -------------------------------------------------------------- overview
  function renderOverview(view) {
    const c = state.content || {};
    const rows = (c.prices && ['lixue', 'lilith'].reduce((n, w) => n + ((c.prices[w] || []).reduce((m, g) => m + (g.rows || []).length, 0)), 0)) || 0;
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Dashboard overview</p>
        <h1>The studio, at a glance.</h1>
        <p>Public text, portfolio, pricing and contact details are stored in English and Bahasa Indonesia. Changes here update the public site through the protected content API.</p>
      </div>
      <div class="admin-grid admin-grid--three">
        <section class="admin-panel"><span class="admin-chip">Portfolio</span><strong class="admin-count">${(c.works || []).length}</strong><h3>Artwork entries</h3><p>Add, edit, recategorise or remove work in both languages.</p><div class="admin-btn-row"><button class="admin-btn admin-btn--small" type="button" data-admin-tab="portfolio">Manage work</button></div></section>
        <section class="admin-panel"><span class="admin-chip">Categories</span><strong class="admin-count">${(c.workGroups || []).reduce((n, g) => n + (g.items || []).length, 0)}</strong><h3>Portfolio categories</h3><p>Lixue graphic design and Lilith illustration groups.</p><div class="admin-btn-row"><button class="admin-btn admin-btn--small" type="button" data-admin-tab="content">Manage categories</button></div></section>
        <section class="admin-panel"><span class="admin-chip">Pricing</span><strong class="admin-count">${rows}</strong><h3>Price rows</h3><p>Exact IDR and USD values, shown without conversion.</p><div class="admin-btn-row"><button class="admin-btn admin-btn--small" type="button" data-admin-tab="pricing">Manage prices</button></div></section>
      </div>
      <div class="admin-grid" style="margin-top:20px">
        <section class="admin-panel">
          <h2>Two languages</h2>
          <p>Use Languages for interface text and notifications, Content for brand copy, characters and categories, Portfolio for artwork, and Pricing for service rows. Brand names and official artwork titles stay unchanged.</p>
          <div class="admin-btn-row"><button class="admin-btn admin-btn--small" type="button" data-admin-tab="languages">Edit translations</button></div>
        </section>
        <section class="admin-panel">
          <h2>Session status</h2>
          <p>Signed in as <strong>${esc(state.email)}</strong>. All admin pages and write requests require this session; a hidden public button is not the only protection.</p>
          <div class="admin-btn-row"><button class="admin-btn admin-btn--small" type="button" data-admin-action="preview">Open public site</button></div>
        </section>
      </div>`;
    bindOverview(view);
  }

  function bindOverview(view) {
    $$('[data-admin-tab]', view).forEach(button => button.addEventListener('click', () => {
      collectCurrentTab();
      state.tab = button.dataset.adminTab;
      state.editingId = null;
      $$('[data-admin-tab]').forEach(item => item.setAttribute('aria-current', String(item.dataset.adminTab === state.tab)));
      renderTab();
    }));
    const preview = $('[data-admin-action="preview"]', view);
    if (preview) preview.addEventListener('click', previewPublic);
  }

  // -------------------------------------------------------------- portfolio
  function categoryOptions(persona, selected) {
    const group = (state.content.workGroups || []).find(g => g.persona === persona);
    return (group ? group.items : []).map(item =>
      `<option value="${esc(item.id)}" ${item.id === selected ? 'selected' : ''}>${esc(label(item.label))}</option>`).join('');
  }

  function renderPortfolio(view) {
    const works = state.content.works || [];
    const editing = works.find(w => w.id === state.editingId);
    const persona = editing ? editing.persona : 'lixue';
    const title = pair(editing && editing.title);
    const detail = pair(editing && editing.detail);
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Portfolio management</p>
        <h1>Artwork, filed correctly.</h1>
        <p>Upload original artwork, set its persona and category, edit English and Indonesian text, or remove an outdated entry. Deletes ask for confirmation.</p>
      </div>
      <div class="admin-grid">
        <section class="admin-panel">
          <h2>${editing ? 'Edit artwork' : 'Add new artwork'}</h2>
          <p>${editing ? `Editing: ${esc(title.en)}` : 'Images are stored in assets/uploads. Original supplied files are never renamed.'}</p>
          <form id="work-form" class="admin-form">
            <input type="hidden" name="id" value="${esc(editing ? editing.id : '')}">
            <div class="admin-form-grid">
              <div class="admin-field"><label for="work-title-en">Title — English</label><input id="work-title-en" name="titleEn" required value="${esc(title.en)}"></div>
              <div class="admin-field"><label for="work-title-id">Title — Bahasa Indonesia</label><input id="work-title-id" name="titleId" value="${esc(title.id)}"></div>
              <div class="admin-field"><label for="work-persona">Persona</label><select id="work-persona" name="persona"><option value="lixue" ${persona === 'lixue' ? 'selected' : ''}>Lixue — Day</option><option value="lilith" ${persona === 'lilith' ? 'selected' : ''}>Lilith — Night</option></select></div>
              <div class="admin-field"><label for="work-category">Portfolio category</label><select id="work-category" name="category">${categoryOptions(persona, editing ? editing.category : '')}</select></div>
              <div class="admin-field admin-field--full"><label for="work-detail-en">Description — English</label><textarea id="work-detail-en" name="detailEn">${esc(detail.en)}</textarea></div>
              <div class="admin-field admin-field--full"><label for="work-detail-id">Description — Bahasa Indonesia</label><textarea id="work-detail-id" name="detailId">${esc(detail.id)}</textarea></div>
              <div class="admin-field admin-field--full"><label for="work-file">Artwork file ${editing ? '(leave empty to keep current)' : ''}</label><input id="work-file" name="file" type="file" accept="image/png,image/jpeg,image/webp,image/gif" ${editing ? '' : 'required'}><span class="admin-hint">PNG, JPG/JPEG, WebP or GIF · original file quality preserved</span></div>
              <label class="admin-checkbox admin-field--full"><input type="checkbox" name="review" ${editing && editing.review ? 'checked' : ''}> Flag for manual confirmation</label>
            </div>
            <div class="admin-btn-row"><button class="admin-btn admin-btn--primary" type="submit">${editing ? 'Update artwork' : 'Upload artwork'}</button><button class="admin-btn" type="button" id="work-reset">Clear form</button></div>
          </form>
        </section>
        <section class="admin-panel">
          <h2>Current entries</h2>
          <p>${works.length} artwork entries · source file and image path shown for audit.</p>
          <div class="admin-scroll"><table class="admin-table">
            <thead><tr><th>Image</th><th>Title</th><th>Persona / category</th><th>Actions</th></tr></thead>
            <tbody>${works.map(work => `
              <tr>
                <td><img src="${esc(asset(work.img))}" alt="" loading="lazy"></td>
                <td><strong>${esc(localized(work.title, 'en'))}</strong><br><span class="admin-hint">${esc(localized(work.title, 'id'))} · ${esc(work.file)}</span></td>
                <td><span class="admin-chip admin-chip--${esc(work.persona)}">${esc(work.persona)}</span><br><span class="admin-hint">${esc(label(work.label))}</span></td>
                <td class="admin-table__actions"><div class="admin-row-actions"><button class="admin-btn admin-btn--small" type="button" data-work-edit="${esc(work.id)}">Edit</button><button class="admin-btn admin-btn--small admin-btn--danger" type="button" data-work-delete="${esc(work.id)}">Delete</button></div></td>
              </tr>`).join('')}</tbody>
          </table></div>
        </section>
      </div>`;
    bindPortfolio(view);
  }

  function bindPortfolio(view) {
    const personaSelect = $('#work-persona', view);
    const categorySelect = $('#work-category', view);
    personaSelect.addEventListener('change', () => { categorySelect.innerHTML = categoryOptions(personaSelect.value, ''); });
    $('#work-reset', view).addEventListener('click', () => { state.editingId = null; renderTab(); });
    $('#work-form', view).addEventListener('submit', async event => { event.preventDefault(); await upsertWork(event.currentTarget); });
    $$('[data-work-edit]', view).forEach(button => button.addEventListener('click', () => {
      state.editingId = button.dataset.workEdit;
      renderTab();
      const form = $('#work-form');
      if (form) form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }));
    $$('[data-work-delete]', view).forEach(button => button.addEventListener('click', async () => {
      const work = (state.content.works || []).find(w => w.id === button.dataset.workDelete);
      if (!work) return;
      if (!window.confirm(`Delete "${localized(work.title, 'en')}" from the portfolio? This cannot be undone.`)) return;
      state.content.works = state.content.works.filter(w => w.id !== work.id);
      state.editingId = null;
      try { await persist(); renderTab(); flash(`Deleted "${localized(work.title, 'en')}". The public portfolio has been updated.`); }
      catch (error) { flash(error.message, 'error'); }
    }));
  }

  async function upsertWork(form) {
    const button = $('button[type="submit"]', form);
    button.disabled = true;
    const id = form.elements.id.value;
    const existing = (state.content.works || []).find(w => w.id === id);
    const persona = form.elements.persona.value;
    const category = form.elements.category.value;
    const group = (state.content.workGroups || []).find(g => g.persona === persona);
    const categoryItem = group && group.items.find(item => item.id === category);
    const file = form.elements.file.files[0];
    try {
      let img = existing ? existing.img : '';
      let filename = existing ? existing.file : '';
      if (file) {
        flash('Uploading artwork…');
        const payload = new FormData();
        payload.append('file', file, file.name);
        const uploaded = await api('/api/admin/upload', { method: 'POST', body: payload });
        img = uploaded.img;
        filename = uploaded.file;
      }
      if (!img) throw new Error('Choose an artwork file.');
      const record = {
        id: existing ? existing.id : `work-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: { en: form.elements.titleEn.value.trim() || 'Untitled work', id: form.elements.titleId.value.trim() || form.elements.titleEn.value.trim() },
        file: filename,
        group: persona,
        category: categoryItem ? categoryItem.id : (group.items[0] || {}).id || 'other',
        label: categoryItem ? categoryItem.label : (group.items[0] || {}).label || { en: 'Uncategorised', id: 'Tanpa kategori' },
        persona,
        img,
        detail: { en: form.elements.detailEn.value.trim(), id: form.elements.detailId.value.trim() || form.elements.detailEn.value.trim() },
        review: form.elements.review.checked
      };
      if (existing) state.content.works = state.content.works.map(w => w.id === existing.id ? record : w);
      else state.content.works.push(record);
      state.editingId = null;
      await persist();
      renderTab();
      flash(existing ? 'Artwork updated on the public site.' : 'Artwork uploaded and published.');
    } catch (error) {
      flash(error.message, 'error');
      button.disabled = false;
    }
  }

  // ---------------------------------------------------------------- content
  function localizedField(labelText, name, value, full = false, textarea = false) {
    const field = textarea
      ? `<textarea data-loc="${name}">${esc(value)}</textarea>`
      : `<input data-loc="${name}" value="${esc(value)}">`;
    return `<div class="admin-field ${full ? 'admin-field--full' : ''}"><label>${esc(labelText)}</label>${field}</div>`;
  }

  function renderContent(view) {
    const c = state.content;
    const tag = pair(c.tagline);
    const intro = pair(c.portfolioIntro);
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Website content</p>
        <h1>Brand copy, characters and categories.</h1>
        <p>Edit both languages, service lists, fees and portfolio categories. Category IDs are configurable, so future service changes do not need a rebuild.</p>
      </div>
      <div class="admin-grid">
        <section class="admin-panel admin-panel--wide">
          <h2>Shared language</h2>
          <div class="admin-form-grid">
            ${localizedField('Brand tagline — English', 'tagline.en', tag.en)}
            ${localizedField('Brand tagline — Bahasa Indonesia', 'tagline.id', tag.id)}
            ${localizedField('Portfolio introduction — English', 'portfolioIntro.en', intro.en, true, true)}
            ${localizedField('Portfolio introduction — Bahasa Indonesia', 'portfolioIntro.id', intro.id, true, true)}
          </div>
        </section>
        ${['lixue', 'lilith'].map(world => {
          const copy = (c.copy || {})[world] || {};
          const keys = ['eyebrow', 'title', 'emphasis', 'lead', 'badge', 'note', 'cta'];
          const names = { eyebrow: 'Eyebrow', title: 'Heading', emphasis: 'Emphasised heading', lead: 'Lead paragraph', badge: 'Badge', note: 'Cross-world note', cta: 'Portfolio button' };
          return `<section class="admin-panel">
            <h2>${world === 'lixue' ? 'Lixue — Day' : 'Lilith — Night'}</h2>
            <p>Homepage copy in both languages. Keep the original visual identity.</p>
            <div class="admin-form-grid">
              ${keys.map(key => {
                const value = pair(copy[key]);
                return localizedField(`${names[key]} — EN`, `copy.${world}.${key}.en`, value.en, key === 'lead' || key === 'note', key === 'lead' || key === 'note') +
                  localizedField(`${names[key]} — ID`, `copy.${world}.${key}.id`, value.id, key === 'lead' || key === 'note', key === 'lead' || key === 'note');
              }).join('')}
            </div>
            <div class="admin-divider"></div>
            <div class="admin-field"><label>Services — EN, one per line</label><textarea data-list="services.${world}.en">${esc(lines((c.services || {})[world]))}</textarea></div>
            <div class="admin-field"><label>Services — ID, one per line</label><textarea data-list="services.${world}.id">${esc(((c.services || {})[world] || []).map(s => localized(s, 'id')).join('\n'))}</textarea></div>
            <div class="admin-field"><label>Other services (custom quote) — EN</label><textarea data-list="otherServices.${world}.en">${esc(lines((c.otherServices || {})[world]))}</textarea></div>
            <div class="admin-field"><label>Other services (custom quote) — ID</label><textarea data-list="otherServices.${world}.id">${esc(((c.otherServices || {})[world] || []).map(s => localized(s, 'id')).join('\n'))}</textarea></div>
          </section>`;
        }).join('')}
        <section class="admin-panel admin-panel--wide">
          <h2>Additional fees</h2>
          <p>One per line as <code>Title | Description</code>, separately for each language.</p>
          <div class="admin-form-grid">
            <div class="admin-field"><label>Fees — English</label><textarea data-fee-lang="en" style="min-height:150px">${esc((c.fees || []).map(f => `${localized(f.title, 'en')} | ${localized(f.text, 'en')}`).join('\n'))}</textarea></div>
            <div class="admin-field"><label>Fees — Bahasa Indonesia</label><textarea data-fee-lang="id" style="min-height:150px">${esc((c.fees || []).map(f => `${localized(f.title, 'id')} | ${localized(f.text, 'id')}`).join('\n'))}</textarea></div>
          </div>
        </section>
        <section class="admin-panel admin-panel--wide">
          <h2>Portfolio categories</h2>
          <p>Use <code>id | English label | Indonesian label</code>, one per line. Assign artwork only to related categories.</p>
          ${(c.workGroups || []).map((group, index) => {
            const title = pair(group.title);
            return `<div class="admin-group-row">
              <div class="admin-group-row__head">
                <div><span class="admin-chip admin-chip--${esc(group.persona)}">${esc(group.persona)}</span><input data-group="title" data-index="${index}" data-lang="en" value="${esc(title.en)}" aria-label="Group title English"><input data-group="title" data-index="${index}" data-lang="id" value="${esc(title.id)}" aria-label="Group title Indonesian"></div>
              </div>
              <div class="admin-field"><label>Categories</label><textarea data-group="items" data-index="${index}" style="min-height:130px">${esc(group.items.map(item => `${item.id} | ${localized(item.label, 'en')} | ${localized(item.label, 'id')}`).join('\n'))}</textarea></div>
            </div>`;
          }).join('')}
        </section>
        <section class="admin-panel admin-panel--wide">
          <h2>Character profiles</h2>
          <p>Official character names stay unchanged. Labels and descriptions are editable in both languages.</p>
          ${(c.characters || []).map((char, index) => {
            const lab = pair(char.label);
            const desc = pair(char.description);
            return `<div class="admin-group-row">
              <div class="admin-group-row__head"><strong>${esc(char.title)}</strong><span class="admin-chip admin-chip--${esc(char.persona)}">${esc(char.persona)}</span></div>
              <div class="admin-form-grid admin-form-grid--three">
                ${localizedField('Label — EN', `characters.${index}.label.en`, lab.en)}
                ${localizedField('Label — ID', `characters.${index}.label.id`, lab.id)}
                ${localizedField('Description — EN', `characters.${index}.description.en`, desc.en, false, true)}
                ${localizedField('Description — ID', `characters.${index}.description.id`, desc.id, false, true)}
              </div>
            </div>`;
          }).join('')}
        </section>
      </div>`;
    $('#password-form', view) && null;
  }

  function setByPath(root, path, value) {
    const parts = path.split('.');
    let cursor = root;
    parts.forEach((part, index) => {
      if (index === parts.length - 1) cursor[part] = value;
      else {
        if (!cursor[part] || typeof cursor[part] !== 'object') cursor[part] = {};
        cursor = cursor[part];
      }
    });
  }

  function collectContent() {
    const c = state.content;
    $$('[data-loc]').forEach(input => setByPath(c, input.dataset.loc, input.value.trim()));

    // Handle list fields. Supports:
    // - data-list="services.lixue" with lines "EN | ID" (categories tab)
    // - data-list="services.lixue.en" + ".id" (legacy/content tab split fields)
    const listInputs = $$('[data-list]');
    const grouped = {};
    listInputs.forEach(input => {
      const parts = input.dataset.list.split('.');
      if (parts.length === 3) {
        const key = parts[0] + '.' + parts[1];
        grouped[key] = grouped[key] || {};
        grouped[key][parts[2]] = splitLines(input.value);
      } else if (parts.length === 2) {
        const [groupName, persona] = parts;
        if (!c[groupName]) c[groupName] = {};
        c[groupName][persona] = splitLines(input.value).map(line => {
          const bits = line.split('|').map(s => s.trim());
          return { en: bits[0] || '', id: bits[1] || bits[0] || '' };
        }).filter(item => item.en || item.id);
      }
    });
    Object.keys(grouped).forEach(key => {
      const [groupName, persona] = key.split('.');
      const en = grouped[key].en || [];
      const id = grouped[key].id || [];
      const len = Math.max(en.length, id.length);
      if (!c[groupName]) c[groupName] = {};
      c[groupName][persona] = Array.from({ length: len }).map((_, i) => ({ en: (en[i] || '').trim(), id: ((id[i] || en[i] || '')).trim() })).filter(item => item.en || item.id);
    });

    const feeEn = $('[data-fee-lang="en"]');
    const feeId = $('[data-fee-lang="id"]');
    if (feeEn || feeId) {
      const feeLines = { en: splitLines(feeEn ? feeEn.value : ''), id: splitLines(feeId ? feeId.value : '') };
      c.fees = feeLines.en.map((line, index) => {
        const parts = line.split('|').map(s => s.trim());
        const idParts = (feeLines.id[index] || line).split('|').map(s => s.trim());
        return { title: { en: parts[0] || '', id: idParts[0] || parts[0] || '' }, text: { en: parts[1] || '', id: idParts[1] || parts[1] || '' } };
      }).filter(f => f.title.en || f.title.id || f.text.en || f.text.id);
    }

    const groups = [];
    $$('[data-group="items"]').forEach(textarea => {
      const index = Number(textarea.dataset.index);
      const titleEn = $(`[data-group="title"][data-index="${index}"][data-lang="en"]`);
      const titleId = $(`[data-group="title"][data-index="${index}"][data-lang="id"]`);
      groups[index] = groups[index] || { persona: (c.workGroups[index] || {}).persona || 'lixue', items: [] };
      groups[index].title = { en: titleEn ? titleEn.value.trim() : '', id: titleId ? titleId.value.trim() || (titleEn ? titleEn.value.trim() : '') : '' };
      groups[index].items = splitTriple(textarea.value).map(item => ({ id: item.id, label: { en: item.en, id: item.idText || item.en } })).filter(item => item.id);
    });
    const finalGroups = groups.filter(Boolean);
    if (finalGroups.length) c.workGroups = finalGroups;
  }

  // ---------------------------------------------------------------- pricing
  function renderPricing(view) {
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Price management</p>
        <h1>Control all commission prices.</h1>
        <p>Edit IDR and USD separately, add new service rows/groups, or deactivate a service without deleting it. Exact values are preserved as entered (no automatic currency conversion).</p>
      </div>
      <div class="admin-grid">
        ${['lixue', 'lilith'].map(world => `
          <section class="admin-panel admin-panel--wide">
            <div class="admin-group-row__head">
              <div><span class="admin-chip admin-chip--${world}">${world}</span><h2 style="margin-top:8px">${world === 'lixue' ? 'Lixue ? Design' : 'Lilith ? Art'}</h2></div>
              <button class="admin-btn admin-btn--small" type="button" data-price-add-group="${world}">Add price group</button>
            </div>
            ${(state.content.prices[world] || []).map((group, groupIndex) => {
              const title = pair(group.title);
              const active = group.active !== false;
              return `<div class="admin-group-row">
                <div class="admin-group-row__head">
                  <input data-price-group="${world}:${groupIndex}:en" value="${esc(title.en)}" aria-label="Price group title English">
                  <input data-price-group="${world}:${groupIndex}:id" value="${esc(title.id)}" aria-label="Price group title Indonesian">
                  <label class="admin-check"><input type="checkbox" data-price-group-active="${world}:${groupIndex}" ${active ? 'checked' : ''}> Active</label>
                  <div class="admin-row-actions"><button class="admin-btn admin-btn--small" type="button" data-price-add-row="${world}:${groupIndex}">Add row</button><button class="admin-btn admin-btn--small admin-btn--danger" type="button" data-price-remove-group="${world}:${groupIndex}">Remove group</button></div>
                </div>
                ${(group.rows || []).map((row, rowIndex) => {
                  const type = pair(row.type);
                  const rowActive = row.active !== false;
                  return `<div class="admin-list-row admin-list-row--price">
                    <input data-price-row="${world}:${groupIndex}:${rowIndex}:type-en" value="${esc(type.en)}" aria-label="Service type English" placeholder="Type EN">
                    <input data-price-row="${world}:${groupIndex}:${rowIndex}:type-id" value="${esc(type.id)}" aria-label="Service type Indonesian" placeholder="Type ID">
                    <input data-price-row="${world}:${groupIndex}:${rowIndex}:idr" value="${esc(row.idr)}" aria-label="IDR price" placeholder="IDR">
                    <input data-price-row="${world}:${groupIndex}:${rowIndex}:usd" value="${esc(row.usd)}" aria-label="USD price" placeholder="USD">
                    <label class="admin-check"><input type="checkbox" data-price-row-active="${world}:${groupIndex}:${rowIndex}" ${rowActive ? 'checked' : ''}> Active</label>
                    <button class="admin-btn admin-btn--small admin-btn--danger" type="button" data-price-remove-row="${world}:${groupIndex}:${rowIndex}">Remove</button>
                  </div>`;
                }).join('')}
              </div>`;
            }).join('')}
          </section>`).join('')}
      </div>`;
    bindPricing(view);
  }

  function collectPricing() {
    const result = { lixue: [], lilith: [] };
    ['lixue', 'lilith'].forEach(world => {
      const enTitles = $$(`[data-price-group^="${world}:"]`).filter(el => el.dataset.priceGroup.endsWith(':en'));
      result[world] = enTitles.map(input => {
        const parts = input.dataset.priceGroup.split(':');
        const groupIndex = parts[1];
        const idTitle = $(`[data-price-group="${world}:${groupIndex}:id"]`);
        const groupActive = $(`[data-price-group-active="${world}:${groupIndex}"]`);
        const rows = $$(`[data-price-row^="${world}:${groupIndex}:"]`).filter(el => el.dataset.priceRow.endsWith(':type-en')).map(typeInput => {
          const rowIndex = typeInput.dataset.priceRow.split(':')[2];
          const value = suffix => {
            const el = $(`[data-price-row="${world}:${groupIndex}:${rowIndex}:${suffix}"]`);
            return el ? el.value.trim() : '';
          };
          const en = value('type-en');
          const id = value('type-id') || en;
          const rowActive = $(`[data-price-row-active="${world}:${groupIndex}:${rowIndex}"]`);
          return { type: { en, id }, idr: value('idr'), usd: value('usd'), active: rowActive ? rowActive.checked : true };
        });
        return { title: { en: input.value.trim(), id: idTitle ? idTitle.value.trim() || input.value.trim() : input.value.trim() }, active: groupActive ? groupActive.checked : true, rows };
      });
    });
    state.content.prices = result;
  }

  function bindPricing(view) {
    $$('[data-price-add-group]', view).forEach(button => button.addEventListener('click', () => {
      collectPricing();
      state.content.prices[button.dataset.priceAddGroup].push({ title: { en: 'New service', id: 'Layanan baru' }, active: true, rows: [{ type: { en: '', id: '' }, idr: '', usd: '', active: true }] });
      renderTab(); markDirty();
    }));
    $$('[data-price-add-row]', view).forEach(button => button.addEventListener('click', () => {
      collectPricing();
      const [world, index] = button.dataset.priceAddRow.split(':');
      state.content.prices[world][Number(index)].rows.push({ type: { en: '', id: '' }, idr: '', usd: '', active: true });
      renderTab(); markDirty();
    }));
    $$('[data-price-remove-group]', view).forEach(button => button.addEventListener('click', () => {
      collectPricing();
      const [world, index] = button.dataset.priceRemoveGroup.split(':');
      if (!window.confirm('Remove this entire price group?')) return;
      state.content.prices[world].splice(Number(index), 1);
      renderTab(); markDirty();
    }));
    $$('[data-price-remove-row]', view).forEach(button => button.addEventListener('click', () => {
      collectPricing();
      const [world, group, row] = button.dataset.priceRemoveRow.split(':');
      state.content.prices[world][Number(group)].rows.splice(Number(row), 1);
      renderTab(); markDirty();
    }));
  }

  // ---------------------------------------------------------------- languages
  function renderLanguages(view) {
    const uiContent = state.content.ui || {};
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Interface languages</p>
        <h1>Every public word, in both languages.</h1>
        <p>These strings cover navigation, buttons, headings, notices, empty states, form labels and the loading screen. Approved Terms & Conditions text is edited separately in the site source and remains bilingual.</p>
      </div>
      <div class="admin-grid admin-grid--three">
        ${['en', 'id'].map(lang => `
          <section class="admin-panel">
            <h2>${lang === 'en' ? 'English' : 'Bahasa Indonesia'}</h2>
            <p>${Object.keys(uiContent[lang] || {}).length} editable strings</p>
            ${Object.keys(uiContent[lang] || {}).map(key => `
              <div class="admin-field"><label title="${esc(key)}">${esc(titleCase(key))}</label><textarea data-ui="${lang}:${esc(key)}" style="min-height:70px">${esc(uiContent[lang][key])}</textarea></div>`).join('')}
          </section>`).join('')}
      </div>`;
  }

  function collectLanguages() {
    $$('[data-ui]').forEach(input => {
      const [lang, ...keyParts] = input.dataset.ui.split(':');
      const key = keyParts.join(':');
      if (!state.content.ui[lang]) state.content.ui[lang] = {};
      state.content.ui[lang][key] = input.value.trim();
    });
  }

  // ---------------------------------------------------------------- categories
  function renderCategories(view) {
    const c = state.content;
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Services & categories</p>
        <h1>Control services and portfolio categories.</h1>
        <p>Edit the service names shown on public pages and the portfolio category IDs/labels. Changes are saved through the protected admin API.</p>
      </div>
      <div class="admin-grid">
        <section class="admin-panel">
          <h2>Lixue / Day services</h2>
          <div class="admin-field"><label>One line: EN | ID</label><textarea data-list="services.lixue">${esc((c.services.lixue || []).map(s => `${localized(s, 'en')} | ${localized(s, 'id')}`).join('\n'))}</textarea></div>
        </section>
        <section class="admin-panel">
          <h2>Lilith / Night services</h2>
          <div class="admin-field"><label>One line: EN | ID</label><textarea data-list="services.lilith">${esc((c.services.lilith || []).map(s => `${localized(s, 'en')} | ${localized(s, 'id')}`).join('\n'))}</textarea></div>
        </section>
        <section class="admin-panel">
          <h2>Lixue / Day ? other services</h2>
          <div class="admin-field"><label>One line: EN | ID</label><textarea data-list="otherServices.lixue">${esc((c.otherServices.lixue || []).map(s => `${localized(s, 'en')} | ${localized(s, 'id')}`).join('\n'))}</textarea></div>
        </section>
        <section class="admin-panel">
          <h2>Lilith / Night ? other services</h2>
          <div class="admin-field"><label>One line: EN | ID</label><textarea data-list="otherServices.lilith">${esc((c.otherServices.lilith || []).map(s => `${localized(s, 'en')} | ${localized(s, 'id')}`).join('\n'))}</textarea></div>
        </section>
        <section class="admin-panel admin-panel--wide">
          <h2>Portfolio categories</h2>
          <p>Format: <code>id | EN label | ID label</code>. Existing portfolio items keep their category ID.</p>
          ${(c.workGroups || []).map((group, index) => {
            const title = pair(group.title);
            return `<div class="admin-group-row">
              <div class="admin-group-row__head">
                <span class="admin-chip admin-chip--${group.persona}">${group.persona}</span>
                <input data-group="title" data-index="${index}" data-lang="en" value="${esc(title.en)}" aria-label="Group title English" style="max-width:260px">
                <input data-group="title" data-index="${index}" data-lang="id" value="${esc(title.id)}" aria-label="Group title Indonesian" style="max-width:260px">
              </div>
              <div class="admin-field"><label>Categories</label><textarea data-group="items" data-index="${index}" style="min-height:140px">${esc((group.items || []).map(item => `${item.id} | ${localized(item.label, 'en')} | ${localized(item.label, 'id')}`).join('\n'))}</textarea></div>
            </div>`;
          }).join('')}
        </section>
      </div>`;
  }

  // ---------------------------------------------------------------- queue
  function renderQueue(view) {
    const c = state.content.commission || { status: 'open', turnaround: { en: '', id: '' } };
    const turn = pair(c.turnaround);
    const status = c.status || 'open';
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Commission queue</p>
        <h1>Control availability and turnaround.</h1>
        <p>Set the public commission status and the bilingual turnaround estimate. Do not publish fake slot counts or queue numbers.</p>
      </div>
      <div class="admin-grid">
        <section class="admin-panel">
          <h2>Commission status</h2>
          <p>This status appears on the public Commission page after you save.</p>
          <div class="admin-field"><label>Status</label>
            <select data-commission="status">
              <option value="open" ${status==='open'?'selected':''}>Open</option>
              <option value="limited" ${status==='limited'?'selected':''}>Limited Slots</option>
              <option value="closed" ${status==='closed'?'selected':''}>Closed</option>
            </select>
          </div>
          <p class="admin-hint">Open = accepting requests. Limited Slots = accepting requests but availability is limited. Closed = not accepting requests now.</p>
        </section>
        <section class="admin-panel">
          <h2>Turnaround estimate (bilingual)</h2>
          <div class="admin-form-grid">
            <div class="admin-field"><label>English</label><textarea data-commission-loc="commission.turnaround.en">${esc(turn.en)}</textarea></div>
            <div class="admin-field"><label>Bahasa Indonesia</label><textarea data-commission-loc="commission.turnaround.id">${esc(turn.id)}</textarea></div>
          </div>
          <p class="admin-hint">Keep this as an estimate, not a guaranteed completion date.</p>
        </section>
      </div>`;
  }

  function collectQueue() {
    const statusEl = $('[data-commission="status"]');
    if (!state.content.commission) state.content.commission = { status: 'open', turnaround: { en: '', id: '' } };
    if (statusEl) state.content.commission.status = statusEl.value;
    $$('[data-commission-loc]').forEach(input => setByPath(state.content, input.dataset.commissionLoc, input.value.trim()));
  }

  // ---------------------------------------------------------------- characters
  function renderCharacters(view) {
    const chars = state.content.characters || [];
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Character management</p>
        <h1>Lixue &amp; Lilith profiles.</h1>
        <p>Edit bilingual character labels and descriptions shown on the public Characters page.</p>
      </div>
      <div class="admin-grid">
        ${chars.map((ch, index) => `
          <section class="admin-panel">
            <span class="admin-chip admin-chip--${ch.id}">${esc(ch.name)}</span>
            <h2 style="margin-top:10px">${esc(ch.name)}</h2>
            <div class="admin-form-grid">
              <div class="admin-field"><label>Label (EN)</label><input data-char="${index}:label:en" value="${esc(pair(ch.label).en)}"></div>
              <div class="admin-field"><label>Label (ID)</label><input data-char="${index}:label:id" value="${esc(pair(ch.label).id)}"></div>
              <div class="admin-field admin-field--full"><label>Description (EN)</label><textarea data-char="${index}:desc:en" style="min-height:120px">${esc(pair(ch.description).en)}</textarea></div>
              <div class="admin-field admin-field--full"><label>Description (ID)</label><textarea data-char="${index}:desc:id" style="min-height:120px">${esc(pair(ch.description).id)}</textarea></div>
            </div>
          </section>`).join('')}
      </div>`;
  }

  function collectCharacters() {
    (state.content.characters || []).forEach((ch, index) => {
      const get = (suffix) => { const el = $(`[data-char="${index}:${suffix}"]`); return el ? el.value.trim() : ''; };
      ch.label = { en: get('label:en'), id: get('label:id') || get('label:en') };
      ch.description = { en: get('desc:en'), id: get('desc:id') || get('desc:en') };
    });
  }

  // ---------------------------------------------------------------- contacts
  function renderContacts(view) {
    const contact = state.content.contact || {};
    const copy = state.content.copy || {};
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Contact settings</p>
        <h1>Public contact channels.</h1>
        <p>Manage the public contact links and the bilingual contact instructions. No WhatsApp fields are stored.</p>
      </div>
      <div class="admin-grid">
        <section class="admin-panel">
          <h2>Contact links</h2>
          <div class="admin-form-grid">
            <div class="admin-field admin-field--full"><label>Owner email</label><input data-contact="email" type="email" value="${esc(contact.email)}" placeholder="owner@example.com"></div>
            <div class="admin-field"><label>Instagram URL</label><input data-contact="instagram" value="${esc(contact.instagram)}" placeholder="https://instagram.com/..."></div>
            <div class="admin-field"><label>TikTok URL</label><input data-contact="tiktok" value="${esc(contact.tiktok)}" placeholder="https://tiktok.com/..."></div>
          </div>
        </section>
        <section class="admin-panel">
          <h2>Contact instructions (EN/ID)</h2>
          <div class="admin-form-grid">
            <div class="admin-field"><label>English</label><textarea data-loc="copy.contactNote.en">${esc(pair(copy.contactNote).en)}</textarea></div>
            <div class="admin-field"><label>Bahasa Indonesia</label><textarea data-loc="copy.contactNote.id">${esc(pair(copy.contactNote).id)}</textarea></div>
          </div>
        </section>
      </div>`;
  }

  function collectContacts() {
    $$('[data-contact]').forEach(input => { state.content.contact[input.dataset.contact] = input.value.trim(); });
    $$('[data-loc]').forEach(input => setByPath(state.content, input.dataset.loc, input.value.trim()));
  }

  // ---------------------------------------------------------------- account
  function renderAccount(view) {
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Account / security</p>
        <h1>Owner access.</h1>
        <p>This private dashboard is for the owner only. The public website never exposes admin controls, and passwords are never stored in frontend files.</p>
      </div>
      <div class="admin-grid">
        <section class="admin-panel">
          <h2>Signed-in owner</h2>
          <p>Email: <strong>${esc(state.email)}</strong></p>
          <p class="admin-hint">Admin session uses a signed, HttpOnly cookie. Unauthenticated API requests are rejected.</p>
        </section>
        <section class="admin-panel">
          <h2>Change password</h2>
          <p>Use at least 8 characters. Only a password hash is stored on the server.</p>
          <form id="password-form" class="admin-form">
            <div class="admin-field"><label>Current password</label><input name="currentPassword" type="password" autocomplete="current-password" required></div>
            <div class="admin-field"><label>New password</label><input name="newPassword" type="password" autocomplete="new-password" required minlength="8"></div>
            <div class="admin-btn-row"><button class="admin-btn admin-btn--primary" type="submit">Change password</button></div>
          </form>
          <div class="admin-divider"></div>
          <p class="admin-hint">First-time setup / force replace: <code>node setup-admin.js --force</code></p>
        </section>
      </div>`;
    $('#password-form', view).addEventListener('submit', async event => {
      event.preventDefault();
      const form = event.currentTarget;
      try {
        await api('/api/admin/password', {
          method: 'POST',
          body: JSON.stringify({
            currentPassword: form.elements.currentPassword.value,
            newPassword: form.elements.newPassword.value
          })
        });
        form.reset();
        flash('Owner password updated. Use it at your next login.');
      } catch (error) { flash(error.message, 'error'); }
    });
  }

  function collectAccount() { /* no-op */ }

  // -------------------------------------------------------------- references
  function fmtBytes(bytes) {
    const n = Number(bytes || 0);
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(2) + ' MB';
  }

  async function renderReferences(view) {
    view.innerHTML = `
      <div class="admin-page-head">
        <p class="eyebrow">Client references</p>
        <h1>Commission reference inbox.</h1>
        <p>Private client reference images sent from the public commission form. These files are not public portfolio content.</p>
      </div>
      <section class="admin-panel">
        <div style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:14px;">
          <p class="admin-hint" id="ref-admin-status">Loading references...</p>
          <button class="admin-btn admin-btn--small" type="button" id="ref-admin-refresh">Refresh</button>
        </div>
        <div id="ref-admin-list"></div>
      </section>`;
    $('#ref-admin-refresh', view).addEventListener('click', () => renderReferences(view));
    await loadReferences(view);
  }

  async function loadReferences(view) {
    const list = $('#ref-admin-list', view);
    const status = $('#ref-admin-status', view);
    try {
      const data = await api('/api/admin/references');
      const items = Array.isArray(data.items) ? data.items : [];
      if (status) status.textContent = items.length ? `${items.length} submission(s)` : 'No reference submissions yet.';
      if (!items.length) {
        list.innerHTML = '<p class="admin-hint">When a client sends reference images from the contact form, they will appear here.</p>';
        return;
      }
      list.innerHTML = items.map(item => `
        <article class="admin-panel" style="margin-bottom:16px;">
          <div style="display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;">
            <div>
              <span class="admin-chip">${esc(item.world || 'lixue')}</span>
              <h3 style="margin:10px 0 6px;">${esc(item.name || 'Unnamed client')}</h3>
              <p class="admin-hint" style="margin:0;">${esc(item.email || 'No email')} ? ${esc(item.service || '')} ? ${esc(new Date(item.createdAt || Date.now()).toLocaleString())}</p>
            </div>
            <button class="admin-btn admin-btn--small admin-btn--danger" type="button" data-ref-delete-submission="${esc(item.id)}">Delete submission</button>
          </div>
          <p style="margin:14px 0 0; white-space:pre-wrap;">${esc(item.brief || '')}</p>
          <div class="admin-grid admin-grid--three" style="margin-top:16px;">
            ${(item.files || []).map(file => `
              <div class="admin-panel" style="padding:12px;">
                <a href="${esc(file.url)}" target="_blank" rel="noopener" style="display:block;">
                  <img src="${esc(file.url)}" alt="${esc(file.originalName || 'Reference image')}" loading="lazy" style="width:100%;height:220px;object-fit:cover;border-radius:4px;border:1px solid var(--line);background:var(--surface-2);">
                </a>
                <p style="margin:10px 0 4px;"><strong>${esc(file.originalName || 'reference')}</strong></p>
                <p class="admin-hint" style="margin:0 0 8px;">${esc(file.mime || '')} ? ${fmtBytes(file.size)}</p>
                <p class="admin-hint" style="margin:0 0 10px;white-space:pre-wrap;">${esc(file.note || 'No note')}</p>
                <div class="admin-btn-row">
                  <a class="admin-btn admin-btn--small" href="${esc(file.url)}" target="_blank" rel="noopener">Open</a>
                  <button class="admin-btn admin-btn--small admin-btn--danger" type="button" data-ref-delete-file="${esc(item.id)}::${esc(file.id)}">Delete image</button>
                </div>
              </div>`).join('')}
          </div>
        </article>`).join('');

      $$('[data-ref-delete-submission]', view).forEach(btn => btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this whole reference submission and all its images?')) return;
        try {
          await api(`/api/admin/references/${encodeURIComponent(btn.dataset.refDeleteSubmission)}`, { method: 'DELETE' });
          flash('Reference submission deleted.');
          renderReferences(view);
        } catch (error) { flash(error.message, 'error'); }
      }));
      $$('[data-ref-delete-file]', view).forEach(btn => btn.addEventListener('click', async () => {
        if (!window.confirm('Delete this reference image?')) return;
        const [submissionId, fileId] = String(btn.dataset.refDeleteFile || '').split('::');
        try {
          await api(`/api/admin/references/${encodeURIComponent(submissionId)}/${encodeURIComponent(fileId)}`, { method: 'DELETE' });
          flash('Reference image deleted.');
          renderReferences(view);
        } catch (error) { flash(error.message, 'error'); }
      }));
    } catch (error) {
      if (status) status.textContent = 'Could not load references.';
      list.innerHTML = `<p class="admin-notice admin-notice--error">${esc(error.message)}</p>`;
    }
  }

  // ---------------------------------------------------------------- settings (legacy alias)
  function renderSettings(view) { renderContacts(view); }
  function collectSettings() { collectContacts(); }

  // ------------------------------------------------------------------ saving
  function collectCurrentTab() {
    if (state.tab === 'content') collectContent();
    else if (state.tab === 'categories') collectContent();
    else if (state.tab === 'pricing') collectPricing();
    else if (state.tab === 'queue') collectQueue();
    else if (state.tab === 'characters') collectCharacters();
    else if (state.tab === 'contacts') collectContacts();
    else if (state.tab === 'languages') collectLanguages();
    else if (state.tab === 'account') collectAccount();
    else if (state.tab === 'settings') collectSettings();
  }

  async function persist() {
    const data = await api('/api/admin/content', {
      method: 'PUT',
      body: JSON.stringify({ content: state.content })
    });
    state.content = data.content;
    state.dirty = false;
    updateStatus();
    return data;
  }

  async function saveChanges() {
    if (state.tab === 'portfolio') {
      const form = $('#work-form');
      if (form && form.elements.titleEn.value.trim()) { form.requestSubmit(); return; }
      try { await persist(); flash('Content saved.'); } catch (error) { flash(error.message, 'error'); }
      return;
    }
    collectCurrentTab();
    try {
      await persist();
      renderTab();
      flash('Changes saved. The public site now uses these values in both languages.');
    } catch (error) { flash(error.message, 'error'); }
  }

  async function previewPublic() {
    const popup = window.open('about:blank', 'tv-public-preview');
    try {
      if (state.dirty) await saveChanges();
      if (popup) popup.location.href = `/index.html#/${state.theme}`;
      else window.location.href = `/index.html#/${state.theme}`;
    } catch (error) {
      if (popup) popup.close();
      flash(error.message, 'error');
    }
  }

  document.addEventListener('input', event => {
    if (!state.authenticated || !$('#admin-view')) return;
    if (event.target.closest('#password-form') || event.target.closest('#work-form')) return;
    markDirty();
  });
  document.addEventListener('change', event => {
    if (!state.authenticated || !$('#admin-view')) return;
    if (event.target.closest('#password-form') || event.target.closest('#work-form')) return;
    markDirty();
  });

  async function boot() {
    let session = { authenticated: false, adminConfigured: false };
    try { session = await api('/api/session'); } catch (_) { /* server unavailable */ }
    state.adminConfigured = Boolean(session.adminConfigured);
    if (location.pathname === '/admin/login' && session.authenticated) {
      window.location.replace('/admin');
      return;
    }
    if (!session.authenticated) { renderLogin(); return; }
    state.authenticated = true;
    state.email = session.email || '';
    await loadContent();
    renderShell();
  }

  boot();
})();
