import React, { useState, useEffect } from 'react';
import '../styles/LandingSpace.css';

// Danh sách các không gian hiển thị tương ứng với 3 dấu chấm
const spaceSlides = [
    {
        image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1000&q=80',
        alt: 'Không gian phòng tắm cẩm thạch sang trọng',
        desc: 'Thiết kế mở đón trọn ánh sáng tự nhiên cùng nội thất cẩm thạch sang trọng, mang lại cảm giác thư thái và rộng mở trong từng khoảnh khắc nghỉ ngơi.',
    },
    {
        image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
        alt: 'Không gian phòng khách biệt thự',
        desc: 'Kiến trúc đương đại kết hợp cùng vật liệu gỗ ấm áp và tầm nhìn hướng vườn xanh mát, tạo nên không gian sinh hoạt chung đầy tinh tế.',
    },
    {
        image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80',
        alt: 'Không gian Spa và thư giãn',
        desc: 'Từng góc nhỏ đều thoảng hương tinh dầu thiên nhiên dịu nhẹ, tách biệt hoàn toàn khỏi sự ồn ào để tái tạo nguồn năng lượng thuần khiết.',
    },
];

const LandingSpace = () => {
    const [currentSpace, setCurrentSpace] = useState(0);

    // Tự động chuyển ảnh sau mỗi 5 giây
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSpace((prev) => (prev + 1) % spaceSlides.length);
        }, 5000);

        return () => clearInterval(timer);
    }, [currentSpace]);

    return (
        <section className="landing-space" id="gallery">
            <h2 className="space-title serif-title">Không Gian Lubaki</h2>
            <p className="space-desc">{spaceSlides[currentSpace].desc}</p>

            {/* Khung chứa các ảnh xếp chồng để tạo hiệu ứng chuyển mượt */}
            <div className="space-showcase">
                {spaceSlides.map((slide, index) => (
                    <img
                        key={index}
                        src={slide.image}
                        alt={slide.alt}
                        className={`space-img ${currentSpace === index ? 'active' : ''}`}
                    />
                ))}
            </div>

            {/* Dots phân trang */}
            <div className="slider-dots">
                {spaceSlides.map((_, index) => (
                    <span
                        key={index}
                        className={`dot ${currentSpace === index ? 'active' : ''}`}
                        onClick={() => setCurrentSpace(index)}
                    ></span>
                ))}
            </div>
        </section>
    );
};

export default LandingSpace;