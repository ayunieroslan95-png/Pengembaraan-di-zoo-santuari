import * as THREE from 'three';
import { ZooTexturePack } from './textures';

export interface SearchSpot {
  id: string;
  zone: 'ZONE_1' | 'ZONE_2' | 'ZONE_3';
  label: string;
  mesh: THREE.Group;
  found: boolean;
}

export interface ZooEnvironment {
  group: THREE.Group;
  leftGatePivot: THREE.Group;
  rightGatePivot: THREE.Group;
  searchSpots: SearchSpot[];
  goldenKeyWorld: THREE.Group;
  update: (time: number, dt: number, gateOpenProgress: number) => void;
}

// Realistic branching deciduous tree with furrowed bark trunk & alpha-cutout leafy canopy cards
function createRealisticTree(
  x: number,
  z: number,
  scale: number,
  barkMat: THREE.Material,
  foliageMat: THREE.Material
): { group: THREE.Group; canopy: THREE.Group; phase: number } {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);

  // Tapered main trunk with subtle organic curve
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 1.4, -0.05),
    new THREE.Vector3(-0.04, 2.8, 0.06),
    new THREE.Vector3(0.02, 3.8, 0),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.3, 10, false), barkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  // Root flare base
  const roots = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 0.72, 10), barkMat);
  roots.position.y = 0.34;
  roots.castShadow = true;
  roots.receiveShadow = true;
  group.add(roots);

  // Branch limbs extending upward & outward
  const limbTargets: [number, number, number][] = [
    [1.4, 4.9, 0.8],
    [-1.3, 4.7, 0.9],
    [0.6, 5.1, -1.3],
    [-0.9, 4.8, -1.1],
  ];
  limbTargets.forEach(([lx, ly, lz]) => {
    const bCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 3.0, 0),
      new THREE.Vector3(lx * 0.5, 3.9, lz * 0.5),
      new THREE.Vector3(lx, ly, lz),
    ]);
    const limb = new THREE.Mesh(new THREE.TubeGeometry(bCurve, 6, 0.12, 7, false), barkMat);
    limb.castShadow = true;
    group.add(limb);
  });

  // Layered multi-angle alpha-cutout leafy crown cards for genuine organic light filtering
  const canopy = new THREE.Group();
  canopy.position.y = 4.6;
  const cardGeo = new THREE.PlaneGeometry(2.7, 2.7);
  const clusterOffsets: [number, number, number, number][] = [
    [0, 0.9, 0, 1.15],
    [1.3, 0.2, 0.7, 0.95],
    [-1.25, 0.1, 0.8, 0.95],
    [0.6, 0.35, -1.25, 0.92],
    [-0.85, 0.2, -1.0, 0.9],
    [0.2, 1.45, 0.3, 0.85],
    [-0.4, 1.35, -0.3, 0.82],
  ];

  clusterOffsets.forEach(([cx, cy, cz, cs], i) => {
    const cluster = new THREE.Group();
    cluster.position.set(cx, cy, cz);
    cluster.scale.setScalar(cs);
    // 3 intersecting angled leaf planes per cluster -> full lush 3D volume from every camera angle
    for (let k = 0; k < 3; k++) {
      const plane = new THREE.Mesh(cardGeo, foliageMat);
      plane.rotation.set(
        (k === 2 ? Math.PI / 2.2 : 0.25) + (i % 2 === 0 ? 0.1 : -0.1),
        (k * Math.PI) / 3 + i * 0.4,
        0
      );
      plane.castShadow = true;
      cluster.add(plane);
    }
    canopy.add(cluster);
  });

  group.add(canopy);
  return { group, canopy, phase: x * 0.3 + z * 0.2 };
}

