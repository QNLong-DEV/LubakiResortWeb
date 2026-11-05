package com.lubaki.controller;

import com.lubaki.entity.Voucher;
import com.lubaki.service.VoucherService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/vouchers")
@CrossOrigin(origins = "http://localhost:5173")
public class VoucherController {

    private final VoucherService voucherService;

    public VoucherController(VoucherService voucherService) {
        this.voucherService = voucherService;
    }

    @GetMapping("/available")
    public List<Voucher> getAvailableVouchers() {
        return voucherService.getAvailableVouchers();
    }
}
