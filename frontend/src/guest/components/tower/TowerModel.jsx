import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Edges, Html } from '@react-three/drei';
import { MathUtils } from 'three';

// Tòa Grand Tower: 6 cấp xếp từ dưới lên theo floorsData (Lối Vào, Tầng 1-4, Sky Bar).
// Mỗi cửa sổ ở mặt tiền là một phòng thật: sáng vàng = còn trống / khớp bộ lọc, tối = không.

export const TOWER = { width: 3.2, depth: 1.7, levelHeight: 0.62 };
const { width: W, depth: D, levelHeight: LH } = TOWER;

const CREAM = '#ece5d3';
const GOLD = '#b8973a';
const GOLD_BRIGHT = '#f5e6a8';
const LACQUER = '#121212';

// Kéo tầng ra phía trước khi được chọn / trỏ chuột
const SELECT_PULL = 0.55;
const HOVER_PULL = 0.18;

// Vị trí cửa sổ theo số phòng của tầng (ít nhất 4 ô để tầng ít phòng không trông trống trải)
export const windowLayout = (count) => {
    const slots = Math.max(count, 4);
    const spacing = (W - 0.3) / slots;
    return {
        width: spacing * 0.62,
        height: LH * 0.46,
        xAt: (index) => -W / 2 + 0.15 + spacing * (index + 0.5),
    };
};

const GoldSlab = ({ y, scale = 1.04 }) => (
    <mesh position={[0, y, 0]} castShadow receiveShadow>
        <boxGeometry args={[W * scale, 0.05, D * scale]} />
        <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.28} />
    </mesh>
);

// Thẻ thông tin phòng hiện phía trên cửa sổ đang được trỏ chuột
const RoomTooltip = ({ room, layout, layerRef }) => (
    <Html position={[0, layout.height / 2 + 0.12, 0]} center portal={layerRef} zIndexRange={[30, 20]}>
        <div className="tower3d-tooltip" role="tooltip">
            <strong>{room.code}</strong>
            <span>{room.name}</span>
            <span className="tower3d-tooltip-price">{room.price} / đêm</span>
            <span className={room.lit ? 'is-free' : 'is-busy'}>{room.lit ? 'Còn trống' : room.dimReason}</span>
            {room.lit && <em>Bấm để xem chi tiết</em>}
        </div>
    </Html>
);

const RoomWindow = ({ room, layout, index, hovered, onHover, onSelect, layerRef }) => (
    <mesh
        position={[layout.xAt(index), LH * 0.45, D / 2 + 0.006]}
        onPointerOver={(event) => {
            event.stopPropagation();
            onHover(room);
        }}
        onPointerOut={(event) => {
            event.stopPropagation();
            onHover(null);
        }}
        onClick={(event) => {
            event.stopPropagation();
            onSelect(room);
        }}
    >
        <planeGeometry args={[layout.width, layout.height]} />
        <meshStandardMaterial
            color={room.lit ? '#2b2418' : '#16181c'}
            emissive={room.lit ? '#ffad42' : '#000000'}
            emissiveIntensity={room.lit ? (hovered ? 2.2 : 1) : 0}
            metalness={room.lit ? 0 : 0.6}
            roughness={0.2}
        />
        {hovered && <Edges color={GOLD_BRIGHT} />}
        {hovered && <RoomTooltip room={room} layout={layout} layerRef={layerRef} />}
    </mesh>
);

const RoomFloor = ({ rooms, selected, hoveredRoomId, onHoverRoom, onSelectRoom, layerRef }) => {
    const layout = windowLayout(rooms.length);
    return (
        <group>
            <mesh position={[0, LH * 0.43, 0]} castShadow receiveShadow>
                <boxGeometry args={[W, LH * 0.86, D]} />
                <meshStandardMaterial color={CREAM} roughness={0.55} emissive="#d4af37" emissiveIntensity={selected ? 0.12 : 0} />
                {selected && <Edges color={GOLD_BRIGHT} />}
            </mesh>
            {/* Ban công viền vàng chạy dọc mặt tiền */}
            <mesh position={[0, 0.1, D / 2 + 0.04]}>
                <boxGeometry args={[W, 0.025, 0.08]} />
                <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.3} />
            </mesh>
            {rooms.map((room, index) => (
                <RoomWindow
                    key={room.id}
                    room={room}
                    index={index}
                    layout={layout}
                    hovered={hoveredRoomId === room.id}
                    onHover={onHoverRoom}
                    onSelect={onSelectRoom}
                    layerRef={layerRef}
                />
            ))}
        </group>
    );
};

// Nhãn tầng bên trái tòa nhà: là <button> thật nên bấm Tab / Enter được
const FloorLabel = ({ level, selected, hovered, layerRef, onHoverFloor, onSelectFloor }) => {
    const { floor, rooms, kind } = level;
    const free = rooms.filter((room) => room.lit).length;
    let detail = floor.count ?? floor.desc;
    if (kind === 'rooms') detail = level.loading ? 'Đang tải phòng...' : `${free}/${rooms.length} phòng trống`;

    return (
        <Html position={[-W / 2 - 0.2, LH * 0.45, D / 2]} portal={layerRef} zIndexRange={[15, 10]}>
            <button
                type="button"
                className={`tower3d-floor-label${selected ? ' is-selected' : ''}${hovered ? ' is-hovered' : ''}`}
                aria-pressed={selected}
                onClick={() => onSelectFloor(floor.id)}
                onMouseEnter={() => onHoverFloor(floor.id)}
                onMouseLeave={() => onHoverFloor(null)}
                onFocus={() => onHoverFloor(floor.id)}
                onBlur={() => onHoverFloor(null)}
            >
                <span className="tower3d-floor-name">{floor.name}</span>
                <span className="tower3d-floor-detail">{kind === 'rooms' ? `${floor.desc} · ${detail}` : detail}</span>
            </button>
        </Html>
    );
};

