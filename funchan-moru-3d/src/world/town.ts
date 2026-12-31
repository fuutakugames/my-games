import * as THREE from 'three';
import { AREAS, BOSS_HIDEOUT } from '../data/gameData';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  areaId?: string;
}

export interface SpotVisual {
  id: string;
  x: number;
  z: number;
  ring: THREE.Mesh;
  badge: THREE.Sprite;
  flowerGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  solved: boolean;
}

export interface StarParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

export interface TownWorld {
  townGroup: THREE.Group;
  nakayoshiGroup: THREE.Group;
  groundMesh: THREE.Mesh;
  colliders: ColliderBox[];
  spots: Map<string, SpotVisual>;
  bossSpot: {
    ring: THREE.Mesh;
    badge: THREE.Sprite;
    hitMesh: THREE.Mesh;
    barrier: THREE.Mesh;
    cage: THREE.Group;
  };
  tapRing: THREE.Mesh;
  guideArrow: THREE.Group;
  clickableObjects: THREE.Object3D[];
  spawnStarBurst: (x: number, y: number, z: number, count?: number) => void;
  spawnHeartBurst: (x: number, y: number, z: number, count?: number) => void;
  markAreaSolved: (areaId: string) => void;
  resetAllAreas: () => void;
  setBarrierUnlocked: (unlocked: boolean) => void;
  setCageOpen: (open: boolean) => void;
  update: (dt: number, time: number, playerPos: THREE.Vector3, targetPos: THREE.Vector3 | null) => void;
  resolveCollision: (pos: THREE.Vector3, radius: number) => boolean;
}

function makeSignTexture(
  title: string,
  subtitle: string,
  bgColor: string,
  textColor = '#FFFFFF'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(8, 8, 496, 176, 26);
  ctx.fill();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 54px "Hiragino Maru Gothic ProN", sans-serif';
  ctx.fillText(title, 256, subtitle ? 76 : 96);

  if (subtitle) {
    ctx.font = 'bold 30px "Hiragino Maru Gothic ProN", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(subtitle, 256, 138);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBadgeTexture(text: string, bg: string, border = '#FFFFFF'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Soft outer glow
  const glow = ctx.createRadialGradient(128, 128, 40, 128, 128, 124);
  glow.addColorStop(0, bg);
  glow.addColorStop(0.75, bg);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(128, 128, 122, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(128, 128, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = border;
  ctx.lineWidth = 12;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 108px "Hiragino Maru Gothic ProN", sans-serif';
  ctx.fillText(text, 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGroundTexture(): THREE.CanvasTexture {
  const S = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d')!;

  // Lush sunny pastel grass
  ctx.fillStyle = '#89D96C';
  ctx.fillRect(0, 0, S, S);

  // Subtle cheerful lawn patches
  for (let i = 0; i < 180; i++) {
    const x = (i * 197) % S;
    const y = (i * 313) % S;
    const r = 18 + (i % 34);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(116, 206, 92, 0.45)' : 'rgba(164, 232, 126, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // World is 80m x 80m -> 1m = 12.8px, center (0,0) = (512, 512)
  const toPx = (v: number) => 512 + v * (S / 80);

  // Paved cozy roads (main cross + ring connectors)
  ctx.fillStyle = '#D5D8DF';
  // North-South main avenue
  ctx.fillRect(toPx(-3.5), toPx(-28), (7 * S) / 80, (54 * S) / 80);
  // East-West avenues at z = 15, z = -2, z = -17
  for (const rz of [15, -2, -17]) {
    ctx.fillRect(toPx(-22), toPx(rz - 2.6), (44 * S) / 80, (5.2 * S) / 80);
  }

  // Central sunny plaza circle
  ctx.fillStyle = '#FDE9B8';
  ctx.beginPath();
  ctx.arc(toPx(0), toPx(4), (7.5 * S) / 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F4C97E';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Road dashed centerlines
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(toPx(0), toPx(-24));
  ctx.lineTo(toPx(0), toPx(24));
  for (const rz of [15, -2, -17]) {
    ctx.moveTo(toPx(-20), toPx(rz));
    ctx.lineTo(toPx(20), toPx(rz));
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Cute crosswalk stripes near intersections
  ctx.fillStyle = '#FFFFFF';
  for (const rz of [15, -2, -17]) {
    for (let s = -2; s <= 2; s++) {
      ctx.fillRect(toPx(s * 1.1 - 0.3), toPx(rz - 4.4), (0.6 * S) / 80, (1.6 * S) / 80);
      ctx.fillRect(toPx(s * 1.1 - 0.3), toPx(rz + 2.8), (0.6 * S) / 80, (1.6 * S) / 80);
    }
  }

  // North hill subtle purple-stone road leading to Boss Hideout
  const hillGrad = ctx.createRadialGradient(
    toPx(0),
    toPx(-29),
    10,
    toPx(0),
    toPx(-29),
    (13 * S) / 80
  );
  hillGrad.addColorStop(0, '#9E8DC0');
  hillGrad.addColorStop(0.7, '#B5A8D1');
  hillGrad.addColorStop(1, 'rgba(137, 217, 108, 0)');
  ctx.fillStyle = hillGrad;
  ctx.beginPath();
  ctx.arc(toPx(0), toPx(-29), (13 * S) / 80, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createTree(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * scale, 0.34 * scale, 1.4 * scale, 10),
    new THREE.MeshStandardMaterial({ color: 0x8d5b3c, roughness: 0.9 })
  );
  trunk.position.y = 0.7 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const leafColors = [0x4ade80, 0x22c55e, 0x86efac];
  const mat = new THREE.MeshStandardMaterial({
    color: leafColors[Math.floor(Math.random() * leafColors.length)],
    roughness: 0.75,
  });

  const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.15 * scale, 12, 10), mat);
  c1.position.y = 2.0 * scale;
  c1.castShadow = true;
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.82 * scale, 10, 8), mat);
  c2.position.set(0.55 * scale, 1.65 * scale, 0.3 * scale);
  const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.78 * scale, 10, 8), mat);
  c3.position.set(-0.5 * scale, 1.72 * scale, -0.25 * scale);
  g.add(c1, c2, c3);
  return g;
}

function createFlowerCluster(x: number, z: number, radius = 3.2): THREE.Group {
  const group = new THREE.Group();
  const colors = [0xff6b9d, 0xfde047, 0x60a5fa, 0xfb923c, 0xc084fc, 0xffffff];
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 });

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2 + (i % 3) * 0.2;
    const dist = radius * (0.65 + (i % 3) * 0.22);
    const fx = x + Math.cos(angle) * dist;
    const fz = z + Math.sin(angle) * dist;

    const flower = new THREE.Group();
    flower.position.set(fx, 0, fz);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 6), stemMat);
    stem.position.y = 0.21;
    flower.add(stem);

    const petalMat = new THREE.MeshStandardMaterial({
      color: colors[i % colors.length],
      roughness: 0.4,
    });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), petalMat);
    head.scale.set(1.2, 0.55, 1.2);
    head.position.y = 0.45;
    flower.add(head);

    const center = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 })
    );
    center.position.y = 0.5;
    flower.add(center);

    group.add(flower);
  }
  group.visible = false;
  return group;
}

