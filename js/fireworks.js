/**
 * 3D 烟花：散开成星云时从树周围炸开几束火星。
 *
 * 所有火星共用一个 Points 对象，预分配固定容量，逐帧更新 position 和 color，
 * 不产生临时对象，也不会在烟花密集时触发 GC 抖动。
 */
import * as THREE from 'three';
import { scene } from './scene.js';
import { createGoldLeafTexture } from './utils.js';

const MAX = 900;
const GRAVITY = 9.5;
const PALETTE = [
    new THREE.Color(0xffd970),
    new THREE.Color(0xff4d4d),
    new THREE.Color(0xfff3d6),
    new THREE.Color(0xffb703),
];

const positions = new Float32Array(MAX * 3);
const colors = new Float32Array(MAX * 3);
const baseColors = new Float32Array(MAX * 3);
const velocities = new Float32Array(MAX * 3);
const life = new Float32Array(MAX);
const maxLife = new Float32Array(MAX);

let cursor = 0;
let system = null;

export function initFireworks() {
    for (let i = 0; i < MAX; i++) {
        positions[i * 3 + 1] = -9999;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: 1.1,
        map: createGoldLeafTexture(),
        vertexColors: true,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });

    system = new THREE.Points(geometry, material);
    system.frustumCulled = false;
    scene.add(system);
}

/** 在树周围爆开 bursts 束烟花，每束约 110 粒火星。 */
export function burstFireworks(bursts = 3) {
    for (let b = 0; b < bursts; b++) {
        const cx = (Math.random() - 0.5) * 24;
        const cy = -5 + Math.random() * 18;
        const cz = (Math.random() - 0.5) * 14;
        const color = PALETTE[Math.floor(Math.random() * PALETTE.length)];
        const perBurst = 110;

        for (let i = 0; i < perBurst; i++) {
            const idx = cursor;
            cursor = (cursor + 1) % MAX;
            const p = idx * 3;

            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const speed = 6 + Math.random() * 12;
            const sinPhi = Math.sin(phi);

            positions[p] = cx;
            positions[p + 1] = cy;
            positions[p + 2] = cz;

            velocities[p] = sinPhi * Math.cos(theta) * speed;
            velocities[p + 1] = Math.cos(phi) * speed;
            velocities[p + 2] = sinPhi * Math.sin(theta) * speed;

            baseColors[p] = color.r;
            baseColors[p + 1] = color.g;
            baseColors[p + 2] = color.b;
            colors[p] = color.r;
            colors[p + 1] = color.g;
            colors[p + 2] = color.b;

            life[idx] = 0.9 + Math.random() * 0.7;
            maxLife[idx] = life[idx];
        }
    }
}

export function updateFireworks(dt) {
    if (!system) return;
    let dirty = false;

    for (let i = 0; i < MAX; i++) {
        if (life[i] <= 0) continue;
        dirty = true;
        life[i] -= dt;
        const p = i * 3;

        if (life[i] <= 0) {
            positions[p + 1] = -9999;
            colors[p] = 0;
            colors[p + 1] = 0;
            colors[p + 2] = 0;
            continue;
        }

        velocities[p + 1] -= GRAVITY * dt;
        positions[p] += velocities[p] * dt;
        positions[p + 1] += velocities[p + 1] * dt;
        positions[p + 2] += velocities[p + 2] * dt;

        const k = life[i] / maxLife[i];
        colors[p] = baseColors[p] * k;
        colors[p + 1] = baseColors[p + 1] * k;
        colors[p + 2] = baseColors[p + 2] * k;
    }

    if (dirty) {
        system.geometry.attributes.position.needsUpdate = true;
        system.geometry.attributes.color.needsUpdate = true;
    }
}
