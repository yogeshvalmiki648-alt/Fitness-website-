/* ============================================================
   FitVers_Pro — script.js
   Complete Vanilla JavaScript — No external libraries
   ============================================================ */

'use strict';

/* ══════════════════════════════════════════
   1. LOADING SCREEN
══════════════════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 2200);
});

/* ══════════════════════════════════════════
   2. SCROLL PROGRESS BAR
══════════════════════════════════════════ */
const scrollBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const scrollTop    = window.scrollY;
  const docHeight    = document.documentElement.scrollHeight - window.innerHeight;
  const progress     = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (scrollBar) scrollBar.style.width = progress + '%';
}, { passive: true });

/* ══════════════════════════════════════════
   3. STICKY NAVBAR
══════════════════════════════════════════ */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (!navbar) return;
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

/* ══════════════════════════════════════════
   4. MOBILE HAMBURGER MENU
══════════════════════════════════════════ */
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    // Prevent body scroll when menu open
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('.nav-item').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target) && navLinks.classList.contains('open')) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

/* ══════════════════════════════════════════
   5. ACTIVE NAV HIGHLIGHT ON SCROLL
══════════════════════════════════════════ */
const sections = document.querySelectorAll('section[id]');
const navItems = document.querySelectorAll('.nav-item');

const activateNav = () => {
  let current = '';
  sections.forEach(sec => {
    const sectionTop = sec.offsetTop - 120;
    if (window.scrollY >= sectionTop) current = sec.getAttribute('id');
  });
  navItems.forEach(item => {
    item.classList.remove('active');
    if (item.getAttribute('href') === '#' + current) {
      item.classList.add('active');
    }
  });
};
window.addEventListener('scroll', activateNav, { passive: true });

/* ══════════════════════════════════════════
   6. DARK / LIGHT MODE TOGGLE
══════════════════════════════════════════ */
const darkToggle = document.getElementById('dark-toggle');
const darkIcon   = document.getElementById('dark-icon');

// Load saved preference
if (localStorage.getItem('fitvers-theme') === 'light') {
  document.body.classList.add('light-mode');
  if (darkIcon) darkIcon.textContent = '🌙';
}

if (darkToggle) {
  darkToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    if (darkIcon) darkIcon.textContent = isLight ? '🌙' : '☀️';
    localStorage.setItem('fitvers-theme', isLight ? 'light' : 'dark');
  });
}

/* ══════════════════════════════════════════
   7. SCROLL REVEAL ANIMATION
══════════════════════════════════════════ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      // Staggered delay for sibling elements
      const siblings = [...entry.target.parentElement.querySelectorAll('.reveal:not(.visible)')];
      const idx = siblings.indexOf(entry.target);
      setTimeout(() => {
        entry.target.classList.add('visible');
      }, Math.min(idx * 80, 400));
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ══════════════════════════════════════════
   8. ANIMATED COUNTERS (Hero Stats)
══════════════════════════════════════════ */
const counters = document.querySelectorAll('.stat-num');
let countersDone = false;

const runCounters = () => {
  if (countersDone) return;
  countersDone = true;
  counters.forEach(counter => {
    const target   = parseInt(counter.getAttribute('data-target'), 10);
    const duration = 1800;
    const step     = Math.ceil(target / (duration / 16));
    let current    = 0;
    const tick = () => {
      current = Math.min(current + step, target);
      counter.textContent = current;
      if (current < target) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
};

// Trigger counters when hero is in view
const heroObserver = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting) runCounters();
}, { threshold: 0.4 });
const heroEl = document.getElementById('home');
if (heroEl) heroObserver.observe(heroEl);

/* ══════════════════════════════════════════
   9. CALCULATOR TABS
══════════════════════════════════════════ */
document.querySelectorAll('.calc-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    // Remove active from all tabs and panels
    document.querySelectorAll('.calc-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.calc-panel').forEach(p => p.classList.remove('active'));
    // Activate clicked
    tab.classList.add('active');
    const panel = document.getElementById('tab-' + tab.dataset.tab);
    if (panel) panel.classList.add('active');
  });
});

