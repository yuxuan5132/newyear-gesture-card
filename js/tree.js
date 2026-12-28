/**
 * 树身：红包、灯笼、金盒、金球、铜钱，顶端的「福」字斗方，悬浮金尘。
 *
 * 装饰物和金尘全部走 InstancedMesh：同一种「几何体 + 材质」的组合只提交一次
 * draw call。合起来 3500 个粒子从 3500 次 draw call 降到 6 次，
 * 这是中低端设备能跑满帧的关键。
 */
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { mainGroup, camera, clock } from './scene.js';
import { Particle, particleSystem, registerInstancedMesh } from './particle.js';
import { createPacketTexture, createFuTexture } from './utils.js';

let plaque = null;

export function createTree() {
    const geo = {
        sphere: new THREE.SphereGeometry(0.5, 32, 32),
        box: new THREE.BoxGeometry(0.55, 0.55, 0.55),
        packet: new THREE.BoxGeometry(0.62, 0.85, 0.12),
        coin: new THREE.CylinderGeometry(0.32, 0.32, 0.06, 24),
    };

    const mat = {
        gold: new THREE.MeshStandardMaterial({
            color: CONFIG.colors.champagneGold,
            metalness: 1.0, roughness: 0.12,
            envMapIntensity: 2.0,
            emissive: 0x553800, emissiveIntensity: 0.35,
        }),
        red: new THREE.MeshPhysicalMaterial({
            color: CONFIG.colors.chinaRed,
            metalness: 0.25, roughness: 0.22, clearcoat: 1.0,
            emissive: 0x550308, emissiveIntensity: 0.5,
        }),
        packet: new THREE.MeshStandardMaterial({
            map: createPacketTexture(),
            metalness: 0.3, roughness: 0.35,
            emissive: 0x330206, emissiveIntensity: 0.25,
        }),
    };

    // 每种装饰物的出现权重，加起来是 1
    const kinds = [
        { type: 'RED_PACKET',   geo: geo.packet, mat: mat.packet, weight: 0.30 },
        { type: 'LANTERN',      geo: geo.sphere, mat: mat.red,    weight: 0.26 },
        { type: 'GOLD_BOX',     geo: geo.box,    mat: mat.gold,   weight: 0.22 },
        { type: 'GOLD_SPHERE',  geo: geo.sphere, mat: mat.gold,   weight: 0.17 },
        { type: 'COIN',         geo: geo.coin,   mat: mat.gold,   weight: 0.05 },
    ];

    // InstancedMesh 的容量必须提前确定，所以先掷骰子决定每种各有几个
    const assignments = rollKinds(kinds, CONFIG.particles.count);

    kinds.forEach((kind, k) => {
        const total = assignments[k];
        if (!total) return;

        const instanced = makeInstancedMesh(kind.geo, kind.mat, total);

        for (let i = 0; i < total; i++) {
            const holder = new THREE.Object3D();
            holder.scale.setScalar(0.4 + Math.random() * 0.5);
            holder.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
            particleSystem.push(new Particle(holder, kind.type, false, { mesh: instanced, index: i }));
        }
    });

    plaque = createPlaque();
    mainGroup.add(plaque);
}

/** 按权重把 total 个名额分配给各种装饰物。 */
function rollKinds(kinds, total) {
    const counts = new Array(kinds.length).fill(0);

    for (let i = 0; i < total; i++) {
        let r = Math.random();
        let k = 0;
        while (k < kinds.length - 1 && (r -= kinds[k].weight) >= 0) k++;
        counts[k]++;
    }

    return counts;
}

function makeInstancedMesh(geometry, material, count) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mainGroup.add(mesh);
    return registerInstancedMesh(mesh);
}

/**
 * 让「福」字斗方始终正对镜头。
 * 整棵树持续自转，平面若不跟随镜头会转到侧面变成一条线。
 */
export function updatePlaque() {
    if (!plaque) return;

    plaque.lookAt(camera.position);
    plaque.material.emissiveIntensity = 0.75 + 0.35 * Math.sin(clock.elapsedTime * 1.6);
}

function createPlaque() {
    const texture = createFuTexture();
    const geometry = new THREE.PlaneGeometry(3.8, 3.8);
    const material = new THREE.MeshStandardMaterial({
        map: texture,
        emissiveMap: texture,
        emissive: 0xffc866,
        emissiveIntensity: 0.9,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
        roughness: 0.35,
    });

    const plaque = new THREE.Mesh(geometry, material);
    plaque.position.set(0, CONFIG.particles.treeHeight / 2 + 1.9, 0);
    return plaque;
}

/** 悬浮的金色尘埃，只在「散开」状态下可见。 */
export function createDust() {
    const count = CONFIG.particles.dustCount;
    if (!count) return;

    const geometry = new THREE.TetrahedronGeometry(0.08, 0);
    const material = new THREE.MeshBasicMaterial({ color: 0xffeebb, transparent: true, opacity: 0.8 });
    const instanced = makeInstancedMesh(geometry, material, count);

    for (let i = 0; i < count; i++) {
        const holder = new THREE.Object3D();
        holder.scale.setScalar(0.5 + Math.random());
        particleSystem.push(new Particle(holder, 'DUST', true, { mesh: instanced, index: i }));
    }
}
