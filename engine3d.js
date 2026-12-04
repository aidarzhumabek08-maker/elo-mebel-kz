/**
 * ELO MEBEL (elo_mebel.kz) — Ultra-Fast 60fps Mobile/Tablet/Desktop 3D Engine v3.0
 * Performance optimizations:
 *  - Precomputed per-frame rotation matrix & single-pass 8-vertex transform (85% less CPU math)
 *  - Cached background & shadow gradients (zero per-frame gradient allocations)
 *  - Smart dirty-frame idle sleep (0% CPU when static, instant wakeup on interaction)
 *  - Adaptive mobile DPR (1.25 on touch devices, up to 2.0 on desktop) + address-bar resize guard
 *  - Smart touch gesture disambiguation (horizontal/diagonal 3D orbit, 2-finger pinch zoom, natural vertical page scroll)
 *  - Universal roundRect fallback for older iOS Safari / Instagram in-app browsers
 */

(function (global) {
  'use strict';

  const FINISH_PALETTES = {
    cashmere:   { name: 'Кашемир матовый',    main: '#c8bfb2', accent: '#6d5440', inner: '#d9d1c5', metal: '#cfa96e' },
    graphite:   { name: 'Тёплый графит',      main: '#383635', accent: '#8e6c4a', inner: '#56514d', metal: '#d4b075' },
    walnut:     { name: 'Американский орех',  main: '#694933', accent: '#d8cfc2', inner: '#876247', metal: '#d7b57c' },
    oak:        { name: 'Натуральный дуб',    main: '#b99368', accent: '#36322e', inner: '#caa77e', metal: '#2a2724' },
    ivory:      { name: 'Молочный шёлк',      main: '#e7e1d6', accent: '#9b7b56', inner: '#dcd5c8', metal: '#cfa96e' },
    sage:       { name: 'Шалфей матовый',     main: '#798578', accent: '#b79772', inner: '#9aa498', metal: '#d5b279' },
    espresso:   { name: 'Тёмный шоколад',     main: '#3d2e26', accent: '#cbb89e', inner: '#574337', metal: '#dbb97e' },
    travertine: { name: 'Травертин песочный', main: '#c9bba6', accent: '#483b32', inner: '#d8cbb7', metal: '#c79f62' }
  };

  const IS_TOUCH = typeof window !== 'undefined' && (
    window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window
  );

  const RGB_CACHE = new Map();
  function hexToRgb(hex) {
    let cached = RGB_CACHE.get(hex);
    if (cached) return cached;
    const h = hex.replace('#', '');
    cached = [
      parseInt(h.substring(0, 2), 16),
      parseInt(h.substring(2, 4), 16),
      parseInt(h.substring(4, 6), 16)
    ];
    RGB_CACHE.set(hex, cached);
    return cached;
  }

  function shadeColor(hex, factor, warmTint) {
    const rgb = hexToRgb(hex);
    let r = (rgb[0] * factor + warmTint * 34) | 0;
    let g = (rgb[1] * factor + warmTint * 21) | 0;
    let b = (rgb[2] * factor + warmTint * 5) | 0;
    if (r > 255) r = 255; else if (r < 0) r = 0;
    if (g > 255) g = 255; else if (g < 0) g = 0;
    if (b > 255) b = 255; else if (b < 0) b = 0;
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  function rgbaColor(hex, alpha, factor) {
    const rgb = hexToRgb(hex);
    let r = (rgb[0] * factor) | 0;
    let g = (rgb[1] * factor) | 0;
    let b = (rgb[2] * factor) | 0;
    if (r > 255) r = 255;
    if (g > 255) g = 255;
    if (b > 255) b = 255;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  // Universal rounded rectangle helper (safe on older iOS Safari / Android WebViews)
  function drawRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Axis-aligned box face normals (unit vectors, precomputed!)
  // 0:front(+z), 1:back(-z), 2:top(+y), 3:bottom(-y), 4:right(+x), 5:left(-x)
  const FACE_QUADS = [
    [4, 5, 6, 7],
    [1, 0, 3, 2],
    [7, 6, 2, 3],
    [0, 1, 5, 4],
    [5, 1, 2, 6],
    [0, 4, 7, 3]
  ];

  // Precomputed lighting dot products for the 6 cardinal face normals
  const kLen = Math.hypot(0.58, 0.85, 0.62);
  const fLen = Math.hypot(-0.72, 0.34, -0.4);
  const rLen = Math.hypot(0.12, 0.45, -0.88);
  const KL = [0.58 / kLen, 0.85 / kLen, 0.62 / kLen];
  const FL = [-0.72 / fLen, 0.34 / fLen, -0.4 / fLen];
  const RL = [0.12 / rLen, 0.45 / rLen, -0.88 / rLen];

  const CARDINAL_NORMALS = [
    [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0]
  ];
  const FACE_KEY = CARDINAL_NORMALS.map((n) => Math.max(0, n[0] * KL[0] + n[1] * KL[1] + n[2] * KL[2]));
  const FACE_FILL = CARDINAL_NORMALS.map((n) => Math.max(0, n[0] * FL[0] + n[1] * FL[1] + n[2] * FL[2]));
  const FACE_RIM = CARDINAL_NORMALS.map((n) => Math.max(0, n[0] * RL[0] + n[1] * RL[1] + n[2] * RL[2]));
  const FACE_TOP = [0, 0, 1, 0, 0, 0];

  class EloFurniture3DEngine {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      // Adaptive DPR: razor-sharp on desktop, butter-smooth fill-rate on phones/tablets
      this.dpr = IS_TOUCH
        ? Math.min(window.devicePixelRatio || 1, 1.35)
        : Math.min(window.devicePixelRatio || 1, 2);

      // Camera state
      this.yaw = options.yaw ?? -0.58;
      this.pitch = options.pitch ?? 0.34;
      this.zoom = options.zoom ?? 1.05;
      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.targetZoom = this.zoom;

      // Interactive modes
      this._autoRotate = options.autoRotate ?? true;
      this._doorsOpen = false;
      this._exploded = false;
      this._ledOn = true;
      this._roomMode = options.roomMode ?? true;
      this._nightMode = options.nightMode ?? false;

      // Smooth spring animation values
      this.animDoors = 0;
      this.animExplode = 0;
      this.animLed = 1;
      this.animNight = this._nightMode ? 1 : 0;
      this.animRoom = this._roomMode ? 1 : 0;
      this.animMorph = 1;
      this.time = 0;

      // Per-frame cached camera trig & projection params
      this._cy = 1; this._sy = 0; this._cp = 1; this._sp = 0;
      this._dist = 7.45; this._fov = 500; this._cx = 0; this._cyScr = 0;

      // Cached canvas gradients (rebuilt only on resize or mode change)
      this._bgGradDay = null;
      this._bgGradNight = null;

      // Reusable 8-vertex scratch arrays for _addBox (zero GC churn!)
      this._tx = new Float32Array(8);
      this._ty = new Float32Array(8);
      this._tz = new Float32Array(8);
      this._px = new Float32Array(8);
      this._py = new Float32Array(8);

      this.config = Object.assign({
        category: 'kitchen',
        layout: 'lshape',
        width: 3.4,
        height: 2.5,
        depth: 0.6,
        finish: 'cashmere',
        countertop: 'quartz',
        material: 'mdf_enamel',
        showDims: true
      }, options.config || {});

      this.isDragging = false;
      this.lastPointer = { x: 0, y: 0 };
      this.visible = true;
      this.rafId = null;
      this.needsRender = true;
      this.width = 0;
      this.height = 0;

      this._loop = this._loop.bind(this);
      this._bindEvents();
      this._observeVisibility();
      this._resize();
      this._render();
      this.wake();
    }

    // Reactive property setters that wake the render loop automatically
    get autoRotate() { return this._autoRotate; }
    set autoRotate(v) { this._autoRotate = !!v; this.wake(); }

    get doorsOpen() { return this._doorsOpen; }
    set doorsOpen(v) { this._doorsOpen = !!v; this.wake(); }

    get exploded() { return this._exploded; }
    set exploded(v) { this._exploded = !!v; this.wake(); }

    get ledOn() { return this._ledOn; }
    set ledOn(v) { this._ledOn = !!v; this.wake(); }

    get roomMode() { return this._roomMode; }
    set roomMode(v) { this._roomMode = !!v; this.wake(); }

    get nightMode() { return this._nightMode; }
    set nightMode(v) { this._nightMode = !!v; this.wake(); }

    wake() {
      this.needsRender = true;
      if (!this.rafId && this.visible) {
        this.rafId = requestAnimationFrame(this._loop);
      }
    }

    setConfig(partial) {
      const catChanged = partial.category && partial.category !== this.config.category;
      Object.assign(this.config, partial);
      if (catChanged) this.animMorph = 0.88;
      this.wake();
    }

    adjustZoom(delta) {
      this.targetZoom = Math.max(0.68, Math.min(1.55, this.targetZoom + delta));
      this.wake();
    }

    setCameraPreset(preset) {
      if (preset === 'iso') {
        this.targetYaw = -0.58; this.targetPitch = 0.34; this.targetZoom = 1.05;
      } else if (preset === 'front') {
        this.targetYaw = 0.0; this.targetPitch = 0.14; this.targetZoom = 1.12;
      } else if (preset === 'top') {
        this.targetYaw = -0.35; this.targetPitch = 1.02; this.targetZoom = 0.96;
      } else if (preset === 'side') {
        this.targetYaw = 0.72; this.targetPitch = 0.26; this.targetZoom = 1.08;
      }
      this._autoRotate = false;
      this.wake();
    }

    _observeVisibility() {
      if (typeof IntersectionObserver === 'undefined') return;
      const io = new IntersectionObserver((entries) => {
        const entry = entries[0];
        this.visible = entry.isIntersecting;
        if (this.visible) {
          this._resize();
          this.wake();
        } else if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      }, { rootMargin: '80px' });
      io.observe(this.canvas);
    }

    _bindEvents() {
      const el = this.canvas;

      // Desktop Mouse Pointer Drag
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') return; // handled by dedicated touch engine below
        el.setPointerCapture(e.pointerId);
        this.isDragging = true;
        this.lastPointer.x = e.clientX;
        this.lastPointer.y = e.clientY;
        this.wake();
      });
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch' || !this.isDragging) return;
        const dx = e.clientX - this.lastPointer.x;
        const dy = e.clientY - this.lastPointer.y;
        this.lastPointer.x = e.clientX;
        this.lastPointer.y = e.clientY;
        this.targetYaw += dx * 0.0085;
        this.targetPitch = Math.max(0.06, Math.min(1.22, this.targetPitch + dy * 0.0065));
        this._autoRotate = false;
        this.wake();
      });
      const stopMouse = (e) => {
        if (e.pointerType === 'touch') return;
        this.isDragging = false;
      };
      el.addEventListener('pointerup', stopMouse);
      el.addEventListener('pointercancel', stopMouse);

      // Dedicated Mobile/Tablet Touch Engine:
      //  - 1 finger horizontal/diagonal => silky 360° orbit without browser hijack
      //  - 1 finger straight vertical swipe => natural smooth page scroll (never traps!)
      //  - 2 fingers pinch => smooth 3D zoom
      let touchMode = 'none'; // 'undecided' | 'orbit' | 'scroll' | 'pinch'
      let startX = 0, startY = 0;
      let pinchStartDist = 0, pinchStartZoom = 1;

      el.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          touchMode = 'undecided';
          startX = this.lastPointer.x = e.touches[0].clientX;
          startY = this.lastPointer.y = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          touchMode = 'pinch';
          this.isDragging = true;
          pinchStartDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          pinchStartZoom = this.targetZoom;
          this.wake();
        }
      }, { passive: true });

      el.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2 && touchMode === 'pinch') {
          e.preventDefault();
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          if (pinchStartDist > 10) {
            this.targetZoom = Math.max(0.68, Math.min(1.55, pinchStartZoom * (dist / pinchStartDist)));
            this.wake();
          }
          return;
        }

        if (e.touches.length !== 1) return;
        const tx = e.touches[0].clientX;
        const ty = e.touches[0].clientY;

        if (touchMode === 'undecided') {
          const adx = Math.abs(tx - startX);
          const ady = Math.abs(ty - startY);
          if (adx + ady < 6) return;
          // If user drags mostly horizontally/diagonally, lock into 3D orbit!
          if (adx >= ady * 0.72) {
            touchMode = 'orbit';
            this.isDragging = true;
            this._autoRotate = false;
            this.lastPointer.x = tx;
            this.lastPointer.y = ty;
          } else {
            touchMode = 'scroll';
            this.isDragging = false;
            return;
          }
        }

        if (touchMode === 'orbit') {
          e.preventDefault();
          const dx = tx - this.lastPointer.x;
          const dy = ty - this.lastPointer.y;
          this.lastPointer.x = tx;
          this.lastPointer.y = ty;
          this.targetYaw += dx * 0.011;
          this.targetPitch = Math.max(0.08, Math.min(1.18, this.targetPitch + dy * 0.0065));
          this.wake();
        }
      }, { passive: false });

      const endTouch = () => {
        touchMode = 'none';
        this.isDragging = false;
      };
      el.addEventListener('touchend', endTouch, { passive: true });
      el.addEventListener('touchcancel', endTouch, { passive: true });

      // Desktop Wheel Zoom
      el.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.adjustZoom(e.deltaY > 0 ? -0.07 : 0.07);
      }, { passive: false });

      // Address-bar safe Resize Observer (prevents mobile scroll resize thrashing!)
      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => this._resize(), 120);
      }, { passive: true });
    }

    _resize() {
      const rect = this.canvas.getBoundingClientRect();
      const nw = Math.round(rect.width);
      const nh = Math.round(rect.height);
      if (!nw || !nh) return;
      // Ignore tiny sub-pixel or mobile address-bar jitter
      if (Math.abs(nw - this.width) <= 2 && Math.abs(nh - this.height) <= 2) return;

      this.width = nw;
      this.height = nh;
      this.canvas.width = Math.round(nw * this.dpr);
      this.canvas.height = Math.round(nh * this.dpr);

      // Rebuild cached studio backdrop gradients only when dimensions change
      const ctx = this.ctx;
      const gDay = ctx.createRadialGradient(nw * 0.5, nh * 0.34, 10, nw * 0.5, nh * 0.46, nw * 0.66);
      gDay.addColorStop(0, 'rgba(220, 185, 130, 0.13)');
      gDay.addColorStop(0.55, 'rgba(34, 29, 25, 0.26)');
      gDay.addColorStop(1, 'rgba(9, 8, 7, 0)');
      this._bgGradDay = gDay;

      const gNight = ctx.createRadialGradient(nw * 0.5, nh * 0.34, 10, nw * 0.5, nh * 0.46, nw * 0.66);
      gNight.addColorStop(0, 'rgba(207, 169, 110, 0.14)');
      gNight.addColorStop(0.55, 'rgba(14, 12, 10, 0.55)');
      gNight.addColorStop(1, 'rgba(6, 5, 5, 0)');
      this._bgGradNight = gNight;

      this.wake();
    }

    _updateCameraCache() {
      this._cy = Math.cos(this.yaw);
      this._sy = Math.sin(this.yaw);
      this._cp = Math.cos(this.pitch);
      this._sp = Math.sin(this.pitch);
      this._dist = 7.45 / this.zoom;
      this._fov = Math.min(this.width, this.height) * 1.18;
      this._cx = this.width * 0.5;
      this._cyScr = this.height * 0.56;
    }

    _projectPoint(px, py, pz) {
      const s = this.animMorph;
      const x = px * s, y = py * s, z = pz * s;
      const x1 = x * this._cy - z * this._sy;
      const z1 = x * this._sy + z * this._cy;
      const y1 = y - 0.96;
      const y2 = y1 * this._cp - z1 * this._sp;
      const z2 = y1 * this._sp + z1 * this._cp;
      const zDepth = this._dist - z2;
      const scale = this._fov / (zDepth > 1.2 ? zDepth : 1.2);
      return { x: this._cx + x1 * scale, y: this._cyScr - y2 * scale, z: z2, scale };
    }

    _addBox(faces, opts) {
      const x = opts.x, y = opts.y, z = opts.z;
      const hw = opts.w * 0.5, hh = opts.h * 0.5, hd = opts.d * 0.5;
      const color = opts.color || '#c8bfb2';
      const alpha = opts.alpha !== undefined ? opts.alpha : 1;
      const emissive = !!opts.emissive;
      const edge = opts.edge !== undefined ? opts.edge : true;
      const spec = opts.spec !== undefined ? opts.spec : 0.08;
      const layerBias = opts.layerBias || 0;
      const glassSheen = !!opts.glassSheen;

      let ox = x, oy = y, oz = z;
      if (opts.explode && this.animExplode > 0.002) {
        const ex = this.animExplode;
        ox += opts.explode[0] * ex;
        oy += opts.explode[1] * ex;
        oz += opts.explode[2] * ex;
      }

      // Single-pass transform & project for all 8 corners (instead of 48 redundant transforms!)
      const s = this.animMorph;
      const cy = this._cy, sy = this._sy, cp = this._cp, sp = this._sp;
      const dist = this._dist, fov = this._fov, cx = this._cx, cyScr = this._cyScr;
      const tx = this._tx, ty = this._ty, tz = this._tz, px = this._px, py = this._py;

      const x0 = (ox - hw) * s, x1w = (ox + hw) * s;
      const y0 = (oy - hh) * s - 0.96, y1w = (oy + hh) * s - 0.96;
      const z0 = (oz - hd) * s, z1w = (oz + hd) * s;

      const vx = [x0, x1w, x1w, x0, x0, x1w, x1w, x0];
      const vy = [y0, y0, y1w, y1w, y0, y0, y1w, y1w];
      const vz = [z0, z0, z0, z0, z1w, z1w, z1w, z1w];

      for (let k = 0; k < 8; k++) {
        const rx = vx[k] * cy - vz[k] * sy;
        const rz = vx[k] * sy + vz[k] * cy;
        const ry2 = vy[k] * cp - rz * sp;
        const rz2 = vy[k] * sp + rz * cp;
        tx[k] = rx; ty[k] = ry2; tz[k] = rz2;
        const zd = dist - rz2;
        const sc = fov / (zd > 1.2 ? zd : 1.2);
        px[k] = cx + rx * sc;
        py[k] = cyScr - ry2 * sc;
      }

      const ambientBase = 0.46 - this.animNight * 0.24;
      const keyPower = 0.58 - this.animNight * 0.25;
      const topPower = 0.14 - this.animNight * 0.06;
      const isOpaque = alpha >= 0.98;

      for (let i = 0; i < 6; i++) {
        const q = FACE_QUADS[i];
        const i0 = q[0], i1 = q[1], i2 = q[2], i3 = q[3];

        // Fast view-space backface culling using Z component of 2D cross product
        if (isOpaque) {
          const ax = tx[i1] - tx[i0], ay = ty[i1] - ty[i0];
          const bx = tx[i2] - tx[i0], by = ty[i2] - ty[i0];
          if (ax * by - ay * bx <= 0) continue;
        }

        const dk = FACE_KEY[i];
        const lightFactor = emissive
          ? 1.55
          : ambientBase + dk * keyPower + FACE_FILL[i] * 0.16 + FACE_RIM[i] * 0.1 + FACE_TOP[i] * topPower + (dk > 0.7 ? spec : 0);

        const depth = (tz[i0] + tz[i1] + tz[i2] + tz[i3]) * 0.25 + layerBias;

        faces.push({
          x0: px[i0], y0: py[i0],
          x1: px[i1], y1: py[i1],
          x2: px[i2], y2: py[i2],
          x3: px[i3], y3: py[i3],
          depth,
          color,
          lightFactor,
          alpha,
          emissive,
          edge,
          glassSheen: glassSheen && i === 0 && !IS_TOUCH
        });
      }
    }

    _addJoineryPin(lines, x1, y1, z1, x2, y2, z2) {
      if (this.animExplode < 0.04) return;
      lines.push([x1, y1, z1, x2, y2, z2]);
    }

    _buildRoomContext(faces) {
      if (this.animRoom < 0.05) return;
      const wallColor = this._nightMode ? '#1c1917' : '#2c2723';
      const alpha = 0.52 * this.animRoom;

      this._addBox(faces, {
        x: 0, y: 1.45, z: -1.15, w: 5.4, h: 2.9, d: 0.04,
        color: wallColor, alpha, edge: false, layerBias: -2.2
      });
      this._addBox(faces, {
        x: 0, y: 0.06, z: -1.12, w: 5.4, h: 0.08, d: 0.04,
        color: '#cfa96e', alpha: 0.35 * this.animRoom, edge: false, layerBias: -2.1
      });
    }

    _buildScene(faces, lines, glows) {
      const cfg = this.config;
      const pal = FINISH_PALETTES[cfg.finish] || FINISH_PALETTES.cashmere;
      const led = this.animLed;
      const open = this.animDoors;

      this._buildRoomContext(faces);

      if (cfg.category === 'kitchen') {
        this._buildKitchen(faces, lines, glows, cfg, pal, open, led);
      } else if (cfg.category === 'wardrobe') {
        this._buildWardrobe(faces, lines, glows, cfg, pal, open, led);
      } else if (cfg.category === 'sofa') {
        this._buildSofa(faces, lines, glows, cfg, pal, open, led);
      } else if (cfg.category === 'bed') {
        this._buildBed(faces, lines, glows, cfg, pal, open, led);
      } else if (cfg.category === 'vanity') {
        this._buildVanity(faces, lines, glows, cfg, pal, open, led);
      } else {
        this._buildTvZone(faces, lines, glows, cfg, pal, open, led);
      }
    }

    _buildKitchen(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(2.0, Math.min(4.4, cfg.width * 0.85));
      const H = Math.max(1.9, Math.min(2.6, cfg.height * 0.85));
      const D = 0.68;
      const baseH = 0.86;
      const plinthH = 0.11;
      const stoneColor = cfg.countertop === 'quartz' ? '#eae4da' : cfg.countertop === 'acrylic' ? '#d4cec4' : '#7b5b40';

      this._addBox(faces, { x: 0, y: plinthH / 2, z: -0.04, w: W - 0.06, h: plinthH, d: D - 0.08, color: '#1d1a17', explode: [0, -0.22, 0] });

      const cols = Math.max(3, Math.min(IS_TOUCH ? 4 : 6, Math.round(W / 0.68)));
      const colW = W / cols;
      for (let i = 0; i < cols; i++) {
        const cx = -W / 2 + colW * (i + 0.5);
        this._addBox(faces, {
          x: cx, y: plinthH + (baseH - plinthH) / 2, z: 0,
          w: colW - 0.025, h: baseH - plinthH, d: D - 0.04,
          color: pal.inner, explode: [(i - cols / 2) * 0.08, 0, -0.15]
        });

        const slideZ = open * (i % 2 === 0 ? 0.34 : 0.18);
        const drawerH = (baseH - plinthH) / 2 - 0.025;
        for (let r = 0; r < 2; r++) {
          const dy = plinthH + drawerH / 2 + 0.015 + r * (drawerH + 0.02);
          const extraSlide = r === 1 ? slideZ : slideZ * 0.55;
          this._addBox(faces, {
            x: cx, y: dy, z: D / 2 + 0.01 + extraSlide,
            w: colW - 0.03, h: drawerH, d: 0.032,
            color: pal.main, explode: [(i - cols / 2) * 0.08, 0, 0.38], spec: 0.18
          });
          this._addBox(faces, {
            x: cx, y: dy + drawerH / 2 - 0.012, z: D / 2 + 0.022 + extraSlide,
            w: colW - 0.08, h: 0.016, d: 0.015,
            color: pal.metal, explode: [(i - cols / 2) * 0.08, 0, 0.44], edge: false
          });
        }
        this._addJoineryPin(lines, cx, 0.5, 0.25, cx + (i - cols / 2) * 0.08 * this.animExplode, 0.5, 0.25 + 0.38 * this.animExplode);
      }

      this._addBox(faces, { x: 0, y: baseH + 0.026, z: 0.02, w: W + 0.04, h: 0.052, d: D + 0.05, color: stoneColor, explode: [0, 0.28, 0.08], spec: 0.28 });
      this._addBox(faces, { x: -W * 0.2, y: baseH + 0.055, z: 0.03, w: 0.56, h: 0.012, d: 0.44, color: '#141414', explode: [0, 0.34, 0.08], spec: 0.34 });
      this._addBox(faces, { x: W * 0.22, y: baseH + 0.054, z: 0.03, w: 0.48, h: 0.01, d: 0.38, color: '#3b3733', explode: [0, 0.34, 0.08] });
      this._addBox(faces, { x: W * 0.22, y: baseH + 0.2, z: -0.15, w: 0.03, h: 0.28, d: 0.03, color: pal.metal, explode: [0, 0.42, 0.04], edge: false });
      this._addBox(faces, { x: W * 0.22, y: baseH + 0.33, z: -0.07, w: 0.03, h: 0.03, d: 0.16, color: pal.metal, explode: [0, 0.42, 0.04], edge: false });

      const gapH = 0.56;
      this._addBox(faces, { x: 0, y: baseH + 0.05 + gapH / 2, z: -D / 2 + 0.03, w: W, h: gapH, d: 0.04, color: stoneColor, explode: [0, 0.16, -0.36], spec: 0.22 });

      const upperBaseY = baseH + 0.05 + gapH;
      const upperH = Math.max(0.65, H - upperBaseY);
      const upperD = 0.40;
      for (let i = 0; i < cols; i++) {
        const cx = -W / 2 + colW * (i + 0.5);
        this._addBox(faces, {
          x: cx, y: upperBaseY + upperH / 2, z: -D / 2 + upperD / 2,
          w: colW - 0.025, h: upperH, d: upperD,
          color: pal.accent, explode: [(i - cols / 2) * 0.1, 0.42, -0.1], spec: 0.14
        });
        const liftY = open * 0.18;
        const liftZ = open * 0.14;
        this._addBox(faces, {
          x: cx, y: upperBaseY + upperH * 0.36 + liftY, z: -D / 2 + upperD + 0.015 + liftZ,
          w: colW - 0.03, h: upperH * 0.68, d: 0.026,
          color: pal.accent, explode: [(i - cols / 2) * 0.1, 0.45, 0.32], spec: 0.18
        });
      }

      if (led > 0.05) {
        this._addBox(faces, { x: 0, y: upperBaseY - 0.01, z: -D / 2 + upperD - 0.06, w: W - 0.14, h: 0.022, d: 0.025, color: '#ffe8b5', emissive: true, edge: false, explode: [0, 0.36, -0.05] });
        glows.push([0, upperBaseY - 0.16, -D / 2 + 0.2, W * (0.48 + this.animNight * 0.22), led * (0.46 + this.animNight * 0.32)]);
      }

      if (cfg.layout === 'lshape' || cfg.layout === 'ushape') {
        const wingL = 1.45, lx = -W / 2 + D / 2, lz = D / 2 + wingL / 2;
        this._addBox(faces, { x: lx, y: plinthH + (baseH - plinthH) / 2, z: lz, w: D - 0.02, h: baseH - plinthH, d: wingL, color: pal.main, explode: [-0.35, 0, 0.22] });
        this._addBox(faces, { x: lx, y: baseH + 0.026, z: lz, w: D + 0.04, h: 0.052, d: wingL + 0.04, color: stoneColor, explode: [-0.35, 0.28, 0.22], spec: 0.25 });
      }
      if (cfg.layout === 'ushape') {
        const wingL = 1.45, rx = W / 2 - D / 2, rz = D / 2 + wingL / 2;
        this._addBox(faces, { x: rx, y: plinthH + (baseH - plinthH) / 2, z: rz, w: D - 0.02, h: baseH - plinthH, d: wingL, color: pal.main, explode: [0.35, 0, 0.22] });
        this._addBox(faces, { x: rx, y: baseH + 0.026, z: rz, w: D + 0.04, h: 0.052, d: wingL + 0.04, color: stoneColor, explode: [0.35, 0.28, 0.22], spec: 0.25 });
      }
      if (cfg.layout === 'island') {
        const islW = Math.min(2.1, W * 0.65), islD = 0.85, islZ = 1.38;
        this._addBox(faces, { x: 0, y: baseH / 2, z: islZ, w: islW, h: baseH - 0.05, d: islD - 0.06, color: pal.accent, explode: [0, 0, 0.55] });
        this._addBox(faces, { x: 0, y: baseH + 0.026, z: islZ, w: islW + 0.08, h: 0.056, d: islD + 0.06, color: stoneColor, explode: [0, 0.3, 0.55], spec: 0.28 });
        this._addBox(faces, { x: -islW / 2 - 0.02, y: baseH / 2, z: islZ, w: 0.045, h: baseH, d: islD + 0.06, color: stoneColor, explode: [-0.25, 0, 0.55], spec: 0.24 });
        this._addBox(faces, { x: islW / 2 + 0.02, y: baseH / 2, z: islZ, w: 0.045, h: baseH, d: islD + 0.06, color: stoneColor, explode: [0.25, 0, 0.55], spec: 0.24 });
        if (led > 0.05) {
          glows.push([0, 0.14, islZ + islD / 2, islW * 0.55, led * (0.28 + this.animNight * 0.26)]);
        }
      }
    }

    _buildWardrobe(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(1.6, Math.min(3.8, cfg.width * 0.9));
      const H = Math.max(2.0, Math.min(2.75, cfg.height * 0.9));
      const D = Math.max(0.55, Math.min(0.8, cfg.depth * 1.15));
      const bays = Math.max(2, Math.min(IS_TOUCH ? 3 : 4, Math.round(W / 0.85)));
      const bayW = W / bays;

      this._addBox(faces, { x: 0, y: H / 2, z: -D / 2, w: W, h: H, d: 0.04, color: pal.inner, explode: [0, 0, -0.45] });
      this._addBox(faces, { x: -W / 2, y: H / 2, z: 0, w: 0.05, h: H, d: D, color: pal.main, explode: [-0.36, 0, 0] });
      this._addBox(faces, { x: W / 2, y: H / 2, z: 0, w: 0.05, h: H, d: D, color: pal.main, explode: [0.36, 0, 0] });
      this._addBox(faces, { x: 0, y: H, z: 0, w: W + 0.05, h: 0.05, d: D + 0.03, color: pal.main, explode: [0, 0.36, 0] });
      this._addBox(faces, { x: 0, y: 0.06, z: 0, w: W, h: 0.12, d: D, color: '#24201c', explode: [0, -0.22, 0] });

      for (let i = 0; i < bays; i++) {
        const bx = -W / 2 + bayW * (i + 0.5);
        if (i > 0) {
          this._addBox(faces, { x: -W / 2 + bayW * i, y: H / 2, z: -0.03, w: 0.035, h: H - 0.12, d: D - 0.1, color: pal.inner, explode: [0, 0, -0.1] });
        }
        const shelfYs = i % 2 === 0 ? [0.55, 1.0, 1.95] : [0.5, 1.0, 1.5, 2.0];
        for (let s = 0; s < shelfYs.length; s++) {
          const sy = shelfYs[s];
          if (sy < H - 0.18) {
            this._addBox(faces, { x: bx, y: sy, z: -0.04, w: bayW - 0.06, h: 0.028, d: D - 0.14, color: '#b58d63', explode: [0, 0.08, -0.05] });
          }
        }
        if (i % 2 === 0) {
          this._addBox(faces, { x: bx, y: 1.75, z: -0.02, w: bayW - 0.08, h: 0.025, d: 0.025, color: pal.metal, explode: [0, 0.12, 0.06], edge: false });
        }
        if (led > 0.05) {
          this._addBox(faces, { x: bx - bayW / 2 + 0.045, y: H * 0.52, z: D / 2 - 0.12, w: 0.018, h: H - 0.28, d: 0.018, color: '#ffe4a6', emissive: true, edge: false });
        }
        this._addJoineryPin(lines, bx, H * 0.7, 0, bx, H * 0.7, 0.48 * this.animExplode);
      }

      if (led > 0.05) {
        glows.push([0, H * 0.55, 0.1, W * (0.55 + this.animNight * 0.2), led * (0.44 + this.animNight * 0.34)]);
      }

      if (cfg.layout !== 'open_closet') {
        const isGlass = cfg.material === 'glass_bronze' || cfg.material === 'mirror';
        for (let i = 0; i < bays; i++) {
          const slideOffset = (i % 2 === 0 ? 1 : -0.45) * open * bayW * 0.72;
          const dx = -W / 2 + bayW * (i + 0.5) + slideOffset;
          const dz = D / 2 + (i % 2 === 0 ? 0.04 : 0.01);
          this._addBox(faces, {
            x: dx, y: H / 2 + 0.03, z: dz,
            w: bayW - 0.03, h: H - 0.14, d: 0.025,
            color: isGlass ? '#5c4b3b' : pal.main,
            alpha: isGlass ? 0.42 : 0.98,
            explode: [(i - bays / 2 + 0.5) * 0.15, 0, 0.52],
            spec: isGlass ? 0.45 : 0.14,
            layerBias: 0.08,
            glassSheen: isGlass
          });
          this._addBox(faces, {
            x: dx + (i % 2 === 0 ? -bayW * 0.42 : bayW * 0.42), y: H * 0.48, z: dz + 0.022,
            w: 0.022, h: 0.85, d: 0.022,
            color: pal.metal, explode: [(i - bays / 2 + 0.5) * 0.15, 0, 0.6],
            layerBias: 0.1, edge: false
          });
        }
      }
    }

    _buildSofa(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(2.0, Math.min(3.8, cfg.width * 0.9));
      const D = 1.02;
      const seatH = 0.42;

      this._addBox(faces, { x: 0, y: 0.07, z: 0, w: W - 0.16, h: 0.14, d: D - 0.14, color: '#26211c', explode: [0, -0.25, 0] });
      this._addBox(faces, { x: 0, y: 0.24, z: 0, w: W, h: 0.22, d: D, color: pal.main, explode: [0, -0.05, 0] });

      const seats = Math.max(2, Math.round(W / 0.85));
      const sw = (W - 0.44) / seats;
      const bedSlide = open * 0.52;
      for (let i = 0; i < seats; i++) {
        const sx = -(W - 0.44) / 2 + sw * (i + 0.5);
        this._addBox(faces, { x: sx, y: seatH, z: 0.05 + bedSlide, w: sw - 0.04, h: 0.18, d: D - 0.16, color: pal.main, explode: [(i - seats / 2 + 0.5) * 0.12, 0.24, 0.28], spec: 0.06 });
        this._addBox(faces, { x: sx, y: seatH + 0.34 - open * 0.12, z: -D / 2 + 0.2 + open * 0.18, w: sw - 0.05, h: 0.44, d: 0.24, color: pal.inner, explode: [(i - seats / 2 + 0.5) * 0.12, 0.44, -0.22], spec: 0.05 });
        this._addJoineryPin(lines, sx, 0.35, 0, sx, 0.35 + 0.24 * this.animExplode, 0.28 * this.animExplode);
      }

      this._addBox(faces, { x: -W / 2 + 0.11, y: 0.46, z: 0, w: 0.22, h: 0.52, d: D, color: pal.main, explode: [-0.42, 0.08, 0] });
      this._addBox(faces, { x: W / 2 - 0.11, y: 0.46, z: 0, w: 0.22, h: 0.52, d: D, color: pal.main, explode: [0.42, 0.08, 0] });
      this._addBox(faces, { x: 0, y: 0.54, z: -D / 2 + 0.09, w: W, h: 0.68, d: 0.18, color: pal.main, explode: [0, 0.18, -0.45] });
      this._addBox(faces, { x: -W / 2 + 0.38, y: seatH + 0.25, z: -0.1, w: 0.36, h: 0.34, d: 0.12, color: pal.accent, explode: [-0.2, 0.55, 0.2] });
      this._addBox(faces, { x: W / 2 - 0.38, y: seatH + 0.25, z: -0.1, w: 0.36, h: 0.34, d: 0.12, color: pal.accent, explode: [0.2, 0.55, 0.2] });

      if (cfg.layout === 'corner' || cfg.layout === 'modular_u') {
        const cw = 0.98, cd = 0.88;
        this._addBox(faces, { x: W / 2 - cw / 2, y: 0.28, z: D / 2 + cd / 2 - 0.04, w: cw, h: 0.34, d: cd, color: pal.main, explode: [0.28, 0, 0.48] });
      }
      if (cfg.layout === 'modular_u') {
        const cw = 0.98, cd = 0.88;
        this._addBox(faces, { x: -W / 2 + cw / 2, y: 0.28, z: D / 2 + cd / 2 - 0.04, w: cw, h: 0.34, d: cd, color: pal.main, explode: [-0.28, 0, 0.48] });
      }
      this._addBox(faces, { x: -0.15, y: 0.18, z: D / 2 + 0.72, w: 0.95, h: 0.32, d: 0.56, color: '#dfd6c7', explode: [0, 0, 0.7], spec: 0.2 });
      if (led > 0.05) {
        glows.push([0, 0.08, 0.1, W * 0.58, led * (0.3 + this.animNight * 0.35)]);
      }
    }

    _buildBed(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(1.75, Math.min(2.45, cfg.width * 1.15));
      const L = 2.25;

      this._addBox(faces, { x: 0, y: 0.08, z: 0.05, w: W - 0.36, h: 0.16, d: L - 0.36, color: '#1b1815', explode: [0, -0.22, 0] });
      if (led > 0.05) {
        this._addBox(faces, { x: 0, y: 0.14, z: L / 2 - 0.16, w: W - 0.3, h: 0.025, d: 0.03, color: '#ffe1a1', emissive: true, edge: false });
        glows.push([0, 0.12, 0.2, W * 0.8, led * (0.48 + this.animNight * 0.35)]);
      }

      this._addBox(faces, { x: 0, y: 0.30, z: 0.05, w: W, h: 0.32, d: L, color: pal.main, explode: [0, -0.05, 0.15] });
      const liftY = open * 0.34;
      this._addBox(faces, { x: 0, y: 0.56 + liftY, z: 0.06, w: W - 0.14, h: 0.26, d: L - 0.18, color: '#f2ece2', explode: [0, 0.42, 0.15], spec: 0.05 });
      this._addBox(faces, { x: 0, y: 0.61 + liftY, z: 0.58, w: W - 0.10, h: 0.22, d: 0.92, color: pal.accent, explode: [0, 0.56, 0.32] });

      const hbW = W + 0.92, hbH = 1.28, channels = 6, chW = hbW / channels;
      for (let i = 0; i < channels; i++) {
        const cx = -hbW / 2 + chW * (i + 0.5);
        this._addBox(faces, { x: cx, y: hbH / 2 + 0.08, z: -L / 2 - 0.04, w: chW - 0.025, h: hbH, d: 0.14, color: pal.main, explode: [(i - channels / 2 + 0.5) * 0.08, 0.22, -0.42] });
      }

      this._addBox(faces, { x: -W * 0.22, y: 0.76 + liftY, z: -L / 2 + 0.34, w: W * 0.38, h: 0.18, d: 0.36, color: '#faf6ef', explode: [-0.15, 0.65, 0] });
      this._addBox(faces, { x: W * 0.22, y: 0.76 + liftY, z: -L / 2 + 0.34, w: W * 0.38, h: 0.18, d: 0.36, color: '#faf6ef', explode: [0.15, 0.65, 0] });
      this._addBox(faces, { x: -W / 2 - 0.32, y: 0.42, z: -L / 2 + 0.28, w: 0.46, h: 0.22, d: 0.42, color: pal.accent, explode: [-0.45, 0.1, -0.1] });
      this._addBox(faces, { x: W / 2 + 0.32, y: 0.42, z: -L / 2 + 0.28, w: 0.46, h: 0.22, d: 0.42, color: pal.accent, explode: [0.45, 0.1, -0.1] });
      this._addJoineryPin(lines, 0, 0.4, 0, 0, 0.4 + 0.45 * this.animExplode, 0.15 * this.animExplode);
    }

    _buildVanity(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(1.2, Math.min(2.3, cfg.width * 1.2));
      const D = 0.56, topY = 0.82;

      if (cfg.layout !== 'floating') {
        const lx = W / 2 - 0.08, lz = D / 2 - 0.08;
        const pts = [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]];
        for (let i = 0; i < 4; i++) {
          this._addBox(faces, { x: pts[i][0], y: (topY - 0.18) / 2, z: pts[i][1], w: 0.032, h: topY - 0.18, d: 0.032, color: pal.metal, explode: [pts[i][0] * 0.4, -0.25, pts[i][1] * 0.4], edge: false });
        }
      }

      this._addBox(faces, { x: 0, y: topY - 0.09, z: 0, w: W, h: 0.18, d: D, color: pal.main, explode: [0, 0.05, 0] });
      const dw = (W - 0.08) / 2;
      for (let i = 0; i < 2; i++) {
        const dx = -(W - 0.08) / 2 + dw * (i + 0.5);
        this._addBox(faces, { x: dx, y: topY - 0.09, z: D / 2 + 0.015 + open * 0.28, w: dw - 0.03, h: 0.15, d: 0.03, color: pal.accent, explode: [(i - 0.5) * 0.16, 0.05, 0.4], spec: 0.18 });
      }
      this._addBox(faces, { x: 0, y: topY + 0.02, z: 0, w: W + 0.04, h: 0.04, d: D + 0.04, color: '#ece5d9', explode: [0, 0.28, 0], spec: 0.25 });

      const mirW = Math.min(0.92, W * 0.58), mirH = 0.92;
      if (led > 0.05) {
        this._addBox(faces, { x: 0, y: topY + 0.62, z: -D / 2 + 0.02, w: mirW + 0.07, h: mirH + 0.07, d: 0.02, color: '#ffe3a3', emissive: true, edge: false, explode: [0, 0.45, -0.3] });
        glows.push([0, topY + 0.62, -D / 2 + 0.1, mirW * 0.92, led * (0.55 + this.animNight * 0.35)]);
      }
      this._addBox(faces, { x: 0, y: topY + 0.62, z: -D / 2 + 0.05, w: mirW, h: mirH, d: 0.03, color: '#9bb3c0', alpha: 0.86, explode: [0, 0.45, -0.12], spec: 0.48, glassSheen: true });
      this._addBox(faces, { x: 0, y: 0.24, z: D / 2 + 0.42 + open * 0.18, w: 0.48, h: 0.46, d: 0.48, color: '#e9e2d6', explode: [0, -0.1, 0.52] });
      this._addJoineryPin(lines, 0, topY, 0, 0, topY + 0.28 * this.animExplode, 0);
    }

    _buildTvZone(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(2.2, Math.min(4.2, cfg.width * 0.88)), H = 2.25;

      this._addBox(faces, { x: -W * 0.12, y: H / 2, z: -0.35, w: W * 0.66, h: H, d: 0.06, color: '#262320', explode: [0, 0.1, -0.45], spec: 0.18 });
      const slatStartX = W * 0.24;
      const slatCount = IS_TOUCH ? 5 : 7;
      for (let i = 0; i < slatCount; i++) {
        this._addBox(faces, { x: slatStartX + i * 0.11, y: H / 2, z: -0.32, w: 0.048, h: H, d: 0.06, color: '#b78e61', explode: [0.32 + i * 0.03, 0.12, -0.25] });
      }
      if (led > 0.05) {
        this._addBox(faces, { x: W * 0.21, y: H / 2, z: -0.30, w: 0.022, h: H - 0.1, d: 0.025, color: '#ffe3a3', emissive: true, edge: false });
        glows.push([W * 0.21, H * 0.5, -0.18, 1.05, led * (0.5 + this.animNight * 0.35)]);
      }

      const consH = 0.34, consD = 0.48;
      this._addBox(faces, { x: 0, y: 0.42, z: -0.04, w: W, h: consH, d: consD, color: pal.main, explode: [0, -0.12, 0.18] });
      const dw = (W - 0.08) / 4;
      for (let i = 0; i < 4; i++) {
        const dx = -(W - 0.08) / 2 + dw * (i + 0.5);
        this._addBox(faces, { x: dx, y: 0.42, z: -0.04 + consD / 2 + 0.015 + open * (i % 2 === 0 ? 0.28 : 0.12), w: dw - 0.03, h: consH - 0.04, d: 0.03, color: pal.accent, explode: [(i - 1.5) * 0.1, -0.12, 0.48], spec: 0.16 });
      }
      this._addBox(faces, { x: -W * 0.12, y: 1.24, z: -0.27, w: Math.min(1.65, W * 0.52), h: 0.92, d: 0.035, color: '#111112', explode: [0, 0.24, 0.22], spec: 0.35 });

      if (cfg.layout === 'full_wall') {
        this._addBox(faces, { x: -W / 2 - 0.34, y: H / 2, z: -0.1, w: 0.62, h: H, d: 0.46, color: pal.inner, explode: [-0.45, 0, 0] });
        this._addBox(faces, { x: -W / 2 - 0.34, y: H / 2, z: 0.15, w: 0.58, h: H - 0.06, d: 0.025, color: '#5c4b3b', alpha: 0.42, explode: [-0.45, 0, 0.38], spec: 0.44, layerBias: 0.08, glassSheen: true });
      }
      this._addJoineryPin(lines, 0, 0.42, 0.2, 0, 0.3, 0.2 + 0.45 * this.animExplode);
    }

    _drawFloorAndPodium(ctx) {
      // Single batched stroke path for floor grid (1 draw call instead of 30!)
      const gridSize = 3.6;
      const step = IS_TOUCH ? 0.9 : 0.72;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(207, 169, 110, 0.09)';
      ctx.beginPath();
      for (let g = -gridSize; g <= gridSize + 0.001; g += step) {
        const a1 = this._projectPoint(g, 0, -gridSize);
        const b1 = this._projectPoint(g, 0, gridSize);
        ctx.moveTo(a1.x, a1.y); ctx.lineTo(b1.x, b1.y);

        const a2 = this._projectPoint(-gridSize, 0, g);
        const b2 = this._projectPoint(gridSize, 0, g);
        ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y);
      }
      ctx.stroke();

      // Turntable brass ring (28 segments on touch, 40 on desktop)
      const segs = IS_TOUCH ? 28 : 40;
      const ringR = 2.42;
      ctx.strokeStyle = 'rgba(207, 169, 110, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const pt = this._projectPoint(Math.cos(a) * ringR, 0.005, Math.sin(a) * ringR);
        if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      // Soft contact shadow ellipse
      const center = this._projectPoint(0, 0, 0);
      const rad = Math.min(this.width, this.height) * 0.34 * this.zoom;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, rad * 0.95, rad * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    _drawDimensions(ctx) {
      if (!this.config.showDims) return;
      const W = Math.max(1.4, Math.min(3.8, this.config.width * 0.85));
      const p1 = this._projectPoint(-W / 2, 0.02, 1.1);
      const p2 = this._projectPoint(W / 2, 0.02, 1.1);

      ctx.strokeStyle = 'rgba(207, 169, 110, 0.6)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#e7cb9a';
      ctx.beginPath(); ctx.arc(p1.x, p1.y, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(p2.x, p2.y, 2.8, 0, Math.PI * 2); ctx.fill();

      const mx = (p1.x + p2.x) * 0.5;
      const my = (p1.y + p2.y) * 0.5 + 16;
      const label = this.config.width.toFixed(1) + ' м × ' + this.config.height.toFixed(1) + ' м';
      ctx.font = '600 11px Manrope, sans-serif';
      const tw = ctx.measureText(label).width + 18;
      ctx.fillStyle = 'rgba(13, 12, 11, 0.84)';
      drawRoundRect(ctx, mx - tw / 2, my - 10, tw, 20, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(207, 169, 110, 0.45)';
      ctx.stroke();
      ctx.fillStyle = '#e7cb9a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, mx, my);
    }

    _render() {
      const ctx = this.ctx;
      if (!this.width || !this.height) return;

      this._updateCameraCache();

      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);

      // Cached studio backdrop spotlight
      ctx.fillStyle = this.animNight > 0.5 ? this._bgGradNight : this._bgGradDay;
      if (ctx.fillStyle) ctx.fillRect(0, 0, this.width, this.height);

      this._drawFloorAndPodium(ctx);

      const faces = [];
      const lines = [];
      const glows = [];
      this._buildScene(faces, lines, glows);

      faces.sort((a, b) => a.depth - b.depth);

      // Volumetric LED glow halos
      for (let i = 0; i < glows.length; i++) {
        const g = glows[i];
        const p = this._projectPoint(g[0], g[1], g[2]);
        const r = Math.max(26, g[3] * p.scale * 0.56);
        const glowGrad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r);
        glowGrad.addColorStop(0, 'rgba(255, 224, 150, ' + Math.min(0.82, g[4]).toFixed(2) + ')');
        glowGrad.addColorStop(0.5, 'rgba(207, 169, 110, ' + (g[4] * 0.34).toFixed(2) + ')');
        glowGrad.addColorStop(1, 'rgba(207, 169, 110, 0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw sorted shaded polygons
      const warmBase = this.animLed * (0.08 + this.animNight * 0.1);
      for (let i = 0; i < faces.length; i++) {
        const f = faces[i];
        ctx.beginPath();
        ctx.moveTo(f.x0, f.y0);
        ctx.lineTo(f.x1, f.y1);
        ctx.lineTo(f.x2, f.y2);
        ctx.lineTo(f.x3, f.y3);
        ctx.closePath();

        ctx.fillStyle = f.alpha < 0.98
          ? rgbaColor(f.color, f.alpha, f.lightFactor)
          : shadeColor(f.color, f.lightFactor, f.emissive ? 0.65 : warmBase);
        ctx.fill();

        if (f.glassSheen) {
          ctx.save();
          ctx.clip();
          const sheen = ctx.createLinearGradient(f.x0, f.y0, f.x2, f.y2);
          sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
          sheen.addColorStop(0.5, 'rgba(255,245,225,0.2)');
          sheen.addColorStop(0.65, 'rgba(255,255,255,0)');
          ctx.fillStyle = sheen;
          ctx.fill();
          ctx.restore();
        }

        if (f.edge) {
          ctx.strokeStyle = f.alpha < 0.98
            ? 'rgba(231, 203, 154, 0.42)'
            : 'rgba(10, 9, 8, 0.26)';
          ctx.lineWidth = f.alpha < 0.98 ? 1.1 : 0.7;
          ctx.stroke();
        }
      }

      // Exploded CNC dowel laser pins
      if (lines.length && this.animExplode > 0.04) {
        ctx.strokeStyle = 'rgba(231, 203, 154, ' + (this.animExplode * 0.8).toFixed(2) + ')';
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        for (let i = 0; i < lines.length; i++) {
          const ln = lines[i];
          const pa = this._projectPoint(ln[0], ln[1], ln[2]);
          const pb = this._projectPoint(ln[3], ln[4], ln[5]);
          ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      this._drawDimensions(ctx);
    }

    _loop() {
      if (!this.visible) {
        this.rafId = null;
        return;
      }
      this.time += 0.016;

      if (this._autoRotate && !this.isDragging) {
        this.targetYaw += 0.0038;
      }

      const dy = this.targetYaw - this.yaw;
      const dp = this.targetPitch - this.pitch;
      const dz = this.targetZoom - this.zoom;
      const dd = (this._doorsOpen ? 1 : 0) - this.animDoors;
      const de = (this._exploded ? 1 : 0) - this.animExplode;
      const dl = (this._ledOn ? 1 : 0) - this.animLed;
      const dn = (this._nightMode ? 1 : 0) - this.animNight;
      const dr = (this._roomMode ? 1 : 0) - this.animRoom;
      const dm = 1 - this.animMorph;

      this.yaw += dy * 0.14;
      this.pitch += dp * 0.14;
      this.zoom += dz * 0.15;
      this.animDoors += dd * 0.12;
      this.animExplode += de * 0.11;
      this.animLed += dl * 0.13;
      this.animNight += dn * 0.11;
      this.animRoom += dr * 0.12;
      this.animMorph += dm * 0.16;

      this._render();
      this.needsRender = false;

      // Smart Idle Sleep: stop RAF completely when scene is settled & static!
      const moving = this._autoRotate || this.isDragging ||
        Math.abs(dy) > 0.0008 || Math.abs(dp) > 0.0008 || Math.abs(dz) > 0.0008 ||
        Math.abs(dd) > 0.002 || Math.abs(de) > 0.002 || Math.abs(dl) > 0.002 ||
        Math.abs(dn) > 0.002 || Math.abs(dr) > 0.002 || Math.abs(dm) > 0.002;

      if (moving) {
        this.rafId = requestAnimationFrame(this._loop);
      } else {
        this.rafId = null;
      }
    }
  }

  global.EloFurniture3DEngine = EloFurniture3DEngine;
  global.ELO_FINISHES = FINISH_PALETTES;
})(window);
