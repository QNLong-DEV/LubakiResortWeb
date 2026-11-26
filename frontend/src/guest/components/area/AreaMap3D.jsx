import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Canvas, useThree } from '@react-three/fiber';
import { CameraControls, CameraControlsImpl, PerformanceMonitor } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import ResortScene, { toWorldZone } from './ResortScene';
import { areaZones } from './areaZones';
import { getZoneModelSource } from './modelSource';
import { checkZoneModelsAvailable } from './ZoneModelSwitch';
import { AreaMapLoading } from './AreaMapPlaceholder';
import { PERFORMANCE_BOUNDS, isCoarsePointer, usePerformanceGuard } from '../three/usePerformanceGuard';
import '../../styles/AreaMap3D.css';

const { ACTION } = CameraControlsImpl;

// Góc nhìn ban đầu: [vị trí camera x, y, z, điểm nhìn x, y, z].
// Nhìn gần từ trên xuống (nghiêng ~23° so với phương thẳng đứng) để tòa nhà Khu Lưu Trú
// không che Bãi Đỗ Xe phía sau.
// Lùi điểm nhìn về phía biển một chút để thấy sóng đánh vào bờ.
const HOME_VIEW = [0.4, 14.6, 6.4, 0.4, 0, 0.5];
const FLY_TIMEOUT_MS = 1600;
// Chờ dựng cảnh tối đa; quá thời gian thì bỏ .glb, dùng model code
const READY_TIMEOUT_MS = 8000;
const ZOOM_STEP = 3;

const icon = (paths) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths}
    </svg>
);

// Cấu hình camera một lần khi canvas đã sẵn sàng (phải nằm trong <Canvas> mới có ref)
const MapCamera = ({ controlsRef }) => {
    // Phần tử camera-controls gắn sự kiện vào (drei dùng events.connected, không có thì là canvas)
    const eventTarget = useThree((state) => state.events.connected || state.gl.domElement);

    useEffect(() => {
        const controls = controlsRef.current;
        if (!controls) return;
        controls.setLookAt(...HOME_VIEW, false);
        // Không chiếm con lăn chuột để khách vẫn cuộn trang bình thường; phóng to bằng nút +/-
        controls.mouseButtons.wheel = ACTION.NONE;
        controls.mouseButtons.middle = ACTION.NONE;
        // Cảm ứng: 1 ngón để cuộn trang (không xoay bản đồ), 2 ngón để xoay; chạm vào khu vẫn mở trang khu
        controls.touches.one = ACTION.NONE;
        controls.touches.two = ACTION.TOUCH_ROTATE;
        controls.touches.three = ACTION.NONE;
        // camera-controls đặt touch-action: none (chặn cuộn); trả lại cuộn dọc cho trình duyệt
        if (eventTarget?.style) eventTarget.style.touchAction = 'pan-y';
        // Giữ điểm nhìn trong phạm vi resort
        controls.setBoundary(new Box3(new Vector3(-9, -1, -4.5), new Vector3(9, 2, 5)));
    }, [controlsRef, eventTarget]);

    return (
        <CameraControls
            ref={controlsRef}
            makeDefault
            minDistance={6}
            maxDistance={24}
            minPolarAngle={0.3}
            maxPolarAngle={1.12}
            minAzimuthAngle={-0.9}
            maxAzimuthAngle={0.9}
            smoothTime={0.35}
        />
    );
};

// Báo "đã sẵn sàng" khi Suspense bao quanh đã dựng xong (effect chỉ chạy lúc đó),
// đợi thêm 2 khung hình để chắc chắn khung đầu (kèm biên dịch shader) đã vẽ xong
const SceneReady = ({ onReady }) => {
    useEffect(() => {
        let second = 0;
        const first = requestAnimationFrame(() => {
            second = requestAnimationFrame(onReady);
        });
        return () => {
            cancelAnimationFrame(first);
            cancelAnimationFrame(second);
        };
    }, [onReady]);
    return null;
};

