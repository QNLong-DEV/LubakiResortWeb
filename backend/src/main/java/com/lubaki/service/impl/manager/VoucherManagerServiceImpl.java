package com.lubaki.service.impl.manager;

import com.lubaki.entity.Voucher;
import com.lubaki.enums.BookingStatus;
import com.lubaki.enums.VoucherStatus;
import com.lubaki.repository.BookingRepository;
import com.lubaki.repository.PromotionalProgramImageRepository;
import com.lubaki.repository.VoucherRepository;
import com.lubaki.service.manager.ActivityLogManagerService;
import com.lubaki.service.manager.VoucherManagerService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VoucherManagerServiceImpl implements VoucherManagerService {
    private final VoucherRepository voucherRepository;
    private final BookingRepository bookingRepository;
    private final PromotionalProgramImageRepository promotionalProgramImageRepository;
    private final ActivityLogManagerService activityLogManagerService;

    @Override
    public List<Voucher> getAll() {
        List<Voucher> vouchers = voucherRepository.findAll();
        for (Voucher v : vouchers) {
            v.setUsed(isVoucherUsed(v));
            v.setAttachedToBanner(promotionalProgramImageRepository.existsByVoucher_Id(v.getId()));
        }
        return vouchers;
    }

    @Override
    public Voucher getById(Integer id) {
        Voucher voucher = voucherRepository.findById(id).orElse(null);
        if (voucher != null) {
            voucher.setUsed(isVoucherUsed(voucher));
            voucher.setAttachedToBanner(promotionalProgramImageRepository.existsByVoucher_Id(voucher.getId()));
        }
        return voucher;
    }

    @Override
    @Transactional
    public Voucher save(Voucher v) {
        if (v.getVoucherCode() == null || v.getVoucherCode().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mã voucher không được để trống.");
        }
        String code = v.getVoucherCode().trim().toUpperCase();
        if (voucherRepository.existsByVoucherCodeIgnoreCase(code)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã voucher '" + code + "' đã tồn tại.");
        }
        v.setVoucherCode(code);
        if (v.getStatus() == null) {
            v.setStatus(VoucherStatus.ACTIVE);
        }
        validateVoucherFields(v);

        if (v.getUsageCount() == null) {
            v.setUsageCount(0);
        }
        if (v.getMinValueOfBooking() == null) {
            v.setMinValueOfBooking(BigDecimal.ZERO);
        }
        Voucher saved = voucherRepository.save(v);
        saved.setUsed(false);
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
            String nextCode = v.getVoucherCode().trim().toUpperCase();
            if (!nextCode.equalsIgnoreCase(existing.getVoucherCode())
                    && voucherRepository.existsByVoucherCodeIgnoreCaseAndIdNot(nextCode, id)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Mã voucher '" + nextCode + "' đã tồn tại.");
            }
            existing.setVoucherCode(nextCode);
        }
        if (v.getDiscountPercent() != null) existing.setDiscountPercent(v.getDiscountPercent());
        if (v.getMaxDiscountValue() != null) existing.setMaxDiscountValue(v.getMaxDiscountValue());
        if (v.getMinValueOfBooking() != null) existing.setMinValueOfBooking(v.getMinValueOfBooking());
        if (v.getStartAt() != null) existing.setStartAt(v.getStartAt());
        if (v.getEndAt() != null) existing.setEndAt(v.getEndAt());
        if (v.getUsageLimit() != null) existing.setUsageLimit(v.getUsageLimit());
        if (v.getStatus() != null) existing.setStatus(v.getStatus());

        validateVoucherFields(existing);
        Voucher updated = voucherRepository.save(existing);
        updated.setUsed(isVoucherUsed(updated));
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
        // UC49: Chưa từng được dùng (và không gắn banner) -> xóa hẳn khỏi DB; ngược lại -> vô hiệu hóa (xóa mềm)
        boolean attachedToBanner = promotionalProgramImageRepository.existsByVoucher_Id(id);
        if (!isVoucherUsed(existing) && !attachedToBanner) {
            voucherRepository.delete(existing);
            activityLogManagerService.record("Xóa vĩnh viễn voucher", "Voucher #" + id,
                    "Xóa mã " + existing.getVoucherCode(), beforeData, null);
            return true;
        }
        existing.setStatus(VoucherStatus.DISABLED);
        voucherRepository.save(existing);
        activityLogManagerService.record("Vô hiệu hóa voucher", "Voucher #" + id,
                "Vô hiệu hóa mã " + existing.getVoucherCode(), beforeData, describe(existing));
        return true;
    }

    private void validateVoucherFields(Voucher v) {
        if (v.getDiscountPercent() == null
                || v.getDiscountPercent().compareTo(BigDecimal.ZERO) <= 0
                || v.getDiscountPercent().compareTo(BigDecimal.valueOf(100)) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mức giảm giá phải lớn hơn 0% và tối đa 100%.");
        }
        if (v.getMaxDiscountValue() != null && v.getMaxDiscountValue().signum() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mức giảm tối đa không được là số âm.");
        }
        if (v.getMinValueOfBooking() != null && v.getMinValueOfBooking().signum() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giá trị đơn tối thiểu không được là số âm.");
        }
        if (v.getUsageLimit() != null && v.getUsageLimit() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Giới hạn lượt dùng phải lớn hơn 0.");
        }
        if (v.getStartAt() == null || v.getEndAt() == null || v.getEndAt().isBefore(v.getStartAt())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Thời gian kết thúc phải sau hoặc bằng thời gian bắt đầu.");
        }
        LocalDateTime now = LocalDateTime.now();
        if (v.getStatus() == VoucherStatus.UPCOMING && !v.getStartAt().isAfter(now)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Trạng thái 'Sắp diễn ra' chỉ hợp lệ khi thời gian bắt đầu ở tương lai.");
        }
        if (v.getStatus() == VoucherStatus.ACTIVE && (now.isBefore(v.getStartAt()) || now.isAfter(v.getEndAt()))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Trạng thái 'Đang hoạt động' chỉ hợp lệ khi hiện tại nằm trong thời gian hiệu lực.");
        }
        if (v.getStatus() == VoucherStatus.EXPIRED && !now.isAfter(v.getEndAt())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Trạng thái 'Hết hạn' chỉ hợp lệ khi đã qua thời gian kết thúc.");
        }
    }

    private boolean isVoucherUsed(Voucher existing) {
        int count = existing.getUsageCount() != null ? existing.getUsageCount() : 0;
        // QTB-01: đơn hủy, từ chối hoặc hết hạn không tính là đã sử dụng
        return count > 0 || bookingRepository.existsByVoucher_IdAndStatusIn(
                existing.getId(), BookingStatus.VOUCHER_USED);
    }

    private boolean hasCoreChanges(Voucher existing, Voucher incoming) {
        if (incoming.getVoucherCode() != null
                && !incoming.getVoucherCode().trim().equalsIgnoreCase(existing.getVoucherCode())) {
            return true;
        }
        if (isDecimalChanged(existing.getDiscountPercent(), incoming.getDiscountPercent())) return true;
        if (isDecimalChanged(existing.getMaxDiscountValue(), incoming.getMaxDiscountValue())) return true;
        if (isDecimalChanged(existing.getMinValueOfBooking(), incoming.getMinValueOfBooking())) return true;
        if (incoming.getStartAt() != null && existing.getStartAt() != null
                && !incoming.getStartAt().equals(existing.getStartAt())) return true;
        if (incoming.getEndAt() != null && existing.getEndAt() != null
                && !incoming.getEndAt().equals(existing.getEndAt())) return true;
        return incoming.getUsageLimit() != null && !incoming.getUsageLimit().equals(existing.getUsageLimit());
    }

    private boolean isDecimalChanged(BigDecimal current, BigDecimal incoming) {
        if (incoming == null) return false;
        if (current == null) return true;
        return current.compareTo(incoming) != 0;
    }

    private static String describe(Voucher v) {
        return String.format("code=%s, discount=%s%%, max=%s, min=%s, status=%s",
                v.getVoucherCode(), v.getDiscountPercent(), v.getMaxDiscountValue(),
                v.getMinValueOfBooking(), v.getStatus());
    }
}
