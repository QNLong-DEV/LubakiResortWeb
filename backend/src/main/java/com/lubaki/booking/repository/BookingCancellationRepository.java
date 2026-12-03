package com.lubaki.booking.repository;

import java.util.Collection;
import com.lubaki.booking.entity.BookingCancellation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingCancellationRepository extends JpaRepository<BookingCancellation, Integer> {

    Optional<BookingCancellation> findByBooking_Id(Integer bookingId);

    boolean existsByBooking_Id(Integer bookingId);

    List<BookingCancellation> findByBooking_Account_Id(Integer accountId);

    @Query(value = """
        SELECT COALESCE(SUM(amount), 0) FROM Invoices
        WHERE bookingID = :bookingId AND status = 'PAID' AND invoiceType = 'BOOKING'
        """, nativeQuery = true)
    BigDecimal sumPaidAmount(@Param("bookingId") Integer bookingId);

    @Query(value = "SELECT MIN(checkInDate) FROM BookingDetails WHERE bookingID = :bookingId", nativeQuery = true)
    LocalDate findEarliestCheckIn(@Param("bookingId") Integer bookingId);

    List<BookingCancellation> findByBooking_IdIn(Collection<Integer> bookingIds);
}
