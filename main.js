// ====================================
// THEME TOGGLE (Dark / Light Mode)
// ====================================
const themeToggle = document.getElementById('themeToggle');
let savedTheme = 'light';
try {
  const storedTheme = localStorage.getItem('theme');
  if (storedTheme === 'dark' || storedTheme === 'light') savedTheme = storedTheme;
} catch (_) {}
document.documentElement.setAttribute('data-theme', savedTheme);
if (themeToggle) {
  themeToggle.setAttribute('aria-pressed', String(savedTheme === 'dark'));
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    themeToggle.setAttribute('aria-pressed', String(next === 'dark'));
    try { localStorage.setItem('theme', next); } catch (_) {}
  });
}

// ====================================
// NAV SCROLL EFFECT
// ====================================
const nav = document.getElementById('nav');
if (nav) {
  const updateNav = () => nav.classList.toggle('scrolled', window.scrollY > 20);
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });
}

// ====================================
// MOBILE MENU
// ====================================
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
const setMobileMenu = open => {
  if (!hamburger || !mobileMenu) return;
  mobileMenu.style.display = open ? 'flex' : 'none';
  hamburger.setAttribute('aria-expanded', String(open));
};
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => setMobileMenu(hamburger.getAttribute('aria-expanded') !== 'true'));
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMobileMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && hamburger.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
      hamburger.focus();
    }
  });
  const desktopQuery = window.matchMedia('(min-width: 769px)');
  const closeMenuOnDesktop = event => { if (event.matches) setMobileMenu(false); };
  if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', closeMenuOnDesktop);
  else if (desktopQuery.addListener) desktopQuery.addListener(closeMenuOnDesktop);
}

// ====================================
// SCROLL ANIMATIONS
// ====================================
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const animatedElements = document.querySelectorAll('[data-anim]');
if (prefersReducedMotion || !('IntersectionObserver' in window)) {
  animatedElements.forEach(el => el.classList.add('visible'));
} else {
  const observer = new IntersectionObserver(entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = Math.min(i * 60, 300) + 'ms';
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  animatedElements.forEach(el => observer.observe(el));
}

// ====================================
// ANIMATED COUNTERS
// ====================================
function animateCounter(el, target, decimals = 0, duration = 1800) {
  if (prefersReducedMotion) {
    el.textContent = decimals > 0 ? target.toFixed(decimals) : String(Math.floor(target));
    return;
  }
  const start = performance.now();
  const update = time => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    el.textContent = decimals > 0 ? value.toFixed(decimals) : String(Math.floor(value));
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}
const counterElements = document.querySelectorAll('[data-count]');
if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = Number.parseFloat(el.dataset.count);
        if (Number.isFinite(target)) animateCounter(el, target, target % 1 !== 0 ? 2 : 0);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counterElements.forEach(el => counterObserver.observe(el));
} else {
  counterElements.forEach(el => {
    const target = Number.parseFloat(el.dataset.count);
    if (Number.isFinite(target)) animateCounter(el, target, target % 1 !== 0 ? 2 : 0);
  });
}

// ====================================
// CONTACT FORM (Formspree)
// ====================================
async function handleSubmit(event) {
  event.preventDefault();
  const form = document.getElementById('contactForm');
  const btn = document.getElementById('submitBtn');
  const btnText = document.getElementById('btnText');
  const successMsg = document.getElementById('formSuccess');
  const errorMsg = document.getElementById('formError');
  if (!form || !btn || !btnText) return;

  btn.disabled = true;
  btn.setAttribute('aria-busy', 'true');
  btnText.textContent = 'Sending…';
  if (successMsg) successMsg.style.display = 'none';
  if (errorMsg) errorMsg.style.display = 'none';

  const formData = {
    name: document.getElementById('name')?.value.trim() || '',
    email: document.getElementById('email')?.value.trim() || '',
    subject: document.getElementById('subject')?.value.trim() || '',
    message: document.getElementById('message')?.value.trim() || ''
  };
  try {
    const response = await fetch('https://formspree.io/f/xdavkpnp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(formData)
    });
    if (!response.ok) throw new Error('Message could not be sent');
    if (successMsg) successMsg.style.display = 'block';
    form.reset();
    btnText.textContent = 'Message Sent!';
    window.setTimeout(() => { btnText.textContent = 'Send Message'; }, 3500);
  } catch (_) {
    if (errorMsg) errorMsg.style.display = 'block';
    btnText.textContent = 'Send Message';
  } finally {
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
  }
}

// ====================================
// ACTIVE NAV HIGHLIGHT
// ====================================
const sections = document.querySelectorAll('section[id], header[id]');
const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
if ('IntersectionObserver' in window && navLinks.length) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.style.color = link.getAttribute('href') === `#${id}` ? 'var(--accent)' : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -50%' });
  sections.forEach(section => sectionObserver.observe(section));
}

// ====================================
// GALLERY LIGHTBOX
// ====================================
document.querySelectorAll('.gallery-item').forEach(item => {
  item.setAttribute('tabindex', '0');
  item.setAttribute('role', 'button');
  const galleryImage = item.querySelector('img');
  if (galleryImage) item.setAttribute('aria-label', 'Open image: ' + (galleryImage.alt || 'Gallery photo'));
  item.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      item.click();
    }
  });
  item.addEventListener('click', () => {
    const sourceImage = item.querySelector('img');
    if (!sourceImage) return;
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;padding:24px;cursor:zoom-out;';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', sourceImage.alt || 'Expanded gallery image');
    overlay.setAttribute('tabindex', '-1');
    const image = document.createElement('img');
    image.src = sourceImage.currentSrc || sourceImage.src;
    image.alt = sourceImage.alt || 'Expanded gallery image';
    image.style.cssText = 'max-width:90vw;max-height:90vh;width:auto;height:auto;border-radius:12px;box-shadow:0 32px 80px rgba(0,0,0,.5);';
    overlay.appendChild(image);
    const closeLightbox = () => {
      overlay.remove();
      item.focus();
      document.removeEventListener('keydown', onLightboxKeydown);
    };
    const onLightboxKeydown = event => { if (event.key === 'Escape') closeLightbox(); };
    overlay.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', onLightboxKeydown);
    document.body.appendChild(overlay);
    overlay.focus();
  });
});
