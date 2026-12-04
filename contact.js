const Contact = {
  ADDRESS: 'بوليفار الملك عبدالعزيز، حي الملقا، الرياض 13564، المملكة العربية السعودية',
  PHONE: '920001234',
  WHATSAPP: '966500000000',
  MAX_RECENT: 6,

  init() {
    const form = document.getElementById('contact-form');
    if (form) this.bindForm(form);

    document.querySelectorAll('[data-copy-address]').forEach(btn => {
      btn.addEventListener('click', () => {
        const text = btn.dataset.copyAddress || this.ADDRESS;
        this.copy(text, 'تم نسخ العنوان إلى الحافظة', 'تعذّر نسخ العنوان، انسخه من النص يدويّاً');
      });
    });

    const again = document.querySelector('[data-contact-again]');
    if (again) again.addEventListener('click', () => this.showForm(form));

    this.renderRecent();
  },

  bindForm(form) {
    if (window.Validate) Validate.bind(form);

    const message = document.getElementById('message');
    const counter = document.getElementById('message-count');
    if (message && counter) {
      const sync = () => { counter.textContent = String(message.value.trim().length); };
      message.addEventListener('input', sync);
      message.addEventListener('blur', sync);
      sync();
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!window.Validate || !Validate.run(form)) return; 

      const values = Validate.values(form);
      const subjectField = form.querySelector('#subject');
      const subjectLabel = subjectField && subjectField.selectedIndex > 0
        ? subjectField.options[subjectField.selectedIndex].text
        : values.subject;

      const saved = Store.saveContact({
        name: String(values.name || '').trim(),
        email: String(values.email || '').trim().toLowerCase(),
        phone: String(values.phone || '').trim(),
        subject: subjectLabel || 'غير محدد',
        message: String(values.message || '').trim(),
        consent: true,
        channel: 'نموذج الموقع'
      });

      Main.toast('وصلت رسالتك — رقم التذكرة ' + saved.ticket, 'success');
      this.showSuccess(saved);
      this.renderRecent();
    });
  },

  showSuccess(record) {
    const card = document.getElementById('contact-success');
    if (!card) return;

    const fields = {
      'success-ticket': record.ticket,
      'success-name': record.name,
      'success-email': record.email,
      'success-phone': record.phone || 'لم يُذكر جوال',
      'success-subject': record.subject,
      'success-message': record.message,
      'success-date': Utils.date(record.at, true)
    };
    Object.keys(fields).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = fields[id]; 
    });

    card.classList.remove('hidden');
    card.classList.add('fade-in');
    const formCard = document.getElementById('contact-form-card');
    if (formCard) formCard.classList.add('hidden');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  },

  showForm(form) {
    const card = document.getElementById('contact-success');
    if (card) card.classList.add('hidden');

    if (form) {
      if (window.Validate) Validate.reset(form);
      const counter = document.getElementById('message-count');
      if (counter) counter.textContent = '0';
      const formCard = document.getElementById('contact-form-card');
      if (formCard) {
        formCard.classList.remove('hidden');
        formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      const name = document.getElementById('name');
      if (name) setTimeout(() => name.focus({ preventScroll: true }), 400);
    }
    this.renderRecent();
  },

  renderRecent() {
    const list = document.getElementById('contact-recent-list');
    if (!list) return;

    const items = Store.contacts().slice(0, this.MAX_RECENT);
    list.textContent = '';

    if (!items.length) {
      const hint = document.createElement('p');
      hint.className = 'field-hint';
      hint.textContent = 'لا توجد مراسلات محفوظة على هذا الجهاز بعد؛ أول رسالة ترسلها ستظهر هنا برقم تذكرتها.';
      list.appendChild(hint);
      return;
    }

    items.forEach(item => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = item.ticket + ' • ' + item.subject + ' • ' + Utils.date(item.at);
      chip.title = 'نسخ رقم التذكرة ' + item.ticket;
      chip.addEventListener('click', () => this.copy(item.ticket, 'تم نسخ رقم التذكرة ' + item.ticket, 'تعذّر نسخ رقم التذكرة'));
      list.appendChild(chip);
    });
  },

  copy(text, okMsg, failMsg) {
    const done = () => Main.toast(okMsg, 'success');
    const fail = () => Main.toast(failMsg, 'warning');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => this.copyFallback(text, done, fail));
      return;
    }
    this.copyFallback(text, done, fail);
  },

  copyFallback(text, done, fail) {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', 'readonly');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(area);
      ok ? done() : fail();
    } catch (err) {
      fail();
    }
  }
};

