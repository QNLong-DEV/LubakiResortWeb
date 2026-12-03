package com.lubaki.voucher.controller;

import com.lubaki.voucher.entity.Voucher;
import com.lubaki.voucher.service.VoucherManagerService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/manager/vouchers")
@CrossOrigin(origins = "http://localhost:5173")
@Tag(name = "15. Manager - Vouchers", description = "Tạo, cập nhật và vô hiệu hóa mã khuyến mãi")
public class VoucherManagerController {
    private final VoucherManagerService voucherManagerService;

    @GetMapping
    public List<Voucher> getAll(){
        return voucherManagerService.getAll();
    }
    @GetMapping("/{id}")
    public Voucher getById(@PathVariable Integer id){
        return voucherManagerService.getById(id);
    }
    @PostMapping
    public Voucher save(@RequestBody Voucher v){
        return voucherManagerService.save(v);
    }
    @PutMapping("/{id}")
    public Voucher update(@PathVariable Integer id,@RequestBody Voucher v){
        return voucherManagerService.update(id,v);
    }

    @DeleteMapping("/{id}")
    public boolean disable(@PathVariable Integer id) {
        return voucherManagerService.disable(id);
    }
}