// Gọi sớm (lúc trình duyệt rảnh) để kiểm tra và tải sẵn file .glb trước khi khách cuộn tới bản đồ
export const prefetchAreaMap3D = () => {
    if (getZoneModelSource() === 'glb') checkZoneModelsAvailable().catch(() => {});
};

// onPerformanceFallback: máy quá chậm dù đã hạ chất lượng thì báo để LandingArea chuyển về 2D
const AreaMap3D = ({ reducedMotion = false, onPerformanceFallback }) => {
    const { lowQuality, handleDecline } = usePerformanceGuard(onPerformanceFallback);
    const [touchDevice] = useState(isCoarsePointer);
    const navigate = useNavigate();
    const containerRef = useRef(null);
    const controlsRef = useRef(null);
    // Lớp DOM phủ lên canvas để gắn nhãn. Truyền cố định cho <Html portal> để mọi nhãn
    // gắn vào cùng một chỗ ngay từ đầu (để mặc định thì nhãn đầu tiên có lúc bị mất).
    const labelLayerRef = useRef(null);
    const [hoveredKey, setHoveredKey] = useState(null);
    const [selectedKey, setSelectedKey] = useState(null);
    const [inView, setInView] = useState(true);
    const zones = useMemo(() => areaZones.map(toWorldZone), []);
    // Nguồn model: 'checking' (đang kiểm tra .glb, chưa dựng cảnh) → 'glb' hoặc 'code'.
    // Lỗi thì dùng model code và chỉ cảnh báo một lần (xem modelSource.js)
    const [modelSource, setModelSource] = useState(() => (getZoneModelSource() === 'glb' ? 'checking' : 'code'));
    const warnedRef = useRef(false);
    const handleModelError = useCallback((error) => {
        if (!warnedRef.current) {
            warnedRef.current = true;
            console.warn('Không dùng được model .glb, dùng model dựng bằng code.', error);
        }
        setModelSource('code');
    }, []);

    useEffect(() => {
        if (getZoneModelSource() !== 'glb') return undefined;
        let active = true;
        checkZoneModelsAvailable()
            .then(() => active && setModelSource('glb'))
            .catch((error) => active && handleModelError(error));
        return () => {
            active = false;
        };
    }, [handleModelError]);

    // Canvas ẩn cho tới khi cả cảnh (kể cả model .glb) đã dựng xong và vẽ được khung đầu,
    // rồi mới hiện dần - không còn cảnh 2D/model code nhảy sang 3D/.glb trước mắt khách
    const [sceneReady, setSceneReady] = useState(false);
    const handleSceneReady = useCallback(() => setSceneReady(true), []);

    // Chờ .glb quá lâu (mạng chậm) thì dùng model code để khách không phải chờ mãi
    useEffect(() => {
        if (sceneReady) return undefined;
        const timer = setTimeout(() => {
            if (modelSource !== 'code') handleModelError(new Error(`Tải model .glb quá ${READY_TIMEOUT_MS / 1000} giây`));
        }, READY_TIMEOUT_MS);
        return () => clearTimeout(timer);
    }, [sceneReady, modelSource, handleModelError]);

    // Cuộn khỏi phần bản đồ thì ngừng vẽ để không tốn GPU/pin
    useEffect(() => {
        const element = containerRef.current;
        if (!element || typeof IntersectionObserver === 'undefined') return undefined;
        const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    // Bấm vào khu: camera bay tới khu đó rồi mới chuyển trang
    const handleSelect = useCallback(
        async (zone) => {
            if (selectedKey) return;
            setSelectedKey(zone.key);
            setHoveredKey(zone.key);

            const controls = controlsRef.current;
            if (controls && !reducedMotion) {
                const [x, , z] = zone.position;
                controls.enabled = false;
                controls.smoothTime = 0.55;
                const flight = controls.setLookAt(x, 5, z + 5.5, x, 0.4, z, true);
                // Không để khách chờ mãi nếu hiệu ứng bị gián đoạn
                await Promise.race([flight, new Promise((resolve) => setTimeout(resolve, FLY_TIMEOUT_MS))]);
            }
            navigate(zone.to);
        },
        [navigate, reducedMotion, selectedKey]
    );

    const zoom = (step) => controlsRef.current?.dolly(step, !reducedMotion);
    const resetView = () => controlsRef.current?.setLookAt(...HOME_VIEW, !reducedMotion);

    return (
        <div
            ref={containerRef}
            className={`area-map-3d${hoveredKey ? ' is-pointer' : ''}${sceneReady ? ' is-ready' : ''}`}
            role="region"
            aria-label="Sơ đồ 3D các khu vực của resort"
            aria-busy={!sceneReady}
        >
            {!sceneReady && <AreaMapLoading />}
            <Canvas
                shadows
                dpr={lowQuality ? 1 : [1, 1.75]}
                frameloop={inView ? 'always' : 'never'}
                camera={{ position: HOME_VIEW.slice(0, 3), fov: 40, near: 0.1, far: 120 }}
                onPointerMissed={() => setHoveredKey(null)}
                onCreated={({ gl }) => {
                    // Khi dev hoặc URL có ?debug3d: để đo số lần vẽ (gl.info.render.calls) khi so sánh model
                    if (import.meta.env.DEV || new URLSearchParams(window.location.search).has('debug3d')) {
                        window.__lubakiAreaGl = gl;
                    }
                }}
            >
                {/* Chỉ đo FPS sau khi đã hiện, để lúc biên dịch shader / tải model không bị tính là máy yếu */}
                {sceneReady && <PerformanceMonitor bounds={PERFORMANCE_BOUNDS} onDecline={handleDecline} />}
                <MapCamera controlsRef={controlsRef} />
                {modelSource !== 'checking' && (
                    // Một Suspense chung: cả cảnh chờ .glb tải xong rồi mới dựng cùng lúc
                    <Suspense fallback={null}>
                        <ResortScene
                            zones={zones}
                            hoveredKey={hoveredKey}
                            selectedKey={selectedKey}
                            onHover={selectedKey ? () => {} : setHoveredKey}
                            onSelect={handleSelect}
                            reducedMotion={reducedMotion}
                            lowQuality={lowQuality}
                            labelLayerRef={labelLayerRef}
                            modelSource={modelSource}
                            onModelError={handleModelError}
                        />
                        <SceneReady onReady={handleSceneReady} />
                    </Suspense>
                )}
            </Canvas>
            <div ref={labelLayerRef} className="area3d-label-layer" />

            <div className="area-zoom-bar area3d-toolbar">
                <button type="button" aria-label="Phóng to sơ đồ" onClick={() => zoom(ZOOM_STEP)}>
                    {icon(
                        <>
                            <circle cx="11" cy="11" r="7" />
                            <path d="M21 21l-4.3-4.3M11 8v6M8 11h6" />
                        </>
                    )}
                </button>
                <button type="button" aria-label="Thu nhỏ sơ đồ" onClick={() => zoom(-ZOOM_STEP)}>
                    {icon(
                        <>
                            <circle cx="11" cy="11" r="7" />
                            <path d="M21 21l-4.3-4.3M8 11h6" />
                        </>
                    )}
                </button>
                <button type="button" aria-label="Về góc nhìn ban đầu" onClick={resetView}>
                    {icon(
                        <>
                            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                            <path d="M3 3v5h5" />
                        </>
                    )}
                </button>
                <span className="area-zoom-value">
                    {touchDevice ? 'DÙNG 2 NGÓN ĐỂ XOAY · CHẠM KHU ĐỂ XEM' : 'KÉO ĐỂ XOAY · CHUỘT PHẢI ĐỂ DI CHUYỂN'}
                </span>
            </div>
        </div>
    );
};

export default AreaMap3D;