/* ── Helper: show calc result ── */
function showResult(id, html) {
  const el = document.getElementById(id);
  if (!el) return;
  el.innerHTML = html;
  el.classList.add('show');
}

/* ══════════════════════════════════════════
   10. BMI CALCULATOR
══════════════════════════════════════════ */
function calcBMI() {
  const h  = parseFloat(document.getElementById('bmi-height').value);
  const w  = parseFloat(document.getElementById('bmi-weight').value);

  if (!h || !w || h < 50 || w < 10) {
    showResult('bmi-result', '<p style="color:var(--red)">⚠️ Please enter valid height and weight.</p>');
    return;
  }

  const bmi  = w / ((h / 100) ** 2);
  const bmiF = bmi.toFixed(1);

  let category, color, advice, pct;
  if      (bmi < 18.5) { category = 'Underweight';      color = '#64b5f6'; advice = 'Increase calorie intake and add strength training to build muscle mass.';             pct = (bmi / 40) * 100; }
  else if (bmi < 25)   { category = 'Normal Weight ✅';  color = '#4caf50'; advice = 'Excellent! Maintain this range with balanced nutrition and regular exercise.';         pct = (bmi / 40) * 100; }
  else if (bmi < 30)   { category = 'Overweight';        color = '#ffa500'; advice = 'Aim for a moderate calorie deficit (300–500 kcal/day) and increase cardio.';          pct = (bmi / 40) * 100; }
  else if (bmi < 35)   { category = 'Obese Class I';     color = '#ff5722'; advice = 'Consult a health professional. Focus on consistent exercise and clean eating.';        pct = (bmi / 40) * 100; }
  else                  { category = 'Obese Class II+';   color = '#f44336'; advice = 'Please seek medical guidance. Structured lifestyle changes can make a huge impact.';   pct = 100; }

  pct = Math.min(pct, 100);

  showResult('bmi-result', `
    <div class="result-main" style="color:${color}">${bmiF}</div>
    <div class="result-label">Category: <strong style="color:${color}">${category}</strong></div>
    <div class="bmi-bar-wrap" style="margin-top:.75rem">
      <div class="bmi-indicator" style="left:${pct}%"></div>
    </div>
    <div style="display:flex;justify-content:space-between;font-size:.7rem;color:var(--white2);margin-top:.25rem">
      <span>Under</span><span>Normal</span><span>Over</span><span>Obese</span>
    </div>
    <div class="result-tip">${advice}</div>
  `);
}

/* ══════════════════════════════════════════
   11. PROTEIN CALCULATOR
══════════════════════════════════════════ */
function calcProtein() {
  const w    = parseFloat(document.getElementById('pro-weight').value);
  const goal = document.getElementById('pro-goal').value;

  if (!w || w < 10) {
    showResult('protein-result', '<p style="color:var(--red)">⚠️ Please enter a valid weight.</p>');
    return;
  }

  const multipliers = { loss: [1.6, 2.0], maintain: [1.4, 1.8], gain: [1.8, 2.2] };
  const [lo, hi]    = multipliers[goal];
  const minP        = Math.round(w * lo);
  const maxP        = Math.round(w * hi);
  const goalLabels  = { loss: 'Fat Loss 🔥', maintain: 'Maintenance ⚖️', gain: 'Muscle Gain 💪' };
  const tips        = {
    loss:     'During a cut, high protein (1.6–2.0 g/kg) preserves muscle while you burn fat.',
    maintain: 'For maintenance, spread protein across 4+ meals for steady muscle protein synthesis.',
    gain:     'In a bulk, hitting 1.8–2.2 g/kg ensures you have the amino acids to build new tissue.'
  };

  showResult('protein-result', `
    <div class="result-main">${minP}–${maxP} g</div>
    <div class="result-label">Daily protein for <strong>${goalLabels[goal]}</strong> (${w} kg bodyweight)</div>
    <div class="result-tip">${tips[goal]}</div>
    <div style="margin-top:.75rem;font-size:.82rem;color:var(--white2)">
      <strong style="color:var(--gold)">Per meal guide (4 meals):</strong>
      ${Math.round(minP/4)}–${Math.round(maxP/4)} g per sitting
    </div>
  `);
}

