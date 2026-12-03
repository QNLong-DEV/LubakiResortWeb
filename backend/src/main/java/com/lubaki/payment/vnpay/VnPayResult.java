package com.lubaki.payment.vnpay;

import java.util.Map;

/**
 * Kết quả một giao dịch do VNPay báo về (qua IPN, Return URL hoặc QueryDR), đã đọc ra các trường cần dùng.
 *
 * @param txnRef            mã giao dịch của mình (vnp_TxnRef)
 * @param amountVnd         số tiền thật (VNPay gửi số tiền x100, đã chia lại)
 * @param responseCode      vnp_ResponseCode: "00" = thành công
 * @param transactionStatus vnp_TransactionStatus: "00" = tiền đã bị trừ thành công
 * @param transactionNo     mã giao dịch phía VNPay
 * @param bankCode          ngân hàng khách dùng
 * @param raw               toàn bộ tham số gốc, lưu lại để đối soát
 */
public record VnPayResult(String txnRef,
                          long amountVnd,
                          String responseCode,
                          String transactionStatus,
                          String transactionNo,
                          String bankCode,
                          Map<String, String> raw) {

    public static final String SUCCESS_CODE = "00";

    /** Chỉ coi là đã trả tiền khi CẢ mã phản hồi và trạng thái giao dịch đều là 00 */
    public boolean isSuccess() {
        return SUCCESS_CODE.equals(responseCode) && SUCCESS_CODE.equals(transactionStatus);
    }

    /** Đọc từ tham số VNPay gửi về (IPN / Return URL) */
    public static VnPayResult fromParams(Map<String, String> params) {
        String amount = params.getOrDefault("vnp_Amount", "0");
        return new VnPayResult(
                params.get("vnp_TxnRef"),
                Long.parseLong(amount) / 100,
                params.get("vnp_ResponseCode"),
                params.get("vnp_TransactionStatus"),
                params.get("vnp_TransactionNo"),
                params.get("vnp_BankCode"),
                Map.copyOf(params));
    }
}
