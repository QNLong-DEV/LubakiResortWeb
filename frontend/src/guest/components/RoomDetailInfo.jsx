import React from 'react';
import '../styles/RoomDetailInfo.css';

const highlights = [
    {
        icon: '🌅',
        title: 'Không gian mở hướng biển tuyệt đẹp',
        desc: 'Ban công riêng rộng rãi đón trọn gió biển và ánh bình minh mỗi sớm mai.',
    },
    {
        icon: '🛏️',
        title: 'Giường ngủ êm ái chuẩn 5 sao',
        desc: 'Đệm cao cấp cùng bộ chăn ga lụa tự nhiên mang lại giấc ngủ sâu trọn vẹn.',
    },
    {
        icon: '✨',
        title: 'Thiết kế tối giản tinh tế',
        desc: 'Sự kết hợp hài hòa giữa chất liệu gỗ ấm áp, đá cẩm thạch và ánh sáng tự nhiên.',
    },
];

const amenities = [
    { icon: '📐', label: 'Diện tích 45m²' },
    { icon: '👥', label: 'Tối đa 2 người lớn' },
    { icon: '🛌', label: '1 Giường King' },
];

const RoomDetailInfo = () => {
    return (
        <section className="room-detail-info">
            {/* Tiêu đề & vị trí */}
            <div className="room-header-center">
                <h1 className="room-main-title serif-heading">
                    Phòng Grand Deluxe Hướng Biển
                </h1>
                <p className="room-main-subtitle">
                    Đắm chìm trong vẻ đẹp bình yên của biển cả từ không gian nghỉ dưỡng sang trọng,
                    nơi mọi chi tiết đều được chăm chút để vỗ về tâm hồn bạn.
                </p>
                <div className="room-location-pill">
                    <span className="location-dot">🏢</span>
                    <span>Phòng thuộc Tòa Nhà Chính • Tầng 1</span>
                </div>
            </div>

            {/* Hình ảnh chính */}
            <div className="room-hero-banner">
                <img
                    src="https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=80"
                    alt="Phòng Grand Deluxe Hướng Biển"
                    className="room-hero-img"
                />
                <span className="room-code-badge">Phòng S101</span>
                <div className="room-price-badge">
                    <span className="price-caption">Giá chỉ từ</span>
                    <div className="price-amount">
                        <strong>259$</strong> <span>/ đêm</span>
                    </div>
                </div>
            </div>

            {/* Mô tả chi tiết */}
            <div className="room-description-block">
                <h2 className="room-section-subtitle serif-heading">
                    Không Gian Nghỉ Dưỡng Để Thư Giãn Và Gắn Kết
                </h2>
                <p>
                    Phòng Grand Deluxe Hướng Biển mang đến một không gian sống thanh lịch với cửa kính
                    tràn viền mở ra tầm nhìn khoáng đạt. Từng đường nét kiến trúc đương đại hòa quyện
                    cùng sắc màu trang nhã của gỗ tự nhiên và vải lanh cao cấp, tạo cảm giác thư thái
                    ngay từ khoảnh khắc đầu tiên bước vào.
                </p>
                <p>
                    Dù bạn đang tận hưởng buổi sáng yên bình bên tách cà phê ngoài ban công hay thư giãn
                    trong phòng tắm cẩm thạch sang trọng, mọi tiện nghi hiện đại đều sẵn sàng đáp ứng
                    để kỳ nghỉ của bạn trở nên đáng nhớ nhất.
                </p>
            </div>

            {/* Điểm nổi bật */}
            <div className="room-highlights-block">
                <h3 className="block-label">Điểm nổi bật</h3>
                <div className="highlights-list">
                    {highlights.map((item, index) => (
                        <div className="highlight-row" key={index}>
                            <span className="highlight-icon">{item.icon}</span>
                            <div className="highlight-text">
                                <h4>{item.title}</h4>
                                <p>{item.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Tiện nghi */}
            <div className="room-amenities-block">
                <h3 className="block-label">Tiện nghi</h3>
                <div className="amenities-pills">
                    {amenities.map((item, index) => (
                        <div className="amenity-pill" key={index}>
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Nút thao tác */}
            <div className="room-cta-group">
                <button type="button" className="btn-gold-action">
                    Thêm Vào Giỏ Hàng
                </button>
                <button type="button" className="btn-gold-action">
                    Đặt Phòng Ngay
                </button>
            </div>
        </section>
    );
};

export default RoomDetailInfo;