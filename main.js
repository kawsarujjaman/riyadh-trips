/**
 * RihlaTours — Premium Travel Landing Page
 * assets/js/main.js
 * Vanilla JavaScript — No dependencies
 */

'use strict';

/* ============================================================
   UTILITY HELPERS
============================================================ */
const $ = (selector, ctx = document) => ctx.querySelector(selector);
const $$ = (selector, ctx = document) => [...ctx.querySelectorAll(selector)];

/* ============================================================
   1. NAVBAR — Scroll behaviour
============================================================ */
(function initNavbar() {
  const nav = $('#mainNav');
  if (!nav) return;

  const handleScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 60);
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Run on load

  // Close mobile menu on link click
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const menu = $('#navMenu');
      if (menu && menu.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getInstance(menu);
        if (bsCollapse) bsCollapse.hide();
      }
    });
  });
})();

/* ============================================================
   2. COUNTDOWN TIMER
============================================================ */
(function initCountdown() {
  const dDays  = $('#timer-days');
  const dHours = $('#timer-hours');
  const dMins  = $('#timer-mins');
  const dSecs  = $('#timer-secs');
  if (!dDays) return;

  // Target: 7 days from first load (stored in sessionStorage)
  let targetKey = 'rihla_timer_target';
  let target = sessionStorage.getItem(targetKey);
  if (!target) {
    const t = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    target = t.toISOString();
    sessionStorage.setItem(targetKey, target);
  }
  const targetDate = new Date(target);

  const pad = n => String(n).padStart(2, '0');

  const tick = () => {
    const now  = Date.now();
    const diff = targetDate - now;

    if (diff <= 0) {
      dDays.textContent = dHours.textContent = dMins.textContent = dSecs.textContent = '00';
      return;
    }

    const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins  = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs  = Math.floor((diff % (1000 * 60)) / 1000);

    dDays.textContent  = pad(days);
    dHours.textContent = pad(hours);
    dMins.textContent  = pad(mins);
    dSecs.textContent  = pad(secs);
  };

  tick();
  setInterval(tick, 1000);
})();

/* ============================================================
   3. SCROLL ANIMATIONS (Intersection Observer)
============================================================ */
(function initScrollAnimations() {
  const elements = $$('[data-animate]');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const delay = el.dataset.delay ? parseInt(el.dataset.delay, 10) : 0;
      setTimeout(() => el.classList.add('animated'), delay);
      observer.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  elements.forEach(el => observer.observe(el));
})();

/* ============================================================
   4. FLOATING BOOK NOW BUTTON (show after scroll)
============================================================ */
(function initFabBook() {
  const fab = $('#fabBook');
  if (!fab) return;

  const hero = $('#hero');
  const heroBottom = () => hero ? hero.offsetTop + hero.offsetHeight : 600;

  const toggle = () => {
    fab.classList.toggle('show', window.scrollY > heroBottom());
    fab.setAttribute('aria-hidden', String(window.scrollY <= heroBottom()));
  };

  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
})();

/* ============================================================
   5. LIVE BOOKING NOTIFICATIONS
============================================================ */
(function initLiveNotifications() {
  const notif  = $('#liveNotification');
  if (!notif) return;

  const people = [
    { name: 'Ahmed', city: 'Riyadh',   pkg: 'AlUla Tour' },
    { name: 'Sara',  city: 'Jeddah',   pkg: 'Jeddah Escape' },
    { name: 'Omar',  city: 'Dammam',   pkg: 'International Package' },
    { name: 'Lina',  city: 'Mecca',    pkg: 'Abha Mountain Trip' },
    { name: 'Faisal',city: 'Medina',   pkg: 'Riyadh Heritage Tour' },
    { name: 'Nora',  city: 'Taif',     pkg: 'Taif Rose Package' },
    { name: 'Khalid',city: 'Khobar',   pkg: 'Eid Family Bundle' },
    { name: 'Hana',  city: 'Abha',     pkg: 'AlUla Tour' },
  ];

  const times = [
    'just now', '1 minute ago', '2 minutes ago', '3 minutes ago', '5 minutes ago'
  ];

  let idx = 0;

  const show = () => {
    const p    = people[idx % people.length];
    const t    = times[Math.floor(Math.random() * times.length)];
    const text = notif.querySelector('.notif-text');
    if (text) {
      text.innerHTML = `<strong>${p.name}</strong> from ${p.city} booked <em>${p.pkg}</em> <span class="notif-badge">✓ ${t}</span>`;
    }
    notif.classList.add('show');
    idx++;

    setTimeout(() => notif.classList.remove('show'), 4000);
  };

  // First show after 4 seconds, then every 9 seconds
  setTimeout(() => {
    show();
    setInterval(show, 9000);
  }, 4000);
})();

