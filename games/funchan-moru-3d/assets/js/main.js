import * as THREE from '../vendor/three.module.min.js';
import { ACCESSORIES, AREAS, BOSS_HIDEOUT, loadSaveData, saveSaveData } from './data/gameData.js';
import { QuizDeck } from './data/quizzes.js';
import { createFunchan } from './models/funchan.js';
import { createMoru } from './models/moru.js';
import { createBoss } from './models/boss.js';
import { createTownWorld } from './world/town.js';
import { SoundEngine } from './audio/soundEngine.js';
import { ExploreHUD } from './ui/hud.js';
import { showQuizModal } from './ui/quizModal.js';
import { showZukanModal } from './ui/zukanModal.js';
import { NakayoshiUI } from './ui/nakayoshiUI.js';
import { renderClearScreen, renderOpeningStory, renderTitleScreen } from './ui/screens.js';
class FunchanMoruGame {
    canvas;
    uiLayer;
    modalLayer;
    overlayLayer;
    renderer;
    scene;
    camera;
    funchan = createFunchan();
    moru = createMoru();
    boss = createBoss();
    world;
    sound;
    quizDeck = new QuizDeck();
    hud;
    nakayoshiUI;
    save;
    mode = 'title';
    solvedAreas = new Set();
    runStars = 0;
    combo = 0;
    firstTryCount = 0;
    playerPos = new THREE.Vector3(0, 0, 14);
    playerYaw = Math.PI;
    moveTarget = null;
    pendingAreaId = null;
    lastPosCheck = new THREE.Vector3();
    stuckTimer = 0;
    camLookTarget = new THREE.Vector3(0, 1.3, 14);
    camYaw = 0;
    camTargetYaw = 0;
    camHoldDir = 0;
    moruState = 'trapped';
    bossState = 'idle';
    nakayoshiDancing = false;
    nakayoshiActionTimer = 0;
    raycaster = new THREE.Raycaster();
    activePointers = new Map();
    isSingleDragging = false;
    isTwoFingerRotating = false;
    prevTwoFingerCenterX = 0;
    lastPetSwipeTime = 0;
    keys = new Set();
    bossQuestions = [];
    bossStep = 0;
    clock = new THREE.Clock();
    elapsed = 0;
    constructor(){
        this.canvas = document.getElementById('game-canvas');
        this.uiLayer = document.getElementById('ui-layer');
        this.modalLayer = document.getElementById('modal-layer');
        this.overlayLayer = document.getElementById('overlay-layer');
        this.save = loadSaveData();
        this.sound = new SoundEngine(this.save.muted);
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color('#9AE2FF');
        this.scene.fog = new THREE.Fog('#BFEBFF', 56, 125);
        this.camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 220);
        const hemi = new THREE.HemisphereLight(0xf8fcff, 0xfce4d4, 1.08);
        this.scene.add(hemi);
        const sun = new THREE.DirectionalLight(0xfff7e6, 1.35);
        sun.position.set(22, 38, 26);
        sun.castShadow = true;
        sun.shadow.mapSize.set(2048, 2048);
        sun.shadow.camera.near = 2;
        sun.shadow.camera.far = 110;
        const d = 44;
        sun.shadow.camera.left = -d;
        sun.shadow.camera.right = d;
        sun.shadow.camera.top = d;
        sun.shadow.camera.bottom = -d;
        sun.shadow.bias = -0.0005;
        this.scene.add(sun);
        const warmFill = new THREE.DirectionalLight(0xffe6f2, 0.45);
        warmFill.position.set(-18, 12, 24);
        this.scene.add(warmFill);
        this.world = createTownWorld(this.scene);
        this.scene.add(this.funchan.group);
        this.scene.add(this.moru.group);
        this.scene.add(this.boss.group);
        this.moru.setAccessories(this.save.equippedAccessories);
        this.hud = new ExploreHUD(this.uiLayer, {
            onOpenZukan: ()=>this.openZukan(),
            onToggleMute: ()=>this.toggleMute(),
            onBackTitle: ()=>this.enterTitle(),
            onCamRotateStep: (delta)=>{
                this.sound.playTap();
                this.camTargetYaw += delta;
            },
            onCamHoldStart: (dir)=>{
                this.camHoldDir = dir;
            },
            onCamHoldEnd: ()=>{
                this.camHoldDir = 0;
            },
            onCamResetNorth: ()=>{
                this.sound.playTap();
                this.resetCameraToNorth();
            }
        });
        this.nakayoshiUI = new NakayoshiUI(this.uiLayer, this.modalLayer, {
            onPet: ()=>this.petMoru(),
            onGiveTreat: (treat)=>this.giveTreat(treat),
            onBuyOrToggleAccessory: (id)=>this.buyOrToggleAccessory(id),
            onToggleDance: ()=>this.toggleNakayoshiDance(),
            onBackTitle: ()=>this.enterTitle(),
            onToggleMute: ()=>this.toggleMute(),
            onCamRotateStep: (delta)=>{
                this.sound.playTap();
                this.camTargetYaw += delta;
            },
            onCamHoldStart: (dir)=>{
                this.camHoldDir = dir;
            },
            onCamHoldEnd: ()=>{
                this.camHoldDir = 0;
            },
            onCamReset: ()=>{
                this.sound.playTap();
                this.resetCameraToNorth();
            }
        });
        this.bindEvents();
        this.enterTitle();
        this.exposeDebugHandle();
        this.animate();
    }
    exposeDebugHandle() {
        window.__GAME__ = {
            getMode: ()=>this.mode,
            getCamYaw: ()=>this.camYaw,
            getSolvedCount: ()=>this.solvedAreas.size,
            getPlayerPos: ()=>({
                    x: this.playerPos.x,
                    z: this.playerPos.z
                }),
            solveAllAndWarpBoss: ()=>{
                for (const a of AREAS){
                    this.solvedAreas.add(a.id);
                    this.world.markAreaSolved(a.id);
                }
                this.world.setBarrierUnlocked(true);
                this.hud.syncProgress(this.solvedAreas, this.save.stars);
                this.playerPos.set(0, 0, -19);
                this.moveTarget = null;
            },
            startAreaQuiz: (id)=>this.beginAreaQuiz(id),
            startBoss: ()=>this.beginBossBattle(),
            openNakayoshi: ()=>this.enterNakayoshi(),
            setShowcaseCloseUp: ()=>{
                this.camTargetYaw = 0;
                this.camYaw = 0;
            }
        };
    }
    toggleMute() {
        this.sound.unlock();
        const m = this.sound.toggleMute();
        this.save.muted = m;
        saveSaveData(this.save);
        return m;
    }
    resetCameraToNorth() {
        const twoPi = Math.PI * 2;
        const mod = (this.camTargetYaw % twoPi + twoPi) % twoPi;
        const shortest = mod > Math.PI ? mod - twoPi : mod;
        this.camTargetYaw -= shortest;
    }
    bindEvents() {
        window.addEventListener('resize', ()=>{
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
        const unlockOnce = ()=>{
            this.sound.unlock();
        };
        window.addEventListener('pointerdown', unlockOnce, {
            passive: true
        });
        this.canvas.addEventListener('contextmenu', (e)=>e.preventDefault());
        this.canvas.addEventListener('touchstart', (e)=>e.preventDefault(), {
            passive: false
        });
        this.canvas.addEventListener('touchmove', (e)=>e.preventDefault(), {
            passive: false
        });
        this.canvas.addEventListener('pointerdown', (e)=>this.onCanvasPointerDown(e));
        this.canvas.addEventListener('pointermove', (e)=>this.onCanvasPointerMove(e));
        const endPtr = (e)=>this.onCanvasPointerUp(e);
        window.addEventListener('pointerup', endPtr);
        window.addEventListener('pointercancel', endPtr);
        window.addEventListener('keydown', (e)=>{
            const k = e.key.toLowerCase();
            this.keys.add(k);
            if (this.mode === 'explore') {
                if (k === 'q') this.camTargetYaw -= Math.PI / 6;
                if (k === 'e') this.camTargetYaw += Math.PI / 6;
                if (k === ' ' || k === 'enter') {
                    this.tryInteractNearby();
                }
            }
        });
        window.addEventListener('keyup', (e)=>{
            this.keys.delete(e.key.toLowerCase());
        });
    }
    getNDC(clientX, clientY) {
        const rect = this.canvas.getBoundingClientRect();
        return new THREE.Vector2((clientX - rect.left) / rect.width * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
    }
    onCanvasPointerDown(e) {
        this.sound.unlock();
        this.activePointers.set(e.pointerId, {
            x: e.clientX,
            y: e.clientY
        });
        if (this.activePointers.size === 2) {
            this.isTwoFingerRotating = true;
            this.isSingleDragging = false;
            const pts = Array.from(this.activePointers.values());
            this.prevTwoFingerCenterX = (pts[0].x + pts[1].x) * 0.5;
            return;
        }
        if (this.mode === 'nakayoshi' && this.activePointers.size === 1) {
            const ndc = this.getNDC(e.clientX, e.clientY);
            this.raycaster.setFromCamera(ndc, this.camera);
            const hits = this.raycaster.intersectObject(this.moru.group, true);
            if (hits.length > 0) {
                this.petMoru();
                this.lastPetSwipeTime = performance.now();
                return;
            }
            this.isSingleDragging = true;
            this.prevTwoFingerCenterX = e.clientX;
            return;
        }
        if (this.mode !== 'explore') return;
        this.isSingleDragging = true;
        this.handleExploreTap(e.clientX, e.clientY, true);
    }
    onCanvasPointerMove(e) {
        if (!this.activePointers.has(e.pointerId)) return;
        this.activePointers.set(e.pointerId, {
            x: e.clientX,
            y: e.clientY
        });
        if (this.isTwoFingerRotating && this.activePointers.size >= 2) {
            const pts = Array.from(this.activePointers.values());
            const cx = (pts[0].x + pts[1].x) * 0.5;
            const dx = cx - this.prevTwoFingerCenterX;
            this.prevTwoFingerCenterX = cx;
            this.camTargetYaw -= dx * 0.0085;
            return;
        }
        if (this.mode === 'nakayoshi' && this.activePointers.size === 1) {
            const ndc = this.getNDC(e.clientX, e.clientY);
            this.raycaster.setFromCamera(ndc, this.camera);
            const hits = this.raycaster.intersectObject(this.moru.group, true);
            if (hits.length > 0 && performance.now() - this.lastPetSwipeTime > 480) {
                this.petMoru();
                this.lastPetSwipeTime = performance.now();
                return;
            }
            if (this.isSingleDragging) {
                const dx = e.clientX - this.prevTwoFingerCenterX;
                this.prevTwoFingerCenterX = e.clientX;
                this.camTargetYaw -= dx * 0.009;
            }
            return;
        }
        if (this.mode === 'explore' && this.isSingleDragging && this.activePointers.size === 1) {
            this.handleExploreTap(e.clientX, e.clientY, false);
        }
    }
    onCanvasPointerUp(e) {
        this.activePointers.delete(e.pointerId);
        if (this.activePointers.size < 2) {
            this.isTwoFingerRotating = false;
        }
        if (this.activePointers.size === 0) {
            this.isSingleDragging = false;
        }
    }
    handleExploreTap(clientX, clientY, allowSpotSelect) {
        const ndc = this.getNDC(clientX, clientY);
        this.raycaster.setFromCamera(ndc, this.camera);
        if (allowSpotSelect) {
            const spotHits = this.raycaster.intersectObjects(this.world.clickableObjects, false);
            if (spotHits.length > 0) {
                const areaId = spotHits[0].object.userData.areaId;
                if (areaId) {
                    this.sound.playTap();
                    if (areaId === 'boss') {
                        this.pendingAreaId = 'boss';
                        this.moveTarget = new THREE.Vector3(BOSS_HIDEOUT.spotX, 0, BOSS_HIDEOUT.spotZ);
                        return;
                    }
                    const area = AREAS.find((a)=>a.id === areaId);
                    if (area) {
                        this.pendingAreaId = area.id;
                        this.moveTarget = new THREE.Vector3(area.spotX, 0, area.spotZ);
                        return;
                    }
                }
            }
        }
        const groundHits = this.raycaster.intersectObject(this.world.groundMesh, false);
        if (groundHits.length > 0) {
            const pt = groundHits[0].point;
            if (allowSpotSelect) {
                this.sound.playTap();
                this.pendingAreaId = null;
            }
            this.moveTarget = new THREE.Vector3(THREE.MathUtils.clamp(pt.x, -36.5, 36.5), 0, THREE.MathUtils.clamp(pt.z, -36.5, 36.5));
        }
    }
    tryInteractNearby() {
        for (const area of AREAS){
            const dist = Math.hypot(this.playerPos.x - area.spotX, this.playerPos.z - area.spotZ);
            if (dist < 3.4) {
                this.beginAreaQuiz(area.id);
                return;
            }
        }
        const bossDist = Math.hypot(this.playerPos.x - BOSS_HIDEOUT.spotX, this.playerPos.z - BOSS_HIDEOUT.spotZ);
        if (bossDist < 4.0) {
            this.triggerBossSpot();
        }
    }
    enterTitle() {
        this.mode = 'title';
        this.uiLayer.innerHTML = '';
        this.modalLayer.innerHTML = '';
        this.moveTarget = null;
        this.pendingAreaId = null;
        this.camHoldDir = 0;
        this.world.townGroup.visible = false;
        this.world.nakayoshiGroup.visible = true;
        this.boss.group.visible = false;
        this.funchan.group.visible = true;
        this.funchan.group.position.set(-0.34, 0, 0);
        this.funchan.group.rotation.y = 0.08;
        this.moru.group.visible = true;
        this.moru.group.position.set(0.46, 0, 0.36);
        this.moru.group.rotation.y = -0.22;
        this.moruState = 'idle';
        this.sound.setBgm('none');
        renderTitleScreen(this.overlayLayer, this.save, this.sound.isMuted(), {
            onStart: ()=>{
                this.sound.unlock();
                this.sound.playTap();
                this.enterOpening();
            },
            onOpenNakayoshi: ()=>{
                this.sound.unlock();
                this.sound.playTap();
                this.enterNakayoshi();
            },
            onToggleMute: ()=>this.toggleMute()
        });
    }
    enterOpening() {
        this.mode = 'opening';
        this.overlayLayer.innerHTML = '';
        this.setupFreshAdventureWorld();
        renderOpeningStory(this.overlayLayer, ()=>{
            this.sound.playTap();
            this.enterExplore();
        });
    }
    setupFreshAdventureWorld() {
        this.solvedAreas.clear();
        this.runStars = 0;
        this.combo = 0;
        this.firstTryCount = 0;
        this.quizDeck.resetSession();
        this.world.resetAllAreas();
        this.world.townGroup.visible = true;
        this.world.nakayoshiGroup.visible = false;
        this.playerPos.set(0, 0, 14);
        this.playerYaw = Math.PI;
        this.moveTarget = null;
        this.pendingAreaId = null;
        this.camYaw = 0;
        this.camTargetYaw = 0;
        this.camLookTarget.set(0, 1.35, 14);
        this.funchan.group.visible = true;
        this.funchan.group.position.copy(this.playerPos);
        this.funchan.group.rotation.y = this.playerYaw;
        this.boss.group.visible = true;
        this.boss.group.position.set(-1.4, 0, -25.8);
        this.boss.group.rotation.y = 0.2;
        this.bossState = 'idle';
        this.moru.group.visible = true;
        this.moru.group.position.set(2.2, 0.14, -25.8);
        this.moru.group.rotation.y = 0;
        this.moruState = 'trapped';
    }
    enterExplore() {
        this.mode = 'explore';
        this.overlayLayer.innerHTML = '';
        this.modalLayer.innerHTML = '';
        this.sound.setBgm('explore');
        this.hud.mount(this.solvedAreas, this.save.stars, this.sound.isMuted());
        this.hud.showToast('✨ 光る「！」をタップして まちの いたずらを なおそう！', 3200);
    }
    openZukan() {
        if (this.mode !== 'explore') return;
        this.sound.playTap();
        this.moveTarget = null;
        showZukanModal(this.modalLayer, this.solvedAreas, this.save, ()=>{
            this.sound.playTap();
        });
    }
    beginAreaQuiz(areaId) {
        const area = AREAS.find((a)=>a.id === areaId);
        if (!area) return;
        const alreadySolved = this.solvedAreas.has(area.id);
        this.mode = 'quiz';
        this.moveTarget = null;
        this.pendingAreaId = null;
        this.camHoldDir = 0;
        const presented = this.quizDeck.drawQuestion(area.category);
        showQuizModal(this.modalLayer, {
            headerTitle: area.nameHtml,
            headerBadge: area.icon,
            headerColor: area.color,
            subtitle: alreadySolved ? 'ふくしゅう チャレンジ！（スターが もらえるよ！）' : area.mischiefText,
            presented,
            combo: this.combo,
            onWrongAttempt: ()=>{
                this.combo = 0;
                this.sound.playWrong();
            },
            onCorrectSolved: (firstTry)=>{
                const gain = firstTry ? 30 + this.combo * 5 : 15;
                if (firstTry) {
                    this.combo += 1;
                    this.firstTryCount += 1;
                }
                this.runStars += gain;
                this.save.stars += gain;
                saveSaveData(this.save);
                this.sound.playCorrect();
            },
            onContinue: ()=>{
                this.mode = 'explore';
                if (!alreadySolved) {
                    this.solvedAreas.add(area.id);
                    this.world.markAreaSolved(area.id);
                    this.sound.playClueGet();
                    if (!this.save.seenClues.includes(area.clueId)) {
                        this.save.seenClues.push(area.clueId);
                    }
                    if (area.treatRewardId) {
                        this.save.treatsInventory[area.treatRewardId] = (this.save.treatsInventory[area.treatRewardId] ?? 0) + 1;
                    }
                    saveSaveData(this.save);
                    if (this.solvedAreas.size >= AREAS.length) {
                        this.world.setBarrierUnlocked(true);
                        this.hud.showToast(`🎉 6つの てがかりが そろった！<ruby>北<rt>きた</rt></ruby>の おかの アジトの バリアが きえたよ！`, 4200);
                    } else {
                        this.hud.showToast(`${area.clueIcon} ${area.solvedText}`, 3400);
                    }
                } else {
                    this.hud.showToast('🌟 ふくしゅう だいせいかい！スターを ゲットしたよ！', 2600);
                }
                this.hud.syncProgress(this.solvedAreas, this.save.stars);
            },
            onCancel: ()=>{
                this.sound.playTap();
                this.mode = 'explore';
            }
        });
    }
    triggerBossSpot() {
        this.moveTarget = null;
        this.pendingAreaId = null;
        if (this.solvedAreas.size < AREAS.length) {
            const rem = AREAS.length - this.solvedAreas.size;
            this.sound.playWrong();
            this.hud.showToast(`🔒 むらさきの バリアで はいれないよ！あと ${rem}つの てがかりを あつめよう！`, 3200);
            return;
        }
        this.beginBossBattle();
    }
    beginBossBattle() {
        this.mode = 'boss';
        this.moveTarget = null;
        this.pendingAreaId = null;
        this.camHoldDir = 0;
        this.playerPos.set(0, 0, -21.8);
        this.playerYaw = Math.PI;
        this.funchan.group.position.copy(this.playerPos);
        this.funchan.group.rotation.y = this.playerYaw;
        this.bossState = 'taunt';
        this.sound.setBgm('boss');
        this.bossQuestions = this.quizDeck.drawBossSequence(3);
        this.bossStep = 0;
        this.presentNextBossQuestion();
    }
    presentNextBossQuestion() {
        const presented = this.bossQuestions[this.bossStep];
        showQuizModal(this.modalLayer, {
            headerTitle: '😈 ワルワルだんの ボスたいけつ！',
            headerBadge: '🏰',
            headerColor: '#7C3AED',
            presented,
            combo: this.combo,
            isBoss: true,
            bossStep: this.bossStep + 1,
            bossTotal: this.bossQuestions.length,
            onWrongAttempt: ()=>{
                this.combo = 0;
                this.bossState = 'taunt';
                this.sound.playWrong();
            },
            onCorrectSolved: (firstTry)=>{
                const gain = firstTry ? 40 + this.combo * 5 : 20;
                if (firstTry) {
                    this.combo += 1;
                    this.firstTryCount += 1;
                }
                this.runStars += gain;
                this.save.stars += gain;
                saveSaveData(this.save);
                this.bossState = 'shocked';
                this.world.spawnStarBurst(-1.4, 2.2, -25.8, 20);
                this.sound.playCorrect();
            },
            onContinue: ()=>{
                this.bossStep += 1;
                if (this.bossStep < this.bossQuestions.length) {
                    this.bossState = 'taunt';
                    this.presentNextBossQuestion();
                } else {
                    this.enterClear();
                }
            }
        });
    }
    enterClear() {
        this.mode = 'clear';
        this.uiLayer.innerHTML = '';
        this.modalLayer.innerHTML = '';
        this.bossState = 'defeated';
        this.world.setCageOpen(true);
        this.world.spawnStarBurst(0, 2.4, -22.5, 45);
        this.world.spawnHeartBurst(0.8, 1.5, -22.0, 22);
        this.playerPos.set(-0.6, 0, -22.0);
        this.playerYaw = 0;
        this.funchan.group.position.copy(this.playerPos);
        this.funchan.group.rotation.y = 0;
        this.moru.group.position.set(0.75, 0, -21.8);
        this.moru.group.rotation.y = -0.25;
        this.moruState = 'happy';
        this.sound.setBgm('none');
        this.sound.playVictory();
        window.setTimeout(()=>this.sound.playMoruPui(), 750);
        const rank = this.firstTryCount >= 8 ? 3 : this.firstTryCount >= 5 ? 2 : 1;
        this.save.cleared = true;
        this.save.bestStars = Math.max(this.save.bestStars, this.runStars);
        this.save.bestRank = Math.max(this.save.bestRank, rank);
        saveSaveData(this.save);
        renderClearScreen(this.overlayLayer, this.runStars, rank, this.firstTryCount, {
            onGoNakayoshi: ()=>{
                this.sound.playTap();
                this.enterNakayoshi();
            },
            onReplay: ()=>{
                this.sound.playTap();
                this.setupFreshAdventureWorld();
                this.enterExplore();
            }
        });
    }
    enterNakayoshi() {
        this.mode = 'nakayoshi';
        this.overlayLayer.innerHTML = '';
        this.modalLayer.innerHTML = '';
        this.camHoldDir = 0;
        this.nakayoshiDancing = false;
        this.nakayoshiActionTimer = 0;
        this.world.townGroup.visible = false;
        this.world.nakayoshiGroup.visible = true;
        this.boss.group.visible = false;
        this.funchan.group.visible = true;
        this.funchan.group.position.set(-0.46, 0, 0);
        this.funchan.group.rotation.y = 0.2;
        this.moru.group.visible = true;
        this.moru.group.position.set(0.45, 0, 0.35);
        this.moru.group.rotation.y = -0.22;
        this.moru.setAccessories(this.save.equippedAccessories);
        this.moru.showTreat(null);
        this.moruState = 'idle';
        this.camYaw = 0;
        this.camTargetYaw = 0;
        this.camLookTarget.set(0, 0.92, 0.12);
        this.sound.setBgm('nakayoshi');
        this.nakayoshiUI.render(this.save, this.sound.isMuted(), this.nakayoshiDancing);
    }
    petMoru() {
        this.sound.playMoruPui();
        this.moru.showTreat(null);
        this.moruState = 'happy';
        this.nakayoshiActionTimer = 1.6;
        this.save.friendshipPoints += 8;
        saveSaveData(this.save);
        this.world.spawnHeartBurst(0.62, 0.85, 0.28, 14);
        this.spawnFloatingHeartUI('💖 ぷいぷい♪');
        this.nakayoshiUI.render(this.save, this.sound.isMuted(), this.nakayoshiDancing);
    }
    giveTreat(treat) {
        const owned = this.save.treatsInventory[treat.id] ?? 0;
        if (owned > 0) {
            this.save.treatsInventory[treat.id] = owned - 1;
        } else if (treat.price > 0 && this.save.stars >= treat.price) {
            this.save.stars -= treat.price;
        } else {
            this.sound.playWrong();
            return false;
        }
        this.save.friendshipPoints += treat.friendshipGain;
        saveSaveData(this.save);
        this.sound.playMogu();
        window.setTimeout(()=>this.sound.playMoruPui(), 450);
        this.moru.showTreat(treat.color);
        this.moruState = 'eat';
        this.nakayoshiActionTimer = 2.6;
        this.world.spawnHeartBurst(0.62, 0.9, 0.28, 18);
        this.spawnFloatingHeartUI(`${treat.icon} もぐもぐ！おいしい！`);
        this.nakayoshiUI.render(this.save, this.sound.isMuted(), this.nakayoshiDancing);
        return true;
    }
    buyOrToggleAccessory(id) {
        const item = ACCESSORIES.find((a)=>a.id === id);
        if (!item) return;
        const owned = this.save.ownedAccessories.includes(id);
        if (!owned) {
            if (this.save.stars < item.price) {
                this.sound.playWrong();
                return;
            }
            this.save.stars -= item.price;
            this.save.ownedAccessories.push(id);
            this.save.equippedAccessories.push(id);
            this.sound.playClueGet();
            this.world.spawnStarBurst(0.62, 1.0, 0.28, 22);
            this.spawnFloatingHeartUI(`${item.icon} にあうね！`);
        } else {
            const idx = this.save.equippedAccessories.indexOf(id);
            if (idx >= 0) {
                this.save.equippedAccessories.splice(idx, 1);
            } else {
                this.save.equippedAccessories.push(id);
            }
            this.sound.playTap();
        }
        this.moru.setAccessories(this.save.equippedAccessories);
        saveSaveData(this.save);
        this.nakayoshiUI.render(this.save, this.sound.isMuted(), this.nakayoshiDancing);
    }
    toggleNakayoshiDance() {
        this.sound.playTap();
        this.nakayoshiDancing = !this.nakayoshiDancing;
        if (this.nakayoshiDancing) {
            this.moru.showTreat(null);
            this.moruState = 'dance';
            this.sound.playMoruPui();
        } else {
            this.moruState = 'idle';
        }
        this.nakayoshiUI.render(this.save, this.sound.isMuted(), this.nakayoshiDancing);
    }
    spawnFloatingHeartUI(label) {
        const el = document.createElement('div');
        el.className = 'animate-heart-float pointer-events-none fixed left-1/2 top-[44%] z-50 px-3 py-1 rounded-full bg-white/95 border-2 border-pink-300 text-pink-600 font-black text-sm shadow-md';
        el.textContent = label;
        document.body.appendChild(el);
        window.setTimeout(()=>el.remove(), 1150);
    }
    animate = ()=>{
        requestAnimationFrame(this.animate);
        const dt = Math.min(this.clock.getDelta(), 0.05);
        this.elapsed += dt;
        if (this.camHoldDir !== 0) {
            this.camTargetYaw += this.camHoldDir * 2.4 * dt;
        }
        const yawFactor = 1 - Math.exp(-16 * dt);
        this.camYaw += (this.camTargetYaw - this.camYaw) * yawFactor;
        let funchanState = 'idle';
        let speedRatio = 1;
        if (this.mode === 'title') {
            const isPortrait = window.innerHeight > window.innerWidth;
            const sway = Math.sin(this.elapsed * 0.45) * 0.2;
            const dist = isPortrait ? 4.75 : 3.35;
            const camY = isPortrait ? 1.48 : 1.52;
            const lookY = isPortrait ? 0.68 : 1.05;
            this.camera.position.set(Math.sin(sway) * dist, camY, Math.cos(sway) * dist);
            this.camera.lookAt(0.05, lookY, 0.1);
            funchanState = 'idle';
        } else if (this.mode === 'explore' || this.mode === 'opening') {
            if (this.mode === 'explore') {
                const moveResult = this.updatePlayerMovement(dt);
                funchanState = moveResult.moving ? 'run' : 'idle';
                speedRatio = moveResult.speedRatio;
            }
            const posFactor = 1 - Math.exp(-10 * dt);
            this.camLookTarget.x += (this.playerPos.x - this.camLookTarget.x) * posFactor;
            this.camLookTarget.y += (1.35 - this.camLookTarget.y) * posFactor;
            this.camLookTarget.z += (this.playerPos.z - this.camLookTarget.z) * posFactor;
            const isPortrait = window.innerHeight > window.innerWidth;
            const dist = isPortrait ? 13.5 : 11.2;
            const height = isPortrait ? 9.6 : 7.8;
            this.camera.position.set(this.camLookTarget.x + Math.sin(this.camYaw) * dist, height, this.camLookTarget.z + Math.cos(this.camYaw) * dist);
            this.camera.lookAt(this.camLookTarget);
            if (this.mode === 'explore') {
                this.hud.minimap.update(this.playerPos.x, this.playerPos.z, this.playerYaw, this.camYaw, this.solvedAreas, this.solvedAreas.size >= AREAS.length, this.elapsed);
            }
        } else if (this.mode === 'quiz') {
            funchanState = 'idle';
            const dist = 8.2;
            this.camera.position.set(this.camLookTarget.x + Math.sin(this.camYaw) * dist, 5.8, this.camLookTarget.z + Math.cos(this.camYaw) * dist);
            this.camera.lookAt(this.camLookTarget);
        } else if (this.mode === 'boss') {
            funchanState = 'idle';
            const sway = Math.sin(this.elapsed * 0.6) * 0.14;
            this.camera.position.set(Math.sin(sway) * 7.5, 4.6, -15.2);
            this.camera.lookAt(0, 1.4, -25.2);
        } else if (this.mode === 'clear') {
            funchanState = 'celebrate';
            const orbit = Math.sin(this.elapsed * 0.5) * 0.35;
            this.camera.position.set(Math.sin(orbit) * 4.4, 2.1, -22.0 + Math.cos(orbit) * 4.4);
            this.camera.lookAt(0.05, 1.15, -21.9);
        } else if (this.mode === 'nakayoshi') {
            if (this.nakayoshiActionTimer > 0) {
                this.nakayoshiActionTimer -= dt;
                if (this.nakayoshiActionTimer <= 0) {
                    this.moru.showTreat(null);
                    this.moruState = this.nakayoshiDancing ? 'dance' : 'idle';
                }
            }
            funchanState = this.nakayoshiDancing ? 'dance' : 'idle';
            const isPortrait = window.innerHeight > window.innerWidth;
            const dist = isPortrait ? 6.1 : 4.35;
            const height = isPortrait ? 2.15 : 1.9;
            this.camera.position.set(Math.sin(this.camYaw) * dist, height, Math.cos(this.camYaw) * dist);
            this.camera.lookAt(0, 0.92, 0.12);
        }
        this.funchan.update(dt, funchanState, speedRatio);
        this.moru.update(dt, this.moruState);
        if (this.boss.group.visible) {
            this.boss.update(dt, this.bossState);
        }
        this.world.update(dt, this.elapsed, this.playerPos, this.moveTarget);
        this.renderer.render(this.scene, this.camera);
    };
    updatePlayerMovement(dt) {
        const moveSpeed = 9.2;
        let dx = 0;
        let dz = 0;
        const fwdX = -Math.sin(this.camYaw);
        const fwdZ = -Math.cos(this.camYaw);
        const rightX = Math.cos(this.camYaw);
        const rightZ = -Math.sin(this.camYaw);
        let kbInput = false;
        if (this.keys.has('w') || this.keys.has('arrowup')) {
            dx += fwdX;
            dz += fwdZ;
            kbInput = true;
        }
        if (this.keys.has('s') || this.keys.has('arrowdown')) {
            dx -= fwdX;
            dz -= fwdZ;
            kbInput = true;
        }
        if (this.keys.has('d') || this.keys.has('arrowright')) {
            dx += rightX;
            dz += rightZ;
            kbInput = true;
        }
        if (this.keys.has('a') || this.keys.has('arrowleft')) {
            dx -= rightX;
            dz -= rightZ;
            kbInput = true;
        }
        if (kbInput) {
            this.moveTarget = null;
            this.pendingAreaId = null;
        } else if (this.moveTarget) {
            const toX = this.moveTarget.x - this.playerPos.x;
            const toZ = this.moveTarget.z - this.playerPos.z;
            const dist = Math.hypot(toX, toZ);
            const arrivalRadius = this.pendingAreaId ? 1.55 : 0.45;
            if (dist <= arrivalRadius) {
                const arrivedArea = this.pendingAreaId;
                this.moveTarget = null;
                this.pendingAreaId = null;
                this.stuckTimer = 0;
                if (arrivedArea === 'boss') {
                    this.triggerBossSpot();
                } else if (arrivedArea) {
                    this.beginAreaQuiz(arrivedArea);
                }
                return {
                    moving: false,
                    speedRatio: 0
                };
            }
            dx = toX / dist;
            dz = toZ / dist;
        }
        const len = Math.hypot(dx, dz);
        if (len < 0.001) {
            this.stuckTimer = 0;
            return {
                moving: false,
                speedRatio: 0
            };
        }
        dx /= len;
        dz /= len;
        this.lastPosCheck.copy(this.playerPos);
        this.playerPos.x += dx * moveSpeed * dt;
        this.playerPos.z += dz * moveSpeed * dt;
        const hitCollider = this.world.resolveCollision(this.playerPos, 0.58);
        const movedDist = this.playerPos.distanceTo(this.lastPosCheck);
        if (this.moveTarget && hitCollider && movedDist < moveSpeed * dt * 0.25) {
            this.stuckTimer += dt;
            if (this.stuckTimer > 0.65) {
                if (this.pendingAreaId) {
                    const targetArea = AREAS.find((a)=>a.id === this.pendingAreaId);
                    if (targetArea && Math.hypot(this.playerPos.x - targetArea.spotX, this.playerPos.z - targetArea.spotZ) < 4.5) {
                        const id = this.pendingAreaId;
                        this.moveTarget = null;
                        this.pendingAreaId = null;
                        this.stuckTimer = 0;
                        this.beginAreaQuiz(id);
                        return {
                            moving: false,
                            speedRatio: 0
                        };
                    }
                }
                this.moveTarget = null;
                this.pendingAreaId = null;
                this.stuckTimer = 0;
            }
        } else {
            this.stuckTimer = 0;
        }
        const desiredYaw = Math.atan2(dx, dz);
        let diff = desiredYaw - this.playerYaw;
        while(diff > Math.PI)diff -= Math.PI * 2;
        while(diff < -Math.PI)diff += Math.PI * 2;
        this.playerYaw += diff * Math.min(1, dt * 14);
        this.funchan.group.position.copy(this.playerPos);
        this.funchan.group.rotation.y = this.playerYaw;
        this.sound.playStep();
        return {
            moving: true,
            speedRatio: Math.min(1.15, movedDist / (moveSpeed * dt) + 0.25)
        };
    }
}
new FunchanMoruGame();
