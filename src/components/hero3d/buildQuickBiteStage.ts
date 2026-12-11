import * as THREE from 'three';

export type HeroDishId = 'chai' | 'vada-pav' | 'dosa';

export interface HeroDishSpec {
  id: HeroDishId;
  shortLabel: string;
  name: string;
  priceInr: number;
  prepMins: number;
  tagline: string;
}

export const HERO_DISHES: Record<HeroDishId, HeroDishSpec> = {
  chai: {
    id: 'chai',
    shortLabel: 'Chai ₹12',
    name: 'Cutting Masala Chai',
    priceInr: 12,
    prepMins: 4,
    tagline: 'Fresh Cardamom & Ginger Brew',
  },
  'vada-pav': {
    id: 'vada-pav',
    shortLabel: 'Vada Pav ₹15',
    name: 'Mumbai Vada Pav',
    priceInr: 15,
    prepMins: 5,
    tagline: 'Garlic Chutney & Fried Chili',
  },
  dosa: {
    id: 'dosa',
    shortLabel: 'Masala Dosa ₹50',
    name: 'Masala Dosa',
    priceInr: 50,
    prepMins: 10,
    tagline: 'Crisp Butter Roast & Sambar',
  },
};

export const HERO_DISH_ORDER: HeroDishId[] = ['chai', 'vada-pav', 'dosa'];

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const radius = Math.min(r, hw * 0.45, hh * 0.45);
  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);
  return shape;
}

/**
 * Lightweight 64x32 procedural equirectangular studio reflection texture
 * so champagne gold, brushed brass, and satin anodized metals gleam cleanly at 60 FPS.
 */
function createStudioEnvTexture(): THREE.DataTexture {
  const w = 64;
  const h = 32;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      const idx = (y * w + x) * 4;
      // Warm obsidian base with soft crimson/saffron key softboxes
      const key = Math.exp(-Math.pow((u - 0.28) * 4.5, 2) - Math.pow((v - 0.72) * 4.2, 2));
      const rim = Math.exp(-Math.pow((u - 0.76) * 4.0, 2) - Math.pow((v - 0.65) * 4.0, 2));
      const topStrip = Math.exp(-Math.pow((v - 0.88) * 6.0, 2)) * 0.55;

      const r = Math.min(255, Math.round(28 + key * 225 + rim * 200 + topStrip * 180));
      const g = Math.min(255, Math.round(20 + key * 170 + rim * 120 + topStrip * 155));
      const b = Math.min(255, Math.round(18 + key * 120 + rim * 95 + topStrip * 135));
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawQrMatrix(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  seedOffset: number,
) {
  const cells = 21;
  const cell = size / cells;

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(x - 16, y - 16, size + 32, size + 32, 22);
  ctx.fill();

  const drawFinder = (fx: number, fy: number) => {
    ctx.fillStyle = '#0E0B0A';
    ctx.fillRect(x + fx * cell, y + fy * cell, 7 * cell, 7 * cell);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + (fx + 1) * cell, y + (fy + 1) * cell, 5 * cell, 5 * cell);
    ctx.fillStyle = '#0E0B0A';
    ctx.fillRect(x + (fx + 2) * cell, y + (fy + 2) * cell, 3 * cell, 3 * cell);
  };

  drawFinder(0, 0);
  drawFinder(14, 0);
  drawFinder(0, 14);

  ctx.fillStyle = '#0E0B0A';
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      const inTL = r < 8 && c < 8;
      const inTR = r < 8 && c >= 13;
      const inBL = r >= 13 && c < 8;
      if (inTL || inTR || inBL) continue;
      let h =
        Math.imul(r + 17 + seedOffset, 374761393) ^
        Math.imul(c + 29 + seedOffset * 3, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      if (((h ^ (h >>> 16)) & 1) === 0) {
        ctx.fillRect(x + c * cell, y + r * cell, cell + 0.45, cell + 0.45);
      }
    }
  }
}

