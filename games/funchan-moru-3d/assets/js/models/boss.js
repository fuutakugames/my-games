import * as THREE from '../../vendor/three.module.min.js';
export function createBoss() {
    const group = new THREE.Group();
    group.name = 'WaruwaruBoss';
    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);
    const suitMat = new THREE.MeshStandardMaterial({
        color: 0x2a1d3d,
        roughness: 0.7
    });
    const capeMat = new THREE.MeshStandardMaterial({
        color: 0x7c3aed,
        roughness: 0.55,
        side: THREE.DoubleSide
    });
    const capeInnerMat = new THREE.MeshStandardMaterial({
        color: 0xc084fc,
        roughness: 0.6,
        side: THREE.DoubleSide
    });
    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        metalness: 0.5,
        roughness: 0.3
    });
    const skinMat = new THREE.MeshStandardMaterial({
        color: 0xf1c7a6,
        roughness: 0.65
    });
    const hatMat = new THREE.MeshStandardMaterial({
        color: 0x181322,
        roughness: 0.5
    });
    const maskMat = new THREE.MeshStandardMaterial({
        color: 0x1f1235,
        roughness: 0.4
    });
    const whiteMat = new THREE.MeshBasicMaterial({
        color: 0xffffff
    });
    const blackMat = new THREE.MeshBasicMaterial({
        color: 0x111111
    });
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.92, 20), suitMat);
    torso.position.set(0, 0.92, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.41, 0.1, 20), goldMat);
    belt.position.set(0, 0.62, 0);
    bodyGroup.add(belt);
    const capeGeom = new THREE.ConeGeometry(0.68, 1.25, 16, 1, true, Math.PI * 0.65, Math.PI * 1.7);
    const cape = new THREE.Mesh(capeGeom, capeMat);
    cape.position.set(0, 0.85, -0.05);
    cape.castShadow = true;
    bodyGroup.add(cape);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.22, 16, 1, true, Math.PI * 0.65, Math.PI * 1.7), capeInnerMat);
    collar.position.set(0, 1.46, -0.02);
    bodyGroup.add(collar);
    const clasp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), goldMat);
    clasp.position.set(0, 1.32, 0.31);
    bodyGroup.add(clasp);
    for (const side of [
        -1,
        1
    ]){
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.46, 14), suitMat);
        leg.position.set(side * 0.16, 0.26, 0);
        bodyGroup.add(leg);
        const boot = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.26), hatMat);
        boot.position.set(side * 0.16, 0.065, 0.04);
        bodyGroup.add(boot);
    }
    const leftArm = new THREE.Group();
    leftArm.position.set(0.39, 1.26, 0);
    const armMeshL = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.56, 14), suitMat);
    armMeshL.position.set(0.06, -0.24, 0);
    armMeshL.rotation.z = 0.25;
    const gloveL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), whiteMat);
    gloveL.position.set(0.12, -0.52, 0);
    leftArm.add(armMeshL, gloveL);
    bodyGroup.add(leftArm);
    const rightArm = new THREE.Group();
    rightArm.position.set(-0.39, 1.26, 0);
    const armMeshR = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.56, 14), suitMat);
    armMeshR.position.set(-0.06, -0.24, 0);
    armMeshR.rotation.z = -0.25;
    const gloveR = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), whiteMat);
    gloveR.position.set(-0.12, -0.52, 0);
    rightArm.add(armMeshR, gloveR);
    bodyGroup.add(rightArm);
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.72, 0);
    bodyGroup.add(headGroup);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), skinMat);
    head.castShadow = true;
    headGroup.add(head);
    const mask = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.16, 0.16), maskMat);
    mask.position.set(0, 0.04, 0.26);
    headGroup.add(mask);
    for (const side of [
        -1,
        1
    ]){
        const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), whiteMat);
        eyeW.scale.set(1.1, 0.85, 0.5);
        eyeW.position.set(side * 0.12, 0.04, 0.34);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), blackMat);
        pupil.position.set(side * 0.12, 0.04, 0.365);
        headGroup.add(eyeW, pupil);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshStandardMaterial({
        color: 0xe8998d,
        roughness: 0.5
    }));
    nose.position.set(0, -0.04, 0.35);
    headGroup.add(nose);
    for (const side of [
        -1,
        1
    ]){
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, -0.11, 0.33),
            new THREE.Vector3(side * 0.12, -0.13, 0.34),
            new THREE.Vector3(side * 0.22, -0.08, 0.30)
        ]);
        const stache = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.024, 8, false), hatMat);
        headGroup.add(stache);
    }
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0, 0.26, 0);
    hatGroup.rotation.z = -0.08;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.05, 24), hatMat);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.52, 24), hatMat);
    crown.position.y = 0.28;
    crown.castShadow = true;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.28, 0.11, 24), capeMat);
    ribbon.position.y = 0.09;
    const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.075), goldMat);
    badge.position.set(0, 0.14, 0.29);
    hatGroup.add(brim, crown, ribbon, badge);
    headGroup.add(hatGroup);
    let t = 0;
    const update = (dt, state)=>{
        t += dt;
        if (state === 'taunt') {
            bodyGroup.position.y = Math.abs(Math.sin(t * 7)) * 0.15;
            bodyGroup.rotation.z = Math.sin(t * 7) * 0.08;
            leftArm.rotation.x = -2.2 + Math.sin(t * 10) * 0.35;
            rightArm.rotation.x = -2.2 - Math.sin(t * 10) * 0.35;
            headGroup.rotation.y = Math.sin(t * 4) * 0.25;
            hatGroup.position.y = 0.26 + Math.abs(Math.sin(t * 7)) * 0.08;
        } else if (state === 'shocked') {
            bodyGroup.position.y = Math.abs(Math.sin(t * 16)) * 0.22;
            bodyGroup.rotation.z = Math.sin(t * 24) * 0.14;
            leftArm.rotation.x = -2.8;
            rightArm.rotation.x = -2.8;
            hatGroup.position.y = 0.38 + Math.sin(t * 18) * 0.08;
        } else if (state === 'defeated') {
            bodyGroup.rotation.y += dt * 5;
            bodyGroup.position.y = 0;
            bodyGroup.rotation.z = Math.sin(t * 5) * 0.22;
            leftArm.rotation.x = 0.3;
            rightArm.rotation.x = 0.3;
            hatGroup.position.y = 0.26;
        } else {
            bodyGroup.position.y = Math.sin(t * 2.5) * 0.04;
            bodyGroup.rotation.z = Math.sin(t * 1.4) * 0.04;
            leftArm.rotation.x = -0.35 + Math.sin(t * 2.5) * 0.12;
            rightArm.rotation.x = -0.35 - Math.sin(t * 2.5) * 0.12;
            headGroup.rotation.y = Math.sin(t * 1.2) * 0.22;
            hatGroup.position.y = 0.26;
        }
    };
    return {
        group,
        bodyGroup,
        update
    };
}
