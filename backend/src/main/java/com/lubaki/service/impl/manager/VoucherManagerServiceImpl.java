package com.lubaki.service.impl.manager;

import com.lubaki.enums.VoucherStatus;
import com.lubaki.entity.Voucher;
import com.lubaki.repository.VoucherRepository;
import com.lubaki.service.manager.VoucherManagerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VoucherManagerServiceImpl implements VoucherManagerService {
    private final VoucherRepository voucherRepository;

    @Override
    public List<Voucher> getAll() {
        return voucherRepository.findAll();
    }

    @Override
    public Voucher update(Integer id, Voucher v) {
        Voucher existing = voucherRepository.findById(id).orElse(null);
        if (existing == null) {
            return null;
        }
        if (v.getVoucherCode() != null && !v.getVoucherCode().trim().isEmpty()) {
            existing.setVoucherCode(v.getVoucherCode().trim());
        }
        if (v.getDiscountPercent() != null) {
            existing.setDiscountPercent(v.getDiscountPercent());
        }
        if (v.getMaxDiscountValue() != null) {
            existing.setMaxDiscountValue(v.getMaxDiscountValue());
        }
        if (v.getMinValueOfBooking() != null) {
            existing.setMinValueOfBooking(v.getMinValueOfBooking());
        }
        if (v.getStartAt() != null) {
            existing.setStartAt(v.getStartAt());
        }
        if (v.getEndAt() != null) {
            existing.setEndAt(v.getEndAt());
        }
        if (v.getUsageLimit() != null) {
            existing.setUsageLimit(v.getUsageLimit());
        }
        if (v.getStatus() != null) {
            existing.setStatus(v.getStatus());
        }
        return voucherRepository.save(existing);
    }

    @Override
    public Voucher getById(Integer id) {
        return voucherRepository.findById(id).orElse(null);
    }

    @Override
    public Voucher save(Voucher v) {
        if (v.getStatus() == null) {
            v.setStatus(VoucherStatus.ACTIVE);
        }
        if (v.getUsageCount() == null) {
            v.setUsageCount(0);
        }
        if (v.getMinValueOfBooking() == null) {
            v.setMinValueOfBooking(BigDecimal.ZERO);
        }
        return voucherRepository.save(v);
    }
}
