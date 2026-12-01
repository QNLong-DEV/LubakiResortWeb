package com.lubaki.repository;

import java.util.List;
import java.util.Collection;
import com.lubaki.entity.Invoice;
import com.lubaki.enums.InvoiceStatus;
import com.lubaki.enums.InvoiceType;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, Integer> {
    List<Invoice> findByBooking_IdInOrderByIdAsc(Collection<Integer> bookingIds);

    boolean existsByBooking_IdAndInvoiceTypeAndStatus(Integer bookingId, InvoiceType invoiceType, InvoiceStatus status);
}
