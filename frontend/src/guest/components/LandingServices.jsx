import React from 'react';
import '../styles/LandingServices.css';

const servicesList = [
    {
        title: 'Spa & Beauty',
        desc: 'Tái tạo năng lượng cho cơ thể và tâm trí tại trung tâm Spa & Fitness đẳng cấp của Lubaki Resort. Dưới sự dẫn dắt của các chuyên gia tận tâm, các lớp học yoga, thiền định và không gian rèn luyện thể chất của chúng tôi được thiết kế để hoàn hảo cho mọi cấp độ. Ẩn mình trong không gian sang trọng và tĩnh lặng, nơi đây mang đến một chốn tôn ẩn bình yên, giúp bạn hoàn toàn gác lại những ồn ào của nhịp sống thường nhật.',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.5">
                <path d="M12 2C9 7 4 9 4 14a8 8 0 0016 0c0-5-5-7-8-12z" />
            </svg>
        ),
    },
    {
        title: 'Restaurant',
        desc: 'Trải nghiệm tinh hoa ẩm thực đỉnh cao tại nhà hàng đặc quyền của Lubaki Resort, nơi nghệ thuật chế biến đạt chuẩn Michelin 5 sao hòa quyện cùng không gian kiến trúc sang trọng, hiện đại. Dưới bàn tay tài hoa của các bếp trưởng danh tiếng, mỗi món ăn là một bản giao hưởng hương vị độc bản, được sáng tạo từ những nguyên liệu thượng hạng tuyển chọn khắt khe nhất. Trong ánh vàng kim ấm áp và không gian phục vụ đẳng cấp, hãy để chúng tôi đánh thức mọi giác quan của bạn bằng một hành trình ẩm thực xa hoa và đáng nhớ.',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.5">
                <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
                <line x1="6" y1="17" x2="18" y2="17" />
            </svg>
        ),
    },
    {
        title: 'Swimming Pool',
        desc: 'Đắm mình trong làn nước xanh mát tại bể bơi vô cực tuyệt đẹp của Lubaki Resort, nơi ranh giới giữa mặt nước và chân trời dường như hoàn toàn bị xóa nhòa. Sở hữu tầm nhìn ngoạn mục bao trọn cảnh quan thiên nhiên hùng vĩ, kết hợp cùng thiết kế hiện đại điểm xuyết sắc vàng kim tinh tế, nơi đây mang đến một ốc đảo thư giãn tuyệt đối. Hãy thả lỏng cơ thể, nhâm nhi một ly cocktail thượng hạng từ quầy bar và tận hưởng khoảnh khắc hoàng hôn rực rỡ trong không gian nghỉ dưỡng đỉnh cao.',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.5">
                <path d="M2 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
                <path d="M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
                <circle cx="12" cy="8" r="3" />
            </svg>
        ),
    },
    {
        title: 'Gym & Fitness',
        desc: 'Duy trì phong độ và nhịp sống năng động ngay cả trong kỳ nghỉ tại khu thể thao phức hợp đẳng cấp của Lubaki Resort. Được trang bị hệ thống máy móc tập luyện tối tân từ các thương hiệu hàng đầu thế giới, không gian rèn luyện của chúng tôi đáp ứng trọn vẹn mọi nhu cầu từ cardio cường độ cao đến các bài tập sức mạnh chuyên sâu. Với thiết kế mở đón trọn ánh sáng tự nhiên cùng sự đồng hành của đội ngũ huấn luyện viên chuyên nghiệp, nơi đây sẽ truyền cảm hứng mạnh mẽ để bạn bứt phá giới hạn bản thân trong một môi trường tinh tế và xa hoa.',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.5">
                <path d="M6.5 6.5l11 11" />
                <path d="M21 21l-1-1" />
                <path d="M3 3l1 1" />
                <path d="M18 22l4-4" />
                <path d="M2 6l4-4" />
                <path d="M3 10l7-7" />
                <path d="M14 21l7-7" />
            </svg>
        ),
    },
    {
        title: 'Parking Lot',
        desc: 'Bắt đầu trải nghiệm nghỉ dưỡng hoàn hảo ngay từ khoảnh khắc bạn đến với khu vực đỗ xe rộng rãi và riêng tư của Lubaki Resort. Hệ thống bãi đỗ xe thông minh của chúng tôi được thiết kế hiện đại, trang bị an ninh giám sát 24/7, trạm sạc dành riêng cho xe điện cùng dịch vụ hỗ trợ đỗ xe (valet parking) vô cùng tận tâm. Mọi chi tiết đều được chúng tôi chăm chút kỹ lưỡng nhằm đảm bảo sự an toàn tuyệt đối cho phương tiện của bạn, mang lại sự khởi đầu suôn sẻ và tiện nghi nhất cho một kỳ nghỉ xa hoa.',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M9 17V7h4a3 3 0 0 1 0 6H9" />
            </svg>
        ),
    },
    {
        title: 'Private Beach',
        desc: 'Khám phá đặc quyền riêng tư tuyệt đối tại bãi biển tư nhân của Lubaki Resort, nơi dải cát trắng mịn màng êm ái giao hòa cùng làn nước biển xanh ngọc bích. Tách biệt hoàn toàn khỏi những ồn ào náo nhiệt, không gian tĩnh lặng này được điểm xuyết bởi những khu vực ghế lười tắm nắng êm ái, các căn cabana sang trọng và dịch vụ phục vụ đồ uống tại chỗ chuyên nghiệp. Hãy thả mình lắng nghe bản hòa ca êm dịu của sóng biển và tận hưởng một kỳ nghỉ dưỡng trọn vẹn, nơi thiên nhiên nguyên sơ thuộc về riêng bạn.',
        icon: (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="1.5">
                <path d="M22 12a10.06 10.06 1 0 0-20 0Z" />
                <path d="M12 12v8a2 2 0 0 0 4 0" />
                <path d="M12 2v1" />
            </svg>
        ),
    },
];

const LandingServices = () => {
    return (
        <section className="landing-services" id="services">
            <h2 className="services-heading serif-title">
                Dịch Vụ & Tiện Ích<br />Đẳng Cấp
            </h2>

            <div className="services-grid">
                {servicesList.map((srv, index) => (
                    <div className="service-card" key={index}>
                        <div className="service-icon">{srv.icon}</div>
                        <h3 className="service-title">{srv.title}</h3>
                        <p className="service-desc">{srv.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default LandingServices;