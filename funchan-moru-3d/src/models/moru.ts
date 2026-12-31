import * as THREE from 'three';
import type { AccessoryId } from '../data/gameData';

export type MoruAnimState = 'idle' | 'trapped' | 'happy' | 'eat' | 'dance';

export interface MoruRig {
  group: THREE.Group;
  bodyGroup: THREE.Group;
  accessoryNodes: Record<AccessoryId, THREE.Object3D>;
  treatHolder: THREE.Group;
  setAccessories: (equipped: AccessoryId[]) => void;
  showTreat: (colorHex: string | null) => void;
  update: (dt: number, state: MoruAnimState) => void;
}

/**
 * Generates cream & brown spotted fur CanvasTexture for Moru-chan the guinea pig.
 */
function createMoruFurTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm cream base
  ctx.fillStyle = '#FFF5DF';
  ctx.fillRect(0, 0, 512, 512);

  // Cute warm caramel/chestnut patches
  const drawPatch = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    rot: number,
    color: string
  ) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawPatch(135, 190, 92, 68, 0.3, '#A86737');
  drawPatch(385, 225, 86, 72, -0.25, '#9A5A2E');
  drawPatch(255, 360, 110, 62, 0.1, '#B87A48');
  drawPatch(90, 340, 54, 48, 0.4, '#C68A55');
  drawPatch(430, 355, 55, 45, -0.2, '#8F5127');

  // Fine soft fur strokes
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 320; i++) {
    const x = (i * 53) % 512;
    const y = (i * 97) % 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 8, y + 3);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMoru(): MoruRig {
  const group = new THREE.Group();
  group.name = 'MoruChan';

  const bodyGroup = new THREE.Group();
  group.add(bodyGroup);

  const furMat = new THREE.MeshStandardMaterial({
    map: createMoruFurTexture(),
    roughness: 0.85,
  });

  const brownMat = new THREE.MeshStandardMaterial({
    color: 0x9e5e32,
    roughness: 0.82,
  });

  const pinkMat = new THREE.MeshStandardMaterial({
    color: 0xf9a8b8,
    roughness: 0.55,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x161212,
    roughness: 0.08,
    metalness: 0.1,
  });

  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // Plump potato-shaped guinea pig body
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 22), furMat);
  body.scale.set(0.95, 0.82, 1.32);
  body.position.set(0, 0.32, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  bodyGroup.add(body);

  // Cute round head blended smoothly into front of body
  const head = new THREE.Group();
  head.position.set(0, 0.38, 0.32);
  bodyGroup.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.27, 26, 20), furMat);
  headMesh.scale.set(1.06, 0.94, 1.05);
  headMesh.castShadow = true;
  head.add(headMesh);

  // Fluffy cheeks
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), furMat);
  cheekL.position.set(0.15, -0.05, 0.13);
  const cheekR = cheekL.clone();
  cheekR.position.x = -0.15;
  head.add(cheekL, cheekR);

  // Floppy round guinea pig ears
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), brownMat);
  earL.scale.set(0.45, 0.95, 0.82);
  earL.position.set(0.22, 0.14, 0.02);
  earL.rotation.z = -0.55;
  earL.rotation.y = 0.2;
  const earR = earL.clone();
  earR.position.x = -0.22;
  earR.rotation.z = 0.55;
  earR.rotation.y = -0.2;
  head.add(earL, earR);

  // Big shiny bead eyes with white highlights
  const buildEye = (side: -1 | 1) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.145, 0.045, 0.215);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.048, 14, 12), eyeMat);
    eyeGroup.add(pupil);

    const shine1 = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), whiteMat);
    shine1.position.set(-0.014, 0.018, 0.04);
    eyeGroup.add(shine1);

    const shine2 = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), whiteMat);
    shine2.position.set(0.015, -0.014, 0.042);
    eyeGroup.add(shine2);

    head.add(eyeGroup);
  };
  buildEye(-1);
  buildEye(1);

  // Cute pink nose & soft blush
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), pinkMat);
  nose.scale.set(1.2, 0.85, 0.7);
  nose.position.set(0, -0.025, 0.275);
  head.add(nose);

  const blushMat = new THREE.MeshBasicMaterial({
    color: 0xff9eb5,
    transparent: true,
    opacity: 0.45,
  });
  const blushL = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14), blushMat);
  blushL.position.set(0.18, -0.03, 0.22);
  blushL.rotation.y = 0.55;
  const blushR = blushL.clone();
  blushR.position.x = -0.18;
  blushR.rotation.y = -0.55;
  head.add(blushL, blushR);

  // 4 little pink paws
  const pawPositions: [number, number, number][] = [
    [-0.17, 0.055, 0.24],
    [0.17, 0.055, 0.24],
    [-0.19, 0.055, -0.22],
    [0.19, 0.055, -0.22],
  ];
  for (const [px, py, pz] of pawPositions) {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 10), pinkMat);
    paw.scale.set(0.95, 0.65, 1.25);
    paw.position.set(px, py, pz);
    bodyGroup.add(paw);
  }

  // =========================================================================
  // 3D DRESS-UP ACCESSORIES ON HEAD
  // =========================================================================
  // 1. Pink Ribbon
  const ribbonGroup = new THREE.Group();
  ribbonGroup.position.set(0, 0.27, 0.04);
  const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xff5fa2, roughness: 0.35 });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), ribbonMat);
  ribbonGroup.add(knot);
  const wingGeo = new THREE.SphereGeometry(0.085, 14, 12);
  wingGeo.scale(1.25, 0.72, 0.45);
  const wingL = new THREE.Mesh(wingGeo, ribbonMat);
  wingL.position.set(0.095, 0.02, 0);
  wingL.rotation.z = 0.24;
  const wingR = new THREE.Mesh(wingGeo, ribbonMat);
  wingR.position.set(-0.095, 0.02, 0);
  wingR.rotation.z = -0.24;
  ribbonGroup.add(wingL, wingR);
  ribbonGroup.visible = false;
  head.add(ribbonGroup);

  // 2. Flower Crown
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 0.22, 0.02);
  const vine = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.02, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 })
  );
  vine.rotation.x = Math.PI / 2;
  crownGroup.add(vine);
  const flowerColors = [0xff6b9d, 0xfde047, 0x93c5fd, 0xf9a8d4, 0xfdba74, 0xc4b5fd];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 10),
      new THREE.MeshStandardMaterial({
        color: flowerColors[i % flowerColors.length],
        roughness: 0.4,
      })
    );
    f.position.set(Math.cos(angle) * 0.185, 0.02, Math.sin(angle) * 0.185);
    crownGroup.add(f);
  }
  crownGroup.visible = false;
  head.add(crownGroup);

  // 3. Mini Tiara
  const tiaraGroup = new THREE.Group();
  tiaraGroup.position.set(0, 0.25, 0.07);
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.65,
    roughness: 0.22,
  });
  const gemMat = new THREE.MeshStandardMaterial({
    color: 0xec4899,
    emissive: 0x831843,
    emissiveIntensity: 0.35,
    roughness: 0.15,
  });
  const tiaraBase = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.016, 10, 24, Math.PI),
    goldMat
  );
  tiaraBase.rotation.x = Math.PI / 2;
  tiaraBase.rotation.z = Math.PI;
  tiaraGroup.add(tiaraBase);
  for (let i = -1; i <= 1; i++) {
    const h = i === 0 ? 0.11 : 0.07;
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.026, h, 8), goldMat);
    spike.position.set(i * 0.065, h * 0.5, 0.095 - Math.abs(i) * 0.025);
    tiaraGroup.add(spike);
  }
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028), gemMat);
  gem.position.set(0, 0.075, 0.115);
  tiaraGroup.add(gem);
  tiaraGroup.visible = false;
  head.add(tiaraGroup);

  // 4. Star Glasses
  const glassesGroup = new THREE.Group();
  glassesGroup.position.set(0, 0.05, 0.265);
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.4,
    roughness: 0.25,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.45,
    roughness: 0.1,
  });
  for (const side of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.014, 8, 5), frameMat);
    rim.position.set(side * 0.125, 0, 0);
    rim.rotation.z = Math.PI / 10;
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.058, 5), lensMat);
    lens.position.set(side * 0.125, 0, -0.002);
    lens.rotation.z = Math.PI / 10;
    glassesGroup.add(rim, lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.018), frameMat);
  glassesGroup.add(bridge);
  glassesGroup.visible = false;
  head.add(glassesGroup);

  const accessoryNodes: Record<AccessoryId, THREE.Object3D> = {
    pink_ribbon: ribbonGroup,
    flower_crown: crownGroup,
    mini_tiara: tiaraGroup,
    star_glasses: glassesGroup,
  };

  // Treat holder in front of Moru's mouth for mogu-mogu animation
  const treatHolder = new THREE.Group();
  treatHolder.position.set(0, 0.22, 0.66);
  bodyGroup.add(treatHolder);

  const setAccessories = (equipped: AccessoryId[]) => {
    (Object.keys(accessoryNodes) as AccessoryId[]).forEach((id) => {
      accessoryNodes[id].visible = equipped.includes(id);
    });
  };

  const showTreat = (colorHex: string | null) => {
    while (treatHolder.children.length > 0) {
      treatHolder.remove(treatHolder.children[0]);
    }
    if (!colorHex) return;
    const treatMesh = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11, 1),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
    );
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.05, 0.1, 6),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
    );
    leaf.position.set(0, 0.11, 0);
    treatHolder.add(treatMesh, leaf);
  };

  let t = 0;
  const update = (dt: number, state: MoruAnimState) => {
    t += dt;
    if (state === 'trapped') {
      bodyGroup.position.y = 0;
      bodyGroup.position.x = Math.sin(t * 28) * 0.018;
      bodyGroup.rotation.z = Math.sin(t * 14) * 0.04;
      bodyGroup.rotation.y = Math.sin(t * 2) * 0.25;
      head.rotation.x = 0.12;
      bodyGroup.scale.set(1, 1, 1);
    } else if (state === 'happy') {
      const hop = Math.abs(Math.sin(t * 9)) * 0.34;
      bodyGroup.position.y = hop;
      bodyGroup.position.x = 0;
      bodyGroup.rotation.z = Math.sin(t * 4.5) * 0.15;
      bodyGroup.rotation.y = Math.sin(t * 3) * 0.35;
      const squash = hop < 0.06 ? 1.12 : 0.94;
      bodyGroup.scale.set(squash, 1 / squash, squash);
      head.rotation.x = -0.15;
    } else if (state === 'eat') {
      const chew = Math.sin(t * 18);
      bodyGroup.position.y = Math.abs(chew) * 0.04;
      bodyGroup.position.x = 0;
      bodyGroup.rotation.z = 0;
      head.rotation.x = 0.16 + chew * 0.08;
      bodyGroup.scale.set(1 + chew * 0.03, 1 - chew * 0.03, 1);
      treatHolder.rotation.y = t * 3;
      const shrink = 0.72 + Math.abs(Math.sin(t * 5)) * 0.3;
      treatHolder.scale.setScalar(shrink);
    } else if (state === 'dance') {
      const hop = Math.abs(Math.sin(t * 7.2)) * 0.28;
      bodyGroup.position.y = hop;
      bodyGroup.position.x = 0;
      bodyGroup.rotation.y = t * 3.6;
      bodyGroup.rotation.z = Math.sin(t * 7.2) * 0.18;
      bodyGroup.scale.set(1, 1, 1);
      head.rotation.x = -0.1;
    } else {
      bodyGroup.position.y = Math.sin(t * 3.2) * 0.02;
      bodyGroup.position.x = 0;
      bodyGroup.rotation.z = Math.sin(t * 1.6) * 0.03;
      bodyGroup.rotation.y = Math.sin(t * 1.1) * 0.18;
      bodyGroup.scale.set(1, 1 + Math.sin(t * 3.2) * 0.02, 1);
      head.rotation.x = Math.sin(t * 2.1) * 0.05;
    }
  };

  return {
    group,
    bodyGroup,
    accessoryNodes,
    treatHolder,
    setAccessories,
    showTreat,
    update,
  };
}
