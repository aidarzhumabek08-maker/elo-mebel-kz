/**
 * ELO MEBEL (elo_mebel.kz) — Ultra-Smooth 60fps 3D Architectural Furniture Engine v2.0
 * Features:
 *  - Offscreen visibility culling (zero lag when scrolling)
 *  - Architectural turntable podium with degree ticks & soft shadows
 *  - Toggleable Room Corner context (walls + skirting + warm ambient backdrop)
 *  - Studio Day / Evening LED atmosphere lighting mode
 *  - Glossy bronze glass specular streaks & beveled rim lighting
 *  - Animated doors/drawers/gaslift + 3D CNC Exploded View with pulsing dowel pins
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

  const RGB_CACHE = new Map();
  function hexToRgb(hex) {
    let cached = RGB_CACHE.get(hex);
    if (cached) return cached;
    const h = hex.replace('#', '');
    cached = {
      r: parseInt(h.substring(0, 2), 16),
      g: parseInt(h.substring(2, 4), 16),
      b: parseInt(h.substring(4, 6), 16)
    };
    RGB_CACHE.set(hex, cached);
    return cached;
  }

  function shadeColor(hex, factor, warmTint = 0) {
    const { r, g, b } = hexToRgb(hex);
    const nr = Math.max(0, Math.min(255, Math.round(r * factor + warmTint * 34)));
    const ng = Math.max(0, Math.min(255, Math.round(g * factor + warmTint * 21)));
    const nb = Math.max(0, Math.min(255, Math.round(b * factor + warmTint * 5)));
    return `rgb(${nr},${ng},${nb})`;
  }

  function rgbaColor(hex, alpha, factor = 1) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${Math.min(255, Math.round(r * factor))},${Math.min(255, Math.round(g * factor))},${Math.min(255, Math.round(b * factor))},${alpha})`;
  }

  function sub(a, b) { return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z }; }
  function cross(a, b) {
    return {
      x: a.y * b.z - a.z * b.y,
      y: a.z * b.x - a.x * b.z,
      z: a.x * b.y - a.y * b.x
    };
  }
  function dot(a, b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
  function normalize(v) {
    const l = Math.hypot(v.x, v.y, v.z) || 1;
    return { x: v.x / l, y: v.y / l, z: v.z / l };
  }

  const KEY_LIGHT = normalize({ x: 0.58, y: 0.85, z: 0.62 });
  const FILL_LIGHT = normalize({ x: -0.72, y: 0.34, z: -0.4 });
  const RIM_LIGHT = normalize({ x: 0.12, y: 0.45, z: -0.88 });

  class EloFurniture3DEngine {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Interactive camera state
      this.yaw = options.yaw ?? -0.58;
      this.pitch = options.pitch ?? 0.34;
      this.zoom = options.zoom ?? 1.05;
      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.targetZoom = this.zoom;

      // Interactive modes
      this.autoRotate = options.autoRotate ?? true;
      this.doorsOpen = false;
      this.exploded = false;
      this.ledOn = true;
      this.roomMode = options.roomMode ?? true;
      this.nightMode = options.nightMode ?? false;

      // Smooth spring animation values
      this.animDoors = 0;
      this.animExplode = 0;
      this.animLed = 1;
      this.animNight = this.nightMode ? 1 : 0;
      this.animRoom = this.roomMode ? 1 : 0;
      this.animMorph = 1;
      this.time = 0;

      // Config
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

      this._bindEvents();
      this._observeVisibility();
      this._resize();
      this._loop = this._loop.bind(this);
      this._startLoop();
    }

    setConfig(partial) {
      const catChanged = partial.category && partial.category !== this.config.category;
      Object.assign(this.config, partial);
      if (catChanged) {
        // Gentle architectural scale-in pop on category switch
        this.animMorph = 0.86;
      }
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
      this.autoRotate = false;
    }

    _observeVisibility() {
      if (typeof IntersectionObserver === 'undefined') return;
      const io = new IntersectionObserver((entries) => {
        const entry = entries[0];
        this.visible = entry.isIntersecting;
        if (this.visible) {
          this._resize();
          this._startLoop();
        } else if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      }, { rootMargin: '120px' });
      io.observe(this.canvas);
    }

    _startLoop() {
      if (!this.rafId && this.visible) {
        this.rafId = requestAnimationFrame(this._loop);
      }
    }

    _bindEvents() {
      const el = this.canvas;
      const onDown = (x, y) => {
        this.isDragging = true;
        this.lastPointer = { x, y };
      };
      const onMove = (x, y) => {
        if (!this.isDragging) return;
        const dx = x - this.lastPointer.x;
        const dy = y - this.lastPointer.y;
        this.lastPointer = { x, y };
        this.targetYaw += dx * 0.0082;
        this.targetPitch = Math.max(0.06, Math.min(1.22, this.targetPitch + dy * 0.0062));
        this.autoRotate = false;
      };
      const onUp = () => { this.isDragging = false; };

      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') {
          el.setPointerCapture(e.pointerId);
        }
        onDown(e.clientX, e.clientY);
      });
      el.addEventListener('pointermove', (e) => onMove(e.clientX, e.clientY));
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);

      el.addEventListener('wheel', (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.07 : 0.07;
        this.targetZoom = Math.max(0.68, Math.min(1.55, this.targetZoom + delta));
      }, { passive: false });

      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => this._resize(), 90);
      });
    }

    _resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
    }

    _transform(p) {
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
      const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch);

      const s = this.animMorph;
      const px = p.x * s;
      const py = p.y * s;
      const pz = p.z * s;

      const x1 = px * cy - pz * sy;
      const z1 = px * sy + pz * cy;
      const y1 = py - 0.96;

      const y2 = y1 * cp - z1 * sp;
      const z2 = y1 * sp + z1 * cp;

      return { x: x1, y: y2, z: z2 };
    }

    _project(p) {
      const t = this._transform(p);
      const dist = 7.45 / this.zoom;
      const fov = Math.min(this.width, this.height) * 1.18;
      const zDepth = dist - t.z;
      const scale = fov / Math.max(1.2, zDepth);
      return {
        x: this.width * 0.5 + t.x * scale,
        y: this.height * 0.56 - t.y * scale,
        z: t.z,
        scale
      };
    }

    _addBox(faces, opts) {
      const {
        x, y, z, w, h, d,
        color = '#c8bfb2',
        alpha = 1,
        emissive = false,
        edge = true,
        explode = [0, 0, 0],
        spec = 0.08,
        layerBias = 0,
        glassSheen = false
      } = opts;

      const ex = this.animExplode;
      const ox = x + explode[0] * ex;
      const oy = y + explode[1] * ex;
      const oz = z + explode[2] * ex;

      const hw = w / 2, hh = h / 2, hd = d / 2;
      const v = [
        { x: ox - hw, y: oy - hh, z: oz - hd },
        { x: ox + hw, y: oy - hh, z: oz - hd },
        { x: ox + hw, y: oy + hh, z: oz - hd },
        { x: ox - hw, y: oy + hh, z: oz - hd },
        { x: ox - hw, y: oy - hh, z: oz + hd },
        { x: ox + hw, y: oy - hh, z: oz + hd },
        { x: ox + hw, y: oy + hh, z: oz + hd },
        { x: ox - hw, y: oy + hh, z: oz + hd }
      ];

      const quads = [
        [4, 5, 6, 7],
        [1, 0, 3, 2],
        [7, 6, 2, 3],
        [0, 1, 5, 4],
        [5, 1, 2, 6],
        [0, 4, 7, 3]
      ];

      const ambientBase = 0.46 - this.animNight * 0.24;
      const keyPower = 0.58 - this.animNight * 0.25;

      for (let i = 0; i < quads.length; i++) {
        const idx = quads[i];
        const pts3 = [v[idx[0]], v[idx[1]], v[idx[2]], v[idx[3]]];
        const tPts = pts3.map((p) => this._transform(p));

        const nView = cross(sub(tPts[1], tPts[0]), sub(tPts[2], tPts[0]));
        if (alpha >= 0.98 && nView.z <= 0) continue;

        const nWorld = normalize(cross(sub(pts3[1], pts3[0]), sub(pts3[2], pts3[0])));
        const diffKey = Math.max(0, dot(nWorld, KEY_LIGHT));
        const diffFill = Math.max(0, dot(nWorld, FILL_LIGHT));
        const diffRim = Math.max(0, dot(nWorld, RIM_LIGHT));
        const topBoost = Math.max(0, nWorld.y) * (0.14 - this.animNight * 0.06);
        const lightFactor = emissive
          ? 1.55
          : ambientBase + diffKey * keyPower + diffFill * 0.16 + diffRim * 0.1 + topBoost + (diffKey > 0.7 ? spec : 0);

        const proj = pts3.map((p) => this._project(p));
        const depth = (tPts[0].z + tPts[1].z + tPts[2].z + tPts[3].z) * 0.25 + layerBias;

        faces.push({
          proj,
          depth,
          color,
          lightFactor,
          alpha,
          emissive,
          edge,
          glassSheen: glassSheen && i === 0
        });
      }
    }

    _addJoineryPin(lines, x1, y1, z1, x2, y2, z2) {
      if (this.animExplode < 0.04) return;
      lines.push({ a: { x: x1, y: y1, z: z1 }, b: { x: x2, y: y2, z: z2 } });
    }

    _buildRoomContext(faces) {
      if (this.animRoom < 0.05) return;
      const wallColor = this.nightMode ? '#1c1917' : '#2c2723';
      const plinthColor = '#cfa96e';
      const alpha = 0.55 * this.animRoom;

      // Subtle architectural back wall panel
      this._addBox(faces, {
        x: 0, y: 1.45, z: -1.15, w: 5.4, h: 2.9, d: 0.04,
        color: wallColor, alpha, edge: false, layerBias: -2.2
      });
      // Brass architectural wall molding line
      this._addBox(faces, {
        x: 0, y: 0.06, z: -1.12, w: 5.4, h: 0.08, d: 0.04,
        color: plinthColor, alpha: 0.35 * this.animRoom, edge: false, layerBias: -2.1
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

      const cols = Math.max(3, Math.round(W / 0.65));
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
            color: pal.metal, explode: [(i - cols / 2) * 0.08, 0, 0.44]
          });
        }
        this._addJoineryPin(lines, cx, 0.5, 0.25, cx + (i - cols / 2) * 0.08 * this.animExplode, 0.5, 0.25 + 0.38 * this.animExplode);
      }

      // Countertop
      this._addBox(faces, {
        x: 0, y: baseH + 0.026, z: 0.02,
        w: W + 0.04, h: 0.052, d: D + 0.05,
        color: stoneColor, explode: [0, 0.28, 0.08], spec: 0.28
      });

      // Induction hob + sink + brass faucet
      this._addBox(faces, { x: -W * 0.2, y: baseH + 0.055, z: 0.03, w: 0.56, h: 0.012, d: 0.44, color: '#141414', explode: [0, 0.34, 0.08], spec: 0.34 });
      this._addBox(faces, { x: W * 0.22, y: baseH + 0.054, z: 0.03, w: 0.48, h: 0.01, d: 0.38, color: '#3b3733', explode: [0, 0.34, 0.08] });
      this._addBox(faces, { x: W * 0.22, y: baseH + 0.2, z: -0.15, w: 0.03, h: 0.28, d: 0.03, color: pal.metal, explode: [0, 0.42, 0.04] });
      this._addBox(faces, { x: W * 0.22, y: baseH + 0.33, z: -0.07, w: 0.03, h: 0.03, d: 0.16, color: pal.metal, explode: [0, 0.42, 0.04] });

      // Backsplash
      const gapH = 0.56;
      this._addBox(faces, {
        x: 0, y: baseH + 0.05 + gapH / 2, z: -D / 2 + 0.03,
        w: W, h: gapH, d: 0.04,
        color: stoneColor, explode: [0, 0.16, -0.36], spec: 0.22
      });

      // Upper cabinets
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

      // Warm Under-Cabinet LED Strip
      if (led > 0.05) {
        this._addBox(faces, {
          x: 0, y: upperBaseY - 0.01, z: -D / 2 + upperD - 0.06,
          w: W - 0.14, h: 0.022, d: 0.025,
          color: '#ffe8b5', emissive: true, edge: false, explode: [0, 0.36, -0.05]
        });
        glows.push({
          pos: { x: 0, y: upperBaseY - 0.16, z: -D / 2 + 0.2 },
          radius: W * (0.48 + this.animNight * 0.22),
          intensity: led * (0.46 + this.animNight * 0.32)
        });
      }

      if (cfg.layout === 'lshape' || cfg.layout === 'ushape') {
        const wingL = 1.45;
        const lx = -W / 2 + D / 2;
        const lz = D / 2 + wingL / 2;
        this._addBox(faces, { x: lx, y: plinthH + (baseH - plinthH) / 2, z: lz, w: D - 0.02, h: baseH - plinthH, d: wingL, color: pal.main, explode: [-0.35, 0, 0.22] });
        this._addBox(faces, { x: lx, y: baseH + 0.026, z: lz, w: D + 0.04, h: 0.052, d: wingL + 0.04, color: stoneColor, explode: [-0.35, 0.28, 0.22], spec: 0.25 });
      }
      if (cfg.layout === 'ushape') {
        const wingL = 1.45;
        const rx = W / 2 - D / 2;
        const rz = D / 2 + wingL / 2;
        this._addBox(faces, { x: rx, y: plinthH + (baseH - plinthH) / 2, z: rz, w: D - 0.02, h: baseH - plinthH, d: wingL, color: pal.main, explode: [0.35, 0, 0.22] });
        this._addBox(faces, { x: rx, y: baseH + 0.026, z: rz, w: D + 0.04, h: 0.052, d: wingL + 0.04, color: stoneColor, explode: [0.35, 0.28, 0.22], spec: 0.25 });
      }
      if (cfg.layout === 'island') {
        const islW = Math.min(2.1, W * 0.65);
        const islD = 0.85;
        const islZ = 1.38;
        this._addBox(faces, { x: 0, y: baseH / 2, z: islZ, w: islW, h: baseH - 0.05, d: islD - 0.06, color: pal.accent, explode: [0, 0, 0.55] });
        this._addBox(faces, { x: 0, y: baseH + 0.026, z: islZ, w: islW + 0.08, h: 0.056, d: islD + 0.06, color: stoneColor, explode: [0, 0.3, 0.55], spec: 0.28 });
        this._addBox(faces, { x: -islW / 2 - 0.02, y: baseH / 2, z: islZ, w: 0.045, h: baseH, d: islD + 0.06, color: stoneColor, explode: [-0.25, 0, 0.55], spec: 0.24 });
        this._addBox(faces, { x: islW / 2 + 0.02, y: baseH / 2, z: islZ, w: 0.045, h: baseH, d: islD + 0.06, color: stoneColor, explode: [0.25, 0, 0.55], spec: 0.24 });
        if (led > 0.05) {
          glows.push({ pos: { x: 0, y: 0.14, z: islZ + islD / 2 }, radius: islW * 0.55, intensity: led * (0.28 + this.animNight * 0.26) });
        }
      }
    }

    _buildWardrobe(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(1.6, Math.min(3.8, cfg.width * 0.9));
      const H = Math.max(2.0, Math.min(2.75, cfg.height * 0.9));
      const D = Math.max(0.55, Math.min(0.8, cfg.depth * 1.15));
      const bays = Math.max(2, Math.min(4, Math.round(W / 0.85)));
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
        const shelfYs = i % 2 === 0 ? [0.55, 1.0, 1.95] : [0.45, 0.9, 1.35, 1.8, 2.15];
        for (const sy of shelfYs) {
          if (sy < H - 0.18) {
            this._addBox(faces, { x: bx, y: sy, z: -0.04, w: bayW - 0.06, h: 0.028, d: D - 0.14, color: '#b58d63', explode: [0, 0.08, -0.05] });
          }
        }
        if (i % 2 === 0) {
          this._addBox(faces, { x: bx, y: 1.75, z: -0.02, w: bayW - 0.08, h: 0.025, d: 0.025, color: pal.metal, explode: [0, 0.12, 0.06] });
        }
        if (led > 0.05) {
          this._addBox(faces, {
            x: bx - bayW / 2 + 0.045, y: H * 0.52, z: D / 2 - 0.12,
            w: 0.018, h: H - 0.28, d: 0.018,
            color: '#ffe4a6', emissive: true, edge: false
          });
        }
        this._addJoineryPin(lines, bx, H * 0.7, 0, bx, H * 0.7, 0.48 * this.animExplode);
      }

      if (led > 0.05) {
        glows.push({ pos: { x: 0, y: H * 0.55, z: 0.1 }, radius: W * (0.55 + this.animNight * 0.2), intensity: led * (0.44 + this.animNight * 0.34) });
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
            layerBias: 0.1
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
        this._addBox(faces, {
          x: sx, y: seatH, z: 0.05 + bedSlide,
          w: sw - 0.04, h: 0.18, d: D - 0.16,
          color: pal.main, explode: [(i - seats / 2 + 0.5) * 0.12, 0.24, 0.28], spec: 0.06
        });
        this._addBox(faces, {
          x: sx, y: seatH + 0.34 - open * 0.12, z: -D / 2 + 0.2 + open * 0.18,
          w: sw - 0.05, h: 0.44, d: 0.24,
          color: pal.inner, explode: [(i - seats / 2 + 0.5) * 0.12, 0.44, -0.22], spec: 0.05
        });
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
        glows.push({ pos: { x: 0, y: 0.08, z: 0.1 }, radius: W * 0.58, intensity: led * (0.3 + this.animNight * 0.35) });
      }
    }

    _buildBed(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(1.75, Math.min(2.45, cfg.width * 1.15));
      const L = 2.25;

      this._addBox(faces, { x: 0, y: 0.08, z: 0.05, w: W - 0.36, h: 0.16, d: L - 0.36, color: '#1b1815', explode: [0, -0.22, 0] });
      if (led > 0.05) {
        this._addBox(faces, { x: 0, y: 0.14, z: L / 2 - 0.16, w: W - 0.3, h: 0.025, d: 0.03, color: '#ffe1a1', emissive: true, edge: false });
        glows.push({ pos: { x: 0, y: 0.12, z: 0.2 }, radius: W * 0.8, intensity: led * (0.48 + this.animNight * 0.35) });
      }

      this._addBox(faces, { x: 0, y: 0.30, z: 0.05, w: W, h: 0.32, d: L, color: pal.main, explode: [0, -0.05, 0.15] });
      const liftY = open * 0.34;
      this._addBox(faces, { x: 0, y: 0.56 + liftY, z: 0.06, w: W - 0.14, h: 0.26, d: L - 0.18, color: '#f2ece2', explode: [0, 0.42, 0.15], spec: 0.05 });
      this._addBox(faces, { x: 0, y: 0.61 + liftY, z: 0.58, w: W - 0.10, h: 0.22, d: 0.92, color: pal.accent, explode: [0, 0.56, 0.32] });

      const hbW = W + 0.92;
      const hbH = 1.28;
      const channels = 6;
      const chW = hbW / channels;
      for (let i = 0; i < channels; i++) {
        const cx = -hbW / 2 + chW * (i + 0.5);
        this._addBox(faces, {
          x: cx, y: hbH / 2 + 0.08, z: -L / 2 - 0.04,
          w: chW - 0.025, h: hbH, d: 0.14,
          color: pal.main, explode: [(i - channels / 2 + 0.5) * 0.08, 0.22, -0.42]
        });
      }

      this._addBox(faces, { x: -W * 0.22, y: 0.76 + liftY, z: -L / 2 + 0.34, w: W * 0.38, h: 0.18, d: 0.36, color: '#faf6ef', explode: [-0.15, 0.65, 0] });
      this._addBox(faces, { x: W * 0.22, y: 0.76 + liftY, z: -L / 2 + 0.34, w: W * 0.38, h: 0.18, d: 0.36, color: '#faf6ef', explode: [0.15, 0.65, 0] });
      this._addBox(faces, { x: -W / 2 - 0.32, y: 0.42, z: -L / 2 + 0.28, w: 0.46, h: 0.22, d: 0.42, color: pal.accent, explode: [-0.45, 0.1, -0.1] });
      this._addBox(faces, { x: W / 2 + 0.32, y: 0.42, z: -L / 2 + 0.28, w: 0.46, h: 0.22, d: 0.42, color: pal.accent, explode: [0.45, 0.1, -0.1] });
      this._addJoineryPin(lines, 0, 0.4, 0, 0, 0.4 + 0.45 * this.animExplode, 0.15 * this.animExplode);
    }

    _buildVanity(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(1.2, Math.min(2.3, cfg.width * 1.2));
      const D = 0.56;
      const topY = 0.82;

      if (cfg.layout !== 'floating') {
        const lx = W / 2 - 0.08, lz = D / 2 - 0.08;
        [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]].forEach(([px, pz]) => {
          this._addBox(faces, { x: px, y: (topY - 0.18) / 2, z: pz, w: 0.032, h: topY - 0.18, d: 0.032, color: pal.metal, explode: [px * 0.4, -0.25, pz * 0.4] });
        });
      }

      this._addBox(faces, { x: 0, y: topY - 0.09, z: 0, w: W, h: 0.18, d: D, color: pal.main, explode: [0, 0.05, 0] });
      const dw = (W - 0.08) / 2;
      for (let i = 0; i < 2; i++) {
        const dx = -(W - 0.08) / 2 + dw * (i + 0.5);
        this._addBox(faces, {
          x: dx, y: topY - 0.09, z: D / 2 + 0.015 + open * 0.28,
          w: dw - 0.03, h: 0.15, d: 0.03,
          color: pal.accent, explode: [(i - 0.5) * 0.16, 0.05, 0.4], spec: 0.18
        });
      }

      this._addBox(faces, { x: 0, y: topY + 0.02, z: 0, w: W + 0.04, h: 0.04, d: D + 0.04, color: '#ece5d9', explode: [0, 0.28, 0], spec: 0.25 });

      const mirW = Math.min(0.92, W * 0.58);
      const mirH = 0.92;
      if (led > 0.05) {
        this._addBox(faces, { x: 0, y: topY + 0.62, z: -D / 2 + 0.02, w: mirW + 0.07, h: mirH + 0.07, d: 0.02, color: '#ffe3a3', emissive: true, edge: false, explode: [0, 0.45, -0.3] });
        glows.push({ pos: { x: 0, y: topY + 0.62, z: -D / 2 + 0.1 }, radius: mirW * 0.92, intensity: led * (0.55 + this.animNight * 0.35) });
      }
      this._addBox(faces, { x: 0, y: topY + 0.62, z: -D / 2 + 0.05, w: mirW, h: mirH, d: 0.03, color: '#9bb3c0', alpha: 0.86, explode: [0, 0.45, -0.12], spec: 0.48, glassSheen: true });
      this._addBox(faces, { x: 0, y: 0.24, z: D / 2 + 0.42 + open * 0.18, w: 0.48, h: 0.46, d: 0.48, color: '#e9e2d6', explode: [0, -0.1, 0.52] });
      this._addJoineryPin(lines, 0, topY, 0, 0, topY + 0.28 * this.animExplode, 0);
    }

    _buildTvZone(faces, lines, glows, cfg, pal, open, led) {
      const W = Math.max(2.2, Math.min(4.2, cfg.width * 0.88));
      const H = 2.25;

      this._addBox(faces, { x: -W * 0.12, y: H / 2, z: -0.35, w: W * 0.66, h: H, d: 0.06, color: '#262320', explode: [0, 0.1, -0.45], spec: 0.18 });
      const slatStartX = W * 0.24;
      for (let i = 0; i < 7; i++) {
        this._addBox(faces, {
          x: slatStartX + i * 0.09, y: H / 2, z: -0.32,
          w: 0.045, h: H, d: 0.06,
          color: '#b78e61', explode: [0.32 + i * 0.03, 0.12, -0.25]
        });
      }
      if (led > 0.05) {
        this._addBox(faces, { x: W * 0.21, y: H / 2, z: -0.30, w: 0.022, h: H - 0.1, d: 0.025, color: '#ffe3a3', emissive: true, edge: false });
        glows.push({ pos: { x: W * 0.21, y: H * 0.5, z: -0.18 }, radius: 1.05, intensity: led * (0.5 + this.animNight * 0.35) });
      }

      const consH = 0.34, consD = 0.48;
      this._addBox(faces, { x: 0, y: 0.42, z: -0.04, w: W, h: consH, d: consD, color: pal.main, explode: [0, -0.12, 0.18] });
      const dw = (W - 0.08) / 4;
      for (let i = 0; i < 4; i++) {
        const dx = -(W - 0.08) / 2 + dw * (i + 0.5);
        this._addBox(faces, {
          x: dx, y: 0.42, z: -0.04 + consD / 2 + 0.015 + open * (i % 2 === 0 ? 0.28 : 0.12),
          w: dw - 0.03, h: consH - 0.04, d: 0.03,
          color: pal.accent, explode: [(i - 1.5) * 0.1, -0.12, 0.48], spec: 0.16
        });
      }

      this._addBox(faces, { x: -W * 0.12, y: 1.24, z: -0.27, w: Math.min(1.65, W * 0.52), h: 0.92, d: 0.035, color: '#111112', explode: [0, 0.24, 0.22], spec: 0.35 });

      if (cfg.layout === 'full_wall') {
        this._addBox(faces, { x: -W / 2 - 0.34, y: H / 2, z: -0.1, w: 0.62, h: H, d: 0.46, color: pal.inner, explode: [-0.45, 0, 0] });
        this._addBox(faces, { x: -W / 2 - 0.34, y: H / 2, z: 0.15, w: 0.58, h: H - 0.06, d: 0.025, color: '#5c4b3b', alpha: 0.42, explode: [-0.45, 0, 0.38], spec: 0.44, layerBias: 0.08, glassSheen: true });
      }
      this._addJoineryPin(lines, 0, 0.42, 0.2, 0, 0.3, 0.2 + 0.45 * this.animExplode);
    }

    _drawFloorAndPodium(ctx) {
      const gridSize = 4.2;
      const step = 0.6;
      ctx.save();
      ctx.lineWidth = 1;
      for (let g = -gridSize; g <= gridSize + 0.001; g += step) {
        const fade = Math.max(0.02, (0.12 - this.animNight * 0.04) - Math.abs(g) * 0.022);
        ctx.strokeStyle = `rgba(207, 169, 110, ${fade})`;

        const a1 = this._project({ x: g, y: 0, z: -gridSize });
        const b1 = this._project({ x: g, y: 0, z: gridSize });
        ctx.beginPath(); ctx.moveTo(a1.x, a1.y); ctx.lineTo(b1.x, b1.y); ctx.stroke();

        const a2 = this._project({ x: -gridSize, y: 0, z: g });
        const b2 = this._project({ x: gridSize, y: 0, z: g });
        ctx.beginPath(); ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
      }

      // Architectural Turntable Brass Ring on Floor
      const ringR = 2.45;
      ctx.strokeStyle = `rgba(207, 169, 110, ${0.26 + Math.sin(this.time * 1.4) * 0.06})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const pt = this._project({ x: Math.cos(a) * ringR, y: 0.005, z: Math.sin(a) * ringR });
        if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      // Contact shadow
      const center = this._project({ x: 0, y: 0, z: 0 });
      const rad = Math.min(this.width, this.height) * 0.35 * this.zoom;
      const grad = ctx.createRadialGradient(center.x, center.y, rad * 0.05, center.x, center.y, rad);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
      grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.24)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(center.x, center.y, rad * 1.15, rad * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawDimensions(ctx) {
      if (!this.config.showDims) return;
      const W = Math.max(1.4, Math.min(3.8, this.config.width * 0.85));
      const p1 = this._project({ x: -W / 2, y: 0.02, z: 1.1 });
      const p2 = this._project({ x: W / 2, y: 0.02, z: 1.1 });

      ctx.save();
      ctx.strokeStyle = 'rgba(207, 169, 110, 0.6)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
      ctx.setLineDash([]);

      [p1, p2].forEach((pt) => {
        ctx.fillStyle = '#e7cb9a';
        ctx.beginPath(); ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2); ctx.fill();
      });

      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2 + 16;
      const label = `${this.config.width.toFixed(1)} м × ${this.config.height.toFixed(1)} м`;
      ctx.font = '600 11px Manrope, sans-serif';
      const tw = ctx.measureText(label).width + 18;
      ctx.fillStyle = 'rgba(13, 12, 11, 0.82)';
      ctx.beginPath();
      ctx.roundRect(mx - tw / 2, my - 10, tw, 20, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(207, 169, 110, 0.45)';
      ctx.stroke();
      ctx.fillStyle = '#e7cb9a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, mx, my);
      ctx.restore();
    }

    _render() {
      const ctx = this.ctx;
      if (!this.width || !this.height) return;

      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.clearRect(0, 0, this.width, this.height);

      // Studio atmosphere backdrop
      const bgGrad = ctx.createRadialGradient(
        this.width * 0.5, this.height * 0.34, 10,
        this.width * 0.5, this.height * 0.46, this.width * 0.66
      );
      if (this.animNight > 0.5) {
        bgGrad.addColorStop(0, 'rgba(207, 169, 110, 0.14)');
        bgGrad.addColorStop(0.55, 'rgba(14, 12, 10, 0.55)');
        bgGrad.addColorStop(1, 'rgba(6, 5, 5, 0)');
      } else {
        bgGrad.addColorStop(0, 'rgba(220, 185, 130, 0.13)');
        bgGrad.addColorStop(0.55, 'rgba(34, 29, 25, 0.28)');
        bgGrad.addColorStop(1, 'rgba(9, 8, 7, 0)');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, this.width, this.height);

      this._drawFloorAndPodium(ctx);

      const faces = [];
      const lines = [];
      const glows = [];
      this._buildScene(faces, lines, glows);

      faces.sort((a, b) => a.depth - b.depth);

      // Volumetric LED halos
      for (const g of glows) {
        const p = this._project(g.pos);
        const r = Math.max(26, g.radius * p.scale * 0.58);
        const glowGrad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r);
        glowGrad.addColorStop(0, `rgba(255, 224, 150, ${Math.min(0.85, g.intensity)})`);
        glowGrad.addColorStop(0.5, `rgba(207, 169, 110, ${g.intensity * 0.36})`);
        glowGrad.addColorStop(1, 'rgba(207, 169, 110, 0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Polygons
      for (let i = 0; i < faces.length; i++) {
        const f = faces[i];
        const p = f.proj;
        ctx.beginPath();
        ctx.moveTo(p[0].x, p[0].y);
        ctx.lineTo(p[1].x, p[1].y);
        ctx.lineTo(p[2].x, p[2].y);
        ctx.lineTo(p[3].x, p[3].y);
        ctx.closePath();

        if (f.alpha < 0.98) {
          ctx.fillStyle = rgbaColor(f.color, f.alpha, f.lightFactor);
        } else {
          ctx.fillStyle = shadeColor(f.color, f.lightFactor, f.emissive ? 0.65 : this.animLed * (0.08 + this.animNight * 0.1));
        }
        ctx.fill();

        // Subtle glass sheen diagonal streak
        if (f.glassSheen) {
          ctx.save();
          ctx.clip();
          const gx1 = p[0].x, gy1 = p[0].y, gx2 = p[2].x, gy2 = p[2].y;
          const sheen = ctx.createLinearGradient(gx1, gy1, gx2, gy2);
          sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
          sheen.addColorStop(0.5, 'rgba(255,245,225,0.22)');
          sheen.addColorStop(0.65, 'rgba(255,255,255,0)');
          ctx.fillStyle = sheen;
          ctx.fill();
          ctx.restore();
        }

        if (f.edge) {
          ctx.strokeStyle = f.alpha < 0.98
            ? 'rgba(231, 203, 154, 0.42)'
            : 'rgba(10, 9, 8, 0.28)';
          ctx.lineWidth = f.alpha < 0.98 ? 1.15 : 0.72;
          ctx.stroke();
        }
      }

      // Pulsing CNC joinery laser pins in exploded view
      if (lines.length && this.animExplode > 0.04) {
        const pulse = 0.65 + Math.sin(this.time * 4) * 0.25;
        ctx.save();
        ctx.strokeStyle = `rgba(231, 203, 154, ${this.animExplode * pulse})`;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([3, 3]);
        for (const ln of lines) {
          const pa = this._project(ln.a);
          const pb = this._project(ln.b);
          ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
          ctx.fillStyle = `rgba(255, 224, 150, ${this.animExplode})`;
          ctx.beginPath(); ctx.arc(pb.x, pb.y, 2.4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      this._drawDimensions(ctx);
      ctx.restore();
    }

    _loop() {
      if (!this.visible) {
        this.rafId = null;
        return;
      }
      this.time += 0.016;

      if (this.autoRotate && !this.isDragging) {
        this.targetYaw += 0.004;
      }

      this.yaw += (this.targetYaw - this.yaw) * 0.095;
      this.pitch += (this.targetPitch - this.pitch) * 0.095;
      this.zoom += (this.targetZoom - this.zoom) * 0.11;

      this.animDoors += ((this.doorsOpen ? 1 : 0) - this.animDoors) * 0.095;
      this.animExplode += ((this.exploded ? 1 : 0) - this.animExplode) * 0.085;
      this.animLed += ((this.ledOn ? 1 : 0) - this.animLed) * 0.1;
      this.animNight += ((this.nightMode ? 1 : 0) - this.animNight) * 0.08;
      this.animRoom += ((this.roomMode ? 1 : 0) - this.animRoom) * 0.1;
      this.animMorph += (1 - this.animMorph) * 0.12;

      this._render();
      this.rafId = requestAnimationFrame(this._loop);
    }
  }

  global.EloFurniture3DEngine = EloFurniture3DEngine;
  global.ELO_FINISHES = FINISH_PALETTES;
})(window);
