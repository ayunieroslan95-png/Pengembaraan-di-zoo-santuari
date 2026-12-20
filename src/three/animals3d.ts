import * as THREE from 'three';
import { ZooTexturePack } from './textures';

export interface AnimatedEntity {
  group: THREE.Group;
  update: (time: number, dt: number) => void;
  triggerReact?: () => void;
}

function addShadowDisc(parent: THREE.Group, tex: THREE.CanvasTexture, rx: number, rz: number) {
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    opacity: 0.78,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rx, rz), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.025;
  parent.add(mesh);
}

// Naturalistic glossy animal eye (no oversized cartoon sclera/glint)
function createNaturalEye(radius = 0.055, irisColor = 0x1a130e) {
  const mat = new THREE.MeshPhysicalMaterial({
    color: irisColor,
    roughness: 0.06,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 10), mat);
}

function markClickable(group: THREE.Group, id: string, label: string) {
  group.userData.clickableId = id;
  group.userData.clickableLabel = label;
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.clickableId = id;
      child.userData.clickableLabel = label;
    }
  });
}

// =========================================================================
// 1. REALISTIC ASIAN/AFRICAN ELEPHANT
// =========================================================================
export function createElephant(textures: ZooTexturePack): AnimatedEntity {
  const group = new THREE.Group();
  addShadowDisc(group, textures.contactShadow, 4.4, 3.2);

  const skinMat = new THREE.MeshStandardMaterial({
    map: textures.elephantSkin,
    bumpMap: textures.elephantBump,
    bumpScale: 0.06,
    roughness: 0.88,
  });
  const darkSkinMat = new THREE.MeshStandardMaterial({
    color: 0x4f4c48,
    bumpMap: textures.elephantBump,
    bumpScale: 0.05,
    roughness: 0.92,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xe6dbc0,
    roughness: 0.34,
    metalness: 0.03,
  });

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 1.92;
  group.add(bodyPivot);

  // Barrel torso with natural sloped shoulders & hindquarters
  const ribcage = new THREE.Mesh(new THREE.SphereGeometry(1.18, 22, 18), skinMat);
  ribcage.scale.set(0.92, 0.98, 1.48);
  bodyPivot.add(ribcage);

  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(1.02, 18, 14), skinMat);
  shoulders.scale.set(0.88, 1.02, 0.9);
  shoulders.position.set(0, 0.28, 0.82);
  bodyPivot.add(shoulders);

  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.98, 18, 14), skinMat);
  rump.scale.set(0.88, 0.92, 0.95);
  rump.position.set(0, -0.05, -0.88);
  bodyPivot.add(rump);

  // 4 anatomical muscular column legs
  const legSpecs: [number, number][] = [
    [-0.58, 0.92],
    [0.58, 0.92],
    [-0.56, -0.92],
    [0.56, -0.92],
  ];
  legSpecs.forEach(([lx, lz]) => {
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.27, 1.15, 14), skinMat);
    upper.position.set(lx, 1.38, lz);
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.92, 14), skinMat);
    lower.position.set(lx, 0.48, lz);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.34, 0.16, 14), darkSkinMat);
    foot.position.set(lx, 0.08, lz);
    group.add(upper, lower, foot);
    for (let t = -1; t <= 1; t++) {
      const nail = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), ivoryMat);
      nail.scale.set(0.85, 0.75, 0.6);
      nail.position.set(lx + t * 0.14, 0.09, lz + 0.3);
      group.add(nail);
    }
  });

  // Domed realistic head & brow ridges
  const head = new THREE.Group();
  head.position.set(0, 0.56, 1.62);
  bodyPivot.add(head);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.76, 20, 16), skinMat);
  cranium.scale.set(0.95, 1.12, 0.94);
  head.add(cranium);

  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.2, 0.38), skinMat);
  browRidge.position.set(0, 0.26, 0.56);
  head.add(browRidge);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), darkSkinMat);
  jaw.scale.set(0.95, 0.55, 0.85);
  jaw.position.set(0, -0.58, 0.44);
  head.add(jaw);

  // Small natural deep-set eyes
  const leftEye = createNaturalEye(0.055, 0x1a140e);
  leftEye.position.set(-0.46, 0.12, 0.56);
  const rightEye = createNaturalEye(0.055, 0x1a140e);
  rightEye.position.set(0.46, 0.12, 0.56);
  head.add(leftEye, rightEye);

  // Broad thin realistic flapping ears
  const makeEar = (side: -1 | 1) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.68, 0.2, -0.08);
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.55);
    shape.bezierCurveTo(side * 0.72, 0.68, side * 1.18, 0.08, side * 0.95, -0.55);
    shape.bezierCurveTo(side * 0.72, -1.05, side * 0.12, -0.95, 0, -0.58);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 2 });
    const mesh = new THREE.Mesh(geo, skinMat);
    mesh.position.z = -0.035;
    pivot.add(mesh);
    return pivot;
  };
  const leftEarPivot = makeEar(-1);
  const rightEarPivot = makeEar(1);
  head.add(leftEarPivot, rightEarPivot);

  // Realistic curved ivory tusks
  [-0.32, 0.32].forEach((tx, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(tx, -0.32, 0.54),
      new THREE.Vector3(tx * 1.15, -0.56, 0.98),
      new THREE.Vector3(tx * 1.0, -0.45, 1.48),
      new THREE.Vector3(tx * 0.85, -0.18, 1.78),
    ]);
    const tusk = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 14, 0.075, 10, false),
      ivoryMat
    );
    tusk.rotation.z = idx === 0 ? 0.04 : -0.04;
    head.add(tusk);
  });

  // Tapered multi-segment wrinkled trunk
  const trunkBase = new THREE.Group();
  trunkBase.position.set(0, -0.18, 0.7);
  head.add(trunkBase);

  const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.72, 14), skinMat);
  s1.position.set(0, -0.35, 0.09);
  s1.rotation.x = 0.25;
  trunkBase.add(s1);

  const trunkMid = new THREE.Group();
  trunkMid.position.set(0, -0.66, 0.18);
  trunkBase.add(trunkMid);

  const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.74, 14), skinMat);
  s2.position.set(0, -0.36, 0.09);
  s2.rotation.x = 0.32;
  trunkMid.add(s2);

  const trunkTip = new THREE.Group();
  trunkTip.position.set(0, -0.68, 0.22);
  trunkMid.add(trunkTip);

  const s3 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.085, 0.56, 12), darkSkinMat);
  s3.position.set(0, -0.22, 0.12);
  s3.rotation.x = 0.55;
  trunkTip.add(s3);

  // Subtle realistic mist/water spray droplets
  const droplets: { mesh: THREE.Mesh; speed: number; spreadX: number }[] = [];
  const dropMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbe9f4,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
    clearcoat: 1.0,
  });
  const dropGeo = new THREE.SphereGeometry(0.055, 8, 6);
  for (let i = 0; i < 18; i++) {
    const d = new THREE.Mesh(dropGeo, dropMat);
    group.add(d);
    droplets.push({
      mesh: d,
      speed: 1.45 + (i % 4) * 0.22,
      spreadX: ((i % 7) - 3) * 0.1,
    });
  }

  // Slender tail with coarse dark hair tuft
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, -0.04, -1.78);
  const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.032, 0.92, 8), darkSkinMat);
  tStem.position.set(0, -0.46, -0.08);
  tStem.rotation.x = -0.18;
  const tTuft = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 8), new THREE.MeshStandardMaterial({ color: 0x262320, roughness: 0.95 }));
  tTuft.position.set(0, -0.94, -0.16);
  tailPivot.add(tStem, tTuft);
  bodyPivot.add(tailPivot);

  markClickable(group, 'gajah', 'Gajah');

  let reactTimer = 0;
  const _tipPos = new THREE.Vector3();

  return {
    group,
    triggerReact: () => {
      reactTimer = 1.5;
    },
    update: (time, dt) => {
      if (reactTimer > 0) reactTimer = Math.max(0, reactTimer - dt);
      bodyPivot.position.y = 1.92 + Math.sin(time * 1.5) * 0.035;
      head.rotation.y = Math.sin(time * 0.7) * 0.14;
      const flap = Math.sin(time * 2.2) * 0.28 + (reactTimer > 0 ? Math.sin(time * 6) * 0.16 : 0);
      leftEarPivot.rotation.y = 0.28 + flap;
      rightEarPivot.rotation.y = -0.28 - flap;
      trunkBase.rotation.x = -0.2 + Math.sin(time * 1.35) * 0.28 - (reactTimer > 0 ? 0.35 : 0);
      trunkMid.rotation.x = -0.3 + Math.sin(time * 1.75) * 0.28;
      trunkTip.rotation.x = -0.35 + Math.sin(time * 2.15) * 0.26;
      tailPivot.rotation.z = Math.sin(time * 2.4) * 0.18;

      trunkTip.getWorldPosition(_tipPos);
      group.worldToLocal(_tipPos);
      droplets.forEach((drop, i) => {
        const u = (time * drop.speed + i * 0.085) % 1.0;
        const y = _tipPos.y + Math.sin(u * Math.PI) * 1.05 - u * 1.25;
        drop.mesh.position.set(
          _tipPos.x + drop.spreadX * (0.5 + u * 2.2),
          Math.max(0.06, y),
          _tipPos.z + 0.38 + u * 2.5
        );
        drop.mesh.scale.setScalar(Math.max(0.01, Math.sin(u * Math.PI) * 0.95));
      });
    },
  };
}

