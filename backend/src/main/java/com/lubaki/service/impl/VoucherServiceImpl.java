package com.lubaki.service.impl;

import com.lubaki.entity.Voucher;
import com.lubaki.repository.VoucherRepository;
import com.lubaki.service.VoucherService;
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
    public List<Voucher> getAvailableVouchers() {
        return voucherRepository.findAvailable(LocalDateTime.now());
    }


}
