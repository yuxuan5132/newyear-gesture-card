import * as THREE from 'three';

/** 帧率无关的阻尼系数，保证 60Hz 与 144Hz 手感一致。 */
export function damp(k, dt) {
    return 1 - Math.exp(-k * dt);
}

/** 生成红包上的金色斜纹贴图。 */
export function createPacketTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#c8102e';
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = 'rgba(255, 217, 112, 0.45)';
    ctx.lineWidth = 2;
    for (let i = -128; i < 256; i += 24) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + 128, 128);
        ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 217, 112, 0.9)';
    ctx.beginPath();
    ctx.arc(64, 64, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8102e';
    ctx.font = '400 22px "Songti SC", "SimSun", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('福', 64, 65);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    return texture;
}

/** 生成树顶的「福」字斗方，透明底菱形，始终正对镜头。 */
export function createFuTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    ctx.translate(size / 2, size / 2);
    ctx.rotate(Math.PI / 4);

    ctx.shadowColor = 'rgba(255, 190, 60, 0.65)';
    ctx.shadowBlur = 28;
    ctx.fillStyle = '#c8102e';
    ctx.fillRect(-172, -172, 344, 344);
    ctx.shadowBlur = 0;

    ctx.strokeStyle = '#ffe6a3';
    ctx.lineWidth = 10;
    ctx.strokeRect(-160, -160, 320, 320);
    ctx.lineWidth = 3;
    ctx.strokeRect(-140, -140, 280, 280);

    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#fff0bf';
    ctx.shadowColor = 'rgba(255, 210, 100, 0.9)';
    ctx.shadowBlur = 24;
    ctx.font = '400 224px "Songti SC", "STSong", "SimSun", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('福', 0, 14);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

/** 生成飘落金箔与烟花火星共用的菱形光斑贴图。 */
export function createGoldLeafTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255, 248, 220, 1)');
    gradient.addColorStop(0.45, 'rgba(255, 210, 100, 0.75)');
    gradient.addColorStop(1, 'rgba(255, 180, 40, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);

    ctx.fillStyle = 'rgba(255, 240, 190, 0.95)';
    ctx.beginPath();
    ctx.moveTo(16, 5);
    ctx.lineTo(25, 16);
    ctx.lineTo(16, 27);
    ctx.lineTo(7, 16);
    ctx.closePath();
    ctx.fill();

    return new THREE.CanvasTexture(canvas);
}

/**
 * 生成一张本地的「拜年卡」占位图。
 * 没有上传照片时也能看到成排的红金福字卡，离线不依赖任何图床。
 */
export function createPlaceholderTexture(index) {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#8c0d1c');
    gradient.addColorStop(1, '#32030a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255, 217, 112, 0.8)';
    ctx.lineWidth = 5;
    ctx.strokeRect(16, 16, size - 32, size - 32);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, size - 48, size - 48);

    ctx.strokeStyle = 'rgba(255, 217, 112, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(128 + Math.cos(a) * 78, 108 + Math.sin(a) * 78);
        ctx.lineTo(128 + Math.cos(a) * 102, 108 + Math.sin(a) * 102);
        ctx.stroke();
    }

    const chars = ['福', '春', '喜', '顺', '安', '旺'];
    ctx.fillStyle = '#ffe9a8';
    ctx.shadowColor = 'rgba(255, 200, 80, 0.7)';
    ctx.shadowBlur = 16;
    ctx.font = '400 104px "Songti SC", "STSong", "SimSun", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(chars[index % chars.length], 128, 114);

    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 233, 168, 0.85)';
    ctx.font = '400 16px "Songti SC", "SimSun", serif';
    ctx.fillText('换上你的照片', 128, 214);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}