// =========================================================================
// 2. REALISTIC RETICULATED GIRAFFE
// =========================================================================
export function createGiraffe(textures: ZooTexturePack): AnimatedEntity {
  const group = new THREE.Group();
  addShadowDisc(group, textures.contactShadow, 2.8, 2.3);

  const coatMat = new THREE.MeshStandardMaterial({
    map: textures.giraffe,
    bumpMap: textures.furBump,
    bumpScale: 0.018,
    roughness: 0.84,
  });
  const buffMat = new THREE.MeshStandardMaterial({ color: 0xc9ac7d, roughness: 0.86 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1d, roughness: 0.65 });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x4b2f18, roughness: 0.92 });

  const bodyPivot = new THREE.Group();
  bodyPivot.position.y = 2.38;
  group.add(bodyPivot);

  // Authentic sloped giraffe torso (higher withers in front, sloping toward rump)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.84, 18, 14), coatMat);
  torso.scale.set(0.76, 0.86, 1.48);
  torso.rotation.x = -0.22;
  bodyPivot.add(torso);

  // 4 slender jointed legs
  [
    [-0.34, 0.82, 2.45],
    [0.34, 0.82, 2.45],
    [-0.32, -0.78, 2.08],
    [0.32, -0.78, 2.08],
  ].forEach(([lx, lz, h]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, h, 10), buffMat);
    leg.position.set(lx, h / 2, lz);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.14, 10), hoofMat);
    hoof.position.set(lx, 0.07, lz);
    group.add(leg, hoof);
  });

  // Long muscular neck with short upright dorsal mane
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.45, 0.92);
  bodyPivot.add(neckPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.36, 3.25, 16), coatMat);
  neck.position.set(0, 1.54, 0.28);
  neck.rotation.x = 0.22;
  neckPivot.add(neck);

  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.07, 3.1, 0.16), maneMat);
  mane.position.set(0, 1.54, -0.02);
  mane.rotation.x = 0.22;
  neckPivot.add(mane);

  // Refined elongated angular giraffe head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 3.12, 0.62);
  neckPivot.add(headPivot);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), coatMat);
  skull.scale.set(0.84, 0.82, 1.32);
  headPivot.add(skull);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 0.56, 12), buffMat);
  muzzle.rotation.x = Math.PI / 2 + 0.18;
  muzzle.position.set(0, -0.08, 0.44);
  headPivot.add(muzzle);

  [-0.1, 0.1].forEach((hx) => {
    const ossicone = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.038, 0.32, 8), maneMat);
    ossicone.position.set(hx, 0.34, -0.02);
    headPivot.add(ossicone);
  });

  [-0.28, 0.28].forEach((ex, i) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 8), buffMat);
    ear.position.set(ex, 0.14, -0.08);
    ear.rotation.z = i === 0 ? 1.15 : -1.15;
    headPivot.add(ear);
  });

  const leftEye = createNaturalEye(0.048, 0x1a130e);
  leftEye.position.set(-0.2, 0.08, 0.2);
  const rightEye = createNaturalEye(0.048, 0x1a130e);
  rightEye.position.set(0.2, 0.08, 0.2);
  headPivot.add(leftEye, rightEye);

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 1.05, 8), buffMat);
  tail.position.set(0, -0.35, -1.25);
  tail.rotation.x = -0.15;
  bodyPivot.add(tail);

  markClickable(group, 'zirafah', 'Zirafah');

  let reactTimer = 0;

  return {
    group,
    triggerReact: () => {
      reactTimer = 1.4;
    },
    update: (time, dt) => {
      if (reactTimer > 0) reactTimer = Math.max(0, reactTimer - dt);
      bodyPivot.position.y = 2.38 + Math.sin(time * 1.1) * 0.025;
      neckPivot.rotation.x = 0.04 + Math.sin(time * 0.72) * 0.18 - (reactTimer > 0 ? 0.14 : 0);
      neckPivot.rotation.y = Math.sin(time * 0.45) * 0.12;
      headPivot.rotation.x = 0.12 + Math.sin(time * 3.1) * 0.06;
    },
  };
}

