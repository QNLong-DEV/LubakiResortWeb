import React from 'react';
import '../styles/RoomDetailGallery.css';

const RoomDetailGallery = ({ room }) => {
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
                        src={room.images[0]}
                        alt="Góc nhìn chính căn phòng"
                    />
                </div>
                <div className="gallery-side-col">
                    <div className="gallery-side-item">
                        <img
                            src={room.images[1]}
                            alt="Góc nhìn giường ngủ"
                        />
                    </div>
                    <div className="gallery-side-item">
                        <img
                            src={room.images[2]}
                            alt="Góc nhìn cửa sổ và rèm"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RoomDetailGallery;