import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges, Html, Sparkles } from '@react-three/drei';
import { MathUtils } from 'three';
import { DEFAULT_LABEL_ANCHOR, labelAnchors } from './ZoneModels';
import { PalmModel, ZoneModel } from './ZoneModelSwitch';
import { BASE_HEIGHT, WORLD_SIZE, layoutToWorld } from './zoneLayout';
import { ZonePillContent } from './areaZones';
import { findZone } from '../../data/zones';
import Ocean from './Ocean';
import LuxuryLighting from '../three/LuxuryLighting';

export { WORLD_SIZE };

// Bảng màu luxury, khớp landing page: đen sơn mài, vàng champagne, kem
const LACQUER = '#121212';
const GOLD_TRIM = '#b8973a';
const GOLD_BRIGHT = '#f5e6a8';

// Mép bờ biển (trục z dương là phía biển, phía dưới sơ đồ 2D)
const SHORE_Z = 4.6;
const HOVER_LIFT = 0.28;

// Đổi vị trí % của khung thiết kế sang tâm và kích thước nền của khu trong thế giới 3D
export const toWorldZone = (zone) => ({ ...zone, ...layoutToWorld(zone.layout) });

// Cây dừa trang trí ở các khoảng trống giữa những khu; dày hơn dọc bờ biển.
// [x, z, độ nghiêng]
const decorPalms = [
    [-9.6, -3.6, 0.15], [-8.4, -0.4, -0.2], [-9.2, 2.4, 0.25], [9.4, -3.4, -0.15], [8.6, -0.2, 0.2],
    [9.6, 2.5, -0.25], [-3.6, -4.3, 0.1], [-1.6, -1.7, -0.15], [2.6, -1.5, 0.15], [4.8, -4.3, -0.1],
    [-1.9, 2.5, 0.2], [2.9, 2.6, -0.2],
    // Hàng dừa ven biển
    [-8.2, 3.9, 0.3], [-6.2, 4.0, -0.25], [-4.2, 3.85, 0.3], [5.0, 3.9, -0.3], [7.0, 4.0, 0.25], [9.0, 3.85, -0.3],
];

// Nền đất cùng màu với thanh tiêu đề Khu Vực (.area-banner) để sơ đồ liền mạch với phần trên.
// Lớp dưới là màu phẳng không chịu ánh sáng/tone mapping nên ra đúng #1c1c1c;
// lớp trên trong suốt, chỉ hiện bóng đổ của các khu và cây.
const Ground = () => (
    <group rotation-x={-Math.PI / 2} position={[0, 0, SHORE_Z - 15]}>
        <mesh>
            <planeGeometry args={[60, 30]} />
            <meshBasicMaterial color="#1c1c1c" toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.002]} receiveShadow>
            <planeGeometry args={[60, 30]} />
            <shadowMaterial opacity={0.45} />
        </mesh>
    </group>
);

// Lối đi dát vàng mờ nối Khu Lưu Trú (trung tâm) với các khu còn lại
const Paths = ({ zones }) => {
    const hub = zones.find((zone) => zone.key === 'residence');
    if (!hub) return null;

    return zones
        .filter((zone) => zone.key !== 'residence')
        .map((zone) => {
            const [hx, , hz] = hub.position;
            const [zx, , zz] = zone.position;
            const length = Math.hypot(zx - hx, zz - hz);
            return (
                <mesh
                    key={zone.key}
                    position={[(hx + zx) / 2, 0.012, (hz + zz) / 2]}
                    rotation-y={Math.atan2(zx - hx, zz - hz)}
                    receiveShadow
                >
                    <boxGeometry args={[0.2, 0.02, length]} />
                    <meshStandardMaterial color="#6e5a2c" metalness={0.7} roughness={0.35} />
                </mesh>
            );
        });
};

const ZoneBlock = ({ zone, hovered, disabled, onHover, onSelect, modelSource, onModelError }) => {
    const liftRef = useRef(null);
    const [w, d] = zone.size;

    // Nhấc khu đang được trỏ chuột lên một chút, chuyển động mượt theo thời gian
    useFrame((_, delta) => {
        const group = liftRef.current;
        if (!group) return;
        group.position.y = MathUtils.damp(group.position.y, hovered ? HOVER_LIFT : 0, 8, delta);
    });

    return (
        <group position={[zone.position[0], 0, zone.position[2]]}>
            <group
                ref={liftRef}
                onPointerOver={(event) => {
                    event.stopPropagation();
                    if (!disabled) onHover(zone.key);
                }}
                onPointerOut={(event) => {
                    event.stopPropagation();
                    onHover(null);
                }}
                onClick={(event) => {
                    event.stopPropagation();
                    if (!disabled) onSelect(zone);
                }}
            >
                <mesh position={[0, BASE_HEIGHT / 2, 0]} castShadow receiveShadow>
                    <boxGeometry args={[w, BASE_HEIGHT, d]} />
                    {/* Đế sơn mài đen bóng, viền vàng; sáng lên khi được trỏ chuột */}
                    <meshStandardMaterial
                        color={LACQUER}
                        emissive="#d4af37"
                        emissiveIntensity={hovered ? 0.14 : 0}
                        metalness={0.55}
                        roughness={0.3}
                    />
                    <Edges color={hovered ? GOLD_BRIGHT : GOLD_TRIM} />
                </mesh>
                <ZoneModel
                    zoneKey={zone.key}
                    w={w}
                    d={d}
                    hovered={hovered}
                    source={modelSource}
                    onError={onModelError}
                />
            </group>
        </group>
    );
};

