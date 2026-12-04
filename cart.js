if (!window.Storage) window.Storage = function Storage() {};
if (typeof window.Storage.isFavorite !== 'function') {
  window.Storage.isFavorite = id => Store.isFavorite(id);
}

window.Cart = {
  items: [],

  init() {
    if (!document.getElementById('cart-items')) return;
    this.bind();
    this.render();
    Main.updateCounts();
    Main.initReveal();
  },

  refresh() {
    if (!document.getElementById('cart-items')) return;
    this.render();
  },

  totals() {
    const subtotal = Store.cartSubtotal();
    const discount = Store.discountAmount();
    const hasItems = this.items.length > 0;
    const shipping = hasItems ? Store.shippingCost('standard') : 0;
    const t = Utils.totals({ subtotal, discount, shipping });
    t.count = Store.cartCount();
    t.lines = this.items.length;
    t.coupon = Store.coupon();
    return t;
  },

  render() {
    this.items = Store.cart();
    this.renderList();
    this.renderSummary();
    this.renderSuggestions();
  },

  renderList() {
    const box = document.getElementById('cart-items');
    const empty = document.getElementById('cart-empty');
    const clearBtn = document.getElementById('cart-clear-all');

    if (!this.items.length) {
      box.innerHTML = '';
      empty.classList.remove('hidden');
      empty.innerHTML = Main.emptyState({
        icon: 'fa-basket-shopping',
        title: 'سلتك فارغة',
        text: 'لم تختر أي عطر بعد. تصفّح تشكيلة دار أَرِيج لتجد التوقيع العطري المناسب لك، وكل الأسعار معروضة شاملة ضريبة القيمة المضافة.',
        action: { href: 'shop.html', label: 'ابدأ التسوق الآن', icon: 'fa-store', class: 'btn-primary' }
      });
      clearBtn.classList.add('hidden');
      document.getElementById('cart-clear-confirm').classList.add('hidden');
      document.getElementById('cart-panel-count').textContent = '0';
      document.getElementById('cart-hero-desc').textContent = 'سلتك فارغة الآن — ابدأ من المتجر وستُحفظ اختياراتك على هذا الجهاز.';
      return;
    }

    empty.classList.add('hidden');
    empty.innerHTML = '';
    clearBtn.classList.remove('hidden');
    document.getElementById('cart-panel-count').textContent = `${Store.cartCount()} قطعة`;
    box.innerHTML = this.items.map(item => this.rowHTML(item)).join('');
  },

  rowHTML(item) {
    const line = Utils.price(item.price * item.qty, true);
    const unit = Utils.price(item.price, true);
    const href = `product-details.html?id=${item.id}`;
    return `
      <div class="cart-item" data-key="${item.key}" role="listitem">
        <div class="cart-item-img">
          <a href="${href}" aria-label="فتح تفاصيل ${Utils.escape(item.name)}">
            <img src="${Main.asset(item.image)}" alt="عطر ${Utils.escape(item.name)} في سلة التسوق" loading="lazy">
          </a>
        </div>

        <div class="cart-item-info">
          <h4><a href="${href}">${Utils.escape(item.name)}</a></h4>
          <div class="cart-item-meta">
            <span><i class="fas fa-ruler-vertical"></i> ${item.sizeMl} مل</span>
            <span><i class="fas fa-flask"></i> ${Utils.escape(item.concentration || '')}</span>
            <span><i class="fas fa-layer-group"></i> ${Utils.escape(item.category || '')}</span>
          </div>
          <div class="cart-item-actions">
            <div class="cart-qty">
              <button type="button" data-dec="${item.key}" aria-label="إنقاص كمية ${Utils.escape(item.name)}"><i class="fas fa-minus"></i></button>
              <input type="text" inputmode="numeric" autocomplete="off" value="${item.qty}"
                     class="cart-qty-input" aria-label="كمية ${Utils.escape(item.name)}">
              <button type="button" data-inc="${item.key}" aria-label="زيادة كمية ${Utils.escape(item.name)}"><i class="fas fa-plus"></i></button>
            </div>
            <button type="button" class="link-danger" data-remove="${item.key}">
              <i class="fas fa-trash-can"></i> إزالة
            </button>
          </div>
        </div>

        <div class="cart-item-side">
          <div class="cart-item-price">${line}<small>${unit} للقطعة</small></div>
        </div>
      </div>`;
  },

  renderSummary() {
    const t = this.totals();
    const empty = !this.items.length;
    const coupon = t.coupon;

    document.getElementById('cart-hero-desc').textContent = empty
      ? 'سلتك فارغة الآن — ابدأ من المتجر وستُحفظ اختياراتك على هذا الجهاز.'
      : `في سلتك ${t.count} قطعة من ${t.lines} ${t.lines === 1 ? 'منتج' : 'منتجات'} بقيمة ${Utils.price(t.subtotal, true)} — الشحن مجاني فوق ${Utils.price(Utils.FREE_SHIPPING_AT, true)}.`;

    document.getElementById('sum-sub').textContent = empty
      ? 'أضف عطراً لتبدأ حساب الملخص.'
      : `${t.lines} ${t.lines === 1 ? 'سطر' : 'سطور'} • التوصيل القياسي 2 - 4 أيام عمل`;

    const net = Math.max(0, t.subtotal - t.discount);
    const note = document.getElementById('fs-note');
    const bar = document.getElementById('fs-bar');
    const remaining = Math.max(0, Math.round((Utils.FREE_SHIPPING_AT - net) * 100) / 100);

    if (empty) {
      note.innerHTML = `الشحن <strong>مجاني</strong> للطلبات فوق ${Utils.price(Utils.FREE_SHIPPING_AT, true)}.`;
      bar.style.width = '0%';
    } else if (coupon && coupon.type === 'shipping') {
      note.innerHTML = `<i class="fas fa-gift"></i> كود <strong>${Utils.escape(coupon.code)}</strong> يُفعّل الشحن المجاني لهذا الطلب.`;
      bar.style.width = '100%';
    } else if (remaining > 0) {
      note.innerHTML = `أضف <strong>${Utils.price(remaining, true)}</strong> للحصول على شحن مجاني داخل السعودية.`;
      bar.style.width = `${Math.min(100, Math.round(net / Utils.FREE_SHIPPING_AT * 100))}%`;
    } else {
      note.innerHTML = `<i class="fas fa-circle-check"></i> تأهّل طلبك للشحن <strong>المجاني</strong>.`;
      bar.style.width = '100%';
    }

    document.getElementById('t-subtotal').textContent = Utils.price(t.subtotal, true);

    const discRow = document.getElementById('t-discount-row');
    discRow.classList.toggle('hidden', !(coupon && t.discount > 0));
    if (coupon && t.discount > 0) {
      document.getElementById('t-coupon-code').textContent = `(${Utils.escape(coupon.code)})`;
      document.getElementById('t-discount').textContent = `- ${Utils.price(t.discount, true)}`;
    }

    const shipRow = document.getElementById('t-shipping-row');
    const shipEl = document.getElementById('t-shipping');
    shipRow.classList.toggle('free', t.shipping === 0 && !empty);
    shipEl.innerHTML = empty
      ? '—'
      : (t.shipping === 0
          ? '<i class="fas fa-circle-check"></i> مجاني'
          : Utils.price(t.shipping, true));

    document.getElementById('t-vat').textContent = Utils.price(t.vat, true);
    document.getElementById('t-total').textContent = Utils.price(t.total, true);

    const applied = document.getElementById('coupon-applied');
    const appliedLabel = document.getElementById('coupon-label');
    if (coupon) {
      applied.classList.remove('hidden');
      appliedLabel.textContent = `${coupon.code} — ${coupon.label}`;
      document.getElementById('coupon-form').classList.add('hidden');
    } else {
      applied.classList.add('hidden');
      document.getElementById('coupon-form').classList.remove('hidden');
      document.getElementById('coupon-input').value = '';
    }

    const btn = document.getElementById('go-checkout');
    btn.disabled = empty;
    btn.innerHTML = empty
      ? '<i class="fas fa-basket-shopping"></i> السلة فارغة'
      : `<i class="fas fa-lock"></i> متابعة الدفع • ${Utils.price(t.total, true)}`;
    btn.setAttribute('aria-disabled', String(empty));
  },

  renderSuggestions() {
    const inCart = this.items.map(i => Number(i.id));
    const picks = Products.getBestSellers(8).filter(p => !inCart.includes(p.id)).slice(0, 4);
    const wrap = document.getElementById('cart-suggest-wrap');
    if (!picks.length) { wrap.classList.add('hidden'); return; }
    wrap.classList.remove('hidden');
    document.getElementById('cart-suggest').innerHTML = picks.map(p => Products.renderCard(p)).join('');
  },

  rowEl(key) {
    return document.querySelector(`.cart-item[data-key="${String(key).replace(/"/g, '')}"]`);
  },

  setQty(key, qty) {
    const items = Store.setQty(key, qty);
    const hit = items.find(i => i.key === key);
    const row = this.rowEl(key);
    if (row && hit) {
      const input = row.querySelector('.cart-qty-input');
      if (input) input.value = hit.qty;
      const priceEl = row.querySelector('.cart-item-price');
      if (priceEl) {
        priceEl.innerHTML = `${Utils.price(hit.price * hit.qty, true)}<small>${Utils.price(hit.price, true)} للقطعة</small>`;
      }
    }
    document.getElementById('cart-panel-count').textContent = `${Store.cartCount()} قطعة`;
    this.renderSummary();
    Main.bumpCounts();
  },

  remove(key) {
    const row = this.rowEl(key);
    const name = row ? (row.querySelector('.cart-item-info h4') || {}).textContent : '';
    if (row) row.classList.add('removing');

    setTimeout(() => {
      Store.removeItem(key);
      this.render();
      Main.bumpCounts();
      Main.toast(name ? `أُزيل «${name}» من السلة` : 'أُزيل العنصر من السلة', 'info');
    }, 280);
  },

  clearAll() {
    Store.clearCart();
    this.hideConfirm();
    this.render();
    Main.bumpCounts();
    Main.toast('تم تفريغ سلة التسوق بالكامل', 'warning');
  },

  showConfirm() { document.getElementById('cart-clear-confirm').classList.remove('hidden'); },
  hideConfirm() { document.getElementById('cart-clear-confirm').classList.add('hidden'); },

  applyCoupon(raw) {
    const code = String(raw || '').trim().toUpperCase();
    const input = document.getElementById('coupon-input');

    if (!code) {
      Main.toast('اكتب كود الخصم أولاً', 'warning');
      input.focus();
      return;
    }

    const result = Store.setCoupon(code);
    if (result === false) {
      input.classList.add('is-invalid');
      Main.toast(`الكود «${code}» غير صحيح أو منتهي الصلاحية`, 'error');
      return;
    }

    input.classList.remove('is-invalid');
    Main.toast(`تم تطبيق ${result.label}`, 'success');
    this.renderSummary();
    Main.bumpCounts();
  },

  removeCoupon() {
    Store.setCoupon(null);
    this.renderSummary();
    Main.toast('أُزيل كود الخصم من السلة', 'info');
  },

  bind() {
    const box = document.getElementById('cart-items');

    box.addEventListener('click', e => {
      const inc = e.target.closest('[data-inc]');
      const dec = e.target.closest('[data-dec]');
      const del = e.target.closest('[data-remove]');

      if (inc) {
        const item = this.items.find(i => i.key === inc.dataset.inc);
        if (item) this.setQty(item.key, item.qty + 1);
        return;
      }
      if (dec) {
        const item = this.items.find(i => i.key === dec.dataset.dec);
        if (item) this.setQty(item.key, item.qty - 1);
        return;
      }
      if (del) {
        this.remove(del.dataset.remove);
      }
    });

    box.addEventListener('input', e => {
      const input = e.target.closest('.cart-qty-input');
      if (!input) return;
      input.value = input.value.replace(/\D/g, '').slice(0, 2);
    });
    box.addEventListener('change', e => {
      const row = e.target.closest('.cart-item');
      const input = e.target.closest('.cart-qty-input');
      if (!row || !input) return;
      const qty = Math.round(Number(input.value));
      this.setQty(row.dataset.key, Number.isNaN(qty) ? 1 : qty);
    });
    box.addEventListener('blur', e => {
      const row = e.target.closest('.cart-item');
      const input = e.target.closest('.cart-qty-input');
      if (!row || !input) return;
      const qty = Math.round(Number(input.value));
      this.setQty(row.dataset.key, Number.isNaN(qty) ? 1 : qty);
    }, true);

    document.getElementById('cart-clear-all').addEventListener('click', () => this.showConfirm());
    document.getElementById('cart-clear-yes').addEventListener('click', () => this.clearAll());
    document.getElementById('cart-clear-no').addEventListener('click', () => this.hideConfirm());

    document.getElementById('coupon-form').addEventListener('submit', e => {
      e.preventDefault();
      this.applyCoupon(document.getElementById('coupon-input').value);
    });
    document.getElementById('coupon-input').addEventListener('input', e => {
      e.target.classList.remove('is-invalid');
      e.target.value = e.target.value.toUpperCase();
    });
    document.getElementById('coupon-remove').addEventListener('click', () => this.removeCoupon());

    document.getElementById('checkout-gate').addEventListener('click', () => {
      if (!Store.cart().length) {
        Main.toast('سلتك فارغة — أضف عطراً واحداً على الأقل قبل إتمام الدفع', 'warning');
        document.getElementById('cart-empty').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      location.href = 'checkout.html';
    });
  }
};

document.addEventListener('DOMContentLoaded', () => {
  Cart.init();
});
