package com.lubaki.payment.vnpay;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

/**
 * CHỮ KÝ VNPAY - phần "chống giả mạo" của cả luồng thanh toán.
 *
 * Ý tưởng: backend và VNPay cùng giữ một khóa bí mật (hashSecret). Bên gửi băm dữ liệu cùng khóa
 * bằng HMAC-SHA512 rồi gửi kèm kết quả (vnp_SecureHash). Bên nhận băm lại đúng cách đó và so sánh.
 * Ai sửa dù 1 ký tự (ví dụ số tiền) mà không có khóa thì chữ ký không khớp -> bị từ chối.
 *
 * Cách ghép dữ liệu theo tài liệu VNPay:
 *   1. Lấy các tham số vnp_* có giá trị, SẮP XẾP theo tên (TreeMap làm việc này).
 *   2. Ghép thành "tên=giá_trị_đã_mã_hóa_URL" nối bằng "&".
 *   3. HMAC-SHA512(hashSecret, chuỗi vừa ghép) -> chuỗi hex.
 *
 * Lớp này chỉ có hàm thuần (không gọi mạng, không đọc DB) nên dễ test (xem VnPaySignerTest).
 */
public final class VnPaySigner {

    public static final String SECURE_HASH = "vnp_SecureHash";
    public static final String SECURE_HASH_TYPE = "vnp_SecureHashType";

    private VnPaySigner() {
    }

    /** HMAC-SHA512 trả về chuỗi hex chữ thường */
    public static String hmacSha512(String key, String data) {
        try {
            Mac mac = Mac.getInstance("HmacSHA512");
            mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA512"));
            return HexFormat.of().formatHex(mac.doFinal(data.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception ex) {
            throw new IllegalStateException("Không tạo được chữ ký HMAC-SHA512", ex);
        }
    }

    /** Bước 1 + 2: chuỗi dùng để ký. Bỏ tham số rỗng và chính các tham số chữ ký */
    public static String buildHashData(Map<String, String> params) {
        return sorted(params).entrySet().stream()
                .map(e -> e.getKey() + "=" + encode(e.getValue()))
                .collect(Collectors.joining("&"));
    }

    /** Chuỗi query gắn vào URL thanh toán (mã hóa cả tên lẫn giá trị) */
    public static String buildQuery(Map<String, String> params) {
        return sorted(params).entrySet().stream()
                .map(e -> encode(e.getKey()) + "=" + encode(e.getValue()))
                .collect(Collectors.joining("&"));
    }

    /** Ký bộ tham số: trả về giá trị cho vnp_SecureHash */
    public static String sign(Map<String, String> params, String hashSecret) {
        return hmacSha512(hashSecret, buildHashData(params));
    }

    /**
     * Kiểm chữ ký của dữ liệu VNPay gửi về (IPN hoặc Return URL).
     * Bỏ vnp_SecureHash ra, ký lại phần còn lại, so với chữ ký VNPay gửi.
     */
    public static boolean verify(Map<String, String> params, String hashSecret) {
        String received = params.get(SECURE_HASH);
        if (received == null || received.isBlank()) return false;
        return sign(params, hashSecret).equalsIgnoreCase(received);
    }

    // Chỉ lấy tham số vnp_* (bỏ tham số riêng của mình như accountId), bỏ giá trị rỗng
    // và các tham số chữ ký (không ký lên chính chữ ký), rồi sắp xếp theo tên
    private static TreeMap<String, String> sorted(Map<String, String> params) {
        TreeMap<String, String> result = new TreeMap<>();
        params.forEach((key, value) -> {
            if (key.startsWith("vnp_") && value != null && !value.isEmpty()
                    && !SECURE_HASH.equals(key) && !SECURE_HASH_TYPE.equals(key)) {
                result.put(key, value);
            }
        });
        return result;
    }

    // VNPay mã hóa theo US-ASCII giống code mẫu Java của họ (khoảng trắng thành dấu +)
    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.US_ASCII);
    }
}
