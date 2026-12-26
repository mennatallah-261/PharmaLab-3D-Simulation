import { WORKSTATIONS, EQUIPMENT_CATALOG } from '../core/catalog.js';

export class VirtualLabScene {
  constructor(container, { onSelectObject, onNearStationChange, onLaunchExperiment, onTimeTick }) {
    this.container = container;
    this.onSelectObject = onSelectObject;
    this.onNearStationChange = onNearStationChange;
    this.onLaunchExperiment = onLaunchExperiment;
    this.onTimeTick = onTimeTick;

    this.mode = 'orbit'; // 'orbit' | 'walk'
    this.interactables = [];
    this.colliders = [];
    this.keys = {};
    this.yaw = 0;
    this.pitch = -0.15;
    this.isDraggingLook = false;
    this.lastMouse = { x: 0, y: 0 };
    this.nearestStation = null;
    this.disposed = false;
    this.lastTick = performance.now();
    this.timeAccumulator = 0;

    this.initScene();
    this.buildArchitecture();
    this.buildWorkstationsAndEquipment();
    this.bindEvents();
    this.animate();
  }

  initScene() {
    const w = this.container.clientWidth || 900;
    const h = this.container.clientHeight || 600;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xdbeafe);
    this.scene.fog = new THREE.FogExp2(0xdbeafe, 0.016);

    this.camera = new THREE.PerspectiveCamera(58, w / h, 0.1, 100);
    this.camera.position.set(0, 7.5, 13.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // OrbitControls
    this.orbitControls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.orbitControls.enableDamping = true;
    this.orbitControls.dampingFactor = 0.07;
    this.orbitControls.maxPolarAngle = Math.PI / 2 - 0.04;
    this.orbitControls.minDistance = 2.2;
    this.orbitControls.maxDistance = 22;
    this.orbitControls.target.set(0, 1.1, 0);

    // Clinical Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 0.78);
    hemiLight.position.set(0, 12, 0);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.75);
    dirLight.position.set(8, 14, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 40;
    const d = 14;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    this.scene.add(dirLight);

    // Ceiling LED panel point lights
    [[-6, 4.3, -4], [6, 4.3, -4], [-6, 4.3, 4], [6, 4.3, 4]].forEach(([x, y, z]) => {
      const pl = new THREE.PointLight(0xe0f2fe, 0.45, 14);
      pl.position.set(x, y, z);
      this.scene.add(pl);
    });

    this.raycaster = new THREE.Raycaster();
    this.mouseNDC = new THREE.Vector2();
  }