// =========================================================================
// 3. REALISTIC BENGAL/MALAYAN TIGER (Resting sphinx-like on rock)
// =========================================================================
export function createTiger(textures: ZooTexturePack): AnimatedEntity {
  const group = new THREE.Group();
  addShadowDisc(group, textures.contactShadow, 3.0, 2.0);

  const furMat = new THREE.MeshStandardMaterial({
    map: textures.tiger,
    bumpMap: textures.furBump,
    bumpScale: 0.028,
    roughness: 0.84,
  });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.88 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1d1510, roughness: 0.9 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x9b5a55, roughness: 0.45 });

  // Muscular resting body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 20, 16), furMat);
  torso.scale.set(0.84, 0.66, 1.56);
  torso.position.set(0, 0.46, 0);
  group.add(torso);

  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.56, 16, 14), furMat);
  shoulders.scale.set(0.95, 0.78, 0.92);
  shoulders.position.set(0, 0.56, 0.62);
  group.add(shoulders);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 12), creamMat);
  chest.position.set(0, 0.42, 0.92);
  group.add(chest);

  // Heavy muscular forelegs & resting paws
  [-0.36, 0.36].forEach((px) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.98, 12), furMat);
    leg.rotation.x = Math.PI / 2;
    leg.position.set(px, 0.16, 0.96);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), furMat);
    paw.scale.set(1.0, 0.58, 1.28);
    paw.position.set(px, 0.11, 1.46);
    group.add(leg, paw);
  });

  // Back folded haunches
  [-0.46, 0.46].forEach((px) => {
    const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), furMat);
    haunch.scale.set(0.82, 0.74, 1.42);
    haunch.position.set(px, 0.3, -0.68);
    group.add(haunch);
  });

  // Anatomically sculpted feline head
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.88, 1.08);
  group.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 16), furMat);
  head.scale.set(1.08, 0.88, 1.04);
  headPivot.add(head);

  const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), creamMat);
  ruff.scale.set(1.25, 0.52, 0.65);
  ruff.position.set(0, -0.14, 0.14);
  headPivot.add(ruff);

  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.18, 0.28), creamMat);
  muzzle.position.set(0, -0.1, 0.38);
  headPivot.add(muzzle);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.09, 6), noseMat);
  nose.rotation.x = Math.PI * 0.5;
  nose.position.set(0, -0.02, 0.53);
  headPivot.add(nose);

  [-0.3, 0.3].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.09, 10), darkMat);
    ear.rotation.x = Math.PI / 2;
    ear.position.set(ex, 0.34, 0.04);
    const whiteSpot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), creamMat);
    whiteSpot.position.set(ex, 0.34, -0.02);
    headPivot.add(ear, whiteSpot);
  });

  const leftEye = createNaturalEye(0.052, 0xb47b1e);
  leftEye.position.set(-0.18, 0.1, 0.35);
  const rightEye = createNaturalEye(0.052, 0xb47b1e);
  rightEye.position.set(0.18, 0.1, 0.35);
  headPivot.add(leftEye, rightEye);

  // Articulated swaying striped tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.28, -1.04);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.05, -0.04, -0.45),
    new THREE.Vector3(0.12, 0.06, -0.92),
    new THREE.Vector3(0.06, 0.24, -1.32),
  ]);
  const tailMesh = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.065, 8, false), furMat);
  tailPivot.add(tailMesh);
  group.add(tailPivot);

  markClickable(group, 'harimau', 'Harimau');

  let reactTimer = 0;

  return {
    group,
    triggerReact: () => {
      reactTimer = 1.4;
    },
    update: (time, dt) => {
      if (reactTimer > 0) reactTimer = Math.max(0, reactTimer - dt);
      torso.scale.y = 0.66 + Math.sin(time * 1.7) * 0.028;
      headPivot.rotation.y = Math.sin(time * 0.55) * 0.2;
      headPivot.rotation.x = reactTimer > 0 ? -0.14 : Math.sin(time * 0.9) * 0.04;
      tailPivot.rotation.y = Math.sin(time * 1.4) * 0.28;
      const blink = Math.sin(time * 1.05) > 0.965 ? 0.12 : 1;
      leftEye.scale.y = blink;
      rightEye.scale.y = blink;
    },
  };
}

