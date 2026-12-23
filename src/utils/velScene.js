import * as THREE from "three";
import gsap from "gsap";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";

function createEngravedGoldMaps() {
  const size = 256;
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const ctx = bumpCanvas.getContext("2d");

  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, size, size);

  for (let x = 0; x < size; x += 2) {
    const shade = 122 + ((x * 17) % 16);
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    ctx.fillRect(x, 0, 1, size);
  }

  ctx.strokeStyle = "#c4c4c4";
  ctx.lineWidth = 2;
  for (let y = 24; y < size; y += 48) {
    ctx.beginPath();
    for (let x = 0; x <= size; x += 16) {
      const yOff = (x / 16) % 2 === 0 ? -7 : 7;
      if (x === 0) ctx.moveTo(x, y + yOff);
      else ctx.lineTo(x, y + yOff);
    }
    ctx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 3);

  return { bumpMap };
}

function createOmMedallionTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#6e4e10";
  ctx.fillRect(0, 0, size, size);

  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
  grad.addColorStop(0, "#f5d77f");
  grad.addColorStop(0.7, "#b88920");
  grad.addColorStop(1, "#5c3f09");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 118, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#fff1b8";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#fff4c7";
  ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
  ctx.shadowBlur = 8;
  ctx.font = "bold 148px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("ॐ", 128, 136);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates high-detail procedural peacock feather (Mayil Iragu) color + alpha
 * textures with individual barbule strands and iridescent blue/teal/green/gold eye.
 */
