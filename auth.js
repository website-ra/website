const Auth = {
  DEMO: {
    name: 'نورة',
    email: 'demo@areej.sa',
    phone: '0500000000',
    password: 'Areej2026'
  },

  KEYS: {
    remember: 'remember_email'
  },

  init() {
    this.seedDemoUser();
    const page = document.body.dataset.page;
    if (page === 'login') this.initLogin();
    if (page === 'register') this.initRegister();
  },

  encode(pass) {
    return btoa(unescape(encodeURIComponent(pass)));
  },

  seedDemoUser() {
    const users = Store.users();
    if (Array.isArray(users) && users.length) return; 
    Store.write('users', [{
      id: 'u-demo-0001',
      name: this.DEMO.name,
      email: this.DEMO.email,
      phone: this.DEMO.phone,
      password: this.encode(this.DEMO.password),
      city: 'الرياض',
      address: 'حي الملقا، بوليفار الملك عبدالعزيز، الرياض 13564',
      createdAt: new Date(Date.now() - 96 * 24 * 3600000).toISOString()
    }]);
  },

  initLogin() {
    const form = document.getElementById('login-form');
    if (!form) return;

    if (Store.isLoggedIn()) { location.replace('account.html'); return; }

    Validate.bind(form);
    this.bindToggles(form);
    this.bindForget(form);

    const remembered = Store.read(this.KEYS.remember, '');
    const email = form.querySelector('[name="email"]');
    const remember = form.querySelector('[name="remember"]');
    if (remembered && email) {
      email.value = remembered;
      if (remember) remember.checked = true;
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      this.handleLogin(form);
    });

    form.addEventListener('input', () => this.clearError('login-error'));

    const fillBtn = document.getElementById('fill-demo');
    if (fillBtn) fillBtn.addEventListener('click', () => this.fillDemo(form));
  },

  fillDemo(form) {
    const email = form.querySelector('[name="email"]');
    const pass = form.querySelector('[name="password"]');
    if (email) email.value = this.DEMO.email;
    if (pass) pass.value = this.DEMO.password;
    this.clearError('login-error');
    Main.toast('تمت تعبئة بيانات الحساب التجريبي، اضغط «دخول»', 'info');
  },

  handleLogin(form) {
    if (!Validate.run(form)) return;
    const data = Validate.values(form);
    const result = Store.login({ email: data.email, password: data.password });

    if (!result.ok) {
      this.showError('login-error', result.message);
      const pass = form.querySelector('[name="password"]');
      if (pass) pass.focus();
      return;
    }

    if (data.remember) Store.write(this.KEYS.remember, String(data.email).trim().toLowerCase());
    else Store.drop(this.KEYS.remember);

    Main.updateCounts();
    Main.toast(`أهلاً بعودتك يا ${result.user.name.split(' ')[0]}`, 'success');
    this.goAfterAuth();
  },

  bindForget(form) {
    const btn = document.getElementById('forgot-pass');
    const hint = document.getElementById('forgot-hint');
    if (!btn || !hint) return;
    btn.addEventListener('click', () => {
      const email = (form.querySelector('[name="email"]')?.value || '').trim();
      const target = hint.querySelector('[data-forgot-mail]');
      if (target) {
        target.textContent = Validate.email(email) ? email : 'بريدك المسجّل';
        target.dir = 'ltr';
      }
      hint.classList.remove('hidden');
      hint.classList.add('fade-in');
      Main.toast('هذه نسخة تجريبية: رابط الاستعادة يُرسَل للبريد لا للمتصفح', 'info');
    });
  },

  initRegister() {
    const form = document.getElementById('register-form');
    if (!form) return;

    if (Store.isLoggedIn()) { location.replace('account.html'); return; }

    Validate.bind(form);
    this.bindToggles(form);

    const pass = form.querySelector('[name="password"]');
    if (pass) {
      pass.addEventListener('input', () => {
        this.strengthMeter(pass.value);
        this.clearError('register-error');
      });
      this.strengthMeter('');
    }

    form.addEventListener('submit', e => {
      e.preventDefault();
      this.handleRegister(form);
    });
    form.addEventListener('input', () => this.clearError('register-error'));
  },

  bindToggles(form) {
    form.querySelectorAll('.toggle-pass').forEach(btn => {
      btn.addEventListener('click', () => this.togglePassword(btn));
    });
  },

  togglePassword(btn) {
    const input = document.querySelector(btn.dataset.target);
    if (!input) return;
    const revealed = input.type === 'text';
    input.type = revealed ? 'password' : 'text';
    const icon = btn.querySelector('i');
    if (icon) icon.className = revealed ? 'fas fa-eye' : 'fas fa-eye-slash';
    btn.setAttribute('aria-pressed', String(!revealed));
    btn.setAttribute('aria-label', revealed ? 'إظهار كلمة المرور' : 'إخفاء كلمة المرور');
    btn.title = revealed ? 'إظهار كلمة المرور' : 'إخفاء كلمة المرور';
  },

  strengthMeter(value) {
    const box = document.getElementById('pass-strength');
    const label = document.getElementById('pass-strength-label');
    const score = Validate.strengthScore(value || '');
    const labels = [
      'أدخل كلمة مرور لا تقل عن 8 أحرف',
      'ضعيفة — أضِف أرقاماً وأحرفاً كبيرة',
      'متوسطة — مزيج الحروف والأرقام جيد',
      'جيدة — أضِف رمزاً خاصاً لتصبح قوية',
      'قوية — كلمات المرور هكذا تُحمي حسابك'
    ];
    if (box) box.className = `pass-strength${score ? ` s${score}` : ''}`;
    if (label) label.textContent = labels[score];
  },

  showError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = `<i class="fas fa-circle-exclamation"></i> ${Utils.escape(message)}`;
    el.classList.add('show');
    Main.toast(message, 'error');
  },

  clearError(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.remove('show');
    el.textContent = '';
  },

  handleRegister(form) {
    if (!Validate.run(form)) return;
    const data = Validate.values(form);

    const result = Store.register({
      name: data.fullName,
      email: data.email,
      phone: data.phone,
      password: data.password
    });

    if (!result.ok) {
      this.showError('register-error', result.message);
      const email = form.querySelector('[name="email"]');
      if (email) email.focus();
      return;
    }

    Store.drop(this.KEYS.remember);
    Main.bumpCounts();
    Main.toast(`تم إنشاء حسابك يا ${result.user.name.split(' ')[0]}، أهلاً بك في دار أَرِيج`, 'success');
    this.goAfterAuth();
  },

  goAfterAuth() {
    const raw = Utils.query('redirect');
    let target = 'account.html';
    if (raw) {
      const external = /^https?:\/\//i.test(raw) && !raw.startsWith(location.origin);
      const unsafe = /^(data|javascript|vbscript):/i.test(raw);
      if (!external && !unsafe) target = raw;
    }
    setTimeout(() => { location.href = target; }, 750);
  }
};

window.Auth = Auth;

document.addEventListener('DOMContentLoaded', () => Auth.init());