// =========================================================================
// 4. REALISTIC SPOTTED DEER (Optional natural stag antlers)
// =========================================================================
export function createDeer(textures: ZooTexturePack, phaseOffset = 0, hasAntlers = false): AnimatedEntity {
  const group = new THREE.Group();
  addShadowDisc(group, textures.contactShadow, 1.9, 1.5);

  const coatMat = new THREE.MeshStandardMaterial({
    map: textures.deer,
    bumpMap: textures.furBump,
    bumpScale: 0.02,
    roughness: 0.85,
  });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.86 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2f2118, roughness: 0.6 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0xb8a388, roughness: 0.72 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 12), coatMat);
  body.scale.set(0.76, 0.78, 1.48);
  body.position.y = 1.06;
  group.add(body);

  [
    [-0.2, 0.48],
    [0.2, 0.48],
    [-0.2, -0.48],
    [0.2, -0.48],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 1.0, 8), coatMat);
    leg.position.set(lx, 0.5, lz);
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.08, 8), darkMat);
    hoof.position.set(lx, 0.04, lz);
    group.add(leg, hoof);
  });

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 1.18, 0.54);
  group.add(neckPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.78, 10), coatMat);
  neck.position.set(0, 0.34, 0.16);
  neck.rotation.x = 0.38;
  neckPivot.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 0.68, 0.3);
  neckPivot.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), coatMat);
  skull.scale.set(0.84, 0.85, 1.38);
  head.add(skull);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.1, 0.28, 10), coatMat);
  muzzle.rotation.x = Math.PI / 2 + 0.12;
  muzzle.position.set(0, -0.05, 0.26);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), darkMat);
  nose.position.set(0, -0.04, 0.4);
  head.add(nose);

  [-0.17, 0.17].forEach((ex, i) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 8), coatMat);
    ear.position.set(ex, 0.18, -0.04);
    ear.rotation.z = i === 0 ? 0.65 : -0.65;
    head.add(ear);
  });

  if (hasAntlers) {
    [-0.08, 0.08].forEach((ax, idx) => {
      const s = idx === 0 ? -1 : 1;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.024, 0.56, 6), antlerMat);
      beam.position.set(ax * 2.1, 0.34, -0.06);
      beam.rotation.z = -s * 0.42;
      const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.016, 0.24, 6), antlerMat);
      tine.position.set(ax * 2.6, 0.42, 0.06);
      tine.rotation.x = 0.6;
      head.add(beam, tine);
    });
  }

  const leftEye = createNaturalEye(0.036, 0x1a130e);
  leftEye.position.set(-0.13, 0.05, 0.14);
  const rightEye = createNaturalEye(0.036, 0x1a130e);
  rightEye.position.set(0.13, 0.05, 0.14);
  head.add(leftEye, rightEye);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), creamMat);
  tail.position.set(0, 1.12, -0.7);
  group.add(tail);

  markClickable(group, 'rusa', 'Rusa');

  let reactTimer = 0;

  return {
    group,
    triggerReact: () => {
      reactTimer = 1.4;
    },
    update: (time, dt) => {
      if (reactTimer > 0) reactTimer = Math.max(0, reactTimer - dt);
      const cycle = Math.sin(time * 0.65 + phaseOffset);
      const graze = reactTimer > 0 ? 0 : Math.max(0, cycle);
      neckPivot.rotation.x = graze * 1.12;
      head.rotation.y = graze < 0.2 ? Math.sin(time * 1.1 + phaseOffset) * 0.32 : 0;
    },
  };
}

