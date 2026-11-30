package com.lubaki.service.impl;

import com.lubaki.entity.Voucher;
import com.lubaki.enums.BookingStatus;
import com.lubaki.repository.VoucherRepository;
import com.lubaki.service.manager.VoucherService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class VoucherServiceImpl implements VoucherService {

    private final VoucherRepository voucherRepository;

    public VoucherServiceImpl(VoucherRepository voucherRepository) {
        this.voucherRepository = voucherRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public List<Voucher> getAvailableVouchers(Integer accountId) {
        LocalDateTime now = LocalDateTime.now();
        if (accountId == null) {
            // Chưa đăng nhập: trả mọi voucher đang dùng được
            return voucherRepository.findAvailable(now);
        }
        // Đã đăng nhập: bỏ thêm các mã tài khoản này đã dùng (QTB-02)
        return voucherRepository.findAvailableForAccount(now, accountId, BookingStatus.VOUCHER_USED);
    }


}