/* ============================================================
   6. SCARCITY BOOKING COUNTER (animated count)
============================================================ */
(function initScarcityCounter() {
  const el = $('#bookingCount');
  if (!el) return;
  let count = 23;
  // Randomly increment by 1 every 20-45 seconds
  const bump = () => {
    count++;
    el.textContent = count;
  };
  const randInterval = () => (Math.random() * 25000) + 20000;
  const loop = () => { bump(); setTimeout(loop, randInterval()); };
  setTimeout(loop, randInterval());
})();

/* ============================================================
   7. EXIT INTENT POPUP
============================================================ */
(function initExitPopup() {
  const popup     = $('#exitPopup');
  const closeBtn  = $('#popupClose');
  const popupForm = $('#popupForm');
  if (!popup) return;

  let shown = false;
  const sessionKey = 'rihla_popup_shown';

  const showPopup = () => {
    if (shown || sessionStorage.getItem(sessionKey)) return;
    shown = true;
    popup.hidden = false;
    requestAnimationFrame(() => popup.classList.add('active'));
    sessionStorage.setItem(sessionKey, '1');
  };

  const hidePopup = () => {
    popup.classList.remove('active');
    setTimeout(() => { popup.hidden = true; }, 300);
  };

  // Exit intent on desktop
  document.addEventListener('mouseleave', (e) => {
    if (e.clientY < 5) showPopup();
  });

  // Mobile: show after 30 seconds of inactivity
  let mobileTimer = setTimeout(() => showPopup(), 30000);
  document.addEventListener('touchstart', () => {
    clearTimeout(mobileTimer);
    mobileTimer = setTimeout(() => showPopup(), 30000);
  }, { passive: true });

  // Close on button
  closeBtn?.addEventListener('click', hidePopup);

  // Close on overlay click
  popup.addEventListener('click', (e) => {
    if (e.target === popup) hidePopup();
  });

  // ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hidePopup();
  });

  // Popup form submit
  popupForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    hidePopup();
    // Show success toast
    showToast('🎉 Your discount code RIHLA15 has been sent to WhatsApp!', 'success');
  });
})();

/* ============================================================
   8. BOOKING FORM — Validation & Thank You Modal
============================================================ */
(function initBookingForm() {
  const form    = $('#bookingForm');
  const submitBtn = $('#formSubmitBtn');
  if (!form) return;

  const refPrefixes = ['RIHLA', 'SAU', 'KSA', 'GOLD'];

  const generateRef = () => {
    const prefix = refPrefixes[Math.floor(Math.random() * refPrefixes.length)];
    const num    = Math.floor(Math.random() * 9000) + 1000;
    return `${prefix}-2025-${num}`;
  };

  const setLoading = (loading) => {
    const text    = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.btn-loading');
    if (loading) {
      text.classList.add('d-none');
      spinner.classList.remove('d-none');
      submitBtn.disabled = true;
    } else {
      text.classList.remove('d-none');
      spinner.classList.add('d-none');
      submitBtn.disabled = false;
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!form.checkValidity()) {
      form.classList.add('was-validated');
      // Scroll to first invalid field
      const invalid = form.querySelector(':invalid');
      if (invalid) invalid.focus();
      return;
    }

    setLoading(true);

    // Simulate network request
    setTimeout(() => {
      setLoading(false);
      form.reset();
      form.classList.remove('was-validated');

      // Update booking reference
      const refEl = $('#bookingRef');
      if (refEl) refEl.textContent = generateRef();

      // Show thank you modal
      const modal = new bootstrap.Modal('#thankYouModal');
      modal.show();
    }, 1800);
  });

  // Live validation
  $$('.form-control, .form-select', form).forEach(field => {
    field.addEventListener('blur', () => {
      if (!field.value.trim()) {
        field.classList.add('is-invalid');
        field.classList.remove('is-valid');
      } else {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
      }
    });
    field.addEventListener('input', () => {
      field.classList.remove('is-invalid');
    });
  });
})();

