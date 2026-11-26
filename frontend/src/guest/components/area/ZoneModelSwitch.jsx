import React, { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import { Palm, zoneModels } from './ZoneModels';
import { ZONE_MODELS_URL } from './modelSource';

// Chọn giữa model .glb và model dựng bằng code (bản cũ) cho từng khu / cây dừa.
// - source = 'code': dùng thẳng model code
// - source = 'glb' : trong lúc tải .glb vẫn hiện model code; .glb lỗi thì báo onError để cả bản đồ quay về model code
//
// AreaMap3D chỉ chuyển sang 'glb' sau khi đã kiểm tra file tồn tại (checkZoneModelsAvailable),
// nên boundary dưới đây chỉ là lớp an toàn cho lỗi hiếm (file hỏng, thiếu node).

// Bắt lỗi của riêng phần model, không ghi log (AreaMap3D ghi một lần duy nhất qua onError)
class ModelErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { failed: false };
    }

    static getDerivedStateFromError() {
        return { failed: true };
    }

    componentDidCatch(error) {
        this.props.onError?.(error);
    }

    render() {
        return this.state.failed ? this.props.fallback : this.props.children;
    }
}

// Cường độ phát sáng [bình thường, khi hover] theo tên vật liệu trong .glb
const EMISSIVE_LEVELS = {
    glow: [0.8, 1.7],
    water: [0.4, 0.85],
};

// Lấy một node trong .glb, nhân bản để mỗi khu có vật liệu phát sáng riêng (hover khu này không làm sáng khu khác)
const useGlbNode = (name, { ownMaterials = false } = {}) => {
    const { scene } = useGLTF(ZONE_MODELS_URL);
    return useMemo(() => {
        const source = scene.getObjectByName(name);
        if (!source) throw new Error(`Thiếu node "${name}" trong ${ZONE_MODELS_URL}`);
        const object = source.clone(true);
        object.position.set(0, 0, 0);
        object.traverse((child) => {
            if (!child.isMesh) return;
            child.castShadow = true;
            child.receiveShadow = true;
            if (ownMaterials && EMISSIVE_LEVELS[child.material.name]) child.material = child.material.clone();
        });
        return object;
    }, [scene, name, ownMaterials]);
};

const GlbZone = ({ zoneKey, hovered }) => {
    const object = useGlbNode(zoneKey, { ownMaterials: true });

    useEffect(() => {
        object.traverse((child) => {
            const levels = child.isMesh && EMISSIVE_LEVELS[child.material.name];
            if (levels) child.material.emissiveIntensity = hovered ? levels[1] : levels[0];
        });
    }, [object, hovered]);

    return <primitive object={object} />;
};

const GlbPalm = (props) => {
    const object = useGlbNode('palm');
    return <primitive object={object} {...props} />;
};

// Không đặt <Suspense> riêng cho từng khu: trong lúc .glb đang tải, cả cảnh chờ chung ở một <Suspense>
// trong AreaMap3D (canvas còn ẩn), nên khách không thấy model code rồi mới đổi sang .glb.
const withGlbFallback = (glbElement, codeElement, onError) => (
    <ModelErrorBoundary fallback={codeElement} onError={onError}>
        {glbElement}
    </ModelErrorBoundary>
);

export const ZoneModel = ({ zoneKey, w, d, hovered, source, onError }) => {
    const CodeModel = zoneModels[zoneKey];
    const codeElement = CodeModel ? <CodeModel w={w} d={d} hovered={hovered} /> : null;
    if (source !== 'glb') return codeElement;
    return withGlbFallback(<GlbZone zoneKey={zoneKey} hovered={hovered} />, codeElement, onError);
};

// Cây dừa trang trí: position / rotation / scale / lean như Palm (code)
export const PalmModel = ({ source, onError, position, scale = 1, lean = 0, rotation = 0 }) => {
    const codeElement = <Palm position={position} scale={scale} lean={lean} rotation={rotation} />;
    if (source !== 'glb') return codeElement;
    return withGlbFallback(
        <group position={position} scale={scale} rotation-y={rotation}>
            <group rotation-z={lean}>
                <GlbPalm />
            </group>
        </group>,
        codeElement,
        onError
    );
};

// Kiểm tra file .glb có tải được không (request HEAD, không tải nội dung).
// Có thì bắt đầu tải sẵn và trả về true; không thì trả về lỗi để quay về model code.
// Chỉ kiểm tra một lần cho cả trang: LandingArea gọi sớm lúc trình duyệt rảnh, AreaMap3D dùng lại kết quả.
let availabilityCheck = null;
export const checkZoneModelsAvailable = () => {
    availabilityCheck ??= (async () => {
        const response = await fetch(ZONE_MODELS_URL, { method: 'HEAD' });
        if (!response.ok) throw new Error(`Không tải được ${ZONE_MODELS_URL} (HTTP ${response.status})`);
        useGLTF.preload(ZONE_MODELS_URL);
        return true;
    })();
    return availabilityCheck;
};
