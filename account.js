(function bridgeStorage() {
  if (typeof window.Storage === 'undefined') window.Storage = {};
  if (typeof window.Storage.isFavorite !== 'function') {
    window.Storage.isFavorite = id => Store.isFavorite(id);
  }
})();

const Account = {
  PANELS: [
    { key: 'overview', label: 'نظرة عامة', icon: 'fa-gauge-high' },
    { key: 'profile', label: 'بياناتي', icon: 'fa-user' },
    { key: 'orders', label: 'طلباتي', icon: 'fa-boxes-stacked' },
    { key: 'addresses', label: 'العناوين', icon: 'fa-location-dot' },
    { key: 'wishlist', label: 'المفضلة', icon: 'fa-heart' },
    { key: 'password', label: 'كلمة المرور', icon: 'fa-key' }
  ],

  REGIONS: ['الرياض', 'مكة المكرمة', 'المدينة المنورة', 'المنطقة الشرقية', 'عسير', 'القصيم',
    'تبوك', 'حائل', 'الجوف', 'نجران', 'جازان', 'الباحة', 'الحدود الشمالية'],

  LABELS: { home: 'منزل', work: 'عمل', other: 'عنوان آخر' },

  qs(sel) { return document.querySelector(sel); },
  qsa(sel) { return [...document.querySelectorAll(sel)]; },
  esc(value) { return Utils.escape(value); },

  init() {
    if (!this.guard()) return;

    this.renderNav();
    this.bindNav();
    this.bindProfile();
    this.bindPassword();
    this.bindAddressForm();
    this.bindActions();
    this.bindToggles(this.qs('#account-body') || document);

    const greeting = this.qs('#account-greeting');
    if (greeting) greeting.innerHTML = `أهلاً <span>${this.esc(this.user().name.split(' ')[0])}</span>`;

    const fromHash = (location.hash || '').replace('#', '');
    this.switchPanel(this.PANELS.some(p => p.key === fromHash) ? fromHash : 'overview');
  },

  guard() {
    if (Store.isLoggedIn()) return true;
    const box = this.qs('#account-content');
    if (box) {
      box.innerHTML = `
        <div class="panel-card">
          ${Main.emptyState({
            icon: 'fa-user-lock',
            title: 'يجب تسجيل الدخول',
            text: 'هذه الصفحة مخصّصة لأعضاء دار أَرِيج. سجّل دخولك لتصل إلى طلباتك وعناوينك ومفضلتك وفواتيرك.',
            action: { href: 'login.html?redirect=account.html', label: 'تسجيل الدخول', icon: 'fa-right-to-bracket', class: 'btn-primary' }
          })}
        </div>`;
    }
    const layout = this.qs('#account-layout');
    if (layout) layout.classList.add('hidden');
    Main.requireAuth('account.html');
    return false;
  },

  user() {
    const session = Store.currentUser() || {};
    const saved = Store.findUser(session.email) || {};
    return {
      id: session.id || saved.id,
      name: session.name || saved.name || 'ضيف أريج',
      email: session.email || saved.email || '',
      phone: session.phone || saved.phone || '',
      city: session.city || saved.city || '',
      address: session.address || saved.address || '',
      joined: session.joined || saved.createdAt || new Date().toISOString()
    };
  },

  renderNav() {
    const nav = this.qs('#account-nav');
    if (!nav) return;
    const me = this.user();
    nav.innerHTML = `
      <div class="account-user">
        <span class="avatar lg" aria-hidden="true">${this.esc(Utils.initials(me.name))}</span>
        <div class="grow">
          <b>${this.esc(me.name)}</b>
          <small>${this.esc(me.email)}</small>
        </div>
      </div>
      ${this.PANELS.map(p => `
        <a href="#${p.key}" role="tab" aria-controls="panel-${p.key}" data-panel="${p.key}">
          <i class="fas ${p.icon}"></i> ${p.label}
        </a>`).join('')}
      <hr class="gold-rule mt-2 mb-2">
      <button type="button" data-action="logout">
        <i class="fas fa-right-from-bracket"></i> تسجيل الخروج
      </button>`;
    const logoutBtn = nav.querySelector('[data-action="logout"]');
    if (logoutBtn) logoutBtn.classList.add('nav-danger');
  },

  bindNav() {
    const nav = this.qs('#account-nav');
    if (!nav) return;
    nav.dataset.bound = '1';
    nav.addEventListener('click', e => {
      const link = e.target.closest('[data-panel]');
      if (!link) return;
      e.preventDefault();
      this.switchPanel(link.dataset.panel);
    });
  },

  markActive(key) {
    this.qsa('#account-nav [data-panel]').forEach(el => {
      const on = el.dataset.panel === key;
      el.classList.toggle('active', on);
      el.setAttribute('aria-selected', String(on));
    });
  },

  switchPanel(key) {
    const panel = this.qs(`#panel-${key}`);
    if (!panel) return;

    this.qsa('.tab-panel').forEach(el => el.classList.toggle('active', el === panel));
    this.markActive(key);

    if (key === 'overview') this.renderOverview();
    if (key === 'orders') this.renderOrders();
    if (key === 'addresses') this.renderAddresses();
    if (key === 'wishlist') this.renderWishlist();
    if (key === 'profile') this.fillProfile();

    try { history.replaceState(null, '', `#${key}`); } catch (err) { /* تجاهل */ }
    Main.scrollTop();
  },

  bindToggles(scope) {
    scope.querySelectorAll('.toggle-pass').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.querySelector(btn.dataset.target);
        if (!input) return;
        const shown = input.type === 'text';
        input.type = shown ? 'password' : 'text';
        const icon = btn.querySelector('i');
        if (icon) icon.className = shown ? 'fas fa-eye' : 'fas fa-eye-slash';
        btn.setAttribute('aria-pressed', String(!shown));
        btn.title = shown ? 'إظهار كلمة المرور' : 'إخفاء كلمة المرور';
      });
    });
  },

  stats() {
    const orders = Store.orders();
    const spend = orders.reduce((sum, o) => sum + (o.totals?.total || 0), 0);
    const last = orders[0];
    return {
      count: orders.length,
      spend: Math.round(spend * 100) / 100,
      fav: Store.favCount(),
      lastStatus: last ? Store.orderStatusLabel(last.status) : 'لا طلبات بعد',
      last
    };
  },

  renderStats() {
    const box = this.qs('#mini-stats');
    if (!box) return;
    const s = this.stats();
    box.innerHTML = `
      <div class="mini-stat"><i class="fas fa-boxes-stacked"></i>
        <div class="grow"><b>${s.count}</b><small>إجمالي الطلبات</small></div></div>
      <div class="mini-stat"><i class="fas fa-receipt"></i>
        <div class="grow"><b>${Utils.price(s.spend, true)}</b><small>إجمالي الإنفاق</small></div></div>
      <div class="mini-stat"><i class="fas fa-heart"></i>
        <div class="grow"><b>${s.fav}</b><small>عناصر المفضلة</small></div></div>
      <div class="mini-stat"><i class="fas fa-truck-fast"></i>
        <div class="grow"><b>${this.esc(s.lastStatus)}</b><small>حالة آخر طلب</small></div></div>`;
  },

  orderRow(order, showPayment = false) {
    const items = order.items || [];
    const thumbs = items.slice(0, 3).map(i =>
      `<img src="${Main.asset(i.image)}" alt="عبوة ${this.esc(i.name)} بحجم ${i.sizeMl} مل">`).join('');
    const more = items.length > 3 ? `<span class="more">+${items.length - 3}</span>` : '';
    const progress = Store.orderProgress(order);
    const stage = progress.find(s => s.current) || progress[progress.length - 1];
    const coupon = order.coupon ? ` — بكود ${this.esc(order.coupon.code)}` : '';

    return `
      <article class="order-row card-enter">
        <div class="order-row-head">
          <div>
            <span class="ord-no">${this.esc(order.no)}</span>
            <time>${Utils.date(order.createdAt, true)}</time>
          </div>
          <span class="status-pill"><i class="fas fa-circle-dot"></i> ${this.esc(Store.orderStatusLabel(order.status))}</span>
        </div>

        <div class="flex-between wrap gap-16">
          <div class="order-thumbs">${thumbs}${more}</div>
          <div class="field-hint">
            <div><i class="fas fa-route text-gold"></i> المرحلة الحالية: ${this.esc(stage.label)}</div>
            <div class="mt-1">${items.length} عنصر${coupon} • ${this.esc(order.shipping.methodLabel || 'شحن قياسي')}</div>
            ${showPayment ? `<div class="mt-1"><i class="fas fa-wallet text-gold"></i> ${this.esc(order.payment.label || '—')}${order.payment.last4 ? ` •••• ${this.esc(order.payment.last4)}` : ''}</div>` : ''}
          </div>
        </div>

        <div class="order-row-foot">
          <div class="totals">الإجمالي: <b>${Utils.price(order.totals.total, true)}</b></div>
          <div class="order-row-actions">
            <a href="invoice.html?order=${encodeURIComponent(order.no)}" class="btn btn-outline-ink btn-sm">
              <i class="fas fa-file-invoice"></i> الفاتورة
            </a>
            <a href="track-order.html?order=${encodeURIComponent(order.no)}" class="btn btn-dark btn-sm">
              <i class="fas fa-location-crosshairs"></i> تتبّع
            </a>
            <button type="button" class="btn btn-primary btn-sm" data-reorder="${this.esc(order.no)}">
              <i class="fas fa-rotate-right"></i> إعادة الطلب
            </button>
          </div>
        </div>
      </article>`;
  },

  renderOverview() {
    this.renderStats();

    const latest = this.qs('#latest-orders');
    const orders = Store.orders();
    if (latest) {
      latest.innerHTML = orders.length
        ? orders.slice(0, 3).map(o => this.orderRow(o)).join('')
        : Main.emptyState({
          icon: 'fa-bag-shopping',
          title: 'لم تطلب شيئاً بعد',
          text: 'اختر عطرك من المتجر وأتمم الطلب، وسيظهر هنا بمراحل شحنه الخمس وفاتورته الإلكترونية.',
          action: { href: 'shop.html', label: 'تسوّق الآن', icon: 'fa-store', class: 'btn-primary' }
        });
    }

    const seeAll = this.qs('#see-all-orders');
    if (seeAll) seeAll.classList.toggle('hidden', orders.length === 0);

    const invoiceLink = this.qs('#help-invoice-link');
    if (invoiceLink && orders[0]) {
      invoiceLink.href = `invoice.html?order=${encodeURIComponent(orders[0].no)}`;
    }

    const recentBox = this.qs('#recent-list');
    const recentCard = this.qs('#recent-card');
    if (recentBox && recentCard) {
      const ids = Store.recent(4).map(id => Products.getById(id)).filter(Boolean);
      recentCard.classList.toggle('hidden', ids.length === 0);
      recentBox.innerHTML = ids.map(p => `
        <div class="mini-item">
          <img src="${Main.asset(p.image)}" alt="عبوة ${this.esc(p.name)}">
          <div class="mini-item-info">
            <b>${this.esc(p.name)}</b>
            <small>${this.esc(p.category)} • ${p.sizeMl} مل • ${this.esc(p.concentrationCode)}</small>
          </div>
          <span class="price">${Utils.price(p.price, true)}</span>
          <a href="product-details.html?id=${p.id}" class="btn btn-outline-ink btn-sm">افتح</a>
        </div>`).join('');
    }
  },

  renderOrders() {
    const box = this.qs('#orders-list');
    const badge = this.qs('#orders-count');
    const orders = Store.orders();
    if (badge) badge.textContent = `${orders.length} طلب`;
    if (!box) return;
    box.innerHTML = orders.length
      ? orders.map(o => this.orderRow(o, true)).join('')
      : Main.emptyState({
        icon: 'fa-boxes-stacked',
        title: 'سجل الطلبات فارغ',
        text: 'كل طلب تُتمّه في دار أَرِيج يُسجَّل هنا برقمه وفاتورته ومراحل تتبعه.',
        action: { href: 'checkout.html', label: 'إتمام طلبك', icon: 'fa-arrow-left', class: 'btn-primary' }
      });
  },

  addresses() {
    const me = this.user();
    return Store.read('addresses', []).filter(a => !a.userId || a.userId === me.id);
  },

  saveAddresses(list) { Store.write('addresses', list); },

  renderAddresses() {
    const region = this.qs('#address-region');
    if (region && region.options.length <= 1) {
      region.innerHTML = this.REGIONS.map(r => `<option value="${r}">${r}</option>`).join('');
    }

    const box = this.qs('#address-list');
    const badge = this.qs('#addresses-count');
    const list = this.addresses();
    if (badge) badge.textContent = `${list.length} عنوان`;
    if (!box) return;

    box.innerHTML = list.length
      ? list.map(a => this.addressCard(a)).join('')
      : Main.emptyState({
        icon: 'fa-location-dot',
        title: 'لا توجد عناوين محفوظة',
        text: 'احفظ عنوان التوصيل مرّة واحدة لتستعمله في كل طلب قادم، ويمكنك تحديد عنوان افتراضي واحد.',
        action: null
      });
  },

  addressCard(a) {
    const lines = [a.street, a.district, a.city, a.region].filter(Boolean).join('، ');
    return `
      <article class="order-row" data-address="${this.esc(a.id)}">
        <div class="order-row-head">
          <div class="flex-center gap-8">
            <i class="fas ${a.label === 'work' ? 'fa-briefcase' : a.label === 'other' ? 'fa-store' : 'fa-house'} text-gold"></i>
            <b>${this.esc(this.LABELS[a.label] || 'عنوان')}</b>
            ${a.isDefault ? '<span class="badge badge-success">الافتراضي</span>' : ''}
          </div>
          <time>${Utils.date(a.createdAt)}</time>
        </div>
        <p class="text-muted">${this.esc(lines)}${a.postal ? ` • الرمز البريدي <span dir="ltr">${this.esc(a.postal)}</span>` : ''}</p>
        <div class="order-row-foot">
          <span class="totals">مؤشر على الخريطة: <b>${this.esc(a.region)}</b></span>
          <div class="order-row-actions">
            ${a.isDefault ? '' : `
              <button type="button" class="btn btn-outline-ink btn-sm" data-address-action="default" data-id="${this.esc(a.id)}">
                <i class="fas fa-star"></i> تعيين كافتراضي
              </button>`}
            <button type="button" class="btn btn-outline-ink btn-sm" data-address-action="delete" data-id="${this.esc(a.id)}">
              <i class="fas fa-trash-can"></i> حذف
            </button>
          </div>
        </div>
      </article>`;
  },

  bindAddressForm() {
    const form = this.qs('#address-form');
    if (!form) return;
    Validate.bind(form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!Validate.run(form)) return;
      const data = Validate.values(form);
      const me = this.user();
      const entry = {
        id: 'a' + Date.now(),
        userId: me.id,
        label: data.label || 'home',
        region: data.region,
        city: data.city,
        district: data.district,
        street: data.street,
        postal: data.postal,
        isDefault: !!data.isDefault || this.addresses().length === 0,
        createdAt: new Date().toISOString()
      };
      const list = this.addresses();
      if (entry.isDefault) list.forEach(a => { a.isDefault = false; });
      list.unshift(entry);
      this.saveAddresses(list);
      Validate.reset(form);
      this.renderAddresses();
      Main.toast(`تم حفظ عنوان «${this.LABELS[entry.label]}» في ${entry.city}`, 'success');
    });
  },

  setDefaultAddress(id) {
    const list = this.addresses();
    list.forEach(a => { a.isDefault = a.id === id; });
    this.saveAddresses(list);
    this.renderAddresses();
    const hit = list.find(a => a.id === id);
    Main.toast(hit ? `أصبح «${this.LABELS[hit.label] || 'العنوان'}» هو الافتراضي` : 'تم التحديث', 'success');
  },

  removeAddress(id, btn) {
    if (btn && btn.dataset.armed !== '1') {
      btn.dataset.armed = '1';
      btn.innerHTML = '<i class="fas fa-circle-exclamation"></i> اضغط للتأكيد';
      setTimeout(() => {
        if (!btn.isConnected) return;
        delete btn.dataset.armed;
        btn.innerHTML = '<i class="fas fa-trash-can"></i> حذف';
      }, 6000);
      Main.toast('اضغط «حذف» مرة أخرى لتأكيد إزالة العنوان', 'warning');
      return;
    }
    const list = this.addresses();
    const rest = list.filter(a => a.id !== id);
    if (rest.length && !rest.some(a => a.isDefault)) rest[0].isDefault = true;
    this.saveAddresses(rest);
    this.renderAddresses();
    Main.toast('تم حذف العنوان من قائمة عناوينك', 'info');
  },

  renderWishlist() {
    const grid = this.qs('#wishlist-grid');
    const badge = this.qs('#wishlist-count');
    const empty = this.qs('#wishlist-empty');
    if (!grid) return;

    const items = Store.wishlist()
      .map(i => Products.getById(i.id))
      .filter(Boolean);

    if (badge) badge.textContent = `${items.length} عطر`;
    if (empty) {
      empty.innerHTML = items.length ? '' : Main.emptyState({
        icon: 'fa-heart',
        title: 'قائمة المفضلة فارغة',
        text: 'اضغط على أيقونة القلب في أي بطاقة عطر لتظهر هنا، ثم أضفها لسلتك عندما يكتمل ذوقك.',
        action: { href: 'shop.html', label: 'تصفّح العطور', icon: 'fa-store', class: 'btn-primary' }
      });
    }
    if (!items.length) { grid.innerHTML = ''; return; }

    grid.innerHTML = items.map(p => `
      <div class="stack-16">
        ${Products.renderCard(p, { showFav: true, showOverlay: false })}
        <div class="flex-between wrap gap-8">
          <button type="button" class="btn btn-primary btn-sm" data-add="${p.id}">
            <i class="fas fa-shopping-bag"></i> أضف للسلة
          </button>
          <button type="button" class="link-danger" data-unfav="${p.id}">
            <i class="far fa-heart"></i> إزالة
          </button>
        </div>
      </div>`).join('');
  },

  unfavorite(id) {
    if (!Store.isFavorite(id)) { Main.toast('هذا العطر غير موجود في مفضلتك', 'info'); return; }
    Store.toggleFavorite(id);
    Main.updateCounts();
    this.renderWishlist();
    this.renderStats();
    const p = Products.getById(id);
    Main.toast(p ? `أُزيل «${p.name}» من المفضلة` : 'أُزيل من المفضلة', 'info');
  },

  fillProfile() {
    const me = this.user();
    const map = {
      '#p-name': me.name,
      '#p-phone': me.phone,
      '#p-city': me.city,
      '#p-address': me.address
    };
    Object.entries(map).forEach(([sel, val]) => {
      const el = this.qs(sel);
      if (el) el.value = val || '';
    });
    const email = this.qs('#p-email');
    if (email) email.value = me.email;
    const joined = this.qs('#p-joined');
    if (joined) joined.textContent = `عضو منذ ${Utils.date(me.joined)} • ${Utils.relTime(me.joined)}`;
  },

  bindProfile() {
    const form = this.qs('#profile-form');
    if (!form) return;
    Validate.bind(form);
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!Validate.run(form)) return;
      const data = Validate.values(form);
      const updated = Store.updateUser({
        name: data.fullName.trim(),
        phone: data.phone.trim(),
        city: data.city.trim(),
        address: data.address.trim()
      });
      if (!updated) { Main.toast('تعذّر الحفظ، انتهت الجلسة', 'error'); return; }
      this.renderNav();
      this.markActive('profile');
      this.renderStats();
      Main.toast('تم حفظ بياناتك، وتُستعمل تلقائياً في طلباتك القادمة', 'success');
    });
  },

  strength(value) {
    const score = Validate.strengthScore(value || '');
    const labels = ['أدخل كلمة مرور لا تقل عن 8 أحرف', 'ضعيفة', 'متوسطة', 'جيدة', 'قوية'];
    const box = this.qs('#new-pass-strength');
    const label = this.qs('#new-pass-label');
    if (box) box.className = `pass-strength${score ? ` s${score}` : ''}`;
    if (label) label.textContent = `قوة كلمة المرور الجديدة: ${labels[score]}`;
  },

  bindPassword() {
    const form = this.qs('#password-form');
    if (!form) return;
    Validate.bind(form);

    const pass = form.querySelector('[name="newPassword"]');
    if (pass) pass.addEventListener('input', () => this.strength(pass.value));
    this.strength('');

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!Validate.run(form)) return;
      const data = Validate.values(form);

      if (data.newPassword === data.currentPassword) {
        this.fieldMessage('#password-error', 'كلمة المرور الجديدة يجب أن تختلف عن الحالية');
        return;
      }
      if (Validate.strengthScore(data.newPassword) < 2) {
        this.fieldMessage('#password-error', 'كلمة المرور الجديدة ضعيفة: استخدم حرفاً كبيراً ورقماً ورمزاً');
        return;
      }

      const res = Store.changePassword(data.currentPassword, data.newPassword);
      if (!res.ok) {
        this.fieldMessage('#password-error', res.message);
        const current = form.querySelector('[name="currentPassword"]');
        if (current) current.focus();
        return;
      }
      Validate.reset(form);
      this.strength('');
      Main.toast(res.message + ' — استخدمها في دخولك القادم', 'success');
    });
  },

  fieldMessage(selector, message) {
    const el = this.qs(selector);
    if (!el) return;
    el.innerHTML = `<i class="fas fa-circle-exclamation"></i> ${this.esc(message)}`;
    el.classList.add('show');
    Main.toast(message, 'error');
  },

  reorder(no) {
    const order = Store.orders().find(o => o.no.toUpperCase() === String(no).toUpperCase());
    if (!order) { Main.toast('تعذّر العثور على الطلب لإعادة طلبه', 'error'); return; }

    let added = 0;
    let skipped = 0;
    (order.items || []).forEach(item => {
      const product = Products.getById(item.id);
      if (!product) { skipped++; return; }
      Store.addToCart(product, { qty: item.qty || 1, sizeMl: item.sizeMl, price: item.price });
      added++;
    });

    if (!added) { Main.toast('لا يمكن إعادة الطلب، لم تعد منتجاته متوفرة', 'warning'); return; }
    Main.bumpCounts();
    Main.toast(
      `أُضيفت ${added} من عناصر الطلب ${order.no} إلى السلة${skipped ? `، وتجاهلنا ${skipped} غير المتوفر` : ''}`,
      'success'
    );
  },

  bindActions() {
    const body = this.qs('#account-body');
    if (!body) return;

    body.addEventListener('click', e => {
      const again = e.target.closest('[data-reorder]');
      if (again) { this.reorder(again.dataset.reorder); return; }

      const unfav = e.target.closest('[data-unfav]');
      if (unfav) { this.unfavorite(Number(unfav.dataset.unfav)); return; }

      const addressBtn = e.target.closest('[data-address-action]');
      if (addressBtn) {
        const { id, addressAction } = addressBtn.dataset;
        if (addressAction === 'default') this.setDefaultAddress(id);
        if (addressAction === 'delete') this.removeAddress(id, addressBtn);
        return;
      }

      const jump = e.target.closest('[data-jump]');
      if (jump) { e.preventDefault(); this.switchPanel(jump.dataset.jump); return; }

      if (e.target.closest('[data-fav]')) {
        setTimeout(() => { this.renderWishlist(); this.renderStats(); }, 0);
      }
    });

    const nav = this.qs('#account-nav');
    if (nav) nav.addEventListener('click', e => {
      if (e.target.closest('[data-action="logout"]')) Main.logout();
    });
  }
};