/* ============================================================
   9. LANGUAGE SWITCHER (EN ↔ AR)
============================================================ */
(function initLanguageSwitcher() {
  const btn   = $('#langSwitcher');
  const label = $('#langLabel');
  if (!btn || !label) return;

  let isArabic = false;

  const translations = {
    en: {
      langLabel: 'العربية',
      heroEyebrow: "Saudi Arabia's #1 Travel Platform",
      heroHeadline: 'Discover the Golden Kingdom Like Never Before',
      heroSub: 'Handcrafted luxury travel experiences across Saudi Arabia.',
      bookNow: 'Book Your Trip',
      whatsapp: 'WhatsApp Us',
    },
    ar: {
      langLabel: 'English',
      heroEyebrow: 'منصة السفر رقم 1 في المملكة',
      heroHeadline: 'اكتشف المملكة الذهبية كما لم تفعل من قبل',
      heroSub: 'تجارب سفر فاخرة مصممة يدويًا في جميع أنحاء المملكة العربية السعودية.',
      bookNow: 'احجز رحلتك',
      whatsapp: 'تواصل عبر واتساب',
    }
  };

  btn.addEventListener('click', () => {
    isArabic = !isArabic;
    const lang = isArabic ? 'ar' : 'en';
    const t    = translations[lang];

    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', isArabic ? 'rtl' : 'ltr');

    label.textContent = t.langLabel;

    // Update hero text
    const eyebrow  = $('.hero-eyebrow');
    const sub      = $('.hero-sub');

    if (eyebrow) eyebrow.lastChild.textContent = t.heroEyebrow;
    if (sub)     sub.textContent = t.heroSub;

    // Update CTA buttons text (preserve icons)
    $$('.hero-cta-primary').forEach(b => {
      b.innerHTML = `<i class="bi bi-calendar3"></i> ${t.bookNow}`;
    });
  });
})();

/* ============================================================
   10. SMOOTH SCROLL for anchor links
============================================================ */
(function initSmoothScroll() {
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80; // navbar height
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
})();

/* ============================================================
   11. LAZY LOADING for background images
============================================================ */
(function initLazyBg() {
  // All elements with background-image inline styles
  const cards = $$('.dest-card-img, .offer-img, .hero-img-layer');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Already loaded via inline style; just ensure transition
          entry.target.style.transition = 'opacity 0.5s ease';
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '100px' });

    cards.forEach(c => observer.observe(c));
  }
})();

/* ============================================================
   12. TOAST NOTIFICATION HELPER
============================================================ */
function showToast(message, type = 'info') {
  const toastContainer = (() => {
    let el = $('#toastContainer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toastContainer';
      Object.assign(el.style, {
        position: 'fixed',
        top: '90px',
        right: '24px',
        zIndex: '3000',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxWidth: '320px'
      });
      document.body.appendChild(el);
    }
    return el;
  })();

  const colors = {
    success: '#1da851',
    info:    '#1a3a5c',
    error:   '#c53030'
  };

  const toast = document.createElement('div');
  Object.assign(toast.style, {
    background: colors[type] || colors.info,
    color: '#fff',
    padding: '14px 20px',
    borderRadius: '10px',
    fontSize: '0.875rem',
    fontWeight: '500',
    lineHeight: '1.5',
    boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
    opacity: '0',
    transform: 'translateX(40px)',
    transition: 'opacity 0.3s ease, transform 0.3s ease',
    cursor: 'pointer'
  });
  toast.setAttribute('role', 'alert');
  toast.textContent = message;
  toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(0)';
    });
  });

  const remove = () => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    setTimeout(() => toast.remove(), 300);
  };

  toast.addEventListener('click', remove);
  setTimeout(remove, 4500);
}

/* ============================================================
   13. DESTINATION CARD TILT EFFECT (subtle 3D hover)
============================================================ */
(function initCardTilt() {
  $$('.dest-card, .offer-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.width  / 2;
      const cy     = rect.height / 2;
      const dx     = (e.clientX - rect.left - cx) / cx;
      const dy     = (e.clientY - rect.top  - cy) / cy;
      const tiltX  = dy * -4;
      const tiltY  = dx *  4;
      card.style.transform = `translateY(-8px) perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease, box-shadow 0.35s ease';
      setTimeout(() => { card.style.transition = ''; }, 400);
    });
  });
})();

/* ============================================================
   14. ACTIVE NAV LINK on scroll (Spy)
============================================================ */
(function initScrollSpy() {
  const sections = $$('section[id]');
  const navLinks = $$('#navMenu .nav-link');
  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.remove('active'));
      const active = navLinks.find(l => l.getAttribute('href') === `#${entry.target.id}`);
      if (active) active.classList.add('active');
    });
  }, { rootMargin: '-30% 0px -60% 0px' });

  sections.forEach(s => observer.observe(s));
})();

/* ============================================================
   15. HERO PARALLAX (subtle)
============================================================ */
(function initHeroParallax() {
  const layer = $('.hero-img-layer');
  if (!layer || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const update = () => {
    if (window.scrollY > window.innerHeight) return;
    layer.style.transform = `scale(1.05) translateY(${window.scrollY * 0.18}px)`;
  };

  window.addEventListener('scroll', update, { passive: true });
})();

/* ============================================================
   16. SET MIN DATE on date input (today)
============================================================ */
(function initDateMin() {
  const dateInput = $('#fieldDate');
  if (!dateInput) return;
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
})();

/* ============================================================
   INIT LOG
============================================================ */
console.log('%c🌟 RihlaTours %c— Premium Saudi Travel Platform loaded', 
  'color:#c9a84c;font-weight:bold;font-size:14px;', 
  'color:#0b1f3a;font-size:12px;');