function createPeacockFeatherTextures() {
  const w = 512;
  const h = 1024;

  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext("2d");

  const alphaCanvas = document.createElement("canvas");
  alphaCanvas.width = w;
  alphaCanvas.height = h;
  const aCtx = alphaCanvas.getContext("2d");

  aCtx.fillStyle = "#000000";
  aCtx.fillRect(0, 0, w, h);

  // Fine radiating barbule strands with natural turquoise, emerald, sapphire & gold iridescence
  const totalStrands = 260;
  for (let i = 0; i < totalStrands; i++) {
    const t = i / totalStrands;
    const yStart = h * 0.95 - t * (h * 0.85);
    const spread = Math.sin(Math.pow(t, 0.7) * Math.PI) * (w * 0.45) + 18;
    const rise = 48 + t * 96;

    [-1, 1].forEach((dir) => {
      const x0 = w * 0.5;
      const x1 = w * 0.5 + dir * spread;
      const y1 = yStart - rise;

      const strandGrad = cCtx.createLinearGradient(x0, yStart, x1, y1);
      if (t > 0.62) {
        strandGrad.addColorStop(0, "#10b981");
        strandGrad.addColorStop(0.38, "#06b6d4");
        strandGrad.addColorStop(0.76, "#1d4ed8");
        strandGrad.addColorStop(1, "#f59e0b");
      } else {
        strandGrad.addColorStop(0, "#047857");
        strandGrad.addColorStop(0.5, "#0284c7");
        strandGrad.addColorStop(0.86, "#0ea5e9");
        strandGrad.addColorStop(1, "#d97706");
      }

      cCtx.strokeStyle = strandGrad;
      cCtx.lineWidth = i % 3 === 0 ? 2.4 : 1.7;
      cCtx.beginPath();
      cCtx.moveTo(x0, yStart);
      cCtx.quadraticCurveTo(x0 + dir * spread * 0.56, yStart - rise * 0.42, x1, y1);
      cCtx.stroke();

      // Natural feathered spacing in alpha mask
      aCtx.strokeStyle = i % 9 === 0 ? "#8a8a8a" : i % 5 === 0 ? "#d0d0d0" : "#ffffff";
      aCtx.lineWidth = 2.0;
      aCtx.beginPath();
      aCtx.moveTo(x0, yStart);
      aCtx.quadraticCurveTo(x0 + dir * spread * 0.56, yStart - rise * 0.42, x1, y1);
      aCtx.stroke();
    });
  }

  // Detailed Peacock Eye (Ocellus)
  const eyeX = w * 0.5;
  const eyeY = h * 0.25;

  aCtx.fillStyle = "#ffffff";
  aCtx.beginPath();
  aCtx.ellipse(eyeX, eyeY, 114, 152, 0, 0, Math.PI * 2);
  aCtx.fill();

  // Outer bronze-gold & emerald halo
  const haloGrad = cCtx.createRadialGradient(eyeX, eyeY, 36, eyeX, eyeY, 124);
  haloGrad.addColorStop(0, "#fde68a");
  haloGrad.addColorStop(0.52, "#d97706");
  haloGrad.addColorStop(0.76, "#10b981");
  haloGrad.addColorStop(0.92, "#0284c7");
  haloGrad.addColorStop(1, "rgba(14, 165, 233, 0)");
  cCtx.fillStyle = haloGrad;
  cCtx.beginPath();
  cCtx.ellipse(eyeX, eyeY, 120, 156, 0, 0, Math.PI * 2);
  cCtx.fill();

  // Turquoise-teal iridescent ring
  const tealGrad = cCtx.createRadialGradient(eyeX, eyeY - 10, 18, eyeX, eyeY, 84);
  tealGrad.addColorStop(0, "#22d3ee");
  tealGrad.addColorStop(0.7, "#06b6d4");
  tealGrad.addColorStop(1, "#0d9488");
  cCtx.fillStyle = tealGrad;
  cCtx.beginPath();
  cCtx.ellipse(eyeX, eyeY, 76, 102, 0, 0, Math.PI * 2);
  cCtx.fill();

  // Deep royal-blue / sapphire heart pupil
  const pupilGrad = cCtx.createRadialGradient(eyeX, eyeY + 8, 8, eyeX, eyeY + 6, 56);
  pupilGrad.addColorStop(0, "#030712");
  pupilGrad.addColorStop(0.58, "#1e3a8a");
  pupilGrad.addColorStop(1, "#2563eb");
  cCtx.fillStyle = pupilGrad;
  cCtx.beginPath();
  cCtx.ellipse(eyeX, eyeY + 6, 44, 62, 0, 0, Math.PI * 2);
  cCtx.fill();

  // Soft specular highlight on the eye
  cCtx.fillStyle = "rgba(255, 250, 230, 0.78)";
  cCtx.beginPath();
  cCtx.ellipse(eyeX - 14, eyeY - 20, 9, 14, -0.25, 0, Math.PI * 2);
  cCtx.fill();

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const alphaMap = new THREE.CanvasTexture(alphaCanvas);

  return { map, alphaMap };
}

/**
 * Builds a curved 3D Peacock Feather (Mayil Iragu) attached to the upper-right
 * collar of the Vel so it rotates and moves as one unified 3D brand symbol.
 */
