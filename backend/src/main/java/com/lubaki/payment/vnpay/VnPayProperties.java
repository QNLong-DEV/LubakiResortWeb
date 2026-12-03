package com.lubaki.payment.vnpay;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Cấu hình VNPay, đọc từ application.properties (giá trị bí mật nằm trong application-secret.properties).
 *   tmnCode    : mã website VNPay cấp khi đăng ký sandbox (vnp_TmnCode)
 *   hashSecret : khóa bí mật để ký / kiểm chữ ký (vnp_HashSecret) - KHÔNG được lộ ra frontend
 *   payUrl     : trang thanh toán của VNPay (khách được chuyển tới đây)
 *   apiUrl     : API tra cứu giao dịch (QueryDR) - backend gọi trực tiếp
 *   returnUrl  : trang frontend mà VNPay chuyển khách về sau khi thanh toán
 */
@Component
public class VnPayProperties {

    private final String tmnCode;
    private final String hashSecret;
    private final String payUrl;
    private final String apiUrl;
    private final String returnUrl;

    public VnPayProperties(@Value("${vnpay.tmn-code:}") String tmnCode,
                           @Value("${vnpay.hash-secret:}") String hashSecret,
                           @Value("${vnpay.pay-url}") String payUrl,
                           @Value("${vnpay.api-url}") String apiUrl,
                           @Value("${vnpay.return-url}") String returnUrl) {
        this.tmnCode = tmnCode;
        this.hashSecret = hashSecret;
        this.payUrl = payUrl;
        this.apiUrl = apiUrl;
        this.returnUrl = returnUrl;
    }

    /** Chưa điền khóa VNPay thì không cho tạo giao dịch (báo lỗi rõ ràng thay vì gửi chữ ký sai) */
    public boolean isConfigured() {
        return !tmnCode.isBlank() && !hashSecret.isBlank();
    }

    public String tmnCode() { return tmnCode; }
    public String hashSecret() { return hashSecret; }
    public String payUrl() { return payUrl; }
    public String apiUrl() { return apiUrl; }
    public String returnUrl() { return returnUrl; }
}
