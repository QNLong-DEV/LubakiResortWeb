import React from 'react';
import { Edges } from '@react-three/drei';
import { BASE_HEIGHT } from './zoneLayout';

// Mô hình low-poly cho từng phân khu, dựng hoàn toàn bằng hình khối cơ bản (không tải file model).
// Mỗi model nhận kích thước nền (w x d) và đặt lên trên mặt nền cao BASE_HEIGHT.
// Đây là bản "code" - nguồn dự phòng / rollback khi không dùng .glb (xem modelSource.js).

export { BASE_HEIGHT };
const TOP = BASE_HEIGHT;

const GOLD = '#d4af37';
const CREAM = '#e9e2d0';

const Box = ({ size, position, color, emissive = '#000000', emissiveIntensity = 0, opacity, children, shadow = true }) => (
    <mesh position={position} castShadow={shadow} receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial
            color={color}
            emissive={emissive}
            emissiveIntensity={emissiveIntensity}
            roughness={0.75}
            transparent={opacity !== undefined}
            opacity={opacity ?? 1}
        />
        {children}
    </mesh>
);

export const Tree = ({ position, scale = 1 }) => (
    <group position={position} scale={scale}>
        <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.05, 0.36, 6]} />
            <meshStandardMaterial color="#5b4630" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.55, 0]} castShadow>
            <coneGeometry args={[0.2, 0.5, 7]} />
            <meshStandardMaterial color="#2f6b45" roughness={0.85} />
        </mesh>
    </group>
);

// Cây dừa: thân hơi nghiêng, 7 tàu lá xòe quanh ngọn và chùm dừa
export const Palm = ({ position, scale = 1, lean = 0.22, rotation = 0 }) => (
    <group position={position} scale={scale} rotation-y={rotation}>
        <group rotation-z={lean}>
            <mesh position={[0, 0.45, 0]} castShadow>
                <cylinderGeometry args={[0.028, 0.05, 0.9, 7]} />
                <meshStandardMaterial color="#7a5f3b" roughness={0.9} />
            </mesh>
            <group position={[0, 0.9, 0]}>
                {Array.from({ length: 7 }, (_, i) => (
                    <group key={i} rotation-y={(i * Math.PI * 2) / 7}>
                        <mesh position={[0.2, -0.05, 0]} rotation-z={-0.42} castShadow>
                            <boxGeometry args={[0.44, 0.012, 0.1]} />
                            <meshStandardMaterial color={i % 2 ? '#2e6b47' : '#3c7f55'} roughness={0.8} />
                        </mesh>
                    </group>
                ))}
                <mesh position={[0, -0.04, 0]} castShadow>
                    <sphereGeometry args={[0.05, 8, 6]} />
                    <meshStandardMaterial color="#5b4630" roughness={0.8} />
                </mesh>
            </group>
        </group>
    </group>
);

const Lounger = ({ position, rotation = 0 }) => (
    <group position={position} rotation-y={rotation}>
        <Box size={[0.12, 0.04, 0.3]} position={[0, 0.03, 0]} color={CREAM} />
        <Box size={[0.12, 0.1, 0.04]} position={[0, 0.08, -0.13]} color={CREAM} />
    </group>
);

// Mái chóp 4 mặt phủ khít một hình chữ nhật (sx x sz): xoay nón 45° rồi mới co giãn theo nhóm cha
const PyramidRoof = ({ position, sx, sz, height, color }) => (
    <group position={position} scale={[sx, 1, sz]}>
        <mesh rotation-y={Math.PI / 4} position={[0, height / 2, 0]} castShadow>
            <coneGeometry args={[Math.SQRT1_2, height, 4]} />
            <meshStandardMaterial color={color} roughness={0.6} metalness={0.2} />
        </mesh>
    </group>
);

const Parking = ({ w, d }) => {
    const slots = 7;
    const carSlots = { 1: '#67b7dc', 2: GOLD, 4: '#c9c9c9', 5: '#8a3b3b' };
    return (
        <group>
            <Box size={[w * 0.92, 0.02, d * 0.8]} position={[0, TOP + 0.01, 0]} color="#2a2d31" shadow={false} />
            {Array.from({ length: slots + 1 }, (_, i) => {
                const x = -w * 0.4 + (i * w * 0.8) / slots;
                return (
                    <Box key={`line-${i}`} size={[0.03, 0.022, d * 0.3]} position={[x, TOP + 0.012, -d * 0.2]} color="#d9d9d9" shadow={false} />
                );
            })}
            {Object.entries(carSlots).map(([slot, color]) => {
                const x = -w * 0.4 + ((Number(slot) + 0.5) * w * 0.8) / slots;
                return (
                    <group key={`car-${slot}`} position={[x, TOP, -d * 0.2]}>
                        <Box size={[0.28, 0.12, 0.42]} position={[0, 0.08, 0]} color={color} />
                        <Box size={[0.24, 0.09, 0.22]} position={[0, 0.18, -0.02]} color="#1d2328" />
                    </group>
                );
            })}
            <Box size={[w * 0.18, 0.32, 0.3]} position={[w * 0.36, TOP + 0.16, d * 0.22]} color={CREAM}>
                <Edges color="#67b7dc" />
            </Box>
        </group>
    );
};

