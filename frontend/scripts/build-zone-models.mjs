// Sinh file public/models/resort-zones.glb cho bản đồ Khu Vực 3D.
//
// Chạy:  npm run models:build
//
// Mỗi khu là một node đặt tên theo key ("parking", "pool", ...), thêm node "palm" cho cây dừa.
// Tối ưu cho máy yếu: mọi chi tiết dùng chung 5 vật liệu (matte, metal, glass, glow, water) và
// màu lưu theo từng đỉnh (vertex color), nên mỗi khu được gộp còn tối đa 5 mesh = tối đa 5 lần vẽ.
//
// Đây là "nguồn" model dựng bằng script. Người làm thiết kế có thể thay file .glb bằng bản xuất
// từ Blender, miễn giữ đúng tên node và tên vật liệu (glow / water dùng cho hiệu ứng hover).

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BASE_HEIGHT, ZONE_LAYOUTS, layoutToWorld } from '../src/guest/components/area/zoneLayout.js';

const OUTPUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/models/resort-zones.glb');
const T = BASE_HEIGHT;

// GLTFExporter dùng FileReader của trình duyệt; Node không có nên tự cài bản tối giản
globalThis.FileReader ??= class {
    readAsArrayBuffer(blob) {
        blob.arrayBuffer().then((buffer) => {
            this.result = buffer;
            this.onloadend?.();
        });
    }
};

// ---------------------------------------------------------------------------
// Vật liệu dùng chung. emissiveIntensity để 1, cường độ thật do trang web đặt (sáng hơn khi hover)
// ---------------------------------------------------------------------------
const MATERIALS = {
    matte: new THREE.MeshStandardMaterial({ name: 'matte', vertexColors: true, roughness: 0.72 }),
    metal: new THREE.MeshStandardMaterial({ name: 'metal', vertexColors: true, metalness: 0.85, roughness: 0.3 }),
    glass: new THREE.MeshStandardMaterial({ name: 'glass', vertexColors: true, metalness: 0.3, roughness: 0.1, transparent: true, opacity: 0.45 }),
    glow: new THREE.MeshStandardMaterial({ name: 'glow', vertexColors: true, roughness: 0.4, emissive: new THREE.Color('#ffad42') }),
    water: new THREE.MeshStandardMaterial({ name: 'water', vertexColors: true, roughness: 0.15, emissive: new THREE.Color('#0e8f86'), transparent: true, opacity: 0.92 }),
};

const C = {
    cream: '#ece5d3', gold: '#b8973a', dark: '#1d1d1d', wood: '#7a5f3b', leaf: '#2e6b47', leaf2: '#3c7f55',
    stone: '#5a5245', asphalt: '#2a2d31', white: '#e8e6e1', sand: '#c9a96e', court: '#1f4d6b',
    lawn: '#24452f', roof: '#8c6d2a', teal: '#2bb5a8', glass: '#9fd4e8', windowDark: '#2b2418', thatch: '#a88a55',
};

// ---------------------------------------------------------------------------
// Ghép hình: mỗi chi tiết được biến đổi về đúng vị trí rồi dồn vào nhóm theo vật liệu
// ---------------------------------------------------------------------------
const tf = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx = s, sy = s, sz = s } = {}) =>
    new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
        new THREE.Vector3(sx, sy, sz)
    );
const chain = (...matrices) => matrices.reduce((acc, m) => acc.multiply(m), new THREE.Matrix4());

class Builder {
    constructor() {
        this.parts = {};
    }

    add(geometry, material, color, matrix) {
        const g = geometry.clone().applyMatrix4(matrix);
        g.deleteAttribute('uv'); // không dùng texture
        const c = new THREE.Color(color);
        const colors = new Uint8Array(g.attributes.position.count * 3);
        for (let i = 0; i < g.attributes.position.count; i += 1) {
            colors[i * 3] = Math.round(c.r * 255);
            colors[i * 3 + 1] = Math.round(c.g * 255);
            colors[i * 3 + 2] = Math.round(c.b * 255);
        }
        g.setAttribute('color', new THREE.BufferAttribute(colors, 3, true));
        (this.parts[material] ??= []).push(g);
    }

    box(w, h, d, material, color, at = {}, parent = new THREE.Matrix4()) {
        this.add(new THREE.BoxGeometry(w, h, d), material, color, chain(parent, tf(at)));
    }

    cyl(rTop, rBottom, h, segments, material, color, at = {}, parent = new THREE.Matrix4()) {
        this.add(new THREE.CylinderGeometry(rTop, rBottom, h, segments), material, color, chain(parent, tf(at)));
    }

