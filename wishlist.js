const Wishlist = {
  els: {},

  init() {
    const grid = document.getElementById('wishlist-grid');
    if (!grid) return;

    const byId = name => document.getElementById(name);
    this.els = {
      section: byId('wishlist-section'),
      grid: grid,
      empty: byId('wishlist-empty'),
      summary: byId('wishlist-summary'),
      moveAll: byId('wl-move-all'),
      askClear: byId('wl-clear'),
      confirm: byId('wishlist-confirm'),
      confirmCount: byId('confirm-count'),
      stats: {
        count: byId('wl-count'),
        value: byId('wl-value'),
        stock: byId('wl-stock'),
        top: byId('wl-top')
      },
      suggestSection: byId('wishlist-suggest'),
      suggestGrid: byId('suggest-grid')
    };

    this.bindEvents();
    this.render();
  },

  items() {
    return Store.wishlist()
      .map(entry => Products.getById(entry.id))
      .filter(product => !!product);
  },

  render() {
    const list = this.items();

    this.renderGrid(list);
    this.renderStats(list);
    this.renderSummary(list);
    this.renderSuggestions(list);

    const has = list.length > 0;
    this.els.moveAll.disabled = !has;
    this.els.askClear.disabled = !has;
    this.els.confirmCount.textContent = String(list.length);
    if (!has) this.cancelClear();
  },

  refresh() {
    if (!this.els.grid) return;
    this.render();
  },

  renderGrid(list) {
    const { grid, empty } = this.els;

    if (!list.length) {
      grid.innerHTML = '';
      grid.classList.add('hidden');
      empty.innerHTML = Main.emptyState({
        icon: 'fa-heart',
        title: 'قائمة المفضلة فارغة الآن',
        text: 'اضغط أيقونة القلب في أي بطاقة عطر ليحفظ هنا، وتعود إليه في أي وقت حتى بعد إغلاق المتصفح.'
      });

      const actions = document.createElement('div');
      actions.className = 'flex flex-center wrap';
      actions.innerHTML = `
        <a href="shop.html" class="btn btn-primary btn-sm"><i class="fas fa-store"></i> تصفّح المتجر</a>
        <a href="shop.html?category=رجالي" class="btn btn-outline-ink btn-sm"><i class="fas fa-mars-stroke-right"></i> عطور رجالية</a>
        <a href="shop.html?category=نسائي" class="btn btn-outline-ink btn-sm"><i class="fas fa-venus"></i> عطور نسائية</a>
        <a href="shop.html?category=للجنسين" class="btn btn-outline-ink btn-sm"><i class="fas fa-circle-half-stroke"></i> للجنسين</a>
        <a href="shop.html?category=فاخر" class="btn btn-outline-ink btn-sm"><i class="fas fa-gem"></i> المجموعة الفاخرة</a>`;
      empty.firstElementChild.appendChild(actions);
      return;
    }

    empty.innerHTML = '';
    grid.classList.remove('hidden');
    grid.innerHTML = list.map(product => Products.renderCard(product)).join('');

    grid.querySelectorAll('.product-card').forEach((card, index) => {
      card.style.animationDelay = `${Math.min(index, 8) * 45}ms`;
      const info = card.querySelector('.product-info');
      if (!info) return;

      const row = document.createElement('div');
      row.className = 'flex gap-8 wrap mt-1';
      row.innerHTML = `
        <button type="button" class="btn btn-primary btn-sm btn-add-cart" data-add="${card.dataset.id}">
          <i class="fas fa-shopping-bag"></i> أضف للسلة
        </button>
        <button type="button" class="btn btn-outline-ink btn-sm grow" data-remove="${card.dataset.id}">
          <i class="fas fa-circle-xmark"></i> إزالة من المفضلة
        </button>`;
      info.appendChild(row);
    });
  },

  renderStats(list) {
    const set = (node, value) => { if (node) node.textContent = value; };
    const value = list.reduce((sum, product) => sum + product.price, 0);
    const top = list.slice().sort((a, b) => b.rating - a.rating)[0];

    set(this.els.stats.count, list.length);
    set(this.els.stats.value, Utils.price(value));
    set(this.els.stats.stock, list.filter(product => product.inStock).length);
    set(this.els.stats.top, top ? top.name : '—');
  },

  renderSummary(list) {
    const total = list.reduce((sum, product) => sum + product.price, 0);

    if (!list.length) {
      this.els.summary.innerHTML = 'قائمة المفضلة فارغة حتى الآن — <strong>0</strong> عطراً محفوظاً.';
      return;
    }

    const remaining = Utils.FREE_SHIPPING_AT - total;
    const shippingHint = remaining > 0
      ? ` وأضف ${Utils.price(remaining)} ر.س لتصل إلى الشحن المجاني`
      : ' — قيمة مؤهلة للشحن المجاني داخل السعودية';

    this.els.summary.innerHTML = `لديك <strong>${list.length}</strong> عطراً بقيمة ${Utils.price(total)} ر.س${shippingHint}.`;
  },

  renderSuggestions(list) {
    const saved = list.map(product => product.id);
    const picks = Products.getBestSellers(8)
      .filter(product => !saved.includes(product.id))
      .slice(0, 4);

    if (!picks.length) {
      this.els.suggestSection.classList.add('hidden');
      return;
    }
    this.els.suggestSection.classList.remove('hidden');
    this.els.suggestGrid.innerHTML = picks.map(product => Products.renderCard(product)).join('');
  },

  moveAll() {
    const list = this.items();
    if (!list.length) {
      Main.toast('لا يوجد عطر يُنقل إلى السلة', 'warning');
      return;
    }

    list.forEach(product => Store.addToCart(product, { qty: 1 }));
    Store.clearWishlist();
    Main.bumpCounts();
    this.cancelClear();
    this.render();
    Main.toast(`نُقل ${list.length} عطراً إلى سلة التسوق — تابع الدفع من صفحة السلة`, 'success');
  },

  askClear() {
    if (!this.items().length) return;
    this.els.confirm.classList.remove('hidden');
    this.els.confirm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    Main.toast('اضغط «نعم، أفرغ القائمة» لإتمام التفريغ', 'warning');
  },

  cancelClear() {
    this.els.confirm.classList.add('hidden');
  },

  confirmClear() {
    const count = this.items().length;
    Store.clearWishlist();
    Main.updateCounts();
    this.cancelClear();
    this.render();
    Main.toast(`أُفرغت قائمة المفضلة (${count} عطراً)`, 'info');
  },

  removeOne(id) {
    const product = Products.getById(id);
    if (!product) return;
    if (Store.isFavorite(product.id)) Store.toggleFavorite(product.id);

    Main.updateCounts();
    this.render();
    Main.toast(`أُزيل «${product.name}» من قائمة المفضلة`, 'info');
  },

  bindEvents() {
    this.els.section.addEventListener('click', e => {
      const remove = e.target.closest('[data-remove]');
      if (remove) {
        e.preventDefault();
        this.removeOne(remove.dataset.remove);
        return;
      }

      const action = e.target.closest('[data-action]');
      if (!action) return;
      e.preventDefault();

      if (action.dataset.action === 'move-all') this.moveAll();
      if (action.dataset.action === 'ask-clear') this.askClear();
      if (action.dataset.action === 'confirm-clear') this.confirmClear();
      if (action.dataset.action === 'cancel-clear') this.cancelClear();
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') this.cancelClear();
    });
  }
};

window.Wishlist = Wishlist;

document.addEventListener('DOMContentLoaded', () => Wishlist.init());