const Restaurant = ({ w, d, hovered }) => {
    const bw = w * 0.55;
    const bd = d * 0.6;
    return (
        <group>
            <Box size={[bw, 0.8, bd]} position={[0, TOP + 0.4, -d * 0.08]} color="#3a342b" />
            {/* Dải cửa kính sáng đèn */}
            <Box
                size={[bw + 0.02, 0.16, bd + 0.02]}
                position={[0, TOP + 0.42, -d * 0.08]}
                color="#2b2418"
                emissive={GOLD}
                emissiveIntensity={hovered ? 1.1 : 0.55}
            />
            <PyramidRoof position={[0, TOP + 0.8, -d * 0.08]} sx={bw * 1.1} sz={bd * 1.15} height={0.45} color="#8c6d2a" />
            {/* Bàn ngoài sân hiên */}
            {[-0.32, 0, 0.32].map((x) => (
                <group key={x} position={[x * w, TOP, d * 0.33]}>
                    <mesh position={[0, 0.1, 0]} castShadow>
                        <cylinderGeometry args={[0.1, 0.1, 0.03, 10]} />
                        <meshStandardMaterial color={CREAM} />
                    </mesh>
                    <mesh position={[0, 0.05, 0]}>
                        <cylinderGeometry args={[0.015, 0.015, 0.1, 6]} />
                        <meshStandardMaterial color="#5b4630" />
                    </mesh>
                </group>
            ))}
        </group>
    );
};

const Pool = ({ w, d, hovered }) => (
    <group>
        <Box size={[w * 0.9, 0.04, d * 0.82]} position={[0, TOP + 0.02, 0]} color="#5a5245" shadow={false} />
        <Box
            size={[w * 0.7, 0.05, d * 0.5]}
            position={[0, TOP + 0.04, -d * 0.08]}
            color="#2bb5a8"
            emissive="#0e8f86"
            emissiveIntensity={hovered ? 0.8 : 0.4}
            opacity={0.92}
            shadow={false}
        />
        {[-0.3, -0.15, 0.15, 0.3].map((x) => (
            <Lounger key={x} position={[x * w, TOP + 0.04, d * 0.3]} />
        ))}
        <Tree position={[-w * 0.42, TOP, -d * 0.3]} scale={0.8} />
        <Tree position={[w * 0.42, TOP, -d * 0.3]} scale={0.8} />
    </group>
);

const Spa = ({ w, d, hovered }) => (
    <group>
        <Box size={[w * 0.9, 0.03, d * 0.85]} position={[0, TOP + 0.015, 0]} color="#24452f" shadow={false} />
        <mesh position={[0, TOP + 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.46, 0.4, 8]} />
            <meshStandardMaterial color={CREAM} emissive={GOLD} emissiveIntensity={hovered ? 0.25 : 0.05} roughness={0.7} />
        </mesh>
        <mesh position={[0, TOP + 0.58, 0]} castShadow>
            <coneGeometry args={[0.66, 0.36, 8]} />
            <meshStandardMaterial color="#2fbf71" roughness={0.6} />
        </mesh>
        {/* Hồ sen nhỏ */}
        <mesh position={[w * 0.28, TOP + 0.035, d * 0.15]} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.28, 20]} />
            <meshStandardMaterial color="#2bb5a8" emissive="#0e8f86" emissiveIntensity={0.3} />
        </mesh>
        {[[-0.36, -0.25], [-0.25, 0.28], [0.36, -0.28], [-0.4, 0.05]].map(([x, z]) => (
            <Tree key={`${x}${z}`} position={[x * w, TOP, z * d]} scale={0.75} />
        ))}
    </group>
);