// =========================================================================
// 5. REALISTIC BAY CHESTNUT HORSE (Walking loop around meadow)
// =========================================================================
export function createHorse(textures: ZooTexturePack, centerX: number, centerZ: number): AnimatedEntity {
  const group = new THREE.Group();
  addShadowDisc(group, textures.contactShadow, 2.7, 1.8);

  const coatMat = new THREE.MeshStandardMaterial({
    map: textures.horseCoat,
    bumpMap: textures.furBump,
    bumpScale: 0.015,
    roughness: 0.56,
  });
  const maneMat = new THREE.MeshStandardMaterial({ color: 0x1e1612, roughness: 0.88 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: 0x26201c, roughness: 0.42 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.58, 20, 16), coatMat);
  body.scale.set(0.76, 0.82, 1.56);
  body.position.y = 1.38;
  group.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), coatMat);
  chest.position.set(0, 1.42, 0.68);
  group.add(chest);

  const legPivots: THREE.Group[] = [];
  [
    [-0.24, 0.68],
    [0.24, 0.68],
    [-0.24, -0.68],
    [0.24, -0.68],
  ].forEach(([lx, lz]) => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 1.15, lz);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.58, 10), coatMat);
    upper.position.y = -0.29;
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.54, 10), maneMat);
    lower.position.y = -0.82;
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.12, 8), hoofMat);
    hoof.position.y = -1.1;
    pivot.add(upper, lower, hoof);
    group.add(pivot);
    legPivots.push(pivot);
  });

  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 1.52, 0.78);
  group.add(neckPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.04, 14), coatMat);
  neck.position.set(0, 0.45, 0.22);
  neck.rotation.x = 0.48;
  neckPivot.add(neck);

  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.96, 0.2), maneMat);
  mane.position.set(0, 0.5, 0.0);
  mane.rotation.x = 0.48;
  neckPivot.add(mane);

  const head = new THREE.Group();
  head.position.set(0, 0.92, 0.48);
  neckPivot.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), coatMat);
  skull.scale.set(0.84, 0.88, 1.38);
  head.add(skull);

  const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.46, 12), coatMat);
  muzzle.rotation.x = Math.PI / 2 + 0.28;
  muzzle.position.set(0, -0.1, 0.34);
  head.add(muzzle);

  [-0.12, 0.12].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 8), coatMat);
    ear.position.set(ex, 0.25, -0.05);
    head.add(ear);
  });

  const leftEye = createNaturalEye(0.042, 0x1a130e);
  leftEye.position.set(-0.17, 0.05, 0.14);
  const rightEye = createNaturalEye(0.042, 0x1a130e);
  rightEye.position.set(0.17, 0.05, 0.14);
  head.add(leftEye, rightEye);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.46, -0.92);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.02, 10), maneMat);
  tail.rotation.x = Math.PI + 0.22;
  tail.position.set(0, -0.48, -0.12);
  tailPivot.add(tail);
  group.add(tailPivot);

  markClickable(group, 'kuda', 'Kuda');

  let reactTimer = 0;

  return {
    group,
    triggerReact: () => {
      reactTimer = 1.4;
    },
    update: (time, dt) => {
      if (reactTimer > 0) reactTimer = Math.max(0, reactTimer - dt);
      const angle = time * 0.42;
      const rx = 2.6;
      const rz = 2.1;
      const nx = centerX + Math.cos(angle) * rx;
      const nz = centerZ + Math.sin(angle) * rz;
      const dx = -Math.sin(angle) * rx;
      const dz = Math.cos(angle) * rz;
      group.position.set(nx, 0, nz);
      group.rotation.y = Math.atan2(dx, dz);

      const stride = Math.sin(time * 3.8) * 0.3;
      legPivots[0].rotation.x = stride;
      legPivots[1].rotation.x = -stride;
      legPivots[2].rotation.x = -stride;
      legPivots[3].rotation.x = stride;

      body.position.y = 1.38 + Math.abs(Math.sin(time * 3.8)) * 0.035;
      neckPivot.rotation.x = Math.sin(time * 3.8) * 0.05 + (reactTimer > 0 ? -0.18 : 0);
      tailPivot.rotation.z = Math.sin(time * 2.5) * 0.16;
    },
  };
}

