import React, { useState } from 'react';
import { formatPrice } from '../data/services';
import '../styles/PaymentBankInfo.css';

const PaymentBankInfo = ({ amount, transferContent, onReportPayment }) => {
    const [copiedField, setCopiedField] = useState('');

    const handleCopy = (text, fieldName) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldName);
        setTimeout(() => setCopiedField(''), 2000);
    };

    const bankIcon = (
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d4af37" strokeWidth="2">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
    );

    return (
        <section className="payment-card bank-info-card">
            <div className="bank-card-header">
                <h2 className="bank-card-title">Thông tin chuyển khoản</h2>
                <p className="bank-card-sub">
                    Thông tin ngân hàng minh họa — không dùng chuyển khoản thực tế. Khi triển khai, chuyển đủ số tiền và ghi đúng nội dung để đối soát.
                </p>
            </div>

            {/* Ngân hàng thụ hưởng */}
            <div className="bank-field-group">
                <label>Ngân hàng thụ hưởng</label>
                <div className="bank-field-box">
                    <div className="bank-field-left">
                        {bankIcon}
                        <span>Ngân hàng TMCP Sài Gòn Hà Nội — Chi nhánh Hà Nội</span>
                    </div>
                </div>
            </div>

            {/* Số tài khoản */}
            <div className="bank-field-group">
                <label>Số tài khoản</label>
                <div className="bank-field-box">
                    <div className="bank-field-left">
                        {bankIcon}
                        <span>1903 8821 0045 88</span>
                    </div>
                    <button
                        type="button"
                        className="btn-copy-gold"
                        onClick={() => handleCopy('19038821004588', 'account')}
                    >
                        {copiedField === 'account' ? 'Đã chép' : 'Sao chép'}
                    </button>
                </div>
            </div>

            {/* Chủ tài khoản */}
            <div className="bank-field-group">
                <label>Chủ tài khoản</label>
                <div className="bank-field-box">
                    <div className="bank-field-left">
                        {bankIcon}
                        <span>Công ty TNHH Dịch vụ Lubaki Resort</span>
                    </div>
                </div>
            </div>

            {/* Số tiền */}
            <div className="bank-field-group">
                <label>Số tiền</label>
                <div className="bank-field-box">
                    <div className="bank-field-left">
                        {bankIcon}
                        <strong className="gold-amount-text">{formatPrice(amount)}</strong>
                    </div>
                    <button
                        type="button"
                        className="btn-copy-gold"
                        onClick={() => handleCopy(String(amount), 'amount')}
                    >
                        {copiedField === 'amount' ? 'Đã chép' : 'Sao chép'}
                    </button>
                </div>
            </div>

            {/* Nội dung chuyển khoản */}
            <div className="bank-field-group">
                <label>Nội dung chuyển khoản</label>
                <div className="bank-field-box">
                    <div className="bank-field-left">
                        {bankIcon}
                        <span>{transferContent}</span>
                    </div>
                    <button
                        type="button"
                        className="btn-copy-gold"
                        onClick={() => handleCopy(transferContent, 'content')}
                    >
                        {copiedField === 'content' ? 'Đã chép' : 'Sao chép'}
                    </button>
                </div>
            </div>

            {/* Hướng dẫn chuyển khoản */}
            <div className="transfer-guide-box">
                <h3 className="guide-title">Hướng dẫn chuyển khoản</h3>
                <ul className="guide-steps">
                    <li>
                        <span className="step-badge">1</span>
                        <span>Chuyển đủ số tiền {formatPrice(amount)} vào tài khoản trên.</span>
                    </li>
                    <li>
                        <span className="step-badge">2</span>
                        <span>Điền nội dung chuyển khoản chính xác: {transferContent}.</span>
                    </li>
                    <li>
                        <span className="step-badge">3</span>
                        <span>Hoàn tất thanh toán trong 15 phút để giữ nguyên giá và trạng thái đặt phòng.</span>
                    </li>
                </ul>
            </div>

            <button type="button" className="btn-report-payment" onClick={onReportPayment}>
                Tôi đã chuyển khoản
            </button>

            {/* Lưu ý dưới cùng */}
            <div className="bank-expiry-notice">
                <span className="notice-icon">↻</span>
                <span>
                    Khi hết hạn, đơn đặt phòng sẽ tự động hủy. Vui lòng tạo đơn mới nếu muốn tiếp tục thanh toán.
                </span>
            </div>
        </section>
    );
};

export default PaymentBankInfo;