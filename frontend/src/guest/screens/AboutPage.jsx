import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import LandingFooter from '../components/LandingFooter';
import '../styles/LandingPage.css';
import '../styles/AboutPage.css';

/*
 * MOCKUP - Trang "Về chúng tôi" (route /about), mở từ nút "Tìm hiểu thêm" ở phần giới thiệu trang chủ.
 * Tên người, năm, con số, giải thưởng dưới đây là NỘI DUNG MINH HỌA, cần thay bằng thông tin thật của Lubaki.
 * Ảnh phong cảnh lấy từ Unsplash (giống trang chủ); thành viên dùng avatar chữ cái, không dùng ảnh người thật.
 */

const img = (id, w = 1600) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const MILESTONES = [
    { year: '2012', title: 'Khởi nguồn ý tưởng', text: 'Nhóm sáng lập chọn dải đất ven biển hoang sơ làm nơi xây dựng một khu nghỉ dưỡng hòa vào thiên nhiên.' },
    { year: '2015', title: 'Chính thức khai trương', text: 'Lubaki đón những vị khách đầu tiên với 40 phòng hướng biển và hồ bơi vô cực.' },
    { year: '2018', title: 'Mở rộng Spa & Wellness', text: 'Khánh thành khu spa, phòng tập và khu thể thao, hoàn thiện trải nghiệm nghỉ dưỡng chăm sóc sức khỏe.' },
    { year: '2021', title: 'Phát triển bền vững', text: 'Áp dụng năng lượng mặt trời, giảm nhựa dùng một lần và hợp tác với nông trại địa phương.' },
    { year: '2024', title: 'Tòa lưu trú mới', text: 'Đưa vào hoạt động tòa lưu trú 5 tầng với Sky Bar trên cao, nâng tổng số phòng lên hơn 100.' },
    { year: '2026', title: 'Chuyển đổi số', text: 'Ra mắt nền tảng đặt phòng trực tuyến, bản đồ 3D các phân khu và hỗ trợ khách trực tuyến.' },
];

const VALUES = [
    { icon: '🌿', title: 'Hòa hợp thiên nhiên', text: 'Kiến trúc mở, vật liệu tự nhiên, tôn trọng cảnh quan nguyên sơ.' },
    { icon: '🤝', title: 'Tận tâm phục vụ', text: 'Mỗi vị khách là một câu chuyện riêng, được chăm sóc như người nhà.' },
    { icon: '✨', title: 'Tinh tế từng chi tiết', text: 'Từ ánh đèn, mùi hương đến bữa sáng, mọi thứ đều được chăm chút.' },
    { icon: '♻️', title: 'Phát triển bền vững', text: 'Vận hành có trách nhiệm với môi trường và cộng đồng địa phương.' },
];

const STATS = [
    { value: '11+', label: 'Năm hoạt động' },
    { value: '100+', label: 'Phòng & biệt thự' },
    { value: '6', label: 'Phân khu tiện ích' },
    { value: '250+', label: 'Nhân viên tận tâm' },
];

/*
 * 8 thành viên sáng lập / Hội đồng quản trị (Chủ tịch đứng đầu). Ảnh đại diện đặt trong public/images/board/ (ảnh vuông, nên >= 400x400),
 * điền đường dẫn vào "photo", ví dụ '/images/board/tran-minh-khang.jpg'.
 * Chưa có ảnh (photo rỗng) hoặc ảnh lỗi thì hiện chữ cái đầu của tên.
 */