const TrackOrder = {
  qs(sel) { return document.querySelector(sel); },
  esc(value) { return Utils.escape(value); },

  init() {
    const form = this.qs('#track-form');
    if (!form) return;
    Validate.bind(form);
    this.bindActions();
    this.renderChips();

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!Validate.run(form)) return;
      this.search();
    });

    const fromQuery = Utils.query('order');
    if (fromQuery) {
      const input = this.qs('#track-input');
      if (input) input.value = fromQuery;
      this.search(fromQuery);
    } else {
      const prefill = this.qs('#track-input');
      if (prefill && Store.isLoggedIn()) {
        const last = Store.orders()[0];
        if (last) prefill.placeholder = `مثال: ${last.no}`;
      }
    }
  },

  renderChips() {
    const box = this.qs('#my-orders');
    if (!box) return;
    const orders = Store.orders().slice(0, 5);
    if (!orders.length) {
      box.innerHTML = `<span class="text-muted" style="font-size:0.82rem">
        <i class="fas fa-circle-info text-gold"></i>
        لا طلبات محفوظة في هذا المتصفح بعد — أتمم طلباً من <a href="cart.html">السلة</a> ثم عُد للتتبّع.
      </span>`;
      return;
    }
    box.innerHTML = `
      <p class="text-muted mb-2" style="font-size:0.82rem">طلباتك المحفوظة هنا — اضغط للمتابعة:</p>
      ${orders.map(o => `<button type="button" class="chip" data-track="${this.esc(o.no)}">
        <i class="fas fa-box"></i> ${this.esc(o.no)}
      </button>`).join('')}`;
    box.addEventListener('click', e => {
      const chip = e.target.closest('[data-track]');
      if (!chip) return;
      const input = this.qs('#track-input');
      if (input) input.value = chip.dataset.track;
      this.search(chip.dataset.track);
    });
  },

  search(value) {
    const input = this.qs('#track-input');
    const term = String(value ?? (input ? input.value : '')).trim();
    if (input) input.value = term;
    if (!term) {
      const form = this.qs('#track-form');
      if (form) Validate.run(form);
      Main.toast('اكتب رقم الطلب مثل ORD-2026-1043 أو رقم الشحن', 'warning');
      if (input) input.focus();
      return;
    }
    const order = Store.findOrder(term);
    if (!order) { this.notFound(term); return; }
    this.render(order);
  },

  steps(order) {
    const progress = Store.orderProgress(order);
    const delivered = progress.find(s => s.key === 'delivered') || progress[progress.length - 1];
    const eta = delivered.when ||
      new Date(new Date(order.createdAt).getTime() + delivered.offset * 3600000).toISOString();
    return { progress, eta, delivered: !!delivered.when };
  },

  timeline(order) {
    const { progress } = this.steps(order);
    return progress.map(s => `
      <div class="timeline-item ${s.done ? 'done' : ''} ${s.current ? 'current' : ''}">
        <div class="timeline-dot"><i class="${s.icon}"></i></div>
        <div class="timeline-body">
          <h4>${Utils.escape(s.label)}</h4>
          <p>${Utils.escape(s.note)}</p>
          <time>${s.when ? Utils.date(s.when, true) : 'لم تبدأ بعد'}</time>
        </div>
      </div>`).join('');
  },

  render(order) {
    const out = this.qs('#track-result');
    if (!out) return;

    const { eta, delivered } = this.steps(order);
    const addr = order.shipping.address || {};
    const lines = [addr.street, addr.district, addr.city, addr.region].filter(Boolean).join('، ');
    const t = order.totals || { subtotal: 0, discount: 0, shipping: 0, vat: 0, total: 0 };
    const items = (order.items || []).map(i => `
      <div class="mini-item">
        <img src="${Main.asset(i.image)}" alt="عبوة ${Utils.escape(i.name)}">
        <div class="mini-item-info">
          <b>${Utils.escape(i.name)}</b>
          <small>${i.sizeMl} مل • ${Utils.escape(i.concentration || '')} • الكمية ${i.qty}</small>
        </div>
        <span class="price">${Utils.price(i.price * i.qty, true)}</span>
      </div>`).join('');

    out.innerHTML = `
      <div class="stack-24">
        <div class="panel-card">
        <div class="track-head">
          <div>
            <span class="order-no" dir="ltr">${Utils.escape(order.no)}</span>
            <h3>شحنة دار أَرِيج في الطريق إليك</h3>
            <p>تاريخ الطلب: ${Utils.date(order.createdAt, true)}</p>
            <p>شركة الشحن: ${Utils.escape(order.shipping.carrier || 'السموّات للخدمات اللوجستية')}</p>
            <p>رقم التتبع: <strong dir="ltr">${Utils.escape(order.shipping.tracking || '—')}</strong></p>
          </div>
          <div class="eta">
            <p>${delivered ? 'تم التسليم بتاريخ' : 'التوصيل المتوقع'}</p>
            <h3>${Utils.date(eta)}</h3>
            <span class="status-pill"><i class="fas fa-circle-dot"></i> ${Utils.escape(Store.orderStatusLabel(order.status))}</span>
          </div>
        </div>

        <div class="timeline" role="list" aria-label="مراحل شحن الطلب">${this.timeline(order)}</div>

        <div class="flex wrap gap-12 mt-2 no-print">
          <button type="button" class="btn btn-outline-ink" data-track-action="print">
            <i class="fas fa-print"></i> طباعة حالة الشحنة
          </button>
          <button type="button" class="btn btn-outline-ink" data-track-action="copy">
            <i class="fas fa-copy"></i> نسخ رقم التتبع
          </button>
          <a class="btn btn-primary" href="invoice.html?order=${encodeURIComponent(order.no)}">
            <i class="fas fa-file-invoice"></i> فتح الفاتورة
          </a>
          <a class="btn btn-dark" href="contact.html">
            <i class="fas fa-headset"></i> التواصل مع خدمة العملاء
          </a>
        </div>
        </div>

        <div class="track-info-grid">
          <div>
            <div class="panel-card">
            <div class="panel-head"><h3><i class="fas fa-location-dot"></i> عنوان التوصيل</h3></div>
            <p>${Utils.escape(lines || 'عنوان غير محدّد')}</p>
            <p class="text-muted">الرمز البريدي <span dir="ltr">${Utils.escape(addr.postal || '—')}</span></p>
            <hr class="gold-rule">
            <div class="panel-head mt-2"><h3><i class="fas fa-wallet"></i> طريقة الدفع</h3></div>
            <p>${Utils.escape(order.payment.label || '—')}${order.payment.last4 ? ` •••• ${Utils.escape(order.payment.last4)}` : ''}</p>
            <p class="text-muted">الاسم على الطلب: ${Utils.escape(order.customer.name)} — <span dir="ltr">${Utils.escape(order.customer.phone)}</span></p>
            ${order.shipping.notes ? `<div class="terms-note mt-2"><i class="fas fa-note-sticky"></i><p>${Utils.escape(order.shipping.notes)}</p></div>` : ''}
            </div>
          </div>

          <div>
            <div class="panel-card">
            <div class="panel-head"><h3><i class="fas fa-boxes-stacked"></i> محتويات الشحنة</h3></div>
            ${items || '<p class="text-muted">لا عناصر في هذا الطلب.</p>'}
            <div class="mt-2">
              <div class="totals-row"><span>المجموع الفرعي</span><span>${Utils.price(t.subtotal, true)}</span></div>
              <div class="totals-row"><span>الخصم${order.coupon ? ` (${Utils.escape(order.coupon.code)})` : ''}</span><span>${t.discount ? '- ' + Utils.price(t.discount, true) : '—'}</span></div>
              <div class="totals-row ${t.shipping ? '' : 'free'}"><span>الشحن (${Utils.escape(order.shipping.methodLabel || 'قياسي')})</span><span>${t.shipping ? Utils.price(t.shipping, true) : 'مجاني'}</span></div>
              <div class="totals-row"><span>ضريبة القيمة المضافة 15%</span><span>${Utils.price(t.vat, true)}</span></div>
              <div class="totals-row total"><span>الإجمالي</span><span>${Utils.price(t.total, true)}</span></div>
            </div>
            </div>
          </div>
        </div>
      </div>`;

    out.dataset.tracking = order.shipping.tracking || '';
    out.classList.remove('hidden');
    Main.toast(`نعرض حالة الطلب ${order.no}`, 'success');
    setTimeout(() => out.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
  },

  notFound(term) {
    const out = this.qs('#track-result');
    if (!out) return;
    out.innerHTML = `
      <div class="panel-card">
        ${Main.emptyState({
          icon: 'fa-magnifying-glass',
          title: 'لم يتم العثور على الطلب',
          text: `لا يوجد طلب برقم «${Utils.escape(term)}» محفوظ في هذا المتصفح. تأكد من الصيغة ORD-2026-1043 أو من رقم الشحن المكوّن من 10 أرقام، أو سجّل الدخول لمراجعة طلباتك.`,
          action: { href: 'account.html#orders', label: 'مراجعة طلباتي', icon: 'fa-boxes-stacked', class: 'btn-primary' }
        })}
      </div>`;
    out.classList.remove('hidden');
    Main.toast('لم نعثر على طلب بهذا الرقم', 'error');
  },

  bindActions() {
    const result = this.qs('#track-result');
    if (!result) return;
    result.addEventListener('click', e => {
      const btn = e.target.closest('[data-track-action]');
      if (!btn) return;
      if (btn.dataset.trackAction === 'print') window.print();
      if (btn.dataset.trackAction === 'copy') this.copyTracking(result.dataset.tracking || '');
    });
  },

  copyTracking(text) {
    if (!text) { Main.toast('لا يوجد رقم تتبع لهذا الطلب', 'warning'); return; }
    const done = () => Main.toast(`تم نسخ رقم التتبع ${text}`, 'success');
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => this.fallbackCopy(text, done));
      return;
    }
    this.fallbackCopy(text, done);
  },

  fallbackCopy(text, done) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
    area.remove();
    if (ok) done();
    else Main.toast(`تعذّر النسخ، رقم التتبع هو ${text}`, 'warning');
  }
};

window.Account = Account;
window.TrackOrder = TrackOrder;

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;
  if (page === 'account') Account.init();
  if (page === 'track-order') TrackOrder.init();
});