function buildPeacockFeather(polishedGoldMaterial) {
  const featherGroup = new THREE.Group();
  const geometries = [];
  const materials = [];

  const { map, alphaMap } = createPeacockFeatherTextures();

  // 1. Curved 3D Rachis (golden-emerald quill stem)
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.22, 0.42, -0.02),
    new THREE.Vector3(0.46, 0.92, -0.05),
    new THREE.Vector3(0.66, 1.38, -0.02)
  ]);
  const stemGeo = new THREE.TubeGeometry(stemCurve, 20, 0.014, 6, false);
  geometries.push(stemGeo);
  const stemMesh = new THREE.Mesh(stemGeo, polishedGoldMaterial);
  featherGroup.add(stemMesh);

  // 2. Curved 3D Feather Vane Mesh (deformed along a graceful arc for true 3D depth)
  const vaneGeo = new THREE.PlaneGeometry(0.68, 1.32, 10, 18);
  const pos = vaneGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Curve the feather vane naturally in Z and arch slightly outward
    const normY = (y + 0.66) / 1.32;
    const archZ = -Math.sin(normY * Math.PI) * 0.11 + Math.abs(x) * 0.18;
    const bendX = Math.pow(normY, 1.4) * 0.16;
    pos.setX(i, x + bendX);
    pos.setZ(i, archZ);
  }
  vaneGeo.computeVertexNormals();
  geometries.push(vaneGeo);

  const vaneMat = new THREE.MeshPhysicalMaterial({
    map,
    alphaMap,
    alphaTest: 0.18,
    side: THREE.DoubleSide,
    roughness: 0.26,
    metalness: 0.42,
    clearcoat: 0.28,
    clearcoatRoughness: 0.18,
    iridescence: 0.55,
    iridescenceIOR: 1.35,
    envMapIntensity: 1.75
  });
  materials.push(vaneMat);

  const vaneMesh = new THREE.Mesh(vaneGeo, vaneMat);
  vaneMesh.position.set(0.38, 0.86, -0.03);
  vaneMesh.rotation.z = -0.44;
  featherGroup.add(vaneMesh);

  // 3. Delicate 3D Side Strands (lower/mid barbules for 3D silhouette from side angles)
  const strandMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x064e3b,
    emissiveIntensity: 0.35,
    metalness: 0.65,
    roughness: 0.28
  });
  materials.push(strandMat);

  const strandConfigs = [
    { start: [0.16, 0.32, -0.01], mid: [0.36, 0.46, 0.05], end: [0.54, 0.56, 0.02] },
    { start: [0.24, 0.48, -0.02], mid: [0.46, 0.64, -0.07], end: [0.64, 0.78, -0.03] },
    { start: [0.12, 0.25, -0.01], mid: [0.04, 0.48, 0.05], end: [0.08, 0.72, 0.02] }
  ];

  strandConfigs.forEach(({ start, mid, end }) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(...start),
      new THREE.Vector3(...mid),
      new THREE.Vector3(...end)
    ]);
    const sGeo = new THREE.TubeGeometry(curve, 10, 0.0055, 4, false);
    geometries.push(sGeo);
    featherGroup.add(new THREE.Mesh(sGeo, strandMat));
  });

  // Anchor at the upper-right collar of the upright Vel
  featherGroup.position.set(0.08, 0.04, -0.02);

  return { featherGroup, geometries, materials, textures: [map, alphaMap] };
}

function createStudioEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x040812);

  const topGeo = new THREE.PlaneGeometry(10, 10);
  const topMat = new THREE.MeshBasicMaterial({ color: 0xffe6a3, side: THREE.DoubleSide });
  const topLight = new THREE.Mesh(topGeo, topMat);
  topLight.position.set(0, 6, 0);
  topLight.rotation.x = Math.PI / 2;
  envScene.add(topLight);

  const keyGeo = new THREE.PlaneGeometry(4, 12);
  const keyMat = new THREE.MeshBasicMaterial({ color: 0xfff1c9, side: THREE.DoubleSide });
  const keyPanel = new THREE.Mesh(keyGeo, keyMat);
  keyPanel.position.set(6, 1, 4);
  keyPanel.lookAt(0, 0, 0);
  envScene.add(keyPanel);

  const rimGeo = new THREE.PlaneGeometry(4, 12);
  const rimMat = new THREE.MeshBasicMaterial({ color: 0x4f86f7, side: THREE.DoubleSide });
  const rimPanel = new THREE.Mesh(rimGeo, rimMat);
  rimPanel.position.set(-6, 0.5, -3);
  rimPanel.lookAt(0, 0, 0);
  envScene.add(rimPanel);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  topGeo.dispose();
  topMat.dispose();
  keyGeo.dispose();
  keyMat.dispose();
  rimGeo.dispose();
  rimMat.dispose();

  return envRT;
}

/**
 * Builds the detailed 3D Golden Vel with:
 * - Spearhead facing UP (+Y)
 * - Long burnished handle & finial extending DOWN (-Y) to pierce the ground
 * - Integrated 3D Peacock Feather (Mayil Iragu) extending from the upper-right collar
 */
