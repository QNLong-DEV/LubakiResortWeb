package com.lubaki.receipt;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Thông tin resort in trên phiếu và email. Đổi bằng biến môi trường (RESORT_*, FRONTEND_URL),
 * giá trị mặc định để ở đây (không để trong application.properties vì file đó được đọc theo ISO-8859-1,
 * chữ tiếng Việt có dấu sẽ bị lỗi).
 */
@Component
public class ResortInfo {

    private final String name;
    private final String legalName;
    private final String taxCode;
    private final String address;
    private final String phone;
    private final String frontendUrl;

    public ResortInfo(@Value("${RESORT_NAME:Lubaki Resort}") String name,
                      @Value("${RESORT_LEGAL_NAME:CÔNG TY TNHH LUBAKI RESORT}") String legalName,
                      @Value("${RESORT_TAX_CODE:0109 999 999}") String taxCode,
                      @Value("${RESORT_ADDRESS:Bãi Dài, xã Gành Dầu, TP. Phú Quốc, tỉnh Kiên Giang}") String address,
                      @Value("${RESORT_PHONE:0297 555 0199}") String phone,
                      @Value("${FRONTEND_URL:http://localhost:5173}") String frontendUrl) {
        this.name = name;
        this.legalName = legalName;
        this.taxCode = taxCode;
        this.address = address;
        this.phone = phone;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    public String name() { return name; }
    public String legalName() { return legalName; }
    public String taxCode() { return taxCode; }
    public String address() { return address; }
    public String phone() { return phone; }
    public String frontendUrl() { return frontendUrl; }
}
