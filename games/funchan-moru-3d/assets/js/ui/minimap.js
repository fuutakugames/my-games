import { AREAS, BOSS_HIDEOUT } from '../data/gameData.js';
export class MinimapWidget {
    element;
    canvas;
    ctx;
    compassNeedle;
    size = 104;
    constructor(){
        this.element = document.createElement('div');
        this.element.className = 'pointer-events-auto flex items-start gap-1.5';
        const compassWrap = document.createElement('div');
        compassWrap.className = 'w-11 h-11 rounded-full glass-card border-2 border-amber-300 flex items-center justify-center relative shadow-md shrink-0';
        compassWrap.title = '方位じしん';
        this.compassNeedle = document.createElement('div');
        this.compassNeedle.className = 'w-full h-full flex flex-col items-center justify-center';
        this.compassNeedle.innerHTML = `
      <span class="text-[9px] font-black text-red-600 leading-none">北</span>
      <span class="text-[11px] leading-none text-red-500 -mt-0.5">▲</span>
      <span class="text-[9px] leading-none text-slate-400 -mt-1">▼</span>
    `;
        compassWrap.appendChild(this.compassNeedle);
        const mapFrame = document.createElement('div');
        mapFrame.className = 'rounded-2xl overflow-hidden border-2 border-white/90 shadow-lg bg-emerald-100/90 relative';
        mapFrame.style.width = `${this.size}px`;
        mapFrame.style.height = `${this.size}px`;
        this.canvas = document.createElement('canvas');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = this.size * dpr;
        this.canvas.height = this.size * dpr;
        this.canvas.style.width = `${this.size}px`;
        this.canvas.style.height = `${this.size}px`;
        this.ctx = this.canvas.getContext('2d');
        this.ctx.scale(dpr, dpr);
        mapFrame.appendChild(this.canvas);
        this.element.appendChild(compassWrap);
        this.element.appendChild(mapFrame);
    }
    update(playerX, playerZ, playerYaw, cameraYaw, solvedAreaIds, bossUnlocked, time) {
        const deg = cameraYaw * 180 / Math.PI;
        this.compassNeedle.style.transform = `rotate(${deg.toFixed(1)}deg)`;
        const ctx = this.ctx;
        const S = this.size;
        const toMap = (v)=>(v + 40) / 80 * S;
        ctx.clearRect(0, 0, S, S);
        ctx.fillStyle = '#9BE27C';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(toMap(-3.5), toMap(-28), 7 / 80 * S, 54 / 80 * S);
        for (const rz of [
            15,
            -2,
            -17
        ]){
            ctx.fillRect(toMap(-22), toMap(rz - 2.6), 44 / 80 * S, 5.2 / 80 * S);
        }
        ctx.fillStyle = '#FDE9B8';
        ctx.beginPath();
        ctx.arc(toMap(0), toMap(4), 7 / 80 * S, 0, Math.PI * 2);
        ctx.fill();
        const pulse = 1 + Math.sin(time * 6) * 0.25;
        for (const area of AREAS){
            const mx = toMap(area.spotX);
            const my = toMap(area.spotZ);
            const solved = solvedAreaIds.has(area.id);
            if (!solved) {
                ctx.fillStyle = 'rgba(255, 95, 162, 0.32)';
                ctx.beginPath();
                ctx.arc(mx, my, 6.2 * pulse, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.fillStyle = solved ? '#22C55E' : area.color;
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(mx, my, solved ? 3.5 : 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }
        const bx = toMap(BOSS_HIDEOUT.spotX);
        const by = toMap(BOSS_HIDEOUT.spotZ);
        if (bossUnlocked) {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.45)';
            ctx.beginPath();
            ctx.arc(bx, by, 7.5 * pulse, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = bossUnlocked ? '#FACC15' : '#7C3AED';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(bx, by, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const px = toMap(playerX);
        const py = toMap(playerZ);
        ctx.save();
        ctx.translate(px, py);
        ctx.fillStyle = 'rgba(236, 72, 153, 0.35)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 9, Math.atan2(Math.cos(playerYaw), Math.sin(playerYaw)) - 0.45, Math.atan2(Math.cos(playerYaw), Math.sin(playerYaw)) + 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#EC4899';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}
