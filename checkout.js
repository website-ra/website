const SA_REGION_CITIES = {
  'الرياض': ['الرياض', 'الدرعية', 'المزاحمية', 'الخرج', 'الدلم', 'حريملاء', 'ثادق', 'مرات', 'الغاط', 'الزلفي', 'المجمعة', 'عفيف', 'القويعية', 'الأفلاج', 'وادي الدواسر', 'السليل', 'حوطة بني تميم', 'الحريق', 'تمير', 'رماح', 'الدوادمي', 'شقراء'],
  'مكة المكرمة': ['مكة المكرمة', 'جدة', 'الطائف', 'الجموم', 'بحرة', 'الكامل', 'خليص', 'رابغ', 'تربة', 'الخرمة', 'رنية', 'أضم', 'ميسان', 'الليث', 'القنفذة', 'الجموية'],
  'المدينة المنورة': ['المدينة المنورة', 'ينبع', 'بدر', 'أحد', 'المهد', 'العيص', 'خيبر', 'الحناكية', 'وادي الفرع'],
  'المنطقة الشرقية': ['الدمام', 'الخبر', 'الظهران', 'الجبيل', 'الأحساء', 'الهفوف', 'المبرز', 'القطيف', 'سيهات', 'صفوى', 'النعيرية', 'قرية العليا', 'بقيق', 'الخفجي', 'رأس تنورة', 'أم الساهك'],
  'عسير': ['أبها', 'خميس مشيط', 'محايل عسير', 'بيشة', 'تثليث', 'النماص', 'تنومة', 'سراة عبيدة', 'أحد رفيدة', 'بلقرن', 'طريب', 'الحرجة', 'ظهران الجنوب', 'بارق'],
  'القصيم': ['بريدة', 'عنيزة', 'الرس', 'البدائع', 'النبهانية', 'الأسياح', 'رياض الخبراء', 'عقلة الصقور', 'الشماسية', 'عيون الجواء'],
  'تبوك': ['تبوك', 'ضباء', 'الوجه', 'حقل', 'أملج', 'تيماء', 'البدع', 'الثمدية'],
  'حائل': ['حائل', 'بقعاء', 'الغزالة', 'الشنان', 'الحائط', 'السليمي', 'موقق', 'سميراء'],
  'الجوف': ['سكاكا', 'دومة الجندل', 'القريات', 'طبرجل', 'الحويت'],
  'نجران': ['نجران', 'شرورة', 'الخرخير', 'بدر الجنوب', 'حبونا', 'ثار', 'يدمة'],
  'جازان': ['جازان', 'أبو عريش', 'صامطة', 'أحد المسارحة', 'بيش', 'الدرب', 'فيفاء', 'العيدابي', 'هروب', 'الموسم', 'العارضة', 'الريث', 'الطوال', 'السهي', 'فرسان'],
  'الباحة': ['الباحة', 'العقيق', 'بلجرشي', 'المندق', 'بيل', 'الحجرة', 'المخواة', 'قلوة', 'القرى', 'اللحيان'],
  'الحدود الشمالية': ['عرعر', 'رفحاء', 'طريف', 'العويقيلة']
};

const SHIPPING_OPTIONS = {
  standard: {
    label: 'شحن قياسي (من 3 إلى 5 أيام عمل)',
    icon: 'fa-truck',
    costLabel: 'الشحن القياسي',
    carrier: 'السموّات للخدمات اللوجستية',
    eta: 'من 3 إلى 5 أيام عمل'
  },
  express: {
    label: 'شحن مستعجل (خلال 24 - 48 ساعة)',
    icon: 'fa-truck-fast',
    costLabel: 'الشحن المستعجل',
    carrier: 'أرامكو إكسبرس',
    eta: 'خلال 24 - 48 ساعة'
  },
  pickup: {
    label: 'استلام من فرع الرياض',
    icon: 'fa-store',
    costLabel: 'الاستلام من الفرع',
    carrier: 'فرع دار أَرِيج — بوليفار الملك عبدالعزيز، حي الملقا، الرياض',
    eta: 'جاهز للاستلام خلال ساعتين'
  }
};

