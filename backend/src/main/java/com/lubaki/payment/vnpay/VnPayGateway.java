package com.lubaki.payment.vnpay;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * PHẦN "NÓI CHUYỆN VỚI VNPAY" - chỉ lo kỹ thuật, không biết gì về đơn đặt phòng.
 *   createPaymentUrl : ghép URL thanh toán có chữ ký để chuyển khách sang VNPay
 *   queryTransaction : hỏi VNPay trạng thái một giao dịch (QueryDR) khi chưa nhận được IPN
 * Nghiệp vụ (đơn chuyển CONFIRMED, hóa đơn PAID...) nằm ở PaymentServiceImpl.
 */
@Component
public class VnPayGateway {

    private static final Logger log = LoggerFactory.getLogger(VnPayGateway.class);

    private static final String VERSION = "2.1.0";
    // VNPay yêu cầu thời gian theo giờ Việt Nam, định dạng yyyyMMddHHmmss
    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter VNP_TIME = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final VnPayProperties props;
    private final RestClient restClient;

    public VnPayGateway(VnPayProperties props) {
        this.props = props;
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(10));
        factory.setReadTimeout(Duration.ofSeconds(15));
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    /**
     * Tạo URL thanh toán.
     * @param txnRef    mã giao dịch duy nhất của mình
     * @param amountVnd số tiền (đồng), VNPay yêu cầu gửi x100
     * @param orderInfo mô tả hiện trên trang VNPay (không dấu cho chắc chắn)
     * @param clientIp  IP của khách
     * @param expireAt  sau thời điểm này VNPay không nhận thanh toán nữa (= hạn giữ phòng của đơn)
     */
    public String createPaymentUrl(String txnRef, long amountVnd, String orderInfo, String clientIp,
                                   LocalDateTime createdAt, LocalDateTime expireAt) {
        // (1) Các tham số bắt buộc theo tài liệu VNPay (LinkedHashMap chỉ để dễ đọc, khi ký sẽ được sắp xếp)
        Map<String, String> params = new LinkedHashMap<>();
        params.put("vnp_Version", VERSION);
        params.put("vnp_Command", "pay");
        params.put("vnp_TmnCode", props.tmnCode());
        params.put("vnp_Amount", String.valueOf(amountVnd * 100));
        params.put("vnp_CurrCode", "VND");
        params.put("vnp_TxnRef", txnRef);
        params.put("vnp_OrderInfo", orderInfo);
        params.put("vnp_OrderType", "other");
        params.put("vnp_Locale", "vn");
        params.put("vnp_ReturnUrl", props.returnUrl());
        params.put("vnp_IpAddr", clientIp);
        params.put("vnp_CreateDate", toVnpTime(createdAt));
        params.put("vnp_ExpireDate", toVnpTime(expireAt));

        // (2) Ký bằng hashSecret rồi gắn chữ ký vào cuối URL
        String secureHash = VnPaySigner.sign(params, props.hashSecret());
        return props.payUrl() + "?" + VnPaySigner.buildQuery(params) + "&" + VnPaySigner.SECURE_HASH + "=" + secureHash;
    }

    /**
     * QueryDR: hỏi VNPay giao dịch txnRef đã thành công chưa.
     * Dùng khi IPN không tới được (chạy localhost) và trước khi cho đơn hết hạn.
     * Trả Optional.empty() nếu không hỏi được hoặc chữ ký phản hồi không hợp lệ (coi như "chưa biết").
     */
    public Optional<VnPayResult> queryTransaction(String txnRef, LocalDateTime transactionCreatedAt) {
        if (!props.isConfigured()) return Optional.empty();
        try {
            String requestId = UUID.randomUUID().toString().replace("-", "").substring(0, 20);
            String createDate = toVnpTime(LocalDateTime.now());
            String transactionDate = toVnpTime(transactionCreatedAt);
            String orderInfo = "Tra cuu giao dich " + txnRef;
            String ipAddr = "127.0.0.1";

            // Chữ ký của QueryDR: các trường nối bằng dấu "|" theo đúng thứ tự trong tài liệu VNPay
            String data = String.join("|", requestId, VERSION, "querydr", props.tmnCode(), txnRef,
                    transactionDate, createDate, ipAddr, orderInfo);

            Map<String, String> body = new LinkedHashMap<>();
            body.put("vnp_RequestId", requestId);
            body.put("vnp_Version", VERSION);
            body.put("vnp_Command", "querydr");
            body.put("vnp_TmnCode", props.tmnCode());
            body.put("vnp_TxnRef", txnRef);
            body.put("vnp_OrderInfo", orderInfo);
            body.put("vnp_TransactionDate", transactionDate);
            body.put("vnp_CreateDate", createDate);
            body.put("vnp_IpAddr", ipAddr);
            body.put(VnPaySigner.SECURE_HASH, VnPaySigner.hmacSha512(props.hashSecret(), data));

            @SuppressWarnings("unchecked")
            Map<String, Object> response = restClient.post()
                    .uri(props.apiUrl())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(Map.class);
            if (response == null) return Optional.empty();

            Map<String, String> fields = new LinkedHashMap<>();
            response.forEach((k, v) -> fields.put(k, v == null ? "" : String.valueOf(v)));

            // vnp_ResponseCode của QueryDR: "00" = tra cứu thành công (chưa chắc giao dịch thành công)
            if (!VnPayResult.SUCCESS_CODE.equals(fields.get("vnp_ResponseCode"))) {
                log.info("QueryDR {}: VNPay trả mã {}", txnRef, fields.get("vnp_ResponseCode"));
                return Optional.empty();
            }
            if (!verifyQueryResponse(fields)) {
                log.warn("QueryDR {}: chữ ký phản hồi không hợp lệ, bỏ qua kết quả", txnRef);
                return Optional.empty();
            }
            return Optional.of(VnPayResult.fromParams(fields));
        } catch (Exception ex) {
            log.warn("QueryDR {} lỗi: {}", txnRef, ex.getMessage());
            return Optional.empty();
        }
    }

    // Chữ ký phản hồi QueryDR: các trường nối bằng "|" theo thứ tự trong tài liệu VNPay
    private boolean verifyQueryResponse(Map<String, String> f) {
        String data = String.join("|",
                f.getOrDefault("vnp_ResponseId", ""), f.getOrDefault("vnp_Command", ""),
                f.getOrDefault("vnp_ResponseCode", ""), f.getOrDefault("vnp_Message", ""),
                f.getOrDefault("vnp_TmnCode", ""), f.getOrDefault("vnp_TxnRef", ""),
                f.getOrDefault("vnp_Amount", ""), f.getOrDefault("vnp_BankCode", ""),
                f.getOrDefault("vnp_PayDate", ""), f.getOrDefault("vnp_TransactionNo", ""),
                f.getOrDefault("vnp_TransactionType", ""), f.getOrDefault("vnp_TransactionStatus", ""),
                f.getOrDefault("vnp_OrderInfo", ""), f.getOrDefault("vnp_PromotionCode", ""),
                f.getOrDefault("vnp_PromotionAmount", ""));
        return VnPaySigner.hmacSha512(props.hashSecret(), data).equalsIgnoreCase(f.getOrDefault(VnPaySigner.SECURE_HASH, ""));
    }

    private static String toVnpTime(LocalDateTime time) {
        return time.atZone(ZoneId.systemDefault()).withZoneSameInstant(VN_ZONE).format(VNP_TIME);
    }
}