// Realistic tropical palm tree with arching feathered fronds
function createPalmTree(
  x: number,
  z: number,
  scale: number,
  barkMat: THREE.Material,
  frondMat: THREE.Material
): { group: THREE.Group; crown: THREE.Group; phase: number } {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(scale);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.35, 2.2, 0.12),
    new THREE.Vector3(0.65, 4.4, 0.2),
    new THREE.Vector3(0.45, 6.2, 0.15),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.2, 10, false), barkMat);
  trunk.castShadow = true;
  group.add(trunk);

  const crown = new THREE.Group();
  crown.position.set(0.45, 6.2, 0.15);
  const frondCount = 8;
  for (let i = 0; i < frondCount; i++) {
    const a = (i / frondCount) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 3.3, 1, 5), frondMat);
    // Arch frond gracefully downward
    const pos = frond.geometry.attributes.position;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v) + 1.65; // 0..3.3
      const droop = -(y * y) * 0.16;
      pos.setY(v, y);
      pos.setZ(v, droop);
    }
    frond.geometry.computeVertexNormals();
    frond.rotation.x = Math.PI * 0.36;
    frond.rotation.y = a;
    frond.castShadow = true;
    crown.add(frond);
  }
  group.add(crown);
  return { group, crown, phase: x * 0.41 + z * 0.19 };
}

function createFenceSegment(
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  woodMat: THREE.Material
) {
  const group = new THREE.Group();
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);

  const postCount = Math.max(2, Math.floor(len / 2.2) + 1);
  for (let i = 0; i < postCount; i++) {
    const u = i / (postCount - 1);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 1.28, 10), woodMat);
    post.position.set(x1 + dx * u, 0.64, z1 + dz * u);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);
  }

  [0.45, 0.96].forEach((ry) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, len), woodMat);
    rail.position.set((x1 + x2) / 2, ry, (z1 + z2) / 2);
    rail.rotation.y = angle;
    rail.castShadow = true;
    group.add(rail);
  });

  return group;
}

function createSignpost(
  x: number,
  z: number,
  rotY: number,
  tex: THREE.CanvasTexture,
  woodMat: THREE.Material
) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotY;

  [-1.2, 1.2].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 2.35, 10), woodMat);
    post.position.set(px, 1.17, 0);
    post.castShadow = true;
    group.add(post);
  });

  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.95, 0.18), woodMat);
  frame.position.set(0, 2.05, 0);
  frame.castShadow = true;
  group.add(frame);

  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 0.78),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.48 })
  );
  face.position.set(0, 2.05, 0.096);
  group.add(face);

  return group;
}

function createSearchSpotMarker(
  id: string,
  zone: 'ZONE_1' | 'ZONE_2' | 'ZONE_3',
  label: string,
  x: number,
  y: number,
  z: number
): SearchSpot {
  const group = new THREE.Group();
  group.position.set(x, y, z);

  // Refined brass compass-ring beacon for realistic look while remaining clearly clickable
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xe5b84b,
    metalness: 0.92,
    roughness: 0.18,
    emissive: 0x92620f,
    emissiveIntensity: 0.35,
  });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.055, 10, 24), brassMat);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);

  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), brassMat);
  beacon.position.y = 0.52;
  group.add(beacon);

  const hitSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitSphere.position.y = 0.4;
  group.add(hitSphere);

  group.traverse((obj) => {
    obj.userData.clickableId = id;
    obj.userData.clickableLabel = label;
    obj.userData.isSearchSpot = true;
  });

  return { id, zone, label, mesh: group, found: false };
}