    cone(r, h, segments, material, color, at = {}, parent = new THREE.Matrix4()) {
        this.add(new THREE.ConeGeometry(r, h, segments), material, color, chain(parent, tf(at)));
    }

    sphere(r, material, color, at = {}, parent = new THREE.Matrix4()) {
        this.add(new THREE.SphereGeometry(r, 8, 6), material, color, chain(parent, tf(at)));
    }

    build(name) {
        const group = new THREE.Group();
        group.name = name;
        Object.entries(this.parts).forEach(([material, geometries]) => {
            const mesh = new THREE.Mesh(mergeGeometries(geometries, false), MATERIALS[material]);
            mesh.name = `${name}_${material}`;
            group.add(mesh);
        });
        return group;
    }
}

// ---------------------------------------------------------------------------
// Chi tiết dùng lại
// ---------------------------------------------------------------------------
const addPalm = (b, { x = 0, y = 0, z = 0, scale = 1, lean = 0.2, rot = 0 } = {}) => {
    const base = chain(tf({ x, y, z, ry: rot, s: scale }), tf({ rz: lean }));
    // Thân cong: 3 đoạn lệch dần
    b.cyl(0.042, 0.052, 0.32, 7, 'matte', C.wood, { y: 0.16 }, base);
    b.cyl(0.036, 0.042, 0.32, 7, 'matte', C.wood, { x: 0.018, y: 0.46, rz: -0.08 }, base);
    b.cyl(0.03, 0.036, 0.3, 7, 'matte', C.wood, { x: 0.045, y: 0.75, rz: -0.14 }, base);
    const crown = chain(base, tf({ x: 0.06, y: 0.92 }));
    for (let i = 0; i < 8; i += 1) {
        const leaf = chain(crown, tf({ ry: (i * Math.PI * 2) / 8 }));
        b.box(0.5, 0.012, 0.11, 'matte', i % 2 ? C.leaf : C.leaf2, { x: 0.22, y: -0.06, rz: -0.45 }, leaf);
    }
    [0, 2.1, 4.2].forEach((a) => b.sphere(0.038, 'matte', '#5b4630', { x: Math.cos(a) * 0.05, y: -0.06, z: Math.sin(a) * 0.05 }, crown));
};

const addConeTree = (b, x, z, scale = 0.8) => {
    const at = tf({ x, y: T, z, s: scale });
    b.cyl(0.035, 0.05, 0.36, 6, 'matte', '#5b4630', { y: 0.18 }, at);
    b.cone(0.2, 0.5, 7, 'matte', C.leaf, { y: 0.55 }, at);
};

const addLounger = (b, x, y, z, ry = 0) => {
    const at = tf({ x, y, z, ry });
    b.box(0.12, 0.035, 0.3, 'matte', C.white, { y: 0.03 }, at);
    b.box(0.12, 0.1, 0.035, 'matte', C.white, { y: 0.07, z: -0.13, rx: -0.45 }, at);
};

const addUmbrella = (b, x, y, z, color, radius = 0.26) => {
    b.cyl(0.011, 0.011, 0.42, 6, 'metal', C.gold, { x, y: y + 0.21, z });
    b.cone(radius, 0.13, 10, 'matte', color, { x, y: y + 0.45, z });
};

const addLamp = (b, x, z) => {
    b.cyl(0.014, 0.018, 0.5, 6, 'metal', C.gold, { x, y: T + 0.25, z });
    b.sphere(0.05, 'glow', C.windowDark, { x, y: T + 0.52, z });
};

// ---------------------------------------------------------------------------
// Các khu
// ---------------------------------------------------------------------------
const buildParking = (b, w, d) => {
    b.box(w * 0.92, 0.02, d * 0.8, 'matte', C.asphalt, { y: T + 0.01 });
    const slots = 7;
    const slotX = (i) => -w * 0.4 + (i * w * 0.8) / slots;
    for (let i = 0; i <= slots; i += 1) b.box(0.03, 0.022, d * 0.3, 'matte', C.white, { x: slotX(i), y: T + 0.012, z: -d * 0.2 });
    const cars = { 0: '#67b7dc', 1: C.gold, 2: '#c9c9c9', 4: '#8a3b3b', 5: C.white };
    Object.entries(cars).forEach(([slot, color]) => {
        const at = tf({ x: slotX(Number(slot) + 0.5), y: T, z: -d * 0.2 });
        b.box(0.28, 0.1, 0.44, 'matte', color, { y: 0.085 }, at);
        b.box(0.24, 0.085, 0.22, 'glass', '#1d2328', { y: 0.175, z: -0.02 }, at);
        [[-0.15, -0.14], [0.15, -0.14], [-0.15, 0.14], [0.15, 0.14]].forEach(([wx, wz]) =>
            b.cyl(0.045, 0.045, 0.03, 10, 'matte', '#111111', { x: wx, y: 0.045, z: wz, rz: Math.PI / 2 }, at));
    });
    // Chòi valet mái vàng
    const booth = tf({ x: w * 0.36, y: T, z: d * 0.22 });
    b.box(0.5, 0.3, 0.34, 'matte', C.cream, { y: 0.15 }, booth);
    b.box(0.46, 0.1, 0.35, 'glow', C.windowDark, { y: 0.2 }, booth);
    b.box(0.62, 0.04, 0.46, 'metal', C.gold, { y: 0.32 }, booth);
    [-0.42, -0.14, 0.14].forEach((x) => addLamp(b, x * w, d * 0.36));
};

