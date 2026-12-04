const Utils = {
  arabicMonths: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],

  price(n, withCurrency = false) {
    const v = Math.round(Number(n) * 100) / 100;
    const str = v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
    return withCurrency ? `${str} ر.س` : str;
  },

  date(iso, withTime = false) {
    const d = new Date(iso);
    if (isNaN(d)) return '—';
    const base = `${d.getDate()} ${Utils.arabicMonths[d.getMonth()]} ${d.getFullYear()}`;
    if (!withTime) return base;
    const h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, '0');
    const period = h < 12 ? 'صباحاً' : 'مساءً';
    return `${base} • ${((h + 11) % 12) + 1}:${m} ${period}`;
  },

  relTime(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.round(diff / 60000);
    if (mins < 60) return `قبل ${Math.max(1, mins)} دقيقة`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return `قبل ${hours} ساعة`;
    const days = Math.round(hours / 24);
    return days === 1 ? 'أمس' : `قبل ${days} يوم`;
  },

  hoursSince(iso) {
    return (Date.now() - new Date(iso).getTime()) / 3600000;
  },

  escape(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  },

  initials(name = 'ضيف أريج') {
    const parts = String(name).trim().split(/\s+/);
    return (parts[0]?.charAt(0) || 'أ') + (parts[1]?.charAt(0) || '');
  },

  query(key, fallback = '') {
    return new URLSearchParams(location.search).get(key) || fallback;
  },

  debounce(fn, wait = 280) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
  },

  VAT_RATE: 0.15,
  FREE_SHIPPING_AT: 500,
  SHIPPING_FLAT: 25,
  SHIPPING_EXPRESS: 45,

  totals({ subtotal, discount = 0, shipping = 0, shipFree = false }) {
    const net = Math.max(0, subtotal - discount) + (shipFree ? 0 : shipping);
    const vat = Math.round((net * Utils.VAT_RATE / (1 + Utils.VAT_RATE)) * 100) / 100;
    return {
      subtotal,
      discount,
      shipping: shipFree ? 0 : shipping,
      net,
      vat,
      total: net
    };
  }
};

const Money = Utils.price;

const COUPONS = {
  'ARIG10': { type: 'percent', value: 10, label: 'خصم 10% على السلة' },
  'OUD20': { type: 'percent', value: 20, label: 'خصم 20% لعشّاق العود' },
  'WELCOME50': { type: 'fixed', value: 50, label: 'خصم 50 ر.س للطلب الأول' },
  'FREESHIP': { type: 'shipping', value: 0, label: 'شحن مجاني' }
};

