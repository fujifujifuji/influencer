/* ============================================
   LUXE MANAGEMENT - script.js
   ============================================ */

'use strict';

/* ---------- Utility ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ---------- DOM Ready ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initParticles();
  initNav();
  initFAQ();
  initBackToTop();
  initCountUp();
});

/* ============================================
   PARTICLES (hero background)
   ============================================ */
function initParticles() {
  const container = $('#particles');
  if (!container) return;

  const canvas = document.createElement('canvas');
  canvas.id = 'particleCanvas';
  container.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let W, H, particles = [], animId;

  const GOLD  = 'rgba(212,168,67,';
  const PINK  = 'rgba(255,107,157,';

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticles() {
    particles = [];
    const count = Math.min(60, Math.floor(W * H / 22000));
    for (let i = 0; i < count; i++) {
      particles.push({
        x:     Math.random() * W,
        y:     Math.random() * H,
        r:     Math.random() * 1.5 + 0.3,
        vx:    (Math.random() - 0.5) * 0.25,
        vy:   -(Math.random() * 0.4 + 0.1),
        alpha: Math.random() * 0.6 + 0.1,
        color: Math.random() > 0.5 ? GOLD : PINK,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.01 + Math.random() * 0.02,
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => {
      p.x  += p.vx;
      p.y  += p.vy;
      p.pulse += p.pulseSpeed;

      if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
      if (p.x < -10) { p.x = W + 10; }
      if (p.x > W + 10) { p.x = -10; }

      const a = p.alpha * (0.7 + 0.3 * Math.sin(p.pulse));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `${p.color}${a.toFixed(2)})`;
      ctx.fill();
    });
    animId = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    resize();
    createParticles();
  });

  resize();
  createParticles();
  draw();

  // Pause when tab hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(animId);
    else draw();
  });
}

/* ============================================
   NAVIGATION — scroll effect + hamburger
   ============================================ */
function initNav() {
  const header    = $('#header');
  const hamburger = $('#hamburger');
  const navMenu   = $('#navMenu');
  const navLinks  = $$('.nav-link');

  // Header scroll effect
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = y;
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('mobile-open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-label', isOpen ? 'メニューを閉じる' : 'メニューを開く');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  // Close menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('mobile-open');
      hamburger.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Active link highlight on scroll
  const sections = $$('section[id]');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const h   = section.offsetHeight;
      const id  = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + h) {
        navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${id}`));
      }
    });
  }, { passive: true });
}

/* ============================================
   FAQ ACCORDION
   ============================================ */
function initFAQ() {
  const items = $$('.faq-item');

  items.forEach(item => {
    const btn    = $('.faq-question', item);
    const answer = $('.faq-answer', item);

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');

      // Close all
      items.forEach(i => {
        i.classList.remove('active');
        $('.faq-question', i).setAttribute('aria-expanded', 'false');
      });

      // Toggle current
      if (!isOpen) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ============================================
   BACK TO TOP
   ============================================ */
function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ============================================
   COUNT-UP ANIMATION
   ============================================ */
function initCountUp() {
  const counters = $$('.count[data-target]');
  if (!counters.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => io.observe(el));
}

function animateCount(el) {
  const target   = parseInt(el.dataset.target, 10);
  const isCurrency = el.dataset.format === 'currency';
  const duration = 2000; // ms
  const startTime = performance.now();

  // Easing: ease-out cubic
  function ease(t) { return 1 - Math.pow(1 - t, 3); }

  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value    = Math.floor(ease(progress) * target);

    el.textContent = isCurrency
      ? formatCurrency(value)
      : value.toLocaleString('ja-JP');

    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = isCurrency
      ? formatCurrency(target)
      : target.toLocaleString('ja-JP');
  }

  requestAnimationFrame(step);
}

function formatCurrency(n) {
  if (n >= 1000000) {
    return (n / 10000).toLocaleString('ja-JP', { maximumFractionDigits: 0 }) + '万';
  }
  return n.toLocaleString('ja-JP');
}

/* ============================================
   SMOOTH SCROLL (fallback for older browsers)
   ============================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================================
   HOVER GLOW on service/plan cards
   ============================================ */
(function initCardGlow() {
  const cards = $$('.service-card, .plan-card, .stat-card, .testimonial-card, .platform-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect  = card.getBoundingClientRect();
      const x     = ((e.clientX - rect.left) / rect.width)  * 100;
      const y     = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.setProperty('--mouse-x', `${x}%`);
      card.style.setProperty('--mouse-y', `${y}%`);
    });
  });
})();