const buildRestaurant = (b, w, d) => {
    b.box(w * 0.9, 0.03, d * 0.85, 'matte', C.stone, { y: T + 0.015 });
    const bw = w * 0.52;
    const bd = d * 0.55;
    const bz = -d * 0.1;
    b.box(bw, 0.78, bd, 'matte', C.cream, { y: T + 0.42, z: bz });
    b.box(bw * 0.9, 0.42, 0.02, 'glass', C.glass, { y: T + 0.3, z: bz + bd / 2 + 0.012 });
    b.box(bw + 0.02, 0.1, bd + 0.02, 'glow', C.windowDark, { y: T + 0.64, z: bz });
    for (let i = 0; i < 6; i += 1) {
        b.cyl(0.03, 0.03, 0.78, 8, 'metal', C.gold, { x: -bw / 2 + (i * bw) / 5, y: T + 0.42, z: bz + bd / 2 + 0.08 });
    }
    // Mái chóp phủ khít hình chữ nhật + viền vàng
    b.cone(Math.SQRT1_2, 0.45, 4, 'matte', C.roof, { ry: Math.PI / 4 }, tf({ y: T + 0.81 + 0.225, z: bz, sx: bw * 1.15, sz: bd * 1.2 }));
    b.box(bw * 1.17, 0.04, bd * 1.22, 'metal', C.gold, { y: T + 0.82, z: bz });
    // Bàn và dù ngoài sân hiên
    [-0.36, -0.12, 0.12, 0.36].forEach((x, i) => {
        b.cyl(0.09, 0.09, 0.025, 12, 'matte', C.cream, { x: x * w, y: T + 0.13, z: d * 0.32 });
        addUmbrella(b, x * w, T + 0.03, d * 0.32, i % 2 ? C.cream : C.gold, 0.2);
    });
    addLamp(b, -w * 0.43, d * 0.36);
    addLamp(b, w * 0.43, d * 0.36);
};

const buildPool = (b, w, d) => {
    b.box(w * 0.9, 0.04, d * 0.82, 'matte', '#6b604f', { y: T + 0.02 });
    b.box(w * 0.72, 0.05, d * 0.54, 'metal', C.gold, { y: T + 0.035, z: -d * 0.08 });
    b.box(w * 0.69, 0.05, d * 0.5, 'water', C.teal, { y: T + 0.05, z: -d * 0.08 });
    b.cyl(0.22, 0.22, 0.06, 20, 'metal', C.gold, { x: w * 0.34, y: T + 0.05, z: d * 0.26 });
    b.cyl(0.19, 0.19, 0.065, 20, 'water', C.teal, { x: w * 0.34, y: T + 0.056, z: d * 0.26 });
    [-0.36, -0.26, -0.12, -0.02, 0.12].forEach((x) => addLounger(b, x * w, T + 0.04, d * 0.3));
    [-0.31, -0.07].forEach((x, i) => addUmbrella(b, x * w, T + 0.04, d * 0.3, i ? C.cream : C.gold, 0.2));
    addPalm(b, { x: -w * 0.43, y: T, z: -d * 0.3, scale: 0.8, lean: 0.2 });
    addPalm(b, { x: w * 0.43, y: T, z: -d * 0.32, scale: 0.85, lean: -0.22, rot: 1.4 });
};

