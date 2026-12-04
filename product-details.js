if (!window.Storage) window.Storage = function Storage() {};
if (typeof window.Storage.isFavorite !== 'function') {
  window.Storage.isFavorite = id => Store.isFavorite(id);
}

window.ProductDetails = {
  product: null,   
  sizeMl: 0,       
  qty: 1,          
  imageIndex: 0,   

  init() {
    const raw = Utils.query('id');
    const id = Number(raw);
    const product = raw && !Number.isNaN(id) ? Products.getById(id) : null;

    if (!product) { this.showError(); return; }

    this.product = product;
    this.sizeMl = product.sizeMl;
    this.qty = 1;
    this.imageIndex = 0;

    Store.pushRecent(product.id);          
    this.setMeta(product);

    document.getElementById('pd-app').classList.remove('hidden');
    this.renderCrumbs();
    this.renderGallery();
    this.renderPanel();
    this.renderTabs();
    this.renderReviews();
    this.renderRelated();
    this.renderRecent();

    this.bindTabs();
    this.bindGallery();
    this.bindSizes();
    this.bindQty();
    this.bindBuy();
    this.bindReviewForm();
    this.bindFavSync();

    Main.updateCounts();
    Main.initReveal();
  },

  setMeta(product) {
    document.title = `${product.name} ${product.sizeMl} مل | دار أَرِيج للعطور`;
    const desc = `${product.shortDesc} السعر ${Utils.price(product.price, true)} — ثبات ${product.longevity} ساعة وفوحان ${product.sillage} من دار أَرِيج بالرياض.`;
    const set = (selector, attr, value) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };
    set('meta[name="description"]', 'content', desc);
    set('meta[property="og:title"]', 'content', `${product.name} | دار أَرِيج للعطور`);
    set('meta[property="og:description"]', 'content', desc);
  },

  showError() {
    const box = document.getElementById('pd-error');
    const app = document.getElementById('pd-app');
    if (app) app.classList.add('hidden');
    if (!box) return;
    box.classList.remove('hidden');
    box.innerHTML = Main.emptyState({
      icon: 'fa-circle-question',
      title: 'لم نعثر على هذا العطر',
      text: 'الرابط الذي فتحته غير مكتمل أو أن المنتج أُزيل من تشكيلة الدار. تصفّح المتجر لتجد كل التوليفات المتاحة، أو اتصل بخدمة العملاء 920001234.',
      action: { href: 'shop.html', label: 'العودة إلى المتجر', icon: 'fa-store', class: 'btn-primary' }
    });
  },

  renderCrumbs() {
    const p = this.product;
    const nav = document.getElementById('pd-crumbs');
    if (!nav || !p) return;
    const shopHref = `shop.html?category=${encodeURIComponent(p.category)}`;
    nav.innerHTML = `
      <a href="index.html"><i class="fas fa-house"></i> الرئيسية</a>
      <i class="fas fa-angle-left"></i>
      <a href="${shopHref}"><i class="fas fa-store"></i> المتجر</a>
      <i class="fas fa-angle-left"></i>
      <a href="${shopHref}">${Utils.escape(p.category)}</a>
      <i class="fas fa-angle-left"></i>
      <span class="current">${Utils.escape(p.name)}</span>`;
  },

  renderGallery() {
    const p = this.product;
    const images = [p.image];

    const badge = document.getElementById('pd-badge');
    badge.className = `product-badge ${p.badgeClass || ''}${p.badge ? '' : ' hidden'}`;
    badge.textContent = p.badge || '';

    const hero = document.getElementById('pd-hero-img');
    hero.src = Main.asset(images[0]);
    hero.alt = `عطر ${p.name} — الزجاجة الأساسية من دار أَرِيج`;

    document.getElementById('pd-thumbs').innerHTML = '';
  },

  bindGallery() {
    const thumbs = document.getElementById('pd-thumbs');
    thumbs.addEventListener('click', e => {
      const btn = e.target.closest('.gallery-thumb');
      if (!btn) return;
      this.showImage(Number(btn.dataset.image));
    });

    const gallery = document.getElementById('pd-gallery');
    const hero = document.getElementById('pd-hero-img');
    gallery.addEventListener('mousemove', e => {
      const r = gallery.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      hero.style.transformOrigin = `${x}% ${y}%`;
    });
    gallery.addEventListener('mouseleave', () => { hero.style.transformOrigin = 'center'; });
  },

  showImage(index) {
    const p = this.product;
    const images = [p.image];
    const i = ((index % images.length) + images.length) % images.length;
    this.imageIndex = i;
    const hero = document.getElementById('pd-hero-img');
    hero.style.opacity = '0';
    setTimeout(() => {
      hero.src = Main.asset(images[i]);
      hero.alt = `عطر ${p.name} — صورة ${i + 1}`;
      hero.style.opacity = '1';
    }, 140);
    document.querySelectorAll('#pd-thumbs .gallery-thumb').forEach(t => {
      t.classList.toggle('active', Number(t.dataset.image) === i);
    });
  },

  renderPanel() {
    const p = this.product;

    document.getElementById('pd-name').textContent = p.name;

    const cat = document.getElementById('pd-cat');
    cat.href = `shop.html?category=${encodeURIComponent(p.category)}`;
    cat.textContent = p.category;

    document.getElementById('pd-family').textContent = p.family;

    const stock = document.getElementById('pd-stock');
    stock.className = `badge ${p.inStock ? 'badge-success' : 'badge-danger'}`;
    stock.innerHTML = `<span class="status-dot"></span> ${p.inStock ? 'متوفر الآن' : 'نفدت الكمية'}`;

    document.getElementById('pd-rating').innerHTML = `
      ${Products.renderStars(p.rating)}
      <span>${p.rating.toFixed(1)} من 5</span>
      <span>${p.reviews} مراجعة</span>
      <span class="verified"><i class="fas fa-circle-check"></i> شراء موثّق</span>
      <button type="button" class="btn-link" data-jump-tab="tab-reviews"><i class="fas fa-comments"></i> اقرأ المراجعات</button>`;

    document.getElementById('pd-notes').innerHTML = `
      <div class="note-box">
        <i class="fas fa-hourglass-half"></i>
        <small>الثبات</small>
        <b>${p.longevity} ساعة</b>
      </div>
      <div class="note-box">
        <i class="fas fa-wind"></i>
        <small>الفوحان</small>
        <b>${Utils.escape(p.sillage)}</b>
      </div>
      <div class="note-box">
        <i class="fas fa-flask"></i>
        <small>التركيز</small>
        <b>${Utils.escape(p.concentration)}</b>
      </div>`;

    const specs = [
      ['fa-ruler-vertical', 'الحجم', `${this.sizeMl} مل`, 'spec-size'],
      ['fa-flask', 'التركيز', p.concentration],
      ['fa-leaf', 'العائلة', p.family],
      ['fa-martini-glass', 'المناسبة', p.occasions[0]],
      ['fa-barcode', 'رقم المنتج', `AR-${p.id}`],
      ['fa-box-open', 'التوفر', p.inStock ? 'متوفر في المخزون' : 'نفدت الكمية']
    ];
    document.getElementById('pd-specs').innerHTML = specs.map(([icon, k, v, id]) => `
      <div>
        <i class="fas ${icon}"></i>
        <span class="spec-k">${k}</span>
        <span class="spec-v ${id || ''}">${Utils.escape(v)}</span>
      </div>`).join('');

    const sizes = p.sizes && p.sizes.length ? p.sizes : [{ ml: p.sizeMl, price: p.price }];
    document.getElementById('pd-sizes').innerHTML = sizes.map(s => `
      <button type="button" class="size-option ${s.ml === this.sizeMl ? 'active' : ''}" data-size="${s.ml}"
              aria-pressed="${s.ml === this.sizeMl}">
        <b>${s.ml} مل</b>
        <small>${Utils.price(s.price, true)}</small>
      </button>`).join('');

    const fav = document.getElementById('pd-fav');
    fav.dataset.fav = p.id;
    this.syncFavButton();

    this.updatePrice();
  },

  bindSizes() {
    document.getElementById('pd-sizes').addEventListener('click', e => {
      const btn = e.target.closest('.size-option');
      if (!btn) return;
      this.sizeMl = Number(btn.dataset.size);
      document.querySelectorAll('#pd-sizes .size-option').forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const sizeSpec = document.querySelector('#pd-specs .spec-size');
      if (sizeSpec) sizeSpec.textContent = `${this.sizeMl} مل`;
      this.updatePrice();
    });
  },

  updatePrice() {
    const p = this.product;
    const size = (p.sizes || []).find(s => s.ml === this.sizeMl) || { ml: p.sizeMl, price: p.price };
    const unit = size.price;

    document.getElementById('pd-price').textContent = Utils.price(unit, true);

    const oldBox = document.getElementById('pd-old-price');
    const saveBox = document.getElementById('pd-save');
    const canSave = !!p.oldPrice && unit < p.oldPrice;

    oldBox.classList.toggle('hidden', !canSave);
    saveBox.classList.toggle('hidden', !canSave);
    if (canSave) {
      oldBox.textContent = Utils.price(p.oldPrice, true);
      saveBox.textContent = `وفّر ${Math.round((1 - unit / p.oldPrice) * 100)}% (${Utils.price(p.oldPrice - unit, true)})`;
    } else {
      oldBox.textContent = '';
      saveBox.textContent = '';
    }

    const line = document.getElementById('pd-line-total');
    line.textContent = this.qty > 1 ? ` • إجمالي ${this.qty} قطعة: ${Utils.price(unit * this.qty, true)}` : '';
  },

  bindQty() {
    const input = document.getElementById('pd-qty');
    const apply = value => {
      const n = Math.round(Number(value));
      this.qty = Number.isNaN(n) ? 1 : Math.min(99, Math.max(1, n));
      input.value = this.qty;
      this.updatePrice();
    };
    document.getElementById('pd-minus').addEventListener('click', () => apply(this.qty - 1));
    document.getElementById('pd-plus').addEventListener('click', () => apply(this.qty + 1));
    input.addEventListener('input', () => {
      input.value = input.value.replace(/\D/g, '').slice(0, 2);
    });
    input.addEventListener('blur', () => apply(input.value || 1));
    input.addEventListener('change', () => apply(input.value || 1));
  },

  addToCart() {
    const p = this.product;
    if (!p) return;
    const size = (p.sizes || []).find(s => s.ml === this.sizeMl) || { ml: p.sizeMl, price: p.price };
    Store.addToCart(p, { qty: this.qty, sizeMl: this.sizeMl, price: size.price });

    Main.bumpCounts();
    Main.toast(`أُضيف «${p.name}» بحجم ${this.sizeMl} مل (${this.qty} قطعة) إلى السلة`, 'success');

    if (window.Cart && typeof Cart.refresh === 'function') Cart.refresh();

    const btn = document.getElementById('pd-add');
    const original = btn.innerHTML;
    btn.classList.add('added');
    btn.innerHTML = '<i class="fas fa-check"></i> أُضيف إلى السلة';
    setTimeout(() => { btn.classList.remove('added'); btn.innerHTML = original; }, 1500);
  },

  bindBuy() {
    document.getElementById('pd-add').addEventListener('click', () => this.addToCart());
  },

  syncFavButton() {
    const fav = document.getElementById('pd-fav');
    if (!fav || !this.product) return;
    const on = Store.isFavorite(this.product.id);
    fav.classList.toggle('active', on);
    fav.title = on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة';
    fav.setAttribute('aria-label', fav.title);
    const icon = fav.querySelector('i');
    if (icon) icon.className = on ? 'fas fa-heart' : 'far fa-heart';
  },

  bindFavSync() {
    document.addEventListener('click', e => {
      if (e.target.closest('[data-fav]')) this.syncFavButton();
    });
  },

  renderTabs() {
    const p = this.product;
    const notes = p.notes || { top: [], heart: [], base: [] };

    document.getElementById('tab-desc').innerHTML = `
      <h4>عن «${Utils.escape(p.name)}»</h4>
      <p>${Utils.escape(p.description)}</p>
      <p>
        صُنع هذا العطر في معمل دار أَرِيج بالرياض بتركيز <strong>${Utils.escape(p.concentration)}</strong>
        من العطور المركّزة، وهو يندرج ضمن العائلة <strong>${Utils.escape(p.family)}</strong> وموجّه ${Utils.escape(p.gender)}.
        تُفتَح رائحته بـ${Utils.escape(notes.top[0] || 'نَفَحات منعشة')} وتنتقل إلى قلب من ${Utils.escape(notes.heart[0] || 'الزهور')}
        ثم تستقرّ على قاعدة ${Utils.escape(notes.base[0] || 'الأخشاب')}، وهي قاعدة تمنح الأثر مدة تصل إلى ${p.longevity} ساعة على البشرة.
      </p>
      <p>
        يُقدَّم في زجاجة ${this.sizeMl} مل مع علبة هدايا مبطّنة، ويُعبّأ داخل صندوق مقاوم للصدمات مع بطاقة تعريف تحمل رقم المنتج
        <strong>AR-${p.id}</strong>. تُظهر هذه الصفحة السعر شاملاً ضريبة القيمة المضافة، والشحن مجاني للطلبات فوق ${Utils.price(Utils.FREE_SHIPPING_AT, true)}.
      </p>

      <h4>المناسبات الأنسب</h4>
      <ul class="point-list">
        ${this.occasionLines(p).map(o => `<li><i class="fas fa-check"></i> ${o}</li>`).join('')}
        <li><i class="fas fa-gift"></i> هدية موثّقة: يصل «${Utils.escape(p.name)}» مغلفاً باسم الدار مع بطاقة توضح هرم الروائح وطريقة الاستخدام.</li>
      </ul>

      <h4>طريقة الاستخدام</h4>
      <ul class="point-list">
        <li><i class="fas fa-spray-can-sparkles"></i> رُشّ من مسافة 15 سم على نقاط النبض: الرقبة، المعصم، خلف الأذن.</li>
        <li><i class="fas fa-shirt"></i> للملابس والأوشحة: رُشّ في الهواء وارتدِ الأثر، لتجنّب البقع على الأقمشة الفاتحة.</li>
        <li><i class="fas fa-box-archive"></i> احفظ الزجاجة بعيداً عن الشمس والحرارة، مقلوبة الغطاء للأعلى للحفاظ على التركيز.</li>
      </ul>`;

    const level = (label, icon, list) => `
      <div class="pyramid-row">
        <b><i class="fas ${icon}"></i> ${label}</b>
        <div class="notes-list">${(list || []).map(n => `<span>${Utils.escape(n)}</span>`).join('')}</div>
      </div>`;
    document.getElementById('tab-pyramid').innerHTML = `
      <h4>هرم الروائح</h4>
      <p>كل عطر عندنا يُبنى على ثلاث طبقات: قمة تُفتح في الدقائق الأولى، قلب يرافقه لساعتين، وقاعدة تبقى على الجلد والقماش.</p>
      <div class="pyramid">
        ${level('القمة', 'fa-sun', notes.top)}
        ${level('القلب', 'fa-heart', notes.heart)}
        ${level('القاعدة', 'fa-mountain-sun', notes.base)}
      </div>
      <h4>موسم الروائح</h4>
      <ul class="point-list">
        <li><i class="fas fa-tag"></i> الوسوم: ${p.tags.map(t => Utils.escape(t)).join(' • ')}</li>
        <li><i class="fas fa-clock"></i> أُضيف إلى التشكيلة في ${Utils.date(p.createdAt)}</li>
      </ul>`;

    const longPct = Math.min(100, Math.round(p.longevity / 18 * 100));
    const sillPct = this.sillageScore(p.sillage);
    const diffPct = Math.min(100, Math.round(longPct * 0.4 + sillPct * 0.6));
    document.getElementById('tab-specs').innerHTML = `
      <h4>المواصفات الفنية</h4>
      <div class="spec-list">
        <div><i class="fas fa-barcode"></i><span class="spec-k">رقم المنتج</span><span class="spec-v">AR-${p.id}</span></div>
        <div><i class="fas fa-ruler-vertical"></i><span class="spec-k">الأحجام المتاحة</span><span class="spec-v">${(p.sizes || []).map(s => `${s.ml} مل`).join(' / ')}</span></div>
        <div><i class="fas fa-flask"></i><span class="spec-k">التركيز</span><span class="spec-v">${Utils.escape(p.concentration)} (${Utils.escape(p.concentrationCode)})</span></div>
        <div><i class="fas fa-leaf"></i><span class="spec-k">العائلة</span><span class="spec-v">${Utils.escape(p.family)}</span></div>
        <div><i class="fas fa-martini-glass"></i><span class="spec-k">المناسبة</span><span class="spec-v">${Utils.escape(p.occasions.join('، '))}</span></div>
        <div><i class="fas fa-location-dot"></i><span class="spec-k">مكان الصناعة</span><span class="spec-v">${BRAND.city} — السعودية</span></div>
      </div>

      <h4>مؤشرات الأداء العطري</h4>
      <div class="bars" id="pd-bars">
        <div class="bar-row">
          <b>الثبات <i>${p.longevity} ساعة</i></b>
          <div class="bar"><span data-fill="${longPct}"></span></div>
        </div>
        <div class="bar-row">
          <b>الفوحان <i>${Utils.escape(p.sillage)}</i></b>
          <div class="bar"><span data-fill="${sillPct}"></span></div>
        </div>
        <div class="bar-row">
          <b>الانتشار في المجلس <i>${diffPct}%</i></b>
          <div class="bar"><span data-fill="${diffPct}"></span></div>
        </div>
      </div>

      <h4>المكونات</h4>
      <p>${Utils.escape(p.ingredients)}</p>
      <p class="fs-sm text-muted">
        ملاحظة: كل توليفاتنا تُختبر داخلياً قبل الإطلاق، ولا تُجرى أي تجربة على الحيوان. للحساسية من مكونات معينة،
        راسلنا على care@areej.sa أو اتصل 920001234 قبل الشراء.
      </p>`;

    document.getElementById('pd-tab-reviews').textContent = `(${p.reviews})`;
  },

  sillageScore(text) {
    const map = { 'هادئ': 45, 'متوسط': 62, 'قوي': 80, 'قوي جداً': 92, 'أسطوري': 100 };
    return map[text] || 70;
  },

  occasionLines(p) {
    const name = Utils.escape(p.name);
    const heart = (p.notes && p.notes.heart && p.notes.heart[0]) || 'قلب العطر';
    const forms = [
      o => `<strong>${Utils.escape(o)}</strong>: رُشّتان على نقطتَي النبض تكفيان ليبقى أثر ${name} حاضراً دون أن يعلو على الحديث.`,
      o => `<strong>${Utils.escape(o)}</strong>: عائلة ${Utils.escape(p.family)} بتركيز ${Utils.escape(p.concentration)} تُظهر عمقها هنا، وتظهر ${Utils.escape(heart)} بعد عشرين دقيقة.`,
      o => `<strong>${Utils.escape(o)}</strong>: اختر حجم ${p.sizeMl} مل لحضور يومي أنيق، والعبوة الأكبر لمجالس طويلة تريد فيها أن يُذكر أثرك بعد رحيلك.`
    ];
    return p.occasions.map((o, i) => forms[i % forms.length](o));
  },

  bindTabs() {
    const nav = document.querySelector('#pd-tabs .tabs-nav');
    nav.addEventListener('click', e => {
      const btn = e.target.closest('button[data-tab]');
      if (btn) this.selectTab(btn.dataset.tab);
    });

    document.getElementById('pd-rating').addEventListener('click', e => {
      const jump = e.target.closest('[data-jump-tab]');
      if (!jump) return;
      this.selectTab(jump.dataset.jumpTab);
      document.getElementById('pd-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  },

  selectTab(id) {
    const panels = document.querySelectorAll('#pd-tabs .tab-panel');
    let target = document.getElementById(id);
    if (!target) target = panels[0];

    document.querySelectorAll('#pd-tabs .tabs-nav button[data-tab]').forEach(b => {
      const on = b.dataset.tab === target.id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', String(on));
    });
    panels.forEach(p => p.classList.toggle('active', p === target));

    if (target.id === 'tab-specs') {
      requestAnimationFrame(() => {
        target.querySelectorAll('.bar span[data-fill]').forEach(el => {
          el.style.width = `${el.dataset.fill}%`;
        });
      });
    }
    Main.updateCounts();
  },

  staticReviews(p) {
    const pool = [
      { name: 'نورة', city: 'الرياض', rating: 5, at: '2026-10-18' },
      { name: 'عبدالله', city: 'جدة', rating: 5, at: '2026-09-27' },
      { name: 'سارة', city: 'مكة المكرمة', rating: 4, at: '2026-08-30' },
      { name: 'فهد', city: 'الدمام', rating: 5, at: '2026-11-04' },
      { name: 'منى', city: 'أبها', rating: 4, at: '2026-07-22' },
      { name: 'خالد', city: 'بريدة', rating: 5, at: '2026-10-02' }
    ];
    const texts = [
      x => `استخدمت «${x.name}» في عشاء عائلي ودام أكثر من ${Math.max(4, Math.round(x.longevity * 0.85))} ساعة على الملابس. نَفحة ${x.notes.heart[0]} هي الأجمل، والزجاجة تُعرض في الصالة كأنها تحفة.`,
      x => `اشتريته هدية لزوجتي و«${x.name}» فاق توقعي. افتتاحية ${x.notes.top[0]} منعشة ثم يستقرّ على ${x.notes.base[0]} بدفء جميل، والفوحان ${x.sillage} في المجالس المفتوحة.`,
      x => `جربت عدة عطور من الدار، و«${x.name}» الأنسب لليوم في الرياض؛ تركيز ${x.concentration} يعطي ثباتاً ${x.longevity} ساعة تقريباً بلا إزعاج لمن حولك.`,
      x => `التغليف فاخر والوصل للرياض خلال يومين. لاحظت أن ${x.notes.base[0]} يظهر بعد نصف ساعة ويعمّق الرائحة، وأنصح برشه على الملابس لا الجلد.`,
      x => `سعره عادل مقابل تركيز ${x.concentration}. ${x.name} هادئ في البداية ثم يتحوّل إلى أثر لا يُنسى، وأناسب به الدوام والمناسبات الصغيرة.`,
      x => `من أفضل ما جرّبت في عائلة ${x.family}. ثبات ${x.longevity} ساعة على بشرتي الجافة، و«${x.notes.top[0]}» يعطي انتعاشاً محبّباً في الصباح.`
    ];
    const start = (p.id - 1) % pool.length;
    return [0, 1, 2].map(k => {
      const i = (start + k) % pool.length;
      return {
        productId: p.id,
        name: pool[i].name,
        city: pool[i].city,
        rating: pool[i].rating,
        at: pool[i].at,
        text: texts[(start + k) % texts.length](p),
        verified: true
      };
    });
  },

  renderReviews() {
    const p = this.product;
    const saved = Store.read('reviews', []).filter(r => Number(r.productId) === p.id).reverse();
    const list = [...saved, ...this.staticReviews(p)];

    document.getElementById('pd-reviews').innerHTML = list.map(r => `
      <article class="review-item">
        <div class="review-head">
          <span class="avatar">${Utils.escape(Utils.initials(r.name))}</span>
          <div class="grow">
            <strong>${Utils.escape(r.name)}</strong>
            <div class="fs-sm text-muted">${Utils.escape(r.city || 'السعودية')}</div>
          </div>
          ${Products.renderStars(r.rating)}
        </div>
        <p>${Utils.escape(r.text)}</p>
        <div class="review-meta">
          <i class="fas fa-calendar-day"></i> ${Utils.date(r.at)}
          ${r.verified ? '<i class="fas fa-circle-check"></i> شراء موثّق' : '<i class="fas fa-user-pen"></i> مراجعة زائر'}
        </div>
      </article>`).join('');
  },

  bindReviewForm() {
    const form = document.getElementById('pd-review-form');
    Validate.bind(form);

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!Validate.run(form)) {
        Main.toast('تحقّق من الحقول المطلوبة قبل نشر المراجعة', 'error');
        return;
      }

      const data = {
        productId: this.product.id,
        product: this.product.name,
        name: document.getElementById('rv-name').value.trim(),
        rating: Number(document.getElementById('rv-rating').value),
        text: document.getElementById('rv-text').value.trim(),
        city: (Store.currentUser() && Store.currentUser().city) || 'السعودية',
        at: new Date().toISOString(),
        verified: Store.isLoggedIn()
      };

      const list = Store.read('reviews', []);
      list.push(data);
      Store.write('reviews', list);

      Validate.reset(form);
      document.getElementById('rv-rating').value = '5';
      this.renderReviews();
      Main.toast('شكراً لك، تم نشر مراجعتك على صفحة العطر', 'success');
    });
  },

  renderRelated() {
    const related = Products.getRelated(this.product, 4);
    const wrap = document.getElementById('pd-related-wrap');
    if (!related.length) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    document.getElementById('pd-related').innerHTML = related.map(p => Products.renderCard(p)).join('');
  },

  renderRecent() {
    const ids = Store.recent(6).filter(id => id !== this.product.id);
    const items = ids.map(id => Products.getById(id)).filter(Boolean);
    const wrap = document.getElementById('pd-recent-wrap');
    if (!items.length) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    document.getElementById('pd-recent').innerHTML = items.map(p => Products.renderCard(p)).join('');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ProductDetails.init();
});