  createSignTexture(title, subtitle, bg = '#0b1f3a', accent = '#06b6d4') {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 160);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 16, 160);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Segoe UI, sans-serif';
    ctx.fillText(title, 36, 68);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '22px Segoe UI, sans-serif';
    ctx.fillText(subtitle, 36, 114);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  createFloorTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(2, 2, 124, 124);
    ctx.fillRect(130, 130, 124, 124);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 12);
    return tex;
  }

  buildArchitecture() {
    // Room dimensions: X [-13, 13], Z [-11, 11], Height 5.2
    const floorMat = new THREE.MeshStandardMaterial({ map: this.createFloorTexture(), roughness: 0.35, metalness: 0.05 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 22), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Ceiling
    const ceilMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(26, 22), ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = 5.2;
    this.scene.add(ceil);

    // Recessed LED panels
    const ledMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [[-6, -4], [6, -4], [-6, 4], [6, 4], [0, 0]].forEach(([x, z]) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 1.4), ledMat);
      panel.position.set(x, 5.15, z);
      this.scene.add(panel);
    });

    // Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.5 });

    // Back wall (z = -11)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(26, 5.2, 0.3), wallMat);
    backWall.position.set(0, 2.6, -11);
    backWall.receiveShadow = true;
    this.scene.add(backWall);

    const backStripe = new THREE.Mesh(new THREE.BoxGeometry(26, 0.18, 0.34), dadoMat);
    backStripe.position.set(0, 1.15, -11);
    this.scene.add(backStripe);

    // Front wall (z = 11)
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(26, 5.2, 0.3), wallMat);
    frontWall.position.set(0, 2.6, 11);
    this.scene.add(frontWall);

    // Left wall (x = -13) with clinical windows
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.2, 22), wallMat);
    leftWall.position.set(-13, 2.6, 0);
    this.scene.add(leftWall);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.55,
      roughness: 0.1
    });
    [-5, 0, 5].forEach(z => {
      const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.2, 3.4), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      winFrame.position.set(-12.95, 2.8, z);
      this.scene.add(winFrame);
      const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.38, 2.0, 3.2), glassMat);
      winGlass.position.set(-12.94, 2.8, z);
      this.scene.add(winGlass);
    });

    // Right wall (x = 13) with storage cabinets & reagent shelves
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.2, 22), wallMat);
    rightWall.position.set(13, 2.6, 0);
    this.scene.add(rightWall);

    // Tall Clinical Storage Cabinets along right wall
    const cabMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });
    const cabDoorMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.4 });
    [-6, -2, 2, 6].forEach(z => {
      const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.6, 2.4), cabMat);
      cab.position.set(12.3, 1.3, z);
      cab.castShadow = true;
      this.scene.add(cab);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 2.42), cabDoorMat);
      trim.position.set(12.3, 2.55, z);
      this.scene.add(trim);
    });

    // Main Lab Banner on Back Wall
    const bannerTex = this.createSignTexture('PHARMALAB CLINICAL FACILITY', 'Department of Pharmaceutics & Quality Control', '#0b1f3a', '#06b6d4');
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 2.0), new THREE.MeshBasicMaterial({ map: bannerTex }));
    banner.position.set(0, 3.5, -10.82);
    this.scene.add(banner);

    // Safety Shower / First Aid Station corner detail
    const safetyPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.4, 16), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
    safetyPillar.position.set(-11.8, 1.7, -9.8);
    this.scene.add(safetyPillar);
  }

  registerInteractable(mesh, meta) {
    mesh.userData = meta;
    this.interactables.push(mesh);
  }

  buildBench(x, z, width = 4.6, depth = 1.8) {
    const group = new THREE.Group();
    group.position.set(x, 0, z);

    // Chemical-resistant dark slate countertop
    const top = new THREE.Mesh(
      new THREE.BoxGeometry(width, 0.12, depth),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.1 })
    );
    top.position.y = 0.92;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    // Under-bench clinical cabinets
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.25, 0.86, depth - 0.25),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    base.position.y = 0.43;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    // Teal accent drawer trim
    const accent = new THREE.Mesh(
      new THREE.BoxGeometry(width - 0.22, 0.08, depth - 0.22),
      new THREE.MeshStandardMaterial({ color: 0x0d9488 })
    );
    accent.position.y = 0.82;
    group.add(accent);

    this.scene.add(group);

    // Register AABB collider for walk mode
    this.colliders.push({
      minX: x - width / 2 - 0.45,
      maxX: x + width / 2 + 0.45,
      minZ: z - depth / 2 - 0.45,
      maxZ: z + depth / 2 + 0.45
    });

    return group;
  }

  addOverheadStationSign(x, z, title, subtitle) {
    const tex = this.createSignTexture(title, subtitle, '#122c4f', '#06b6d4');
    const sign = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.85, 0.08), new THREE.MeshBasicMaterial({ map: tex }));
    sign.position.set(x, 3.1, z);
    this.scene.add(sign);

    // Hanging rods
    const rodMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 });
    [-1.3, 1.3].forEach(dx => {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.7), rodMat);
      rod.position.set(x + dx, 4.35, z);
      this.scene.add(rod);
    });
  }

  buildWorkstationsAndEquipment() {
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.55,
      roughness: 0.1,
      metalness: 0.05
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.75, roughness: 0.25 });
    const whitePlasticMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 });
    const blueLiquidMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.8 });
    const amberGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xb45309, transparent: true, opacity: 0.8, roughness: 0.15 });

    // =========================================================
    // STATION 1: WEIGHING STATION (-6.5, -4.5)
    // =========================================================
    this.buildBench(-6.5, -4.5);
    this.addOverheadStationSign(-6.5, -4.5, '1. WEIGHING STATION', 'Analytical & Precision Gravimetry');

    // Analytical Balance (Draft shield box + pan + digital display)
    const abGroup = new THREE.Group();
    abGroup.position.set(-7.3, 0.98, -4.5);
    const abBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.85), whitePlasticMat);
    abBase.position.y = 0.08;
    const abScreen = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.04), new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
    abScreen.position.set(0, 0.09, 0.43);
    const abShield = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.62), glassMat);
    abShield.position.set(0, 0.42, -0.05);
    const abPan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 24), steelMat);
    abPan.position.set(0, 0.18, -0.05);
    abGroup.add(abBase, abScreen, abShield, abPan);
    this.scene.add(abGroup);
    this.registerInteractable(abShield, { type: 'equipment', equipmentId: 'analytical-balance', stationId: 'weighing' });

    // Digital Top-Loading Balance
    const dbMesh = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.65), whitePlasticMat);
    dbMesh.position.set(-6.1, 1.05, -4.5);
    this.scene.add(dbMesh);
    this.registerInteractable(dbMesh, { type: 'equipment', equipmentId: 'digital-balance', stationId: 'weighing' });

    // Weighing Boats & Spatula
    const boat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.24), whitePlasticMat);
    boat.position.set(-5.4, 1.0, -4.2);
    this.scene.add(boat);
    this.registerInteractable(boat, { type: 'equipment', equipmentId: 'weighing-boat', stationId: 'weighing' });

    const spatula = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.015, 0.04), steelMat);
    spatula.position.set(-5.4, 0.99, -4.55);
    spatula.rotation.y = 0.35;
    this.scene.add(spatula);
    this.registerInteractable(spatula, { type: 'equipment', equipmentId: 'spatula', stationId: 'weighing' });

    // Amber API Powder Containers
    [-4.8, -4.55].forEach((px, idx) => {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.32, 20), amberGlassMat);
      jar.position.set(px, 1.14, -4.8 - idx * 0.2);
      this.scene.add(jar);
      this.registerInteractable(jar, { type: 'equipment', equipmentId: 'powder-container', stationId: 'weighing' });
    });

    // =========================================================
    // STATION 2: SOLUTION PREPARATION STATION (6.5, -4.5)
    // =========================================================
    this.buildBench(6.5, -4.5);
    this.addOverheadStationSign(6.5, -4.5, '2. SOLUTION PREPARATION', 'Volumetric Compounding & Dilution');

    // Volumetric Flask (Pear bottom + long neck)
    const vfGroup = new THREE.Group();
    vfGroup.position.set(5.4, 0.98, -4.4);
    const vfBulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 24), glassMat);
    vfBulb.position.y = 0.2;
    const vfNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.38, 16), glassMat);
    vfNeck.position.y = 0.52;
    const vfLiq = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 20), blueLiquidMat);
    vfLiq.position.y = 0.18;
    vfGroup.add(vfBulb, vfNeck, vfLiq);
    this.scene.add(vfGroup);
    this.registerInteractable(vfBulb, { type: 'equipment', equipmentId: 'volumetric-flask', stationId: 'solution' });

    // Graduated Cylinder
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.65, 20), glassMat);
    cyl.position.set(6.1, 1.31, -4.5);
    this.scene.add(cyl);
    this.registerInteractable(cyl, { type: 'equipment', equipmentId: 'graduated-cylinder', stationId: 'solution' });

    // Beaker with Stirring Rod
    const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.17, 0.42, 24), glassMat);
    beaker.position.set(6.8, 1.19, -4.4);
    this.scene.add(beaker);
    this.registerInteractable(beaker, { type: 'equipment', equipmentId: 'beaker', stationId: 'solution' });

    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.55, 10), glassMat);
    rod.position.set(6.84, 1.28, -4.4);
    rod.rotation.z = 0.22;
    this.scene.add(rod);
    this.registerInteractable(rod, { type: 'equipment', equipmentId: 'stirring-rod', stationId: 'solution' });

    // Reagent Bottles
    [7.5, 7.95].forEach((rx, idx) => {
      const bot = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.48, 20), idx === 0 ? glassMat : amberGlassMat);
      bot.position.set(rx, 1.22, -4.7);
      this.scene.add(bot);
      this.registerInteractable(bot, { type: 'equipment', equipmentId: 'reagent-bottles', stationId: 'solution' });
    });

    // =========================================================
    // STATION 3: FORMULATION STATION (-6.5, 4.5)
    // =========================================================
    this.buildBench(-6.5, 4.5);
    this.addOverheadStationSign(-6.5, 4.5, '3. FORMULATION STATION', 'Creams, Emulsions & Suspensions');

    // Hot Plate & Magnetic Stirrer
    const hotPlate = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.15, 0.65), whitePlasticMat);
    hotPlate.position.set(-7.6, 1.05, 4.5);
    const plateTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 24), steelMat);
    plateTop.position.set(-7.6, 1.14, 4.5);
    this.scene.add(hotPlate, plateTop);
    this.registerInteractable(hotPlate, { type: 'equipment', equipmentId: 'hot-plate', stationId: 'formulation' });

    // Overhead Cream Homogenizer Mixer
    const mixStand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), steelMat);
    mixStand.position.set(-6.6, 1.45, 4.2);
    const mixHead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.42), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    mixHead.position.set(-6.6, 1.82, 4.4);
    const mixBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.34, 24), steelMat);
    mixBowl.position.set(-6.6, 1.15, 4.52);
    this.scene.add(mixStand, mixHead, mixBowl);
    this.registerInteractable(mixHead, { type: 'equipment', equipmentId: 'cream-mixer', stationId: 'formulation' });

    // Porcelain Mortar & Pestle
    const mortar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.15, 0.24, 24), whitePlasticMat);
    mortar.position.set(-5.5, 1.1, 4.55);
    const pestle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.38, 16), whitePlasticMat);
    pestle.position.set(-5.45, 1.25, 4.55);
    pestle.rotation.z = -0.35;
    this.scene.add(mortar, pestle);
    this.registerInteractable(mortar, { type: 'equipment', equipmentId: 'mortar-pestle', stationId: 'formulation' });

    // Test Tube Rack (Sedimentation observation)
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.16), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    rack.position.set(-4.7, 1.09, 4.4);
    this.scene.add(rack);
    this.registerInteractable(rack, { type: 'equipment', equipmentId: 'test-tubes', stationId: 'formulation' });

    // =========================================================
    // STATION 4: QUALITY CONTROL STATION (6.5, 4.5)
    // =========================================================
    this.buildBench(6.5, 4.5);
    this.addOverheadStationSign(6.5, 4.5, '4. QUALITY CONTROL STATION', 'USP Disintegration & Dissolution');

    // Tablet Disintegration Apparatus
    const disBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 0.7), whitePlasticMat);
    disBase.position.set(5.4, 1.1, 4.5);
    const disBath = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.45, 24), glassMat);
    disBath.position.set(5.4, 1.44, 4.5);
    const disTower = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.75, 0.22), steelMat);
    disTower.position.set(5.4, 1.58, 4.22);
    this.scene.add(disBase, disBath, disTower);
    this.registerInteractable(disBath, { type: 'equipment', equipmentId: 'disintegration-apparatus', stationId: 'qc' });

    // USP Dissolution Testing Apparatus (Multi-vessel bath + overhead drive)
    const dissBase = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 0.75), whitePlasticMat);
    dissBase.position.set(7.2, 1.09, 4.5);
    const dissWaterTank = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.48, 0.65), glassMat);
    dissWaterTank.position.set(7.2, 1.44, 4.5);
    const dissTopHead = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.24, 0.68), new THREE.MeshStandardMaterial({ color: 0x0b1f3a }));
    dissTopHead.position.set(7.2, 1.92, 4.5);
    this.scene.add(dissBase, dissWaterTank, dissTopHead);

    [-0.4, 0, 0.4].forEach(dx => {
      const vessel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 20), glassMat);
      vessel.position.set(7.2 + dx, 1.44, 4.5);
      this.scene.add(vessel);
    });
    this.registerInteractable(dissWaterTank, { type: 'equipment', equipmentId: 'dissolution-apparatus', stationId: 'qc' });

    // Central Island Demo/Reference Table
    this.buildBench(0, 0, 2.8, 1.4);
    const islandSignTex = this.createSignTexture('CENTRAL PREP ISLAND', 'Click any Workstation or Press E Nearby', '#0f766e', '#ffffff');
    const islandBoard = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.55, 0.08), new THREE.MeshBasicMaterial({ map: islandSignTex }));
    islandBoard.position.set(0, 1.28, 0);
    this.scene.add(islandBoard);
  }

  setMode(newMode) {
    this.mode = newMode;
    if (newMode === 'orbit') {
      this.orbitControls.enabled = true;
      this.orbitControls.target.set(
        this.camera.position.x - Math.sin(this.yaw) * 4,
        1.1,
        this.camera.position.z - Math.cos(this.yaw) * 4
      );
    } else {
      this.orbitControls.enabled = false;
      this.camera.position.y = 1.72; // Human eye level
      const dir = new THREE.Vector3();
      this.camera.getWorldDirection(dir);
      this.yaw = Math.atan2(-dir.x, -dir.z);
      this.pitch = 0;
    }
  }

  focusStation(stationId) {
    const st = WORKSTATIONS.find(s => s.id === stationId);
    if (!st) return;
    this.camera.position.set(st.cameraPos.x, this.mode === 'walk' ? 1.72 : st.cameraPos.y, st.cameraPos.z);
    if (this.mode === 'orbit') {
      this.orbitControls.target.set(st.lookAt.x, st.lookAt.y, st.lookAt.z);
      this.orbitControls.update();
    } else {
      const dx = st.lookAt.x - this.camera.position.x;
      const dz = st.lookAt.z - this.camera.position.z;
      this.yaw = Math.atan2(-dx, -dz);
      this.pitch = -0.18;
    }
  }

  bindEvents() {
    this._onResize = () => {
      if (this.disposed) return;
      const w = this.container.clientWidth || 900;
      const h = this.container.clientHeight || 600;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._onResize);

    this._onKeyDown = (e) => {
      this.keys[e.code] = true;
      if (e.code === 'KeyE' && this.nearestStation && this.onLaunchExperiment) {
        this.onSelectObject({ type: 'station', station: this.nearestStation });
      }
    };
    this._onKeyUp = (e) => { this.keys[e.code] = false; };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);

    const dom = this.renderer.domElement;
    this._onMouseDown = (e) => {
      this.isDraggingLook = true;
      this.lastMouse = { x: e.clientX, y: e.clientY };
      this.downPos = { x: e.clientX, y: e.clientY };
    };
    this._onMouseMove = (e) => {
      if (this.mode === 'walk' && this.isDraggingLook) {
        const dx = e.clientX - this.lastMouse.x;
        const dy = e.clientY - this.lastMouse.y;
        this.yaw -= dx * 0.004;
        this.pitch = Math.max(-1.1, Math.min(1.1, this.pitch - dy * 0.004));
        this.lastMouse = { x: e.clientX, y: e.clientY };
      }
    };
    this._onMouseUp = (e) => {
      this.isDraggingLook = false;
      const dist = Math.hypot(e.clientX - (this.downPos?.x || 0), e.clientY - (this.downPos?.y || 0));
      if (dist < 5) {
        this.handleObjectClick(e);
      }
    };

    dom.addEventListener('mousedown', this._onMouseDown);
    window.addEventListener('mousemove', this._onMouseMove);
    window.addEventListener('mouseup', this._onMouseUp);
  }

  handleObjectClick(e) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouseNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, true);
    if (hits.length > 0) {
      let obj = hits[0].object;
      while (obj && !obj.userData?.equipmentId) obj = obj.parent;
      if (obj && obj.userData && this.onSelectObject) {
        const eq = EQUIPMENT_CATALOG.find(item => item.id === obj.userData.equipmentId);
        const st = WORKSTATIONS.find(item => item.id === obj.userData.stationId);
        this.onSelectObject({ type: 'equipment', equipment: eq, station: st });
      }
    }
  }

  checkCollision(nx, nz) {
    // Room outer bounds
    if (nx < -12.1 || nx > 11.4 || nz < -10.1 || nz > 10.1) return true;
    // Bench colliders
    for (const c of this.colliders) {
      if (nx > c.minX && nx < c.maxX && nz > c.minZ && nz < c.maxZ) return true;
    }
    return false;
  }

  updateWalkMovement(dt) {
    if (this.mode !== 'walk') return;
    const speed = 5.2 * dt;
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = new THREE.Vector3();

    if (this.keys['KeyW'] || this.keys['ArrowUp']) move.add(forward);
    if (this.keys['KeyS'] || this.keys['ArrowDown']) move.sub(forward);
    if (this.keys['KeyD'] || this.keys['ArrowRight']) move.add(right);
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) move.sub(right);

    if (move.lengthSq() > 0) {
      move.normalize().multiplyScalar(speed);
      const nextX = this.camera.position.x + move.x;
      const nextZ = this.camera.position.z + move.z;
      if (!this.checkCollision(nextX, this.camera.position.z)) this.camera.position.x = nextX;
      if (!this.checkCollision(this.camera.position.x, nextZ)) this.camera.position.z = nextZ;
    }

    const lookTarget = new THREE.Vector3(
      this.camera.position.x - Math.sin(this.yaw) * Math.cos(this.pitch),
      this.camera.position.y + Math.sin(this.pitch),
      this.camera.position.z - Math.cos(this.yaw) * Math.cos(this.pitch)
    );
    this.camera.lookAt(lookTarget);
  }

  updateProximity() {
    let closest = null;
    let minDist = 3.8;
    for (const st of WORKSTATIONS) {
      const d = Math.hypot(this.camera.position.x - st.position.x, this.camera.position.z - st.position.z);
      if (d < minDist) {
        minDist = d;
        closest = st;
      }
    }
    if (closest?.id !== this.nearestStation?.id) {
      this.nearestStation = closest;
      if (this.onNearStationChange) this.onNearStationChange(closest);
    }
  }

  animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this.animate());

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastTick) / 1000);
    this.lastTick = now;

    this.timeAccumulator += dt;
    if (this.timeAccumulator >= 5) {
      if (this.onTimeTick) this.onTimeTick(5);
      this.timeAccumulator = 0;
    }

    if (this.mode === 'orbit') {
      this.orbitControls.update();
    } else {
      this.updateWalkMovement(dt);
    }
    this.updateProximity();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('mousemove', this._onMouseMove);
    window.removeEventListener('mouseup', this._onMouseUp);
    if (this.renderer && this.renderer.domElement) {
      this.renderer.dispose();
    }
  }
}
