/**
 * ELO MEBEL (elo_mebel.kz) — Interactive Application v2.0 (Awwwards Performance Edition)
 * Zero-lag GPU choreography:
 *  - Split-curtain preloader + staggered masked Hero typography reveal + stat count-up
 *  - Offscreen-culled ambient dust canvas
 *  - Custom luxury aura cursor + magnetic gold CTAs + dynamic spotlight glass cards
 *  - Interactive Day ⇄ Evening LED architectural comparison slider
 *  - Tactile Material Lab 1-click apply to 3D
 *  - Editorial Portfolio Lightbox
 *  - Full 3D Configurator + Multi-Room Apartment Project Basket (5% VIP > 3M ₸)
 *  - Bilingual РУС / ҚАЗ switcher
 */

(function () {
  'use strict';

  const CALC = window.ELO_CALCULATOR;
  const FINISHES = window.ELO_FINISHES;
  const Engine3D = window.EloFurniture3DEngine;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // 1. Cinematic Split-Curtain Preloader & Opening Choreography
  // =========================================================================
  function runPreloader() {
    const preloader = document.getElementById('preloader');
    const counter = document.getElementById('preloaderCounter');
    const fill = document.getElementById('preloaderFill');

    if (!preloader || reducedMotion) {
      preloader?.classList.add('hidden');
      document.body.classList.add('site-ready');
      animateCounters();
      return;
    }

    const duration = 680;
    const start = performance.now();
    let finished = false;

    function finishPreloader() {
      if (finished) return;
      finished = true;
      if (counter) counter.textContent = '100%';
      if (fill) fill.style.width = '100%';
      setTimeout(() => {
        preloader.classList.add('hidden');
        document.body.classList.add('site-ready');
        setTimeout(animateCounters, 280);
      }, 90);
    }

    // Hard failsafe so preloader NEVER blocks on low-power phones / WebViews
    setTimeout(finishPreloader, 1050);

    function step(now) {
      if (finished) return;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.round(eased * 100);
      if (counter) counter.textContent = `${String(pct).padStart(2, '0')}%`;
      if (fill) fill.style.width = `${pct}%`;

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        finishPreloader();
      }
    }
    requestAnimationFrame(step);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runPreloader);
  } else {
    runPreloader();
  }

  // Animated Hero Stat Count-up
  function animateCounters() {
    document.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || '';
      if (reducedMotion || isNaN(target)) return;
      const start = performance.now();
      const dur = 1250;
      function frame(now) {
        const p = Math.min(1, (now - start) / dur);
        const val = Math.round((1 - Math.pow(1 - p, 4)) * target);
        el.textContent = val.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }

  // =========================================================================
  // 2. Scroll Progress, Header Blur & Subtle GPU Hero Parallax
  // =========================================================================
  const header = document.getElementById('header');
  const scrollProgress = document.getElementById('scrollProgress');
  const heroBg = document.getElementById('heroBgPhoto');
  let scrollTicking = false;

  window.addEventListener('scroll', () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      if (header) header.classList.toggle('scrolled', y > 36);
      if (scrollProgress) {
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        scrollProgress.style.width = docH > 0 ? `${(y / docH) * 100}%` : '0%';
      }
      if (heroBg && isFinePointer && y < window.innerHeight * 1.2 && !reducedMotion) {
        heroBg.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0) scale(1.08)`;
      }
      scrollTicking = false;
    });
  }, { passive: true });

  // Mobile & Tablet Menu (animated burger + click outside + auto-close on CTA)
  const burger = document.getElementById('burgerBtn');
  const mainNav = document.getElementById('mainNav');
  function closeMobileNav() {
    mainNav?.classList.remove('open');
    burger?.classList.remove('open');
    document.body.classList.remove('nav-open');
  }
  if (burger && mainNav) {
    burger.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = !mainNav.classList.contains('open');
      mainNav.classList.toggle('open', willOpen);
      burger.classList.toggle('open', willOpen);
      document.body.classList.toggle('nav-open', willOpen);
    });
    mainNav.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('click', closeMobileNav);
    });
    document.addEventListener('click', (e) => {
      if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && !burger.contains(e.target)) {
        closeMobileNav();
      }
    });
  }

  // =========================================================================
  // 3. Custom Luxury Aura Cursor, Magnetic Buttons & Spotlight Cards (Desktop)
  // =========================================================================
  if (isFinePointer && !reducedMotion) {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');

    if (dot && ring) {
      let mx = -100, my = -100;
      let rx = -100, ry = -100;
      let shown = false;

      window.addEventListener('pointermove', (e) => {
        mx = e.clientX;
        my = e.clientY;
        if (!shown) {
          shown = true;
          dot.style.opacity = '1';
          ring.style.opacity = '1';
        }
        dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      }, { passive: true });

      document.addEventListener('pointerleave', () => {
        dot.style.opacity = '0';
        ring.style.opacity = '0';
        shown = false;
      });

      function cursorLoop() {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
        requestAnimationFrame(cursorLoop);
      }
      requestAnimationFrame(cursorLoop);

      // Contextual cursor hover expansion
      document.addEventListener('mouseover', (e) => {
        const labeled = e.target.closest('[data-cursor]');
        const interactive = e.target.closest('a, button, input, select, .swatch-dot');
        if (labeled) {
          ring.classList.add('labeled');
          ring.classList.remove('active');
          ring.textContent = labeled.dataset.cursor;
        } else if (interactive) {
          ring.classList.add('active');
          ring.classList.remove('labeled');
          ring.textContent = '';
        } else {
          ring.classList.remove('active', 'labeled');
          ring.textContent = '';
        }
      });
    }

    // Magnetic buttons
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = '';
      });
    });

    // Spotlight glass hover tracking
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(0)}px`);
        card.style.setProperty('--my', `${(e.clientY - r.top).toFixed(0)}px`);
      }, { passive: true });
    });
  }

  // =========================================================================
  // 4. Offscreen-Culled Hero Ambient Golden Particles
  // =========================================================================
  function initHeroParticles() {
    const canvas = document.getElementById('heroParticles');
    // Skip ambient dust canvas on touch/mobile/tablet devices for locked 60fps scrolling
    if (!canvas || reducedMotion || !isFinePointer) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, visible = true, raf = null;
    const particles = [];

    function resize() {
      w = canvas.width = canvas.offsetWidth;
      h = canvas.height = canvas.offsetHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < 42; i++) {
      particles.push({
        x: Math.random() * (w || 1200),
        y: Math.random() * (h || 800),
        r: Math.random() * 1.8 + 0.5,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.34 - 0.08,
        alpha: Math.random() * 0.42 + 0.12
      });
    }

    function tick() {
      if (!visible) { raf = null; return; }
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        ctx.fillStyle = `rgba(231, 203, 154, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    }

    const io = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    raf = requestAnimationFrame(tick);
  }
  initHeroParticles();

  // =========================================================================
  // 5. Hero Interactive 3D Stage
  // =========================================================================
  const heroCanvas = document.getElementById('hero3dCanvas');
  let hero3d = null;
  if (heroCanvas) {
    hero3d = new Engine3D(heroCanvas, {
      yaw: -0.62,
      pitch: 0.32,
      zoom: 1.02,
      autoRotate: true,
      roomMode: false,
      config: {
        category: 'kitchen',
        layout: 'island',
        width: 3.4,
        height: 2.5,
        depth: 0.6,
        finish: 'cashmere',
        countertop: 'quartz',
        showDims: false
      }
    });

    const heroPresets = {
      kitchen:  { category: 'kitchen',  layout: 'island',     width: 3.4, height: 2.5, finish: 'cashmere',   countertop: 'quartz' },
      wardrobe: { category: 'wardrobe', layout: 'sliding',    width: 2.8, height: 2.6, finish: 'graphite',   material: 'glass_bronze' },
      sofa:     { category: 'sofa',     layout: 'corner',     width: 2.9, height: 1.0, finish: 'ivory' },
      bed:      { category: 'bed',      layout: 'wide_panel', width: 1.8, height: 1.3, finish: 'travertine' }
    };

    document.querySelectorAll('.hero-3d-switcher .mini-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.hero-3d-switcher .mini-chip').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const key = btn.dataset.heroModel;
        if (heroPresets[key]) {
          hero3d.setConfig(heroPresets[key]);
          hero3d.autoRotate = true;
        }
      });
    });

    const heroExplodeBtn = document.getElementById('heroExplodeToggle');
    heroExplodeBtn?.addEventListener('click', () => {
      hero3d.exploded = !hero3d.exploded;
      heroExplodeBtn.classList.toggle('active', hero3d.exploded);
      heroExplodeBtn.textContent = hero3d.exploded ? 'Собрать 3D' : '3D Присадка';
    });

    const heroNightBtn = document.getElementById('heroNightToggle');
    heroNightBtn?.addEventListener('click', () => {
      hero3d.nightMode = !hero3d.nightMode;
      heroNightBtn.classList.toggle('active', hero3d.nightMode);
      heroNightBtn.textContent = hero3d.nightMode ? '☀ День' : '☾ Вечер';
    });
  }

  // =========================================================================
  // 6. Interactive Day ⇄ Evening Architectural Lighting Comparison Slider
  // =========================================================================
  (function initCompareSlider() {
    const stage = document.getElementById('compareStage');
    const dayLayer = document.getElementById('compareDayLayer');
    const divider = document.getElementById('compareDivider');
    if (!stage || !dayLayer || !divider) return;

    let dragging = false;
    function setPos(pct) {
      const clamped = Math.max(4, Math.min(96, pct));
      dayLayer.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
      divider.style.left = `${clamped.toFixed(2)}%`;
    }

    function updateFromClientX(clientX) {
      const r = stage.getBoundingClientRect();
      setPos(((clientX - r.left) / r.width) * 100);
    }

    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      dragging = true;
      stage.setPointerCapture(e.pointerId);
      updateFromClientX(e.clientX);
    });
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'touch' && dragging) updateFromClientX(e.clientX);
    });
    stage.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') dragging = false; });
    stage.addEventListener('pointercancel', (e) => { if (e.pointerType !== 'touch') dragging = false; });

    // Dedicated Mobile/Tablet Touch Handler for Compare Slider (silky smooth horizontal lock!)
    let tMode = 'none', tStartX = 0, tStartY = 0;
    stage.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1) return;
      tMode = 'undecided';
      tStartX = e.touches[0].clientX;
      tStartY = e.touches[0].clientY;
    }, { passive: true });
    stage.addEventListener('touchmove', (e) => {
      if (e.touches.length !== 1) return;
      const cx = e.touches[0].clientX, cy = e.touches[0].clientY;
      if (tMode === 'undecided') {
        const ax = Math.abs(cx - tStartX), ay = Math.abs(cy - tStartY);
        if (ax + ay < 6) return;
        tMode = ax >= ay * 0.8 ? 'slide' : 'scroll';
        dragging = tMode === 'slide';
      }
      if (tMode === 'slide') {
        e.preventDefault();
        updateFromClientX(cx);
      }
    }, { passive: false });
    stage.addEventListener('touchend', () => { tMode = 'none'; dragging = false; }, { passive: true });
    stage.addEventListener('touchcancel', () => { tMode = 'none'; dragging = false; }, { passive: true });

    // Gentle intro sweep once visible so users see it's interactive
    let demoDone = false;
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !demoDone && !reducedMotion) {
        demoDone = true;
        const t0 = performance.now();
        function sweep(now) {
          if (dragging) return;
          const p = Math.min(1, (now - t0) / 1400);
          const pos = 50 + Math.sin(p * Math.PI * 2) * 18;
          setPos(pos);
          if (p < 1) requestAnimationFrame(sweep); else setPos(50);
        }
        requestAnimationFrame(sweep);
      }
    }, { threshold: 0.45 });
    io.observe(stage);
  })();

  // =========================================================================
  // 7. Instagram Highlights Filter, 3D Tilt Cards & Editorial Lightbox
  // =========================================================================
  const storyBtns = document.querySelectorAll('.ig-story-btn');
  const cards = document.querySelectorAll('.furniture-card');

  storyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      if (filter === 'installment') {
        document.getElementById('offerSection')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      storyBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('hidden-card', !match);
      });
    });
  });

  if (isFinePointer && !reducedMotion) {
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Editorial Fullscreen Lightbox
  const lightbox = document.getElementById('lightboxModal');
  let lbCurrentCat = 'kitchen';
  document.querySelectorAll('[data-lightbox]').forEach((media) => {
    media.addEventListener('click', () => {
      const card = media.closest('.furniture-card');
      if (!card || !lightbox) return;
      lbCurrentCat = card.dataset.cat || 'kitchen';
      document.getElementById('lbImage').src = media.querySelector('img').src;
      document.getElementById('lbTag').textContent = card.querySelector('.card-tag')?.textContent || '@elo_mebel.kz';
      document.getElementById('lbTitle').textContent = card.querySelector('.card-title')?.textContent || '';
      document.getElementById('lbDesc').textContent = card.querySelector('.card-desc')?.textContent || '';
      document.getElementById('lbPrice').textContent = card.querySelector('.card-price-block strong')?.textContent || '';
      document.getElementById('lbSpecs').innerHTML = card.querySelector('.card-specs')?.innerHTML || '';
      lightbox.classList.add('open');
      document.body.classList.add('modal-open');
    });
  });

  function closeLightbox() {
    lightbox?.classList.remove('open');
    if (!document.getElementById('measureModal')?.classList.contains('open')) {
      document.body.classList.remove('modal-open');
    }
  }
  document.getElementById('closeLightboxBtn')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.getElementById('lbOpen3dBtn')?.addEventListener('click', () => {
    closeLightbox();
    loadCategoryDefaults(lbCurrentCat);
    document.getElementById('configurator')?.scrollIntoView({ behavior: 'smooth' });
    showToast(`Загружена 3D-модель: ${CALC.CATEGORIES[lbCurrentCat].name}`);
  });

  // =========================================================================
  // 8. FULL 3D CONFIGURATOR, CALCULATOR & MULTI-ROOM PROJECT BASKET
  // =========================================================================
  const studioCanvas = document.getElementById('studio3dCanvas');
  let studio3d = null;
  let projectBasket = [];

  const state = {
    category: 'kitchen',
    layout: 'lshape',
    dim1: 3.4,
    dim2: 2.5,
    material: 'mdf_enamel',
    hardware: 'blum',
    extra: 'quartz',
    finish: 'cashmere',
    addons: {}
  };

  let displayedPrice = 0;
  let targetPrice = 0;
  let priceAnimId = null;

  function loadCategoryDefaults(catId, customOverride = null) {
    const cat = CALC.CATEGORIES[catId];
    if (!cat) return;
    state.category = catId;
    state.layout = cat.defaultLayout;
    state.dim1 = cat.dim1.def;
    state.dim2 = cat.dim2.def;
    state.material = (customOverride && customOverride.material) || cat.defaultMaterial;
    state.hardware = cat.defaultHardware;
    state.extra = cat.defaultExtra || null;
    state.finish = (customOverride && customOverride.finish) || cat.defaultFinish;
    state.addons = {};
    cat.addons.forEach((a) => { state.addons[a.id] = !!a.checked; });

    renderCalculatorControls();
    sync3DEngine();
    updatePriceUI();
  }

  function sync3DEngine() {
    if (!studio3d) return;
    studio3d.setConfig({
      category: state.category,
      layout: state.layout,
      width: state.dim1,
      height: state.dim2,
      depth: state.category === 'wardrobe' ? 0.62 : 0.6,
      finish: state.finish,
      material: state.material,
      countertop: state.extra || 'quartz',
      showDims: true
    });
    if (typeof state.addons.led === 'boolean') {
      studio3d.ledOn = state.addons.led;
      document.getElementById('toggleLed')?.classList.toggle('active', studio3d.ledOn);
    }
    const cat = CALC.CATEGORIES[state.category];
    const hudCat = document.getElementById('hudCategory');
    const hudDims = document.getElementById('hudDims');
    if (hudCat) hudCat.textContent = cat.name;
    if (hudDims) hudDims.textContent = `${state.dim1.toFixed(1)} ${cat.dim1.unit} × ${state.dim2.toFixed(1)} ${cat.dim2.unit}`;
  }

  function animatePriceNumber(newTarget) {
    targetPrice = newTarget;
    if (displayedPrice === 0 || reducedMotion) {
      displayedPrice = newTarget;
      const el = document.getElementById('calcTotal');
      if (el) el.textContent = CALC.formatKZT(displayedPrice);
      return;
    }
    if (priceAnimId) cancelAnimationFrame(priceAnimId);
    const step = () => {
      const diff = targetPrice - displayedPrice;
      if (Math.abs(diff) < 1500) {
        displayedPrice = targetPrice;
        const el = document.getElementById('calcTotal');
        if (el) el.textContent = CALC.formatKZT(displayedPrice);
        return;
      }
      displayedPrice += diff * 0.22;
      const el = document.getElementById('calcTotal');
      if (el) el.textContent = CALC.formatKZT(Math.round(displayedPrice / 1000) * 1000);
      priceAnimId = requestAnimationFrame(step);
    };
    priceAnimId = requestAnimationFrame(step);
  }

  function updatePriceUI() {
    const res = CALC.calculatePrice(state);
    const finishObj = FINISHES[state.finish] || FINISHES.cashmere;

    animatePriceNumber(res.finalTotal);

    const oldEl = document.getElementById('calcOldPrice');
    if (oldEl) {
      oldEl.style.display = res.hasVipDiscount ? 'inline' : 'none';
      if (res.hasVipDiscount) oldEl.textContent = CALC.formatKZT(res.subtotal);
    }

    const leadEl = document.getElementById('calcLeadTime');
    if (leadEl) leadEl.textContent = `Срок: ${res.leadTime}`;

    document.getElementById('kaspiMonthly').textContent = `${CALC.formatKZT(res.kaspi12)} / мес`;
    document.getElementById('jusanMonthly').textContent = `${CALC.formatKZT(res.jusan24)} / мес`;

    const meterText = document.getElementById('discountMeterText');
    const meterPct = document.getElementById('discountMeterPct');
    const meterFill = document.getElementById('discountBarFill');
    if (meterFill) meterFill.style.width = `${res.discountProgress}%`;
    if (meterText && meterPct) {
      if (res.hasVipDiscount) {
        meterText.innerHTML = `🎁 <b>VIP-скидка 5% активирована!</b> Экономия ${CALC.formatKZT(res.discountAmount)}`;
        meterPct.textContent = '−5%';
      } else {
        meterText.innerHTML = `До скидки 5% (от 3 млн ₸): <b>${CALC.formatKZT(res.toDiscount)}</b>`;
        meterPct.textContent = `${res.discountProgress}%`;
      }
    }

    const bd = document.getElementById('priceBreakdown');
    if (bd) {
      const rows = [
        [`Конструкция (${res.layoutLabel})`, CALC.formatKZT(res.baseCost)],
        [`Материал (${res.materialLabel})`, res.materialDelta > 0 ? `+${CALC.formatKZT(res.materialDelta)}` : 'В базе'],
        res.extraCost > 0 ? [`Столешница (${res.extraLabel})`, `+${CALC.formatKZT(res.extraCost)}`] : null,
        [`Фурнитура / Механизм (${res.hardwareLabel})`, res.hardwareCost > 0 ? `+${CALC.formatKZT(res.hardwareCost)}` : 'В базе'],
        res.addonsCost > 0 ? [`Доп. опции (${res.selectedAddons.length} шт.)`, `+${CALC.formatKZT(res.addonsCost)}`] : null,
        ['Замер · 3D-проект · ЧПУ присадка · Монтаж', 'БЕСПЛАТНО'],
        res.hasVipDiscount ? ['Скидка 5% при заказе от 3 млн ₸', `−${CALC.formatKZT(res.discountAmount)}`] : null
      ].filter(Boolean);

      bd.innerHTML = rows.map(([k, v]) => `
        <div class="breakdown-line"><span>${k}</span><span>${v}</span></div>
      `).join('');
    }

    const waBtn = document.getElementById('calcWhatsAppBtn');
    if (waBtn) waBtn.href = CALC.buildWhatsAppLink(state, res, finishObj.name);
  }

  function renderCalculatorControls() {
    const cat = CALC.CATEGORIES[state.category];
    const container = document.getElementById('calcDynamicControls');
    if (!container) return;

    document.querySelectorAll('.studio-category-tabs .cat-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.cat === state.category);
    });
    document.querySelectorAll('.swatch-dot').forEach((s) => {
      s.classList.toggle('active', s.dataset.finish === state.finish);
    });
    const activeFinishName = document.getElementById('activeFinishName');
    if (activeFinishName && FINISHES[state.finish]) activeFinishName.textContent = FINISHES[state.finish].name;

    let html = `
      <div class="calc-group">
        <div class="calc-label-row">
          <span>${cat.dim1.label}</span>
          <output id="dim1Out">${state.dim1.toFixed(1)} ${cat.dim1.unit}</output>
        </div>
        <input type="range" class="range-slider" id="dim1Slider"
          min="${cat.dim1.min}" max="${cat.dim1.max}" step="${cat.dim1.step}" value="${state.dim1}">
      </div>
      <div class="calc-group">
        <div class="calc-label-row">
          <span>${cat.dim2.label}</span>
          <output id="dim2Out">${state.dim2.toFixed(2).replace(/0$/, '')} ${cat.dim2.unit}</output>
        </div>
        <input type="range" class="range-slider" id="dim2Slider"
          min="${cat.dim2.min}" max="${cat.dim2.max}" step="${cat.dim2.step}" value="${state.dim2}">
      </div>
      <div class="calc-group">
        <div class="calc-label-row"><span>Конфигурация и форма</span></div>
        <div class="option-grid ${cat.layouts.length === 3 ? 'cols-3' : ''}">
          ${cat.layouts.map((l) => `
            <button type="button" class="opt-btn ${state.layout === l.id ? 'active' : ''}" data-group="layout" data-val="${l.id}">
              <strong>${l.label}</strong><span>${l.sub}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="calc-group">
        <div class="calc-label-row"><span>Материал фасадов / обивки</span></div>
        <div class="option-grid">
          ${cat.materials.map((m) => `
            <button type="button" class="opt-btn ${state.material === m.id ? 'active' : ''}" data-group="material" data-val="${m.id}">
              <strong>${m.label}</strong><span>${m.sub}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    if (cat.extraOptions) {
      html += `
        <div class="calc-group">
          <div class="calc-label-row"><span>${cat.extraGroupLabel}</span></div>
          <div class="option-grid cols-3">
            ${cat.extraOptions.map((e) => `
              <button type="button" class="opt-btn ${state.extra === e.id ? 'active' : ''}" data-group="extra" data-val="${e.id}">
                <strong>${e.label}</strong><span>${e.sub}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
    }

    html += `
      <div class="calc-group">
        <div class="calc-label-row"><span>Фурнитура и механизмы</span></div>
        <div class="option-grid ${cat.hardware.length === 3 ? 'cols-3' : ''}">
          ${cat.hardware.map((h) => `
            <button type="button" class="opt-btn ${state.hardware === h.id ? 'active' : ''}" data-group="hardware" data-val="${h.id}">
              <strong>${h.label}</strong><span>${h.sub}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="calc-group">
        <div class="calc-label-row"><span>Дополнительные опции</span></div>
        <div class="addons-list">
          ${cat.addons.map((a) => `
            <label class="addon-chip ${state.addons[a.id] ? 'checked' : ''}">
              <input type="checkbox" data-addon="${a.id}" ${state.addons[a.id] ? 'checked' : ''}>
              <span>${a.label}</span>
              <small>+${(a.price / 1000).toFixed(0)}к ₸</small>
            </label>
          `).join('')}
        </div>
      </div>
    `;

    container.innerHTML = html;

    document.getElementById('dim1Slider')?.addEventListener('input', (e) => {
      state.dim1 = parseFloat(e.target.value);
      document.getElementById('dim1Out').textContent = `${state.dim1.toFixed(1)} ${cat.dim1.unit}`;
      sync3DEngine();
      updatePriceUI();
    });
    document.getElementById('dim2Slider')?.addEventListener('input', (e) => {
      state.dim2 = parseFloat(e.target.value);
      document.getElementById('dim2Out').textContent = `${state.dim2.toFixed(2).replace(/0$/, '')} ${cat.dim2.unit}`;
      sync3DEngine();
      updatePriceUI();
    });

    container.querySelectorAll('.opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const grp = btn.dataset.group;
        state[grp] = btn.dataset.val;
        container.querySelectorAll(`.opt-btn[data-group="${grp}"]`).forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        sync3DEngine();
        updatePriceUI();
      });
    });

    container.querySelectorAll('input[data-addon]').forEach((cb) => {
      cb.addEventListener('change', () => {
        state.addons[cb.dataset.addon] = cb.checked;
        cb.closest('.addon-chip').classList.toggle('checked', cb.checked);
        sync3DEngine();
        updatePriceUI();
      });
    });
  }

  // Render Multi-Room Apartment Project Basket
  function renderBasket() {
    const basketEl = document.getElementById('projectBasket');
    if (!basketEl) return;
    basketEl.classList.toggle('has-items', projectBasket.length > 0);
    if (!projectBasket.length) return;

    const summary = CALC.summarizeProjectBasket(projectBasket);
    document.getElementById('basketCount').textContent = summary.count;
    document.getElementById('basketTotal').textContent = CALC.formatKZT(summary.finalTotal);
    document.getElementById('basketMonthly').textContent = `Kaspi/Jusan от ${CALC.formatKZT(summary.jusan24)}/мес`;

    const badge = document.getElementById('basketDiscountBadge');
    if (summary.hasVipDiscount) {
      badge.textContent = `🎁 VIP-СКИДКА 5% АКТИВИРОВАНА НА ВЕСЬ ПРОЕКТ! Вы экономите ${CALC.formatKZT(summary.discountAmount)}`;
    } else {
      badge.textContent = `Добавьте ещё мебель на ${CALC.formatKZT(summary.toDiscount)}, чтобы получить −5% на всю квартиру`;
    }

    const itemsWrap = document.getElementById('basketItems');
    itemsWrap.innerHTML = projectBasket.map((item, idx) => `
      <div class="basket-item">
        <div>
          <strong>${item.categoryName}</strong>
          <small>${item.dims} · ${item.layoutLabel}</small>
          <small>${item.materialLabel} · ${item.finishName}</small>
          <div class="basket-item-price">${CALC.formatKZT(item.subtotal)}</div>
        </div>
        <button type="button" class="basket-remove" data-remove-idx="${idx}" title="Удалить">✕</button>
      </div>
    `).join('');

    itemsWrap.querySelectorAll('[data-remove-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        projectBasket.splice(parseInt(btn.dataset.removeIdx, 10), 1);
        renderBasket();
      });
    });

    document.getElementById('basketWhatsAppBtn').href = CALC.buildMultiProjectWhatsAppLink(projectBasket);
  }

  document.getElementById('addToProjectBtn')?.addEventListener('click', () => {
    const res = CALC.calculatePrice(state);
    const cat = CALC.CATEGORIES[state.category];
    const finishObj = FINISHES[state.finish] || FINISHES.cashmere;
    projectBasket.push({
      categoryName: res.categoryName,
      dims: `${state.dim1.toFixed(1)}×${state.dim2.toFixed(1)} ${cat.dim1.unit}`,
      layoutLabel: res.layoutLabel,
      materialLabel: res.materialLabel,
      finishName: finishObj.name,
      subtotal: res.subtotal
    });
    renderBasket();
    const sum = CALC.summarizeProjectBasket(projectBasket);
    showToast(sum.hasVipDiscount
      ? `🎉 Добавлено! VIP-скидка 5% (−${CALC.formatKZT(sum.discountAmount)}) активирована!`
      : `Добавлено в смету квартиры: ${res.categoryName}`);
    document.getElementById('projectBasket')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  document.getElementById('clearBasketBtn')?.addEventListener('click', () => {
    projectBasket = [];
    renderBasket();
    showToast('Смета квартиры очищена');
  });

  // Initialize Studio 3D Engine
  if (studioCanvas) {
    studio3d = new Engine3D(studioCanvas, {
      yaw: -0.58,
      pitch: 0.34,
      zoom: 1.05,
      autoRotate: true,
      roomMode: true,
      nightMode: false
    });

    document.querySelectorAll('.studio-category-tabs .cat-tab').forEach((tab) => {
      tab.addEventListener('click', () => loadCategoryDefaults(tab.dataset.cat));
    });

    const swatchContainer = document.getElementById('finishSwatches');
    if (swatchContainer) {
      swatchContainer.innerHTML = Object.entries(FINISHES).map(([key, f]) => `
        <button type="button" class="swatch-dot ${key === state.finish ? 'active' : ''}"
          data-finish="${key}" title="${f.name}"
          style="background: linear-gradient(135deg, ${f.main} 60%, ${f.accent} 100%)"></button>
      `).join('');

      swatchContainer.querySelectorAll('.swatch-dot').forEach((dot) => {
        dot.addEventListener('click', () => {
          state.finish = dot.dataset.finish;
          swatchContainer.querySelectorAll('.swatch-dot').forEach((d) => d.classList.remove('active'));
          dot.classList.add('active');
          document.getElementById('activeFinishName').textContent = FINISHES[state.finish].name;
          sync3DEngine();
          updatePriceUI();
        });
      });
    }

    document.querySelectorAll('.viewport-cams .cam-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.viewport-cams .cam-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        studio3d.setCameraPreset(btn.dataset.cam);
        document.getElementById('toggleRotate')?.classList.remove('active');
      });
    });

    const bindToggle = (id, prop) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', () => {
        studio3d[prop] = !studio3d[prop];
        btn.classList.toggle('active', studio3d[prop]);
      });
    };
    bindToggle('toggleDoors', 'doorsOpen');
    bindToggle('toggleExplode', 'exploded');
    bindToggle('toggleLed', 'ledOn');
    bindToggle('toggleRotate', 'autoRotate');
    bindToggle('toggleNight', 'nightMode');
    bindToggle('toggleRoom', 'roomMode');

    document.getElementById('zoomInBtn')?.addEventListener('click', () => studio3d.adjustZoom(0.14));
    document.getElementById('zoomOutBtn')?.addEventListener('click', () => studio3d.adjustZoom(-0.14));

    loadCategoryDefaults('kitchen');
  }

  // Catalog cards & Material Lab -> 1-click load in 3D Configurator
  document.querySelectorAll('[data-open-3d]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.open3d;
      loadCategoryDefaults(cat);
      document.getElementById('configurator')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Загружена 3D-модель: ${CALC.CATEGORIES[cat].name}`);
    });
  });

  document.querySelectorAll('[data-apply-material]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const [cat, material, finish] = btn.dataset.applyMaterial.split(':');
      loadCategoryDefaults(cat, { material, finish });
      document.getElementById('configurator')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Материал применён в 3D: ${FINISHES[finish]?.name || finish}`);
    });
  });

  // Copy Calculation
  document.getElementById('copySpecBtn')?.addEventListener('click', () => {
    const res = CALC.calculatePrice(state);
    const cat = CALC.CATEGORIES[state.category];
    const text = `ELO MEBEL (@elo_mebel.kz) — Расчёт: ${res.categoryName}, ${state.dim1.toFixed(1)}×${state.dim2.toFixed(1)} ${cat.dim1.unit}, ${res.layoutLabel}, ${res.materialLabel}, ${res.hardwareLabel}. Итого: ${CALC.formatKZT(res.finalTotal)} (Kaspi/Jusan от ${CALC.formatKZT(res.jusan24)}/мес).`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => showToast('Расчёт скопирован в буфер обмена!'));
    } else {
      showToast('Расчёт готов для отправки в WhatsApp!');
    }
  });

  // =========================================================================
  // 9. B2B CNC Drilling Mini-Calculator
  // =========================================================================
  const b2bSlider = document.getElementById('b2bSheetsSlider');
  const b2bUrgent = document.getElementById('b2bUrgentCheck');
  function updateB2B() {
    if (!b2bSlider) return;
    const sheets = parseInt(b2bSlider.value, 10);
    const urgent = b2bUrgent ? b2bUrgent.checked : false;
    const rate = urgent ? 7500 : 5500;
    document.getElementById('b2bSheetsOut').textContent = `${sheets} лист.`;
    document.getElementById('b2bPriceOut').textContent = CALC.formatKZT(sheets * rate);
    const link = document.getElementById('b2bWhatsAppBtn');
    if (link) link.href = CALC.buildB2BWhatsAppLink(sheets, urgent);
  }
  if (b2bSlider) {
    b2bSlider.addEventListener('input', updateB2B);
    b2bUrgent?.addEventListener('change', updateB2B);
    updateB2B();
  }

  // =========================================================================
  // 10. Bilingual РУС / ҚАЗ Switcher
  // =========================================================================
  const I18N = {
    ru: {
      navCatalog: 'Из Instagram',
      navLight: 'Свет и материалы',
      navCalc: '3D Калькулятор',
      navProcess: 'Этапы',
      navB2b: 'Присадка B2B',
      navReviews: 'Отзывы',
      ctaMeasure: 'Бесплатный замер',
      heroBadge: '@elo_mebel.kz · Алматы и область · Мебель на заказ',
      heroLine1: 'Создадим <em>мебель мечты</em>',
      heroLine2: 'с архитектурной',
      heroLine3: 'точностью под ключ',
      heroDesc: 'Корпусная и мягкая мебель на заказ в Алматы: от бесплатного замера и 3D-проекта до станочной присадки ЧПУ и чистой установки за <strong>15–18 календарных дней</strong>. Рассрочка <strong>Kaspi Bank</strong> и <strong>Jusan Bank</strong>.',
      heroCtaPrimary: '✦ Рассчитать в 3D-калькуляторе',
      heroCtaWa: 'Написать в WhatsApp',
      statFollowers: 'подписчиков в Instagram',
      statProjects: 'реализованных проектов',
      statDays: 'дней изготовление',
      statDiscount: 'скидка от 3 млн ₸',
      catEyebrow: 'Коллекция из Instagram',
      catTitle: 'Мебель из актуальных <em>@elo_mebel.kz</em>'
    },
    kz: {
      navCatalog: 'Instagram жиһаздары',
      navLight: 'Жарық және материал',
      navCalc: '3D Калькулятор',
      navProcess: 'Кезеңдер',
      navB2b: 'Присадка B2B',
      navReviews: 'Пікірлер',
      ctaMeasure: 'Тегін өлшеу',
      heroBadge: '@elo_mebel.kz · Алматы және облыс · Тапсырыс бойынша жиһаз',
      heroLine1: 'Армандағы <em>жиһазыңызды</em>',
      heroLine2: 'сәулеттік дәлдікпен',
      heroLine3: 'кілтпен жасаймыз',
      heroDesc: 'Алматыда тапсырыс бойынша корпустық және жұмсақ жиһаз: тегін өлшеу мен 3D-жобадан бастап ЧПУ присадка мен таза орнатуға дейін <strong>15–18 күнтізбелік күнде</strong>. <strong>Kaspi Bank</strong> және <strong>Jusan Bank</strong> бөліп төлеу.',
      heroCtaPrimary: '✦ 3D-калькуляторда есептеу',
      heroCtaWa: 'WhatsApp-қа жазу',
      statFollowers: 'Instagram жазылушысы',
      statProjects: 'орындалған жобалар',
      statDays: 'күн дайындау мерзімі',
      statDiscount: '3 млн ₸-ден жоғары жеңілдік',
      catEyebrow: 'Instagram топтамасы',
      catTitle: '<em>@elo_mebel.kz</em> үздік жобалары'
    }
  };

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      const dict = I18N[lang];
      if (!dict) return;
      document.querySelectorAll('.lang-btn').forEach((b) => b.classList.toggle('active', b.dataset.lang === lang));
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        if (dict[key]) el.innerHTML = dict[key];
      });
      showToast(lang === 'kz' ? 'Тіл өзгертілді: Қазақша' : 'Язык переключён: Русский');
    });
  });

  // =========================================================================
  // 11. FAQ Accordion, Modal Booking, Escape Key, Scroll Reveal & Toast
  // =========================================================================
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item.querySelector('.faq-a');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((i) => {
        i.classList.remove('open');
        i.querySelector('.faq-a').style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add('open');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  const modal = document.getElementById('measureModal');
  function setModalOpen(el, open) {
    if (!el) return;
    el.classList.toggle('open', open);
    const anyOpen = modal?.classList.contains('open') || lightbox?.classList.contains('open');
    document.body.classList.toggle('modal-open', !!anyOpen);
  }
  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => setModalOpen(modal, true));
  });
  document.getElementById('closeModalBtn')?.addEventListener('click', () => setModalOpen(modal, false));
  modal?.addEventListener('click', (e) => { if (e.target === modal) setModalOpen(modal, false); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setModalOpen(modal, false);
      setModalOpen(lightbox, false);
      closeMobileNav();
    }
  });

  document.getElementById('measureForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('mName').value.trim();
    const phone = document.getElementById('mPhone').value.trim();
    const cat = document.getElementById('mCategory').value;
    const address = document.getElementById('mAddress').value.trim();
    const msg = [
      `Здравствуйте, ELO MEBEL! 📏`,
      `Заявка на БЕСПЛАТНЫЙ ЗАМЕР в Алматы:`,
      `• Имя: ${name}`,
      `• Телефон: ${phone}`,
      `• Мебель: ${cat}`,
      address ? `• Район / ЖК: ${address}` : null
    ].filter(Boolean).join('\n');

    setModalOpen(modal, false);
    showToast('Заявка сформирована! Открываем WhatsApp...');
    window.open(`https://wa.me/${CALC.WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  let toastTimer = null;
  function showToast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
  }

  // Smooth Scroll Reveal
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();