const BOARD = [
    { name: 'Nguyễn Tiến Đạt', role: 'Chủ tịch Hội đồng quản trị', photo: '', bio: 'Dẫn dắt Hội đồng quản trị, định hướng chiến lược phát triển chung của Lubaki Resort.' },
    { name: 'Nguyễn Bá Việt', role: 'Phó Chủ tịch Hội đồng quản trị', photo: '', bio: 'Cùng Chủ tịch điều phối hoạt động của Hội đồng quản trị và các kế hoạch phát triển.' },
    { name: 'Nguyễn Hửu Nhân', role: 'Cổ đông', photo: '', bio: 'Thành viên sáng lập, đồng hành cùng Lubaki Resort từ những ngày đầu.' },
    { name: 'Quách Ngọc Long', role: 'Cổ đông', photo: '', bio: 'Thành viên sáng lập, đồng hành cùng Lubaki Resort từ những ngày đầu.' },
    { name: 'Nguyễn Hữu Tiến', role: 'Cổ đông', photo: '', bio: 'Thành viên sáng lập, đồng hành cùng Lubaki Resort từ những ngày đầu.' },
    { name: 'Cao Quốc Trung', role: 'Cổ đông', photo: '', bio: 'Thành viên sáng lập, đồng hành cùng Lubaki Resort từ những ngày đầu.' },
    { name: 'Hoàng Trí Minh Tâm', role: 'Cổ đông', photo: '', bio: 'Thành viên sáng lập, đồng hành cùng Lubaki Resort từ những ngày đầu.' },
    { name: 'Hồ Vạn Thương', role: 'Cổ đông', photo: '', bio: 'Thành viên sáng lập, đồng hành cùng Lubaki Resort từ những ngày đầu.' },
];

const AWARDS = [
    { year: '2023', title: 'Khu nghỉ dưỡng ven biển được yêu thích', org: 'Giải thưởng Du lịch (minh họa)' },
    { year: '2024', title: 'Chứng nhận Khách sạn Xanh', org: 'Chứng nhận môi trường (minh họa)' },
    { year: '2025', title: 'Spa nghỉ dưỡng tiêu biểu', org: 'Giải thưởng Spa (minh họa)' },
];

const initials = (name) => name.split(' ').filter(Boolean).slice(-2).map((w) => w[0]).join('').toUpperCase();

// Ảnh đại diện thành viên: có ảnh thì hiện ảnh, chưa có hoặc tải lỗi thì hiện chữ cái đầu
const MemberAvatar = ({ name, photo }) => {
    const [failed, setFailed] = useState(false);
    if (photo && !failed) {
        return (
            <div className="about-avatar">
                <img src={photo} alt={`Ảnh đại diện ${name}`} loading="lazy" onError={() => setFailed(true)} />
            </div>
        );
    }
    return <div className="about-avatar" aria-hidden="true">{initials(name)}</div>;
};

const BoardMember = ({ member, featured = false }) => (
    <article className={`about-member ${featured ? 'about-member-featured' : ''}`}>
        <MemberAvatar name={member.name} photo={member.photo} />
        <h3>{member.name}</h3>
        <span className="about-role">{member.role}</span>
        <p>{member.bio}</p>
    </article>
);

const [CHAIRMAN, ...MEMBERS] = BOARD;

