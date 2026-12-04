package com.lubaki.voucher.controller;

import com.lubaki.voucher.entity.Voucher;
import com.lubaki.voucher.service.VoucherService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
@Tag(name = "04. Vouchers (Khách hàng)", description = "Tra cứu voucher khả dụng cho khách hàng")
public class VoucherController {

    private final VoucherService voucherService;


    @GetMapping("/available")
    public List<Voucher> getAvailableVouchers(
            @RequestParam(value = "accountId", required = false) Integer accountId) {
        return voucherService.getAvailableVouchers(accountId);
    }

}