function buildReferenceVelWithFeather(materials) {
  const { goldMaterial, polishedGoldMaterial, darkShaftMaterial, rubyMaterial, omMaterial } =
    materials;
  const velGroup = new THREE.Group();
  const velBodyGroup = new THREE.Group();
  const geometries = [];
  const extraMaterials = [];
  const extraTextures = [];

  // 1. Leaf-shaped Spearhead (native -Y, flipped to +Y via velBodyGroup.rotation.z = Math.PI)
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, -1.62);
  bladeShape.bezierCurveTo(0.16, -1.2, 0.48, -0.74, 0.42, -0.32);
  bladeShape.bezierCurveTo(0.37, -0.09, 0.16, -0.01, 0.11, 0.07);
  bladeShape.lineTo(-0.11, 0.07);
  bladeShape.bezierCurveTo(-0.16, -0.01, -0.37, -0.09, -0.42, -0.32);
  bladeShape.bezierCurveTo(-0.48, -0.74, -0.16, -1.2, 0, -1.62);

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.032,
    bevelThickness: 0.034,
    curveSegments: 24
  });
  bladeGeo.center();
  geometries.push(bladeGeo);

  const bladeMesh = new THREE.Mesh(bladeGeo, goldMaterial);
  bladeMesh.position.y = -0.8;
  velBodyGroup.add(bladeMesh);

  // Sharp central midrib ridge
  const spineGeo = new THREE.ConeGeometry(0.056, 1.48, 4);
  spineGeo.rotateX(Math.PI);
  spineGeo.scale(0.68, 1, 0.92);
  geometries.push(spineGeo);
  const spineMesh = new THREE.Mesh(spineGeo, polishedGoldMaterial);
  spineMesh.position.y = -0.84;
  velBodyGroup.add(spineMesh);

  // 2. Central Ruby Gemstone + Gold Bezel + Filigree Scrollwork (Front & Back)
  const gemGeo = new THREE.OctahedronGeometry(0.115, 1);
  gemGeo.scale(0.72, 1.32, 0.46);
  geometries.push(gemGeo);

  const bezelGeo = new THREE.TorusGeometry(0.112, 0.022, 10, 24);
  bezelGeo.scale(0.78, 1.28, 0.85);
  geometries.push(bezelGeo);

  const scrollCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.11, -0.44, 0),
    new THREE.Vector3(-0.24, -0.54, 0.01),
    new THREE.Vector3(-0.31, -0.7, 0),
    new THREE.Vector3(-0.22, -0.8, -0.01)
  ]);
  const scrollCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.11, -0.44, 0),
    new THREE.Vector3(0.24, -0.54, 0.01),
    new THREE.Vector3(0.31, -0.7, 0),
    new THREE.Vector3(0.22, -0.8, -0.01)
  ]);
  const scrollGeoL = new THREE.TubeGeometry(scrollCurveL, 16, 0.016, 8, false);
  const scrollGeoR = new THREE.TubeGeometry(scrollCurveR, 16, 0.016, 8, false);
  geometries.push(scrollGeoL, scrollGeoR);

  [1, -1].forEach((side) => {
    const gem = new THREE.Mesh(gemGeo, rubyMaterial);
    gem.position.set(0, -0.64, side * 0.056);
    velBodyGroup.add(gem);

    const bezel = new THREE.Mesh(bezelGeo, polishedGoldMaterial);
    bezel.position.set(0, -0.64, side * 0.052);
    velBodyGroup.add(bezel);

    const scrollL = new THREE.Mesh(scrollGeoL, polishedGoldMaterial);
    scrollL.position.z = side * 0.048;
    velBodyGroup.add(scrollL);

    const scrollR = new THREE.Mesh(scrollGeoR, polishedGoldMaterial);
    scrollR.position.z = side * 0.048;
    velBodyGroup.add(scrollR);
  });

  // 3. Flared Lotus Guard & Ornate Upper Collar
  const neckPoints = [
    new THREE.Vector2(0.105, -0.12),
    new THREE.Vector2(0.13, -0.08),
    new THREE.Vector2(0.21, -0.01),
    new THREE.Vector2(0.175, 0.06),
    new THREE.Vector2(0.072, 0.16),
    new THREE.Vector2(0.105, 0.24),
    new THREE.Vector2(0.075, 0.34),
    new THREE.Vector2(0.115, 0.44),
    new THREE.Vector2(0.08, 0.52),
    new THREE.Vector2(0.0, 0.56)
  ];
  const neckGeo = new THREE.LatheGeometry(neckPoints, 28);
  geometries.push(neckGeo);
  const neckMesh = new THREE.Mesh(neckGeo, polishedGoldMaterial);
  neckMesh.position.y = 0.02;
  velBodyGroup.add(neckMesh);

  const ringData = [
    { r: 0.135, tube: 0.018, y: 0.02 },
    { r: 0.112, tube: 0.015, y: 0.24 },
    { r: 0.105, tube: 0.015, y: 0.48 },
    { r: 0.088, tube: 0.014, y: 0.62 }
  ];
  ringData.forEach(({ r, tube, y }) => {
    const ringGeo = new THREE.TorusGeometry(r, tube, 10, 28);
    geometries.push(ringGeo);
    const ring = new THREE.Mesh(ringGeo, polishedGoldMaterial);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = y;
    velBodyGroup.add(ring);
  });

  // 4. Upright Sacred Om (ॐ) Medallions & Collar Ruby Gem (Front & Back)
  const omMedallionGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.032, 24);
  omMedallionGeo.rotateX(Math.PI / 2);
  geometries.push(omMedallionGeo);

  const smallGemGeo = new THREE.OctahedronGeometry(0.056, 1);
  smallGemGeo.scale(0.8, 1.15, 0.55);
  geometries.push(smallGemGeo);

  [1, -1].forEach((side) => {
    const omMedallion = new THREE.Mesh(omMedallionGeo, omMaterial);
    omMedallion.position.set(0, 0.35, side * 0.082);
    omMedallion.rotation.z = Math.PI;
    if (side === -1) omMedallion.rotation.y = Math.PI;
    velBodyGroup.add(omMedallion);

    const collarGem = new THREE.Mesh(smallGemGeo, rubyMaterial);
    collarGem.position.set(0, 0.55, side * 0.082);
    velBodyGroup.add(collarGem);
  });

  // 5. Burnished Dark-Bronze Central Handle Shaft
  const shaftGeo = new THREE.CylinderGeometry(0.048, 0.052, 0.72, 20);
  geometries.push(shaftGeo);
  const shaftMesh = new THREE.Mesh(shaftGeo, darkShaftMaterial);
  shaftMesh.position.y = 0.98;
  velBodyGroup.add(shaftMesh);

  // 6. Ornate Handle Finial
  const finialPoints = [
    new THREE.Vector2(0.05, 1.32),
    new THREE.Vector2(0.082, 1.38),
    new THREE.Vector2(0.062, 1.44),
    new THREE.Vector2(0.11, 1.51),
    new THREE.Vector2(0.085, 1.58),
    new THREE.Vector2(0.048, 1.7),
    new THREE.Vector2(0.0, 1.84)
  ];
  const finialGeo = new THREE.LatheGeometry(finialPoints, 24);
  geometries.push(finialGeo);
  const finialMesh = new THREE.Mesh(finialGeo, goldMaterial);
  velBodyGroup.add(finialMesh);

  const upperRingGeo = new THREE.TorusGeometry(0.072, 0.015, 10, 24);
  geometries.push(upperRingGeo);
  const upperRing = new THREE.Mesh(upperRingGeo, polishedGoldMaterial);
  upperRing.rotation.x = Math.PI / 2;
  upperRing.position.y = 1.34;
  velBodyGroup.add(upperRing);

  // Flip ONLY the 3D Vel body upside down (spearhead UP, handle DOWN)
  velBodyGroup.rotation.z = Math.PI;
  velGroup.add(velBodyGroup);

  // 7. Integrated 3D Peacock Feather (Mayil Iragu) retained in its upper-right orientation
  const feather = buildPeacockFeather(polishedGoldMaterial);
  velGroup.add(feather.featherGroup);
  geometries.push(...feather.geometries);
  extraMaterials.push(...feather.materials);
  extraTextures.push(...feather.textures);

  return {
    velGroup,
    featherGroup: feather.featherGroup,
    geometries,
    extraMaterials,
    extraTextures
  };
}

