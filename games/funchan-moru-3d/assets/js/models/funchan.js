import * as THREE from '../../vendor/three.module.min.js';
function createFunchanFaceTextures() {
    const W = 2048;
    const H = 1024;
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = W;
    colorCanvas.height = H;
    const ctx = colorCanvas.getContext('2d');
    const roughCanvas = document.createElement('canvas');
    roughCanvas.width = W;
    roughCanvas.height = H;
    const rctx = roughCanvas.getContext('2d');
    ctx.fillStyle = '#F5CCB2';
    ctx.fillRect(0, 0, W, H);
    rctx.fillStyle = 'rgb(158,158,158)';
    rctx.fillRect(0, 0, W, H);
    const cx = W * 0.25;
    const cy = H * 0.5;
    const faceGlow = ctx.createRadialGradient(cx, cy + 16, 20, cx, cy + 20, 260);
    faceGlow.addColorStop(0, 'rgba(255, 224, 204, 0.42)');
    faceGlow.addColorStop(0.65, 'rgba(245, 204, 178, 0.0)');
    faceGlow.addColorStop(1, 'rgba(218, 162, 134, 0.28)');
    ctx.fillStyle = faceGlow;
    ctx.fillRect(cx - 320, cy - 280, 640, 560);
    const chinShade = ctx.createRadialGradient(cx, cy + 225, 10, cx, cy + 225, 150);
    chinShade.addColorStop(0, 'rgba(209, 146, 118, 0.28)');
    chinShade.addColorStop(1, 'rgba(209, 146, 118, 0.0)');
    ctx.fillStyle = chinShade;
    ctx.fillRect(cx - 180, cy + 90, 360, 220);
    const drawBlush = (bx, by)=>{
        const grad = ctx.createRadialGradient(bx, by, 8, bx, by, 92);
        grad.addColorStop(0, 'rgba(244, 134, 124, 0.46)');
        grad.addColorStop(0.55, 'rgba(246, 154, 140, 0.22)');
        grad.addColorStop(1, 'rgba(246, 154, 140, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(bx, by, 92, 62, 0, 0, Math.PI * 2);
        ctx.fill();
    };
    drawBlush(cx - 152, cy + 78);
    drawBlush(cx + 152, cy + 78);
    const noseShade = ctx.createRadialGradient(cx, cy + 76, 4, cx, cy + 76, 34);
    noseShade.addColorStop(0, 'rgba(196, 132, 104, 0.22)');
    noseShade.addColorStop(1, 'rgba(196, 132, 104, 0)');
    ctx.fillStyle = noseShade;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 76, 30, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    const drawEye = (side)=>{
        const ex = cx + side * 120;
        const ey = cy + 6;
        const rx = 64;
        const ry = 44;
        ctx.save();
        const lidShade = ctx.createRadialGradient(ex, ey - 10, 12, ex, ey, 78);
        lidShade.addColorStop(0, 'rgba(182, 126, 104, 0.24)');
        lidShade.addColorStop(1, 'rgba(182, 126, 104, 0)');
        ctx.fillStyle = lidShade;
        ctx.beginPath();
        ctx.ellipse(ex, ey - 8, 76, 54, 0, 0, Math.PI * 2);
        ctx.fill();
        const traceAlmond = (target)=>{
            target.beginPath();
            const innerX = ex - side * rx;
            const outerX = ex + side * rx;
            target.moveTo(innerX, ey + 6);
            target.bezierCurveTo(ex - side * (rx * 0.48), ey - ry * 1.18, ex + side * (rx * 0.56), ey - ry * 1.08, outerX, ey + 1);
            target.bezierCurveTo(ex + side * (rx * 0.54), ey + ry * 0.98, ex - side * (rx * 0.42), ey + ry * 0.98, innerX, ey + 6);
            target.closePath();
        };
        rctx.save();
        traceAlmond(rctx);
        rctx.fillStyle = 'rgb(24,24,24)';
        rctx.fill();
        rctx.restore();
        ctx.save();
        traceAlmond(ctx);
        ctx.clip();
        const scleraGrad = ctx.createLinearGradient(ex, ey - ry, ex, ey + ry);
        scleraGrad.addColorStop(0, '#DCD6D4');
        scleraGrad.addColorStop(0.26, '#FAF8F7');
        scleraGrad.addColorStop(0.85, '#FFFDFC');
        scleraGrad.addColorStop(1, '#E8DFDC');
        ctx.fillStyle = scleraGrad;
        ctx.fillRect(ex - rx - 8, ey - ry - 8, (rx + 8) * 2, (ry + 8) * 2);
        ctx.fillStyle = 'rgba(222, 146, 136, 0.55)';
        ctx.beginPath();
        ctx.arc(ex - side * (rx - 6), ey + 6, 10, 0, Math.PI * 2);
        ctx.fill();
        const irisX = ex - side * 3;
        const irisY = ey + 2;
        const irisR = 39.5;
        const irisGrad = ctx.createRadialGradient(irisX, irisY + 8, 6, irisX, irisY, irisR);
        irisGrad.addColorStop(0, '#120C0A');
        irisGrad.addColorStop(0.45, '#1D1411');
        irisGrad.addColorStop(0.76, '#3B271F');
        irisGrad.addColorStop(0.92, '#281A15');
        irisGrad.addColorStop(1, '#110B09');
        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.arc(irisX, irisY, irisR, 0, Math.PI * 2);
        ctx.fill();
        const bounceGrad = ctx.createRadialGradient(irisX, irisY + 18, 3, irisX, irisY + 18, 19);
        bounceGrad.addColorStop(0, 'rgba(134, 90, 66, 0.55)');
        bounceGrad.addColorStop(1, 'rgba(134, 90, 66, 0)');
        ctx.fillStyle = bounceGrad;
        ctx.beginPath();
        ctx.arc(irisX, irisY + 18, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#090605';
        ctx.beginPath();
        ctx.arc(irisX, irisY + 1, 19, 0, Math.PI * 2);
        ctx.fill();
        const topShadow = ctx.createLinearGradient(ex, ey - ry, ex, ey - 6);
        topShadow.addColorStop(0, 'rgba(20, 12, 10, 0.52)');
        topShadow.addColorStop(1, 'rgba(20, 12, 10, 0)');
        ctx.fillStyle = topShadow;
        ctx.fillRect(ex - rx, ey - ry, rx * 2, ry);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
        ctx.beginPath();
        ctx.ellipse(irisX - 13, irisY - 12, 10.5, 8.8, -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.arc(irisX + 13.5, irisY + 12, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#1B1311';
        ctx.lineWidth = 7.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - side * (rx + 1), ey + 5);
        ctx.bezierCurveTo(ex - side * (rx * 0.45), ey - ry * 1.2, ex + side * (rx * 0.58), ey - ry * 1.08, ex + side * (rx + 5), ey - 1);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(135, 88, 72, 0.38)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(ex - side * (rx * 0.82), ey + 11);
        ctx.bezierCurveTo(ex - side * (rx * 0.3), ey + ry * 0.98, ex + side * (rx * 0.45), ey + ry * 0.94, ex + side * (rx * 0.95), ey + 5);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(148, 94, 74, 0.52)';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - side * (rx * 0.72), ey - ry * 0.62);
        ctx.bezierCurveTo(ex - side * (rx * 0.25), ey - ry * 1.54, ex + side * (rx * 0.48), ey - ry * 1.46, ex + side * (rx * 0.92), ey - ry * 0.52);
        ctx.stroke();
        ctx.strokeStyle = '#33241D';
        ctx.lineWidth = 11.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - side * (rx * 0.88), ey - 76);
        ctx.quadraticCurveTo(ex + side * 4, ey - 96, ex + side * (rx * 0.92), ey - 74);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(51, 36, 29, 0.28)';
        ctx.lineWidth = 16;
        ctx.beginPath();
        ctx.moveTo(ex - side * (rx * 0.82), ey - 76);
        ctx.quadraticCurveTo(ex + side * 4, ey - 95, ex + side * (rx * 0.84), ey - 74);
        ctx.stroke();
        ctx.restore();
    };
    drawEye(-1);
    drawEye(1);
    const my = cy + 128;
    ctx.fillStyle = 'rgba(226, 126, 114, 0.72)';
    ctx.beginPath();
    ctx.moveTo(cx - 64, my - 3);
    ctx.quadraticCurveTo(cx - 18, my - 15, cx, my - 9);
    ctx.quadraticCurveTo(cx + 18, my - 15, cx + 64, my - 3);
    ctx.quadraticCurveTo(cx, my + 14, cx - 64, my - 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(236, 140, 126, 0.76)';
    ctx.beginPath();
    ctx.moveTo(cx - 52, my + 4);
    ctx.quadraticCurveTo(cx, my + 28, cx + 52, my + 4);
    ctx.quadraticCurveTo(cx, my + 11, cx - 52, my + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 228, 220, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, my + 12, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9D4D45';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 70, my - 7);
    ctx.bezierCurveTo(cx - 32, my + 14, cx + 32, my + 14, cx + 70, my - 7);
    ctx.stroke();
    ctx.fillStyle = 'rgba(182, 118, 98, 0.25)';
    ctx.beginPath();
    ctx.arc(cx - 72, my - 8, 5.5, 0, Math.PI * 2);
    ctx.arc(cx + 72, my - 8, 5.5, 0, Math.PI * 2);
    ctx.fill();
    rctx.fillStyle = 'rgb(95,95,95)';
    rctx.beginPath();
    rctx.ellipse(cx, my + 5, 52, 18, 0, 0, Math.PI * 2);
    rctx.fill();
    const colorMap = new THREE.CanvasTexture(colorCanvas);
    colorMap.colorSpace = THREE.SRGBColorSpace;
    colorMap.anisotropy = 8;
    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.anisotropy = 4;
    return {
        colorMap,
        roughnessMap
    };
}
function createHairTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#1E1918';
    ctx.fillRect(0, 0, 512, 512);
    for(let i = 0; i < 420; i++){
        const x = i / 420 * 512;
        const bright = i * 37 % 19;
        ctx.strokeStyle = bright > 14 ? 'rgba(72, 60, 55, 0.42)' : bright < 5 ? 'rgba(14, 10, 10, 0.5)' : 'rgba(42, 34, 32, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + Math.sin(i * 0.5) * 2.5, 512);
        ctx.stroke();
    }
    const sheen = ctx.createLinearGradient(0, 120, 0, 260);
    sheen.addColorStop(0, 'rgba(110, 92, 86, 0)');
    sheen.addColorStop(0.5, 'rgba(110, 92, 86, 0.24)');
    sheen.addColorStop(1, 'rgba(110, 92, 86, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 120, 512, 140);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
}
function createCatSweatshirtTexture() {
    const S = 1024;
    const canvas = document.createElement('canvas');
    canvas.width = S;
    canvas.height = S;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#19191E';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = 'rgba(255,255,255,0.018)';
    for(let y = 0; y < S; y += 6){
        ctx.fillRect(0, y, S, 2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 3;
    for(let x = 0; x < S; x += 12){
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 65);
        ctx.moveTo(x, S - 90);
        ctx.lineTo(x, S);
        ctx.stroke();
    }
    const cx = S * 0.5;
    const cy = S * 0.44;
    const scaleX = 0.72;
    const scaleY = 1.02;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX, scaleY);
    const white = '#F4F3EE';
    const black = '#16161B';
    const drawCatEar = (side)=>{
        ctx.save();
        ctx.translate(side * 124, -124);
        ctx.rotate(side * 0.34);
        ctx.strokeStyle = white;
        ctx.lineWidth = 9;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-48, 36);
        ctx.quadraticCurveTo(-40, -18, 0, -52);
        ctx.quadraticCurveTo(40, -18, 48, 36);
        ctx.stroke();
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.moveTo(-30, 26);
        ctx.quadraticCurveTo(-24, -10, 0, -32);
        ctx.quadraticCurveTo(24, -10, 30, 26);
        ctx.quadraticCurveTo(0, 32, -30, 26);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    };
    drawCatEar(-1);
    drawCatEar(1);
    const drawCatEye = (side)=>{
        const ex = side * 78;
        const ey = 10;
        ctx.fillStyle = white;
        ctx.beginPath();
        ctx.ellipse(ex, ey, 43, 55, side * -0.06, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = black;
        ctx.beginPath();
        ctx.ellipse(ex + side * 2, ey + 2, 13.5, 38, 0, 0, Math.PI * 2);
        ctx.fill();
    };
    drawCatEye(-1);
    drawCatEye(1);
    ctx.fillStyle = white;
    ctx.beginPath();
    ctx.moveTo(-16, 46);
    ctx.quadraticCurveTo(0, 40, 16, 46);
    ctx.quadraticCurveTo(14, 62, 0, 68);
    ctx.quadraticCurveTo(-14, 62, -16, 46);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = white;
    ctx.lineWidth = 7.5;
    ctx.lineCap = 'round';
    const drawWhiskers = (side)=>{
        const x0 = side * 120;
        ctx.beginPath();
        ctx.moveTo(x0, 56);
        ctx.quadraticCurveTo(x0 + side * 34, 52, x0 + side * 68, 48);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x0 + side * 2, 74);
        ctx.quadraticCurveTo(x0 + side * 38, 76, x0 + side * 74, 82);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x0 - side * 2, 92);
        ctx.quadraticCurveTo(x0 + side * 34, 102, x0 + side * 68, 114);
        ctx.stroke();
    };
    drawWhiskers(-1);
    drawWhiskers(1);
    ctx.restore();
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
}
function createHairStrand(points, radiusStart, radiusMid, radiusEnd, material, tubularSegments = 18, radialSegments = 8) {
    const curve = new THREE.CatmullRomCurve3(points);
    const geom = new THREE.TubeGeometry(curve, tubularSegments, 1, radialSegments, false);
    const pos = geom.attributes.position;
    const ringCount = tubularSegments + 1;
    const vertsPerRing = radialSegments + 1;
    for(let i = 0; i < ringCount; i++){
        const t = i / tubularSegments;
        const center = curve.getPointAt(t);
        const r = (1 - t) * (1 - t) * radiusStart + 2 * (1 - t) * t * radiusMid + t * t * radiusEnd;
        for(let j = 0; j < vertsPerRing; j++){
            const idx = i * vertsPerRing + j;
            const vx = pos.getX(idx) - center.x;
            const vy = pos.getY(idx) - center.y;
            const vz = pos.getZ(idx) - center.z;
            pos.setXYZ(idx, center.x + vx * r, center.y + vy * r, center.z + vz * r);
        }
    }
    geom.computeVertexNormals();
    const mesh = new THREE.Mesh(geom, material);
    mesh.castShadow = true;
    return mesh;
}
export function createFunchan() {
    const group = new THREE.Group();
    group.name = 'Funchan';
    const bodyGroup = new THREE.Group();
    group.add(bodyGroup);
    const skinMat = new THREE.MeshStandardMaterial({
        color: 0xf5ccb2,
        roughness: 0.62,
        metalness: 0.0
    });
    const sweatshirtPlainMat = new THREE.MeshStandardMaterial({
        color: 0x19191e,
        roughness: 0.85,
        metalness: 0.02
    });
    const sweatshirtRibMat = new THREE.MeshStandardMaterial({
        color: 0x141418,
        roughness: 0.9,
        metalness: 0.02
    });
    const catSweatshirtMat = new THREE.MeshStandardMaterial({
        map: createCatSweatshirtTexture(),
        roughness: 0.84,
        metalness: 0.02
    });
    const denimMat = new THREE.MeshStandardMaterial({
        color: 0x2b4570,
        roughness: 0.82,
        metalness: 0.04
    });
    const sneakerWhiteMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.45
    });
    const sneakerPinkMat = new THREE.MeshStandardMaterial({
        color: 0xf472b6,
        roughness: 0.42
    });
    const hairTex = createHairTexture();
    const hairMat = new THREE.MeshStandardMaterial({
        map: hairTex,
        color: 0xffffff,
        roughness: 0.34,
        metalness: 0.08
    });
    const torsoProfile = [
        new THREE.Vector2(0.0, 0.72),
        new THREE.Vector2(0.25, 0.72),
        new THREE.Vector2(0.275, 0.79),
        new THREE.Vector2(0.26, 1.02),
        new THREE.Vector2(0.245, 1.24),
        new THREE.Vector2(0.22, 1.34),
        new THREE.Vector2(0.115, 1.37),
        new THREE.Vector2(0.0, 1.37)
    ];
    const torsoGeom = new THREE.LatheGeometry(torsoProfile, 40, -Math.PI, Math.PI * 2);
    torsoGeom.scale(1.04, 1.0, 0.82);
    const torsoMesh = new THREE.Mesh(torsoGeom, catSweatshirtMat);
    torsoMesh.castShadow = true;
    torsoMesh.receiveShadow = true;
    bodyGroup.add(torsoMesh);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.026, 12, 28), sweatshirtRibMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.365, 0.005);
    collar.scale.set(1.06, 0.92, 1.0);
    bodyGroup.add(collar);
    const hemBand = new THREE.Mesh(new THREE.TorusGeometry(0.248, 0.028, 12, 32), sweatshirtRibMat);
    hemBand.rotation.x = Math.PI / 2;
    hemBand.position.set(0, 0.735, 0);
    hemBand.scale.set(1.04, 0.82, 1.0);
    bodyGroup.add(hemBand);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.14, 20), skinMat);
    neck.position.set(0, 1.42, 0.01);
    neck.castShadow = true;
    bodyGroup.add(neck);
    const buildArm = (side)=>{
        const armPivot = new THREE.Group();
        armPivot.position.set(side * 0.255, 1.29, 0.0);
        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), sweatshirtPlainMat);
        shoulder.castShadow = true;
        armPivot.add(shoulder);
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.068, 0.44, 18), sweatshirtPlainMat);
        sleeve.position.set(side * 0.03, -0.22, 0.01);
        sleeve.rotation.z = side * 0.12;
        sleeve.castShadow = true;
        armPivot.add(sleeve);
        const cuffPuff = new THREE.Mesh(new THREE.SphereGeometry(0.072, 16, 12), sweatshirtPlainMat);
        cuffPuff.scale.set(1, 0.62, 1);
        cuffPuff.position.set(side * 0.052, -0.41, 0.015);
        armPivot.add(cuffPuff);
        const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.07, 16), sweatshirtRibMat);
        cuff.position.set(side * 0.058, -0.455, 0.015);
        cuff.rotation.z = side * 0.1;
        armPivot.add(cuff);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.054, 16, 14), skinMat);
        hand.scale.set(0.9, 1.12, 0.78);
        hand.position.set(side * 0.064, -0.52, 0.02);
        hand.castShadow = true;
        armPivot.add(hand);
        const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.026, 6, 10), skinMat);
        thumb.position.set(side * 0.032, -0.51, 0.05);
        thumb.rotation.z = side * -0.4;
        armPivot.add(thumb);
        return armPivot;
    };
    const leftArm = buildArm(1);
    const rightArm = buildArm(-1);
    bodyGroup.add(leftArm, rightArm);
    const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.225, 22, 16), denimMat);
    pelvis.scale.set(1.02, 0.65, 0.82);
    pelvis.position.set(0, 0.71, 0);
    bodyGroup.add(pelvis);
    const buildLeg = (side)=>{
        const legPivot = new THREE.Group();
        legPivot.position.set(side * 0.11, 0.68, 0);
        const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.072, 0.52, 18), denimMat);
        pant.position.set(0, -0.26, 0);
        pant.castShadow = true;
        legPivot.add(pant);
        const ankleCuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 10, 18), denimMat);
        ankleCuff.rotation.x = Math.PI / 2;
        ankleCuff.position.set(0, -0.51, 0);
        legPivot.add(ankleCuff);
        const shoeGroup = new THREE.Group();
        shoeGroup.position.set(0, -0.60, 0.035);
        const sole = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.044, 0.245), sneakerWhiteMat);
        sole.position.set(0, -0.055, 0.015);
        sole.castShadow = true;
        shoeGroup.add(sole);
        const upper = new THREE.Mesh(new THREE.SphereGeometry(0.082, 18, 14), sneakerWhiteMat);
        upper.scale.set(0.84, 0.72, 1.42);
        upper.position.set(0, -0.01, 0.02);
        upper.castShadow = true;
        shoeGroup.add(upper);
        const pinkAccent = new THREE.Mesh(new THREE.BoxGeometry(0.142, 0.034, 0.095), sneakerPinkMat);
        pinkAccent.position.set(0, -0.012, -0.02);
        shoeGroup.add(pinkAccent);
        const pinkTongue = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), sneakerPinkMat);
        pinkTongue.scale.set(1.0, 0.65, 1.1);
        pinkTongue.position.set(0, 0.04, 0.04);
        shoeGroup.add(pinkTongue);
        legPivot.add(shoeGroup);
        return legPivot;
    };
    const leftLeg = buildLeg(1);
    const rightLeg = buildLeg(-1);
    bodyGroup.add(leftLeg, rightLeg);
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.77, 0.01);
    bodyGroup.add(headGroup);
    const { colorMap: faceColorMap, roughnessMap: faceRoughMap } = createFunchanFaceTextures();
    const headGeom = new THREE.SphereGeometry(0.355, 56, 42);
    const hPos = headGeom.attributes.position;
    for(let i = 0; i < hPos.count; i++){
        let x = hPos.getX(i);
        let y = hPos.getY(i);
        let z = hPos.getZ(i);
        if (y < 0.02 && y > -0.26 && z > 0) {
            const cheekFactor = Math.sin((y + 0.26) / 0.28 * Math.PI);
            const sideFactor = Math.min(1, Math.abs(x) / 0.22);
            x *= 1 + 0.065 * cheekFactor * sideFactor;
            z *= 1 + 0.045 * cheekFactor;
        }
        if (y < -0.20) {
            const chinT = Math.min(1, (-0.20 - y) / 0.16);
            x *= 1 - 0.10 * chinT;
            y += 0.025 * chinT;
        }
        if (z > 0.22) {
            z = 0.22 + (z - 0.22) * 0.88;
        }
        hPos.setXYZ(i, x, y, z);
    }
    headGeom.computeVertexNormals();
    const faceMat = new THREE.MeshStandardMaterial({
        map: faceColorMap,
        roughnessMap: faceRoughMap,
        roughness: 1.0,
        metalness: 0.0
    });
    const headMesh = new THREE.Mesh(headGeom, faceMat);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    headGroup.add(headMesh);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 18, 14), skinMat);
    nose.scale.set(1.12, 0.86, 0.85);
    nose.position.set(0, -0.042, 0.345);
    nose.castShadow = false;
    headGroup.add(nose);
    const buildEar = (side)=>{
        const ear = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 12), skinMat);
        ear.scale.set(0.42, 1.15, 0.82);
        ear.position.set(side * 0.352, -0.035, 0.015);
        ear.rotation.z = side * -0.15;
        headGroup.add(ear);
    };
    buildEar(-1);
    buildEar(1);
    const hairCapGeom = new THREE.SphereGeometry(0.376, 48, 36, 0, Math.PI * 2, 0, Math.PI * 0.64);
    const hcPos = hairCapGeom.attributes.position;
    for(let i = 0; i < hcPos.count; i++){
        let x = hcPos.getX(i);
        let y = hcPos.getY(i);
        let z = hcPos.getZ(i);
        if (z > 0.02) {
            const nx = Math.min(1, Math.abs(x) / 0.34);
            const centerFront = Math.cos(nx * Math.PI * 0.5);
            const frontWeight = Math.min(1, z / 0.22) * centerFront;
            const minFrontY = 0.21 * frontWeight - 0.14 * (1 - frontWeight);
            if (y < minFrontY) {
                y = minFrontY;
                const rHoriz = Math.hypot(x, z);
                const targetR = Math.sqrt(Math.max(0.01, 0.368 * 0.368 - y * y));
                if (rHoriz > 0.001) {
                    const s = targetR / rHoriz;
                    x *= s;
                    z *= s;
                }
            }
        }
        if (y > 0.14) {
            y *= 1.04;
            x *= 1.025;
        }
        hcPos.setXYZ(i, x, y, z);
    }
    hairCapGeom.computeVertexNormals();
    const hairCap = new THREE.Mesh(hairCapGeom, hairMat);
    hairCap.position.set(0, 0.02, -0.014);
    hairCap.castShadow = true;
    headGroup.add(hairCap);
    const hairBackGroup = new THREE.Group();
    headGroup.add(hairBackGroup);
    const backAngles = [
        -2.58,
        -2.30,
        -2.02,
        -1.74,
        -1.46,
        -1.20,
        -0.98,
        0.98,
        1.20,
        1.46,
        1.74,
        2.02,
        2.30,
        2.58,
        Math.PI
    ];
    for(let idx = 0; idx < backAngles.length; idx++){
        const a = backAngles[idx];
        const sinA = Math.sin(a);
        const cosA = Math.cos(a);
        const isSideFront = Math.abs(a) < 1.32;
        const lenDrop = isSideFront ? -0.56 : -0.60;
        const shoulderFlare = isSideFront ? 0.415 : 0.42;
        const earPeekShift = a < -0.9 && a > -1.35 ? -0.05 : 0;
        const pts = [
            new THREE.Vector3(sinA * 0.14, 0.36, cosA * 0.12 - 0.02),
            new THREE.Vector3(sinA * 0.382, 0.15, cosA * 0.36 - 0.02 + earPeekShift),
            new THREE.Vector3(sinA * 0.402, -0.14, cosA * 0.375 - 0.01 + earPeekShift),
            new THREE.Vector3(sinA * shoulderFlare, -0.37, cosA * 0.38 + (isSideFront ? 0.035 : -0.02)),
            new THREE.Vector3(sinA * (shoulderFlare * 0.94), lenDrop, cosA * 0.35 + (isSideFront ? 0.065 : -0.05))
        ];
        const strand = createHairStrand(pts, 0.052, isSideFront ? 0.062 : 0.084, 0.028, hairMat, 18, 9);
        hairBackGroup.add(strand);
    }
    const sideLocks = [
        {
            pts: [
                new THREE.Vector3(-0.23, 0.31, 0.14),
                new THREE.Vector3(-0.355, 0.12, 0.13),
                new THREE.Vector3(-0.375, -0.14, 0.10),
                new THREE.Vector3(-0.355, -0.42, 0.14),
                new THREE.Vector3(-0.305, -0.58, 0.17)
            ],
            r0: 0.038,
            rm: 0.048,
            r1: 0.018
        },
        {
            pts: [
                new THREE.Vector3(0.23, 0.31, 0.14),
                new THREE.Vector3(0.36, 0.12, 0.15),
                new THREE.Vector3(0.378, -0.14, 0.13),
                new THREE.Vector3(0.355, -0.42, 0.15),
                new THREE.Vector3(0.305, -0.58, 0.18)
            ],
            r0: 0.040,
            rm: 0.050,
            r1: 0.018
        }
    ];
    for (const lock of sideLocks){
        hairBackGroup.add(createHairStrand(lock.pts, lock.r0, lock.rm, lock.r1, hairMat, 16, 8));
    }
    const bangSpecs = [
        {
            xTop: -0.20,
            xMid: -0.265,
            xTip: -0.295,
            yTip: 0.055,
            zTip: 0.245,
            w: 0.022
        },
        {
            xTop: -0.14,
            xMid: -0.175,
            xTip: -0.195,
            yTip: 0.115,
            zTip: 0.308,
            w: 0.014
        },
        {
            xTop: -0.075,
            xMid: -0.095,
            xTip: -0.105,
            yTip: 0.135,
            zTip: 0.326,
            w: 0.012
        },
        {
            xTop: -0.02,
            xMid: -0.026,
            xTip: -0.032,
            yTip: 0.122,
            zTip: 0.335,
            w: 0.013
        },
        {
            xTop: 0.03,
            xMid: 0.038,
            xTip: 0.048,
            yTip: 0.138,
            zTip: 0.332,
            w: 0.012
        },
        {
            xTop: 0.09,
            xMid: 0.115,
            xTip: 0.132,
            yTip: 0.124,
            zTip: 0.318,
            w: 0.014
        },
        {
            xTop: 0.15,
            xMid: 0.195,
            xTip: 0.222,
            yTip: 0.102,
            zTip: 0.288,
            w: 0.016
        },
        {
            xTop: 0.21,
            xMid: 0.27,
            xTip: 0.30,
            yTip: 0.05,
            zTip: 0.24,
            w: 0.022
        }
    ];
    for (const b of bangSpecs){
        const pts = [
            new THREE.Vector3(b.xTop * 0.55, 0.37, 0.06),
            new THREE.Vector3(b.xTop, 0.32, 0.23),
            new THREE.Vector3(b.xMid, 0.235, b.zTip + 0.01),
            new THREE.Vector3(b.xTip, b.yTip, b.zTip)
        ];
        const wisp = createHairStrand(pts, b.w * 1.25, b.w, 0.003, hairMat, 14, 7);
        headGroup.add(wisp);
    }
    let animTime = 0;
    const update = (dt, state, speedRatio = 1)=>{
        animTime += dt;
        if (state === 'run') {
            const freq = 11.5 * Math.max(0.65, speedRatio);
            const t = animTime * freq;
            const swing = Math.sin(t);
            const bounce = Math.abs(Math.sin(t)) * 0.09;
            bodyGroup.position.y = bounce;
            bodyGroup.rotation.x = 0.08;
            bodyGroup.rotation.z = Math.cos(t) * 0.035;
            leftLeg.rotation.x = swing * 0.72;
            rightLeg.rotation.x = -swing * 0.72;
            leftArm.rotation.x = -swing * 0.68;
            rightArm.rotation.x = swing * 0.68;
            leftArm.rotation.z = 0.16;
            rightArm.rotation.z = -0.16;
            headGroup.rotation.y = Math.cos(t) * 0.05;
            headGroup.rotation.z = -Math.cos(t) * 0.03;
            headGroup.rotation.x = -0.04;
            hairBackGroup.rotation.x = 0.12 + Math.abs(swing) * 0.08;
            hairBackGroup.rotation.z = -Math.cos(t) * 0.05;
        } else if (state === 'celebrate') {
            const t = animTime * 6.5;
            const hop = Math.max(0, Math.sin(t)) * 0.24;
            bodyGroup.position.y = hop;
            bodyGroup.rotation.x = 0;
            bodyGroup.rotation.z = Math.sin(t * 0.5) * 0.06;
            leftArm.rotation.x = -2.65 + Math.sin(t * 2) * 0.18;
            rightArm.rotation.x = -2.65 - Math.sin(t * 2) * 0.18;
            leftArm.rotation.z = 0.35;
            rightArm.rotation.z = -0.35;
            leftLeg.rotation.x = -hop * 0.7;
            rightLeg.rotation.x = -hop * 0.7;
            headGroup.rotation.z = Math.sin(t * 0.5) * 0.12;
            headGroup.rotation.y = 0;
            headGroup.rotation.x = -0.08;
            hairBackGroup.rotation.x = hop * 0.35;
            hairBackGroup.rotation.z = 0;
        } else if (state === 'dance') {
            const t = animTime * 7.2;
            const hop = Math.abs(Math.sin(t)) * 0.16;
            bodyGroup.position.y = hop;
            bodyGroup.rotation.x = 0;
            bodyGroup.rotation.z = Math.sin(t * 0.5) * 0.12;
            bodyGroup.rotation.y = Math.sin(t * 0.5) * 0.35;
            leftArm.rotation.x = -2.1 + Math.sin(t) * 0.5;
            rightArm.rotation.x = -2.1 - Math.sin(t) * 0.5;
            leftArm.rotation.z = 0.48 + Math.cos(t) * 0.2;
            rightArm.rotation.z = -0.48 - Math.cos(t) * 0.2;
            leftLeg.rotation.x = Math.sin(t) * 0.35;
            rightLeg.rotation.x = -Math.sin(t) * 0.35;
            headGroup.rotation.z = -Math.sin(t * 0.5) * 0.16;
            headGroup.rotation.y = Math.sin(t * 0.5) * 0.15;
            headGroup.rotation.x = 0;
            hairBackGroup.rotation.x = 0.08 + hop * 0.4;
            hairBackGroup.rotation.z = -Math.sin(t * 0.5) * 0.1;
        } else {
            const t = animTime * 2.3;
            bodyGroup.position.y = Math.sin(t) * 0.018;
            bodyGroup.rotation.x = 0;
            bodyGroup.rotation.y = 0;
            bodyGroup.rotation.z = 0;
            leftLeg.rotation.x = THREE.MathUtils.lerp(leftLeg.rotation.x, 0, Math.min(1, dt * 10));
            rightLeg.rotation.x = THREE.MathUtils.lerp(rightLeg.rotation.x, 0, Math.min(1, dt * 10));
            leftArm.rotation.x = THREE.MathUtils.lerp(leftArm.rotation.x, Math.sin(t) * 0.05, Math.min(1, dt * 10));
            rightArm.rotation.x = THREE.MathUtils.lerp(rightArm.rotation.x, -Math.sin(t) * 0.05, Math.min(1, dt * 10));
            leftArm.rotation.z = 0.12 + Math.sin(t) * 0.025;
            rightArm.rotation.z = -0.12 - Math.sin(t) * 0.025;
            headGroup.rotation.y = Math.sin(t * 0.6) * 0.08;
            headGroup.rotation.z = Math.sin(t * 0.45) * 0.04;
            headGroup.rotation.x = Math.sin(t) * 0.02;
            hairBackGroup.rotation.x = 0.02;
            hairBackGroup.rotation.z = Math.sin(t * 0.5) * 0.015;
        }
    };
    return {
        group,
        headGroup,
        bodyGroup,
        leftArm,
        rightArm,
        leftLeg,
        rightLeg,
        hairBackGroup,
        update
    };
}