/* ══════════════════════════════════════════
   12. WATER INTAKE CALCULATOR
══════════════════════════════════════════ */
function calcWater() {
  const w = parseFloat(document.getElementById('water-weight').value);

  if (!w || w < 10) {
    showResult('water-result', '<p style="color:var(--red)">⚠️ Please enter a valid weight.</p>');
    return;
  }

  const litres  = (w * 35 / 1000).toFixed(2);
  const glasses = Math.round((w * 35) / 250);

  showResult('water-result', `
    <div class="result-main" style="color:#64b5f6">${litres} L</div>
    <div class="result-label">≈ <strong>${glasses} glasses</strong> (250 ml each) per day</div>
    <div class="result-tip">
      On training days add 500–750 ml extra. Add electrolytes (sodium, potassium) during sessions
      lasting more than 60 minutes to maintain performance.
    </div>
  `);
}

/* ══════════════════════════════════════════
   13. DAILY CALORIE CALCULATOR (Mifflin-St Jeor)
══════════════════════════════════════════ */
function calcCalories() {
  const age      = parseFloat(document.getElementById('cal-age').value);
  const gender   = document.getElementById('cal-gender').value;
  const height   = parseFloat(document.getElementById('cal-height').value);
  const weight   = parseFloat(document.getElementById('cal-weight').value);
  const activity = parseFloat(document.getElementById('cal-activity').value);

  if (!age || !height || !weight || age < 5 || height < 50 || weight < 10) {
    showResult('calories-result', '<p style="color:var(--red)">⚠️ Please fill all fields correctly.</p>');
    return;
  }

  // Mifflin-St Jeor BMR
  let bmr;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  const tdee   = Math.round(bmr * activity);
  const cut    = Math.round(tdee - 400);
  const bulk   = Math.round(tdee + 300);
  const actLabels = {
    '1.2':'Sedentary', '1.375':'Lightly Active', '1.55':'Moderately Active',
    '1.725':'Very Active', '1.9':'Athlete'
  };

  showResult('calories-result', `
    <div class="result-main">${tdee} kcal</div>
    <div class="result-label">TDEE — Total Daily Energy Expenditure (${actLabels[activity] || 'Active'})</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:.75rem;margin-top:1rem;text-align:center">
      <div style="background:rgba(100,181,246,.1);border:1px solid rgba(100,181,246,.3);border-radius:8px;padding:.75rem">
        <div style="font-size:1.2rem;font-weight:900;color:#64b5f6">${cut}</div>
        <div style="font-size:.72rem;color:var(--white2)">Cut (Fat Loss)</div>
      </div>
      <div style="background:rgba(76,175,80,.1);border:1px solid rgba(76,175,80,.3);border-radius:8px;padding:.75rem">
        <div style="font-size:1.2rem;font-weight:900;color:#4caf50">${tdee}</div>
        <div style="font-size:.72rem;color:var(--white2)">Maintenance</div>
      </div>
      <div style="background:rgba(255,215,0,.1);border:1px solid rgba(255,215,0,.3);border-radius:8px;padding:.75rem">
        <div style="font-size:1.2rem;font-weight:900;color:var(--gold)">${bulk}</div>
        <div style="font-size:.72rem;color:var(--white2)">Bulk (Muscle)</div>
      </div>
    </div>
    <div class="result-tip">BMR: ${Math.round(bmr)} kcal — the calories your body burns at complete rest.</div>
  `);
}

