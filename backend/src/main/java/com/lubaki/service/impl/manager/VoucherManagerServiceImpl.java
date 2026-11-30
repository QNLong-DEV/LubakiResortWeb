package com.lubaki.service.impl.manager;

import com.lubaki.entity.Voucher;
import com.lubaki.enums.VoucherStatus;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.VoucherRepository;
import com.lubaki.service.manager.ActivityLogManagerService;
import com.lubaki.service.manager.VoucherManagerService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VoucherManagerServiceImpl implements VoucherManagerService {
    private final VoucherRepository voucherRepository;
    private final BookingRepository bookingRepository;
    private final ActivityLogManagerService activityLogManagerService;

    @Override
    public List<Voucher> getAll() {
        return voucherRepository.findAll();
    }

    @Override
    public Voucher getById(Integer id) {
        return voucherRepository.findById(id).orElse(null);
    }

    @Override
    @Transactional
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
        Voucher saved = voucherRepository.save(v);
        activityLogManagerService.record("Tạo voucher mới", "Voucher #" + saved.getId(),
                "Tạo mã khuyến mãi " + saved.getVoucherCode(), null, describe(saved));
        return saved;
    }

    @Override
    @Transactional
    public Voucher update(Integer id, Voucher v) {
        Voucher existing = voucherRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy voucher #" + id));

        // UC47: Voucher đã dùng cho đơn đặt phòng thì không cho sửa thông số (chỉ cho đổi trạng thái)
        boolean isUsed = isVoucherUsed(existing);
        if (isUsed && hasCoreChanges(existing, v)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Voucher đã được sử dụng nên không thể sửa thông số (chỉ có thể đổi trạng thái).");
        }

        String beforeData = describe(existing);
        if (v.getVoucherCode() != null && !v.getVoucherCode().trim().isEmpty()) {
            existing.setVoucherCode(v.getVoucherCode().trim().toUpperCase());
        }
        if (v.getDiscountPercent() != null) existing.setDiscountPercent(v.getDiscountPercent());
        if (v.getMaxDiscountValue() != null) existing.setMaxDiscountValue(v.getMaxDiscountValue());
        if (v.getMinValueOfBooking() != null) existing.setMinValueOfBooking(v.getMinValueOfBooking());
        if (v.getStartAt() != null) existing.setStartAt(v.getStartAt());
        if (v.getEndAt() != null) existing.setEndAt(v.getEndAt());
        if (v.getUsageLimit() != null) existing.setUsageLimit(v.getUsageLimit());
        if (v.getStatus() != null) existing.setStatus(v.getStatus());

        Voucher updated = voucherRepository.save(existing);
        activityLogManagerService.record("Cập nhật voucher", "Voucher #" + updated.getId(),
                "Cập nhật mã " + updated.getVoucherCode(), beforeData, describe(updated));
        return updated;
    }

    @Override
    @Transactional
    public boolean disable(Integer id) {
        Voucher existing = voucherRepository.findById(id).orElse(null);
        if (existing == null) {
            return false;
        }
        String beforeData = describe(existing);
        existing.setStatus(VoucherStatus.DISABLED);
        voucherRepository.save(existing);
        activityLogManagerService.record("Vô hiệu hóa voucher", "Voucher #" + id,
                "Vô hiệu hóa mã " + existing.getVoucherCode(), beforeData, describe(existing));
        return true;
    }

    private boolean isVoucherUsed(Voucher existing) {
        int count = existing.getUsageCount() != null ? existing.getUsageCount() : 0;
        return count > 0 || bookingRepository.existsByVoucher_Id(existing.getId());
    }

    private boolean hasCoreChanges(Voucher existing, Voucher incoming) {
        if (incoming.getVoucherCode() != null
                && !incoming.getVoucherCode().trim().equalsIgnoreCase(existing.getVoucherCode())) {
            return true;
        }
        if (incoming.getDiscountPercent() != null
                && incoming.getDiscountPercent().compareTo(existing.getDiscountPercent()) != 0) {
            return true;
        }
        return incoming.getUsageLimit() != null && !incoming.getUsageLimit().equals(existing.getUsageLimit());
    }

    private static String describe(Voucher v) {
        return String.format("code=%s, discount=%s%%, max=%s, min=%s, status=%s",
                v.getVoucherCode(), v.getDiscountPercent(), v.getMaxDiscountValue(),
                v.getMinValueOfBooking(), v.getStatus());
    }
}