// =========================================================================
// 6. REALISTIC RABBIT (Muted natural agouti fur)
// =========================================================================
export function createRabbit(
  textures: ZooTexturePack,
  colorHex: number,
  homeX: number,
  homeZ: number,
  phase: number
): AnimatedEntity {
  const group = new THREE.Group();
  group.position.set(homeX, 0, homeZ);
  addShadowDisc(group, textures.contactShadow, 0.78, 0.65);

  const furMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    map: textures.rabbitFur,
    bumpMap: textures.furBump,
    bumpScale: 0.02,
    roughness: 0.9,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), furMat);
  body.scale.set(0.86, 0.82, 1.28);
  body.position.y = 0.2;
  group.add(body);

  const haunch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), furMat);
  haunch.position.set(0, 0.17, -0.14);
  group.add(haunch);

  const head = new THREE.Group();
  head.position.set(0, 0.34, 0.22);
  group.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), furMat);
  skull.scale.set(0.92, 0.88, 1.18);
  head.add(skull);

  [-0.06, 0.06].forEach((ex, i) => {
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.22, 6, 8), furMat);
    ear.position.set(ex, 0.22, -0.04);
    ear.rotation.z = i === 0 ? 0.12 : -0.12;
    ear.rotation.x = -0.18;
    head.add(ear);
  });

  const leftEye = createNaturalEye(0.024, 0x161210);
  leftEye.position.set(-0.08, 0.03, 0.09);
  const rightEye = createNaturalEye(0.024, 0x161210);
  rightEye.position.set(0.08, 0.03, 0.09);
  head.add(leftEye, rightEye);

  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshStandardMaterial({ color: 0xe6dfd3, roughness: 0.92 }));
  tail.position.set(0, 0.18, -0.28);
  group.add(tail);

  markClickable(group, 'arnab', 'Arnab');

  let reactTimer = 0;

  return {
    group,
    triggerReact: () => {
      reactTimer = 1.2;
    },
    update: (time, dt) => {
      if (reactTimer > 0) reactTimer = Math.max(0, reactTimer - dt);
      const t = time * 2.4 + phase;
      const hopHeight = Math.abs(Math.sin(t)) * (reactTimer > 0 ? 0.42 : 0.2);
      group.position.set(
        homeX + Math.sin(time * 0.65 + phase) * 0.72,
        hopHeight,
        homeZ + Math.cos(time * 0.8 + phase) * 0.52
      );
      group.rotation.y = Math.atan2(
        Math.cos(time * 0.65 + phase) * 0.72,
        -Math.sin(time * 0.8 + phase) * 0.52
      );
      head.rotation.x = Math.sin(t) < 0.2 ? 0.26 : -0.04;
    },
  };
}

