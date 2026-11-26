import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import AreaMap2D from './area/AreaMap2D';
import AreaMapErrorBoundary from './area/AreaMapErrorBoundary';
import AreaMapPlaceholder, { whenIdle } from './area/AreaMapPlaceholder';
import { useAreaMapMode, useNearViewport } from './area/useAreaMapMode';
import '../styles/LandingArea.css';
import '../styles/AreaMap3D.css';

// three.js nặng (~1 MB chưa nén) nên tách thành chunk riêng
const loadAreaMap3D = () => import('./area/AreaMap3D');
const AreaMap3D = lazy(loadAreaMap3D);

const LandingArea = () => {
    const sectionRef = useRef(null);
    const { mode, setMode, available, reducedMotion } = useAreaMapMode();
    const [failed3D, setFailed3D] = useState(false);
    // Bắt đầu dựng cảnh 3D khi còn cách bản đồ ~1200px, để lúc khách cuộn tới thì đã dựng xong
    const nearViewport = useNearViewport(sectionRef, '1200px');

    const can3D = available && !failed3D;
    const want3D = can3D && mode === '3d';

    // Tải sẵn chunk three.js và file .glb lúc trình duyệt rảnh (sau khi trang chủ tải xong),
    // không đợi khách cuộn tới
    useEffect(() => {
        if (!want3D) return undefined;
        return whenIdle(() => {
            loadAreaMap3D()
                .then((module) => module.prefetchAreaMap3D?.())
                .catch(() => {});
        });
    }, [want3D]);

    return (
        <section className="landing-area" ref={sectionRef}>
            <div className="area-banner" id="area">
                <h2 className="area-title serif-title">Khu Vực</h2>

                {can3D && (
                    <div className="area-mode-toggle" role="group" aria-label="Chế độ xem sơ đồ">
                        <button type="button" aria-pressed={mode === '2d'} onClick={() => setMode('2d')}>
                            2D
                        </button>
                        <button type="button" aria-pressed={mode === '3d'} onClick={() => setMode('3d')}>
                            3D
                        </button>
                    </div>
                )}
            </div>

            {/* Máy chạy được 3D: chỉ hiện khung chờ cùng nền với bản 3D (không hiện bản 2D tạm),
                3D sẵn sàng thì hiện dần. Bản 2D chỉ dùng khi không chạy được 3D, 3D lỗi, hoặc khách chọn 2D. */}
            {want3D ? (
                <AreaMapErrorBoundary fallback={<AreaMap2D />} onError={() => setFailed3D(true)}>
                    {nearViewport ? (
                        <Suspense fallback={<AreaMapPlaceholder />}>
                            <AreaMap3D reducedMotion={reducedMotion} onPerformanceFallback={() => setFailed3D(true)} />
                        </Suspense>
                    ) : (
                        <AreaMapPlaceholder />
                    )}
                </AreaMapErrorBoundary>
            ) : (
                <AreaMap2D />
            )}
        </section>
    );
};

export default LandingArea;