const PAYMENT_OPTIONS = {
  mada: { label: 'بطاقة مدى' },
  card: { label: 'بطاقة ائتمانية' },
  applepay: { label: 'آبل باي' },
  tabby: { label: 'تابي — تقسيط على 4 دفعات' },
  cod: { label: 'الدفع عند الاستلام' }
};

const CONCENTRATION_AR = {
  'EDP': 'أو دو بارفان',
  'EDP Intense': 'أو دو بارفان إنتنس',
  'EDT': 'أو دو تواليت',
  'Extrait': 'إكسترا دو بارفان'
};

const PAY_BUTTON_LABELS = {
  mada: 'تأكيد الطلب والدفع عبر مدى',
  card: 'تأكيد الطلب ودفع المبلغ بالبطاقة',
  applepay: 'تأكيد الطلب والدفع عبر آبل باي',
  tabby: 'تأكيد الطلب والتقسيط عبر تابي',
  cod: 'تأكيد الطلب والدفع عند الاستلام'
};

function byId(id) { return document.getElementById(id); }

function setText(id, value) {
  const el = byId(id);
  if (el) el.textContent = value;
}

function setHTML(id, html) {
  const el = byId(id);
  if (el) el.innerHTML = html;
}

function setVisible(id, visible) {
  const el = byId(id);
  if (el) el.classList.toggle('hidden', !visible);
}

