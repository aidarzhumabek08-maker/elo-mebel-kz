/**
 * ELO MEBEL (elo_mebel.kz) — Photorealistic Hardware-GPU WebGL 3D Studio Engine v4.0
 * Powered by Three.js (GPU-accelerated 60–120 FPS on iPhone, Android, iPad, Desktop)
 * Features:
 *  - Procedural PBR textures: wood grain, Calacatta marble veins, woven bouclé bump
 *  - Real PCFSoftShadowMap cast shadows & ACESFilmic tone mapping
 *  - Sculptural luxury details: curved brass gooseneck faucet, bar stools, round LED mirror,
 *    glowing bedside lamps, rounded sofa cushions, bronze glass vitrines, oak acoustic slats
 *  - Zero geometry rebuilds while rotating (butter-smooth 60–120fps touch orbit & pinch zoom)
 *  - Animated doors/drawers, 3D CNC Exploded View, Day ⇄ Evening LED lights, Room Walls
 *  - Smart Idle Sleep + Offscreen IntersectionObserver pause (0% GPU when static/hidden)
 *  - Automatic fallback to 2D engine3d.js if Three.js or WebGL is unavailable
 */

(function (global) {
  'use strict';

  if (typeof global.THREE === 'undefined') {
    return; // Gracefully keep engine3d.js fallback
  }

  const THREE = global.THREE;
  const FINISH_PALETTES = global.ELO_FINISHES || {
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

  // =========================================================================
  // Shared Procedural PBR Textures (generated once in ~4ms, zero network load!)
  // =========================================================================
  let SHARED_TEXTURES = null;
  function getSharedTextures() {
    if (SHARED_TEXTURES) return SHARED_TEXTURES;

    // 1. Subtle Organic Wood Grain Bump/Albedo Texture
    const woodC = document.createElement('canvas');
    woodC.width = 256; woodC.height = 256;
    const wctx = woodC.getContext('2d');
    wctx.fillStyle = '#d4d0c8';
    wctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) {
      const y = Math.random() * 256;
      const alpha = 0.04 + Math.random() * 0.09;
      wctx.fillStyle = i % 2 === 0 ? `rgba(55, 36, 22, ${alpha})` : `rgba(255, 248, 236, ${alpha * 0.7})`;
      wctx.fillRect(0, y, 256, 1 + Math.random() * 2.5);
    }
    const woodTex = new THREE.CanvasTexture(woodC);
    woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
    woodTex.repeat.set(2, 2);

    // 2. Calacatta Quartz / Marble Subtle Veining Texture
    const marC = document.createElement('canvas');
    marC.width = 256; marC.height = 256;
    const mctx = marC.getContext('2d');
    mctx.fillStyle = '#f2ede4';
    mctx.fillRect(0, 0, 256, 256);
    for (let v = 0; v < 14; v++) {
      mctx.beginPath();
      let x = Math.random() * 256, y = 0;
      mctx.moveTo(x, y);
      while (y < 256) {
        y += 18 + Math.random() * 14;
        x += (Math.random() - 0.45) * 32;
        mctx.lineTo(x, y);
      }
      mctx.strokeStyle = v % 3 === 0 ? 'rgba(182, 155, 112, 0.22)' : 'rgba(145, 138, 128, 0.16)';
      mctx.lineWidth = 0.8 + Math.random() * 2.2;
      mctx.stroke();
    }
    const marbleTex = new THREE.CanvasTexture(marC);
    marbleTex.wrapS = marbleTex.wrapT = THREE.RepeatWrapping;
    marbleTex.repeat.set(2, 1.5);

    // 3. Soft Woven Bouclé / Velour Fabric Micro-Bump Texture
    const fabC = document.createElement('canvas');
    fabC.width = 128; fabC.height = 128;
    const fctx = fabC.getContext('2d');
    fctx.fillStyle = '#808080';
    fctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 3) {
      for (let x = 0; x < 128; x += 3) {
        const shade = 110 + ((x * 13 + y * 29) % 42);
        fctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        fctx.fillRect(x, y, 2, 2);
      }
    }
    const fabricTex = new THREE.CanvasTexture(fabC);
    fabricTex.wrapS = fabricTex.wrapT = THREE.RepeatWrapping;
    fabricTex.repeat.set(6, 6);

    SHARED_TEXTURES = { woodTex, marbleTex, fabricTex };
    return SHARED_TEXTURES;
  }

  class EloWebGL3DEngine {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.dpr = Math.min(window.devicePixelRatio || 1, IS_TOUCH ? 1.5 : 2);

      // Camera orbit state
      this.yaw = options.yaw ?? -0.56;
      this.pitch = options.pitch ?? 0.32;
      this.zoom = options.zoom ?? 1.04;
      this.targetYaw = this.yaw;
      this.targetPitch = this.pitch;
      this.targetZoom = this.zoom;

      // Modes
      this._autoRotate = options.autoRotate ?? true;
      this._doorsOpen = false;
      this._exploded = false;
      this._ledOn = true;
      this._roomMode = options.roomMode ?? true;
      this._nightMode = options.nightMode ?? false;

      // Smooth spring values
      this.animDoors = 0;
      this.animExplode = 0;
      this.animLed = 1;
      this.animNight = this._nightMode ? 1 : 0;
      this.animRoom = this._roomMode ? 1 : 0;
      this.animMorph = 1;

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
      this.width = 0;
      this.height = 0;

      // Dynamic animation registries populated on rebuild
      this._parts = [];       // { mesh, basePos, explodeVec, openVec, openRotY }
      this._ledMeshes = [];   // emissive LED meshes
      this._ledLights = [];   // PointLights for LED strips & lamps
      this._cncLines = null;  // Golden CNC joinery lines for Exploded View

      this._initWebGL();
      this._loop = this._loop.bind(this);
      this._bindEvents();
      this._observeVisibility();
      this._rebuildScene();
      this._resize();
      this._renderFrame();
      this.wake();
    }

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
      if (!this.rafId && this.visible) {
        this.rafId = requestAnimationFrame(this._loop);
      }
    }

    setConfig(partial) {
      const catChanged = partial.category && partial.category !== this.config.category;
      Object.assign(this.config, partial);
      if (catChanged) this.animMorph = 0.88;
      this._rebuildScene();
      this.wake();
    }

    adjustZoom(delta) {
      this.targetZoom = Math.max(0.68, Math.min(1.58, this.targetZoom + delta));
      this.wake();
    }

    setCameraPreset(preset) {
      if (preset === 'iso') {
        this.targetYaw = -0.56; this.targetPitch = 0.32; this.targetZoom = 1.04;
      } else if (preset === 'front') {
        this.targetYaw = 0.0; this.targetPitch = 0.14; this.targetZoom = 1.12;
      } else if (preset === 'top') {
        this.targetYaw = -0.32; this.targetPitch = 1.05; this.targetZoom = 0.96;
      } else if (preset === 'side') {
        this.targetYaw = 0.72; this.targetPitch = 0.25; this.targetZoom = 1.08;
      }
      this._autoRotate = false;
      this.wake();
    }

    _initWebGL() {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(this.dpr);
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.04;
      this.renderer.outputEncoding = THREE.sRGBEncoding;

      this.scene = new THREE.Scene();

      this.camera = new THREE.PerspectiveCamera(36, 4 / 3, 0.1, 40);

      // Architectural 3-Point Studio Lighting (dramatic warm gallery contrast)
      this.hemiLight = new THREE.HemisphereLight(0xfff1dc, 0x1a1510, 0.56);
      this.scene.add(this.hemiLight);

      this.keyLight = new THREE.DirectionalLight(0xffeeda, 1.22);
      this.keyLight.position.set(4.5, 6.8, 5.2);
      this.keyLight.castShadow = true;
      const shSize = IS_TOUCH ? 1024 : 2048;
      this.keyLight.shadow.mapSize.set(shSize, shSize);
      this.keyLight.shadow.camera.near = 1;
      this.keyLight.shadow.camera.far = 20;
      const d = 4.2;
      this.keyLight.shadow.camera.left = -d;
      this.keyLight.shadow.camera.right = d;
      this.keyLight.shadow.camera.top = d;
      this.keyLight.shadow.camera.bottom = -d;
      this.keyLight.shadow.bias = -0.0005;
      this.scene.add(this.keyLight);

      this.fillLight = new THREE.DirectionalLight(0xd9e4f5, 0.42);
      this.fillLight.position.set(-5.0, 3.2, -3.5);
      this.scene.add(this.fillLight);

      this.rimLight = new THREE.DirectionalLight(0xe7cb9a, 0.48);
      this.rimLight.position.set(0.8, 4.2, -5.5);
      this.scene.add(this.rimLight);

      // Architectural Studio Floor & Turntable Brass Ring
      const floorGeo = new THREE.CircleGeometry(4.8, 48);
      const floorMat = new THREE.MeshStandardMaterial({
        color: 0x0f0d0b,
        roughness: 0.72,
        metalness: 0.16
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      this.scene.add(floor);

      // Subtle Architectural Grid + Glowing Brass Podium Ring
      const grid = new THREE.GridHelper(6.6, 12, 0x5c4b34, 0x2b241d);
      grid.position.y = 0.003;
      grid.material.transparent = true;
      grid.material.opacity = 0.28;
      this.scene.add(grid);

      const ringGeo = new THREE.RingGeometry(2.38, 2.415, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xcfa96e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.005;
      this.scene.add(ring);

      // Toggleable Architectural Room Corner Walls Group
      this.roomGroup = new THREE.Group();
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0x191613,
        roughness: 0.88,
        metalness: 0.05,
        transparent: true,
        opacity: 0.92
      });
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.0, 3.0, 0.06), wallMat);
      backWall.position.set(0, 1.5, -1.28);
      backWall.receiveShadow = true;
      this.roomGroup.add(backWall);

      const brassSkirt = new THREE.Mesh(
        new THREE.BoxGeometry(6.0, 0.07, 0.08),
        new THREE.MeshStandardMaterial({ color: 0xcfa96e, metalness: 0.85, roughness: 0.28 })
      );
      brassSkirt.position.set(0, 0.035, -1.25);
      this.roomGroup.add(brassSkirt);
      this.scene.add(this.roomGroup);

      // Root Group for Parametric Furniture
      this.furnitureGroup = new THREE.Group();
      this.scene.add(this.furnitureGroup);
    }

    _makeMats(pal, cfg) {
      const tex = getSharedTextures();
      const isWoodMain = cfg.finish === 'walnut' || cfg.finish === 'oak' || cfg.material === 'veneer';
      const isSoft = cfg.category === 'sofa' || cfg.category === 'bed';

      const main = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pal.main),
        map: isWoodMain ? tex.woodTex : null,
        bumpMap: isSoft ? tex.fabricTex : (isWoodMain ? tex.woodTex : null),
        bumpScale: isSoft ? 0.018 : 0.006,
        roughness: isSoft ? 0.88 : (cfg.material === 'mdf_enamel' ? 0.34 : 0.54),
        metalness: 0.05
      });

      const accent = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pal.accent),
        map: tex.woodTex,
        bumpMap: tex.woodTex,
        bumpScale: 0.006,
        roughness: 0.48,
        metalness: 0.06
      });

      const inner = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pal.inner),
        map: tex.woodTex,
        roughness: 0.62,
        metalness: 0.04
      });

      const brass = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pal.metal),
        metalness: 0.88,
        roughness: 0.24
      });

      const darkMetal = new THREE.MeshStandardMaterial({
        color: 0x1c1a18,
        metalness: 0.65,
        roughness: 0.34
      });

      const stoneHex = cfg.countertop === 'quartz' ? 0xf2ece2 : cfg.countertop === 'acrylic' ? 0xe0d9ce : 0x7c5b40;
      const stone = new THREE.MeshStandardMaterial({
        color: stoneHex,
        map: cfg.countertop === 'postform' ? tex.woodTex : tex.marbleTex,
        roughness: cfg.countertop === 'quartz' ? 0.22 : 0.38,
        metalness: 0.08
      });

      const bronzeGlass = new THREE.MeshPhysicalMaterial({
        color: 0x5c4632,
        transparent: true,
        opacity: 0.36,
        roughness: 0.08,
        metalness: 0.15,
        reflectivity: 0.9
      });

      const mirror = new THREE.MeshStandardMaterial({
        color: 0xdbe6ed,
        metalness: 0.94,
        roughness: 0.06
      });

      const ledMat = new THREE.MeshStandardMaterial({
        color: 0xfff0cc,
        emissive: new THREE.Color(0xffca6b),
        emissiveIntensity: 2.2,
        roughness: 0.2
      });

      const ceramic = new THREE.MeshStandardMaterial({
        color: 0xeae3d7,
        roughness: 0.32,
        metalness: 0.05
      });

      const darkMarble = new THREE.MeshStandardMaterial({
        color: 0x262220,
        map: tex.marbleTex,
        roughness: 0.32,
        metalness: 0.12
      });

      const linen = new THREE.MeshStandardMaterial({
        color: 0xf4efe7,
        bumpMap: tex.fabricTex,
        bumpScale: 0.015,
        roughness: 0.92,
        metalness: 0.02
      });

      return { main, accent, inner, brass, darkMetal, stone, bronzeGlass, mirror, ledMat, ceramic, darkMarble, linen };
    }

    _addMesh(geo, mat, opts = {}) {
      const m = new THREE.Mesh(geo, mat);
      const x = opts.x || 0, y = opts.y || 0, z = opts.z || 0;
      m.position.set(x, y, z);
      if (opts.rx) m.rotation.x = opts.rx;
      if (opts.ry) m.rotation.y = opts.ry;
      if (opts.rz) m.rotation.z = opts.rz;
      m.castShadow = opts.cast !== false;
      m.receiveShadow = opts.receive !== false;
      this.furnitureGroup.add(m);

      if (opts.explode || opts.open || opts.openRotY) {
        this._parts.push({
          mesh: m,
          base: new THREE.Vector3(x, y, z),
          baseRotY: m.rotation.y,
          explode: opts.explode ? new THREE.Vector3(...opts.explode) : null,
          open: opts.open ? new THREE.Vector3(...opts.open) : null,
          openRotY: opts.openRotY || 0
        });
      }
      if (opts.isLed) {
        this._ledMeshes.push(m);
      }
      return m;
    }

    _addLedPoint(x, y, z, intensity = 1.6, distance = 3.2) {
      const pt = new THREE.PointLight(0xffcb78, intensity, distance, 1.6);
      pt.position.set(x, y, z);
      this.furnitureGroup.add(pt);
      this._ledLights.push({ light: pt, baseIntensity: intensity });
      return pt;
    }

    _clearFurniture() {
      while (this.furnitureGroup.children.length) {
        const ch = this.furnitureGroup.children[0];
        this.furnitureGroup.remove(ch);
        if (ch.geometry) ch.geometry.dispose();
        if (ch.material) {
          if (Array.isArray(ch.material)) ch.material.forEach((mt) => mt.dispose());
          else ch.material.dispose();
        }
      }
      this._parts = [];
      this._ledMeshes = [];
      this._ledLights = [];
      this._cncLines = null;
    }

    _rebuildScene() {
      this._clearFurniture();
      const cfg = this.config;
      const pal = FINISH_PALETTES[cfg.finish] || FINISH_PALETTES.cashmere;
      const mats = this._makeMats(pal, cfg);
      const cncPts = [];

      if (cfg.category === 'kitchen') this._buildKitchen(cfg, mats, cncPts);
      else if (cfg.category === 'wardrobe') this._buildWardrobe(cfg, mats, cncPts);
      else if (cfg.category === 'sofa') this._buildSofa(cfg, mats, cncPts);
      else if (cfg.category === 'bed') this._buildBed(cfg, mats, cncPts);
      else if (cfg.category === 'vanity') this._buildVanity(cfg, mats, cncPts);
      else this._buildTvZone(cfg, mats, cncPts);

      // Build glowing golden CNC joinery alignment lines (visible when 3D Присадка is ON)
      if (cncPts.length) {
        const lGeo = new THREE.BufferGeometry().setFromPoints(cncPts);
        const lMat = new THREE.LineBasicMaterial({ color: 0xe7cb9a, transparent: true, opacity: 0 });
        this._cncLines = new THREE.LineSegments(lGeo, lMat);
        this.furnitureGroup.add(this._cncLines);
      }

      this._applyAnimations();
    }

    _buildKitchen(cfg, mats, cncPts) {
      const W = Math.max(2.0, Math.min(4.2, cfg.width * 0.85));
      const H = Math.max(1.9, Math.min(2.6, cfg.height * 0.85));
      const D = 0.66, baseH = 0.86, plinthH = 0.11;

      // Recessed dark plinth
      this._addMesh(new THREE.BoxGeometry(W - 0.06, plinthH, D - 0.1), mats.darkMetal, {
        x: 0, y: plinthH / 2, z: -0.04, explode: [0, -0.22, 0]
      });

      // Lower modular units with animated pull-out drawers + brass Gola channels
      const cols = Math.max(3, Math.min(5, Math.round(W / 0.68)));
      const colW = W / cols;
      for (let i = 0; i < cols; i++) {
        const cx = -W / 2 + colW * (i + 0.5);
        const exX = (i - (cols - 1) / 2) * 0.08;
        this._addMesh(new THREE.BoxGeometry(colW - 0.018, baseH - plinthH, D - 0.04), mats.inner, {
          x: cx, y: plinthH + (baseH - plinthH) / 2, z: -0.01, explode: [exX, 0, -0.14]
        });

        const drawerH = (baseH - plinthH) / 2 - 0.018;
        for (let r = 0; r < 2; r++) {
          const dy = plinthH + drawerH / 2 + 0.012 + r * (drawerH + 0.016);
          const slideAmt = r === 1 ? (i % 2 === 0 ? 0.34 : 0.18) : (i % 2 === 0 ? 0.16 : 0.08);
          // Drawer front facade
          this._addMesh(new THREE.BoxGeometry(colW - 0.022, drawerH, 0.026), mats.main, {
            x: cx, y: dy, z: D / 2 + 0.005, explode: [exX, 0, 0.36], open: [0, 0, slideAmt]
          });
          // Recessed brushed-brass Gola pull line
          this._addMesh(new THREE.BoxGeometry(colW - 0.04, 0.018, 0.016), mats.brass, {
            x: cx, y: dy + drawerH / 2 - 0.012, z: D / 2 + 0.012, explode: [exX, 0, 0.4], open: [0, 0, slideAmt], cast: false
          });
        }
        cncPts.push(new THREE.Vector3(cx, 0.52, 0.25), new THREE.Vector3(cx + exX, 0.52, 0.65));
      }

      // Honed Marble Countertop Slab
      this._addMesh(new THREE.BoxGeometry(W + 0.04, 0.048, D + 0.05), mats.stone, {
        x: 0, y: baseH + 0.024, z: 0.02, explode: [0, 0.26, 0.08]
      });

      // Induction Hob + subtle glowing rings
      this._addMesh(new THREE.BoxGeometry(0.58, 0.012, 0.44), mats.darkMetal, {
        x: -W * 0.22, y: baseH + 0.052, z: 0.03, explode: [0, 0.32, 0.08]
      });
      for (const [ox, oz] of [[-0.14, -0.09], [0.14, 0.09]]) {
        this._addMesh(new THREE.RingGeometry(0.055, 0.068, 24), mats.brass, {
          x: -W * 0.22 + ox, y: baseH + 0.059, z: 0.03 + oz, rx: -Math.PI / 2, explode: [0, 0.32, 0.08], cast: false
        });
      }

      // Undermount Sink + True Curved Brushed-Brass Gooseneck Faucet!
      const sx = W * 0.22;
      this._addMesh(new THREE.BoxGeometry(0.48, 0.01, 0.38), mats.darkMetal, {
        x: sx, y: baseH + 0.05, z: 0.03, explode: [0, 0.3, 0.08]
      });
      this._addMesh(new THREE.CylinderGeometry(0.014, 0.018, 0.26, 14), mats.brass, {
        x: sx, y: baseH + 0.17, z: -0.15, explode: [0, 0.38, 0.04]
      });
      this._addMesh(new THREE.TorusGeometry(0.085, 0.012, 10, 20, Math.PI), mats.brass, {
        x: sx, y: baseH + 0.295, z: -0.065, ry: Math.PI / 2, explode: [0, 0.38, 0.04]
      });

      // Full-height Calacatta Marble Backsplash
      const gapH = 0.56;
      this._addMesh(new THREE.BoxGeometry(W, gapH, 0.035), mats.stone, {
        x: 0, y: baseH + 0.048 + gapH / 2, z: -D / 2 + 0.025, explode: [0, 0.15, -0.34]
      });

      // Upper Cabinets + Right-Side Smoked Glass Illuminated Display Vitrine!
      const upperBaseY = baseH + 0.048 + gapH;
      const upperH = Math.max(0.68, H - upperBaseY);
      const upperD = 0.38;
      for (let i = 0; i < cols; i++) {
        const cx = -W / 2 + colW * (i + 0.5);
        const exX = (i - (cols - 1) / 2) * 0.09;
        const isVitrine = i === cols - 1;
        this._addMesh(new THREE.BoxGeometry(colW - 0.018, upperH, upperD), isVitrine ? mats.inner : mats.accent, {
          x: cx, y: upperBaseY + upperH / 2, z: -D / 2 + upperD / 2, explode: [exX, 0.42, -0.1]
        });

        if (isVitrine) {
          // Illuminated bronze glass door + interior ceramic vase!
          this._addMesh(new THREE.BoxGeometry(colW - 0.03, upperH - 0.02, 0.018), mats.bronzeGlass, {
            x: cx, y: upperBaseY + upperH / 2, z: -D / 2 + upperD + 0.012, explode: [exX, 0.44, 0.32], open: [0, 0.14, 0.16]
          });
          this._addMesh(new THREE.CylinderGeometry(0.045, 0.065, 0.18, 16), mats.ceramic, {
            x: cx, y: upperBaseY + 0.14, z: -D / 2 + upperD * 0.55, explode: [exX, 0.42, 0.04]
          });
        } else {
          this._addMesh(new THREE.BoxGeometry(colW - 0.022, upperH - 0.02, 0.022), mats.accent, {
            x: cx, y: upperBaseY + upperH / 2, z: -D / 2 + upperD + 0.012, explode: [exX, 0.44, 0.32], open: [0, 0.18, 0.16]
          });
        }
      }

      // Glowing 3000K Under-Cabinet LED Strip + Real Warm PointLights
      this._addMesh(new THREE.BoxGeometry(W - 0.12, 0.018, 0.022), mats.ledMat, {
        x: 0, y: upperBaseY - 0.008, z: -D / 2 + upperD - 0.05, isLed: true, cast: false, explode: [0, 0.35, -0.04]
      });
      this._addLedPoint(-W * 0.22, upperBaseY - 0.12, -D / 2 + 0.25, 1.5, 2.8);
      this._addLedPoint(W * 0.22, upperBaseY - 0.12, -D / 2 + 0.25, 1.5, 2.8);

      // L-Shape / U-Shape Wings
      if (cfg.layout === 'lshape' || cfg.layout === 'ushape') {
        const wingL = 1.42, lx = -W / 2 + D / 2, lz = D / 2 + wingL / 2;
        this._addMesh(new THREE.BoxGeometry(D - 0.02, baseH - plinthH, wingL), mats.main, {
          x: lx, y: plinthH + (baseH - plinthH) / 2, z: lz, explode: [-0.36, 0, 0.22]
        });
        this._addMesh(new THREE.BoxGeometry(D + 0.04, 0.048, wingL + 0.04), mats.stone, {
          x: lx, y: baseH + 0.024, z: lz, explode: [-0.36, 0.26, 0.22]
        });
      }
      if (cfg.layout === 'ushape') {
        const wingL = 1.42, rx = W / 2 - D / 2, rz = D / 2 + wingL / 2;
        this._addMesh(new THREE.BoxGeometry(D - 0.02, baseH - plinthH, wingL), mats.main, {
          x: rx, y: plinthH + (baseH - plinthH) / 2, z: rz, explode: [0.36, 0, 0.22]
        });
        this._addMesh(new THREE.BoxGeometry(D + 0.04, 0.048, wingL + 0.04), mats.stone, {
          x: rx, y: baseH + 0.024, z: rz, explode: [0.36, 0.26, 0.22]
        });
      }

      // Luxury Waterfall Marble Island + 2 Sculptural Velvet & Brass Bar Stools!
      if (cfg.layout === 'island') {
        const islW = Math.min(2.05, W * 0.64), islD = 0.82, islZ = 1.32;
        this._addMesh(new THREE.BoxGeometry(islW - 0.06, baseH - 0.04, islD - 0.14), mats.accent, {
          x: 0, y: (baseH - 0.04) / 2, z: islZ - 0.04, explode: [0, 0, 0.55]
        });
        this._addMesh(new THREE.BoxGeometry(islW + 0.08, 0.052, islD + 0.06), mats.stone, {
          x: 0, y: baseH + 0.026, z: islZ, explode: [0, 0.28, 0.55]
        });
        // Marble waterfall cheeks
        this._addMesh(new THREE.BoxGeometry(0.045, baseH, islD + 0.06), mats.stone, {
          x: -islW / 2 - 0.02, y: baseH / 2, z: islZ, explode: [-0.26, 0, 0.55]
        });
        this._addMesh(new THREE.BoxGeometry(0.045, baseH, islD + 0.06), mats.stone, {
          x: islW / 2 + 0.02, y: baseH / 2, z: islZ, explode: [0.26, 0, 0.55]
        });
        // Ceramic bowl accent on island
        this._addMesh(new THREE.CylinderGeometry(0.14, 0.09, 0.07, 20), mats.ceramic, {
          x: -0.32, y: baseH + 0.085, z: islZ, explode: [0, 0.38, 0.55]
        });
        // 2 Sculptural Bar Stools in front of Island
        for (const sxOff of [-islW * 0.26, islW * 0.26]) {
          const sz = islZ + islD / 2 + 0.24;
          this._addMesh(new THREE.CylinderGeometry(0.18, 0.17, 0.07, 20), mats.linen, {
            x: sxOff, y: 0.62, z: sz, explode: [sxOff * 0.4, 0, 0.85]
          });
          this._addMesh(new THREE.CylinderGeometry(0.014, 0.018, 0.6, 10), mats.brass, {
            x: sxOff, y: 0.3, z: sz, explode: [sxOff * 0.4, 0, 0.85]
          });
          this._addMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.015, 20), mats.brass, {
            x: sxOff, y: 0.01, z: sz, explode: [sxOff * 0.4, 0, 0.85]
          });
        }
        this._addLedPoint(0, 0.22, islZ + islD / 2 + 0.1, 0.9, 2.2);
      }
    }

    _buildWardrobe(cfg, mats, cncPts) {
      const W = Math.max(1.6, Math.min(3.6, cfg.width * 0.9));
      const H = Math.max(2.0, Math.min(2.7, cfg.height * 0.9));
      const D = Math.max(0.56, Math.min(0.76, cfg.depth * 1.15));
      const bays = Math.max(2, Math.min(4, Math.round(W / 0.86)));
      const bayW = W / bays;

      // Outer Frame
      this._addMesh(new THREE.BoxGeometry(W, H, 0.04), mats.inner, { x: 0, y: H / 2, z: -D / 2, explode: [0, 0, -0.45] });
      this._addMesh(new THREE.BoxGeometry(0.045, H, D), mats.main, { x: -W / 2, y: H / 2, z: 0, explode: [-0.36, 0, 0] });
      this._addMesh(new THREE.BoxGeometry(0.045, H, D), mats.main, { x: W / 2, y: H / 2, z: 0, explode: [0.36, 0, 0] });
      this._addMesh(new THREE.BoxGeometry(W + 0.045, 0.045, D + 0.02), mats.main, { x: 0, y: H, z: 0, explode: [0, 0.34, 0] });
      this._addMesh(new THREE.BoxGeometry(W, 0.11, D), mats.darkMetal, { x: 0, y: 0.055, z: 0, explode: [0, -0.22, 0] });

      for (let i = 0; i < bays; i++) {
        const bx = -W / 2 + bayW * (i + 0.5);
        if (i > 0) {
          this._addMesh(new THREE.BoxGeometry(0.03, H - 0.12, D - 0.08), mats.inner, {
            x: -W / 2 + bayW * i, y: H / 2, z: -0.02, explode: [0, 0, -0.08]
          });
        }
        const shelfYs = i % 2 === 0 ? [0.52, 0.98, 1.98] : [0.46, 0.92, 1.38, 1.84, 2.22];
        for (const sy of shelfYs) {
          if (sy < H - 0.16) {
            this._addMesh(new THREE.BoxGeometry(bayW - 0.05, 0.026, D - 0.14), mats.accent, {
              x: bx, y: sy, z: -0.03, explode: [0, 0.08, -0.05]
            });
          }
        }
        // Brass hanging rail + stylized garments
        if (i % 2 === 0) {
          this._addMesh(new THREE.CylinderGeometry(0.012, 0.012, bayW - 0.08, 10), mats.brass, {
            x: bx, y: 1.82, z: -0.02, rz: Math.PI / 2, explode: [0, 0.12, 0.06]
          });
          for (let g = -1; g <= 1; g++) {
            this._addMesh(new THREE.BoxGeometry(0.09, 0.52, 0.32), g === 0 ? mats.linen : mats.main, {
              x: bx + g * 0.14, y: 1.5, z: -0.02, explode: [0, 0.12, 0.1]
            });
          }
        }
        // Vertical glowing warm LED strip inside bay
        this._addMesh(new THREE.BoxGeometry(0.016, H - 0.26, 0.016), mats.ledMat, {
          x: bx - bayW / 2 + 0.04, y: H * 0.52, z: D / 2 - 0.1, isLed: true, cast: false
        });
        cncPts.push(new THREE.Vector3(bx, H * 0.65, 0), new THREE.Vector3(bx, H * 0.65, 0.6));
      }
      this._addLedPoint(0, H * 0.55, 0.18, 1.9, 3.4);

      // Smoked Bronze Glass / MDF Sliding Doors in Slim Black Aluminum Frame
      if (cfg.layout !== 'open_closet') {
        const isGlass = cfg.material === 'glass_bronze' || cfg.material === 'mirror';
        const doorMat = cfg.material === 'mirror' ? mats.mirror : (isGlass ? mats.bronzeGlass : mats.main);
        for (let i = 0; i < bays; i++) {
          const bx = -W / 2 + bayW * (i + 0.5);
          const dz = D / 2 + (i % 2 === 0 ? 0.042 : 0.014);
          const slideX = (i % 2 === 0 ? 1 : -0.42) * bayW * 0.68;
          const exX = (i - (bays - 1) / 2) * 0.14;

          this._addMesh(new THREE.BoxGeometry(bayW - 0.03, H - 0.14, 0.018), doorMat, {
            x: bx, y: H / 2 + 0.02, z: dz, explode: [exX, 0, 0.52], open: [slideX, 0, 0], cast: !isGlass
          });
          // Slim black aluminum frame side profiles + brass handle
          this._addMesh(new THREE.BoxGeometry(0.024, H - 0.14, 0.024), mats.darkMetal, {
            x: bx - bayW / 2 + 0.02, y: H / 2 + 0.02, z: dz, explode: [exX, 0, 0.52], open: [slideX, 0, 0]
          });
          this._addMesh(new THREE.BoxGeometry(0.024, H - 0.14, 0.024), mats.darkMetal, {
            x: bx + bayW / 2 - 0.02, y: H / 2 + 0.02, z: dz, explode: [exX, 0, 0.52], open: [slideX, 0, 0]
          });
          this._addMesh(new THREE.BoxGeometry(0.016, 0.88, 0.022), mats.brass, {
            x: bx + (i % 2 === 0 ? -bayW * 0.42 : bayW * 0.42), y: H * 0.48, z: dz + 0.016, explode: [exX, 0, 0.56], open: [slideX, 0, 0]
          });
        }
      }
    }

    _buildSofa(cfg, mats, cncPts) {
      const W = Math.max(2.0, Math.min(3.6, cfg.width * 0.9));
      const D = 1.02, seatH = 0.42;

      // Recessed dark brass plinth
      this._addMesh(new THREE.BoxGeometry(W - 0.16, 0.12, D - 0.16), mats.darkMetal, {
        x: 0, y: 0.06, z: 0, explode: [0, -0.24, 0]
      });
      this._addMesh(new THREE.BoxGeometry(W, 0.22, D), mats.main, {
        x: 0, y: 0.23, z: 0, explode: [0, -0.05, 0]
      });

      // Plush Rounded Seat & Back Cushions (sculpted with soft bevelled caps!)
      const seats = Math.max(2, Math.round(W / 0.86));
      const sw = (W - 0.46) / seats;
      for (let i = 0; i < seats; i++) {
        const sx = -(W - 0.46) / 2 + sw * (i + 0.5);
        const exX = (i - (seats - 1) / 2) * 0.12;
        // Plush seat cushion + rounded front roll
        this._addMesh(new THREE.BoxGeometry(sw - 0.035, 0.19, D - 0.2), mats.main, {
          x: sx, y: seatH, z: 0.02, explode: [exX, 0.22, 0.28], open: [0, 0, 0.48]
        });
        this._addMesh(new THREE.CylinderGeometry(0.095, 0.095, sw - 0.04, 16), mats.main, {
          x: sx, y: seatH, z: D / 2 - 0.08, rz: Math.PI / 2, explode: [exX, 0.22, 0.28], open: [0, 0, 0.48]
        });
        // Plush backrest pillow (tilted slightly back for organic comfort)
        this._addMesh(new THREE.BoxGeometry(sw - 0.05, 0.44, 0.22), mats.inner, {
          x: sx, y: seatH + 0.34, z: -D / 2 + 0.22, rx: -0.16, explode: [exX, 0.42, -0.22], open: [0, -0.14, 0.18]
        });
        cncPts.push(new THREE.Vector3(sx, 0.32, 0), new THREE.Vector3(sx, 0.56, 0.28));
      }

      // Sculpted Wide Armrests with rounded top rolls
      for (const side of [-1, 1]) {
        const ax = side * (W / 2 - 0.115);
        this._addMesh(new THREE.BoxGeometry(0.23, 0.46, D), mats.main, { x: ax, y: 0.44, z: 0, explode: [side * 0.4, 0.08, 0] });
        this._addMesh(new THREE.CylinderGeometry(0.115, 0.115, D, 16), mats.main, { x: ax, y: 0.67, z: 0, rx: Math.PI / 2, explode: [side * 0.4, 0.08, 0] });
        // Tilted Designer Velvet Throw Pillow
        this._addMesh(new THREE.BoxGeometry(0.36, 0.34, 0.12), mats.accent, {
          x: side * (W / 2 - 0.38), y: seatH + 0.25, z: -0.06, ry: -side * 0.35, rz: side * 0.1, explode: [side * 0.22, 0.52, 0.2]
        });
      }

      // Back Structural Wall
      this._addMesh(new THREE.BoxGeometry(W, 0.66, 0.18), mats.main, { x: 0, y: 0.54, z: -D / 2 + 0.09, explode: [0, 0.18, -0.44] });

      // Corner / U-Shape Chaise
      if (cfg.layout === 'corner' || cfg.layout === 'modular_u') {
        const cw = 0.96, cd = 0.88;
        this._addMesh(new THREE.BoxGeometry(cw, 0.36, cd), mats.main, { x: W / 2 - cw / 2, y: 0.3, z: D / 2 + cd / 2 - 0.05, explode: [0.28, 0, 0.48] });
      }
      if (cfg.layout === 'modular_u') {
        const cw = 0.96, cd = 0.88;
        this._addMesh(new THREE.BoxGeometry(cw, 0.36, cd), mats.main, { x: -W / 2 + cw / 2, y: 0.3, z: D / 2 + cd / 2 - 0.05, explode: [-0.28, 0, 0.48] });
      }

      // Sculptural Travertine Coffee Table + Ceramic Vase + Art Book!
      const tz = D / 2 + 0.72;
      this._addMesh(new THREE.BoxGeometry(0.98, 0.28, 0.58), mats.stone, { x: -0.15, y: 0.16, z: tz, explode: [0, 0, 0.72] });
      this._addMesh(new THREE.CylinderGeometry(0.055, 0.085, 0.24, 20), mats.ceramic, { x: -0.38, y: 0.42, z: tz - 0.06, explode: [0, 0.2, 0.72] });
      this._addMesh(new THREE.BoxGeometry(0.28, 0.035, 0.2), mats.darkMetal, { x: 0.06, y: 0.318, z: tz + 0.06, ry: 0.18, explode: [0, 0.14, 0.72] });

      // Subtle under-sofa LED aura
      this._addMesh(new THREE.BoxGeometry(W - 0.3, 0.016, 0.02), mats.ledMat, { x: 0, y: 0.11, z: D / 2 - 0.14, isLed: true, cast: false });
      this._addLedPoint(0, 0.14, 0.35, 1.1, 2.6);
    }

    _buildBed(cfg, mats, cncPts) {
      const W = Math.max(1.75, Math.min(2.4, cfg.width * 1.12));
      const L = 2.22;

      // Recessed Floating Plinth + Under-Bed Glowing Warm LED Halo
      this._addMesh(new THREE.BoxGeometry(W - 0.36, 0.15, L - 0.36), mats.darkMetal, { x: 0, y: 0.075, z: 0.05, explode: [0, -0.22, 0] });
      this._addMesh(new THREE.BoxGeometry(W - 0.32, 0.02, 0.025), mats.ledMat, { x: 0, y: 0.13, z: L / 2 - 0.16, isLed: true, cast: false });
      this._addLedPoint(0, 0.14, 0.35, 1.6, 3.0);

      // Upholstered Bed Frame
      this._addMesh(new THREE.BoxGeometry(W, 0.3, L), mats.main, { x: 0, y: 0.29, z: 0.05, explode: [0, -0.04, 0.14] });

      // Layered Mattress + Folded Blanket Throw + 4 Angled Pillows (lifts smoothly with Gaslift!)
      this._addMesh(new THREE.BoxGeometry(W - 0.14, 0.26, L - 0.18), mats.linen, {
        x: 0, y: 0.55, z: 0.06, explode: [0, 0.42, 0.14], open: [0, 0.34, 0]
      });
      this._addMesh(new THREE.BoxGeometry(W - 0.08, 0.24, 0.92), mats.accent, {
        x: 0, y: 0.58, z: 0.58, explode: [0, 0.54, 0.3], open: [0, 0.34, 0]
      });
      for (const side of [-1, 1]) {
        this._addMesh(new THREE.BoxGeometry(W * 0.38, 0.18, 0.34), mats.linen, {
          x: side * W * 0.22, y: 0.74, z: -L / 2 + 0.32, rx: 0.22, explode: [side * 0.16, 0.64, 0], open: [0, 0.34, 0]
        });
      }

      // Sculpted Wide Vertical Channel-Tufted Rounded Headboard
      const hbW = W + 0.96, hbH = 1.28, channels = 7, chW = hbW / channels;
      for (let i = 0; i < channels; i++) {
        const cx = -hbW / 2 + chW * (i + 0.5);
        const exX = (i - (channels - 1) / 2) * 0.07;
        this._addMesh(new THREE.CylinderGeometry(chW * 0.49, chW * 0.49, hbH, 14), mats.main, {
          x: cx, y: hbH / 2 + 0.08, z: -L / 2 - 0.04, explode: [exX, 0.22, -0.4]
        });
      }

      // Twin Floating Oak Nightstands + Glowing Designer Brass Bedside Lamps!
      for (const side of [-1, 1]) {
        const nx = side * (W / 2 + 0.34), nz = -L / 2 + 0.26;
        this._addMesh(new THREE.BoxGeometry(0.46, 0.2, 0.42), mats.accent, { x: nx, y: 0.42, z: nz, explode: [side * 0.45, 0.1, -0.1] });
        // Brass lamp stem + glowing warm frosted glass dome!
        this._addMesh(new THREE.CylinderGeometry(0.015, 0.06, 0.24, 14), mats.brass, { x: nx, y: 0.64, z: nz, explode: [side * 0.45, 0.2, -0.1] });
        this._addMesh(new THREE.SphereGeometry(0.09, 18, 14), mats.ledMat, { x: nx, y: 0.78, z: nz, isLed: true, cast: false, explode: [side * 0.45, 0.24, -0.1] });
        this._addLedPoint(nx, 0.82, nz + 0.08, 1.15, 2.4);
      }
      cncPts.push(new THREE.Vector3(0, 0.38, 0), new THREE.Vector3(0, 0.85, 0.14));
    }

    _buildVanity(cfg, mats, cncPts) {
      const W = Math.max(1.2, Math.min(2.2, cfg.width * 1.15));
      const D = 0.56, topY = 0.82;

      // Slender Tapered Brushed-Brass Legs (unless floating)
      if (cfg.layout !== 'floating') {
        const lx = W / 2 - 0.08, lz = D / 2 - 0.08;
        for (const [px, pz] of [[-lx, -lz], [lx, -lz], [-lx, lz], [lx, lz]]) {
          this._addMesh(new THREE.CylinderGeometry(0.016, 0.011, topY - 0.18, 12), mats.brass, {
            x: px, y: (topY - 0.18) / 2, z: pz, explode: [px * 0.4, -0.25, pz * 0.4]
          });
        }
      }

      // Console Carcass + Animated Fluted Oak Sliding Drawers
      this._addMesh(new THREE.BoxGeometry(W, 0.18, D), mats.main, { x: 0, y: topY - 0.09, z: 0, explode: [0, 0.05, 0] });
      const dw = (W - 0.08) / 2;
      for (let i = 0; i < 2; i++) {
        const dx = -(W - 0.08) / 2 + dw * (i + 0.5);
        this._addMesh(new THREE.BoxGeometry(dw - 0.03, 0.15, 0.028), mats.accent, {
          x: dx, y: topY - 0.09, z: D / 2 + 0.014, explode: [(i - 0.5) * 0.16, 0.05, 0.4], open: [0, 0, 0.28]
        });
        this._addMesh(new THREE.SphereGeometry(0.018, 12, 10), mats.brass, {
          x: dx, y: topY - 0.09, z: D / 2 + 0.04, explode: [(i - 0.5) * 0.16, 0.05, 0.42], open: [0, 0, 0.28]
        });
      }

      // Honed Marble Tabletop + Perfume Bottle Accents
      this._addMesh(new THREE.BoxGeometry(W + 0.04, 0.04, D + 0.04), mats.stone, { x: 0, y: topY + 0.02, z: 0, explode: [0, 0.28, 0] });
      this._addMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.11, 16), mats.bronzeGlass, { x: W * 0.32, y: topY + 0.095, z: -0.06, explode: [0.2, 0.34, 0] });
      this._addMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 12), mats.brass, { x: W * 0.32, y: topY + 0.165, z: -0.06, explode: [0.2, 0.36, 0] });

      // True Circular Frameless Mirror with 360° Glowing Golden LED Halo!
      const mirR = Math.min(0.46, W * 0.34);
      const mirY = topY + 0.58;
      this._addMesh(new THREE.TorusGeometry(mirR + 0.022, 0.018, 12, 42), mats.ledMat, {
        x: 0, y: mirY, z: -D / 2 + 0.02, isLed: true, cast: false, explode: [0, 0.44, -0.28]
      });
      this._addMesh(new THREE.CylinderGeometry(mirR, mirR, 0.025, 42), mats.mirror, {
        x: 0, y: mirY, z: -D / 2 + 0.04, rx: Math.PI / 2, explode: [0, 0.44, -0.1]
      });
      this._addLedPoint(0, mirY, -D / 2 + 0.22, 1.8, 2.8);

      // Sculptural Cylindrical Bouclé Ottoman Pouf with Brass Base Ring
      const pz = D / 2 + 0.42;
      this._addMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.42, 28), mats.linen, {
        x: 0, y: 0.24, z: pz, explode: [0, -0.1, 0.52], open: [0, 0, 0.22]
      });
      this._addMesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 28), mats.brass, {
        x: 0, y: 0.02, z: pz, explode: [0, -0.12, 0.52], open: [0, 0, 0.22]
      });
      cncPts.push(new THREE.Vector3(0, topY, 0), new THREE.Vector3(0, topY + 0.32, 0));
    }

    _buildTvZone(cfg, mats, cncPts) {
      const W = Math.max(2.2, Math.min(4.0, cfg.width * 0.88)), H = 2.24;

      // Dark Honed Calacatta Marble Feature Wall
      this._addMesh(new THREE.BoxGeometry(W * 0.66, H, 0.055), mats.darkMarble, {
        x: -W * 0.12, y: H / 2, z: -0.35, explode: [0, 0.1, -0.45]
      });

      // Vertical Natural Oak Acoustic Slats
      const slatStartX = W * 0.24;
      for (let i = 0; i < 7; i++) {
        this._addMesh(new THREE.BoxGeometry(0.045, H, 0.055), mats.accent, {
          x: slatStartX + i * 0.095, y: H / 2, z: -0.32, explode: [0.32 + i * 0.03, 0.12, -0.24]
        });
      }

      // Recessed Vertical Glowing 3000K LED Strip
      this._addMesh(new THREE.BoxGeometry(0.02, H - 0.08, 0.022), mats.ledMat, {
        x: W * 0.21, y: H / 2, z: -0.3, isLed: true, cast: false
      });
      this._addLedPoint(W * 0.21, H * 0.52, -0.05, 1.85, 3.2);

      // Floating Media Console with Animated Push-to-Open Drawers
      const consH = 0.34, consD = 0.48;
      this._addMesh(new THREE.BoxGeometry(W, consH, consD), mats.main, { x: 0, y: 0.42, z: -0.04, explode: [0, -0.12, 0.18] });
      const dw = (W - 0.08) / 4;
      for (let i = 0; i < 4; i++) {
        const dx = -(W - 0.08) / 2 + dw * (i + 0.5);
        this._addMesh(new THREE.BoxGeometry(dw - 0.03, consH - 0.04, 0.026), mats.accent, {
          x: dx, y: 0.42, z: -0.04 + consD / 2 + 0.014, explode: [(i - 1.5) * 0.1, -0.12, 0.48], open: [0, 0, i % 2 === 0 ? 0.26 : 0.12]
        });
      }
      // Sculptural ceramic vase on console
      this._addMesh(new THREE.CylinderGeometry(0.05, 0.08, 0.24, 18), mats.ceramic, { x: W * 0.35, y: 0.71, z: -0.04, explode: [0.2, 0, 0.18] });

      // Ultra-thin 75" OLED TV Panel
      this._addMesh(new THREE.BoxGeometry(Math.min(1.68, W * 0.52), 0.92, 0.03), mats.darkMetal, {
        x: -W * 0.12, y: 1.24, z: -0.27, explode: [0, 0.22, 0.22]
      });

      // Tall Illuminated Smoked-Bronze Glass Display Vitrine
      if (cfg.layout === 'full_wall') {
        const vx = -W / 2 - 0.34;
        this._addMesh(new THREE.BoxGeometry(0.62, H, 0.46), mats.inner, { x: vx, y: H / 2, z: -0.1, explode: [-0.45, 0, 0] });
        this._addMesh(new THREE.BoxGeometry(0.58, H - 0.06, 0.022), mats.bronzeGlass, { x: vx, y: H / 2, z: 0.145, explode: [-0.45, 0, 0.38], cast: false });
        this._addMesh(new THREE.BoxGeometry(0.016, H - 0.2, 0.016), mats.ledMat, { x: vx - 0.25, y: H / 2, z: 0.06, isLed: true, cast: false });
        this._addLedPoint(vx, H * 0.55, 0.25, 1.2, 2.6);
      }
      cncPts.push(new THREE.Vector3(0, 0.42, 0.2), new THREE.Vector3(0, 0.32, 0.65));
    }

    _applyAnimations() {
      const ex = this.animExplode;
      const op = this.animDoors;

      for (let i = 0; i < this._parts.length; i++) {
        const p = this._parts[i];
        let x = p.base.x, y = p.base.y, z = p.base.z;
        if (p.explode && ex > 0.001) {
          x += p.explode.x * ex;
          y += p.explode.y * ex;
          z += p.explode.z * ex;
        }
        if (p.open && op > 0.001) {
          x += p.open.x * op;
          y += p.open.y * op;
          z += p.open.z * op;
        }
        p.mesh.position.set(x, y, z);
        if (p.openRotY) p.mesh.rotation.y = p.baseRotY + p.openRotY * op;
      }

      if (this._cncLines) {
        this._cncLines.material.opacity = ex * 0.85;
        this._cncLines.visible = ex > 0.02;
      }

      // LED & Day/Evening Studio Lighting Mood
      const night = this.animNight;
      const led = this.animLed;
      this.hemiLight.intensity = 0.56 - night * 0.4;
      this.keyLight.intensity = 1.22 - night * 0.94;
      this.fillLight.intensity = 0.38 - night * 0.25;
      this.rimLight.intensity = 0.52 - night * 0.14;

      const ledBoost = 1 + night * 0.85;
      for (let i = 0; i < this._ledLights.length; i++) {
        this._ledLights[i].light.intensity = this._ledLights[i].baseIntensity * led * ledBoost;
      }
      for (let i = 0; i < this._ledMeshes.length; i++) {
        this._ledMeshes[i].material.emissiveIntensity = (0.1 + led * 2.1) * ledBoost;
      }

      // Room Walls toggle
      this.roomGroup.visible = this.animRoom > 0.04;
      if (this.roomGroup.visible) {
        this.roomGroup.scale.setScalar(0.96 + this.animRoom * 0.04);
      }

      this.furnitureGroup.scale.setScalar(this.animMorph);
    }

    _updateCamera() {
      const dist = 5.95 / this.zoom;
      const targetY = this.config.category === 'sofa' || this.config.category === 'bed' ? 0.65 : 1.05;
      const cx = Math.sin(this.yaw) * Math.cos(this.pitch) * dist;
      const cy = Math.sin(this.pitch) * dist + targetY;
      const cz = Math.cos(this.yaw) * Math.cos(this.pitch) * dist;
      this.camera.position.set(cx, Math.max(0.35, cy), cz);
      this.camera.lookAt(0, targetY, 0);
    }

    _renderFrame() {
      this._applyAnimations();
      this._updateCamera();
      this.renderer.render(this.scene, this.camera);
    }

    _observeVisibility() {
      if (typeof IntersectionObserver === 'undefined') return;
      const io = new IntersectionObserver((entries) => {
        this.visible = entries[0].isIntersecting;
        if (this.visible) {
          this._resize();
          this.wake();
        } else if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      }, { rootMargin: '100px' });
      io.observe(this.canvas);
    }

    _bindEvents() {
      const el = this.canvas;

      // Desktop Mouse Orbit
      el.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch') return;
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
        this.targetYaw -= dx * 0.0085;
        this.targetPitch = Math.max(0.06, Math.min(1.18, this.targetPitch + dy * 0.0065));
        this._autoRotate = false;
        this.wake();
      });
      const stopMouse = (e) => { if (e.pointerType !== 'touch') this.isDragging = false; };
      el.addEventListener('pointerup', stopMouse);
      el.addEventListener('pointercancel', stopMouse);

      // Dedicated Mobile/Tablet Touch Engine (Smart Orbit + Pinch Zoom + Natural Page Scroll)
      let touchMode = 'none', startX = 0, startY = 0, pinchDist = 0, pinchZoom = 1;
      el.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          touchMode = 'undecided';
          startX = this.lastPointer.x = e.touches[0].clientX;
          startY = this.lastPointer.y = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
          touchMode = 'pinch';
          this.isDragging = true;
          pinchDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          pinchZoom = this.targetZoom;
          this.wake();
        }
      }, { passive: true });

      el.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2 && touchMode === 'pinch') {
          e.preventDefault();
          const d = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          if (pinchDist > 10) {
            this.targetZoom = Math.max(0.68, Math.min(1.58, pinchZoom * (d / pinchDist)));
            this.wake();
          }
          return;
        }
        if (e.touches.length !== 1) return;
        const tx = e.touches[0].clientX, ty = e.touches[0].clientY;
        if (touchMode === 'undecided') {
          const adx = Math.abs(tx - startX), ady = Math.abs(ty - startY);
          if (adx + ady < 6) return;
          if (adx >= ady * 0.7) {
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
          this.targetYaw -= dx * 0.011;
          this.targetPitch = Math.max(0.08, Math.min(1.16, this.targetPitch + dy * 0.0065));
          this.wake();
        }
      }, { passive: false });

      const endTouch = () => { touchMode = 'none'; this.isDragging = false; };
      el.addEventListener('touchend', endTouch, { passive: true });
      el.addEventListener('touchcancel', endTouch, { passive: true });

      el.addEventListener('wheel', (e) => {
        e.preventDefault();
        this.adjustZoom(e.deltaY > 0 ? -0.07 : 0.07);
      }, { passive: false });

      let rTimer;
      window.addEventListener('resize', () => {
        clearTimeout(rTimer);
        rTimer = setTimeout(() => this._resize(), 120);
      }, { passive: true });
    }

    _resize() {
      const parent = this.canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      const nw = Math.round(rect.width);
      const nh = Math.round(rect.height);
      if (!nw || !nh) return;
      if (Math.abs(nw - this.width) <= 2 && Math.abs(nh - this.height) <= 2) return;

      this.width = nw;
      this.height = nh;
      // Pass false so Three.js NEVER injects inline px width/height styles that could break responsive CSS!
      this.renderer.setSize(nw, nh, false);
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.wake();
    }

    _loop() {
      if (!this.visible) {
        this.rafId = null;
        return;
      }

      if (this._autoRotate && !this.isDragging) {
        this.targetYaw += 0.0042;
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
      this.animMorph += dm * 0.15;

      this._renderFrame();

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

  // Upgrade global 3D engine to Hardware-GPU WebGL if WebGL context is available!
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (gl) {
      global.EloFurniture3DEngine = EloWebGL3DEngine;
      global.ELO_3D_MODE = 'webgl';
    }
  } catch (e) {
    // Keep fast 2D engine3d.js fallback
  }
})(window);
