package com.lubaki.repository;

import java.util.List;
import java.util.Collection;
import com.lubaki.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InvoiceRepository extends JpaRepository<Invoice, Integer> {
    List<Invoice> findByBooking_IdInOrderByIdAsc(Collection<Integer> bookingIds);
}