function createImpactParticles() {
  const count = 64;
  const positions = new Float32Array(count * 3);
  const velocities = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const radius = 0.06 + Math.random() * 0.24;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = -1.35 + Math.random() * 0.1;
    positions[i * 3 + 2] = Math.sin(angle) * radius;

    velocities[i * 3] = Math.cos(angle) * (0.55 + Math.random() * 1.25);
    velocities[i * 3 + 1] = 0.4 + Math.random() * 1.2;
    velocities[i * 3 + 2] = Math.sin(angle) * (0.55 + Math.random() * 1.25);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const mat = new THREE.PointsMaterial({
    color: 0xf7db78,
    size: 0.052,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });

  const points = new THREE.Points(geo, mat);
  return { points, geo, mat, velocities, count };
}

function loadCustomVelGLB(modelUrl) {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.7/");
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      modelUrl,
      (gltf) => {
        dracoLoader.dispose();
        resolve(gltf.scene);
      },
      undefined,
      (error) => {
        dracoLoader.dispose();
        reject(error);
      }
    );
  });
}

export async function mountFullScreenVelIntro({
  overlayEl,
  canvas,
  groundGlowEl,
  impactPulseEl,
  brandLeft,
  brandRight,
  trailLeft,
  trailRight,
  modelUrl = null,
  onComplete
}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance"
    });
  } catch (_err) {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
  camera.position.set(0, 0.15, 6.2);

  const envRT = createStudioEnvironment(renderer);
  scene.environment = envRT.texture;

  const ambientLight = new THREE.AmbientLight(0x182542, 0.8);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xfff2cc, 2.6);
  keyLight.position.set(3.5, 5.0, 4.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x3b82f6, 1.5);
  rimLight.position.set(-4.0, 2.5, -3.0);
  scene.add(rimLight);

  const groundFillLight = new THREE.PointLight(0xd4af37, 2.0, 10);
  groundFillLight.position.set(0, -1.35, 1.8);
  scene.add(groundFillLight);

  const { bumpMap } = createEngravedGoldMaps();
  const omTexture = createOmMedallionTexture();

  const goldMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xd9b23b,
    metalness: 0.96,
    roughness: 0.2,
    bumpMap,
    bumpScale: 0.016,
    clearcoat: 0.35,
    clearcoatRoughness: 0.15,
    envMapIntensity: 1.85
  });

  const polishedGoldMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf4d56e,
    metalness: 0.98,
    roughness: 0.1,
    clearcoat: 0.55,
    clearcoatRoughness: 0.08,
    envMapIntensity: 2.2
  });

  const darkShaftMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x3b2d18,
    metalness: 0.88,
    roughness: 0.28,
    clearcoat: 0.3,
    envMapIntensity: 1.5
  });

  const rubyMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x9b111e,
    emissive: 0x3d050a,
    emissiveIntensity: 0.5,
    metalness: 0.15,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.2
  });

  const omMaterial = new THREE.MeshPhysicalMaterial({
    map: omTexture,
    bumpMap: omTexture,
    bumpScale: 0.02,
    metalness: 0.92,
    roughness: 0.2,
    envMapIntensity: 1.9
  });

  let vel;
  let featherGroup = null;
  let geometries = [];
  let extraMaterials = [];
  let extraTextures = [];

  if (modelUrl) {
    try {
      vel = await loadCustomVelGLB(modelUrl);
    } catch (_err) {
      const built = buildReferenceVelWithFeather({
        goldMaterial,
        polishedGoldMaterial,
        darkShaftMaterial,
        rubyMaterial,
        omMaterial
      });
      vel = built.velGroup;
      featherGroup = built.featherGroup;
      geometries = built.geometries;
      extraMaterials = built.extraMaterials;
      extraTextures = built.extraTextures;
    }
  } else {
    const built = buildReferenceVelWithFeather({
      goldMaterial,
      polishedGoldMaterial,
      darkShaftMaterial,
      rubyMaterial,
      omMaterial
    });
    vel = built.velGroup;
    featherGroup = built.featherGroup;
    geometries = built.geometries;
    extraMaterials = built.extraMaterials;
    extraTextures = built.extraTextures;
  }

  scene.add(vel);

  const groundGeo = new THREE.CircleGeometry(3.2, 48);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x050914,
    metalness: 0.75,
    roughness: 0.35,
    transparent: true,
    opacity: 0.9
  });
  const groundPlane = new THREE.Mesh(groundGeo, groundMat);
  groundPlane.position.y = -1.35;
  scene.add(groundPlane);

  const particles = createImpactParticles();
  scene.add(particles.points);

  let particlesActive = false;
  let lastTime = performance.now();

  function resizeRenderer() {
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 720;
    const responsiveScale = width < 540 ? 0.78 : width < 900 ? 0.92 : 1.04;
    vel.scale.setScalar(responsiveScale);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  resizeRenderer();
  window.addEventListener("resize", resizeRenderer);

  let rafId = null;
  let isAnimating = false;

  function startRenderLoop() {
    if (isAnimating) return;
    isAnimating = true;
    lastTime = performance.now();
    function tick(now) {
      if (!isAnimating) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (particlesActive) {
        const posAttr = particles.geo.attributes.position;
        for (let i = 0; i < particles.count; i++) {
          posAttr.array[i * 3] += particles.velocities[i * 3] * dt;
          posAttr.array[i * 3 + 1] += particles.velocities[i * 3 + 1] * dt;
          posAttr.array[i * 3 + 2] += particles.velocities[i * 3 + 2] * dt;
          particles.velocities[i * 3] *= 0.96;
          particles.velocities[i * 3 + 1] -= 0.45 * dt;
          particles.velocities[i * 3 + 2] *= 0.96;
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
  }

  function stopRenderLoop() {
    isAnimating = false;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  gsap.set(brandLeft, { opacity: 0, x: 90, scale: 0.35 });
  gsap.set(brandRight, { opacity: 0, x: -90, scale: 0.35 });
  gsap.set(trailLeft, { opacity: 0, scaleX: 0.1, x: 60 });
  gsap.set(trailRight, { opacity: 0, scaleX: 0.1, x: -60 });
  gsap.set(groundGlowEl, { opacity: 0, scale: 0.4 });
  gsap.set(impactPulseEl, { opacity: 0, scale: 0.25 });

  const tl = gsap.timeline({
    defaults: { ease: "power3.out" },
    onStart: startRenderLoop,
    onComplete: () => {
      stopRenderLoop();
      onComplete?.();
    }
  });

  // SCENE 1: Full-Screen Dark Atmosphere (0.65s)
  tl.set(vel.position, { x: 0, y: 5.4, z: 0.3 })
    .set(vel.rotation, { x: 0.04, y: -0.35, z: 0 })
    .set(canvas, { opacity: 0 })
    .to(canvas, { opacity: 1, duration: 0.65, ease: "power2.out" })

    // SCENE 2: Upright Vel (spearhead UP) + Peacock Feather Descending From Above
    .to(
      vel.position,
      {
        y: 0.02,
        z: 0,
        duration: 1.75,
        ease: "power2.in"
      },
      "-=0.1"
    )
    .to(
      vel.rotation,
      {
        x: 0,
        y: 0.08,
        z: 0,
        duration: 1.75,
        ease: "power2.out"
      },
      "<"
    );

  if (featherGroup) {
    tl.fromTo(
      featherGroup.rotation,
      { z: 0.09 },
      { z: -0.04, duration: 1.65, ease: "power2.out" },
      "<"
    );
  }

  // SCENE 3: Piercing the Ground + Impact Pulse, Golden Particles & Feather Settle
  tl.to(vel.position, {
    y: -0.2,
    duration: 0.16,
    ease: "power4.in",
    onStart: () => {
      particlesActive = true;
    }
  }).to(vel.position, {
    y: -0.13,
    duration: 0.32,
    ease: "power2.out"
  });

  if (featherGroup) {
    tl.to(
      featherGroup.rotation,
      {
        z: 0.03,
        duration: 0.25,
        ease: "power2.out"
      },
      "<"
    ).to(featherGroup.rotation, {
      z: 0,
      duration: 0.65,
      ease: "elastic.out(1, 0.5)"
    });
  }

  tl.to(
    particles.mat,
    {
      opacity: 0.9,
      duration: 0.25,
      ease: "power2.out"
    },
    "-=0.7"
  )
    .to(
      impactPulseEl,
      {
        opacity: 0.95,
        scale: 2.3,
        duration: 0.95,
        ease: "power2.out",
        onComplete: () => gsap.set(impactPulseEl, { opacity: 0 })
      },
      "<"
    )
    .to(
      groundGlowEl,
      {
        opacity: 0.95,
        scale: 1,
        duration: 0.85,
        ease: "power2.out"
      },
      "<"
    )

    // Heroic Y-axis rotation while planted vertically in the ground
    .to(
      vel.rotation,
      {
        y: Math.PI * 2,
        duration: 2.6,
        ease: "power1.inOut"
      },
      "-=0.35"
    )

    // SCENE 4: Massive Full-Screen Brand Name Emerges from the Vel
    .to(
      brandLeft,
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 1.55,
        ease: "power3.out"
      },
      "-=2.1"
    )
    .to(
      brandRight,
      {
        opacity: 1,
        x: 0,
        scale: 1,
        duration: 1.55,
        ease: "power3.out"
      },
      "<"
    )
    .to(
      [trailLeft, trailRight],
      {
        opacity: 0.85,
        scaleX: 1,
        x: 0,
        duration: 0.6,
        ease: "power2.out"
      },
      "<"
    )
    .to([trailLeft, trailRight], { opacity: 0, duration: 0.7, ease: "power2.in" }, "-=0.8")
    .to(particles.mat, { opacity: 0.25, duration: 1.1, ease: "power1.out" }, "<")

    // Grand Brand Hold
    .to({}, { duration: 1.15 })

    // SCENE 5: Complete Cinematic Dissolve
    .to([brandLeft, brandRight], {
      opacity: 0,
      scale: 1.04,
      duration: 0.85,
      ease: "power2.inOut"
    })
    .to(
      [canvas, groundGlowEl],
      {
        opacity: 0,
        duration: 0.85,
        ease: "power2.inOut"
      },
      "<"
    )
    .to(particles.mat, { opacity: 0, duration: 0.7, ease: "power2.in" }, "<")
    .to(overlayEl, {
      opacity: 0,
      duration: 0.75,
      ease: "power2.inOut"
    });

  function cleanup() {
    stopRenderLoop();
    tl.kill();
    window.removeEventListener("resize", resizeRenderer);
    geometries.forEach((geo) => geo.dispose());
    extraMaterials.forEach((mat) => mat.dispose());
    extraTextures.forEach((tex) => tex.dispose());
    groundGeo.dispose();
    groundMat.dispose();
    particles.geo.dispose();
    particles.mat.dispose();
    goldMaterial.dispose();
    polishedGoldMaterial.dispose();
    darkShaftMaterial.dispose();
    rubyMaterial.dispose();
    omMaterial.dispose();
    bumpMap.dispose();
    omTexture.dispose();
    envRT.dispose();
    renderer.dispose();
  }

  return { cleanup };
}