// =========================================================================
// 7. REALISTIC HUMAN-PROPORTIONED ZOOKEEPER (1:7 anatomy, canvas safari gear)
// =========================================================================
export interface ZookeeperController extends AnimatedEntity {
  setDialogueStep: (step: number) => void;
}

export function createZookeeper(textures: ZooTexturePack): ZookeeperController {
  const group = new THREE.Group();
  addShadowDisc(group, textures.contactShadow, 1.3, 1.2);

  const shirtMat = new THREE.MeshStandardMaterial({ color: 0x2f5a3a, roughness: 0.88 });
  const vestMat = new THREE.MeshStandardMaterial({ color: 0xa68d65, roughness: 0.9 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x4b463d, roughness: 0.92 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x2d2016, roughness: 0.6 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc99672, roughness: 0.72 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1815, roughness: 0.85 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x8f7a58, roughness: 0.88 });
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4a644,
    metalness: 0.92,
    roughness: 0.2,
  });

  // Realistic slender adult legs & boots
  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.085, 0.96, 12), pantsMat);
    leg.position.set(lx, 0.56, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.29), bootMat);
    boot.position.set(lx, 0.08, 0.06);
    group.add(leg, boot);
  });

  // Torso pivot
  const torsoPivot = new THREE.Group();
  torsoPivot.position.y = 1.06;
  group.add(torsoPivot);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.25, 0.72, 14), shirtMat);
  torso.scale.set(1.08, 1, 0.76);
  torso.position.y = 0.36;
  torsoPivot.add(torso);

  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.295, 0.27, 0.64, 14), vestMat);
  vest.scale.set(1.1, 1, 0.8);
  vest.position.y = 0.34;
  torsoPivot.add(vest);

  // Leather belt & brass buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.07, 14), bootMat);
  belt.scale.set(1.08, 1, 0.8);
  belt.position.y = 0.02;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, 0.03), brassMat);
  buckle.position.set(0, 0.02, 0.22);
  torsoPivot.add(belt, buckle);

  // Vest pockets & subtle badge
  [-0.17, 0.17].forEach((px) => {
    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.05), new THREE.MeshStandardMaterial({ color: 0x8f7750, roughness: 0.92 }));
    pocket.position.set(px, 0.22, 0.23);
    torsoPivot.add(pocket);
  });
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12), brassMat);
  badge.rotation.x = Math.PI / 2;
  badge.position.set(0.16, 0.5, 0.24);
  torsoPivot.add(badge);

  // Realistic human-proportioned head & neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.16, 10), skinMat);
  neck.position.y = 0.78;
  torsoPivot.add(neck);

  const headPivot = new THREE.Group();
  headPivot.position.y = 0.86;
  torsoPivot.add(headPivot);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.175, 18, 16), skinMat);
  skull.scale.set(0.92, 1.08, 0.96);
  skull.position.y = 0.16;
  headPivot.add(skull);

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.075, 8), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, 0.15, 0.175);
  headPivot.add(nose);

  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, 0.04), hairMat);
  mustache.position.set(0, 0.1, 0.16);
  headPivot.add(mustache);

  const leftEye = createNaturalEye(0.024, 0x1a130e);
  leftEye.position.set(-0.06, 0.19, 0.145);
  const rightEye = createNaturalEye(0.024, 0x1a130e);
  rightEye.position.set(0.06, 0.19, 0.145);
  headPivot.add(leftEye, rightEye);

  // Canvas safari ranger hat
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 0.03, 18), hatMat);
  hatBrim.position.y = 0.31;
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.185, 0.16, 16), hatMat);
  hatCrown.position.y = 0.39;
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.186, 0.19, 0.045, 16), shirtMat);
  hatBand.position.y = 0.335;
  headPivot.add(hatBrim, hatCrown, hatBand);

  // Articulated shoulders & arms
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.34, 0.65, 0);
  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.64, 10), shirtMat);
  leftArm.position.y = -0.3;
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), skinMat);
  leftHand.position.y = -0.64;
  leftArmPivot.add(leftArm, leftHand);
  torsoPivot.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.34, 0.65, 0);
  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.64, 10), shirtMat);
  rightArm.position.y = -0.3;
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), skinMat);
  rightHand.position.y = -0.64;
  rightArmPivot.add(rightArm, rightHand);
  torsoPivot.add(rightArmPivot);

  // Subtle metallic brass question mark indicator above hat during searching dialogue
  const qGroup = new THREE.Group();
  qGroup.position.set(0, 1.56, 0);
  const qArc = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 8, 16, Math.PI * 1.45), brassMat);
  qArc.position.y = 0.18;
  qArc.rotation.z = -0.25;
  const qStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 8), brassMat);
  qStem.position.set(0.01, 0.04, 0);
  const qDot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), brassMat);
  qDot.position.set(0.01, -0.06, 0);
  qGroup.add(qArc, qStem, qDot);
  torsoPivot.add(qGroup);

  // Metallic golden key appearing briefly & disappearing
  const keyGroup = new THREE.Group();
  keyGroup.position.set(0.68, 1.05, 0.42);
  const keyRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.036, 10, 18), brassMat);
  const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), brassMat);
  keyShaft.rotation.z = Math.PI / 2;
  keyShaft.position.x = 0.3;
  const keyT1 = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.04), brassMat);
  keyT1.position.set(0.38, -0.06, 0);
  keyGroup.add(keyRing, keyShaft, keyT1);
  torsoPivot.add(keyGroup);

  // Scale slightly so zookeeper reads clearly against tall trees/gate
  group.scale.setScalar(1.22);
  markClickable(group, 'zookeeper', 'Penjaga Zoo');

  let dialogueStep = 0;

  return {
    group,
    setDialogueStep: (step: number) => {
      dialogueStep = step;
    },
    update: (time) => {
      torsoPivot.position.y = 1.06 + Math.sin(time * 2.2) * 0.015;
      const blink = Math.sin(time * 0.9) > 0.975 ? 0.15 : 1;
      leftEye.scale.y = blink;
      rightEye.scale.y = blink;

      if (dialogueStep <= 1) {
        headPivot.rotation.y = Math.sin(time * 1.9) * 0.4;
        headPivot.rotation.x = 0.06 + Math.sin(time * 2.8) * 0.04;
        leftArmPivot.rotation.x = -0.5 + Math.sin(time * 5.2) * 0.18;
        leftArmPivot.rotation.z = -0.18;
        rightArmPivot.rotation.x = -0.5 + Math.cos(time * 5.2) * 0.18;
        rightArmPivot.rotation.z = 0.18;
        qGroup.visible = true;
      } else if (dialogueStep === 2) {
        headPivot.rotation.y = Math.sin(time * 0.9) * 0.1;
        headPivot.rotation.x = 0;
        leftArmPivot.rotation.x = -0.82 + Math.sin(time * 2.5) * 0.08;
        leftArmPivot.rotation.z = -0.35;
        rightArmPivot.rotation.x = -0.82 + Math.sin(time * 2.5) * 0.08;
        rightArmPivot.rotation.z = 0.35;
        qGroup.visible = true;
      } else {
        headPivot.rotation.y = -0.22 + Math.sin(time * 1.4) * 0.14;
        headPivot.rotation.x = -0.02;
        rightArmPivot.rotation.x = -1.38;
        rightArmPivot.rotation.z = -0.35 + Math.sin(time * 2.8) * 0.08;
        leftArmPivot.rotation.x = -0.15;
        leftArmPivot.rotation.z = -0.12;
        qGroup.visible = false;
      }

      qGroup.position.y = 1.56 + Math.sin(time * 3.0) * 0.08;
      qGroup.rotation.y = Math.sin(time * 1.8) * 0.3;

      const keyPulse = Math.sin(time * 1.25);
      keyGroup.visible = keyPulse > 0.15;
      if (keyGroup.visible) {
        keyGroup.position.y = 1.05 + Math.sin(time * 2.8) * 0.1;
        keyGroup.rotation.y = time * 1.9;
        keyGroup.scale.setScalar(Math.min(1, (keyPulse - 0.15) * 2.5));
      }
    },
  };
}