/* ══════════════════════════════════════════
   14. FAQ ACCORDION
══════════════════════════════════════════ */
document.querySelectorAll('.faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const answer   = btn.nextElementSibling;
    const isOpen   = btn.classList.contains('open');

    // Close all first
    document.querySelectorAll('.faq-q').forEach(b => {
      b.classList.remove('open');
      b.nextElementSibling.classList.remove('open');
    });

    // Open this one if it was closed
    if (!isOpen) {
      btn.classList.add('open');
      answer.classList.add('open');
    }
  });
});

/* ══════════════════════════════════════════
   15. GALLERY LIGHTBOX
══════════════════════════════════════════ */
const lightbox      = document.getElementById('lightbox');
const lightboxInner = document.getElementById('lightbox-inner');
const lightboxTitle = document.getElementById('lightbox-title');
const lightboxClose = document.getElementById('lightbox-close');

document.querySelectorAll('.gallery-item').forEach(item => {
  item.addEventListener('click', () => {
    if (!lightbox) return;
    // Clone the SVG into the lightbox
    const svgEl = item.querySelector('svg');
    if (svgEl) {
      lightboxInner.innerHTML = '';
      lightboxInner.appendChild(svgEl.cloneNode(true));
    }
    lightboxTitle.textContent = item.dataset.title || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

const closeLightbox = () => {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
};

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

/* ══════════════════════════════════════════
   16. CONTACT FORM VALIDATION
══════════════════════════════════════════ */
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameEl  = document.getElementById('c-name');
    const emailEl = document.getElementById('c-email');
    const msgEl   = document.getElementById('c-msg');
    const errName  = document.getElementById('err-name');
    const errEmail = document.getElementById('err-email');
    const errMsg   = document.getElementById('err-msg');
    const success  = document.getElementById('form-success');

    let valid = true;

    // Reset errors
    [errName, errEmail, errMsg].forEach(e => { if (e) e.textContent = ''; });
    if (success) success.classList.remove('show');

    // Validate name
    if (!nameEl.value.trim() || nameEl.value.trim().length < 2) {
      errName.textContent = 'Please enter your full name (min. 2 characters).';
      nameEl.style.borderColor = 'var(--red)';
      valid = false;
    } else {
      nameEl.style.borderColor = '';
    }

    // Validate email
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailEl.value.trim() || !emailRe.test(emailEl.value)) {
      errEmail.textContent = 'Please enter a valid email address.';
      emailEl.style.borderColor = 'var(--red)';
      valid = false;
    } else {
      emailEl.style.borderColor = '';
    }

    // Validate message
    if (!msgEl.value.trim() || msgEl.value.trim().length < 10) {
      errMsg.textContent = 'Message must be at least 10 characters.';
      msgEl.style.borderColor = 'var(--red)';
      valid = false;
    } else {
      msgEl.style.borderColor = '';
    }

    if (valid) {
      // Simulate send
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;

      setTimeout(() => {
        if (success) success.classList.add('show');
        contactForm.reset();
        submitBtn.textContent = 'Send Message 🚀';
        submitBtn.disabled = false;
        // Auto-hide success after 5s
        setTimeout(() => success && success.classList.remove('show'), 5000);
      }, 1000);
    }
  });

  // Live validation clear on input
  ['c-name','c-email','c-msg'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => { el.style.borderColor = ''; });
  });
}

/* ══════════════════════════════════════════
   17. BACK TO TOP BUTTON
══════════════════════════════════════════ */
const backToTop = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
  if (!backToTop) return;
  if (window.scrollY > 400) {
    backToTop.classList.add('show');
  } else {
    backToTop.classList.remove('show');
  }
}, { passive: true });

if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ══════════════════════════════════════════
   18. SMOOTH SCROLLING (fallback for older browsers)