const FAQ = {
  groups: [],
  items: [],

  init() {
    const panels = document.getElementById('faq-panels');
    if (!panels) return;

    this.groups = Array.from(panels.querySelectorAll('.faq-group'));
    this.items = Array.from(panels.querySelectorAll('.faq-item'));
    this.items.forEach(item => {
      item.dataset.text = this.normalize(
        (item.querySelector('.faq-question')?.textContent || '') + ' ' +
        (item.querySelector('.faq-answer-inner')?.textContent || '')
      );
    });

    this.bindAccordion();
    this.bindNav();
    this.bindSearch();
    this.openFromHash();
    this.bindHashChanges();
    this.setResults(this.items.length, '');
  },

  normalize(str) {
    return String(str)
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/[^\p{L}\p{N}\s.%,+\-/]/gu, ' ')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();
  },

  bindAccordion() {
    const panels = document.getElementById('faq-panels');
    if (!panels) return;

    panels.addEventListener('click', e => {
      const question = e.target.closest('.faq-question');
      if (!question) return;
      const item = question.closest('.faq-item');
      if (!item) return;
      this.toggle(item, !item.classList.contains('open'));
    });
  },

  setOpen(item, open) {
    item.classList.toggle('open', open);
    const btn = item.querySelector('.faq-question');
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  },

  toggle(item, open) {
    const group = item.closest('.faq-group');
    if (group && open) {
      group.querySelectorAll('.faq-item.open').forEach(other => {
        if (other !== item) this.setOpen(other, false);
      });
    }
    this.setOpen(item, open);
  },

  bindNav() {
    const nav = document.querySelector('.faq-nav');
    if (!nav) return;

    nav.querySelectorAll('[data-faq-target]').forEach(btn => {
      btn.addEventListener('click', () => this.goTo(btn.dataset.faqTarget, btn));
    });
  },

  setActive(target) {
    const nav = document.querySelector('.faq-nav');
    if (!nav) return;
    nav.querySelectorAll('[data-faq-target]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.faqTarget === target);
    });
  },

  scrollTo(el) {
    if (!el) return;
    const navbar = document.getElementById('navbar');
    const offset = (navbar ? navbar.offsetHeight : 64) + 24;
    const top = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  },

  goTo(groupId, btn) {
    const group = document.getElementById(groupId);
    if (!group) return;
    this.setActive(groupId);
    if (!btn) btn = group;
    this.scrollTo(group);
  },

  openFromHash() {
    const raw = decodeURIComponent(location.hash || '').replace('#', '');
    if (!raw) return;

    const group = this.groups.find(g => g.id === raw);
    if (group) {
      this.setActive(group.id);
      this.scrollTo(group);
      const first = group.querySelector('.faq-item');
      if (first) this.setOpen(first, true);
      return;
    }

    const item = this.items.find(i => i.id === raw);
    if (item) {
      const owner = item.closest('.faq-group');
      if (owner) this.setActive(owner.id);
      this.scrollTo(item);
      this.setOpen(item, true);
    }
  },

  bindHashChanges() {
    window.addEventListener('hashchange', () => {
      document.querySelectorAll('.faq-item.open').forEach(item => this.setOpen(item, false));
      this.openFromHash();
    });
  },

  bindSearch() {
    const input = document.getElementById('faq-search-input');
    if (!input) return;

    const run = () => this.search(input.value);
    const debounced = window.Utils ? Utils.debounce(run, 180) : run;

    input.addEventListener('input', debounced);
    input.addEventListener('search', debounced); 
    input.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const first = this.items.find(i => !i.classList.contains('hidden'));
      if (first) { this.setOpen(first, true); this.scrollTo(first); }
    });
    input.addEventListener('keyup', e => { if (e.key === 'Escape') { input.value = ''; run(); } });
  },

  search(query) {
    const q = this.normalize(query);
    let visible = 0;

    this.items.forEach(item => {
      const match = !q || item.dataset.text.indexOf(q) !== -1;
      item.classList.toggle('hidden', !match);
      if (match) visible++;
      if (!match) this.setOpen(item, false); 
    });

    this.groups.forEach(group => {
      const has = group.querySelectorAll('.faq-item:not(.hidden)').length > 0;
      group.classList.toggle('hidden', !has);
    });

    this.setResults(visible, q ? query.trim() : '');
    this.toggleNoResults(visible === 0);

    if (!q && this.groups.length) this.setActive(this.groups[0].id);
  },

  setResults(count, query) {
    const line = document.getElementById('faq-results');
    if (!line) return;
    if (query) {
      line.textContent = '';
      const total = document.createElement('span');
      total.textContent = 'عدد النتائج المطابقة لـ «' + query + '»: ';
      const strong = document.createElement('strong');
      strong.textContent = String(count);
      line.appendChild(total);
      line.appendChild(strong);
      const tail = document.createElement('span');
      tail.textContent = count ? ' من أصل ' + this.items.length + ' سؤالاً.' : ' — جرّب كلمة أخرى مثل: شحن، إرجاع، تابي، تركيز.';
      line.appendChild(tail);
      return;
    }
    line.textContent = 'كل الأسئلة معروضة (' + this.items.length + ' سؤالاً في ' + this.groups.length + ' أقسام).';
  },

  toggleNoResults(empty) {
    const box = document.getElementById('faq-no-results');
    if (!box) return;

    if (!empty) { box.classList.add('hidden'); box.textContent = ''; return; }

    box.classList.remove('hidden');
    if (box.childElementCount) return; 

    const state = window.Main
      ? Main.emptyState({
        icon: 'fa-magnifying-glass',
        title: 'لا نتائج مطابقة',
        text: 'لم نجد سؤالاً يطابق كلماتك. اكتب سؤالك في نموذج التواصل وسيرد عليك فريق العناية بالعملاء خلال يوم عمل واحد برقم تذكرة.',
        action: { href: 'contact.html', label: 'اسأل فريق الدار', icon: 'fa-envelope', class: 'btn-primary' }
      })
      : '<div class="empty-state"><h3>لا نتائج مطابقة</h3><p>جرّب كلمة أخرى أو تواصل معنا.</p></div>';
    box.innerHTML = state;
  }
};

document.addEventListener('DOMContentLoaded', () => {
  if (window.Contact) Contact.init();
  if (window.FAQ) FAQ.init();
});

window.Contact = Contact;
window.FAQ = FAQ;
