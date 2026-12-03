package com.lubaki.payment.repository;

import java.util.List;
import java.util.Collection;
import com.lubaki.payment.entity.Invoice;
import com.lubaki.payment.enums.InvoiceStatus;
import com.lubaki.payment.enums.InvoiceType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, Integer> {
    List<Invoice> findByBooking_IdInOrderByIdAsc(Collection<Integer> bookingIds);

    boolean existsByBooking_IdAndInvoiceTypeAndStatus(Integer bookingId, InvoiceType invoiceType, InvoiceStatus status);

    /**
     * Đơn bị hủy / từ chối / không đến: hủy các hóa đơn chênh lệch sửa đơn còn chưa thu / hoàn.
     * Tiền khách đã trả được hoàn qua BookingCancellations, nên khoản "hoàn chênh lệch tại quầy"
     * không còn hiệu lực (để mở thì nhân viên có thể hoàn thêm lần nữa).
     */
    default int cancelOpenAdjustments(Integer bookingId) {
        List<Invoice> open = findByBooking_IdInOrderByIdAsc(List.of(bookingId)).stream()
                .filter(i -> i.getInvoiceType() == InvoiceType.ADJUSTMENT && i.getStatus() == InvoiceStatus.UNPAID)
                .toList();
        open.forEach(i -> i.setStatus(InvoiceStatus.CANCELLED));
        saveAll(open);
        return open.size();
    }
}