const Checkout = {
  form: null,
  submitBtn: null,
  busy: false,
  payLabel: 'تأكيد الطلب وإتمام الدفع',

  init() {
    if (document.body.dataset.page === 'invoice') { this.renderInvoice(); return; }
    if (document.body.dataset.page === 'checkout') this.renderCheckout();
  },

  renderCheckout() {
    this.form = byId('checkout-form');
    if (!this.form) return;
    this.submitBtn = byId('place-order');

    if (!Store.cart().length) { this.showEmptyCart(); return; }

    this.prefillFromUser();
    this.fillCities();
    Validate.bind(this.form);
    this.bind();
    this.markSelectedCards();
    this.onPaymentChange();
    this.renderSummary();
    this.updateTotals();
    this.syncStep(1);
  },

  showEmptyCart() {
    const layout = byId('checkout-form');
    if (layout) layout.classList.add('hidden');
    const box = byId('checkout-empty');
    if (!box) return;
    box.innerHTML = Main.emptyState({
      icon: 'fa-bag-shopping',
      title: 'سلّتك فارغة',
      text: 'أضف عطراً واحداً على الأقل قبل إتمام الطلب. جميع عطور الدار متوفرة الآن وتُشحن إلى مناطق المملكة الثلاث عشرة.',
      action: { href: 'shop.html', label: 'تصفّح المتجر', icon: 'fa-store' }
    });
    box.classList.remove('hidden');
  },

  prefillFromUser() {
    const user = Store.currentUser();
    if (!user) return;
    const fill = (id, value) => { const el = byId(id); if (el && !el.value && value) el.value = value; };
    fill('fullname', user.name);
    fill('phone', user.phone);
    fill('email', user.email);
    const greet = byId('user-greeting');
    if (greet) {
      const line = greet.querySelector('p');
      if (line) line.textContent = `أهلاً ${Utils.escape(user.name)}، عبّأنا بياناتك من حسابك — حدّث ما يلزم منها لهذا الطلب.`;
      greet.classList.remove('hidden');
    }
    setVisible('guest-hint', false);
  },

  bind() {
    const on = (el, evt, fn) => { if (el) el.addEventListener(evt, fn); };

    on(byId('region'), 'change', () => this.citiesTotals());

    this.form.querySelectorAll('input[name="shippingMethod"]').forEach(input => {
      input.addEventListener('change', () => {
        this.markSelectedCards();
        this.updateTotals();
        this.syncStep(2);
      });
    });

    this.form.querySelectorAll('input[name="paymentMethod"]').forEach(input => {
      input.addEventListener('change', () => {
        this.markSelectedCards();
        this.onPaymentChange();
        this.syncStep(3);
      });
    });

    this.bindCardInputs();

    on(byId('coupon-apply'), 'click', () => this.applyCoupon());
    on(byId('coupon-input'), 'keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); this.applyCoupon(); }
    });

    on(byId('phone'), 'input', e => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 10); });
    on(byId('postal'), 'input', e => { e.target.value = e.target.value.replace(/[^\d-]/g, '').slice(0, 10); });
    on(byId('notes'), 'input', e => setText('notes-count', String(e.target.value.length)));

    this.form.addEventListener('focusin', e => {
      const group = e.target.closest('[data-step-group]');
      if (group) this.syncStep(Number(group.dataset.stepGroup));
    });

    this.form.addEventListener('submit', e => this.submit(e));
  },

  citiesTotals() {
    this.fillCities();
    this.updateTotals();
  },

  fillCities() {
    const region = byId('region');
    const city = byId('city');
    if (!region || !city) return;
    const list = SA_REGION_CITIES[region.value] || [];
    const keep = city.value;
    if (!list.length) {
      city.innerHTML = '<option value="">اختر المنطقة أولاً</option>';
      city.disabled = true;
      return;
    }
    city.innerHTML = '<option value="">اختر المدينة</option>' +
      list.map(name => `<option value="${Utils.escape(name)}">${Utils.escape(name)}</option>`).join('');
    city.disabled = false;
    if (list.indexOf(keep) > -1) city.value = keep;
  },

  markSelectedCards() {
    if (!this.form) return;
    this.form.querySelectorAll('.radio-card').forEach(card => {
      const input = card.querySelector('input');
      card.classList.toggle('selected', !!(input && input.checked));
    });
  },

  syncStep(active) {
    document.querySelectorAll('.steps-bar .step').forEach(step => {
      const n = Number(step.dataset.step);
      const done = n < active;
      step.classList.toggle('done', done);
      step.classList.toggle('active', n === active);
      step.setAttribute('aria-current', n === active ? 'step' : 'false');
      const badge = step.querySelector('b');
      if (badge) badge.innerHTML = done ? '<i class="fas fa-check"></i>' : (badge.dataset.stepNum || String(n));
    });
  },

  selectedShipping() {
    const hit = this.form && this.form.querySelector('input[name="shippingMethod"]:checked');
    return hit ? hit.value : 'standard';
  },

  selectedPayment() {
    const hit = this.form && this.form.querySelector('input[name="paymentMethod"]:checked');
    return hit ? hit.value : 'mada';
  },

  onPaymentChange() {
    if (!this.form) return;
    const method = this.selectedPayment();

    const cardBox = byId('card-fields');
    if (cardBox) {
      const showCard = method === 'card';
      cardBox.classList.toggle('hidden', !showCard);
      if (!showCard) this.clearCardInputs();
    }

    ['mada', 'tabby', 'applepay', 'cod'].forEach(key => setVisible(`${key}-note`, key === method));

    this.paintCardPreview();

    this.payLabel = PAY_BUTTON_LABELS[method] || 'تأكيد الطلب وإتمام الدفع';
    if (!this.busy) setText('place-order-label', this.payLabel);
  },

  bindCardInputs() {
    const number = byId('cardNumber');
    const holder = byId('cardName');
    const expiry = byId('cardExpiry');
    const cvv = byId('cardCvv');

    if (number) number.addEventListener('input', () => {
      const digits = number.value.replace(/\D/g, '').slice(0, 16);
      number.value = digits.replace(/(.{4})(?=.)/g, '$1 ');
      this.paintCardPreview();
    });

    if (holder) holder.addEventListener('input', () => this.paintCardPreview());

    if (expiry) expiry.addEventListener('input', () => {
      const digits = expiry.value.replace(/\D/g, '').slice(0, 4);
      expiry.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
      this.paintCardPreview();
    });

    if (cvv) cvv.addEventListener('input', () => {
      cvv.value = cvv.value.replace(/\D/g, '').slice(0, 4);
    });
  },

  paintCardPreview() {
    const number = byId('cardNumber');
    if (!number) return;
    const digits = number.value.replace(/\D/g, '');
    const padded = digits + '•'.repeat(Math.max(0, 16 - digits.length));
    setText('cardPreviewNumber', padded.replace(/(.{4})(?=.)/g, '$1 '));
    setText('cardPreviewName', (byId('cardName')?.value || '').trim() || 'الاسم على البطاقة');
    setText('cardPreviewExpiry', (byId('cardExpiry')?.value || '').trim() || 'الشهر/السنة');
    setText('cardPreviewBrand', this.cardBrand(digits));
  },

  cardBrand(digits) {
    const first = digits.charAt(0);
    if (!digits) return 'مدى';
    if (first === '4') return 'فيزا';
    if (first === '5' || first === '2') return 'ماستركارد';
    if (first === '3') return 'أمريكان إكسبرس';
    if (first === '6') return 'مدى';
    return 'بطاقة';
  },

  clearCardInputs() {
    ['cardNumber', 'cardName', 'cardExpiry', 'cardCvv'].forEach(id => {
      const el = byId(id);
      if (el) { el.value = ''; Validate.mark(el, null); }
    });
  },

  concentrationLabel(item) {
    const product = Products.getById(item.id);
    if (product && product.concentration) return product.concentration;
    return CONCENTRATION_AR[item.concentration] || 'تركيز مركّز';
  },

  renderSummary() {
    const box = byId('summary-items');
    if (!box) return;
    const items = Store.cart();

    if (!items.length) {
      box.innerHTML = '<p class="text-muted fs-sm">لا توجد عناصر في السلة.</p>';
      setText('summary-count', 'السلة فارغة');
      return;
    }

    box.innerHTML = items.map(item => `
      <div class="mini-item">
        <img src="${Main.asset(item.image)}" alt="صورة عطر ${Utils.escape(item.name)} بحجم ${item.sizeMl} مل">
        <div class="mini-item-info">
          <b>${Utils.escape(item.name)}</b>
          <small>${item.sizeMl} مل • ${Utils.escape(this.concentrationLabel(item))} • الكمية ${item.qty}</small>
        </div>
        <span class="price">${Utils.price(item.price * item.qty, true)}</span>
      </div>`).join('');

    setText('summary-count', `${items.length} صنف • ${Store.cartCount()} قطعة • ضريبة 15% مشمولة`);
  },

  shippingFor(method) {
    if (method === 'pickup') return 0;
    return Store.shippingCost(method);
  },

  updateTotals() {
    const subtotal = Store.cartSubtotal();
    const discount = Store.discountAmount();
    const method = this.selectedShipping();
    const shipping = this.shippingFor(method);
    const t = Utils.totals({ subtotal, discount, shipping });

    document.querySelectorAll('[data-ship-price]').forEach(el => {
      const cost = this.shippingFor(el.dataset.shipPrice);
      el.textContent = cost ? Utils.price(cost, true) : 'مجاني';
    });

    setText('sum-subtotal', Utils.price(t.subtotal, true));
    setText('sum-discount', t.discount ? `− ${Utils.price(t.discount, true)}` : '—');

    const shipRow = byId('row-shipping');
    if (shipRow) {
      const label = shipRow.querySelector('span:first-child');
      const option = SHIPPING_OPTIONS[method] || SHIPPING_OPTIONS.standard;
      if (label) label.innerHTML = `<i class="fas ${option.icon}"></i> ${option.costLabel}`;
      shipRow.classList.toggle('free', !t.shipping);
    }
    setText('sum-shipping', t.shipping ? Utils.price(t.shipping, true) : 'مجاني');
    setText('sum-vat', Utils.price(t.vat, true));
    setHTML('sum-total', `${Utils.price(t.total)} <small>ر.س</small>`);

    this.renderCouponState();
    this.renderFreeShipping(Math.max(0, subtotal - discount), method);
  },

  renderFreeShipping(net, method) {
    const bar = byId('free-ship-bar');
    if (method === 'pickup') {
      setHTML('free-ship-text', 'الاستلام من فرع الرياض <strong>بلا رسوم شحن</strong> — جاهز خلال ساعتين من التأكيد.');
      if (bar) bar.style.width = '100%';
      return;
    }
    const remain = Math.max(0, Utils.FREE_SHIPPING_AT - net);
    setHTML('free-ship-text', remain > 0
      ? `أضف <strong>${Utils.price(remain, true)}</strong> للحصول على شحن مجاني داخل السعودية.`
      : 'مبروك، شحنك <strong>مجاني</strong> إلى جميع مناطق المملكة.');
    if (bar) bar.style.width = `${Math.min(100, Math.round((net / Utils.FREE_SHIPPING_AT) * 100))}%`;
  },

  renderCouponState() {
    const box = byId('coupon-state');
    if (!box) return;
    const coupon = Store.coupon();
    if (!coupon) { box.innerHTML = ''; return; }
    box.innerHTML = `
      <div class="coupon-applied">
        <span><i class="fas fa-ticket"></i> ${Utils.escape(coupon.code)} — ${Utils.escape(coupon.label)}</span>
        <button type="button" id="coupon-remove" aria-label="إزالة كود الخصم"><i class="fas fa-xmark"></i> إزالة</button>
      </div>`;
    const remove = byId('coupon-remove');
    if (remove) remove.addEventListener('click', () => this.removeCoupon());
  },

  applyCoupon() {
    const input = byId('coupon-input');
    if (!input) return;
    const code = input.value.trim().toUpperCase();
    if (!code) { Main.toast('اكتب كود الخصم أولاً', 'warning'); return; }

    const applied = Store.setCoupon(code);
    if (!applied) {
      input.classList.add('is-invalid');
      Main.toast('كود الخصم غير صحيح أو منتهي الصلاحية', 'error');
      return;
    }
    input.classList.remove('is-invalid');
    input.value = '';
    Main.toast(`تم تفعيل ${applied.code}: ${applied.label}`, 'success');
    this.updateTotals();
  },

  removeCoupon() {
    Store.setCoupon(null);
    Main.toast('أُزيل كود الخصم', 'info');
    this.updateTotals();
  },

  buildPayload() {
    const v = Validate.values(this.form);
    const shipKey = this.selectedShipping();
    const payKey = this.selectedPayment();
    const ship = SHIPPING_OPTIONS[shipKey] || SHIPPING_OPTIONS.standard;
    const pay = PAYMENT_OPTIONS[payKey] || PAYMENT_OPTIONS.mada;
    const cardDigits = String(v.cardNumber || '').replace(/\D/g, '');
    const windowNote = v.shippingWindow ? `فترة التوصيل المفضّلة: ${v.shippingWindow}` : '';

    return {
      customer: { name: v.fullname, phone: v.phone, email: v.email },
      address: {
        region: v.region,
        city: v.city,
        district: v.district,
        street: v.street,
        postal: v.postal
      },
      shippingMethod: shipKey,
      shippingLabel: ship.label,
      paymentMethod: payKey,
      paymentLabel: pay.label,
      cardLast4: payKey === 'card' ? cardDigits.slice(-4) : null,
      notes: [v.notes, windowNote].filter(Boolean).join(' • ')
    };
  },

  submit(event) {
    event.preventDefault();
    if (this.busy) return;

    if (!Store.cart().length) {
      Main.toast('سلّتك فارغة، أضف عطراً قبل إتمام الطلب', 'warning');
      this.showEmptyCart();
      return;
    }

    if (!Validate.run(this.form)) return;

    const payload = this.buildPayload();
    this.busy = true;
    this.setLoading(true);

    window.setTimeout(() => {
      let order = null;
      try {
        order = Store.placeOrder(payload);
        order = this.applyPickupTotals(order, payload);
      } catch (err) {
        this.busy = false;
        this.setLoading(false);
        Main.toast('تعذّر تنفيذ الطلب، تحقّق من البيانات وحاول مرة أخرى', 'error');
        return;
      }

      this.syncStep(4);
      Main.bumpCounts();
      Main.toast(`تم استلام طلبك ${order.no} وإصدار فاتورته الإلكترونية`, 'success');
      window.setTimeout(() => {
        location.href = `invoice.html?order=${encodeURIComponent(order.no)}`;
      }, 900);
    }, 1000);
  },

  setLoading(active) {
    if (!this.submitBtn) return;
    this.submitBtn.disabled = active;
    const icon = this.submitBtn.querySelector('i');
    if (icon) icon.className = active ? 'fas fa-circle-notch fa-spin' : 'fas fa-lock';
    setText('place-order-label', active ? 'جارٍ تنفيذ الطلب…' : this.payLabel);
  },

  applyPickupTotals(order, payload) {
    if (!order || payload.shippingMethod !== 'pickup') return order;
    order.totals = Utils.totals({
      subtotal: order.totals.subtotal,
      discount: order.totals.discount,
      shipping: 0
    });
    order.shipping.methodLabel = SHIPPING_OPTIONS.pickup.label;
    order.shipping.carrier = SHIPPING_OPTIONS.pickup.carrier;
    order.shipping.tracking = order.no;

    const list = Store.orders();
    const idx = list.findIndex(item => item.no === order.no);
    if (idx > -1) { list[idx] = order; Store.saveOrders(list); }
    return order;
  },

  renderInvoice() {
    const mount = byId('invoice-mount');
    if (!mount) return;

    let order = null;
    try {
      const wanted = Utils.query('order');
      const list = Store.orders();
      order = wanted ? Store.findOrder(wanted) : (list.length ? list[0] : null);
    } catch (err) {
      order = null;
    }

    if (!order) {
      setVisible('invoice-actions', false);
      mount.innerHTML = Main.emptyState({
        icon: 'fa-file-invoice',
        title: 'لا توجد فاتورة لعرضها',
        text: 'لم نعثر على أي طلب محفوظ في هذا المتصفح. أكمل طلبك أولاً لتُصدر الدار فاتورتها الإلكترونية تلقائياً.',
        action: { href: 'shop.html', label: 'تصفّح المتجر', icon: 'fa-store' }
      });
      return;
    }

    try {
      mount.innerHTML = this.invoiceHTML(order);
    } catch (err) {
      mount.innerHTML = Main.emptyState({
        icon: 'fa-triangle-exclamation',
        title: 'تعذّر عرض تفاصيل الفاتورة',
        text: 'بيانات هذا الطلب غير مكتملة. يمكنك تتبّع الطلب أو العودة إلى المتجر لإتمام طلب جديد.',
        action: { href: 'shop.html', label: 'العودة للمتجر', icon: 'fa-store' }
      });
      return;
    }

    document.title = `فاتورة ${order.no} | دار أَرِيج للعطور`;
    setText('invoice-hero-note',
      `الفاتورة رقم ${order.no} الصادرة في ${Utils.date(order.createdAt, true)} — نسخة إلكترونية محفوظة لدى الدار وقابلة للتحقق برقم الطلب.`);
    this.bindInvoiceActions(order);
  },

  bindInvoiceActions(order) {
    const track = byId('btn-track-order');
    if (track) track.href = `track-order.html?order=${encodeURIComponent(order.no)}`;

    const printBtn = byId('btn-print-invoice');
    if (printBtn) printBtn.addEventListener('click', () => window.print());

    const copyBtn = byId('btn-copy-order');
    if (copyBtn) copyBtn.addEventListener('click', () => this.copyToClipboard(order.no));
  },

  copyToClipboard(text) {
    const ok = () => Main.toast(`نُسخ رقم الطلب ${text} إلى الحافظة`, 'success');
    const fail = () => Main.toast(`تعذّر النسخ — رقم الطلب: ${text}`, 'warning');

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok, () => (this.legacyCopy(text) ? ok() : fail()));
      return;
    }
    this.legacyCopy(text) ? ok() : fail();
  },

  legacyCopy(text) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1200px';
      document.body.appendChild(area);
      area.select();
      const done = document.execCommand('copy');
      area.remove();
      return done;
    } catch (err) {
      return false;
    }
  },

  addressLine(address) {
    const a = address || {};
    return [a.street, a.district, a.city, a.region, a.postal && `الرمز البريدي ${a.postal}`]
      .filter(Boolean).join('، ');
  },

  invoiceHTML(order) {
    const totals = order.totals || Utils.totals({ subtotal: 0, discount: 0, shipping: 0 });
    const ship = order.shipping || {};
    const pay = order.payment || {};
    const customer = order.customer || {};
    const items = order.items || [];
    const coupon = order.coupon || null;
    const shipKey = ship.method || 'standard';
    const option = SHIPPING_OPTIONS[shipKey] || SHIPPING_OPTIONS.standard;
    const isPickup = shipKey === 'pickup';
    const paidLabel = pay.method === 'cod' ? 'عند الاستلام' : 'مدفوع مسبقاً';
    const paidBadge = pay.method === 'cod' ? 'badge-warning' : 'badge-success';
    const methodLabel = ship.methodLabel || option.label;
    const carrier = ship.carrier || option.carrier;
    const notes = (ship.notes || '').trim();

    const rows = items.length ? items.map((item, index) => `
      <tr>
        <td class="num">${index + 1}</td>
        <td>
          <div class="item-cell">
            <img src="${Main.asset(item.image)}" alt="صورة عطر ${Utils.escape(item.name)}">
            <div>
              <b>${Utils.escape(item.name)}</b><br>
              <small class="text-muted">${item.sizeMl} مل • ${Utils.escape(item.category || 'عطر')}</small>
            </div>
          </div>
        </td>
        <td class="invoice-hide-mobile">${Utils.escape(this.concentrationLabel(item))}</td>
        <td class="num">${item.qty}</td>
        <td class="money">${Utils.price(item.price, true)}</td>
        <td class="money">${Utils.price(item.price * item.qty, true)}</td>
      </tr>`).join('')
      : '<tr><td colspan="6" class="text-center text-muted">لا توجد أصناف مسجّلة في هذا الطلب.</td></tr>';

    const discountRow = totals.discount
      ? `<div class="totals-row free">
           <span><i class="fas fa-percent"></i> الخصم${coupon ? ` (كود ${Utils.escape(coupon.code)})` : ''}</span>
           <span>− ${Utils.price(totals.discount, true)}</span>
         </div>`
      : '';

    const couponLine = coupon
      ? `<p>كود الخصم المطبّق: <b>${Utils.escape(coupon.code)}</b> — ${Utils.escape(coupon.label || '')}</p>`
      : '';

    return `
      <div class="invoice-sheet fade-in">
        <!-- رأس الفاتورة -->
        <div class="invoice-head">
          <div class="invoice-brand">
            <span class="logo-mark">
              <span class="logo-seal">أ</span>
              <span class="logo-text"><span class="logo-main">أَرِيج</span></span>
            </span>
            <p>دار أَرِيج للعطور — صناعة عطرية سعودية فاخرة.</p>
            <p>بوليفار الملك عبدالعزيز، حي الملقا، الرياض 13564، المملكة العربية السعودية.</p>
            <p>السجل التجاري: ${BRAND.cr} • الرقم الضريبي: ${BRAND.vat}</p>
            <p>الهاتف: 920001234 • البريد: care@areej.sa</p>
          </div>
          <div class="invoice-meta">
            <h2 class="inv-title">فاتورة ضريبية مبسّطة</h2>
            <table>
              <tr><td>رقم الفاتورة</td><td>${Utils.escape(order.no)}</td></tr>
              <tr><td>تاريخ الإصدار</td><td>${Utils.date(order.createdAt, true)}</td></tr>
              <tr><td>طريقة الدفع</td><td>${Utils.escape(pay.label || 'غير محددة')}${pay.last4 ? ` • تنتهي بـ ${Utils.escape(pay.last4)}` : ''}</td></tr>
              <tr><td>حالة الدفع</td><td>${paidLabel}</td></tr>
            </table>
            <p class="mt-2"><span class="status-pill"><span class="status-dot"></span> ${Utils.escape(Store.orderStatusLabel(order.status))}</span></p>
          </div>
        </div>

        <!-- صناديق البيانات -->
        <div class="invoice-bodies">
          <div class="invoice-box">
            <h4><i class="fas fa-file-signature"></i> فاتورة إلى</h4>
            <p>
              <b>${Utils.escape(customer.name || 'ضيف الدار')}</b><br>
              الجوال: ${Utils.escape(customer.phone || '—')}<br>
              البريد: ${Utils.escape(customer.email || 'غير مُضاف')}<br>
              مصدر الطلب: ${order.source === 'member' ? 'حساب مسجّل' : 'طلب كضيف'}
            </p>
          </div>

          <div class="invoice-box">
            <h4><i class="fas fa-truck"></i> الشحن إلى</h4>
            <p>
              <b>${Utils.escape(this.addressLine(ship.address) || 'عنوان غير مكتمل')}</b><br>
              طريقة الشحن: ${Utils.escape(methodLabel)}<br>
              شركة الشحن: ${Utils.escape(isPickup ? 'الاستلام من الفرع' : carrier)}<br>
              رقم التتبع: ${Utils.escape(isPickup ? order.no : (ship.tracking || 'يصدر عند تسليم الشحنة'))}<br>
              موعد التوصيل المتوقع: ${Utils.escape(option.eta)}
            </p>
          </div>

          <div class="invoice-box">
            <h4><i class="fas fa-note-sticky"></i> ملاحظات</h4>
            <p>${notes ? Utils.escape(notes) : 'لا توجد ملاحظات مضافة من العميل.'}</p>
            ${pay.method === 'tabby' ? '<p>الدفع مقسّط على 4 دفعات شهرية عبر تابي، والدفعة الأولى مستحقة عند تأكيد الطلب.</p>' : ''}
            ${isPickup ? '<p>يُستلم الطلب من فرع الرياض بعد وصول رسالة الجاهزية، ويُبرز العميل رقم الطلب عند الكاشير.</p>' : ''}
          </div>
        </div>

        <!-- جدول الأصناف -->
        <table class="invoice-table">
          <thead>
            <tr>
              <th class="num">#</th>
              <th>الصنف</th>
              <th class="invoice-hide-mobile">التركيز</th>
              <th class="num">الكمية</th>
              <th class="money">سعر الوحدة</th>
              <th class="money">الإجمالي</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
          <tfoot>
            <tr>
              <td colspan="5"><b>إجمالي قيمة العناصر قبل الخصم</b></td>
              <td class="money"><b>${Utils.price(totals.subtotal, true)}</b></td>
            </tr>
          </tfoot>
        </table>

        <!-- الإجماليات -->
        <div class="invoice-totals">
          <div class="invoice-notes">
            <h4>ملاحظات نظامية على الفاتورة</h4>
            <p>ضريبة القيمة المضافة 15% مشمولة في الإجمالي ومدفوعة إلى الهيئة العامة للزكاة والدخل باسم دار أَرِيج بالعنوان الضريبي أعلاه.</p>
            ${couponLine}
            <p>هذه الفاتورة مبسّطة ولا تُغني عن الفاتورة الضريبية الكاملة عند طلبها لأغراض الاقتضاء.</p>
            <p>يمكن استبدال الأصناف المُغلّفة بمكانها أو إرجاعها خلال 14 يوماً من الاستلام وفق سياسة الدار.</p>
          </div>
          <div class="invoice-total-box">
            <div class="totals-row">
              <span>المجموع الفرعي</span>
              <span>${Utils.price(totals.subtotal, true)}</span>
            </div>
            ${discountRow}
            <div class="totals-row${totals.shipping ? '' : ' free'}">
              <span>${Utils.escape(option.costLabel)}</span>
              <span>${totals.shipping ? Utils.price(totals.shipping, true) : 'مجاني'}</span>
            </div>
            <div class="totals-row">
              <span>ضريبة القيمة المضافة 15%</span>
              <span>${Utils.price(totals.vat, true)}</span>
            </div>
            <div class="grand">
              <span>الإجمالي النهائي شامل الضريبة</span>
              <b>${Utils.price(totals.total, true)}</b>
            </div>
          </div>
        </div>

        <!-- التذييل -->
        <div class="invoice-foot">
          <div class="qr-stamp">فاتورة إلكترونية معتمدة — قابلة للتحقق برقم الطلب</div>
          <p class="thanks">شكراً لثقتك بدار أَرِيج</p>
          <p>لأي استفسار عن هذه الفاتورة تواصل معنا على 920001234 أو care@areej.sa، من السبت إلى الخميس بين 9 صباحاً و10 مساءً.</p>
          <p>رقم الطلب للتتبع: <b>${Utils.escape(order.no)}</b> — أدخله في صفحة تتبّع الطلب لمعرفته مكان شحنتك لحظة بلحظة.</p>
          <p>سياسة الإرجاع: خلال 14 يوماً من الاستلام بشرط بقاء الغلاف الأصلي سليماً، ويُحتسب الاسترداد بنفس وسيلة الدفع خلال 5 أيام عمل.</p>
        </div>
      </div>`;
  }
};

window.Checkout = Checkout;

document.addEventListener('DOMContentLoaded', () => Checkout.init());