export function createZooEnvironment(textures: ZooTexturePack): ZooEnvironment {
  const group = new THREE.Group();

  const woodMat = new THREE.MeshStandardMaterial({ map: textures.wood, roughness: 0.84 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2819, roughness: 0.86 });
  const barkMat = new THREE.MeshStandardMaterial({
    map: textures.bark,
    bumpMap: textures.barkBump,
    bumpScale: 0.08,
    roughness: 0.95,
  });
  const foliageMat = new THREE.MeshStandardMaterial({
    map: textures.foliage,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.88,
  });
  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x38612b,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.stone,
    bumpMap: textures.stoneBump,
    bumpScale: 0.05,
    roughness: 0.92,
  });
  const rockMat = new THREE.MeshStandardMaterial({
    map: textures.rock,
    bumpMap: textures.rockBump,
    bumpScale: 0.09,
    roughness: 0.94,
  });
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1f2624,
    metalness: 0.82,
    roughness: 0.36,
  });
  const brassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4a644,
    metalness: 0.94,
    roughness: 0.18,
  });

  // 1. Atmospheric Daylight Sky Dome
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(145, 24, 16),
    new THREE.MeshBasicMaterial({ map: textures.sky, side: THREE.BackSide, fog: false })
  );
  group.add(skyDome);

  // 2. Expansive Realistic Meadow Terrain
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(250, 250),
    new THREE.MeshStandardMaterial({
      map: textures.grass,
      bumpMap: textures.grassBump,
      bumpScale: 0.04,
      roughness: 0.96,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Natural misty rolling horizon hills
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x3f5e34, roughness: 0.96 });
  [
    [-46, -62, 32, 13, 20],
    [0, -76, 44, 16, 24],
    [48, -60, 34, 14, 20],
    [-68, -20, 28, 11, 30],
    [70, -16, 30, 12, 30],
  ].forEach(([hx, hz, rx, ry, rz]) => {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 12), hillMat);
    hill.scale.set(rx, ry, rz);
    hill.position.set(hx, -2.5, hz);
    hill.receiveShadow = true;
    group.add(hill);
  });

  // 3. Curved Weathered Cobblestone Pathway + Stone Curbing
  const pathPoints = [
    new THREE.Vector3(0, 0.025, 34),
    new THREE.Vector3(0, 0.025, 18),
    new THREE.Vector3(0, 0.025, 6),
    new THREE.Vector3(-1.4, 0.025, -6),
    new THREE.Vector3(1.2, 0.025, -20),
    new THREE.Vector3(0, 0.025, -36),
  ];
  const pathCurve = new THREE.CatmullRomCurve3(pathPoints);
  const pathMat = new THREE.MeshStandardMaterial({
    map: textures.cobble,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.045,
    roughness: 0.88,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });

  const segs = 50;
  const halfWidth = 3.9;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pt = pathCurve.getPoint(t);
    const tangent = pathCurve.getTangent(t);
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
    const lPt = pt.clone().addScaledVector(right, -halfWidth);
    const rPt = pt.clone().addScaledVector(right, halfWidth);
    verts.push(lPt.x, 0.03, lPt.z, rPt.x, 0.03, rPt.z);
    uvs.push(0, t * 5, 1, t * 5);
    if (i < segs) {
      const a = i * 2;
      indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  pathGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  pathGeo.setIndex(indices);
  pathGeo.computeVertexNormals();
  const pathMesh = new THREE.Mesh(pathGeo, pathMat);
  pathMesh.receiveShadow = true;
  group.add(pathMesh);

  // Welcome Plaza
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(6.8, 32), pathMat);
  plaza.rotation.x = -Math.PI / 2;
  plaza.position.set(0, 0.035, 3.8);
  plaza.receiveShadow = true;
  group.add(plaza);

  // 4. GRAND REALISTIC ARCHITECTURAL ZOO ENTRANCE GATE
  const entranceGroup = new THREE.Group();
  entranceGroup.position.set(0, 0, 12);
  group.add(entranceGroup);

  [-5.1, 5.1].forEach((px) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.9, 2.5), stoneMat);
    plinth.position.set(px, 0.45, 0);
    plinth.castShadow = true;
    plinth.receiveShadow = true;
    entranceGroup.add(plinth);

    const col = new THREE.Mesh(new THREE.BoxGeometry(1.85, 6.2, 1.85), stoneMat);
    col.position.set(px, 4.0, 0);
    col.castShadow = true;
    col.receiveShadow = true;
    entranceGroup.add(col);

    const cornice = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.55, 2.35), darkWoodMat);
    cornice.position.set(px, 7.25, 0);
    cornice.castShadow = true;
    entranceGroup.add(cornice);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), brassMat);
    finial.position.set(px, 7.82, 0);
    entranceGroup.add(finial);

    // Classic wrought-iron carriage lantern
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.65), ironMat);
    bracket.position.set(px, 4.45, 1.15);
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.18, 0.46, 6),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xd99636,
        emissiveIntensity: 0.65,
        roughness: 0.25,
      })
    );
    glass.position.set(px, 4.15, 1.38);
    entranceGroup.add(bracket, glass);
  });

  // Heavy teak arch & shingled gable roof
  const archBeam = new THREE.Mesh(
    new THREE.TorusGeometry(5.1, 0.42, 12, 32, Math.PI),
    darkWoodMat
  );
  archBeam.position.set(0, 6.65, 0);
  archBeam.scale.set(1, 0.44, 1.15);
  archBeam.castShadow = true;
  entranceGroup.add(archBeam);

  const roofLeft = new THREE.Mesh(new THREE.BoxGeometry(6.9, 0.48, 2.2), darkWoodMat);
  roofLeft.position.set(-2.95, 8.72, 0);
  roofLeft.rotation.z = 0.34;
  roofLeft.castShadow = true;
  const roofRight = roofLeft.clone();
  roofRight.position.x = 2.95;
  roofRight.rotation.z = -0.34;
  entranceGroup.add(roofLeft, roofRight);

  // Carved Walnut & Brass Signboard ("SELAMAT DATANG KE ZOO")
  const signFrame = new THREE.Mesh(new THREE.BoxGeometry(8.8, 2.2, 0.36), darkWoodMat);
  signFrame.position.set(0, 7.62, 0.96);
  signFrame.castShadow = true;
  entranceGroup.add(signFrame);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(8.35, 1.92),
    new THREE.MeshStandardMaterial({ map: textures.signBoard, roughness: 0.44 })
  );
  signFace.position.set(0, 7.62, 1.15);
  entranceGroup.add(signFace);

  const signBack = signFace.clone();
  signBack.rotation.y = Math.PI;
  signBack.position.set(0, 7.62, 0.77);
  entranceGroup.add(signBack);

  [-10.2, 10.2].forEach((wx) => {
    const lowWall = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.45, 0.98), stoneMat);
    lowWall.position.set(wx, 0.72, 0);
    lowWall.castShadow = true;
    lowWall.receiveShadow = true;
    entranceGroup.add(lowWall);
  });

  // Forged wrought-iron double entrance gates with brass spears
  const makeGateLeaf = (isLeft: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(isLeft ? -4.15 : 4.15, 0, 0.15);
    const dir = isLeft ? 1 : -1;
    const frameW = 4.02;
    const frameH = 4.45;

    [frameH, 2.15, 0.32].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.18, 0.16), ironMat);
      rail.position.set((dir * frameW) / 2, ry, 0);
      pivot.add(rail);
    });

    for (let i = 0; i <= 8; i++) {
      const bx = dir * (0.18 + (i / 8) * (frameW - 0.36));
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, frameH, 8), ironMat);
      bar.position.set(bx, frameH / 2 + 0.1, 0);
      bar.castShadow = true;
      pivot.add(bar);

      const spear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 6), brassMat);
      spear.position.set(bx, frameH + 0.26, 0);
      pivot.add(spear);
    }

    const medallion = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.065, 10, 18), brassMat);
    medallion.position.set((dir * frameW) / 2, 2.65, 0.06);
    pivot.add(medallion);

    return pivot;
  };

  const leftGatePivot = makeGateLeaf(true);
  const rightGatePivot = makeGateLeaf(false);
  entranceGroup.add(leftGatePivot, rightGatePivot);

  // 5. NATURALISTIC ANIMAL HABITATS
  // Zone 1: Left grassy paddock (Horse, Deer, Rabbits)
  group.add(createFenceSegment(-4.6, 3.5, -16.5, 3.5, woodMat));
  group.add(createFenceSegment(-16.5, 3.5, -16.5, -12, woodMat));
  group.add(createFenceSegment(-16.5, -12, -5.2, -12, woodMat));
  group.add(createFenceSegment(-5.2, -12, -4.6, 3.5, woodMat));
  group.add(createSignpost(-5.8, 3.1, 0.45, textures.zone1Sign, woodMat));

  // Natural earth carrot patch
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xc2541c, roughness: 0.78 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x38662d, roughness: 0.9 });
  [
    [-7.5, -0.8],
    [-8.1, -0.3],
    [-7.8, -1.3],
    [-8.7, -0.9],
  ].forEach(([cx, cz]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.34, 8), carrotMat);
    c.rotation.z = Math.PI * 0.42;
    c.position.set(cx, 0.09, cz);
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 6), stemMat);
    tuft.position.set(cx - 0.16, 0.14, cz);
    tuft.rotation.z = 0.6;
    group.add(c, tuft);
  });

  // Zone 2: Right sandy yard & realistic deep pool (Elephant)
  group.add(createFenceSegment(4.6, 3.5, 17, 3.5, woodMat));
  group.add(createFenceSegment(17, 3.5, 17, -11, woodMat));
  group.add(createFenceSegment(17, -11, 5.2, -11, woodMat));
  group.add(createFenceSegment(5.2, -11, 4.6, 3.5, woodMat));
  group.add(createSignpost(5.8, 3.1, -0.45, textures.zone2Sign, woodMat));

  const sandYard = new THREE.Mesh(
    new THREE.CircleGeometry(6.1, 24),
    new THREE.MeshStandardMaterial({ map: textures.sand, roughness: 0.96 })
  );
  sandYard.rotation.x = -Math.PI / 2;
  sandYard.position.set(11.0, 0.03, -3.5);
  sandYard.receiveShadow = true;
  group.add(sandYard);

  const waterPool = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 24),
    new THREE.MeshPhysicalMaterial({
      map: textures.water,
      color: 0x26798a,
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );
  waterPool.rotation.x = -Math.PI / 2;
  waterPool.position.set(9.2, 0.055, -2.0);
  waterPool.receiveShadow = true;
  group.add(waterPool);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42 + (i % 3) * 0.16, 1), rockMat);
    boulder.scale.set(1.25, 0.58, 1.0);
    boulder.position.set(9.2 + Math.cos(a) * 3.15, 0.2, -2.0 + Math.sin(a) * 3.15);
    boulder.castShadow = true;
    boulder.receiveShadow = true;
    group.add(boulder);
  }

  // Zone 3: Tiger stratified granite outcrop
  group.add(createFenceSegment(4.6, -13, 17, -13, woodMat));
  group.add(createFenceSegment(17, -13, 17, -27, woodMat));
  group.add(createFenceSegment(17, -27, 4.6, -27, woodMat));
  group.add(createFenceSegment(4.6, -27, 4.6, -13, woodMat));
  group.add(createSignpost(5.8, -13.6, -0.35, textures.zone3Sign, woodMat));

  const tigerRockBase = new THREE.Mesh(new THREE.DodecahedronGeometry(3.3, 1), rockMat);
  tigerRockBase.scale.set(1.32, 0.54, 1.05);
  tigerRockBase.position.set(11.0, 0.72, -19.8);
  tigerRockBase.castShadow = true;
  tigerRockBase.receiveShadow = true;
  group.add(tigerRockBase);

  const tigerRockTop = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.75, 0.36, 12), rockMat);
  tigerRockTop.position.set(11.0, 1.9, -19.8);
  tigerRockTop.receiveShadow = true;
  group.add(tigerRockTop);

  // Giraffe meadow fence
  group.add(createFenceSegment(-4.6, -14, -17, -14, woodMat));
  group.add(createFenceSegment(-17, -14, -17, -28, woodMat));
  group.add(createFenceSegment(-17, -28, -4.6, -28, woodMat));
  group.add(createFenceSegment(-4.6, -28, -4.6, -14, woodMat));

  // 6. Realistic Branching Trees + Tropical Palms
  const swayers: { obj: THREE.Group; phase: number; amp: number }[] = [];
  const treeCoords: [number, number, number][] = [
    [-11.2, 15.8, 1.15],
    [11.4, 15.5, 1.18],
    [-16.5, 10.5, 1.25],
    [16.8, 9.8, 1.2],
    [-19.8, -2.5, 1.28],
    [20.2, -5.5, 1.3],
    [-10.8, -23.0, 1.38], // Giraffe browse tree
    [-18.8, -19.5, 1.28],
    [19.5, -19.2, 1.35],
    [-14.5, -33.5, 1.45],
    [0, -40.5, 1.5],
    [14.5, -32.5, 1.4],
  ];
  treeCoords.forEach(([tx, tz, ts]) => {
    const t = createRealisticTree(tx, tz, ts, barkMat, foliageMat);
    group.add(t.group);
    swayers.push({ obj: t.canopy, phase: t.phase, amp: 0.028 });
  });

  // Flanking tropical palms for authentic Malaysian zoo entrance feel
  [
    [-8.4, 14.5, 1.05],
    [8.6, 14.2, 1.1],
    [15.8, -8.5, 1.05],
    [-15.2, -14.8, 1.0],
  ].forEach(([px, pz, ps]) => {
    const p = createPalmTree(px, pz, ps, barkMat, frondMat);
    group.add(p.group);
    swayers.push({ obj: p.crown, phase: p.phase, amp: 0.045 });
  });

  // 7. Realistic Shrubbery & Muted Natural Landscaping along Path
  const shrubGeo = new THREE.PlaneGeometry(1.4, 1.2);
  const flowerTones = [0xb93838, 0xd4a33b, 0xa84b6e, 0xd46a2c];
  [
    [-4.8, 14.2],
    [-6.6, 13.8],
    [4.8, 14.2],
    [6.6, 13.8],
    [-4.9, 9.0],
    [4.9, 9.0],
    [-4.6, 5.1],
    [4.6, 5.1],
    [-4.9, -8.5],
    [4.9, -8.5],
  ].forEach(([bx, bz], idx) => {
    const shrub = new THREE.Group();
    shrub.position.set(bx, 0.45, bz);
    for (let k = 0; k < 3; k++) {
      const s = new THREE.Mesh(shrubGeo, foliageMat);
      s.rotation.y = (k * Math.PI) / 3 + idx * 0.3;
      shrub.add(s);
    }
    group.add(shrub);

    for (let f = 0; f < 3; f++) {
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 6),
        new THREE.MeshStandardMaterial({ color: flowerTones[(idx + f) % flowerTones.length], roughness: 0.72 })
      );
      fl.position.set(bx + (f - 1) * 0.28, 0.55 + (f % 2) * 0.14, bz + 0.15);
      group.add(fl);
    }
  });

  // 8. Soft realistic high-altitude wispy clouds
  const cloudMat = new THREE.MeshBasicMaterial({ color: 0xf4f7fa, transparent: true, opacity: 0.65 });
  const clouds: { group: THREE.Group; speed: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    [
      [0, 0, 0, 4.2, 0.7, 2.2],
      [-3.5, -0.2, 0.3, 3.1, 0.55, 1.8],
      [3.8, -0.15, -0.2, 3.4, 0.6, 1.9],
    ].forEach(([px, py, pz, sx, sy, sz]) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), cloudMat);
      p.position.set(px, py, pz);
      p.scale.set(sx, sy, sz);
      cg.add(p);
    });
    cg.position.set(-48 + i * 20, 26 + (i % 3) * 3.5, -52 + (i % 3) * 18);
    group.add(cg);
    clouds.push({ group: cg, speed: 0.55 + (i % 3) * 0.22 });
  }

  // 9. Soaring realistic dark-winged birds overhead
  const birds: { group: THREE.Group; lw: THREE.Mesh; rw: THREE.Mesh; radius: number; speed: number; phase: number; height: number }[] = [];
  const birdMat = new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.75 });
  for (let i = 0; i < 5; i++) {
    const bg = new THREE.Group();
    const lw = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.03, 0.2), birdMat);
    lw.position.x = -0.32;
    const rw = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.03, 0.2), birdMat);
    rw.position.x = 0.32;
    bg.add(lw, rw);
    group.add(bg);
    birds.push({
      group: bg,
      lw,
      rw,
      radius: 13 + i * 3.5,
      speed: 0.38 + (i % 3) * 0.12,
      phase: i * 1.4,
      height: 13 + (i % 3) * 2.4,
    });
  }

  // 10. Subtle butterflies
  const butterflies: { group: THREE.Group; lw: THREE.Mesh; rw: THREE.Mesh; x0: number; z0: number; phase: number }[] = [];
  const bfTones = [0xd4a33b, 0xc76b8c, 0x6ea3b8, 0xd17e45];
  for (let i = 0; i < 6; i++) {
    const bfg = new THREE.Group();
    const wMat = new THREE.MeshBasicMaterial({ color: bfTones[i % bfTones.length], side: THREE.DoubleSide });
    const lw = new THREE.Mesh(new THREE.CircleGeometry(0.11, 6), wMat);
    lw.position.x = -0.08;
    const rw = new THREE.Mesh(new THREE.CircleGeometry(0.11, 6), wMat);
    rw.position.x = 0.08;
    bfg.add(lw, rw);
    group.add(bfg);
    butterflies.push({
      group: bfg,
      lw,
      rw,
      x0: i % 2 === 0 ? -5.8 : 5.8,
      z0: 13.0 - i * 3.2,
      phase: i * 1.1,
    });
  }

  // 11. Clickable brass clue markers inside the 3 zones
  const searchSpots: SearchSpot[] = [
    createSearchSpotMarker('spot_carrot', 'ZONE_1', 'Bakul Lobak Merah', -7.8, 0.22, -0.7),
    createSearchSpotMarker('spot_pool', 'ZONE_2', 'Tepi Kolam Gajah', 8.5, 0.22, 1.3),
    createSearchSpotMarker('spot_rock', 'ZONE_3', 'Batu Besar Harimau', 9.2, 0.22, -16.8),
  ];
  searchSpots.forEach((s) => group.add(s.mesh));

  // 12. Giant forged brass Golden Zoo Key for Exit celebration
  const goldenKeyWorld = new THREE.Group();
  const kRing = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.14, 12, 24), brassMat);
  const kShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.65, 10), brassMat);
  kShaft.rotation.z = Math.PI / 2;
  kShaft.position.x = 1.35;
  const kT1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.14), brassMat);
  kT1.position.set(1.7, -0.26, 0);
  const kT2 = kT1.clone();
  kT2.position.set(2.02, -0.22, 0);
  goldenKeyWorld.add(kRing, kShaft, kT1, kT2);
  goldenKeyWorld.position.set(0, 3.2, 8.0);
  goldenKeyWorld.visible = false;
  group.add(goldenKeyWorld);

  return {
    group,
    leftGatePivot,
    rightGatePivot,
    searchSpots,
    goldenKeyWorld,
    update: (time, _dt, gateOpenProgress) => {
      const targetAngle = gateOpenProgress * (Math.PI * 0.56);
      leftGatePivot.rotation.y = targetAngle;
      rightGatePivot.rotation.y = -targetAngle;

      swayers.forEach((s) => {
        s.obj.rotation.z = Math.sin(time * 0.8 + s.phase) * s.amp;
      });

      clouds.forEach((c) => {
        c.group.position.x += c.speed * 0.012;
        if (c.group.position.x > 68) c.group.position.x = -68;
      });

      birds.forEach((b) => {
        const a = time * b.speed + b.phase;
        b.group.position.set(
          Math.cos(a) * b.radius,
          b.height + Math.sin(time * 1.6 + b.phase) * 0.4,
          -6 + Math.sin(a) * (b.radius * 0.72)
        );
        b.group.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.72);
        const flap = Math.sin(time * 7.5 + b.phase) * 0.45;
        b.lw.rotation.z = flap;
        b.rw.rotation.z = -flap;
      });

      butterflies.forEach((bf) => {
        bf.group.position.set(
          bf.x0 + Math.sin(time * 1.2 + bf.phase) * 1.2,
          1.25 + Math.sin(time * 2.8 + bf.phase) * 0.4,
          bf.z0 + Math.cos(time * 1.1 + bf.phase) * 1.1
        );
        const f = Math.sin(time * 16 + bf.phase) * 0.85;
        bf.lw.rotation.y = f;
        bf.rw.rotation.y = -f;
      });

      searchSpots.forEach((spot) => {
        spot.mesh.visible = !spot.found;
        if (!spot.found) {
          const beacon = spot.mesh.children[1];
          if (beacon) {
            beacon.position.y = 0.52 + Math.sin(time * 2.8) * 0.14;
            beacon.rotation.y = time * 1.7;
          }
        }
      });

      textures.water.offset.x = (time * 0.022) % 1;
      textures.water.offset.y = (time * 0.015) % 1;

      if (goldenKeyWorld.visible) {
        goldenKeyWorld.position.y = 3.2 + Math.sin(time * 2.2) * 0.2;
        goldenKeyWorld.rotation.y = time * 1.3;
      }
    },
  };
}