const Store = {
  PREFIX: 'areej_',

  read(key, fallback = null) {
    try {
      const raw = localStorage.getItem(this.PREFIX + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  },
  write(key, value) {
    try { localStorage.setItem(this.PREFIX + key, JSON.stringify(value)); } catch (err) { /* تجاهل الامتلاء */ }
  },
  drop(key) { localStorage.removeItem(this.PREFIX + key); },

  scope(key) {
    const user = this.currentUser();
    return user ? `${key}_${user.id}` : `${key}_guest`;
  },

  users() { return this.read('users', []); },
  findUser(email) {
    const e = String(email || '').trim().toLowerCase();
    return this.users().find(u => u.email.toLowerCase() === e) || null;
  },
  register({ name, email, phone, password }) {
    if (this.findUser(email)) return { ok: false, message: 'البريد الإلكتروني مسجّل مسبقاً لدينا' };
    const user = {
      id: 'u' + Date.now(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: (phone || '').trim(),
      password: btoa(unescape(encodeURIComponent(password))),
      city: '',
      address: '',
      createdAt: new Date().toISOString()
    };
    const list = this.users();
    list.push(user);
    this.write('users', list);
    this.mergeGuest(user.id);
    this.startSession(user);
    return { ok: true, user };
  },
  login({ email, password }) {
    const user = this.findUser(email);
    const hash = btoa(unescape(encodeURIComponent(password)));
    if (!user || user.password !== hash) return { ok: false, message: 'بيانات الدخول غير صحيحة، تحقّق من البريد وكلمة المرور' };
    this.mergeGuest(user.id);
    this.startSession(user);
    return { ok: true, user };
  },
  startSession(user) {
    const session = { id: user.id, name: user.name, email: user.email, phone: user.phone || '', city: user.city || '', joined: user.createdAt };
    this.write('session', session);
    return session;
  },
  currentUser() { return this.read('session', null); },
  isLoggedIn() { return !!this.currentUser(); },
  logout() { this.drop('session'); },
  updateUser(patch) {
    const session = this.currentUser();
    if (!session) return null;
    const updated = { ...session, ...patch };
    this.write('session', updated);
    const list = this.users().map(u => (u.id === session.id ? { ...u, ...patch } : u));
    this.write('users', list);
    return updated;
  },
  changePassword(oldPass, newPass) {
    const session = this.currentUser();
    if (!session) return { ok: false, message: 'لا يوجد حساب نشط' };
    const list = this.users();
    const idx = list.findIndex(u => u.id === session.id);
    if (idx < 0) return { ok: false, message: 'تعذّر العثور على الحساب' };
    if (list[idx].password !== btoa(unescape(encodeURIComponent(oldPass)))) {
      return { ok: false, message: 'كلمة المرور الحالية غير صحيحة' };
    }
    list[idx].password = btoa(unescape(encodeURIComponent(newPass)));
    this.write('users', list);
    return { ok: true, message: 'تم تحديث كلمة المرور بنجاح' };
  },
  mergeGuest(userId) {
    ['cart', 'wishlist', 'orders'].forEach(kind => {
      const guestItems = this.read(`${kind}_guest`, []);
      if (!guestItems.length) return;
      const mine = this.read(`${kind}_${userId}`, []);
      if (kind === 'cart') {
        guestItems.forEach(g => {
          const hit = mine.find(m => m.key === g.key);
          if (hit) hit.qty += g.qty; else mine.push(g);
        });
      } else if (kind === 'wishlist') {
        guestItems.forEach(g => { if (!mine.find(m => m.id === g.id)) mine.push(g); });
      } else {
        guestItems.forEach(g => { if (!mine.find(m => m.no === g.no)) mine.push(g); });
      }
      this.write(`${kind}_${userId}`, mine);
      this.drop(`${kind}_guest`);
    });
  },

  cart() { return this.read(this.scope('cart'), []); },
  saveCart(items) { this.write(this.scope('cart'), items); },
  addToCart(product, { qty = 1, sizeMl = product.sizeMl, price = null } = {}) {
    const items = this.cart();
    const unit = price ?? (product.sizes?.find(s => s.ml === sizeMl)?.price ?? product.price);
    const key = `${product.id}-${sizeMl}`;
    const hit = items.find(i => i.key === key);
    if (hit) hit.qty = Math.min(99, hit.qty + qty);
    else items.push({
      key, id: product.id, name: product.name, image: product.image,
      category: product.category, sizeMl, concentration: product.concentrationCode,
      price: unit, qty: Math.min(99, qty)
    });
    this.saveCart(items);
    return items;
  },
  setQty(key, qty) {
    const items = this.cart();
    const hit = items.find(i => i.key === key);
    if (hit) hit.qty = Math.max(1, Math.min(99, Number(qty) || 1));
    this.saveCart(items);
    return items;
  },
  removeItem(key) {
    const items = this.cart().filter(i => i.key !== key);
    this.saveCart(items);
    return items;
  },
  clearCart() { this.saveCart([]); this.setCoupon(null); },
  cartCount() { return this.cart().reduce((s, i) => s + i.qty, 0); },
  cartSubtotal() { return Math.round(this.cart().reduce((s, i) => s + i.price * i.qty, 0) * 100) / 100; },

  coupon() { return this.read(this.scope('coupon'), null); },
  setCoupon(code) {
    if (!code) { this.drop(this.scope('coupon')); return null; }
    const info = COUPONS[String(code).toUpperCase().trim()];
    if (!info) return false;
    const data = { code: String(code).toUpperCase().trim(), ...info };
    this.write(this.scope('coupon'), data);
    return data;
  },
  discountAmount() {
    const c = this.coupon();
    if (!c) return 0;
    const sub = this.cartSubtotal();
    if (c.type === 'percent') return Math.round(sub * c.value) / 100;
    if (c.type === 'fixed') return Math.min(c.value, sub);
    return 0;
  },
  shippingCost(method = 'standard') {
    const sub = this.cartSubtotal() - this.discountAmount();
    const c = this.coupon();
    if (c && c.type === 'shipping') return 0;
    if (method === 'express') return Utils.SHIPPING_EXPRESS;
    return sub >= Utils.FREE_SHIPPING_AT ? 0 : Utils.SHIPPING_FLAT;
  },

  wishlist() { return this.read(this.scope('wishlist'), []); },
  saveWishlist(list) { this.write(this.scope('wishlist'), list); },
  toggleFavorite(id) {
    const product = Products.getById(id);
    if (!product) return false;
    const list = this.wishlist();
    const idx = list.findIndex(i => i.id === product.id);
    if (idx >= 0) list.splice(idx, 1); else list.push({ id: product.id });
    this.saveWishlist(list);
    return idx < 0;
  },
  isFavorite(id) { return this.wishlist().some(i => i.id === Number(id)); },
  favCount() { return this.wishlist().length; },
  clearWishlist() { this.saveWishlist([]); },

  orders() { return this.read(this.scope('orders'), []); },
  saveOrders(list) { this.write(this.scope('orders'), list); },
  nextOrderNo() {
    const seq = Number(this.read('seq', 1042)) + 1;
    this.write('seq', seq);
    return `ORD-${new Date().getFullYear()}-${String(seq).padStart(4, '0')}`;
  },
  placeOrder(payload) {
    const subtotal = this.cartSubtotal();
    const discount = this.discountAmount();
    const shipping = this.shippingCost(payload.shippingMethod);
    const t = Utils.totals({ subtotal, discount, shipping });
    const order = {
      no: this.nextOrderNo(),
      createdAt: new Date().toISOString(),
      customer: payload.customer,
      shipping: {
        method: payload.shippingMethod,
        methodLabel: payload.shippingLabel,
        carrier: payload.shippingMethod === 'express' ? 'أرامكو إكسبرس' : 'السموّات للخدمات اللوجستية',
        tracking: 'SA' + Math.floor(1000000000 + Math.random() * 8999999999),
        address: payload.address,
        notes: payload.notes || ''
      },
      payment: { method: payload.paymentMethod, label: payload.paymentLabel, last4: payload.cardLast4 || null },
      items: this.cart(),
      coupon: this.coupon(),
      totals: t,
      status: 'processing',
      source: this.currentUser() ? 'member' : 'guest'
    };
    const list = this.orders();
    list.unshift(order);
    this.saveOrders(list);
    this.clearCart();
    return order;
  },
  findOrder(no) {
    const clean = String(no || '').trim().toUpperCase();
    const all = [...this.orders()];
    Object.keys(localStorage)
      .filter(k => k.startsWith(this.PREFIX + 'orders_'))
      .forEach(k => { if (k !== this.scope('orders')) all.push(...(this.read(k.split(this.PREFIX)[1], []))); });
    return all.find(o => o.no.toUpperCase() === clean || (o.shipping?.tracking || '').toUpperCase() === clean) || null;
  },
  orderProgress(order) {
    const steps = [
      { key: 'processing', label: 'قيد المعالجة', icon: 'fa-solid fa-box', offset: 0, note: 'تم استلام الطلب وجارٍ تجهيزه في معمل الدار' },
      { key: 'packed', label: 'تم التجهيز والتغليف', icon: 'fa-solid fa-gift', offset: 6, note: 'تم تغليف الطلب في علبة الدار الفاخرة' },
      { key: 'shipped', label: 'تم الشحن', icon: 'fa-solid fa-truck-fast', offset: 24, note: 'استلمت شركة الشحن الطرد' },
      { key: 'out', label: 'خرج للتوصيل', icon: 'fa-solid fa-location-dot', offset: 54, note: 'السائق في الطريق إليك' },
      { key: 'delivered', label: 'تم التسليم', icon: 'fa-solid fa-circle-check', offset: 78, note: 'تم تسليم الطلب بنجاح' }
    ];
    const elapsed = Utils.hoursSince(order.createdAt);
    return steps.map((s, i) => {
      const done = elapsed >= s.offset;
      const next = steps[i + 1];
      return {
        ...s,
        done,
        current: done && (!next || elapsed < next.offset),
        when: done ? new Date(new Date(order.createdAt).getTime() + s.offset * 3600000).toISOString() : null
      };
    });
  },
  orderStatusLabel(status) {
    return ({ processing: 'قيد المعالجة', packed: 'تم التجهيز', shipped: 'تم الشحن', out: 'خرج للتوصيل', delivered: 'تم التسليم' })[status] || 'قيد المعالجة';
  },

  contacts() { return this.read('contacts', []); },
  saveContact(data) {
    const list = this.contacts();
    list.unshift({ ...data, at: new Date().toISOString(), ticket: 'CT-' + Date.now().toString().slice(-6) });
    this.write('contacts', list);
    return list[0];
  },
  newsletter(email) {
    const list = this.read('newsletter', []);
    if (list.includes(email)) return { ok: false, message: 'هذا البريد مشترك مسبقاً' };
    list.push(email);
    this.write('newsletter', list);
    return { ok: true, message: 'تم اشتراكك في نشرة أَرِيج' };
  },
  recent(limit = 4) {
    return this.read('recent', []).slice(0, limit);
  },
  pushRecent(id) {
    const list = this.read('recent', []).filter(i => i !== Number(id));
    list.unshift(Number(id));
    this.write('recent', list.slice(0, 8));
  }
};

const NAV_LINKS = [
  { key: 'index', label: 'الرئيسية', href: 'index.html', icon: 'fa-house' },
  { key: 'shop', label: 'المتجر', href: 'shop.html', icon: 'fa-store' },
  {
    key: 'categories', label: 'التصنيفات', href: '#', icon: 'fa-layer-group', children: [
      { label: 'عطور رجالية', href: 'shop.html?category=رجالي', icon: 'fa-mars-stroke-right' },
      { label: 'عطور نسائية', href: 'shop.html?category=نسائي', icon: 'fa-venus' },
      { label: 'عطور للجنسين', href: 'shop.html?category=للجنسين', icon: 'fa-circle-half-stroke' },
      { label: 'عطور فاخرة', href: 'shop.html?category=فاخر', icon: 'fa-gem' }
    ]
  },
  { key: 'about', label: 'من نحن', href: 'about.html', icon: 'fa-feather' },
  { key: 'contact', label: 'تواصل معنا', href: 'contact.html', icon: 'fa-headset' },
  { key: 'faq', label: 'الأسئلة الشائعة', href: 'faq.html', icon: 'fa-circle-question' }
];

const Layout = {
  headerHTML(active) {
    const user = Store.currentUser();
    const links = NAV_LINKS.map(item => {
      if (item.children) {
        return `<li class="has-children"><a href="${item.href}" class="has-mega" data-submenu><i class="fas ${item.icon}"></i> ${item.label} <i class="fas fa-chevron-down"></i></a>
          <div class="submenu">${item.children.map(c => `<a href="${c.href}"><i class="fas ${c.icon}"></i> ${c.label}</a>`).join('')}</div></li>`;
      }
      const isActive = active === item.key || (active === 'product-details' && item.key === 'shop');
      return `<li><a href="${item.href}" class="${isActive ? 'active' : ''}"><i class="fas ${item.icon} mobile-only"></i> ${item.label}</a></li>`;
    }).join('');

    const userArea = user ? `
      <div class="nav-user" id="nav-user">
        <button class="nav-user-btn" id="nav-user-toggle" aria-expanded="false">
          <span class="nav-user-avatar">${Utils.escape(Utils.initials(user.name))}</span>
          <span class="nav-user-name">${Utils.escape(user.name.split(' ')[0])}</span>
          <i class="fas fa-chevron-down caret"></i>
        </button>
        <div class="dropdown">
          <div class="dropdown-head"><strong>${Utils.escape(user.name)}</strong><span>${Utils.escape(user.email)}</span></div>
          <a href="account.html"><i class="fas fa-user-gear"></i> حسابي</a>
          <a href="account.html#orders"><i class="fas fa-boxes-stacked"></i> طلباتي</a>
          <a href="wishlist.html"><i class="fas fa-heart"></i> المفضلة</a>
          <a href="track-order.html"><i class="fas fa-truck"></i> تتبّع طلبك</a>
          <button class="dropdown-danger" data-logout><i class="fas fa-right-from-bracket"></i> تسجيل الخروج</button>
        </div>
      </div>` : `
      <div class="nav-auth">
        <a href="login.html" class="btn btn-outline btn-sm"><i class="fas fa-right-to-bracket"></i> دخول</a>
        <a href="register.html" class="btn btn-primary btn-sm">حساب جديد</a>
      </div>`;

    return `
      <div id="topbar">
        <div class="container">
          <div class="topbar-msg"><i class="fas fa-truck-fast"></i> شحن مجاني داخل السعودية للطلبات فوق <strong>500 ر.س</strong></div>
          <div class="topbar-links">
            <a href="tel:920001234"><i class="fas fa-phone-volume"></i> 920001234</a>
            <span class="sep"></span>
            <a href="track-order.html"><i class="fas fa-location-crosshairs"></i> تتبّع طلبك</a>
            <span class="sep"></span>
            <a href="faq.html#shipping"><i class="fas fa-rotate-left"></i> إرجاع خلال 14 يوماً</a>
          </div>
        </div>
      </div>
      <nav id="navbar">
        <div class="container">
          <a href="index.html" class="nav-logo">
            <span class="logo-mark">
              <span class="logo-seal">أ</span>
              <span class="logo-text">
                <span class="logo-main">أَرِيج</span>
                <span class="logo-sub">Areej <b>Parfums</b></span>
              </span>
            </span>
          </a>
          <ul id="main-nav-links">${links}</ul>
          <form class="nav-search" id="nav-search" role="search">
            <input type="search" name="q" placeholder="ابحث عن عطر أو رائحة…" aria-label="بحث">
            <button type="submit" aria-label="بحث"><i class="fas fa-magnifying-glass"></i></button>
          </form>
          <div class="nav-actions">
            <a href="wishlist.html" class="nav-icon-btn" title="المفضلة"><i class="far fa-heart"></i><span class="nav-badge fav-count"></span></a>
            <a href="cart.html" class="nav-icon-btn" title="سلة التسوق"><i class="fas fa-shopping-bag"></i><span class="nav-badge cart-count"></span></a>
            ${userArea}
            <button id="menu-toggle" aria-label="القائمة"><i class="fas fa-bars"></i></button>
          </div>
        </div>
      </nav>
      <div class="navbar-spacer"></div>
      <div id="mobile-drawer">
        <div class="drawer-backdrop" data-close-drawer></div>
        <div class="drawer-panel">
          <div class="drawer-head">
            <span class="logo-mark"><span class="logo-seal">أ</span><span class="logo-text"><span class="logo-main">أَرِيج</span><span class="logo-sub">Areej Parfums</span></span></span>
            <button class="drawer-close" data-close-drawer aria-label="إغلاق"><i class="fas fa-xmark"></i></button>
          </div>
          <div class="nav-search drawer-search">
            <input type="search" id="drawer-search-input" placeholder="ابحث عن عطر…" aria-label="بحث">
            <button type="button" data-drawer-search aria-label="بحث"><i class="fas fa-magnifying-glass"></i></button>
          </div>
          <nav class="drawer-links">
            ${NAV_LINKS.map(item => item.children
              ? item.children.map(c => `<a href="${c.href}" data-page-link><i class="fas ${c.icon}"></i> ${c.label}</a>`).join('')
              : `<a href="${item.href}" class="${active === item.key ? 'active' : ''}" data-page-link><i class="fas ${item.icon}"></i> ${item.label}</a>`).join('')}
            <a href="track-order.html"><i class="fas fa-truck"></i> تتبّع طلبك</a>
            <a href="invoice.html"><i class="fas fa-file-invoice"></i> فاتورة آخر طلب</a>
          </nav>
          <div class="drawer-foot">
            ${user
              ? `<a href="account.html" class="btn btn-outline-ink btn-block"><i class="fas fa-user-gear"></i> حسابي</a>
                 <button class="btn btn-dark btn-block" data-logout><i class="fas fa-right-from-bracket"></i> تسجيل الخروج</button>`
              : `<a href="login.html" class="btn btn-outline-ink btn-block">تسجيل الدخول</a>
                 <a href="register.html" class="btn btn-primary btn-block">إنشاء حساب</a>`}
          </div>
        </div>
      </div>`;
  },

  footerHTML() {
    return `
      <footer id="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div class="footer-col footer-about">
              <a href="index.html" class="logo-mark">
                <span class="logo-seal">أ</span>
                <span class="logo-text">
                  <span class="logo-main">أَرِيج</span>
                  <span class="logo-sub">Areej <b>Parfums</b></span>
                </span>
              </a>
              <p>دار عطور سعودية تصنع التميّز: عطور مركّزة تُقطَّر من أجود الأخشاب والأزهار، وتُعبّأ في زجاجات تُشبه التحف. من قلب الرياض إلى جميع مناطق المملكة.</p>
              <div class="socials">
                <a href="#" aria-label="إنستغرام"><i class="fab fa-instagram"></i></a>
                <a href="#" aria-label="سناب شات"><i class="fab fa-snapchat"></i></a>
                <a href="#" aria-label="تيك توك"><i class="fab fa-tiktok"></i></a>
                <a href="#" aria-label="إكس"><i class="fab fa-x-twitter"></i></a>
                <a href="https://wa.me/966500000000" aria-label="واتساب"><i class="fab fa-whatsapp"></i></a>
              </div>
            </div>

            <div class="footer-col">
              <h4>المتجر</h4>
              <ul class="footer-links">
                <li><a href="shop.html"><i class="fas fa-angle-left"></i> كل العطور</a></li>
                <li><a href="shop.html?category=رجالي"><i class="fas fa-angle-left"></i> عطور رجالية</a></li>
                <li><a href="shop.html?category=نسائي"><i class="fas fa-angle-left"></i> عطور نسائية</a></li>
                <li><a href="shop.html?category=للجنسين"><i class="fas fa-angle-left"></i> عطور للجنسين</a></li>
                <li><a href="shop.html?category=فاخر"><i class="fas fa-angle-left"></i> المجموعة الفاخرة</a></li>
                <li><a href="wishlist.html"><i class="fas fa-angle-left"></i> قائمة المفضلة</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>خدمة العملاء</h4>
              <ul class="footer-links">
                <li><a href="account.html"><i class="fas fa-angle-left"></i> حسابي وطلباتي</a></li>
                <li><a href="track-order.html"><i class="fas fa-angle-left"></i> تتبّع الطلب</a></li>
                <li><a href="faq.html#shipping"><i class="fas fa-angle-left"></i> الشحن والتوصيل</a></li>
                <li><a href="faq.html#returns"><i class="fas fa-angle-left"></i> الاستبدال والإرجاع</a></li>
                <li><a href="faq.html#payment"><i class="fas fa-angle-left"></i> طرق الدفع</a></li>
                <li><a href="contact.html"><i class="fas fa-angle-left"></i> تواصل معنا</a></li>
              </ul>
            </div>

            <div class="footer-col">
              <h4>تواصل معنا</h4>
              <ul class="footer-contact">
                <li><i class="fas fa-location-dot"></i><span>بوليفار الملك عبدالعزيز، حي الملقا، الرياض 13564، المملكة العربية السعودية</span></li>
                <li><i class="fas fa-phone"></i><a href="tel:920001234">920001234</a></li>
                <li><i class="fab fa-whatsapp"></i><a href="https://wa.me/966500000000">966500000000+</a></li>
                <li><i class="fas fa-envelope"></i><a href="mailto:care@areej.sa">care@areej.sa</a></li>
                <li><i class="fas fa-clock"></i><span>السبت - الخميس: 9 صباحاً - 10 مساءً</span></li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>© <span id="year"></span> دار أَرِيج للعطور — جميع الحقوق محفوظة. السجل التجاري 1010567890 | الرقم الضريبي 300012345600003</span>
            <div class="payment-icons">
              <span title="مدى"><i class="fas fa-building-columns"></i></span>
              <span title="فيزا"><i class="fab fa-cc-visa"></i></span>
              <span title="ماستركارد"><i class="fab fa-cc-mastercard"></i></span>
              <span title="Apple Pay"><i class="fab fa-cc-apple-pay"></i></span>
              <span title="تابي"><i class="fas fa-calendar-check"></i></span>
              <span title="الدفع عند الاستلام"><i class="fas fa-money-bill-wave"></i></span>
            </div>
          </div>
        </div>
      </footer>`;
  },

  render() {
    const page = document.body.dataset.page || '';
    const header = document.getElementById('site-header');
    const footer = document.getElementById('site-footer-slot');
    if (header) header.innerHTML = this.headerHTML(page);
    if (footer) footer.innerHTML = this.footerHTML();
    const year = document.getElementById('year');
    if (year) year.textContent = new Date().getFullYear();
  }
};

const Main = {
  asset(path) { return path.startsWith('http') || path.startsWith('/') ? path : `images/${path}`; },
  formatPrice(n, withCurrency = false) { return Utils.price(n, withCurrency); },
  formatDate(iso, withTime = false) { return Utils.date(iso, withTime); },

  init() {
    Layout.render();
    this.bindHeader();
    this.updateCounts();
    this.initScroll();
    this.initReveal();
    this.initCounters();
    this.bindGlobalProductActions();
    this.bindNewsletter();
    if (document.body.dataset.page === 'home' && window.Home) Home.init();
  },

  bindHeader() {
    const search = document.getElementById('nav-search');
    if (search) search.addEventListener('submit', e => {
      e.preventDefault();
      const q = search.querySelector('input').value.trim();
      location.href = q ? `shop.html?search=${encodeURIComponent(q)}` : 'shop.html';
    });
    const drawerSearch = document.querySelector('[data-drawer-search]');
    if (drawerSearch) drawerSearch.addEventListener('click', () => {
      const q = document.getElementById('drawer-search-input').value.trim();
      location.href = q ? `shop.html?search=${encodeURIComponent(q)}` : 'shop.html';
    });

    const toggle = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (toggle && drawer) {
      toggle.addEventListener('click', () => {
        drawer.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
      drawer.querySelectorAll('[data-close-drawer]').forEach(el => el.addEventListener('click', () => {
        drawer.classList.remove('open');
        document.body.style.overflow = '';
      }));
    }

    const userToggle = document.getElementById('nav-user-toggle');
    const navUser = document.getElementById('nav-user');
    if (userToggle && navUser) {
      userToggle.addEventListener('click', e => {
        e.stopPropagation();
        navUser.classList.toggle('open');
        userToggle.setAttribute('aria-expanded', navUser.classList.contains('open'));
      });
      document.addEventListener('click', e => {
        if (!navUser.contains(e.target)) navUser.classList.remove('open');
      });
    }

    document.querySelectorAll('[data-submenu]').forEach(el => el.addEventListener('click', e => {
      e.preventDefault();
      el.parentElement.classList.toggle('open');
    }));
    document.querySelectorAll('[data-logout]').forEach(btn => btn.addEventListener('click', () => this.logout()));
  },

  updateCounts() {
    const cart = Store.cartCount();
    const fav = Store.favCount();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = cart;
      el.style.display = cart ? 'flex' : 'none';
    });
    document.querySelectorAll('.fav-count').forEach(el => {
      el.textContent = fav;
      el.style.display = fav ? 'flex' : 'none';
    });
  },

  bumpCounts() {
    this.updateCounts();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.classList.remove('pulse');
      void el.offsetWidth;
      el.classList.add('pulse');
    });
  },

  toast(message, type = 'success') {
    let box = document.getElementById('toast-container');
    if (!box) { box = document.createElement('div'); box.id = 'toast-container'; document.body.appendChild(box); }
    const icons = {
      success: 'fa-circle-check', error: 'fa-circle-xmark',
      warning: 'fa-triangle-exclamation', info: 'fa-circle-info'
    };
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i><span>${message}</span>`;
    box.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 450);
    }, 3200);
  },

  logout() {
    Store.logout();
    this.toast('تم تسجيل الخروج بنجاح', 'info');
    setTimeout(() => location.href = 'index.html', 900);
  },

  requireAuth(redirectTo = location.href) {
    if (Store.isLoggedIn()) return true;
    this.toast('سجّل الدخول أولاً للمتابعة', 'warning');
    setTimeout(() => { location.href = `login.html?redirect=${encodeURIComponent(redirectTo)}`; }, 900);
    return false;
  },

  scrollTop(smooth = true) { window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' }); },

  initScroll() {
    const navbar = document.getElementById('navbar');
    const top = document.createElement('button');
    top.id = 'back-to-top';
    top.setAttribute('aria-label', 'العودة للأعلى');
    top.innerHTML = '<i class="fas fa-arrow-up"></i>';
    document.body.appendChild(top);
    top.addEventListener('click', () => this.scrollTop());

    const onScroll = () => {
      if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 30);
      top.classList.toggle('visible', window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  },

  initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  },

  initCounters() {
    const nodes = document.querySelectorAll('[data-count]');
    if (!nodes.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const start = performance.now();
        const tick = now => {
          const p = Math.min(1, (now - start) / 1400);
          const eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        io.unobserve(el);
      });
    }, { threshold: 0.5 });
    nodes.forEach(n => io.observe(n));
  },

  bindGlobalProductActions() {
    document.addEventListener('click', e => {
      const fav = e.target.closest('[data-fav]');
      if (fav) { e.preventDefault(); this.onFavClick(fav); return; }
      const add = e.target.closest('[data-add]');
      if (add) { e.preventDefault(); this.onAddClick(add); return; }
      const quick = e.target.closest('[data-quick-add]');
      if (quick) { e.preventDefault(); this.onAddClick(quick, true); }
    });
  },

  onFavClick(btn) {
    const id = Number(btn.dataset.fav);
    const added = Store.toggleFavorite(id);
    btn.classList.toggle('active', added);
    const icon = btn.querySelector('i');
    if (icon) icon.className = added ? 'fas fa-heart' : 'far fa-heart';
    btn.title = added ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة';
    this.bumpCounts();
    this.toast(added ? 'أُضيف العطر إلى قائمة المفضلة' : 'أُزيل العطر من قائمة المفضلة', added ? 'success' : 'info');
    if (window.Wishlist && window.Wishlist.refresh) Wishlist.refresh();
  },

  onAddClick(btn, notify = false) {
    const id = Number(btn.dataset.add || btn.dataset.quickAdd);
    const product = Products.getById(id);
    if (!product) return;
    Store.addToCart(product, { qty: 1 });
    this.bumpCounts();
    this.toast(`أُضيف «${product.name}» إلى سلة التسوق`, 'success');
    const original = btn.innerHTML;
    btn.classList.add('added');
    btn.innerHTML = '<i class="fas fa-check"></i> أُضيف للسلة';
    setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = original; }, 1500);
    if (window.Cart && window.Cart.refresh) Cart.refresh();
    if (notify && location.pathname.endsWith('shop.html')) { /* تبقى الرسالة فقط */ }
  },

  bindNewsletter() {
    document.querySelectorAll('form[data-newsletter]').forEach(form => {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"], input[name="email"]');
        const msg = document.getElementById('newsletter-msg');
        const email = (input?.value || '').trim();
        if (!Validate.email(email)) {
          if (msg) { msg.textContent = 'أدخل بريداً إلكترونياً صحيحاً مثل: name@example.com'; msg.style.color = '#f3c9c4'; }
          input?.classList.add('is-invalid');
          return;
        }
        input?.classList.remove('is-invalid');
        const res = Store.newsletter(email);
        if (msg) { msg.textContent = res.message; msg.style.color = res.ok ? '#9fe3b6' : '#f3d9a8'; }
        this.toast(res.message, res.ok ? 'success' : 'warning');
        if (res.ok) form.reset();
      });
    });
  },

  emptyState({ icon = 'fa-box-open', title, text, action = null }) {
    return `
      <div class="empty-state fade-in">
        <div class="empty-icon"><i class="fas ${icon}"></i></div>
        <h3>${title}</h3>
        <p>${text}</p>
        ${action ? `<a href="${action.href}" class="btn ${action.class || 'btn-primary'}"><i class="fas ${action.icon || 'fa-arrow-left'}"></i> ${action.label}</a>` : ''}
      </div>`;
  }
};

const RULES = {
  required: v => String(v).trim().length > 0 || 'هذا الحقل مطلوب',
  email: v => !v || /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/.test(v) || 'أدخل بريداً إلكترونياً صحيحاً',
  phone: v => !v || /^(05\d{8}|920\d{6}|01[1-5]\d{7})$/.test(v.replace(/[\s-]/g, '')) || 'أدخل رقم جوال سعودي صحيح (يبدأ بـ 05)',
  name: v => !v || /^[\u0600-\u06FFa-zA-Z\s.''-]{3,60}$/.test(v.trim()) || 'أدخل الاسم الكامل (3 أحرف على الأقل)',
  password: v => !v || (v.length >= 8 && /[a-zA-Z]/.test(v) && /\d/.test(v)) || 'كلمة المرور: 8 أحرف على الأقل وتشمل حرفاً ورقماً',
  strong: v => !v || (v.length >= 10 && /[A-Z]/.test(v) && /[a-z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v)) || 'اجعل كلمة المرور أقوى: حرف كبير وصغير ورقم ورمز',
  number: v => !v || /^-?\d{1,9}([.,]\d{1,2})?$/.test(String(v).trim()) || 'أدخل أرقاماً فقط',
  digits: v => !v || /^\d{4,20}$/.test(v.replace(/\s/g, '')) || 'أدخل أرقاماً صحيحة',
  card: v => !v || /^\d{16}$/.test(v.replace(/[\s-]/g, '')) || 'رقم البطاقة يجب أن يتكوّن من 16 رقماً',
  expiry: v => {
    if (!v) return true;
    const m = String(v).match(/^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/);
    if (!m) return 'تنسيق التاريخ: MM/YY';
    const exp = new Date(2000 + Number(m[2]), Number(m[1]), 1);
    return exp > new Date() || 'البطاقة منتهية الصلاحية';
  },
  cvv: v => !v || /^\d{3,4}$/.test(v.trim()) || 'رمز التحقق 3 أرقام',
  city: v => !v || /^[\u0600-\u06FFa-zA-Z\s-]{2,40}$/.test(v.trim()) || 'أدخل اسم المدينة بالعربية أو الإنجليزية',
  postal: v => !v || /^\d{5}(-?\d{4})?$/.test(v.trim()) || 'الرمز البريدي 5 أرقام',
  min8: v => !v || String(v).trim().length >= 8 || 'يجب ألا يقل عن 8 أحرف',
  max200: v => !v || String(v).trim().length <= 200 || 'يجب ألا يزيد عن 200 حرف'
};

const Validate = {
  email: v => RULES.email(v) === true,
  phone: v => RULES.phone(v) === true,
  password: v => RULES.password(v) === true,
  name: v => RULES.name(v) === true,
  required: v => RULES.required(v) === true,
  card: v => RULES.card(v) === true,
  expiry: v => RULES.expiry(v) === true,
  strengthScore(v = '') {
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
    if (/\d/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    return score;
  },

  checkField(input) {
    const value = input.type === 'checkbox' ? (input.checked ? 'on' : '') : input.value;
    const rules = (input.dataset.validate || '').split(/\s+/).filter(Boolean);
    if (input.type === 'checkbox' && !rules.includes('required')) rules.push('required');
    for (const rule of rules) {
      if (rule.startsWith('match:')) {
        const other = document.querySelector(`[name="${rule.split(':')[1]}"]`);
        if (other && other.value !== input.value) return 'تأكيد الحقل غير مطابق';
        continue;
      }
      const fn = RULES[rule];
      if (!fn) continue;
      if (rule === 'required') {
        if (!String(value).trim()) return input.dataset.msgRequired || 'هذا الحقل مطلوب';
        continue;
      }
      const res = fn(value);
      if (res !== true) return input.dataset[`msg${rule.charAt(0).toUpperCase()}${rule.slice(1)}`] || res;
    }
    return true;
  },

  mark(input, message) {
    const group = input.closest('.form-group') || input.parentElement;
    const err = group?.querySelector('.field-error');
    input.classList.toggle('is-invalid', !!message);
    input.classList.toggle('is-valid', !message && String(input.value || '').trim() !== '');
    if (err) {
      err.innerHTML = message ? `<i class="fas fa-circle-exclamation"></i> ${message}` : '';
      err.classList.toggle('show', !!message);
    }
  },

  bind(form) {
    form.querySelectorAll('[data-validate]').forEach(input => {
      const evt = input.tagName === 'SELECT' || input.type === 'checkbox' || input.type === 'radio' ? 'change' : 'blur';
      input.addEventListener(evt, () => {
        const res = Validate.checkField(input);
        Validate.mark(input, res === true ? null : res);
      });
      input.addEventListener('input', () => {
        if (input.classList.contains('is-invalid')) {
          const res = Validate.checkField(input);
          Validate.mark(input, res === true ? null : res);
        }
      });
    });
  },

  run(form) {
    const fields = [...form.querySelectorAll('[data-validate]')].filter(el => !el.closest('.hidden'));
    let firstError = null;
    fields.forEach(input => {
      const res = this.checkField(input);
      this.mark(input, res === true ? null : res);
      if (res !== true && !firstError) firstError = input;
    });
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => firstError.focus({ preventScroll: true }), 320);
      Main.toast('راجع الحقول المحدّدة بالأحمر', 'error');
      return false;
    }
    return true;
  },

  values(form) {
    const data = {};
    form.querySelectorAll('[name]').forEach(el => {
      data[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim();
    });
    return data;
  },

  reset(form) {
    form.reset();
    form.querySelectorAll('[data-validate]').forEach(el => Validate.mark(el, null));
  }
};

window.Utils = Utils;
window.Store = Store;
window.Layout = Layout;
window.Main = Main;
window.Validate = Validate;
window.RULES = RULES;
window.COUPONS = COUPONS;

document.addEventListener('DOMContentLoaded', () => Main.init());

const Home = {
  init() {
    this.renderFeatured();
    this.bindTabs();
    this.renderCategoryCounts();
    this.initCountdown();
    this.renderCollections();
  },

  renderFeatured() {
    const grid = document.getElementById('featured-grid');
    if (!grid) return;
    const items = Products.getFeatured().slice(0, 8);
    grid.innerHTML = items.map(p => Products.renderCard(p)).join('');
    grid.querySelectorAll('.product-card').forEach((card, i) => {
      card.style.animationDelay = `${Math.min(i, 8) * 0.06}s`;
    });
  },

  renderCollections() {
    document.querySelectorAll('[data-collection]').forEach(box => {
      const type = box.dataset.collection;
      const n = Number(box.dataset.limit || 4);
      const list = type === 'new' ? Products.getNewest(n) : Products.getBestSellers(n);
      box.innerHTML = list.map(p => Products.renderCard(p)).join('');
    });
  },

  bindTabs() {
    const tabs = document.querySelectorAll('[data-home-tab]');
    const panels = document.querySelectorAll('[data-home-panel]');
    if (!tabs.length) return;
    tabs.forEach(tab => tab.addEventListener('click', () => {
      const key = tab.dataset.homeTab;
      tabs.forEach(t => t.classList.toggle('active', t === tab));
      panels.forEach(p => p.classList.toggle('active', p.dataset.homePanel === key));
    }));
  },

  renderCategoryCounts() {
    document.querySelectorAll('[data-cat-count]').forEach(el => {
      el.textContent = `${Products.countByCategory(el.dataset.catCount)} عطور`;
    });
  },

  initCountdown() {
    const box = document.getElementById('promo-timer');
    if (!box) return;
    const KEY = 'promo_end';
    let end = Store.read(KEY, null);
    if (!end || new Date(end) < new Date()) {
      end = new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString();
      Store.write(KEY, end);
    }
    const cells = {
      d: box.querySelector('[data-t="days"]'),
      h: box.querySelector('[data-t="hours"]'),
      m: box.querySelector('[data-t="minutes"]'),
      s: box.querySelector('[data-t="seconds"]')
    };
    const tick = () => {
      let diff = Math.max(0, new Date(end) - new Date());
      const d = Math.floor(diff / 86400000);
      const h = Math.floor(diff % 86400000 / 3600000);
      const m = Math.floor(diff % 3600000 / 60000);
      const s = Math.floor(diff % 60000 / 1000);
      if (cells.d) cells.d.textContent = String(d).padStart(2, '0');
      if (cells.h) cells.h.textContent = String(h).padStart(2, '0');
      if (cells.m) cells.m.textContent = String(m).padStart(2, '0');
      if (cells.s) cells.s.textContent = String(s).padStart(2, '0');
    };
    tick();
    clearInterval(this._timer);
    this._timer = setInterval(tick, 1000);
  }
};

window.Home = Home;