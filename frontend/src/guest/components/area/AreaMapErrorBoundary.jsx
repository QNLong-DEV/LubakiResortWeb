import React from 'react';

// Bản 3D lỗi (không tạo được WebGL context, tải chunk thất bại, lỗi khi vẽ) thì hiện bản 2D thay thế
class AreaMapErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error) {
        console.warn('Không hiển thị được sơ đồ 3D, chuyển sang sơ đồ 2D.', error);
        this.props.onError?.(error);
    }

    render() {
        return this.state.hasError ? this.props.fallback : this.props.children;
    }
}

export default AreaMapErrorBoundary;
