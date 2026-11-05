import React from 'react';
import '../styles/RoomDetailGallery.css';

const RoomDetailGallery = () => {
    return (
        <section className="room-detail-gallery">
            <div className="gallery-header">
                <h2 className="gallery-title serif-heading">Khám Phá Căn Phòng</h2>
                <p className="gallery-subtitle">
                    Ngắm nhìn từng góc nhỏ tinh tế, từ phòng ngủ ấm cúng đến không gian thư giãn ngập tràn ánh sáng.
                </p>
            </div>

            <div className="gallery-bento-grid">
                <div className="gallery-main-item">
                    <img
                        src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80"
                        alt="Góc nhìn chính căn phòng"
                    />
                </div>
                <div className="gallery-side-col">
                    <div className="gallery-side-item">
                        <img
                            src="https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=700&q=80"
                            alt="Góc nhìn giường ngủ"
                        />
                    </div>
                    <div className="gallery-side-item">
                        <img
                            src="https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=700&q=80"
                            alt="Góc nhìn cửa sổ và rèm"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RoomDetailGallery;