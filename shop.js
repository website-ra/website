const Shop = {
  STORE_KEY: 'shop_filters',
  bounds: { min: PRICE_BOUNDS.min, max: PRICE_BOUNDS.max },
  total: Products.getAll().length,
  els: {},
  state: {},
  firstPaint: true,

  SORTS: ['popular', 'newest', 'price-asc', 'price-desc', 'rating', 'name'],
  VIEWS: ['grid', 'list'],
  RATINGS: [
    { value: 0, icon: 'fa-layer-group', label: 'كل التقييمات' },
    { value: 4.5, icon: 'fa-star', label: '4.5 وأعلى' },
    { value: 4, icon: 'fa-star', label: '4.0 وأعلى' },
    { value: 3.5, icon: 'fa-star-half-stroke', label: '3.5 وأعلى' }
  ],
  CONC_NAMES: {
    'EDP': 'أو دو بارفان',
    'EDT': 'أو دو تواليت',
    'Extrait': 'إكسترا دو بارفان',
    'EDP Intense': 'بارفان إنتنس'
  },
  FACET_FIELD: { category: 'category', family: 'family', concentration: 'concentrationCode' },

  defaults() {
    return {
      search: '',
      categories: [],
      families: [],
      concentrations: [],
      priceMin: this.bounds.min,
      priceMax: this.bounds.max,
      rating: 0,
      inStock: false,
      sort: 'popular',
      view: 'grid'
    };
  },

  init() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    this.cache();
    this.buildFilters();
    this.state = this.readState();
    this.renderStats();
    this.syncControls();
    this.bindEvents();

    grid.innerHTML = Products.renderSkeletons(8);
    this.els.results.textContent = 'جارٍ تجهيز المجموعة…';

    setTimeout(() => {
      this.firstPaint = false;
      this.render();
    }, 420);
  },

  cache() {
    const byId = name => document.getElementById(name);
    this.els = {
      filters: byId('filters-card'),
      filtersClear: byId('filters-clear'),
      filtersToggle: byId('shop-filters-toggle'),
      catBox: byId('filter-categories'),
      famBox: byId('filter-families'),
      concBox: byId('filter-concentrations'),
      ratingBox: byId('filter-rating'),
      stock: byId('filter-stock'),
      countStock: byId('count-stock'),
      priceMinInput: byId('price-min-input'),
      priceMaxInput: byId('price-max-input'),
      priceMinRange: byId('price-min-range'),
      priceMaxRange: byId('price-max-range'),
      priceFill: byId('price-fill'),
      priceBounds: byId('price-bounds'),
      search: byId('shop-search'),
      sort: byId('shop-sort'),
      results: byId('shop-results'),
      active: byId('active-filters'),
      grid: byId('products-grid'),
      empty: byId('shop-empty'),
      stats: {
        total: byId('stat-total'),
        categories: byId('stat-categories'),
        families: byId('stat-families'),
        cheapest: byId('stat-cheapest')
      }
    };
  },

  buildFilters() {
    const { min, max } = this.bounds;

    this.els.catBox.innerHTML = CATEGORIES.map(cat => `
      <label class="filter-option">
        <input type="checkbox" data-facet="category" value="${Utils.escape(cat)}">
        <span>${Utils.escape(cat)}</span>
        <span class="count" data-count="category:${Utils.escape(cat)}">0</span>
      </label>`).join('');

    this.els.concBox.innerHTML = CONCENTRATIONS.map(code => `
      <label class="filter-option">
        <input type="checkbox" data-facet="concentration" value="${Utils.escape(code)}">
        <span>${Utils.escape(code)} <span class="text-muted">— ${Utils.escape(this.CONC_NAMES[code] || 'تركيز')}</span></span>
        <span class="count" data-count="concentration:${Utils.escape(code)}">0</span>
      </label>`).join('');

    this.els.famBox.innerHTML = FAMILIES.map(family => `
      <button type="button" class="chip" data-facet="family" data-value="${Utils.escape(family)}">
        ${Utils.escape(family)} <span class="chip-count" data-count="family:${Utils.escape(family)}">0</span>
      </button>`).join('');

    this.els.ratingBox.innerHTML = this.RATINGS.map(rate => `
      <button type="button" class="chip" data-facet="rating" data-value="${rate.value}">
        <i class="fas ${rate.icon}"></i> ${rate.label}
      </button>`).join('');

    [this.els.priceMinInput, this.els.priceMaxInput, this.els.priceMinRange, this.els.priceMaxRange]
      .forEach(el => { el.min = min; el.max = max; el.step = 10; });
    this.els.priceBounds.textContent = `${min} — ${max}`;
  },

  readState() {
    let state = { ...this.defaults(), ...this.sanitize(Store.read(this.STORE_KEY, null)) };

    const params = new URLSearchParams(location.search);
    const shared = ['search', 'q', 'category', 'categories', 'families', 'family',
      'concentration', 'concentrations', 'price', 'min', 'max', 'rating', 'stock']
      .some(key => params.get(key));

    if (shared) state = this.defaults();

    const query = params.get('search') || params.get('q');
    if (query) state.search = query.trim().slice(0, 60);

    state.categories = this.pick(params.get('category') || params.get('categories'), CATEGORIES, state.categories);
    state.families = this.pick(params.get('families') || params.get('family'), FAMILIES, state.families);

    const conc = params.get('concentration') || params.get('concentrations');
    if (conc) state.concentrations = this.pick(conc, CONCENTRATIONS, []);

    const price = params.get('price');
    if (price) {
      const parts = String(price).split(/[-–]/).map(v => Number(v));
      const clamped = this.clampPrice(parts[0], parts[1]);
      if (clamped) { state.priceMin = clamped[0]; state.priceMax = clamped[1]; }
    } else {
      const clamped = this.clampPrice(
        params.get('min') ? Number(params.get('min')) : state.priceMin,
        params.get('max') ? Number(params.get('max')) : state.priceMax
      );
      if (clamped) { state.priceMin = clamped[0]; state.priceMax = clamped[1]; }
    }

    const rating = params.get('rating');
    if (rating !== null && this.RATINGS.some(r => String(r.value) === rating)) state.rating = Number(rating);

    const stock = params.get('stock');
    if (stock !== null) state.inStock = ['1', 'true', 'yes', 'متوفر'].includes(stock.trim().toLowerCase());

    const sort = params.get('sort');
    if (sort && this.SORTS.includes(sort)) state.sort = sort;

    const view = params.get('view');
    if (view && this.VIEWS.includes(view)) state.view = view;

    return state;
  },
  sanitize(raw) {
    if (!raw || typeof raw !== 'object') return {};
    const clean = {};

    if (typeof raw.search === 'string') clean.search = raw.search.slice(0, 60);
    clean.categories = this.pick(null, CATEGORIES, raw.categories);
    clean.families = this.pick(null, FAMILIES, raw.families);
    clean.concentrations = this.pick(null, CONCENTRATIONS, raw.concentrations);

    const clamped = this.clampPrice(Number(raw.priceMin), Number(raw.priceMax));
    if (clamped) { clean.priceMin = clamped[0]; clean.priceMax = clamped[1]; }

    if (this.RATINGS.some(r => r.value === Number(raw.rating))) clean.rating = Number(raw.rating);
    if (typeof raw.inStock === 'boolean') clean.inStock = raw.inStock;
    if (this.SORTS.includes(raw.sort)) clean.sort = raw.sort;
    if (this.VIEWS.includes(raw.view)) clean.view = raw.view;

    return clean;
  },

  pick(raw, allowed, fallback) {
    const source = raw ? String(raw).split(',') : (Array.isArray(fallback) ? fallback : []);
    const list = source.map(value => String(value).trim()).filter(value => allowed.includes(value));
    return [...new Set(list)];
  },

  clampPrice(lo, hi) {
    const { min, max } = this.bounds;
    const a = Number.isFinite(lo) ? lo : null;
    const b = Number.isFinite(hi) ? hi : null;
    if (a === null && b === null) return null;

    const low = Math.min(max, Math.max(min, a === null ? min : a));
    const high = Math.min(max, Math.max(min, b === null ? max : b));
    return low > high ? [high, low] : [low, high];
  },

  isDefaultPrice() {
    return this.state.priceMin === this.bounds.min && this.state.priceMax === this.bounds.max;
  },

  apply(patch) {
    Object.assign(this.state, patch || {});
    this.persist();
    this.syncUrl();
    this.syncControls();
    this.render();
  },

  toggleValue(facet, value) {
    const key = this.stateKey(facet);
    const list = [...this.state[key]];
    const idx = list.indexOf(value);
    if (idx >= 0) list.splice(idx, 1); else list.push(value);
    this.apply({ [key]: list });
  },

  stateKey(facet) {
    if (facet === 'category') return 'categories';
    if (facet === 'family') return 'families';
    return 'concentrations';
  },

  removeFacet(facet, value) {
    if (facet === 'search') return this.apply({ search: '' });
    if (facet === 'price') return this.apply({ priceMin: this.bounds.min, priceMax: this.bounds.max });
    if (facet === 'rating') return this.apply({ rating: 0 });
    if (facet === 'stock') return this.apply({ inStock: false });

    const key = this.stateKey(facet);
    return this.apply({ [key]: this.state[key].filter(item => item !== value) });
  },

  clearAll() {
    this.state = { ...this.defaults(), sort: this.state.sort, view: this.state.view };
    this.persist();
    this.syncUrl();
    this.syncControls();
    this.render();
    Main.toast('تم مسح كل الفلاتر، المجموعة كاملة أمامك', 'info');
  },

  norm(text) {
    return String(text == null ? '' : text)
      .toLowerCase()
      .replace(/[ً-ْـ]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ئ/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim();
  },

  haystack(product) {
    const notes = product.notes || {};
    return [
      product.name, product.category, product.family, product.shortDesc,
      product.description, product.concentration, product.concentrationCode,
      product.ingredients, product.gender, product.badge,
      (product.tags || []).join(' '),
      (notes.top || []).join(' '), (notes.heart || []).join(' '), (notes.base || []).join(' ')
    ].join(' ');
  },

  matches(product, skip) {
    const s = this.state;

    if (skip !== 'search' && s.search && !this.norm(this.haystack(product)).includes(this.norm(s.search))) return false;
    if (skip !== 'category' && s.categories.length && !s.categories.includes(product.category)) return false;
    if (skip !== 'family' && s.families.length && !s.families.includes(product.family)) return false;
    if (skip !== 'concentration' && s.concentrations.length && !s.concentrations.includes(product.concentrationCode)) return false;
    if (skip !== 'price' && (product.price < s.priceMin || product.price > s.priceMax)) return false;
    if (skip !== 'rating' && s.rating && product.rating < s.rating) return false;
    if (skip !== 'stock' && s.inStock && !product.inStock) return false;

    return true;
  },

  visible() {
    return Products.sort(Products.getAll().filter(product => this.matches(product)), this.state.sort);
  },

  countFor(facet, value) {
    const field = this.FACET_FIELD[facet];
    return Products.getAll().filter(product => this.matches(product, facet) && product[field] === value).length;
  },

  render() {
    if (this.firstPaint) return;
    const list = this.visible();
    this.renderCounts();
    this.renderActive();
    this.renderResults(list);
    this.renderSummary(list.length);
  },

  renderResults(list) {
    const { grid, empty } = this.els;

    if (!list.length) {
      grid.innerHTML = '';
      grid.classList.add('hidden');
      empty.innerHTML = Main.emptyState({
        icon: 'fa-magnifying-glass',
        title: 'لا يوجد عطر يطابق هذه الاختيارات',
        text: 'وسّع نطاق السعر أو أزِل بعض العائلات العطرية، أو ابدأ من جديد لتصفح المجموعة كاملة.'
      });

      const row = document.createElement('div');
      row.className = 'flex flex-center wrap';
      row.innerHTML = `
        <button type="button" class="btn btn-primary btn-sm" data-clear-all="true">
          <i class="fas fa-xmark"></i> مسح كل الفلاتر
        </button>
        <a href="shop.html?category=فاخر" class="btn btn-outline-ink btn-sm">
          <i class="fas fa-gem"></i> تصفّح المجموعة الفاخرة
        </a>`;
      empty.firstElementChild.appendChild(row);
      return;
    }

    empty.innerHTML = '';
    grid.classList.remove('hidden');
    grid.innerHTML = list.map(product => Products.renderCard(product)).join('');
    grid.querySelectorAll('.product-card').forEach((card, index) => {
      card.style.animationDelay = `${Math.min(index, 8) * 45}ms`;
    });
  },

  renderSummary(count) {
    const s = this.state;
    const bits = [`<strong>${count}</strong> من ${this.total} عطراً`];

    if (s.search) bits.push(`بحث: «${Utils.escape(s.search)}»`);
    if (s.categories.length) bits.push(`التصنيف: ${s.categories.map(cat => Utils.escape(cat)).join(' + ')}`);
    if (s.concentrations.length) {
      bits.push(`التركيز: ${s.concentrations.map(code => Utils.escape(this.CONC_NAMES[code] || code)).join(' + ')}`);
    }
    const option = this.els.sort.options[this.els.sort.selectedIndex];
    bits.push(`الترتيب: ${Utils.escape(option ? option.text : this.els.sort.value)}`);

    this.els.results.innerHTML = bits.join(' · ');
  },

  renderCounts() {
    this.els.filters.querySelectorAll('[data-count]').forEach(node => {
      const [facet, value] = String(node.dataset.count).split(':');
      node.textContent = this.countFor(facet, value);
    });
    this.els.countStock.textContent = Products.getAll()
      .filter(product => this.matches(product, 'stock') && product.inStock).length;
  },

  renderActive() {
    const s = this.state;
    const tags = [];
    const tag = (facet, value, label) => `
      <span class="filter-tag">
        ${label}
        <button type="button" data-facet="${facet}" data-value="${Utils.escape(value == null ? '' : value)}"
                aria-label="إزالة الفلتر"><i class="fas fa-xmark"></i></button>
      </span>`;

    if (s.search) tags.push(tag('search', '', `بحث: «${Utils.escape(s.search)}»`));
    s.categories.forEach(cat => tags.push(tag('category', cat, `تصنيف: ${Utils.escape(cat)}`)));
    s.families.forEach(family => tags.push(tag('family', family, `عائلة: ${Utils.escape(family)}`)));
    s.concentrations.forEach(code => tags.push(tag('concentration', code,
      `تركيز: ${Utils.escape(this.CONC_NAMES[code] || code)}`)));
    if (!this.isDefaultPrice()) {
      tags.push(tag('price', '', `السعر: ${Utils.price(s.priceMin)} — ${Utils.price(s.priceMax)} ر.س`));
    }
    if (s.rating) tags.push(tag('rating', s.rating, `تقييم ${s.rating} وأعلى`));
    if (s.inStock) tags.push(tag('stock', '', 'متوفر في المخزون'));

    if (!tags.length) {
      this.els.active.innerHTML = '';
      return;
    }
    tags.push('<button type="button" class="btn btn-link" data-clear-all="true"><i class="fas fa-rotate-left"></i> مسح كل الفلاتر</button>');
    this.els.active.innerHTML = tags.join('');
  },

  renderStats() {
    const set = (node, value) => { if (node) node.textContent = value; };
    set(this.els.stats.total, this.total);
    set(this.els.stats.categories, CATEGORIES.length);
    set(this.els.stats.families, FAMILIES.length);
    set(this.els.stats.cheapest, Utils.price(Products.getCheapest()));
  },

  syncControls() {
    const s = this.state;

    this.els.filters.querySelectorAll('input[data-facet]').forEach(input => {
      const list = input.dataset.facet === 'category' ? s.categories : s.concentrations;
      input.checked = list.includes(input.value);
    });
    this.els.stock.checked = !!s.inStock;

    this.els.filters.querySelectorAll('.chip[data-facet]').forEach(chip => {
      if (chip.dataset.facet === 'family') chip.classList.toggle('active', s.families.includes(chip.dataset.value));
      if (chip.dataset.facet === 'rating') chip.classList.toggle('active', String(s.rating) === chip.dataset.value);
    });

    if (document.activeElement !== this.els.search) this.els.search.value = s.search;
    this.els.sort.value = s.sort;

    this.els.priceMinInput.value = s.priceMin;
    this.els.priceMaxInput.value = s.priceMax;
    this.els.priceMinRange.value = s.priceMin;
    this.els.priceMaxRange.value = s.priceMax;
    this.renderSlider();

    document.querySelectorAll('.view-toggle button').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === s.view);
    });
    this.els.grid.classList.toggle('list-view', s.view === 'list');
  },

  renderSlider() {
    const { min, max } = this.bounds;
    const span = Math.max(1, max - min);
    const from = ((this.state.priceMin - min) / span) * 100;
    const to = ((this.state.priceMax - min) / span) * 100;

    this.els.priceFill.style.insetInlineStart = `${from}%`;
    this.els.priceFill.style.width = `${Math.max(0, to - from)}%`;

    const raised = this.state.priceMin > min + span * 0.5;
    this.els.priceMinRange.style.zIndex = raised ? '5' : '4';
    this.els.priceMaxRange.style.zIndex = raised ? '3' : '4';
  },

  syncUrl() {
    const s = this.state;
    const params = new URLSearchParams();

    if (s.search) params.set('search', s.search);
    if (s.categories.length) params.set('category', s.categories.join(','));
    if (s.families.length) params.set('families', s.families.join(','));
    if (s.concentrations.length) params.set('concentration', s.concentrations.join(','));
    if (!this.isDefaultPrice()) params.set('price', `${s.priceMin}-${s.priceMax}`);
    if (s.rating) params.set('rating', String(s.rating));
    if (s.inStock) params.set('stock', '1');
    if (s.sort !== 'popular') params.set('sort', s.sort);
    if (s.view !== 'grid') params.set('view', s.view);

    const query = params.toString();
    history.replaceState(null, '', `${location.pathname}${query ? `?${query}` : ''}`);
  },

  persist() {
    Store.write(this.STORE_KEY, { ...this.state });
  },

  bindEvents() {
    const searchNow = Utils.debounce(() => {
      const value = this.els.search.value.trim();
      if (value !== this.state.search) this.apply({ search: value });
    }, 280);

    this.els.search.addEventListener('input', searchNow);
    this.els.search.addEventListener('search', searchNow);
    this.els.search.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      this.apply({ search: this.els.search.value.trim() });
    });

    this.els.sort.addEventListener('change', () => this.apply({ sort: this.els.sort.value }));
    document.querySelectorAll('.view-toggle button').forEach(btn => {
      btn.addEventListener('click', () => this.apply({ view: btn.dataset.view }));
    });

    this.els.filters.addEventListener('click', e => {
      const heading = e.target.closest('.filter-group h4');
      if (heading) {
        heading.parentElement.classList.toggle('collapsed');
        return;
      }
      const chip = e.target.closest('.chip[data-facet]');
      if (!chip) return;
      if (chip.dataset.facet === 'rating') this.apply({ rating: Number(chip.dataset.value) });
      else this.toggleValue(chip.dataset.facet, chip.dataset.value);
    });

    this.els.filters.addEventListener('change', e => {
      const box = e.target.closest('input[data-facet]');
      if (box) return this.toggleValue(box.dataset.facet, box.value);
      if (e.target === this.els.stock) return this.apply({ inStock: this.els.stock.checked });
      if (this.isPriceInput(e.target)) return this.readPrice(true);
      return null;
    });

    this.els.filters.addEventListener('input', e => {
      if (e.target === this.els.priceMinRange) return this.slidePrice('min', e.target.value);
      if (e.target === this.els.priceMaxRange) return this.slidePrice('max', e.target.value);
      if (this.isPriceInput(e.target)) return this.readPrice(false);
      return null;
    });

    this.els.filtersClear.addEventListener('click', () => this.clearAll());

    const facetClicks = e => {
      if (e.target.closest('[data-clear-all]')) {
        e.preventDefault();
        this.clearAll();
        return;
      }
      const remove = e.target.closest('.filter-tag button[data-facet]');
      if (remove) this.removeFacet(remove.dataset.facet, remove.dataset.value);
    };
    this.els.active.addEventListener('click', facetClicks);
    this.els.empty.addEventListener('click', facetClicks);

    this.els.filtersToggle.addEventListener('click', () => {
      const opened = this.els.filters.classList.toggle('mobile-open');
      this.els.filtersToggle.setAttribute('aria-expanded', String(opened));
      if (opened) this.els.filters.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    const watchWidth = () => {
      const mobile = window.matchMedia('(max-width: 992px)').matches;
      this.els.filtersToggle.classList.toggle('hidden', !mobile);
      if (!mobile) {
        this.els.filters.classList.remove('mobile-open');
        this.els.filtersToggle.setAttribute('aria-expanded', 'false');
      }
    };
    watchWidth();
    window.addEventListener('resize', Utils.debounce(watchWidth, 150));
  },

  isPriceInput(node) {
    return node === this.els.priceMinInput || node === this.els.priceMaxInput;
  },

  slidePrice(edge, value) {
    const raw = Number(value);
    let low = this.state.priceMin;
    let high = this.state.priceMax;

    if (edge === 'min') low = Math.min(raw, high);
    else high = Math.max(raw, low);

    if (low === this.state.priceMin && high === this.state.priceMax) return;
    this.state.priceMin = low;
    this.state.priceMax = high;
    this.els.priceMinRange.value = low;
    this.els.priceMaxRange.value = high;
    this.els.priceMinInput.value = low;
    this.els.priceMaxInput.value = high;
    this.renderSlider();
    this.commitLater();
  },

  readPrice(final) {
    const rawMin = this.els.priceMinInput.value.trim();
    const rawMax = this.els.priceMaxInput.value.trim();
    if (!rawMin || !rawMax) return;

    const clamped = this.clampPrice(Number(rawMin), Number(rawMax));
    if (!clamped) return;

    if (final) {
      this.els.priceMinInput.value = clamped[0];
      this.els.priceMaxInput.value = clamped[1];
    }
    if (clamped[0] === this.state.priceMin && clamped[1] === this.state.priceMax) return;

    this.state.priceMin = clamped[0];
    this.state.priceMax = clamped[1];
    this.els.priceMinRange.value = clamped[0];
    this.els.priceMaxRange.value = clamped[1];
    this.renderSlider();
    this.commitLater();
  },

  commitPrice() {
    this.persist();
    this.syncUrl();
    this.render();
  }
};

Shop.commitLater = Utils.debounce(() => Shop.commitPrice(), 240);

document.addEventListener('DOMContentLoaded', () => Shop.init());