function createSignboard(
  title: string,
  subtitle: string,
  bgColor: string,
  x: number,
  y: number,
  z: number,
  rotY = 0
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = rotY;
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 1.65),
    new THREE.MeshBasicMaterial({
      map: makeSignTexture(title, subtitle, bgColor),
      side: THREE.DoubleSide,
    })
  );
  g.add(board);
  return g;
}

export function createTownWorld(scene: THREE.Scene): TownWorld {
  const townGroup = new THREE.Group();
  townGroup.name = 'TownWorld';
  scene.add(townGroup);

  const nakayoshiGroup = new THREE.Group();
  nakayoshiGroup.name = 'NakayoshiHiroba';
  nakayoshiGroup.visible = false;
  scene.add(nakayoshiGroup);

  const colliders: ColliderBox[] = [];
  const clickableObjects: THREE.Object3D[] = [];
  const spots = new Map<string, SpotVisual>();
  const particles: StarParticle[] = [];

  const addBoxCollider = (cx: number, cz: number, w: number, d: number, areaId?: string) => {
    colliders.push({
      minX: cx - w / 2,
      maxX: cx + w / 2,
      minZ: cz - d / 2,
      maxZ: cz + d / 2,
      areaId,
    });
  };

  // =========================================================================
  // GROUND (80m x 80m) + HEDGE PERIMETER
  // =========================================================================
  const groundMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({
      map: createGroundTexture(),
      roughness: 0.92,
    })
  );
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  groundMesh.name = 'Ground';
  townGroup.add(groundMesh);

  // Outer sunny meadow skirt so horizon never shows void
  const skirt = new THREE.Mesh(
    new THREE.RingGeometry(40, 120, 48),
    new THREE.MeshStandardMaterial({ color: 0x76c95b, roughness: 0.95 })
  );
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.y = -0.04;
  townGroup.add(skirt);

  // Decorative fluffy clouds in sky
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.9,
    emissive: 0xfff8f0,
    emissiveIntensity: 0.15,
  });
  const cloudCoords: [number, number, number, number][] = [
    [-25, 22, -32, 1.3],
    [22, 24, -26, 1.5],
    [-34, 20, 12, 1.1],
    [32, 23, 18, 1.2],
    [0, 26, -42, 1.7],
    [10, 21, 34, 1.1],
  ];
  for (const [cx, cy, cz, sc] of cloudCoords) {
    const cloud = new THREE.Group();
    cloud.position.set(cx, cy, cz);
    for (const [ox, oy, oz, r] of [
      [0, 0, 0, 2.5],
      [-2.1, -0.3, 0.3, 1.8],
      [2.2, -0.2, -0.2, 1.9],
      [0.6, 0.8, 0.2, 1.7],
    ]) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r * sc, 10, 8), cloudMat);
      puff.position.set(ox * sc, oy * sc, oz * sc);
      cloud.add(puff);
    }
    townGroup.add(cloud);
  }

  // Perimeter hedges & trees (80x80m boundary at ±38.5)
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2e8b47, roughness: 0.85 });
  const hedges: [number, number, number, number][] = [
    [0, -39, 80, 2],
    [0, 39, 80, 2],
    [-39, 0, 2, 78],
    [39, 0, 2, 78],
  ];
  for (const [hx, hz, hw, hd] of hedges) {
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(hw, 1.7, hd), hedgeMat);
    hedge.position.set(hx, 0.85, hz);
    hedge.castShadow = true;
    hedge.receiveShadow = true;
    townGroup.add(hedge);
  }
  for (let i = -36; i <= 36; i += 7.2) {
    const tN = createTree(1.05);
    tN.position.set(i, 0, -37.2);
    const tS = createTree(1.0);
    tS.position.set(i, 0, 37.2);
    const tW = createTree(1.05);
    tW.position.set(-37.2, 0, i);
    const tE = createTree(1.0);
    tE.position.set(37.2, 0, i);
    townGroup.add(tN, tS, tW, tE);
  }

  // Central Town Fountain Monument at (0, 4)
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, 0, 4);
  const basin = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.9, 0.65, 24),
    new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.7 })
  );
  basin.position.y = 0.325;
  basin.castShadow = true;
  const water = new THREE.Mesh(
    new THREE.CylinderGeometry(2.3, 2.3, 0.12, 24),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18 })
  );
  water.position.y = 0.58;
  const spout = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.48, 1.45, 16),
    new THREE.MeshStandardMaterial({ color: 0xffe4c4, roughness: 0.6 })
  );
  spout.position.y = 1.0;
  const starTop = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45),
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.25,
      roughness: 0.25,
    })
  );
  starTop.position.y = 2.05;
  fountainGroup.add(basin, water, spout, starTop);
  townGroup.add(fountainGroup);
  addBoxCollider(0, 4, 5.4, 5.4);

  // Helper to create clickable building wrapper linked to areaId
  const tagAreaClickable = (obj: THREE.Object3D, areaId: string) => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.userData.areaId = areaId;
        clickableObjects.push(child);
      }
    });
  };

  // =========================================================================
  // AREA 1: 小学校とこうえん (-22, 18)
  // =========================================================================
  {
    const g = new THREE.Group();
    g.position.set(-22, 0, 18);

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(9, 4.4, 5.5),
      new THREE.MeshStandardMaterial({ color: 0xfff5d6, roughness: 0.78 })
    );
    wall.position.y = 2.2;
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(7.2, 2.2, 4),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.68 })
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 5.45;
    roof.castShadow = true;
    g.add(roof);

    // School windows
    const winMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.25 });
    for (const wx of [-2.8, -1.0, 1.0, 2.8]) {
      for (const wy of [1.4, 3.0]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.95, 0.14), winMat);
        w.position.set(wx, wy, -2.76);
        g.add(w);
      }
    }

    // Round school clock above door
    const clockFace = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.62, 0.12, 20),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    clockFace.rotation.x = Math.PI / 2;
    clockFace.position.set(0, 3.7, -2.8);
    g.add(clockFace);

    // Cute playground slide beside school
    const slideMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
    const slideChute = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 3.2), slideMat);
    slideChute.position.set(6.5, 1.1, -0.5);
    slideChute.rotation.x = 0.52;
    const slideStand = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 2.0, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.5 })
    );
    slideStand.position.set(6.5, 1.0, 1.0);
    g.add(slideChute, slideStand);

    g.add(createSignboard('🏫 小学校とこうえん', 'ほうい・ちずきごう', '#F59E0B', 0, 5.2, -3.1, Math.PI));
    townGroup.add(g);
    tagAreaClickable(g, 'school');
    addBoxCollider(-22, 18, 9.4, 5.8, 'school');
  }

  // =========================================================================
  // AREA 2: えきまえ広場 (22, 18)
  // =========================================================================
  {
    const g = new THREE.Group();
    g.position.set(22, 0, 18);

    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(8.6, 3.8, 5.2),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.72 })
    );
    bldg.position.y = 1.9;
    bldg.castShadow = true;
    g.add(bldg);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(9.4, 0.7, 6.0),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 })
    );
    roof.position.y = 4.1;
    roof.castShadow = true;
    g.add(roof);

    // Cute colorful mini train in front of station!
    const trainGroup = new THREE.Group();
    trainGroup.position.set(-0.5, 0, -4.6);
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.1, 1.7),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
    );
    rail.position.y = 0.05;
    const car1 = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 1.7, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
    );
    car1.position.set(-2.1, 1.1, 0);
    car1.castShadow = true;
    const stripe = new THREE.Mesh(
      new THREE.BoxGeometry(4.25, 0.32, 1.54),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
    );
    stripe.position.set(-2.1, 0.95, 0);
    const car2 = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 1.65, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.35 })
    );
    car2.position.set(2.3, 1.08, 0);
    car2.castShadow = true;
    trainGroup.add(rail, car1, stripe, car2);
    g.add(trainGroup);

    g.add(createSignboard('🚉 えきまえ広場', 'まちのようす・こうつう', '#3B82F6', 0, 5.2, -2.9, Math.PI));
    townGroup.add(g);
    tagAreaClickable(g, 'station');
    addBoxCollider(22, 18, 9.0, 5.6, 'station');
    addBoxCollider(21.5, 13.4, 8.6, 1.9, 'station');
  }

  // =========================================================================
  // AREA 3: ニコニコスーパー (-24, -2)
  // =========================================================================
  {
    const g = new THREE.Group();
    g.position.set(-24, 0, -2);

    const bldg = new THREE.Mesh(
      new THREE.BoxGeometry(8.2, 4.2, 7.2),
      new THREE.MeshStandardMaterial({ color: 0xfff1f2, roughness: 0.72 })
    );
    bldg.position.y = 2.1;
    bldg.castShadow = true;
    g.add(bldg);

    // Striped colorful awning facing East (+X toward road)
    for (let i = 0; i < 6; i++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.28, 1.15),
        new THREE.MeshStandardMaterial({
          color: i % 2 === 0 ? 0xec4899 : 0xffffff,
          roughness: 0.5,
        })
      );
      strip.position.set(4.6, 2.7, -2.85 + i * 1.14);
      strip.rotation.z = -0.25;
      g.add(strip);
    }

    // Outdoor fresh produce stand crates
    const crateColors = [0xfb923c, 0x4ade80, 0xf87171];
    for (let i = 0; i < 3; i++) {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.75, 1.1),
        new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85 })
      );
      crate.position.set(4.6, 0.38, -1.8 + i * 1.8);
      const veg = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 10, 8),
        new THREE.MeshStandardMaterial({ color: crateColors[i], roughness: 0.5 })
      );
      veg.position.set(4.6, 0.9, -1.8 + i * 1.8);
      g.add(crate, veg);
    }

    g.add(
      createSignboard('🛒 ニコニコスーパー', 'おみせのくふう', '#EC4899', 4.3, 4.9, 0, Math.PI / 2)
    );
    townGroup.add(g);
    tagAreaClickable(g, 'supermarket');
    addBoxCollider(-24, -2, 8.8, 7.6, 'supermarket');
  }

  // =========================================================================
  // AREA 4: みどりの畑 (24, -2)
  // =========================================================================
  {
    const g = new THREE.Group();
    g.position.set(24, 0, -2);

    // Rich brown furrowed farm soil plot
    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 0.2, 8.5),
      new THREE.MeshStandardMaterial({ color: 0x7c4a26, roughness: 0.95 })
    );
    soil.position.y = 0.1;
    soil.receiveShadow = true;
    g.add(soil);

    // Cute rows of cabbages & carrots!
    for (let r = -2.8; r <= 2.8; r += 1.4) {
      const ridge = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.28, 7.4),
        new THREE.MeshStandardMaterial({ color: 0x5c361a, roughness: 0.95 })
      );
      ridge.position.set(r, 0.22, 0);
      g.add(ridge);

      for (let z = -2.8; z <= 2.8; z += 1.4) {
        const isCarrot = Math.abs(r) > 1.5;
        const plant = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 10, 8),
          new THREE.MeshStandardMaterial({
            color: isCarrot ? 0xfb923c : 0x4ade80,
            roughness: 0.6,
          })
        );
        plant.position.set(r, 0.48, z);
        g.add(plant);
      }
    }

    // Translucent Vinyl Greenhouse (ビニールハウス)
    const house = new THREE.Mesh(
      new THREE.CylinderGeometry(2.3, 2.3, 6.2, 16, 1, false, 0, Math.PI),
      new THREE.MeshStandardMaterial({
        color: 0xe0f7fa,
        transparent: true,
        opacity: 0.58,
        roughness: 0.2,
        side: THREE.DoubleSide,
      })
    );
    house.rotation.z = Math.PI / 2;
    house.rotation.y = Math.PI / 2;
    house.position.set(2.2, 0.15, -5.8);
    g.add(house);

    // Cute red mini tractor
    const tractor = new THREE.Group();
    tractor.position.set(-2.4, 0, -5.6);
    const tBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.1, 2.2),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.45 })
    );
    tBody.position.y = 0.95;
    tBody.castShadow = true;
    const tCab = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 1.0, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 })
    );
    tCab.position.set(0, 1.85, -0.3);
    tractor.add(tBody, tCab);
    g.add(tractor);

    g.add(createSignboard('🥬 みどりの畑', 'のうかのしごと', '#22C55E', -4.2, 3.6, 0, -Math.PI / 2));
    townGroup.add(g);
    tagAreaClickable(g, 'farm');
    addBoxCollider(24, -2, 8.2, 8.2, 'farm');
    addBoxCollider(26.2, -7.8, 4.8, 6.2, 'farm');
  }

  // =========================================================================
  // AREA 5: ピカピカこうじょう (-22, -20)
  // =========================================================================
  {
    const g = new THREE.Group();
    g.position.set(-22, 0, -20);

    const hall = new THREE.Mesh(
      new THREE.BoxGeometry(9.0, 4.4, 6.4),
      new THREE.MeshStandardMaterial({ color: 0xede9fe, roughness: 0.65 })
    );
    hall.position.y = 2.2;
    hall.castShadow = true;
    g.add(hall);

    // Sawtooth roof ridges
    for (let i = -2.8; i <= 2.8; i += 2.8) {
      const saw = new THREE.Mesh(
        new THREE.ConeGeometry(1.8, 1.6, 4),
        new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.55 })
      );
      saw.rotation.y = Math.PI / 4;
      saw.position.set(i, 5.1, 0);
      g.add(saw);
    }

    // Smokestack with cute puff cloud
    const stack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.58, 4.0, 14),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6 })
    );
    stack.position.set(-3.2, 5.6, -2.0);
    stack.castShadow = true;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), cloudMat);
    puff.position.set(-3.2, 8.2, -2.0);
    g.add(stack, puff);

    // Delivery truck parked next to factory
    const truck = new THREE.Group();
    truck.position.set(3.2, 0, 4.4);
    const cargo = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.6, 1.6),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
    );
    cargo.position.set(-0.4, 1.15, 0);
    cargo.castShadow = true;
    const cab = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 1.3, 1.5),
      new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.4 })
    );
    cab.position.set(1.5, 0.95, 0);
    truck.add(cargo, cab);
    g.add(truck);

    g.add(createSignboard('🏭 ピカピカ工場', 'ものづくり', '#8B5CF6', 0, 5.4, 3.3, 0));
    townGroup.add(g);
    tagAreaClickable(g, 'factory');
    addBoxCollider(-22, -20, 9.4, 6.8, 'factory');
  }

  // =========================================================================
  // AREA 6: しょうぼうしょ＆けいさつしょ (22, -20)
  // =========================================================================
  {
    const g = new THREE.Group();
    g.position.set(22, 0, -20);

    // Fire Station (left half)
    const fireBldg = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 4.4, 5.8),
      new THREE.MeshStandardMaterial({ color: 0xfee2e2, roughness: 0.7 })
    );
    fireBldg.position.set(-2.5, 2.2, 0);
    fireBldg.castShadow = true;
    const fireRoof = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.65, 6.2),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 })
    );
    fireRoof.position.set(-2.5, 4.65, 0);
    g.add(fireBldg, fireRoof);

    // Police Station (right half)
    const polBldg = new THREE.Mesh(
      new THREE.BoxGeometry(4.6, 4.4, 5.8),
      new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.7 })
    );
    polBldg.position.set(2.5, 2.2, 0);
    polBldg.castShadow = true;
    const polRoof = new THREE.Mesh(
      new THREE.BoxGeometry(5.0, 0.65, 6.2),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5 })
    );
    polRoof.position.set(2.5, 4.65, 0);
    g.add(polBldg, polRoof);

    // Red Fire Truck parked in front!
    const fireTruck = new THREE.Group();
    fireTruck.position.set(-2.6, 0, 4.4);
    const ftBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 1.35, 3.0),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
    );
    ftBody.position.y = 0.95;
    ftBody.castShadow = true;
    const ladder = new THREE.Mesh(
      new THREE.BoxGeometry(0.6, 0.25, 2.8),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.3, roughness: 0.4 })
    );
    ladder.position.set(0, 1.8, -0.1);
    const sirenRed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.24, 12),
      new THREE.MeshStandardMaterial({
        color: 0xff1744,
        emissive: 0xff1744,
        emissiveIntensity: 0.6,
      })
    );
    sirenRed.position.set(0, 1.75, 1.1);
    fireTruck.add(ftBody, ladder, sirenRed);
    g.add(fireTruck);

    // Black & White Police Car parked in front!
    const policeCar = new THREE.Group();
    policeCar.position.set(2.6, 0, 4.4);
    const pcLower = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.65, 2.7),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 })
    );
    pcLower.position.y = 0.52;
    const pcUpper = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.65, 1.6),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    pcUpper.position.set(0, 1.12, -0.1);
    pcUpper.castShadow = true;
    const pcSiren = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.18, 0.24),
      new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0xef4444,
        emissiveIntensity: 0.6,
      })
    );
    pcSiren.position.set(0, 1.52, -0.1);
    policeCar.add(pcLower, pcUpper, pcSiren);
    g.add(policeCar);

    g.add(createSignboard('🚒 消防署＆警察署', 'くらしをまもる', '#EF4444', 0, 5.7, 3.2, 0));
    townGroup.add(g);
    tagAreaClickable(g, 'safety');
    addBoxCollider(22, -20, 10.0, 6.4, 'safety');
  }

  // =========================================================================
  // AREA 7: 北の丘 ワルワルだんのアジト (0, -29)
  // =========================================================================
  const hideoutGroup = new THREE.Group();
  hideoutGroup.position.set(BOSS_HIDEOUT.x, 0, BOSS_HIDEOUT.z);
  townGroup.add(hideoutGroup);

  const fortress = new THREE.Mesh(
    new THREE.BoxGeometry(10.5, 5.2, 6.5),
    new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.72 })
  );
  fortress.position.set(0, 2.6, -2.5);
  fortress.castShadow = true;
  hideoutGroup.add(fortress);

  for (const side of [-1, 1]) {
    const tower = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.7, 7.2, 16),
      new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: 0.68 })
    );
    tower.position.set(side * 5.2, 3.6, -2.5);
    tower.castShadow = true;
    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(2.0, 3.0, 16),
      new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.5 })
    );
    spire.position.set(side * 5.2, 8.6, -2.5);
    hideoutGroup.add(tower, spire);
  }

  hideoutGroup.add(
    createSignboard('🏰 ワルワルだんのアジト', 'モルちゃんをたすけよう！', '#7C3AED', 0, 6.3, 0.9, 0)
  );
  tagAreaClickable(hideoutGroup, 'boss');
  addBoxCollider(0, -31.5, 12.6, 6.8, 'boss');

  // Cartoon golden-purple cage for Moru-chan in front of hideout
  const cage = new THREE.Group();
  cage.position.set(2.2, 0, -25.8);
  const cageMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.5,
    roughness: 0.3,
  });
  const cageBase = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.12, 0.14, 18), cageMat);
  cageBase.position.y = 0.07;
  const cageTop = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.16, 18), cageMat);
  cageTop.position.y = 1.65;
  cage.add(cageBase, cageTop);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.55, 8), cageMat);
    bar.position.set(Math.cos(a) * 0.95, 0.86, Math.sin(a) * 0.95);
    cage.add(bar);
  }
  townGroup.add(cage);

  // Shimmering Purple Barrier Dome around hideout until 6 clues collected
  const barrier = new THREE.Mesh(
    new THREE.SphereGeometry(7.2, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.52),
    new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.42,
      roughness: 0.15,
      side: THREE.DoubleSide,
    })
  );
  barrier.position.set(0, 0, -27.5);
  townGroup.add(barrier);

  // Boss spot ring & badge
  const bossRing = new THREE.Mesh(
    new THREE.RingGeometry(1.5, 2.2, 32),
    new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    })
  );
  bossRing.rotation.x = -Math.PI / 2;
  bossRing.position.set(BOSS_HIDEOUT.spotX, 0.08, BOSS_HIDEOUT.spotZ);
  townGroup.add(bossRing);

  const bossBadge = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: makeBadgeTexture('🔒', '#7C3AED'),
      transparent: true,
    })
  );
  bossBadge.scale.set(2.4, 2.4, 1);
  bossBadge.position.set(BOSS_HIDEOUT.spotX, 3.6, BOSS_HIDEOUT.spotZ);
  bossBadge.userData.areaId = 'boss';
  clickableObjects.push(bossBadge);
  townGroup.add(bossBadge);

  const bossHit = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.4, 4.0, 14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  bossHit.position.set(BOSS_HIDEOUT.spotX, 2.0, BOSS_HIDEOUT.spotZ);
  bossHit.userData.areaId = 'boss';
  clickableObjects.push(bossHit);
  townGroup.add(bossHit);

  // =========================================================================
  // 6 INTERACTIVE SPOT MARKERS + BLOOMABLE FLOWERS
  // =========================================================================
  const unsolvedBadgeTex = makeBadgeTexture('！', '#FF5FA2', '#FFFDF7');
  const solvedBadgeTex = makeBadgeTexture('★', '#22C55E', '#FFFDF7');

  for (const area of AREAS) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.25, 1.9, 32),
      new THREE.MeshBasicMaterial({
        color: area.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(area.spotX, 0.07, area.spotZ);
    townGroup.add(ring);

    const badge = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: unsolvedBadgeTex,
        transparent: true,
      })
    );
    badge.scale.set(2.15, 2.15, 1);
    badge.position.set(area.spotX, 3.2, area.spotZ);
    badge.userData.areaId = area.id;
    clickableObjects.push(badge);
    townGroup.add(badge);

    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.1, 2.1, 3.8, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.set(area.spotX, 1.9, area.spotZ);
    hitMesh.userData.areaId = area.id;
    clickableObjects.push(hitMesh);
    townGroup.add(hitMesh);

    const flowerGroup = createFlowerCluster(area.spotX, area.spotZ, 3.1);
    townGroup.add(flowerGroup);

    spots.set(area.id, {
      id: area.id,
      x: area.spotX,
      z: area.spotZ,
      ring,
      badge,
      flowerGroup,
      hitMesh,
      solved: false,
    });
  }

  // =========================================================================
  // TAP TARGET PINK RING & SPARKLE GUIDE ARROW AT FUNCHAN'S FEET
  // =========================================================================
  const tapRing = new THREE.Mesh(
    new THREE.RingGeometry(0.45, 0.78, 28),
    new THREE.MeshBasicMaterial({
      color: 0xff5fa2,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    })
  );
  tapRing.rotation.x = -Math.PI / 2;
  tapRing.position.y = 0.09;
  tapRing.visible = false;
  townGroup.add(tapRing);

  const guideArrow = new THREE.Group();
  const arrowShaft = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.75, 4),
    new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.6,
      roughness: 0.25,
    })
  );
  arrowShaft.rotation.x = Math.PI / 2;
  arrowShaft.position.set(0, 0.32, 1.35);
  guideArrow.add(arrowShaft);
  townGroup.add(guideArrow);

  // =========================================================================
  // NAKAYOSHI HIROBA (POST-CLEAR FLOWER GARDEN SCENE)
  // =========================================================================
  {
    const meadow = new THREE.Mesh(
      new THREE.CircleGeometry(28, 40),
      new THREE.MeshStandardMaterial({ color: 0x93e277, roughness: 0.9 })
    );
    meadow.rotation.x = -Math.PI / 2;
    meadow.receiveShadow = true;
    nakayoshiGroup.add(meadow);

    // Cozy pastel gingham-like picnic mat under Funchan & Moru
    const matMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.2, 0.04, 32),
      new THREE.MeshStandardMaterial({ color: 0xffe4ec, roughness: 0.85 })
    );
    matMesh.position.y = 0.02;
    matMesh.receiveShadow = true;
    nakayoshiGroup.add(matMesh);

    const matRim = new THREE.Mesh(
      new THREE.TorusGeometry(3.15, 0.06, 8, 40),
      new THREE.MeshStandardMaterial({ color: 0xff8fab, roughness: 0.7 })
    );
    matRim.rotation.x = Math.PI / 2;
    matRim.position.y = 0.05;
    nakayoshiGroup.add(matRim);

    // Flower arch behind them
    const archMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.6 });
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(3.1, 0.14, 12, 32, Math.PI),
      archMat
    );
    arch.position.set(0, 0.2, -3.2);
    nakayoshiGroup.add(arch);

    const archColors = [0xff6b9d, 0xfde047, 0x93c5fd, 0xf9a8d4, 0xc4b5fd, 0xfdba74];
    for (let i = 0; i <= 12; i++) {
      const a = (i / 12) * Math.PI;
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 10, 8),
        new THREE.MeshStandardMaterial({
          color: archColors[i % archColors.length],
          roughness: 0.4,
        })
      );
      fl.position.set(Math.cos(a) * 3.1, 0.2 + Math.sin(a) * 3.1, -3.1);
      nakayoshiGroup.add(fl);
    }

    // Lush surrounding flowers and cute wooden fence posts
    const gardenFlowers = createFlowerCluster(0, 0, 5.2);
    gardenFlowers.visible = true;
    nakayoshiGroup.add(gardenFlowers);
    const outerFlowers = createFlowerCluster(0, 0, 8.2);
    outerFlowers.visible = true;
    nakayoshiGroup.add(outerFlowers);

    const fenceMat = new THREE.MeshStandardMaterial({ color: 0xfff3d6, roughness: 0.75 });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, 1.25, 0.26), fenceMat);
      post.position.set(Math.cos(a) * 11.5, 0.62, Math.sin(a) * 11.5);
      nakayoshiGroup.add(post);
      if (i % 3 === 0) {
        const tree = createTree(1.1);
        tree.position.set(Math.cos(a) * 15, 0, Math.sin(a) * 15);
        nakayoshiGroup.add(tree);
      }
    }
  }

  // =========================================================================
  // 3D STAR & HEART PARTICLE BURSTS
  // =========================================================================
  const particleGroup = new THREE.Group();
  scene.add(particleGroup);

  const spawnBurst = (
    x: number,
    y: number,
    z: number,
    colors: number[],
    count: number,
    isHeart: boolean
  ) => {
    for (let i = 0; i < count; i++) {
      const geom = isHeart
        ? new THREE.SphereGeometry(0.14, 8, 8)
        : new THREE.OctahedronGeometry(0.2);
      const mat = new THREE.MeshStandardMaterial({
        color: colors[i % colors.length],
        emissive: colors[i % colors.length],
        emissiveIntensity: 0.4,
        roughness: 0.25,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(
        x + (Math.random() - 0.5) * 0.7,
        y + Math.random() * 0.4,
        z + (Math.random() - 0.5) * 0.7
      );
      particleGroup.add(mesh);

      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 3.4;
      particles.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(angle) * speed,
          3.4 + Math.random() * 3.6,
          Math.sin(angle) * speed
        ),
        life: 0,
        maxLife: 1.1 + Math.random() * 0.6,
      });
    }
  };

  const spawnStarBurst = (x: number, y: number, z: number, count = 22) => {
    spawnBurst(x, y, z, [0xfacc15, 0xf472b6, 0x38bdf8, 0x4ade80, 0xffffff], count, false);
  };

  const spawnHeartBurst = (x: number, y: number, z: number, count = 14) => {
    spawnBurst(x, y, z, [0xff5fa2, 0xfb7185, 0xfda4af, 0xfef08a], count, true);
  };

  const unlockedBossTex = makeBadgeTexture('！', '#9333EA', '#FDE047');
  const lockedBossTex = makeBadgeTexture('🔒', '#6B21A8', '#E9D5FF');

  const markAreaSolved = (areaId: string) => {
    const spot = spots.get(areaId);
    if (!spot) return;
    spot.solved = true;
    spot.badge.material.map = solvedBadgeTex;
    spot.badge.material.needsUpdate = true;
    spot.badge.scale.set(1.55, 1.55, 1);
    (spot.ring.material as THREE.MeshBasicMaterial).color.set('#4ADE80');
    (spot.ring.material as THREE.MeshBasicMaterial).opacity = 0.45;
    spot.flowerGroup.visible = true;
    spawnStarBurst(spot.x, 1.4, spot.z, 26);
  };

  const resetAllAreas = () => {
    for (const area of AREAS) {
      const spot = spots.get(area.id);
      if (!spot) continue;
      spot.solved = false;
      spot.badge.material.map = unsolvedBadgeTex;
      spot.badge.material.needsUpdate = true;
      spot.badge.scale.set(2.15, 2.15, 1);
      (spot.ring.material as THREE.MeshBasicMaterial).color.set(area.color);
      (spot.ring.material as THREE.MeshBasicMaterial).opacity = 0.88;
      spot.flowerGroup.visible = false;
    }
    setBarrierUnlocked(false);
    setCageOpen(false);
  };

  const setBarrierUnlocked = (unlocked: boolean) => {
    barrier.visible = !unlocked;
    bossBadge.material.map = unlocked ? unlockedBossTex : lockedBossTex;
    bossBadge.material.needsUpdate = true;
    (bossRing.material as THREE.MeshBasicMaterial).color.set(
      unlocked ? '#FACC15' : '#9333EA'
    );
    if (unlocked) {
      spawnStarBurst(0, 3.0, -27.5, 36);
    }
  };

  const setCageOpen = (open: boolean) => {
    cage.visible = !open;
  };

  // Smooth collision sliding + boundary clamping
  const resolveCollision = (pos: THREE.Vector3, radius: number): boolean => {
    let hit = false;
    const limit = 37.2;
    if (pos.x < -limit) { pos.x = -limit; hit = true; }
    if (pos.x > limit) { pos.x = limit; hit = true; }
    if (pos.z < -limit) { pos.z = -limit; hit = true; }
    if (pos.z > limit) { pos.z = limit; hit = true; }

    for (const box of colliders) {
      const closestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        hit = true;
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          // Inside box fallback: push out along nearest edge
          const penL = Math.abs(pos.x - box.minX);
          const penR = Math.abs(box.maxX - pos.x);
          const penT = Math.abs(pos.z - box.minZ);
          const penB = Math.abs(box.maxZ - pos.z);
          const m = Math.min(penL, penR, penT, penB);
          if (m === penL) pos.x = box.minX - radius;
          else if (m === penR) pos.x = box.maxX + radius;
          else if (m === penT) pos.z = box.minZ - radius;
          else pos.z = box.maxZ + radius;
        }
      }
    }
    return hit;
  };

  const update = (
    dt: number,
    time: number,
    playerPos: THREE.Vector3,
    targetPos: THREE.Vector3 | null
  ) => {
    // Rotate fountain star
    starTop.rotation.y = time * 1.4;

    // Pulse spot rings & float badges
    for (const spot of spots.values()) {
      const pulse = 1 + Math.sin(time * 4.2) * (spot.solved ? 0.04 : 0.12);
      spot.ring.scale.set(pulse, pulse, 1);
      spot.badge.position.y = (spot.solved ? 2.6 : 3.2) + Math.sin(time * 3.5 + spot.x) * 0.25;
    }

    // Boss barrier shimmer & boss badge float
    if (barrier.visible) {
      barrier.rotation.y = time * 0.45;
      (barrier.material as THREE.MeshStandardMaterial).opacity =
        0.34 + Math.sin(time * 3.2) * 0.1;
    }
    const bossPulse = 1 + Math.sin(time * 4.8) * 0.12;
    bossRing.scale.set(bossPulse, bossPulse, 1);
    bossBadge.position.y = 3.6 + Math.sin(time * 3.5) * 0.28;

    // Tap target ring animation
    if (targetPos && townGroup.visible) {
      tapRing.visible = true;
      tapRing.position.set(targetPos.x, 0.09, targetPos.z);
      const s = 0.85 + Math.sin(time * 9) * 0.22;
      tapRing.scale.set(s, s, 1);
    } else {
      tapRing.visible = false;
    }

    // Sparkle guide arrow pointing to nearest unsolved area or Boss Hideout
    if (townGroup.visible) {
      let nearestX: number | null = null;
      let nearestZ: number | null = null;
      let bestDist = Infinity;

      for (const spot of spots.values()) {
        if (spot.solved) continue;
        const d = Math.hypot(spot.x - playerPos.x, spot.z - playerPos.z);
        if (d < bestDist) {
          bestDist = d;
          nearestX = spot.x;
          nearestZ = spot.z;
        }
      }
      if (nearestX === null) {
        nearestX = BOSS_HIDEOUT.spotX;
        nearestZ = BOSS_HIDEOUT.spotZ;
        bestDist = Math.hypot(nearestX - playerPos.x, nearestZ - playerPos.z);
      }

      if (bestDist > 2.8) {
        guideArrow.visible = true;
        guideArrow.position.set(playerPos.x, 0.05 + Math.sin(time * 6) * 0.06, playerPos.z);
        guideArrow.rotation.y = Math.atan2(nearestX - playerPos.x, nearestZ - playerPos.z);
      } else {
        guideArrow.visible = false;
      }
    } else {
      guideArrow.visible = false;
    }

    // Update 3D particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        particleGroup.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
        particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 9.2 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += dt * 5;
      p.mesh.rotation.y += dt * 6;
      const s = 1 - p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.01, s));
    }
  };

  return {
    townGroup,
    nakayoshiGroup,
    groundMesh,
    colliders,
    spots,
    bossSpot: {
      ring: bossRing,
      badge: bossBadge,
      hitMesh: bossHit,
      barrier,
      cage,
    },
    tapRing,
    guideArrow,
    clickableObjects,
    spawnStarBurst,
    spawnHeartBurst,
    markAreaSolved,
    resetAllAreas,
    setBarrierUnlocked,
    setCageOpen,
    update,
    resolveCollision,
  };
}