══════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80; // navbar height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ══════════════════════════════════════════
   19. CALCULATOR KEYBOARD SUPPORT (Enter key)
══════════════════════════════════════════ */
const calcInputs = document.querySelectorAll('.calc-form input, .calc-form select');
calcInputs.forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const panel = input.closest('.calc-panel');
      if (panel) {
        const btn = panel.querySelector('.btn');
        if (btn) btn.click();
      }
    }
  });
});

/* ══════════════════════════════════════════
   20. WORKOUT CARD HOVER PULSE (subtle)
══════════════════════════════════════════ */
document.querySelectorAll('.workout-card').forEach(card => {
  card.addEventListener('mouseenter', () => {
    const img = card.querySelector('.card-img svg');
    if (img) img.style.transform = 'scale(1.06)';
    if (img) img.style.transition = 'transform .3s ease';
  });
  card.addEventListener('mouseleave', () => {
    const img = card.querySelector('.card-img svg');
    if (img) img.style.transform = 'scale(1)';
  });
});

/* ══════════════════════════════════════════
   21. NUTRITION CARD TILT EFFECT
══════════════════════════════════════════ */
document.querySelectorAll('.nutrition-card').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect   = card.getBoundingClientRect();
    const cx     = rect.left + rect.width  / 2;
    const cy     = rect.top  + rect.height / 2;
    const dx     = (e.clientX - cx) / (rect.width  / 2);
    const dy     = (e.clientY - cy) / (rect.height / 2);
    card.style.transform = `translateY(-5px) rotateX(${(-dy * 6).toFixed(1)}deg) rotateY(${(dx * 6).toFixed(1)}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ══════════════════════════════════════════
   22. SCROLL-TRIGGERED PROTEIN TABLE ROWS
══════════════════════════════════════════ */
const tableRows = document.querySelectorAll('.protein-table tbody tr');
const tableObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity     = '1';
      entry.target.style.transform   = 'translateX(0)';
      tableObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });

tableRows.forEach((row, i) => {
  row.style.opacity   = '0';
  row.style.transform = 'translateX(-20px)';
  row.style.transition = `opacity .4s ease ${i * 60}ms, transform .4s ease ${i * 60}ms`;
  tableObserver.observe(row);
});

/* ══════════════════════════════════════════
   23. DAY CARD CLICK — HIGHLIGHT ACTIVE
══════════════════════════════════════════ */
document.querySelectorAll('.day-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.day-card').forEach(c => c.style.borderColor = '');
    card.style.borderColor = 'var(--gold)';
    card.style.background  = 'rgba(255,215,0,.07)';
    setTimeout(() => {
      card.style.background = '';
    }, 800);
  });
});

/* ══════════════════════════════════════════
   24. QUOTE CARDS AUTO-CYCLE HIGHLIGHT
══════════════════════════════════════════ */
const quoteCards = document.querySelectorAll('.quote-card');
let quoteIdx     = 0;
if (quoteCards.length) {
  setInterval(() => {
    quoteCards.forEach(c => c.style.borderColor = '');
    quoteCards[quoteIdx % quoteCards.length].style.borderColor = 'var(--red)';
    quoteIdx++;
  }, 3000);
}

/* ══════════════════════════════════════════
   25. HERO PARALLAX (subtle)
══════════════════════════════════════════ */
const heroIllustration = document.querySelector('.hero-illustration');
window.addEventListener('scroll', () => {
  if (!heroIllustration) return;
  const scrolled = window.scrollY;
  if (scrolled < window.innerHeight) {
    heroIllustration.style.transform = `translateY(${scrolled * 0.15}px)`;
  }
}, { passive: true });

/* ══════════════════════════════════════════
   INIT LOG
══════════════════════════════════════════ */
console.log('%cFitVers_Pro ✅ Loaded', 'color:#FFD700;font-size:1.2rem;font-weight:900;background:#0d0d0d;padding:6px 12px;border-radius:6px');
