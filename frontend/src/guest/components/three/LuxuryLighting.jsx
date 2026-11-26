import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

// Ánh sáng "hoàng hôn sang trọng" dùng chung cho bản đồ khu vực và tòa nhà:
// - nắng vàng ấm chiếu xiên từ phía sau tạo bóng đổ dài
// - ánh xanh lạnh nhẹ phía trước để khối không bị bẹt
// - môi trường phản chiếu dựng tại chỗ bằng Lightformer (không tải file HDR từ mạng),
//   giúp vật liệu kim loại vàng / sơn mài đen có ánh phản chiếu
const LuxuryLighting = ({ shadowBounds = 13, castShadow = true }) => (
    <>
        <ambientLight intensity={0.35} color="#fff4e0" />
        <hemisphereLight args={['#f5e6a8', '#141414', 0.35]} />
        <directionalLight
            position={[-9, 12, -5]}
            intensity={2.2}
            color="#ffd59a"
            castShadow={castShadow}
            shadow-mapSize={[1024, 1024]}
            shadow-camera-left={-shadowBounds}
            shadow-camera-right={shadowBounds}
            shadow-camera-top={shadowBounds * 0.7}
            shadow-camera-bottom={-shadowBounds * 0.7}
            shadow-bias={-0.0005}
        />
        <directionalLight position={[8, 6, 10]} intensity={0.55} color="#a9c8ff" />

        <Environment resolution={64} frames={1}>
            <Lightformer form="rect" intensity={2.2} color="#ffd59a" position={[0, 5, -8]} scale={[12, 3, 1]} />
            <Lightformer form="rect" intensity={1.1} color="#f5e6a8" position={[-7, 3, 3]} rotation-y={Math.PI / 2} scale={[9, 2, 1]} />
            <Lightformer form="rect" intensity={0.6} color="#a9c8ff" position={[7, 3, 6]} rotation-y={-Math.PI / 2} scale={[9, 2, 1]} />
            <Lightformer form="ring" intensity={0.8} color="#ffffff" position={[3, 8, 4]} scale={3} />
        </Environment>
    </>
);

export default LuxuryLighting;