const Sport = ({ w, d }) => (
    <group>
        <Box size={[w * 0.9, 0.025, d * 0.82]} position={[0, TOP + 0.012, 0]} color="#3b3a36" shadow={false} />
        {[-0.22, 0.22].map((x) => (
            <group key={x} position={[x * w, TOP + 0.03, 0]}>
                <Box size={[w * 0.38, 0.02, d * 0.62]} position={[0, 0, 0]} color="#1f4d6b" shadow={false}>
                    <Edges color="#f0f0f0" />
                </Box>
                <Box size={[w * 0.38, 0.021, 0.02]} position={[0, 0.001, 0]} color="#f0f0f0" shadow={false} />
                {/* Lưới */}
                <Box size={[0.02, 0.16, d * 0.64]} position={[0, 0.08, 0]} color="#d9d9d9" opacity={0.7} />
            </group>
        ))}
    </group>
);

const Beach = ({ w, d }) => (
    <group>
        <Box size={[w * 0.92, 0.03, d * 0.85]} position={[0, TOP + 0.015, 0]} color="#c9a96e" shadow={false} />
        {[-0.36, -0.18, 0, 0.18, 0.36].map((x, i) => (
            <group key={x} position={[x * w, TOP + 0.03, -d * 0.05]}>
                <mesh position={[0, 0.22, 0]} castShadow>
                    <cylinderGeometry args={[0.012, 0.012, 0.44, 6]} />
                    <meshStandardMaterial color="#5b4630" />
                </mesh>
                <mesh position={[0, 0.46, 0]} castShadow>
                    <coneGeometry args={[0.3, 0.14, 10]} />
                    <meshStandardMaterial color={i % 2 ? CREAM : GOLD} roughness={0.6} />
                </mesh>
                <Lounger position={[0.12, 0, 0.2]} rotation={0.2} />
            </group>
        ))}
        <Palm position={[-w * 0.46, TOP, -d * 0.32]} scale={0.8} lean={-0.25} />
        <Palm position={[w * 0.46, TOP, -d * 0.3]} scale={0.85} lean={0.25} rotation={1.2} />
    </group>
);

// Tòa nhà 6 cấp theo floorsData của RoomBanner: Lối Vào, Tầng 1-4, Sky Bar
const Residence = ({ w, d, hovered }) => {
    const fw = w * 0.6;
    const fd = d * 0.6;
    const levelHeight = 0.42;
    const windowGlow = hovered ? 1 : 0.4;

    return (
        <group position={[0, TOP, 0]}>
            {Array.from({ length: 6 }, (_, level) => {
                const y = level * levelHeight;
                if (level === 5) {
                    return (
                        <group key={level} position={[0, y, 0]}>
                            <Box size={[fw * 0.72, levelHeight * 0.75, fd * 0.72]} position={[0, levelHeight * 0.375, 0]} color="#67b7dc" emissive="#67b7dc" emissiveIntensity={hovered ? 0.7 : 0.3} opacity={0.45} />
                            <Box size={[fw * 0.9, 0.04, fd * 0.9]} position={[0, levelHeight * 0.78, 0]} color={GOLD} />
                        </group>
                    );
                }
                const isLobby = level === 0;
                const scale = isLobby ? 1.12 : 1;
                return (
                    <group key={level} position={[0, y, 0]}>
                        <Box size={[fw * scale, levelHeight * 0.8, fd * scale]} position={[0, levelHeight * 0.4, 0]} color={isLobby ? '#cfc6ae' : CREAM} />
                        {/* Dải cửa sổ sáng đèn */}
                        <Box
                            size={[fw * scale + 0.02, levelHeight * 0.3, fd * scale + 0.02]}
                            position={[0, levelHeight * 0.42, 0]}
                            color="#2b2418"
                            emissive={GOLD}
                            emissiveIntensity={windowGlow}
                        />
                        <Box size={[fw * scale * 1.06, 0.05, fd * scale * 1.06]} position={[0, levelHeight * 0.82, 0]} color="#4a463d" />
                    </group>
                );
            })}
        </group>
    );
};

export const zoneModels = {
    parking: Parking,
    restaurant: Restaurant,
    pool: Pool,
    spa: Spa,
    sport: Sport,
    beach: Beach,
    residence: Residence,
};

// Vị trí nhãn của mỗi khu: y là độ cao; front / back = đặt ở mép trước / mép sau thay vì chính giữa.
// Mặc định nhãn nằm ở mép sau (phía trên trên màn hình) để không đè lên mô hình khi nhìn từ trên xuống.
// Riêng tòa nhà đặt chính giữa trên nóc (nóc cao ~2.76): nóc là mặt phẳng nên nhãn không che chi tiết nào.
export const labelAnchors = {
    residence: { y: 2.95 },
};
export const DEFAULT_LABEL_ANCHOR = { y: 0.45, back: true };