// Nhãn là thẻ <a> thật nằm trên canvas: bấm Tab được, trình đọc màn hình đọc được,
// và có href để mở tab mới. Bấm thường thì để bản đồ bay camera tới rồi mới chuyển trang.
const ZoneLabel = ({ zone, hovered, onHover, onSelect, labelLayerRef }) => {
    const anchor = labelAnchors[zone.key] ?? DEFAULT_LABEL_ANCHOR;
    const edgeOffset = zone.size[1] / 2 + 0.35;
    let z = zone.position[2];
    if (anchor.front) z += edgeOffset;
    if (anchor.back) z -= edgeOffset;

    const info = getZoneInfo(zone);
    const infoId = `area3d-info-${zone.key}`;

    return (
        // Nhãn đang hover được nâng lên trên các nhãn khác để thẻ mô tả không bị che
        <Html
            position={[zone.position[0], anchor.y, z]}
            center
            zIndexRange={hovered ? [100, 90] : [10, 0]}
            portal={labelLayerRef}
        >
            <div className="area3d-label">
                <a
                    href={zone.to}
                    className={`map-pill area3d-pill${hovered ? ' is-hovered' : ''}`}
                    aria-describedby={info ? infoId : undefined}
                    onClick={(event) => {
                        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
                        event.preventDefault();
                        onSelect(zone);
                    }}
                    onMouseEnter={() => onHover(zone.key)}
                    onMouseLeave={() => onHover(null)}
                    onFocus={() => onHover(zone.key)}
                    onBlur={() => onHover(null)}
                >
                    <ZonePillContent zone={zone} showBadge={false} />
                </a>
                {/* Thẻ mô tả ngắn khi hover / focus (giai đoạn 2). Luôn có trong DOM để trình đọc màn hình đọc được */}
                {info && (
                    <div id={infoId} className={`area3d-info${hovered ? ' is-visible' : ''}`} role="tooltip">
                        <p>{info.summary}</p>
                        {(info.hours || info.capacity) && (
                            <span className="area3d-info-meta">
                                {info.hours && <span>Mở cửa {info.hours}</span>}
                                {info.capacity && <span>Sức chứa {info.capacity}</span>}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </Html>
    );
};

// Mô tả ngắn của khu lấy từ data/zones.js (Khu Lưu Trú là zone id 1, các khu khác lấy id từ đường dẫn /area/:id)
const getZoneInfo = (zone) => {
    const data = findZone(zone.key === 'residence' ? 1 : zone.to.split('/').pop());
    if (!data) return null;
    return {
        summary: data.subtitle ?? data.zoneDescription,
        hours: data.serviceHours,
        capacity: data.capacityInfo,
    };
};

// modelSource: 'glb' | 'code' (xem modelSource.js); onModelError: .glb lỗi thì quay về model code
const ResortScene = ({
    zones,
    hoveredKey,
    selectedKey,
    onHover,
    onSelect,
    reducedMotion,
    lowQuality = false,
    labelLayerRef,
    modelSource = 'code',
    onModelError,
}) => (
    <>
        {/* Nền và sương mù cùng màu nền đất, để phần xa vẫn liền màu với thanh tiêu đề */}
        <color attach="background" args={['#1c1c1c']} />
        <fog attach="fog" args={['#1c1c1c', 24, 46]} />

        {/* Máy yếu (lowQuality): tắt bóng đổ và bụi lấp lánh */}
        <LuxuryLighting shadowBounds={13} castShadow={!lowQuality} />

        <Ground />
        <Ocean shoreZ={SHORE_Z} animate={!reducedMotion} />
        <Paths zones={zones} />
        {decorPalms.map(([x, z, lean], index) => (
            <PalmModel
                key={`${x},${z}`}
                source={modelSource}
                onError={onModelError}
                position={[x, 0, z]}
                scale={1.15}
                lean={lean}
                rotation={index * 1.7}
            />
        ))}

        {/* Bụi vàng lấp lánh lơ lửng trên resort */}
        {!lowQuality && (
            <Sparkles
                count={60}
                scale={[20, 2.5, 9]}
                position={[0, 1.4, 0]}
                size={2.4}
                speed={reducedMotion ? 0 : 0.25}
                opacity={0.55}
                color="#d4af37"
            />
        )}

        {zones.map((zone) => (
            <React.Fragment key={zone.key}>
                <ZoneBlock
                    zone={zone}
                    hovered={hoveredKey === zone.key}
                    disabled={Boolean(selectedKey)}
                    onHover={onHover}
                    onSelect={onSelect}
                    modelSource={modelSource}
                    onModelError={onModelError}
                />
                <ZoneLabel
                    zone={zone}
                    hovered={hoveredKey === zone.key}
                    onHover={onHover}
                    onSelect={onSelect}
                    labelLayerRef={labelLayerRef}
                />
            </React.Fragment>
        ))}
    </>
);

export default ResortScene;