const buildSpa = (b, w, d) => {
    b.box(w * 0.9, 0.03, d * 0.85, 'matte', C.lawn, { y: T + 0.015 });
    [-0.4, -0.3, -0.2, -0.1].forEach((x) => b.cyl(0.08, 0.08, 0.012, 8, 'matte', C.stone, { x: x * w, y: T + 0.035, z: d * 0.05 }));
    // Chòi bát giác: đế đá, 8 cột vàng, mái kem, đèn bên trong
    b.cyl(0.5, 0.52, 0.06, 8, 'matte', C.stone, { y: T + 0.05 });
    for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI * 2) / 8;
        b.cyl(0.022, 0.022, 0.36, 6, 'metal', C.gold, { x: Math.cos(a) * 0.42, y: T + 0.26, z: Math.sin(a) * 0.42 });
    }
    b.cyl(0.3, 0.3, 0.24, 8, 'glow', C.windowDark, { y: T + 0.2 });
    b.cone(0.68, 0.32, 8, 'matte', C.cream, { y: T + 0.6 });
    b.sphere(0.045, 'metal', C.gold, { y: T + 0.78 });
    // Hồ sen
    b.cyl(0.3, 0.3, 0.03, 24, 'water', C.teal, { x: w * 0.3, y: T + 0.04, z: d * 0.15 });
    [[0.27, 0.1], [0.33, 0.2], [0.24, 0.22]].forEach(([x, z]) => b.sphere(0.035, 'matte', '#e8a0b4', { x: x * w, y: T + 0.06, z: z * d, sy: 0.5 }));
    [[-0.36, -0.25], [-0.25, 0.3], [0.38, -0.3], [-0.42, 0.05]].forEach(([x, z]) => addConeTree(b, x * w, z * d, 0.75));
    [[0.18, -0.3], [0.24, -0.25]].forEach(([x, z]) => b.sphere(0.06, 'matte', C.stone, { x: x * w, y: T + 0.05, z: z * d, sy: 0.55 }));
};

const buildSport = (b, w, d) => {
    b.box(w * 0.9, 0.025, d * 0.82, 'matte', '#3b3a36', { y: T + 0.012 });
    [-0.22, 0.22].forEach((cx) => {
        const at = tf({ x: cx * w, y: T + 0.03 });
        const cw = w * 0.38;
        const cd = d * 0.62;
        b.box(cw, 0.02, cd, 'matte', C.court, {}, at);
        // Vạch sân
        b.box(cw, 0.022, 0.02, 'matte', C.white, { z: cd / 2 - 0.01 }, at);
        b.box(cw, 0.022, 0.02, 'matte', C.white, { z: -cd / 2 + 0.01 }, at);
        b.box(0.02, 0.022, cd, 'matte', C.white, { x: cw / 2 - 0.01 }, at);
        b.box(0.02, 0.022, cd, 'matte', C.white, { x: -cw / 2 + 0.01 }, at);
        b.box(cw, 0.022, 0.015, 'matte', C.white, {}, at);
        // Lưới và cột lưới
        b.box(0.015, 0.14, cd, 'matte', C.white, { y: 0.08 }, at);
        b.cyl(0.012, 0.012, 0.18, 6, 'metal', C.gold, { y: 0.09, z: cd / 2 + 0.03 }, at);
        b.cyl(0.012, 0.012, 0.18, 6, 'metal', C.gold, { y: 0.09, z: -cd / 2 - 0.03 }, at);
    });
    // Hàng rào cột vàng quanh sân
    for (let i = 0; i <= 10; i += 1) {
        const x = -w * 0.43 + (i * w * 0.86) / 10;
        b.cyl(0.01, 0.01, 0.2, 5, 'metal', C.gold, { x, y: T + 0.1, z: -d * 0.39 });
        b.cyl(0.01, 0.01, 0.2, 5, 'metal', C.gold, { x, y: T + 0.1, z: d * 0.39 });
    }
    b.box(0.4, 0.05, 0.1, 'matte', C.wood, { y: T + 0.06, z: d * 0.36 });
};

const buildBeach = (b, w, d) => {
    b.box(w * 0.92, 0.03, d * 0.85, 'matte', C.sand, { y: T + 0.015 });
    [-0.34, -0.17, 0, 0.17].forEach((x, i) => {
        addUmbrella(b, x * w, T + 0.03, -d * 0.05, i % 2 ? C.cream : C.gold, 0.28);
        addLounger(b, x * w - 0.1, T + 0.03, d * 0.18, 0.15);
        addLounger(b, x * w + 0.1, T + 0.03, d * 0.18, -0.15);
    });
    // Quầy bar mái lá
    const hut = tf({ x: w * 0.36, y: T + 0.03, z: -d * 0.12 });
    [[-0.16, -0.12], [0.16, -0.12], [-0.16, 0.12], [0.16, 0.12]].forEach(([x, z]) => b.cyl(0.015, 0.015, 0.36, 6, 'matte', C.wood, { x, y: 0.18, z }, hut));
    b.box(0.36, 0.14, 0.08, 'matte', C.wood, { y: 0.07, z: 0.14 }, hut);
    b.box(0.34, 0.06, 0.26, 'glow', C.windowDark, { y: 0.2 }, hut);
    b.cone(0.34, 0.22, 8, 'matte', C.thatch, { y: 0.47 }, hut);
    addPalm(b, { x: -w * 0.46, y: T, z: -d * 0.32, scale: 0.8, lean: -0.25 });
    addPalm(b, { x: w * 0.47, y: T, z: d * 0.28, scale: 0.85, lean: 0.25, rot: 1.2 });
};