const AboutPage = () => (
    <div className="about-page">
        <Navbar />

        {/* 1. Ảnh lớn đầu trang */}
        <section className="about-hero" style={{ backgroundImage: `url('${img('1540541338287-41700207dee6')}')` }}>
            <div className="about-hero-overlay">
                <span className="about-kicker">VỀ CHÚNG TÔI</span>
                <h1 className="serif-title about-hero-title">Câu chuyện Lubaki</h1>
                <p className="about-hero-sub">Hơn một thập kỷ gìn giữ sự bình yên bên bờ biển</p>
            </div>
        </section>

        <p className="about-mock-note">Bản mockup: tên thành viên, năm, con số và giải thưởng là nội dung minh họa, cần thay bằng thông tin thật.</p>

        {/* 2. Câu chuyện */}
        <section className="about-section about-story">
            <div className="about-story-text">
                <span className="about-kicker">CÂU CHUYỆN CỦA CHÚNG TÔI</span>
                <h2 className="serif-title about-heading">Từ một bờ biển hoang sơ<br />đến ốc đảo thư thái</h2>
                <p>
                    Lubaki bắt đầu từ ước mơ giản dị của những người yêu biển: tạo ra một nơi để con người tạm rời xa nhịp sống
                    hối hả, lắng nghe tiếng sóng và tìm lại sự cân bằng. Mỗi công trình được thiết kế để nhường chỗ cho thiên nhiên,
                    giữ lại những hàng dừa, triền cát và đường chân trời rộng mở.
                </p>
                <p>
                    Ngày nay, Lubaki là khu nghỉ dưỡng với nhiều phân khu tiện ích, nhưng tinh thần ban đầu vẫn vẹn nguyên:
                    phục vụ bằng sự tận tâm và gìn giữ vẻ đẹp nguyên sơ cho các thế hệ sau.
                </p>
            </div>
            <img className="about-story-img" src={img('1566073771259-6a8506099945', 1000)} alt="Khu nghỉ dưỡng Lubaki nhìn từ hồ bơi" />
        </section>

        {/* 3. Con số */}
        <section className="about-stats">
            {STATS.map((s) => (
                <div key={s.label} className="about-stat">
                    <strong className="serif-title">{s.value}</strong>
                    <span>{s.label}</span>
                </div>
            ))}
        </section>

        {/* 4. Lịch sử hình thành */}
        <section className="about-section">
            <div className="about-section-head">
                <span className="about-kicker">LỊCH SỬ HÌNH THÀNH</span>
                <h2 className="serif-title about-heading">Hành trình phát triển</h2>
            </div>
            <ol className="about-timeline">
                {MILESTONES.map((m) => (
                    <li key={m.year} className="about-milestone">
                        <span className="about-milestone-year serif-title">{m.year}</span>
                        <div className="about-milestone-body">
                            <h3>{m.title}</h3>
                            <p>{m.text}</p>
                        </div>
                    </li>
                ))}
            </ol>
        </section>

        {/* 5. Giá trị cốt lõi */}
        <section className="about-section about-values-wrap">
            <div className="about-section-head">
                <span className="about-kicker">GIÁ TRỊ CỐT LÕI</span>
                <h2 className="serif-title about-heading">Điều chúng tôi theo đuổi</h2>
            </div>
            <div className="about-values">
                {VALUES.map((v) => (
                    <article key={v.title} className="about-value">
                        <span className="about-value-icon" aria-hidden="true">{v.icon}</span>
                        <h3>{v.title}</h3>
                        <p>{v.text}</p>
                    </article>
                ))}
            </div>
        </section>

        {/* 6. Hội đồng quản trị */}
        <section className="about-section">
            <div className="about-section-head">
                <span className="about-kicker">HỘI ĐỒNG QUẢN TRỊ</span>
                <h2 className="serif-title about-heading">Những người dẫn dắt Lubaki</h2>
                <p className="about-section-sub">8 thành viên sáng lập giàu kinh nghiệm, cùng chung tầm nhìn về một khu nghỉ dưỡng bền vững và tận tâm.</p>
            </div>
            {/* Chủ tịch (người đầu danh sách) đứng riêng một hàng trên cùng, các thành viên còn lại ở bên dưới */}
            <div className="about-board about-board-chair">
                <BoardMember member={CHAIRMAN} featured />
            </div>
            <div className="about-board">
                {MEMBERS.map((m, index) => (
                    <BoardMember key={`${index}-${m.name}`} member={m} />
                ))}
            </div>
        </section>

        {/* 7. Giải thưởng */}
        <section className="about-section">
            <div className="about-section-head">
                <span className="about-kicker">GIẢI THƯỞNG & CHỨNG NHẬN</span>
                <h2 className="serif-title about-heading">Được ghi nhận</h2>
            </div>
            <div className="about-awards">
                {AWARDS.map((a) => (
                    <article key={a.title} className="about-award">
                        <span className="about-award-year">{a.year}</span>
                        <h3>{a.title}</h3>
                        <p>{a.org}</p>
                    </article>
                ))}
            </div>
        </section>

        {/* 8. Lời mời */}
        <section className="about-cta" style={{ backgroundImage: `url('${img('1571896349842-33c89424de2d')}')` }}>
            <div className="about-cta-overlay">
                <h2 className="serif-title about-heading">Sẵn sàng cho kỳ nghỉ của bạn?</h2>
                <p>Khám phá các hạng phòng và để Lubaki chăm sóc chuyến đi sắp tới.</p>
                <div className="about-cta-actions">
                    <Link to="/rooms" className="about-btn-gold">Xem phòng</Link>
                    <Link to="/home#area" className="about-btn-outline">Khám phá các phân khu</Link>
                </div>
            </div>
        </section>

        <LandingFooter />
    </div>
);

export default AboutPage;