// Sảnh kính tối với hàng cột vàng và mái hiên lối vào
const Lobby = ({ selected }) => (
    <group>
        <mesh position={[0, LH * 0.43, 0]} castShadow receiveShadow>
            <boxGeometry args={[W * 1.08, LH * 0.86, D * 1.08]} />
            <meshStandardMaterial color="#1b1b1b" metalness={0.6} roughness={0.15} emissive="#ffcf6e" emissiveIntensity={selected ? 0.25 : 0.08} />
            {selected && <Edges color={GOLD_BRIGHT} />}
        </mesh>
        {[-0.42, -0.14, 0.14, 0.42].map((x) => (
            <mesh key={x} position={[x * W, LH * 0.43, (D * 1.08) / 2 + 0.03]} castShadow>
                <boxGeometry args={[0.07, LH * 0.86, 0.07]} />
                <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.3} />
            </mesh>
        ))}
        <mesh position={[0, LH * 0.82, (D * 1.08) / 2 + 0.14]} castShadow>
            <boxGeometry args={[W * 0.36, 0.03, 0.28]} />
            <meshStandardMaterial color={GOLD} metalness={0.85} roughness={0.3} />
        </mesh>
    </group>
);

// Sky Bar: hộp kính trên nóc, lan can vàng, vài chiếc dù
const SkyBar = ({ selected }) => (
    <group>
        <mesh position={[0, LH * 0.35, -D * 0.1]} castShadow>
            <boxGeometry args={[W * 0.62, LH * 0.7, D * 0.55]} />
            <meshStandardMaterial color="#9fd4e8" transparent opacity={0.4} emissive="#67b7dc" emissiveIntensity={selected ? 0.6 : 0.25} metalness={0.3} roughness={0.1} />
            <Edges color={selected ? GOLD_BRIGHT : GOLD} />
        </mesh>
        {/* Lan can quanh sân thượng */}
        <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[W * 0.98, 0.18, D * 0.98]} />
            <meshStandardMaterial color="#000000" transparent opacity={0} />
            <Edges color={GOLD} />
        </mesh>
        {[-0.3, 0.3].map((x) => (
            <group key={x} position={[x * W, 0, D * 0.25]}>
                <mesh position={[0, 0.2, 0]}>
                    <cylinderGeometry args={[0.012, 0.012, 0.4, 6]} />
                    <meshStandardMaterial color={GOLD} metalness={0.8} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.4, 0]} castShadow>
                    <coneGeometry args={[0.26, 0.12, 10]} />
                    <meshStandardMaterial color={CREAM} roughness={0.6} />
                </mesh>
            </group>
        ))}
    </group>
);

const Level = ({ level, index, selected, hovered, reducedMotion, onHoverFloor, onSelectFloor, layerRef, ...roomProps }) => {
    const ref = useRef(null);

    useFrame((_, delta) => {
        const group = ref.current;
        if (!group) return;
        const target = selected ? SELECT_PULL : hovered ? HOVER_PULL : 0;
        group.position.z = reducedMotion ? target : MathUtils.damp(group.position.z, target, 7, delta);
    });

    const { floor, rooms, kind } = level;
    return (
        <group
            ref={ref}
            position={[0, index * LH, 0]}
            onPointerOver={(event) => {
                event.stopPropagation();
                onHoverFloor(floor.id);
            }}
            onPointerOut={(event) => {
                event.stopPropagation();
                onHoverFloor(null);
            }}
            onClick={(event) => {
                event.stopPropagation();
                onSelectFloor(floor.id);
            }}
        >
            {kind === 'lobby' && <Lobby selected={selected} />}
            {kind === 'skybar' && <SkyBar selected={selected} />}
            {kind === 'rooms' && <RoomFloor rooms={rooms} selected={selected} layerRef={layerRef} {...roomProps} />}
            {kind !== 'skybar' && <GoldSlab y={LH - 0.025} scale={kind === 'lobby' ? 1.12 : 1.04} />}
            <FloorLabel
                level={level}
                selected={selected}
                hovered={hovered}
                layerRef={layerRef}
                onHoverFloor={onHoverFloor}
                onSelectFloor={onSelectFloor}
            />
        </group>
    );
};

const TowerModel = ({ levels, selectedFloor, hoveredFloor, reducedMotion, onHoverFloor, onSelectFloor, hoveredRoomId, onHoverRoom, onSelectRoom, layerRef }) => (
    <group>
        {/* Đế tròn sơn mài viền vàng */}
        <mesh position={[0, -0.05, 0]} receiveShadow>
            <cylinderGeometry args={[2.35, 2.42, 0.1, 64]} />
            <meshStandardMaterial color={LACQUER} metalness={0.3} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.001, 0]} rotation-x={-Math.PI / 2}>
            <ringGeometry args={[2.28, 2.35, 64]} />
            <meshStandardMaterial color={GOLD} metalness={0.9} roughness={0.25} />
        </mesh>

        {levels.map((level, index) => (
            <Level
                key={level.floor.id}
                level={level}
                index={index}
                selected={selectedFloor === level.floor.id}
                hovered={hoveredFloor === level.floor.id}
                reducedMotion={reducedMotion}
                onHoverFloor={onHoverFloor}
                onSelectFloor={onSelectFloor}
                hoveredRoomId={hoveredRoomId}
                onHoverRoom={onHoverRoom}
                onSelectRoom={onSelectRoom}
                layerRef={layerRef}
            />
        ))}
    </group>
);

export default TowerModel;