// Tòa nhà 6 cấp: Lối Vào, Tầng 1-4, Sky Bar
const buildResidence = (b, w, d) => {
    const fw = w * 0.6;
    const fd = d * 0.6;
    const LH = 0.42;
    for (let level = 0; level < 6; level += 1) {
        const at = tf({ y: T + level * LH });
        if (level === 0) {
            b.box(fw * 1.12, LH * 0.8, fd * 1.12, 'glass', '#2a3a40', { y: LH * 0.4 }, at);
            b.box(fw, LH * 0.6, fd, 'glow', C.windowDark, { y: LH * 0.35 }, at);
            [-0.42, -0.14, 0.14, 0.42].forEach((x) => b.box(0.05, LH * 0.8, 0.05, 'metal', C.gold, { x: x * fw * 1.12, y: LH * 0.4, z: (fd * 1.12) / 2 + 0.02 }, at));
            b.box(fw * 1.2, 0.04, fd * 1.2, 'metal', C.gold, { y: LH * 0.82 }, at);
        } else if (level === 5) {
            b.box(fw * 0.72, LH * 0.75, fd * 0.72, 'glass', C.glass, { y: LH * 0.375 }, at);
            b.box(fw * 0.9, 0.04, fd * 0.9, 'metal', C.gold, { y: LH * 0.78 }, at);
            for (let i = 0; i < 8; i += 1) {
                const x = -fw * 0.45 + (i * fw * 0.9) / 7;
                b.box(0.015, 0.12, 0.015, 'metal', C.gold, { x, y: 0.06, z: fd * 0.45 }, at);
            }
            b.box(fw * 0.9, 0.012, 0.015, 'metal', C.gold, { y: 0.12, z: fd * 0.45 }, at);
        } else {
            b.box(fw, LH * 0.8, fd, 'matte', C.cream, { y: LH * 0.4 }, at);
            b.box(fw + 0.02, LH * 0.3, fd + 0.02, 'glow', C.windowDark, { y: LH * 0.42 }, at);
            // Trụ dọc chia ô cửa sổ
            for (let i = 1; i < 6; i += 1) {
                b.box(0.025, LH * 0.32, fd + 0.03, 'matte', C.cream, { x: -fw / 2 + (i * fw) / 6, y: LH * 0.42 }, at);
            }
            b.box(fw * 1.06, 0.05, fd * 1.06, 'metal', C.gold, { y: LH * 0.82 }, at);
        }
    }
};

const BUILDERS = {
    parking: buildParking,
    restaurant: buildRestaurant,
    pool: buildPool,
    spa: buildSpa,
    sport: buildSport,
    beach: buildBeach,
    residence: buildResidence,
};

// ---------------------------------------------------------------------------
// Xuất file
// ---------------------------------------------------------------------------
const scene = new THREE.Scene();
Object.entries(BUILDERS).forEach(([key, build]) => {
    const { size: [w, d] } = layoutToWorld(ZONE_LAYOUTS[key]);
    const builder = new Builder();
    build(builder, w, d);
    scene.add(builder.build(key));
});
const palm = new Builder();
addPalm(palm, { lean: 0 });
scene.add(palm.build('palm'));

const summary = [];
scene.children.forEach((group) => {
    let vertices = 0;
    group.children.forEach((mesh) => { vertices += mesh.geometry.attributes.position.count; });
    summary.push(`${group.name.padEnd(11)} ${String(group.children.length).padStart(2)} mesh  ${String(vertices).padStart(6)} đỉnh`);
});

new GLTFExporter().parse(
    scene,
    (result) => {
        mkdirSync(dirname(OUTPUT), { recursive: true });
        writeFileSync(OUTPUT, Buffer.from(result));
        console.log(summary.join('\n'));
        console.log(`\nĐã ghi ${OUTPUT} (${(result.byteLength / 1024).toFixed(1)} KB)`);
    },
    (error) => {
        console.error('Xuất .glb thất bại:', error);
        process.exitCode = 1;
    },
    { binary: true }
);
