/**
 * 飘落的金箔。挂在 scene 而非 mainGroup 上，所以树旋转时金箔不会跟着转。
 */
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { scene, clock } from './scene.js';
import { createGoldLeafTexture } from './utils.js';

const AREA = { x: 100, y: 60, z: 60 };
const RESET_BELOW = -30;
const RESET_TO = 30;

let snowSystem = null;
let fallSpeeds = null;
let swayAmounts = null;

export function createSnow() {
    const count = CONFIG.particles.snowCount;
    const positions = new Float32Array(count * 3);
    fallSpeeds = new Float32Array(count);
    swayAmounts = new Float32Array(count);

    for (let i = 0; i < count; i++) {
        positions[i * 3] = THREE.MathUtils.randFloatSpread(AREA.x);
        positions[i * 3 + 1] = THREE.MathUtils.randFloatSpread(AREA.y);
        positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(AREA.z);

        fallSpeeds[i] = 3 + Math.random() * 7;
        swayAmounts[i] = 0.3 + Math.random() * 0.7;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        color: CONFIG.colors.champagneGold,
        size: 0.6,
        map: createGoldLeafTexture(),
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });

    snowSystem = new THREE.Points(geometry, material);
    snowSystem.frustumCulled = false;
    scene.add(snowSystem);
}

export function updateSnow(dt) {
    if (!snowSystem) return;

    const positions = snowSystem.geometry.attributes.position.array;
    const t = clock.elapsedTime;

    for (let i = 0; i < CONFIG.particles.snowCount; i++) {
        positions[i * 3 + 1] -= fallSpeeds[i] * dt;
        positions[i * 3] += Math.sin(t * 1.6 + i) * swayAmounts[i] * dt;

        if (positions[i * 3 + 1] < RESET_BELOW) {
            positions[i * 3] = THREE.MathUtils.randFloatSpread(AREA.x);
            positions[i * 3 + 1] = RESET_TO;
            positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(AREA.z);
        }
    }

    snowSystem.geometry.attributes.position.needsUpdate = true;
}
