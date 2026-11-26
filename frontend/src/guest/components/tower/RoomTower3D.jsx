import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, PerformanceMonitor, PresentationControls, Sparkles } from '@react-three/drei';
import LuxuryLighting from '../three/LuxuryLighting';
import { PERFORMANCE_BOUNDS, isCoarsePointer, usePerformanceGuard } from '../three/usePerformanceGuard';
import TowerModel, { TOWER } from './TowerModel';
import { useRoomSearch, useRooms } from '../../hooks/useRooms';
import '../../styles/RoomTower3D.css';

const roomNumberOf = (room) => Number(room.roomNumber) || 0;

// Ghép dữ liệu phòng vào từng cấp của tòa nhà (thứ tự từ dưới lên).
// lit: cửa sổ sáng khi phòng còn trống, hoặc khi có bộ lọc thì phòng phải khớp bộ lọc.
const buildLevels = (floors, rooms, matchedIds, isFiltered, loading) =>
    [...floors].reverse().map((floor, index, list) => {
        let kind = 'rooms';
        if (!floor.hasRooms) kind = index === list.length - 1 ? 'skybar' : 'lobby';

        const floorRooms = kind === 'rooms'
            ? rooms
                .filter((room) => room.floorId === floor.floorId)
                .sort((a, b) => roomNumberOf(a) - roomNumberOf(b))
                .map((room) => {
                    const lit = isFiltered ? matchedIds.has(room.id) : room.isAvailable;
                    let dimReason = '';
                    if (!lit) dimReason = isFiltered ? 'Không khớp bộ lọc / đã kín lịch' : room.statusLabel;
                    return { ...room, lit, dimReason };
                })
            : [];

        return { floor, kind, rooms: floorRooms, loading };
    });

// Tòa nhà chính 3D trên trang /rooms.
// floors: floorsData của RoomBanner; filters: bộ lọc đang áp dụng ở RoomFilter (null = không lọc).
// onPerformanceFallback: máy quá chậm dù đã hạ chất lượng thì báo để RoomBanner chuyển về 2D
const RoomTower3D = ({ floors, selectedFloor, setSelectedFloor, filters = null, reducedMotion = false, onPerformanceFallback }) => {
    const navigate = useNavigate();
    const { lowQuality, handleDecline } = usePerformanceGuard(onPerformanceFallback);
    // Cảm ứng: tắt kéo để xoay (sẽ chặn vuốt cuộn trang); chạm vào tầng / cửa sổ vẫn hoạt động
    const [touchDevice] = useState(isCoarsePointer);
    const containerRef = useRef(null);
    const layerRef = useRef(null);
    const [hoveredFloor, setHoveredFloor] = useState(null);
    const [hoveredRoom, setHoveredRoom] = useState(null);
    const [inView, setInView] = useState(true);

    const { rooms, loading, error } = useRooms();
    const search = useRoomSearch(filters);
    const isFiltered = filters !== null;

    const levels = useMemo(() => {
        const matchedIds = new Set(search.rooms.map((room) => room.id));
        return buildLevels(floors, rooms, matchedIds, isFiltered, loading || (isFiltered && search.loading));
    }, [floors, rooms, search.rooms, search.loading, isFiltered, loading]);

    // Cuộn khỏi hero thì ngừng vẽ
    useEffect(() => {
        const element = containerRef.current;
        if (!element || typeof IntersectionObserver === 'undefined') return undefined;
        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    const handleSelectRoom = (room) => {
        if (room.lit) navigate(`/rooms/${room.id}`);
    };

    const towerHeight = TOWER.levelHeight * floors.length;

    return (
        <div
            ref={containerRef}
            className={`tower3d${hoveredFloor || hoveredRoom ? ' is-pointer' : ''}`}
            role="region"
            aria-label="Mô hình 3D tòa nhà chính, chọn tầng để xem danh sách phòng"
        >
            <Canvas
                dpr={lowQuality ? 1 : [1, 1.75]}
                frameloop={inView ? 'always' : 'never'}
                camera={{ position: [0, 3.4, 15], fov: 27, near: 0.1, far: 60 }}
                onCreated={({ camera }) => camera.lookAt(0, towerHeight / 2 - 0.2, 0)}
                onPointerMissed={() => {
                    setHoveredFloor(null);
                    setHoveredRoom(null);
                }}
            >
                <PerformanceMonitor bounds={PERFORMANCE_BOUNDS} onDecline={handleDecline} />
                <LuxuryLighting castShadow={false} />
                {/* Kéo để xoay quanh tòa nhà, thả ra thì tự về góc nhìn ban đầu */}
                <PresentationControls
                    enabled={!touchDevice}
                    global={false}
                    cursor={false}
                    snap
                    speed={1.2}
                    rotation={[0.06, -0.36, 0]}
                    polar={[-0.06, 0.12]}
                    azimuth={[-0.8, 0.5]}
                >
                    <group position={[1.1, 0, 0]}>
                        <TowerModel
                            levels={levels}
                            selectedFloor={selectedFloor}
                            hoveredFloor={hoveredFloor}
                            reducedMotion={reducedMotion}
                            onHoverFloor={setHoveredFloor}
                            onSelectFloor={setSelectedFloor}
                            hoveredRoomId={hoveredRoom?.id ?? null}
                            onHoverRoom={setHoveredRoom}
                            onSelectRoom={handleSelectRoom}
                            layerRef={layerRef}
                        />
                    </group>
                </PresentationControls>
                {/* Máy yếu: bóng dưới chân chỉ vẽ một lần, tắt bụi lấp lánh */}
                <ContactShadows
                    position={[1.1, -0.1, 0]}
                    opacity={0.55}
                    scale={9}
                    blur={2.6}
                    far={5}
                    color="#000000"
                    frames={lowQuality ? 1 : Infinity}
                />
                {!lowQuality && (
                    <Sparkles
                        count={35}
                        scale={[7, towerHeight + 1, 4]}
                        position={[1.1, towerHeight / 2, 0]}
                        size={2.2}
                        speed={reducedMotion ? 0 : 0.2}
                        opacity={0.5}
                        color="#d4af37"
                    />
                )}
            </Canvas>
            <div ref={layerRef} className="tower3d-label-layer" />

            <div className="tower3d-legend" aria-hidden="true">
                <span><i className="dot is-free" /> Còn trống{isFiltered ? ' & khớp bộ lọc' : ''}</span>
                <span><i className="dot is-busy" /> Không khả dụng</span>
                <span className="tower3d-hint">
                    {touchDevice ? 'Chạm tầng để xem phòng · Chạm cửa sổ sáng để đặt' : 'Kéo để xoay · Bấm tầng để xem phòng · Bấm cửa sổ sáng để đặt'}
                </span>
            </div>
            {error && <p className="tower3d-error">{error}</p>}
        </div>
    );
};

export default RoomTower3D;
