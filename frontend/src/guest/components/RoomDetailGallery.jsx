import React from 'react';
import '../styles/RoomDetailGallery.css';

const RoomDetailGallery = ({ room }) => {
    // Nếu phòng có ít hơn 3 ảnh thì dùng ảnh chính làm dự phòng để không bị vỡ khung ảnh
    const mainImg = room.images?.[0];
    const sideImg1 = room.images?.[1] || mainImg;
    const sideImg2 = room.images?.[2] || sideImg1;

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
                        src={mainImg}
                        alt="Góc nhìn chính căn phòng"
                    />
                </div>
                <div className="gallery-side-col">
                    <div className="gallery-side-item">
                        <img
                            src={sideImg1}
                            alt="Góc nhìn giường ngủ"
                        />
                    </div>
                    <div className="gallery-side-item">
                        <img
                            src={sideImg2}
                            alt="Góc nhìn cửa sổ và rèm"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RoomDetailGallery;