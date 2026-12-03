package com.lubaki.voucher.controller;

import com.lubaki.voucher.entity.Voucher;
import com.lubaki.voucher.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;


    @GetMapping("/available")
    public List<Voucher> getAvailableVouchers(
            @RequestParam(value = "accountId", required = false) Integer accountId) {
        return voucherService.getAvailableVouchers(accountId);
    }

}
