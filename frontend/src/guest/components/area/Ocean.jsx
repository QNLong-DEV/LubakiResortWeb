import React, { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, PlaneGeometry, ShaderMaterial, UniformsLib, UniformsUtils } from 'three';

// Biển và bãi cát có sóng đánh vào bờ, vẽ bằng một shader trên một mặt phẳng duy nhất:
// - mặt nước nhấp nhô (dịch đỉnh trong vertex shader), phẳng dần khi vào gần bờ
// - các vệt bọt sóng chạy từ ngoài khơi vào bờ
// - mép nước dâng lên bãi cát rồi rút xuống, để lại vệt cát ướt và bọt trắng
// - phía đất liền, cát mờ dần vào nền đất (không có đường viền cứng)

const vertexShader = /* glsl */ `
    #include <fog_pars_vertex>
    uniform float uTime;
    uniform float uShore;
    varying vec3 vWorld;

    void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        float d = world.z - uShore;
        float swell = sin(d * 1.4 - uTime * 1.6 + world.x * 0.12) * 0.05
                    + sin(d * 0.55 - uTime * 0.9 - world.x * 0.21) * 0.04;
        world.y += swell * smoothstep(0.5, 3.0, d);
        vWorld = world.xyz;

        vec4 mvPosition = viewMatrix * world;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
    }
`;

const fragmentShader = /* glsl */ `
    #include <fog_pars_fragment>
    uniform float uTime;
    uniform float uShore;
    uniform vec3 uDeep;
    uniform vec3 uShallow;
    uniform vec3 uFoam;
    uniform vec3 uSand;
    uniform vec3 uWetSand;
    varying vec3 vWorld;

    void main() {
        float x = vWorld.x;
        float d = vWorld.z - uShore;   // > 0: phía biển

        // Mép nước tràn lên rồi rút, lệch pha theo trục x để bờ không thẳng tắp
        float swash = 0.32 * sin(uTime * 0.8 + x * 0.22) + 0.14 * sin(uTime * 1.6 - x * 0.55);
        float edge = d + 0.2 + swash;  // > 0: đang có nước

        vec3 color;
        float alpha = 1.0;

        if (edge < 0.0) {
            // Bãi cát: ướt và sẫm hơn ở sát mép nước, mờ dần vào nền đất phía trong
            color = mix(uSand, uWetSand, smoothstep(-0.7, 0.0, edge));
            alpha = smoothstep(-1.7, -0.75, d);
        } else {
            color = mix(uShallow, uDeep, smoothstep(0.0, 5.0, d));

            // Vệt bọt sóng: pha tăng theo thời gian nên vệt chạy dần vào bờ
            float phase = d * 0.6 + uTime * 0.32 + sin(x * 0.45 + uTime * 0.25) * 0.3 + sin(x * 1.9) * 0.06;
            float band = fract(phase);
            float crest = smoothstep(0.0, 0.05, band) * (1.0 - smoothstep(0.05, 0.25, band));
            crest *= 1.0 - smoothstep(0.8, 4.5, d);

            // Bọt trắng nơi sóng đánh vào cát
            float shoreFoam = 1.0 - smoothstep(0.0, 0.28, edge);

            // Ánh nắng lấp lánh trên mặt nước
            // (ba sóng sin lệch tần số để các đốm sáng không xếp thành lưới đều)
            float glint = pow(max(0.0, sin(x * 3.1 + d * 2.3 + uTime * 1.8)
                                     * sin(x * 1.7 - d * 3.1 - uTime * 1.2)
                                     * sin(x * 0.73 + d * 5.3 + uTime * 0.6)), 18.0);

            color = mix(color, uFoam, max(crest * 0.75, shoreFoam * 0.95));
            color += glint * 0.22 * vec3(1.0, 0.85, 0.55);
        }

        gl_FragColor = vec4(color, alpha);
        #include <colorspace_fragment>
        #include <fog_fragment>
    }
`;

const Ocean = ({ shoreZ, animate = true }) => {
    const depth = 18;
    const landStrip = 1.8;

    const geometry = useMemo(() => new PlaneGeometry(60, depth + landStrip, 120, 70), []);
    const material = useMemo(
        () =>
            new ShaderMaterial({
                vertexShader,
                fragmentShader,
                transparent: true,
                depthWrite: false,
                fog: true,
                uniforms: UniformsUtils.merge([
                    UniformsLib.fog,
                    {
                        uTime: { value: 0 },
                        uShore: { value: shoreZ },
                        uDeep: { value: new Color('#0a2a33') },
                        uShallow: { value: new Color('#1d8a86') },
                        uFoam: { value: new Color('#f4efe2') },
                        uSand: { value: new Color('#c9a96e') },
                        uWetSand: { value: new Color('#7d6640') },
                    },
                ]),
            }),
        [shoreZ]
    );

    useEffect(
        () => () => {
            geometry.dispose();
            material.dispose();
        },
        [geometry, material]
    );

    useFrame((_, delta) => {
        if (animate) material.uniforms.uTime.value += delta;
    });

    // Mặt phẳng bắt đầu từ trong đất liền (landStrip) để có chỗ cho bãi cát và nước tràn lên
    return (
        <mesh
            geometry={geometry}
            material={material}
            rotation-x={-Math.PI / 2}
            position={[0, 0.006, shoreZ - landStrip + (depth + landStrip) / 2]}
        />
    );
};

export default Ocean;