function drawTokenPassOled(
  ctx: CanvasRenderingContext2D,
  dish: HeroDishSpec,
  readyPingBoost: boolean,
) {
  // Deep Espresso-Obsidian OLED Glass Face
  const bg = ctx.createLinearGradient(0, 0, 1024, 1400);
  bg.addColorStop(0, '#191412');
  bg.addColorStop(0.52, '#110D0C');
  bg.addColorStop(1, '#1E1513');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 1400);

  // Subtle internal warm crimson aura at top
  const glow = ctx.createRadialGradient(512, 160, 40, 512, 160, 620);
  glow.addColorStop(0, 'rgba(217, 43, 36, 0.28)');
  glow.addColorStop(0.6, 'rgba(245, 158, 11, 0.08)');
  glow.addColorStop(1, 'rgba(14, 11, 10, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 1400);

  // Top Flame-Red Header Band
  const band = ctx.createLinearGradient(42, 42, 982, 250);
  band.addColorStop(0, '#D92B24');
  band.addColorStop(1, '#9E1B16');
  ctx.fillStyle = band;
  ctx.beginPath();
  ctx.roundRect(42, 42, 940, 218, 40);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.font = '800 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('QUICKBITE PICKUP PASS', 88, 126);

  ctx.fillStyle = 'rgba(255, 232, 230, 0.88)';
  ctx.font = '600 22px "Inter", system-ui, sans-serif';
  ctx.fillText("ADCET CHOUGULE'S CAFE", 88, 184);

  // Emerald READY AT COUNTER Pill (pulses brighter during Ready Ping)
  ctx.fillStyle = readyPingBoost ? '#22C55E' : '#16A34A';
  ctx.beginPath();
  ctx.roundRect(574, 92, 366, 62, 31);
  ctx.fill();
  if (readyPingBoost) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('READY AT COUNTER', 614, 130);

  // Hero Token Code (#QB-104)
  ctx.fillStyle = '#FAF9F4';
  ctx.font = '700 164px "JetBrains Mono", monospace';
  ctx.fillText('#QB-104', 84, 444);

  // Active Dish & INR Price Line
  ctx.fillStyle = '#F59E0B';
  ctx.font = '700 38px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(dish.name, 88, 526);

  ctx.fillStyle = '#4ADE80';
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.fillText(`₹${dish.priceInr}  •  PAID VIA UPI  •  ~${dish.prepMins} MIN`, 88, 580);

  // Hairline glass divider
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(88, 626);
  ctx.lineTo(936, 626);
  ctx.stroke();

  // Sharp QR Block
  const seed = dish.id === 'chai' ? 1 : dish.id === 'vada-pav' ? 7 : 13;
  drawQrMatrix(ctx, 326, 672, 372, seed);

  // Footer info
  ctx.fillStyle = '#FAF9F4';
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(dish.tagline.toUpperCase(), 88, 1146);

  ctx.fillStyle = 'rgba(250, 249, 244, 0.58)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('ASHTA, SANGLI · EXPRESS PICKUP', 88, 1192);

  // Bottom Amber/Crimson Pill
  ctx.fillStyle = 'rgba(217, 43, 36, 0.22)';
  ctx.beginPath();
  ctx.roundRect(88, 1244, 848, 66, 20);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217, 43, 36, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#FFE8E6';
  ctx.font = '700 23px "JetBrains Mono", monospace';
  ctx.fillText('SHOW PASS AT EXPRESS COUNTER', 252, 1286);
}

function createSheenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.28)');
  grad.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
  grad.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChaiSurfaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  grad.addColorStop(0, '#E3A46B');
  grad.addColorStop(0.62, '#C27A42');
  grad.addColorStop(1, '#7D421C');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 42; i++) {
    const a = i * 2.39996;
    const r = (i * 19) % 104;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 245, 232, 0.42)' : 'rgba(92, 48, 22, 0.28)';
    ctx.beginPath();
    ctx.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 2 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createDosaCrispTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#EAB308');
  grad.addColorStop(0.5, '#D97706');
  grad.addColorStop(1, '#B45309');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Golden butter roast speckles
  for (let i = 0; i < 120; i++) {
    const x = ((i * 73) % 244) + 6;
    const y = ((i * 137) % 244) + 6;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(120, 53, 15, 0.25)' : 'rgba(254, 240, 138, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, 2 + (i % 4), 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createSteamSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 250, 240, 0.72)');
  grad.addColorStop(0.5, 'rgba(255, 232, 214, 0.24)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface OrbitArtifactEntry {
  id: HeroDishId;
  group: THREE.Group;
  proxyMesh: THREE.Mesh;
  baseAngle: number;
  currentScale: number;
}

export interface QuickBiteStageAssets {
  envTexture: THREE.DataTexture;
  rootGroup: THREE.Group;
  tokenGroup: THREE.Group;
  orbitGroup: THREE.Group;
  artifacts: Record<HeroDishId, OrbitArtifactEntry>;
  raycastTargets: THREE.Mesh[];
  ring1: THREE.Mesh;
  ring2: THREE.Mesh;
  pingRing: THREE.Mesh;
  pingMaterial: THREE.MeshBasicMaterial;
  sheenMesh: THREE.Mesh;
  sheenMaterial: THREE.MeshBasicMaterial;
  updateSteam: (elapsedSec: number) => void;
  updatePassTexture: (dishId: HeroDishId, readyPingBoost?: boolean) => void;
  dispose: () => void;
}

export function buildQuickBiteStage(
  maxAnisotropy: number,
): QuickBiteStageAssets {
  const envTexture = createStudioEnvTexture();
  const rootGroup = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [envTexture];

  // Shared Metallic Champagne-Gold Material
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe6be6e,
    metalness: 0.88,
    roughness: 0.22,
  });
  disposables.push(goldMat);

  // ==================================================================
  // 1. CENTERPIECE: QuickBite Smart NFC/UPI Pickup Pass (#QB-104)
  // ==================================================================
  const tokenGroup = new THREE.Group();
  tokenGroup.position.set(0.0, 0.08, 0.55);
  tokenGroup.rotation.set(-0.04, -0.1, 0.012);
  rootGroup.add(tokenGroup);

  const cardW = 1.98;
  const cardH = 2.74;
  const cardDepth = 0.085;

  // Satin Flame-Red beveled card body (ExtrudeGeometry)
  const bodyShape = createRoundedRectShape(cardW, cardH, 0.2);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: cardDepth,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.022,
    bevelSegments: 4,
    curveSegments: 16,
  });
  bodyGeo.center();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xd92b24,
    roughness: 0.3,
    metalness: 0.2,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  tokenGroup.add(bodyMesh);
  disposables.push(bodyGeo, bodyMat);

  // Metallic Champagne-Gold chamfered trim bezel
  const outerRim = createRoundedRectShape(cardW + 0.072, cardH + 0.072, 0.23);
  const innerRim = createRoundedRectShape(cardW - 0.055, cardH - 0.055, 0.16);
  outerRim.holes.push(innerRim);
  const trimGeo = new THREE.ExtrudeGeometry(outerRim, {
    depth: cardDepth + 0.014,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 3,
    curveSegments: 16,
  });
  trimGeo.center();
  const trimMesh = new THREE.Mesh(trimGeo, goldMat);
  tokenGroup.add(trimMesh);
  disposables.push(trimGeo);

  // Top metallic lanyard eyelet
  const eyeletGeo = new THREE.TorusGeometry(0.105, 0.019, 12, 32);
  const eyeletMesh = new THREE.Mesh(eyeletGeo, goldMat);
  eyeletMesh.position.set(0, cardH / 2 + 0.095, 0);
  tokenGroup.add(eyeletMesh);
  disposables.push(eyeletGeo);

  // Dynamic 1024x1400 OLED Front Face CanvasTexture
  const oledCanvas = document.createElement('canvas');
  oledCanvas.width = 1024;
  oledCanvas.height = 1400;
  const oledCtx = oledCanvas.getContext('2d')!;
  drawTokenPassOled(oledCtx, HERO_DISHES.chai, false);

  const oledTex = new THREE.CanvasTexture(oledCanvas);
  oledTex.colorSpace = THREE.SRGBColorSpace;
  oledTex.anisotropy = maxAnisotropy;
  oledTex.needsUpdate = true;

  const faceW = cardW - 0.12;
  const faceH = cardH - 0.12;
  const faceShape = createRoundedRectShape(faceW, faceH, 0.14);
  const faceGeo = new THREE.ShapeGeometry(faceShape, 16);
  const posAttr = faceGeo.attributes.position as THREE.BufferAttribute;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    uvArr[i * 2] = (posAttr.getX(i) + faceW / 2) / faceW;
    uvArr[i * 2 + 1] = (posAttr.getY(i) + faceH / 2) / faceH;
  }
  faceGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

  const frontMat = new THREE.MeshStandardMaterial({
    map: oledTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: oledTex,
    emissiveIntensity: 0.24,
    roughness: 0.2,
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const frontMesh = new THREE.Mesh(faceGeo, frontMat);
  frontMesh.position.z = cardDepth / 2 + 0.03;
  tokenGroup.add(frontMesh);
  disposables.push(faceGeo, oledTex, frontMat);

  // Specular glass sweep overlay
  const sheenTex = createSheenTexture();
  const sheenGeo = new THREE.PlaneGeometry(faceW * 0.96, faceH * 0.96);
  const sheenMaterial = new THREE.MeshBasicMaterial({
    map: sheenTex,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const sheenMesh = new THREE.Mesh(sheenGeo, sheenMaterial);
  sheenMesh.position.z = cardDepth / 2 + 0.034;
  tokenGroup.add(sheenMesh);
  disposables.push(sheenTex, sheenGeo, sheenMaterial);

  // Expanding Golden-Red Ping Ring around Smart Pass
  const pingGeo = new THREE.RingGeometry(1.18, 1.29, 48);
  const pingMaterial = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const pingRing = new THREE.Mesh(pingGeo, pingMaterial);
  pingRing.position.z = -0.06;
  tokenGroup.add(pingRing);
  disposables.push(pingGeo, pingMaterial);

  // ==================================================================
  // 2. INCLINED BRUSHED-GOLD ORBITAL HALO (behind card plane)
  // ==================================================================
  const orbitGroup = new THREE.Group();
  orbitGroup.position.set(0.0, 0.06, -0.58);
  orbitGroup.rotation.set(0.24, -0.12, -0.06);
  rootGroup.add(orbitGroup);

  const ring1Geo = new THREE.TorusGeometry(1.9, 0.015, 14, 80);
  const ring2Geo = new THREE.TorusGeometry(2.16, 0.011, 14, 80);
  const ring1 = new THREE.Mesh(ring1Geo, goldMat);
  ring1.scale.set(1, 0.72, 1);

  const ring2 = new THREE.Mesh(ring2Geo, goldMat);
  ring2.scale.set(1, 0.74, 1);
  ring2.rotation.set(0.18, 0.2, 0.14);
  orbitGroup.add(ring1, ring2);
  disposables.push(ring1Geo, ring2Geo);

  // Helper to build invisible hit-proxy sphere for snappy Raycaster selection
  const proxyGeo = new THREE.SphereGeometry(0.64, 12, 12);
  const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
  disposables.push(proxyGeo, proxyMat);

  const raycastTargets: THREE.Mesh[] = [];

  // ==================================================================
  // 3A. ARTIFACT 1: Sculpted Chai Kulhad + 28 Rising Steam Particles
  // ==================================================================
  const chaiGroup = new THREE.Group();
  const kulhadProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.22, 0.0),
    new THREE.Vector2(0.25, 0.08),
    new THREE.Vector2(0.3, 0.26),
    new THREE.Vector2(0.315, 0.32),
    new THREE.Vector2(0.305, 0.37),
    new THREE.Vector2(0.355, 0.6),
    new THREE.Vector2(0.385, 0.73),
    new THREE.Vector2(0.36, 0.75),
    new THREE.Vector2(0.325, 0.61),
    new THREE.Vector2(0.23, 0.14),
    new THREE.Vector2(0.0, 0.12),
  ];
  const kulhadGeo = new THREE.LatheGeometry(kulhadProfile, 48);
  const kulhadMat = new THREE.MeshStandardMaterial({
    color: 0xc26943,
    roughness: 0.85,
    metalness: 0.05,
  });
  const kulhadMesh = new THREE.Mesh(kulhadGeo, kulhadMat);
  kulhadMesh.position.y = -0.34;
  chaiGroup.add(kulhadMesh);
  disposables.push(kulhadGeo, kulhadMat);

  const chaiTex = createChaiSurfaceTexture(maxAnisotropy);
  const chaiLiquidGeo = new THREE.CircleGeometry(0.33, 48);
  const chaiLiquidMat = new THREE.MeshStandardMaterial({
    map: chaiTex,
    roughness: 0.18,
    metalness: 0.06,
  });
  const chaiLiquidMesh = new THREE.Mesh(chaiLiquidGeo, chaiLiquidMat);
  chaiLiquidMesh.rotation.x = -Math.PI / 2;
  chaiLiquidMesh.position.y = 0.32;
  chaiGroup.add(chaiLiquidMesh);
  disposables.push(chaiTex, chaiLiquidGeo, chaiLiquidMat);

  // Brass coaster disc under Kulhad
  const coasterGeo = new THREE.CylinderGeometry(0.3, 0.26, 0.035, 32);
  const coasterMesh = new THREE.Mesh(coasterGeo, goldMat);
  coasterMesh.position.y = -0.355;
  chaiGroup.add(coasterMesh);
  disposables.push(coasterGeo);

  // 28 Rising Translucent Steam Particles
  const steamCount = 28;
  const steamPositions = new Float32Array(steamCount * 3);
  const steamSeeds = new Float32Array(steamCount);
  for (let i = 0; i < steamCount; i++) {
    steamSeeds[i] = i / steamCount;
    const a = i * 2.39996;
    const rad = (i % 4) * 0.045;
    steamPositions[i * 3] = Math.cos(a) * rad;
    steamPositions[i * 3 + 1] = 0.38 + (i / steamCount) * 0.85;
    steamPositions[i * 3 + 2] = Math.sin(a) * rad;
  }
  const steamGeo = new THREE.BufferGeometry();
  const steamPosAttr = new THREE.BufferAttribute(steamPositions, 3);
  steamGeo.setAttribute('position', steamPosAttr);

  const steamTex = createSteamSpriteTexture();
  const steamMat = new THREE.PointsMaterial({
    map: steamTex,
    color: 0xfff3e0,
    size: 0.25,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const steamPoints = new THREE.Points(steamGeo, steamMat);
  chaiGroup.add(steamPoints);
  disposables.push(steamGeo, steamTex, steamMat);

  const chaiProxy = new THREE.Mesh(proxyGeo, proxyMat);
  chaiProxy.userData.dishId = 'chai' satisfies HeroDishId;
  chaiGroup.add(chaiProxy);
  raycastTargets.push(chaiProxy);
  orbitGroup.add(chaiGroup);

  // ==================================================================
  // 3B. ARTIFACT 2: Golden Vada Pav Medallion
  // ==================================================================
  const vadaGroup = new THREE.Group();

  // Champagne-gold medallion bezel saucer
  const saucerGeo = new THREE.CylinderGeometry(0.47, 0.43, 0.055, 36);
  const saucerMesh = new THREE.Mesh(saucerGeo, goldMat);
  saucerMesh.position.y = -0.25;
  vadaGroup.add(saucerMesh);
  disposables.push(saucerGeo);

  const rimTorusGeo = new THREE.TorusGeometry(0.46, 0.022, 12, 48);
  const rimTorusMesh = new THREE.Mesh(rimTorusGeo, goldMat);
  rimTorusMesh.rotation.x = Math.PI / 2;
  rimTorusMesh.position.y = -0.22;
  vadaGroup.add(rimTorusMesh);
  disposables.push(rimTorusGeo);

  // Lower toasted Pav bun (ExtrudeGeometry rounded cube)
  const pavShape = createRoundedRectShape(0.56, 0.56, 0.14);
  const bottomPavGeo = new THREE.ExtrudeGeometry(pavShape, {
    depth: 0.13,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  bottomPavGeo.center();
  const pavMat = new THREE.MeshStandardMaterial({
    color: 0xf1c27d,
    roughness: 0.72,
    metalness: 0.03,
  });
  const bottomPav = new THREE.Mesh(bottomPavGeo, pavMat);
  bottomPav.rotation.x = Math.PI / 2;
  bottomPav.position.y = -0.12;
  vadaGroup.add(bottomPav);
  disposables.push(bottomPavGeo, pavMat);

  // Dry crimson garlic chutney layer
  const chutneyGeo = new THREE.CylinderGeometry(0.28, 0.29, 0.04, 24);
  const chutneyMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.85,
  });
  const chutneyMesh = new THREE.Mesh(chutneyGeo, chutneyMat);
  chutneyMesh.position.y = -0.02;
  vadaGroup.add(chutneyMesh);
  disposables.push(chutneyGeo, chutneyMat);

  // Spiced golden-crispy Batata Vada patty
  const vadaGeo = new THREE.SphereGeometry(0.25, 24, 18);
  vadaGeo.scale(1.12, 0.54, 1.08);
  const vadaMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.68,
    metalness: 0.05,
  });
  const vadaMesh = new THREE.Mesh(vadaGeo, vadaMat);
  vadaMesh.position.y = 0.06;
  vadaGroup.add(vadaMesh);
  disposables.push(vadaGeo, vadaMat);

  // Top golden-brown toasted Pav crown
  const topPavGeo = new THREE.ExtrudeGeometry(pavShape, {
    depth: 0.15,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.035,
    bevelSegments: 4,
  });
  topPavGeo.center();
  const topPavMat = new THREE.MeshStandardMaterial({
    color: 0xd99038,
    roughness: 0.56,
    metalness: 0.04,
  });
  const topPav = new THREE.Mesh(topPavGeo, topPavMat);
  topPav.rotation.set(Math.PI / 2 - 0.12, 0, 0.08);
  topPav.position.y = 0.21;
  vadaGroup.add(topPav);
  disposables.push(topPavGeo, topPavMat);

  // Crisp green fried mirchi accent
  const chiliCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.22, -0.05, 0.22),
    new THREE.Vector3(0.32, 0.02, 0.28),
    new THREE.Vector3(0.41, 0.09, 0.24),
  ]);
  const chiliGeo = new THREE.TubeGeometry(chiliCurve, 12, 0.036, 10, false);
  const chiliMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.4,
    metalness: 0.05,
  });
  const chiliMesh = new THREE.Mesh(chiliGeo, chiliMat);
  vadaGroup.add(chiliMesh);
  disposables.push(chiliGeo, chiliMat);

  const vadaProxy = new THREE.Mesh(proxyGeo, proxyMat);
  vadaProxy.userData.dishId = 'vada-pav' satisfies HeroDishId;
  vadaGroup.add(vadaProxy);
  raycastTargets.push(vadaProxy);
  orbitGroup.add(vadaGroup);

  // ==================================================================
  // 3C. ARTIFACT 3: Crisp Masala Dosa Roll
  // ==================================================================
  const dosaGroup = new THREE.Group();

  // Metallic serving rim plate
  const plateGeo = new THREE.CylinderGeometry(0.54, 0.49, 0.04, 40);
  const plateMesh = new THREE.Mesh(plateGeo, goldMat);
  plateMesh.position.y = -0.22;
  dosaGroup.add(plateMesh);
  disposables.push(plateGeo);

  // Tapered crisp golden-amber Masala Dosa cylinder roll
  const dosaTex = createDosaCrispTexture(maxAnisotropy);
  const dosaGeo = new THREE.CylinderGeometry(0.14, 0.22, 0.92, 32, 1, false);
  const dosaMat = new THREE.MeshStandardMaterial({
    map: dosaTex,
    roughness: 0.48,
    metalness: 0.08,
  });
  const dosaMesh = new THREE.Mesh(dosaGeo, dosaMat);
  dosaMesh.rotation.set(0.18, 0.2, Math.PI / 2 - 0.24);
  dosaMesh.position.set(0, -0.02, 0);
  dosaGroup.add(dosaMesh);
  disposables.push(dosaTex, dosaGeo, dosaMat);

  // Turmeric potato masala filling peeking at wide end
  const masalaGeo = new THREE.SphereGeometry(0.175, 18, 14);
  const masalaMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.78,
  });
  const masalaMesh = new THREE.Mesh(masalaGeo, masalaMat);
  masalaMesh.position.set(-0.37, -0.09, 0.04);
  dosaGroup.add(masalaMesh);
  disposables.push(masalaGeo, masalaMat);

  // Coconut & Sambar chutney katoris on plate
  const katoriGeo = new THREE.CylinderGeometry(0.12, 0.09, 0.08, 24);
  const whiteChutneyMat = new THREE.MeshStandardMaterial({
    color: 0xfaf9f4,
    roughness: 0.45,
  });
  const sambarMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    roughness: 0.32,
  });
  const katori1 = new THREE.Mesh(katoriGeo, whiteChutneyMat);
  katori1.position.set(0.24, -0.15, 0.22);
  const katori2 = new THREE.Mesh(katoriGeo, sambarMat);
  katori2.position.set(-0.18, -0.15, 0.26);
  dosaGroup.add(katori1, katori2);
  disposables.push(katoriGeo, whiteChutneyMat, sambarMat);

  const dosaProxy = new THREE.Mesh(proxyGeo, proxyMat);
  dosaProxy.userData.dishId = 'dosa' satisfies HeroDishId;
  dosaGroup.add(dosaProxy);
  raycastTargets.push(dosaProxy);
  orbitGroup.add(dosaGroup);

  const artifacts: Record<HeroDishId, OrbitArtifactEntry> = {
    chai: {
      id: 'chai',
      group: chaiGroup,
      proxyMesh: chaiProxy,
      baseAngle: Math.PI * 0.78,
      currentScale: 1,
    },
    'vada-pav': {
      id: 'vada-pav',
      group: vadaGroup,
      proxyMesh: vadaProxy,
      baseAngle: Math.PI * 1.45,
      currentScale: 1,
    },
    dosa: {
      id: 'dosa',
      group: dosaGroup,
      proxyMesh: dosaProxy,
      baseAngle: Math.PI * 0.12,
      currentScale: 1,
    },
  };

  const updateSteam = (elapsedSec: number) => {
    for (let i = 0; i < steamCount; i++) {
      const life = (steamSeeds[i] + elapsedSec * 0.26) % 1;
      const angle = elapsedSec * 1.4 + i * 1.8;
      const drift = 0.035 + life * 0.13;
      steamPositions[i * 3] = Math.cos(angle) * drift;
      steamPositions[i * 3 + 1] = 0.36 + life * 0.95;
      steamPositions[i * 3 + 2] = Math.sin(angle) * drift;
    }
    steamPosAttr.needsUpdate = true;
  };

  const updatePassTexture = (dishId: HeroDishId, readyPingBoost = false) => {
    drawTokenPassOled(oledCtx, HERO_DISHES[dishId], readyPingBoost);
    oledTex.needsUpdate = true;
  };

  return {
    envTexture,
    rootGroup,
    tokenGroup,
    orbitGroup,
    artifacts,
    raycastTargets,
    ring1,
    ring2,
    pingRing,
    pingMaterial,
    sheenMesh,
    sheenMaterial,
    updateSteam,
    updatePassTexture,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
