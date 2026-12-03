package com.lubaki.payment.controller;

import com.lubaki.payment.dto.PaymentDtos.CreateVnPayRequest;
import com.lubaki.payment.dto.PaymentDtos.CreateVnPayResponse;
import com.lubaki.payment.dto.PaymentDtos.PaymentResultResponse;
import com.lubaki.common.security.CustomUserDetails;
import com.lubaki.common.security.SecurityUtils;
import com.lubaki.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import com.lubaki.payment.dto.PaymentDtos;

/**
 * API thanh toán VNPay (UC17).
 *   POST /api/payments/vnpay/create : frontend xin URL thanh toán
 *   GET  /api/payments/vnpay/ipn    : MÁY CHỦ VNPAY gọi (không phải trình duyệt) để báo kết quả
 *   GET  /api/payments/vnpay/return : trang kết quả ở frontend gửi lại tham số VNPay trả về trình duyệt
 */
@RestController
@RequestMapping("/api/payments/vnpay")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "06. Payments - VNPay", description = "Tạo URL thanh toán VNPay, IPN callback và Return URL")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping("/create")
    public CreateVnPayResponse create(@Valid @RequestBody CreateVnPayRequest request,
                                      HttpServletRequest http,
                                      @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, request.accountId());
        return paymentService.createVnPayPayment(request.bookingId(), request.accountId(), clientIp(http));
    }

    @GetMapping("/ipn")
    public Map<String, String> ipn(@RequestParam Map<String, String> params) {
        return paymentService.handleVnPayIpn(params);
    }

    @GetMapping("/return")
    public PaymentResultResponse handleReturn(@RequestParam Map<String, String> params,
                                              @RequestParam("accountId") Integer accountId,
                                              @AuthenticationPrincipal CustomUserDetails principal) {
        SecurityUtils.requireSelf(principal, accountId);
        return paymentService.handleVnPayReturn(params, accountId);
    }

    // IP của khách (VNPay yêu cầu vnp_IpAddr). Chạy sau proxy/ngrok thì lấy từ X-Forwarded-For
    private static String clientIp(HttpServletRequest http) {
        String forwarded = http.getHeader("X-Forwarded-For");
        String ip = forwarded != null && !forwarded.isBlank() ? forwarded.split(",")[0].trim() : http.getRemoteAddr();
        return "0:0:0:0:0:0:0:1".equals(ip) ? "127.0.0.1" : ip;
    }
}
